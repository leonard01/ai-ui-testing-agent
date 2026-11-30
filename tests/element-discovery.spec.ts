import { expect, test } from "@playwright/test";
import { createServer, type Server } from "node:http";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createReviewServer } from "../src/review-server.js";

async function listen(server: Server) {
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

async function close(server: Server) {
  server.closeAllConnections();
  await new Promise<void>(resolve => server.close(() => resolve()));
}

test("scan one rendered page for editable sequential element names and transient locators @sanity", async ({ page, browser, request }) => {
  const root = await mkdtemp(join(tmpdir(), "element-discovery-"));
  const visited: string[] = [];
  const app = createServer((req, res) => {
    visited.push(`${req.method} ${req.url}`);
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    if (req.url === "/missing") return res.writeHead(404).end("<button>Not a result</button>");
    if (req.url === "/partial") return res.end('<button>Local</button><iframe srcdoc="<button>Frame</button>"></iframe>');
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
      await expect(page.locator(element.locator.selector)).toHaveCount(1);
    }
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
    const scanButton = page.getByRole("button", { name: "Scan page" });
    const table = page.getByRole("table", { name: "Discovered elements" });
    await url.fill(origin);
    await scanButton.click();
    const names = table.getByRole("textbox");
    await expect(names).toHaveCount(expected.length);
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

    await scanButton.click();
    await expect(firstButton).toHaveValue("button1");
    await expect(row).not.toHaveAttribute("data-element-id", id!);
    await url.fill(origin + "/partial");
    await scanButton.click();
    await expect(page.locator("#element-scan-status")).toContainText("Child frames are not traversed");
    await expect(names).toHaveCount(1);
    await url.fill(origin + "/missing");
    await scanButton.click();
    await expect(page.locator("#element-scan-status")).toContainText("HTTP error");
    await expect(table).toBeHidden();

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
