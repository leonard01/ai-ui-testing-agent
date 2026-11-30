import { expect, test, type APIRequestContext } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Browser } from "playwright";
import { createReviewServer } from "../src/review-server.js";
import { runDiscoveryFlow } from "../src/runner.js";

async function listen(server: Server) {
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

async function close(server: Server) {
  server.closeAllConnections();
  await new Promise<void>(resolve => server.close(() => resolve()));
}

type Variant = "original" | "missing" | "disabled" | "password" | "credential-form" | "navigation" | "history" | "popup" | "redirect" | "external" | "unavailable";

async function fixture(browser: Browser, request: APIRequestContext) {
  const root = await mkdtemp(join(tmpdir(), "manual-flow-verification-"));
  const events: string[] = [], visits: string[] = [];
  let variant: Variant = "original", providerCalls = 0, redirectedRequests = 0;
  let pause: Promise<void> | undefined, pageStarted: (() => void) | undefined, resume: (() => void) | undefined;
  const outside = createServer((_req, res) => { redirectedRequests++; res.end("<button>Outside</button>"); });
  const outsideURL = await listen(outside);
  const app = createServer(async (req, res) => {
    const url = new URL(req.url!, "http://fixture.local");
    if (url.pathname === "/effect") {
      events.push(url.searchParams.get("event")!);
      res.writeHead(204).end();
      return;
    }
    visits.push(url.pathname);
    if (url.pathname !== "/flow") { res.end("<button>Unapproved page</button>"); return; }
    if (pause) { pageStarted?.(); await pause; }
    if (variant === "redirect" || variant === "external") {
      res.writeHead(302, { Location: variant === "redirect" ? "/outside" : outsideURL }).end();
      return;
    }
    if (variant === "unavailable") { res.writeHead(503).end("diagnostic-content-must-not-escape"); return; }
    const action = variant === "navigation" ? "location.assign('/outside')" :
      variant === "history" ? "history.pushState({}, '', '#away')" :
      variant === "popup" ? "window.open('/outside')" : "record('middle:' + document.getElementById('field').value)";
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.end(`<!doctype html><main>
      <form onsubmit="return false"><input id="field" type="${variant === "password" ? "password" : "text"}"
        oninput="record('input:' + this.value)">
        ${variant === "credential-form" ? '<input type="text" autocomplete="one-time-code">' : ""}
      </form>
      <section>${variant === "missing" ? "<p>Removed</p>" : `<button ${variant === "disabled" ? "disabled" : ""} onclick="${action}">Middle</button>`}</section>
      <input type="checkbox" onchange="record('check:' + this.checked)">
      <aside><button onclick="record('alternative:' + document.getElementById('field').value)">Alternative</button></aside>
      </main><script>
        function record(event) {
          const request = new XMLHttpRequest();
          request.open('GET', '/effect?event=' + encodeURIComponent(event), false);
          request.send();
        }
      </script>`);
  });
  const url = await listen(app) + "/flow";
  const review = await createReviewServer(root, browser, async () => { providerCalls++; throw Error("Unexpected model call"); }, undefined, false);
  const reviewURL = await listen(review);
  const post = (path: string, data: object) => request.post(reviewURL + "/api/" + path, { data });
  const scanResponse = await post("discovery-elements/scan", { url });
  expect(scanResponse.ok()).toBe(true);
  const scan = await scanResponse.json();
  const selected = scan.elements.map(({ id, name }: { id: string; name: string }) => ({ id, name }));
  const saveResponse = await post("discovery-elements/save", { url, scanId: scan.scanId, expectedRevision: 0, selected });
  expect(saveResponse.ok()).toBe(true);
  expect(events).toEqual([]);
  visits.length = 0;
  const element = (name: string) => selected.find((item: { name: string }) => item.name === name).id;
  const step = (name: string, action: string, value?: string) => ({
    id: randomUUID(), elementId: element(name), action, ...(value === undefined ? {} : { value }),
  });
  const save = async (steps: ReturnType<typeof step>[], fields = {}) => {
    const response = await post("manual-discovery-flows/save", { url, name: "Synthetic flow", expectedRevision: 0, steps, ...fields });
    expect(response.ok()).toBe(true);
    return response.json();
  };
  return {
    root, url, reviewURL, events, visits, post, step, save, counts: () => ({ providerCalls, redirectedRequests }),
    variant: (value: Variant) => { variant = value; events.length = visits.length = 0; },
    pauseNextPage() {
      pause = new Promise(resolve => { resume = resolve; });
      return new Promise<void>(resolve => { pageStarted = resolve; });
    },
    resumePage() { pause = undefined; resume?.(); },
    async close() {
      resume?.();
      await Promise.all([close(review), close(app), close(outside)]);
      await rm(root, { recursive: true, force: true });
    },
  };
}

test("verify a saved Discovery flow in the editor and rerun a manually corrected draft @sanity", async ({ page, browser, request }) => {
  test.setTimeout(75_000);
  const f = await fixture(browser, request);
  try {
    const button = (name: string) => page.getByRole("button", { name, exact: true });
    const verify = button("Verify with test run");
    const flowChoice = page.getByLabel("Saved flow", { exact: true });
    const summary = page.locator("#manual-flow-verdict");
    const resultRows = page.locator("#manual-flow-run-steps li");
    const fill = f.step("textbox1", "fill", "<Sample report>");
    const click = f.step("button1", "click");
    const save = await f.save([fill, click]);
    const saved = save.flows[0];
    await page.goto(f.reviewURL);
    await button("Discovery").click();
    await button("Flows").click();
    await page.getByLabel("Flow page URL").fill(f.url);
    await button("Load saved flows").click();
    await expect(page.locator("#manual-flow-verify-help")).toHaveText("Save this flow before verifying.");
    await expect(verify).toBeDisabled();
    await flowChoice.selectOption(saved.id);
    await expect(verify).toBeEnabled();

    const opened = f.pauseNextPage();
    await verify.click();
    await opened;
    await expect(summary).toContainText("Running");
    await expect(verify).toBeDisabled();
    const duplicate = await f.post("manual-discovery-flows/verify", {
      url: f.url, id: saved.id, expectedRevision: 1, expectedElementRevision: 1,
    });
    expect(duplicate.status()).toBe(409);
    f.resumePage();
    await expect(summary).toContainText("Passed");
    await expect(page.locator("#manual-flow-run-counts")).toHaveText(/^2 passed · 0 failed · 0 not executed · [\d.]+ s$/);
    await expect(resultRows).toHaveText(["Enter text — textbox1 · Passed", "Click — button1 · Passed"]);
    await expect(resultRows.first()).toHaveAttribute("data-step-id", fill.id);
    expect(f.events).toEqual(["input:<Sample report>", "middle:<Sample report>"]);

    const value = page.getByLabel("Step 1 value", { exact: true });
    await value.fill("Edited report");
    await expect(summary).toBeHidden();
    await expect(verify).toBeDisabled();
    await expect(page.locator("#manual-flow-verify-help")).toHaveText("Save your changes before verifying.");
    expect(f.visits).toEqual(["/flow"]);
    await button("Save flow").click();
    await expect(verify).toBeEnabled();
    f.variant("missing");
    await verify.click();
    await expect(summary).toContainText("Failed");
    await expect(resultRows.nth(1)).toContainText("The saved target was not found");
    expect(f.events).toEqual(["input:Edited report"]);

    const alternative = f.step("button2", "click");
    await page.getByLabel("Step 2 element", { exact: true }).selectOption(alternative.elementId);
    await expect(summary).toBeHidden();
    await button("Save flow").click();
    await expect(verify).toBeEnabled();
    f.variant("missing");
    await verify.click();
    await expect(summary).toContainText("Passed");
    await expect(resultRows.nth(1)).toHaveAttribute("data-step-id", click.id);
    expect(f.events).toEqual(["input:Edited report", "alternative:Edited report"]);
    await flowChoice.selectOption("");
    await expect(summary).toBeHidden();
    expect(f.counts()).toEqual({ providerCalls: 0, redirectedRequests: 0 });
  } finally { await f.close(); }
});

test("verification pins saved definitions and stops safely on failure or navigation @sanity", async ({ browser, request }) => {
  test.setTimeout(75_000);
  const f = await fixture(browser, request);
  try {
    const fill = f.step("textbox1", "fill", "Synthetic value");
    const clear = f.step("textbox1", "clear");
    const click = f.step("button1", "click");
    const check = f.step("checkbox1", "check");
    const uncheck = f.step("checkbox1", "uncheck");
    const saved = await f.save([fill, check, uncheck, clear, click]);
    const verify = (changes = {}) => f.post("manual-discovery-flows/verify", {
      url: f.url, id: saved.flows[0].id, expectedRevision: 1, expectedElementRevision: 1, ...changes,
    });
    async function run(result = verify()) {
      const response = await result;
      expect(response.status()).toBe(200);
      return response.json();
    }
    const files = await readdir(f.root, { recursive: true });
    const [flowFile] = await readdir(join(f.root, "discovery-manual-flows"));
    const path = join(f.root, "discovery-manual-flows", flowFile);
    const original = await readFile(path, "utf8");
    expect((await verify({ steps: [click] })).status()).toBe(400);
    expect((await verify({ id: randomUUID() })).status()).toBe(409);
    expect((await verify({ expectedRevision: 0 })).status()).toBe(409);
    expect((await verify({ expectedElementRevision: 0 })).status()).toBe(409);
    const corrupted = JSON.parse(original);
    corrupted.flows[0].steps.at(-1).elementId = randomUUID();
    await writeFile(path, JSON.stringify(corrupted));
    expect((await verify()).status()).toBe(409);
    await writeFile(path, original);
    expect(f.visits).toEqual([]);
    const ok = await run();
    expect(ok).toMatchObject({ status: "passed", passed: 5, failed: 0, notExecuted: 0 });
    expect(ok.steps.map((step: { id: string }) => step.id)).toEqual([fill.id, check.id, uncheck.id, clear.id, click.id]);
    expect(f.events).toEqual(["input:Synthetic value", "check:true", "check:false", "input:", "middle:"]);
    expect(JSON.stringify(ok)).not.toMatch(/Synthetic value|selector|trace\.zip|failure\.png/);
    expect((await readdir(f.root, { recursive: true })).sort()).toEqual(files.sort());
    expect(await readFile(path, "utf8")).toBe(original);

    const edited = await f.save([fill, click, check], { id: saved.flows[0].id, expectedRevision: 1 });
    const editedBytes = await readFile(path, "utf8");
    for (const variant of ["missing", "disabled", "navigation", "history", "popup"] as const) {
      f.variant(variant);
      const result = await run(verify({ expectedRevision: edited.revision }));
      expect(result, variant).toMatchObject({ status: "failed", passed: 1, failed: 1, notExecuted: 1 });
      expect(result.steps.map((step: { status: string }) => step.status)).toEqual(["passed", "failed", "not-executed"]);
      expect(result.steps[1].reason).toMatch(variant === "missing" ? /not found/ : variant === "disabled" ? /cannot be used/ : /leave or reload/);
      expect(f.events).toEqual(["input:Synthetic value"]);
      expect(f.visits).toEqual(["/flow"]);
    }
    for (const variant of ["password", "credential-form"] as const) {
      f.variant(variant);
      const result = await run(verify({ expectedRevision: edited.revision }));
      expect(result, variant).toMatchObject({ status: "failed", passed: 0, failed: 1, notExecuted: 2 });
      expect(result.steps[0].reason).toMatch(/cannot be used/);
      expect(f.events).toEqual([]);
    }
    for (const variant of ["redirect", "external", "unavailable"] as const) {
      f.variant(variant);
      const result = await run(verify({ expectedRevision: edited.revision }));
      expect(result, variant).toMatchObject({ status: "failed", passed: 0, failed: 0, notExecuted: 3,
        setupError: expect.stringMatching(variant === "unavailable" ? /Could not open/ : /leave or reload/) });
      expect(JSON.stringify(result)).not.toContain("diagnostic-content-must-not-escape");
      expect(f.visits).toEqual(["/flow"]);
      expect(f.events).toEqual([]);
    }
    expect(await readFile(path, "utf8")).toBe(editedBytes);
    expect((await readdir(f.root, { recursive: true })).sort()).toEqual(files.sort());
    expect(f.counts()).toEqual({ providerCalls: 0, redirectedRequests: 0 });
  } finally { await f.close(); }
});

test("the shared runner refuses multiple live matches without interacting", async ({ browser, request }) => {
  const f = await fixture(browser, request);
  try {
    const result = await runDiscoveryFlow({
      schemaVersion: 1, id: "ambiguous-target", version: 1, title: "Ambiguous target",
      steps: [
        { id: "setup", description: "Open", action: { kind: "navigate", url: f.url } },
        { id: "click", description: "Click", action: { kind: "click", target: { by: "css", value: "button" } } },
      ],
    }, f.url, new Map([["click", "button"]]), browser);
    expect(result.steps[1]).toMatchObject({ status: "execution-error", error: "The saved target matched more than one element." });
    expect(result.artifacts).toEqual({});
    expect(f.events).toEqual([]);
  } finally { await f.close(); }
});
