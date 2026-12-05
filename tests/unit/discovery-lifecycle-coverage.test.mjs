import assert from "node:assert/strict";
import { access, mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { discoveryElementActions } from "../../dist/application-discovery.js";
import { flowTextInputTypes } from "../../dist/discovery-flow-control-policy.js";
import { createManualDiscoveryFlowStore, resolvedManualFlowSchema } from "../../dist/manual-discovery-flow-store.js";

const rootURL = new URL("../../", import.meta.url);
const url = "http://127.0.0.1:3201/flow";
const coverage = JSON.parse(await readFile(new URL("../discovery-lifecycle-coverage.json", import.meta.url), "utf8"));

test("Discovery lifecycle ledger accounts for the current flow editor and assertion contracts", async t => {
  const root = await mkdtemp(join(tmpdir(), "discovery-lifecycle-inventory-"));
  try {
    const available = Object.keys(discoveryElementActions).map(type => ({
      id: type, name: type, type, flowTextEntry: type === "textbox", flowNativeFormControl: true,
      identityFingerprint: "a".repeat(64), visible: true, disabled: false, readOnly: false,
    }));
    const { elements } = await createManualDiscoveryFlowStore(root, {
      withPageWrite: (_url, operation) => operation(),
      recall: async () => ({ elements: available, revision: 1 }),
    }).recall({ url });
    const actionPairs = elements.flatMap(element => element.actions.map(action => `${element.type}/${action.id}`));
    assert.deepEqual(coverage.actions.map(({ element, action }) => `${element}/${action}`).sort(), actionPairs.sort());

    const assertionVariants = resolvedManualFlowSchema.innerType().shape.steps.element.options.flatMap(item => {
      if (!item.shape || item.shape.element) return [];
      const shape = (item.shape.step.innerType?.() ?? item.shape.step).shape;
      if (shape.action.value === "find-text") return ["page", ...(shape.target ? ["heading"] : []), ...(shape.region ? ["area"] : [])];
      return [shape.action.value.replace(/^assert-/, "linked-")];
    });
    assert.deepEqual(coverage.assertions.map(({ variant }) => variant).sort(), assertionVariants.sort());
    assert.deepEqual(coverage.textEntryVariants.map(({ variant }) => variant).sort(), [...flowTextInputTypes, "textarea", "contenteditable"].sort());

    for (const group of ["actions", "assertions", "textEntryVariants", "families"]) {
      const counts = { covered: 0, partial: 0, missing: 0, unsupported: 0, paused: 0, blocked: 0 };
      for (const item of coverage[group]) {
        assert.ok(Object.hasOwn(counts, item.status), `${group}: unknown status ${item.status}`);
        counts[item.status]++;
        if (item.status === "covered" || item.status === "partial") assert.ok(item.evidence.length > 0);
      }
      t.diagnostic(`${group} (${coverage[group].length}): ${JSON.stringify(counts)}`);
    }
    const evidence = new Set(Object.values(coverage).filter(Array.isArray).flatMap(rows => rows.flatMap(row => row.evidence)));
    await Promise.all([...evidence].map(file => access(new URL(file, rootURL))));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
