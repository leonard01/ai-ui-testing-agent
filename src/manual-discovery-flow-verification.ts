import type { Browser } from "playwright";
import type { RunReport, TestAction, TestDefinition, TestStep } from "./domain.js";
import { flowRunMessage } from "./discovery-flow-run-policy.js";
import { runDiscoveryFlow } from "./runner.js";
import type { ResolvedManualFlow } from "./manual-discovery-flow-store.js";

const navigationId = "initial-navigation";

export function mapManualFlow({ steps, url }: ResolvedManualFlow, identity: Pick<TestDefinition, "id" | "title" | "version">) {
  const actions: TestStep[] = steps.map(({ step, element, actionLabel }) => {
    const target = { by: "css" as const, value: element.locator.selector };
    let action: TestAction;
    switch (step.action) {
      case "fill":
      case "enter-number": action = { kind: "fill", target, value: step.value }; break;
      case "clear": action = { kind: "fill", target, value: "" }; break;
      case "select-option": action = { kind: "select-option", target, value: step.value }; break;
      case "select-radio": action = { kind: "check", target }; break;
      default: action = { kind: step.action, target };
    }
    return { id: step.id, description: actionLabel, action };
  });
  const targetTypes = new Map(steps.map(({ step, element }) => [step.id, element.type]));
  const definition: TestDefinition = {
    schemaVersion: 1, ...identity, sourceUrl: url,
    steps: [
      { id: navigationId, description: "Open saved page", action: { kind: "navigate", url } },
      ...actions,
    ],
  };
  return { definition, targetTypes };
}

export async function runMappedManualFlow(flow: ResolvedManualFlow, identity: Pick<TestDefinition, "id" | "title" | "version">,
  browser?: Browser, timeoutMs?: number): Promise<RunReport> {
  const { definition, targetTypes } = mapManualFlow(flow, identity);
  const report = await runDiscoveryFlow(definition, flow.url, targetTypes, browser, timeoutMs);
  const byId = new Map(report.steps.map(result => [result.id, result]));
  const navigation = byId.get(navigationId);
  const error = navigation?.status === "passed" ? undefined : navigation?.error ?? flowRunMessage.setup;
  const steps: RunReport["steps"] = flow.steps.map(({ step, element, actionLabel }, index) => {
    const result = error ? undefined : byId.get(step.id);
    return {
      id: step.id, description: actionLabel + " — " + element.name,
      actionKind: definition.steps[index + 1].action.kind,
      status: result?.status ?? "skipped", durationMs: result?.durationMs ?? 0,
      ...(result?.status === "execution-error" && { error: result.error ?? flowRunMessage.action }),
    };
  });
  return {
    schemaVersion: 1, testId: identity.id, title: identity.title, status: report.status, startedAt: report.startedAt,
    durationMs: report.durationMs, steps, error, artifacts: {}, evidenceErrors: [],
  };
}

export async function verifyManualDiscoveryFlow(flow: ResolvedManualFlow, browser?: Browser) {
  const { steps, title, ...snapshot } = flow;
  const report = await runMappedManualFlow(flow, { id: flow.flowId, title, version: flow.flowRevision }, browser);
  const results = steps.map(({ step, element, actionLabel }, index) => {
    const { status, error } = report.steps[index];
    return { id: step.id, action: actionLabel, element: element.name,
      status: status === "passed" ? "passed" : status === "skipped" ? "not-executed" : "failed", ...(error && { reason: error }) };
  });
  return { ...snapshot, status: report.status === "passed" ? "passed" : "failed", durationMs: report.durationMs, setupError: report.error, steps: results,
    passed: results.filter(step => step.status === "passed").length,
    failed: results.filter(step => step.status === "failed").length,
    notExecuted: results.filter(step => step.status === "not-executed").length };
}
