import type { Browser } from "playwright";
import type { TestAction, TestStep } from "./domain.js";
import { flowRunMessage } from "./discovery-flow-run-policy.js";
import { runDiscoveryFlow } from "./runner.js";
import type { createManualDiscoveryFlowStore } from "./manual-discovery-flow-store.js";

type Snapshot = Awaited<ReturnType<ReturnType<typeof createManualDiscoveryFlowStore>["prepareVerification"]>>;

export async function verifyManualDiscoveryFlow({ steps, title, ...snapshot }: Snapshot, browser?: Browser) {
  const navigationId = "initial-navigation";
  const actions: TestStep[] = steps.map(({ step, element, actionLabel }) => {
    const target = { by: "css" as const, value: element.locator.selector };
    const action: TestAction = step.action === "fill" || step.action === "clear"
      ? { kind: "fill", target, value: step.action === "fill" ? step.value : "" }
      : { kind: step.action, target };
    return { id: step.id, description: actionLabel, action };
  });
  const targetTypes = new Map(steps.map(({ step, element }) => [step.id, element.type]));
  const report = await runDiscoveryFlow({
    schemaVersion: 1, id: snapshot.flowId, title, version: snapshot.flowRevision,
    steps: [
      { id: navigationId, description: "Open saved page", action: { kind: "navigate", url: snapshot.url } },
      ...actions,
    ],
  }, snapshot.url, targetTypes, browser);
  const byId = new Map(report.steps.map(result => [result.id, result]));
  const navigation = byId.get(navigationId);
  const setupError = navigation?.status === "passed" ? undefined : navigation?.error ?? flowRunMessage.setup;
  const results = steps.map(({ step, element, actionLabel }) => {
    const result = byId.get(step.id);
    const status = setupError || !result || result.status === "skipped" ? "not-executed" :
      result.status === "passed" ? "passed" : "failed";
    return { id: step.id, action: actionLabel, element: element.name, status,
      ...(status === "failed" && { reason: result?.error ?? flowRunMessage.action }) };
  });
  return { ...snapshot, status: report.status === "passed" ? "passed" : "failed", durationMs: report.durationMs, setupError, steps: results,
    passed: results.filter(step => step.status === "passed").length,
    failed: results.filter(step => step.status === "failed").length,
    notExecuted: results.filter(step => step.status === "not-executed").length };
}
