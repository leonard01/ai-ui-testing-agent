import { expect, test, type Page } from "@playwright/test";
import { createServer, type Server } from "node:http";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createReviewServer } from "../src/review-server.js";
import { createDiscoveryElementsFixture } from "../src/demo/discovery-elements-fixture.js";

async function listen(server: Server) {
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

async function close(server: Server) {
  server.closeAllConnections();
  await new Promise<void>(resolve => server.close(() => resolve()));
}

async function scanFromWorkspace(page: Page) {
  const response = page.waitForResponse(result => result.url() === new URL("/api/discovery-elements/scan", page.url()).href);
  await page.getByRole("button", { name: "Scan page" }).click();
  expect((await response).ok()).toBe(true);
}

test("scan one rendered page for editable sequential element names and transient locators @sanity", async ({ page, browser, request }) => {
  const root = await mkdtemp(join(tmpdir(), "element-discovery-"));
  const visited: string[] = [];
  const app = createServer((req, res) => {
    visited.push(`${req.method} ${req.url}`);
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.end(`<!doctype html><h1>Passive heading</h1><p tabindex="0">Passive paragraph</p><output>Passive status</output>
      <details><summary>Toggle</summary><p>Hidden paragraph</p></details>
      <button onclick="fetch('/clicked')">Repeated label</button><button disabled>Repeated label</button>
      <p role="button" hidden>Interactive semantics</p><a href="/linked">Follow</a>
      <input id="private-email-marker" type="email" value="private-field-marker"><textarea readonly>Private textarea marker</textarea>
      <select><option>Private option marker</option></select><input type="checkbox"><input type="radio">
      <input type="file"><input type="range"><input type="date"><input type="hidden">
      <script>document.body.append(document.createElement('button'));</script>`);
  });
  let providerCalls = 0;
  const review = await createReviewServer(root, browser, async () => { providerCalls++; throw Error("Unexpected model call"); }, undefined, false);
  try {
    const origin = await listen(app);
    const reviewURL = await listen(review);
    const scan = (url: string) => request.post(`${reviewURL}/api/discovery-elements/scan`, { data: { url } });
    const response = await scan(origin);
    expect(response.status()).toBe(200);
    const raw = await response.text();
    const report = JSON.parse(raw);
    const expected = ["disclosure1", "button1", "button2", "button3", "link1", "textbox1", "textbox2", "dropdown1", "checkbox1", "radio1", "file1", "slider1", "date1", "button4"];
    expect(report.elements.map((element: { name: string }) => element.name)).toEqual(expected);
    expect(report.status).toBe("observed");
    const ids = report.elements.map((element: { id: string }) => element.id);
    expect(new Set(ids).size).toBe(expected.length);
    for (const text of ["Passive heading", "Repeated label", "private-email-marker", "private-field-marker", "Private textarea marker", "Private option marker"]) expect(raw).not.toContain(text);
    expect(visited).not.toContain("GET /linked");
    expect(visited).not.toContain("GET /clicked");

    await page.goto(origin);
    for (const element of report.elements) {
      expect(element.locator).toMatchObject({ strategy: "css", matches: 1 });
    }
    const selectors: string[] = report.elements.map((element: { locator: { selector: string } }) => element.locator.selector);
    const counts = await page.evaluate(locators => locators.map(selector => document.querySelectorAll(selector).length), selectors);
    expect(counts).toEqual(expected.map(() => 1));
    await expect(page.locator(report.elements[1].locator.selector)).toHaveText("Repeated label");
    await expect(page.locator(report.elements[2].locator.selector)).toBeDisabled();
    await expect(page.locator(report.elements.at(-1).locator.selector)).toHaveText("");
    expect(report.elements.find((element: { name: string }) => element.name === "textbox2")).toMatchObject({ readOnly: true });
    expect(report.elements.find((element: { name: string }) => element.name === "button3")).toMatchObject({ visible: false });
    expect(report.elements.find((element: { name: string }) => element.name === "dropdown1")).toMatchObject({ actions: ["Select option"] });

    await page.goto(reviewURL);
    await expect(page.getByRole("button", { name: "Open guided browser" })).toBeHidden();
    await page.getByRole("button", { name: "Discovery", exact: true }).click();
    const url = page.getByLabel("Page URL", { exact: true });
    const table = page.getByRole("table", { name: "Discovered elements" });
    await url.fill(origin);
    await scanFromWorkspace(page);
    const names = table.getByRole("textbox");
    await expect(names).toHaveCount(10);
    await page.getByRole("button", { name: "Next found page" }).click();
    await expect(names).toHaveCount(expected.length - 10);
    await expect(names.last()).toHaveValue("button4");
    await page.getByRole("button", { name: "Previous found page" }).click();
    const row = table.getByRole("row").nth(2);
    const firstButton = row.getByRole("textbox");
    const id = await row.getAttribute("data-element-id");
    expect(id).toBeTruthy();
    await firstButton.fill("Primary control");
    await expect(firstButton).toHaveValue("Primary control");
    await expect(row).toHaveAttribute("data-element-id", id!);
    await expect(row).toContainText("Click");
    await expect(table).toContainText("Disabled");
    await expect(table).toContainText("Read-only");
    await expect(table).toContainText("Hidden");
    await expect(page.getByRole("button", { name: "Add flow" })).toBeHidden();

    await scanFromWorkspace(page);
    await expect(firstButton).toHaveValue("button1");
    await expect(row).not.toHaveAttribute("data-element-id", id!);
    for (const path of ["/api/discovery-flows/read", "/api/discovery-credentials/status", "/api/discovery-auth/prepare", "/api/discover-application",
      "/api/discover-pages", "/api/guided-discovery/start", "/api/discovery-knowledge", "/api/discovery-knowledge/names"]) {
      expect((await request.post(reviewURL + path, { data: {} })).status(), path).toBe(503);
    }
    expect((await scan("file:///etc/passwd")).status()).toBe(400);
    expect(await readdir(root)).toEqual([]);
    expect(providerCalls).toBe(0);
  } finally {
    await close(review);
    await close(app);
    await rm(root, { force: true, recursive: true });
  }
});

test("the scanner reports partial coverage and clears found results after an HTTP error @sanity", async ({ page, browser }) => {
  const root = await mkdtemp(join(tmpdir(), "element-discovery-scan-errors-"));
  const fixture = createServer((request, response) => {
    response.setHeader("Content-Type", "text/html; charset=utf-8");
    if (request.url === "/partial") return response.end('<button>Local</button><iframe srcdoc="<button>Frame</button>"></iframe>');
    return response.writeHead(404).end("<button>Not a result</button>");
  });
  const review = await createReviewServer(root, browser);
  try {
    const origin = await listen(fixture), reviewURL = await listen(review);
    await page.goto(reviewURL);
    await page.getByRole("button", { name: "Discovery", exact: true }).click();
    const scan = async (path: string) => {
      await page.getByLabel("Page URL", { exact: true }).fill(origin + path);
      await scanFromWorkspace(page);
    };
    const table = page.getByRole("table", { name: "Discovered elements" });
    const status = page.locator("#element-scan-status");
    await scan("/partial");
    await expect(status).toContainText("Child frames are not traversed");
    await expect(table.getByRole("textbox")).toHaveCount(1);
    await scan("/missing");
    await expect(status).toContainText("HTTP error");
    await expect(table).toBeHidden();
    expect(await readdir(root)).toEqual([]);
  } finally {
    await close(review);
    await close(fixture);
    await rm(root, { force: true, recursive: true });
  }
});

test("23 discovered controls paginate 10, 10 and 3 and retain a rename @sanity", async ({ page, browser }) => {
  const root = await mkdtemp(join(tmpdir(), "element-discovery-pages-"));
  const fixture = createDiscoveryElementsFixture();
  const review = await createReviewServer(root, browser);
  try {
    const origin = await listen(fixture);
    await page.goto(await listen(review));
    await page.getByRole("button", { name: "Discovery", exact: true }).click();
    await page.getByLabel("Page URL", { exact: true }).fill(origin);
    await scanFromWorkspace(page);
    const names = page.getByRole("table", { name: "Discovered elements" }).getByRole("textbox");
    const next = page.getByRole("button", { name: "Next found page" });
    const previous = page.getByRole("button", { name: "Previous found page" });
    await expect(page.locator("#element-scan-range")).toHaveText("1–10 of 23");
    await expect(names).toHaveCount(10);
    await expect(previous).toBeDisabled();
    await names.first().fill("Renamed first control");
    await next.click();
    await expect(page.locator("#element-scan-range")).toHaveText("11–20 of 23");
    await expect(names).toHaveCount(10);
    await expect(names.first()).toHaveValue("button11");
    await next.click();
    await expect(page.locator("#element-scan-range")).toHaveText("21–23 of 23");
    await expect(names).toHaveCount(3);
    await expect(next).toBeDisabled();
    await previous.click();
    await previous.click();
    await expect(names.first()).toHaveValue("Renamed first control");
  } finally {
    await close(review);
    await close(fixture);
    await rm(root, { force: true, recursive: true });
  }
});

test("save across found pages, recall offline after restart, and review additions on rediscovery @sanity", async ({ page, browser, request }) => {
  test.setTimeout(60_000);
  const root = await mkdtemp(join(tmpdir(), "element-discovery-saved-"));
  let variant: "original" | "append" | "remove" | "failed" = "original";
  const fixture = createDiscoveryElementsFixture(() => variant);
  let siteRequests = 0, providerCalls = 0;
  fixture.on("request", () => { siteRequests++; });
  const createReview = () => createReviewServer(root, browser, async () => { providerCalls++; throw Error("Unexpected model call"); });
  let review = await createReview();
  try {
    const address = (await listen(fixture)) + "/";
    const url = page.getByLabel("Page URL", { exact: true });
    const recall = page.getByRole("button", { name: "Recall saved elements" });
    const save = page.getByRole("button", { name: "Save selected elements" });
    const nextFound = page.getByRole("button", { name: "Next found page" });
    const previousFound = page.getByRole("button", { name: "Previous found page" });
    const nextSaved = page.getByRole("button", { name: "Next saved page" });
    const previousSaved = page.getByRole("button", { name: "Previous saved page" });
    const found = page.getByRole("table", { name: "Discovered elements" });
    const saved = page.getByRole("table", { name: "Saved elements" });
    const savedRows = saved.locator("tbody tr");
    const scanRange = page.locator("#element-scan-range");
    const savedRange = page.locator("#element-saved-range");
    const savedStatus = page.locator("#element-saved-status");
    const saveStatus = page.locator("#element-save-status");
    let reviewURL: string;
    const openDiscovery = async () => {
      reviewURL = await listen(review);
      await page.goto(reviewURL);
      await page.getByRole("button", { name: "Discovery", exact: true }).click();
      await url.fill(address);
    };
    const readSaved = async () => {
      const response = await request.post(reviewURL + "/api/discovery-elements/recall", { data: { url: address } });
      expect(response.status()).toBe(200);
      return response.json();
    };
    await openDiscovery();
    await recall.click();
    await expect(savedStatus).toHaveText("No saved elements for this page.");
    expect(siteRequests).toBe(0);
    await scanFromWorkspace(page);
    await expect(scanRange).toHaveText("1–10 of 23");
    expect(await readdir(root)).toEqual([]);
    const firstRow = found.locator("tbody tr").first();
    await firstRow.getByRole("textbox").fill("Primary test control");
    await firstRow.getByRole("checkbox").check();
    const firstId = await firstRow.getAttribute("data-element-id");
    await nextFound.click();
    await expect(scanRange).toHaveText("11–20 of 23");
    for (const checkbox of await found.getByRole("checkbox").all()) await checkbox.check();
    await nextFound.click();
    await expect(scanRange).toHaveText("21–23 of 23");
    await found.getByRole("checkbox", { name: "Select button23", exact: true }).check();
    await previousFound.click();
    await previousFound.click();
    await expect(firstRow.getByRole("textbox")).toHaveValue("Primary test control");
    await expect(firstRow.getByRole("checkbox")).toBeChecked();
    await expect(page.locator("#element-selected-count")).toHaveText("12 selected across all pages");
    await save.click();
    await expect(saveStatus).toHaveText("Saved 12 elements.");
    await expect(savedRows.first()).toHaveAttribute("data-element-id", firstId!);
    await expect(savedRange).toHaveText("1–10 of 12");
    await nextSaved.click();
    await expect(savedRange).toHaveText("11–12 of 12");
    await expect(savedRows).toHaveCount(2);
    await previousSaved.click();
    await expect(savedRows.first()).toContainText("Primary test control");
    const firstSave = await readSaved();
    expect(firstSave.elements.map((element: {name: string}) => element.name)).toEqual([
      "Primary test control", ...Array.from({ length: 10 }, (_, i) => `button${i + 11}`), "button23",
    ]);

    const requestsBeforeRecall = siteRequests;
    await page.reload();
    await page.getByRole("button", { name: "Discovery", exact: true }).click();
    await url.fill(address);
    await recall.click();
    await expect(savedRows.first()).toHaveAttribute("data-element-id", firstId!);
    await close(review);
    review = await createReview();
    await openDiscovery();
    await recall.click();
    await expect(savedRows.first()).toHaveAttribute("data-element-id", firstId!);
    await expect(found).toBeHidden();
    expect(await readSaved()).toEqual(firstSave);
    await url.fill(address + "other");
    await recall.click();
    await expect(savedStatus).toHaveText("No saved elements for this page.");
    await url.fill(address + "#fragment");
    await recall.click();
    await expect(savedStatus).toContainText("without sign-in information, a query, or a fragment");
    expect(siteRequests).toBe(requestsBeforeRecall);
    await url.fill(address);
    await scanFromWorkspace(page);
    await expect(firstRow).toContainText("Review: overlaps saved position for Primary test control");
    await expect(firstRow.getByRole("checkbox")).toBeDisabled();
    expect(await readSaved()).toEqual(firstSave);

    variant = "append";
    await scanFromWorkspace(page);
    await expect(scanRange).toHaveText("1–10 of 24");
    await nextFound.click();
    await nextFound.click();
    await found.getByRole("checkbox", { name: "Select button24", exact: true }).check();
    await expect(save).toBeDisabled();
    await page.getByRole("checkbox", { name: "I confirm each selected control is new" }).check();
    await page.route("**/api/discovery-elements/save", route => route.fulfill({ status: 500, json: { error: "Synthetic save failure" } }), { times: 1 });
    await save.click();
    await expect(saveStatus).toHaveText("Synthetic save failure");
    await expect(found.getByRole("checkbox", { name: "Select button24", exact: true })).toBeChecked();
    expect(await readSaved()).toEqual(firstSave);
    await save.click();
    await expect(saveStatus).toHaveText("Saved 1 element.");
    const secondSave = await readSaved();
    expect(secondSave.elements.slice(0, 12)).toEqual(firstSave.elements);
    expect(secondSave.elements.at(-1)).toMatchObject({ name: "button24", type: "button", actions: ["Click"] });

    variant = "remove";
    await scanFromWorkspace(page);
    await expect(scanRange).toHaveText("1–10 of 22");
    expect(await readSaved()).toEqual(secondSave);
    variant = "failed";
    await scanFromWorkspace(page);
    await expect(page.locator("#element-scan-status")).toContainText("HTTP error");
    await expect(savedRows.first()).toHaveAttribute("data-element-id", firstId!);
    await expect(found).toBeHidden();
    expect(await readSaved()).toEqual(secondSave);
    expect(providerCalls).toBe(0);
  } finally {
    await close(review);
    await close(fixture);
    await rm(root, { force: true, recursive: true });
  }
});
