import { expect, test } from "@playwright/test";
import { mkdtemp, rm } from "node:fs/promises";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createReviewServer } from "../src/review-server.js";

test.use({ trace: "off", screenshot: "off", video: "off" });

const vaultKey = Buffer.alloc(32, 83).toString("base64");
const environmentId = "00000000-0000-4000-8000-000000000001";
async function listen(server: Server) {
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
  return "http://127.0.0.1:" + (server.address() as AddressInfo).port;
}
async function close(server: Server) {
  server.closeAllConnections();
  await new Promise<void>(resolve => server.close(() => resolve()));
}

test("the default Discovery workspace manages write-only test accounts @sanity", async ({ browser, page }) => {
  const root = await mkdtemp(join(tmpdir(), "manual-credentials-ui-"));
  const server = await createReviewServer(root, browser, undefined, vaultKey, false);
  try {
    await page.goto(await listen(server));
    await page.getByRole("button", { name: "Discovery", exact: true }).click();
    await page.getByRole("button", { name: "Credentials", exact: true }).click();
    await page.getByLabel("Application origin", { exact: true }).fill("http://fixture.example");
    await page.getByRole("button", { name: "Load accounts", exact: true }).click();
    await page.getByLabel("Account alias", { exact: true }).fill("Synthetic standard account");
    const username = page.getByLabel("New account username", { exact: true });
    const password = page.getByLabel("New account password", { exact: true });
    await username.fill("synthetic-name-canary");
    await password.fill("synthetic-password-canary");
    await page.getByRole("button", { name: "Create account", exact: true }).click();
    await expect(page.locator("#manual-account-status")).toHaveText("Account created.");
    await expect(username).toHaveValue("");
    await expect(password).toHaveValue("");
    await expect(page.locator("#manual-account-selection option:checked")).toHaveText("Synthetic standard account (configured)");
    await page.getByLabel("Account alias", { exact: true }).fill("Renamed account");
    await page.getByRole("button", { name: "Rename account", exact: true }).click();
    await expect(page.locator("#manual-account-status")).toHaveText("Account renamed.");
    await username.fill("synthetic-another-name");
    await password.fill("synthetic-another-pass");
    await page.getByRole("button", { name: "Replace credentials", exact: true }).click();
    await expect(page.locator("#manual-account-status")).toHaveText("Credentials replaced.");
    page.once("dialog", dialog => dialog.accept());
    await page.getByRole("button", { name: "Delete account", exact: true }).click();
    await expect(page.locator("#manual-account-status")).toHaveText("Account deleted.");
  } finally {
    await close(server);
    await rm(root, { recursive: true, force: true });
  }
});
