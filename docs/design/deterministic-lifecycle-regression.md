# Deterministic Discovery lifecycle regression

**Incremental release policy (5 December 2026):** #171 applies independently to v0.3.0, v0.3.1, v0.3.2, v0.3.3 and v0.4.0 onwards. Extend measured coverage for the capabilities actually shipping in each release; do not require later features to satisfy earlier gates. In v0.3.3 test reviewed terminal navigation and destination scan; in v0.4.0 add full composed multi-page execution and shared-state journeys. Full deterministic candidate regression and manual/independent acceptance before each release.

Maintainer request, 5 December 2026 · [#171](https://github.com/leonard01/testlattice/issues/171). QA-only expansion within v0.3's frozen supported functionality, maintained as a release invariant afterwards. Proposed bands and coverage gates below are engineering acceptance targets, not measured coverage or a claim that the tests already exist.

**v0.4.2 recorder coverage:** when #63 ships, add real recorder capture → candidate review/save → explicit assertion → approval → normal replay → Results/History to the ledger. Use same-page and two-page synthetic journeys, independent effect/destination checks, event ordering/coalescing, identity ambiguity, unsupported/sensitive input and navigation refusals, interruption/cancel cleanup and zero AI. Do not substitute a seeded recording or fixture-only pass for genuine capture; do not add recorder requirements to earlier release gates. [Recording design](manual-test-recording-poc.md).

## Baseline
Existing tests include element-discovery.spec.ts, manual-discovery-flow.spec.ts, manual-discovery-flow-verification.spec.ts, prototype-discovery-controls.spec.ts, discovery-target-identity.spec.ts and e2e-smoke.spec.ts. Some already exercise verification and approved flow-derived tests; others isolate specific subsystems. Audit actual assertions before marking them covered. scripts/capability-coverage.mjs and tests/capabilities/ distinguish fixture smoke and agent coverage; add linked Discovery lifecycle coverage rather than conflate them. Keep current smoke/sanity, unit, capability and full regression gates.

The initial [coverage ledger](../../tests/discovery-lifecycle-coverage.json) accounts for **18 element/action pairs**, **4 assertion variants**, and **7 text-entry variants** on `97e83db`. Under the full UI contract below, the baseline has 17 partial action pairs and one missing positive same-page link case. All four assertion variants have partial evidence. One text-entry variant has partial evidence and six lack a verified positive flow journey. Element Discovery and the task list have partial lifecycle evidence. The capability lab has separate fixture and ordinary tests, and the authentication fixture remains paused. The unit gate derives action pairs from the actual flow editor contract and checks the recorded assertion and text inventories.

## Verified v0.3.0 coverage

| Inventory | Full UI coverage | Additional evidence |
| --- | ---: | --- |
| Supported element/action pairs | 18 of 18 | Same-page link uses a local fixture whose click changes visible output. |
| Text-entry variants | 7 of 7 | Native HTML inputs use a standalone fixture. The capability lab exercises its textarea, editable content and refusal to fill an input in a password form. |
| Text assertion variants | 3 of 4 | Page, heading and area checks each cover a positive and a mismatch. The legacy linked check has a separately seeded compatibility test for verification, approval and positive/negative replay. New linked checks have no UI authoring path. |
| Bundled fixture families | 3 of 4 | Task list, all nine Discovery routes and five capability lab modules. Authentication remains paused with separate isolation coverage. |

The 22 UI journeys include 13 short, six medium, two long and one extended flow. Each verifies fixture state independently during flow verification and approved execution before checking Results and History. The task-list journey reloads History after restarting the review server. The laboratory's destination, nested context, query-scoped test page and download remain boundary cases. Task controls that appear only after adding a row depend on future post-action discovery. The [ledger](../../tests/discovery-lifecycle-coverage.json) names the specific scenarios and supporting safety tests.

At `d116d1b`, [full deterministic CI](https://github.com/leonard01/testlattice/actions/runs/47506230125) passed 424 unit tests, 15 smoke cases and 431 browser and runner cases. The full browser test step took 7.2 minutes with two workers. Live Groq was skipped. Independent review and [manual acceptance](../manual-testing/discovery-lifecycle-regression.md) remain pending.

## Full lifecycle contract
Start from clean isolated test state and actual bundled fixture variant. Through real TestLattice UI: scan page; choose, name and save observed elements; create ordered flow with real saved IDs; verify; use saved flow to create draft; review and approve; save; run approved test; inspect Results and History. Verify actual fixture effects independently of runner verdict and UI descriptions. Reset fixture state for verification and saved execution, preserving intended test data independence. No AI provider calls, no injected saved records as shortcuts in a claimed full E2E. Reuse existing harness and parameterized UI helpers; unit/API/direct browser tests supplement lifecycle coverage. Preserve immutable approved snapshots, exact expectations and current restrictions.

## Fixture inventory and coverage matrix
| Bundled family | Initial coverage focus |
| --- | --- |
| Task list (3000) | Supported same-page task creation, completion, clearing/deleting where supported, assertions and ordinary Fixture-mode lifecycle separately. |
| Discovery elements (3201 /) | Initial scans, labels/aliases, pagination, bulk saves, recall, restricted controls and state flags. |
| /flow and expanded flow | Mixed text, button, checkbox and other eligible controls; repeated operations and dependencies. |
| /controls | Native dropdown, radio, number; exact label/value constraints. |
| /prototype-controls | Slider, date, time, colour, disclosure, switch and fixture-only file attachment. |
| /headings, /text-areas | Exact page/heading/container-scoped text, true/false outcomes, observation versus assertion, same text outside intended scope. |
| /target-identity, /target-identity-multiple, /other | Changed/ambiguous targets, recovery, page isolation and navigation refusal. |
| Capability lab (3202) | Inventory all modules (/native, /widgets, /interactions, /contexts and root); cover supported combinations and explicitly account for unsupported ones. Existing lab smoke alone is insufficient. |
| Authentication fixture (3200) | Default-disabled auth/memory restrictions and isolated experimental regressions; not a positive v0.3 Discovery authentication claim. |

Inspect actual route and action contracts at implementation. Use existing [interaction checklist](discovery-interaction-checklist.md) as the starting inventory, not as a substitute for code. Matrix fields: supported pair/variant, route, scenario ID, flow length, lifecycle stage coverage, verification and approved execution evidence, independent oracle, negative/boundary evidence, status (covered/partial/missing/unsupported/paused/blocked), CI/commit. All supported interactions including both directions (fill/clear, check/uncheck, expand/collapse, on/off) and assertion variants must have evidence. Unsupported controls, cross-page navigation, restricted inputs and unsupported URL variants are negative or excluded with reason; do not add capabilities to satisfy coverage.

## Scenario length
Proposed authored-step bands: short 1–3, medium 4–8, long 9–15, extended 16–25 where practical and within schema limits. Exclude setup navigation; avoid padding. Include distinct journeys in each applicable band, short and longer on each eligible family when meaningful, mixed native controls, repeated state-setting, long flow with late failure, and multiple assertions. A long test must validate the whole sequence, not merely the last screen. Include independent actual state checks, failing assertion vs execution failure, skipped later steps, missing/changed/duplicate/disabled targets, invalid inputs, reload/restart recall, safe upgrade/repair as supported, stale/forged snapshots and old approved tests after source edits. Assert no unintended actions; verify reports/history match exact run identity and step outcomes.

## Delivery and acceptance
1. Audit baseline; report actual denominator and covered/partial/missing supported combinations, existing site usage and meaningful gaps. Propose focused scenarios and deduplicate overlapping checks.
2. Implement missing coverage incrementally; use controlled fixture state and deterministic providers or no provider, no hosted calls. Add a machine-readable coverage manifest/check and test for new supported pairs not accounted for. Every bundled family accounted for; distinguish unsupported/paused cases from coverage failure.
3. Target 100% of inventoried supported element/action pairs and assertion variants with full lifecycle evidence, not 100% of HTML capabilities. No false passes/wrong targets. Review remaining material gaps and agree any justified exclusions before release. Report actual results and runtime, not invented counts.
4. Keep focused sanity fast; larger coverage in full deterministic suite and existing scheduled regression. No blind retries or weakened assertions. Run typecheck/build, relevant unit/browser checks, sanity and final full deterministic CI; provide manual checklist and independent review. No scope expansion, live Groq, merge, tag or publication without explicit approval.
5. For v0.4 onward, update manifest whenever new supported capability ships, including dynamic Discovery, navigation and component construction. Test combinations and boundaries, not just new happy paths.
