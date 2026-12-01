import assert from "node:assert/strict";
import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { createManualDiscoveryAccounts } from "../../dist/manual-discovery-accounts.js";

test("manual account lifecycle reuses the scoped vault and exposes metadata only", async t => {
  const root = await mkdtemp(join(tmpdir(), "manual-account-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const key = Buffer.alloc(32, 25).toString("base64");
  const origin = "http://fixture.example", environmentId = "00000000-0000-4000-8000-000000000001";
  const scope = { origin, environmentId };
  const account = createManualDiscoveryAccounts(root, key);
  const credentials = { username: "fixture-source-name", password: "fixture-canary-pass-1" };
  const initial = await account.list(scope);
  assert.deepEqual(initial, { version: 0, accounts: [] });
  const payload = { ...scope, alias: "Standard", credentials, expectedWorkspaceVersion: 0 };
  await assert.rejects(createManualDiscoveryAccounts(root, "").create(payload), { code: "unconfigured" });
  const first = await account.create(payload);
  const second = await account.create({ ...payload, alias: "Administrator", expectedWorkspaceVersion: first.version });
  const restart = createManualDiscoveryAccounts(root, key);
  const list = await restart.list(scope);
  assert.equal(list.accounts.length, 2);
  assert.ok(list.accounts.every(item => item.configured));
  assert.ok(!JSON.stringify(list).includes(credentials.password) && !JSON.stringify(list).includes(credentials.username));
  assert.deepEqual((await restart.list({ ...scope, environmentId: "00000000-0000-4000-8000-000000000002" })).accounts, []);
  assert.deepEqual((await restart.list({ ...scope, origin: origin + ".other" })).accounts, []);
  assert.deepEqual(await restart.environments({ origin }), { ids: [environmentId] });
  const old = list.accounts.find(item => item.id === first.id);
  const fields = { ...scope, accountId: first.id, expectedWorkspaceVersion: second.version };
  const unauthenticated = await createManualDiscoveryAccounts(root, Buffer.alloc(32, 20).toString("base64")).list(scope);
  assert.ok(unauthenticated.accounts.every(item => item.unavailable && !item.configured));
  const newSecret = { username: credentials.username, password: "fixture-canary-pass-2" };
  await assert.rejects(restart.replace({ ...fields, expectedVersion: null, credentials: newSecret }), { code: "conflict" });
  const replaced = await restart.replace({ ...fields, expectedVersion: old.version, credentials: newSecret });
  const renamed = await restart.rename({ ...fields, alias: "Renamed" });
  const after = await restart.list(scope);
  assert.ok(after.accounts.some(item => item.id === first.id && item.alias === "Renamed"));
  const files = await readdir(root, { recursive: true });
  for (const path of files.filter(path => path.endsWith(".json"))) {
    const content = await readFile(join(root, path), "utf8");
    for (const secret of [credentials.username, credentials.password, newSecret.password, key]) assert.ok(!content.includes(secret));
  }
  await assert.rejects(restart.remove({ ...fields, expectedWorkspaceVersion: renamed.version,
    expectedVersion: old.version, confirmed: true }), { status: 409 });
  await restart.remove({ ...fields, expectedWorkspaceVersion: renamed.version, expectedVersion: replaced.version, confirmed: true });
  assert.deepEqual((await restart.list(scope)).accounts.map(item => item.id), [second.id]);
});
