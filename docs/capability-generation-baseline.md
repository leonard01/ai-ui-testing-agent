# Capability generation baseline — 18 cases

Run: 46232732672; commit 7a4105b. Model openai/gpt-oss-20b; JSON policy, low reasoning, memory disabled. Nine deterministic controls passed. 9 GEN-VALID (partial static checks only), 3 GF, 6 GEN-FIDELITY-FAIL. This is not an execution pass rate.

| Case | Observation | Investigation |
|---|---|---|
| C03 | Root requirementIds rejected; visible assertion targets status rather than reference text | Metadata placement; target fidelity |
| C06 | Missing assertion provenance | Conservative review-only inferred provenance; never claim requirements or human confirmation without evidence |
| C07 | Missing select-option value and assertion provenance | No invented selection value; inspect option labels/values and prompt |
| C09 | Replaced requested scoped click and assertion with count zero | Requirement substitution; review gate |
| C11 | Unscoped intent Inspect despite explicit row | Preserve container constraint |
| C12 | Replaced group workflow with URL assertion | Requirement substitution; inspect snapshot truncation |
| C15 | Exact/default instead of contains; wrong status target | Preserve comparison and target |
| C17 | Current URL and unrelated task status instead of link workflow | Link role/snapshot coverage and requirement fidelity |
| C18 | Clicked unrelated completion/removal controls; changed singular task count | Preserve identity and exact literals |

Earlier diagnostic run 46230783873:
- F01: action-level within with text target. Existing recovery accepts only role target, correctly refuses to broaden this locator.
- F05: role hasText on assert-count is unsupported by current schema. Evaluate extending count scope with correct independent execution/negative tests, not dropping the filter.
- F09: role target text on assert-count; do not remove item constraint.

Next: compare focused module snapshots with full laboratory; strengthen oracle to check target identity, not just action kind; retain negative cases and no automatic acknowledgement of coverage gaps. Record all fixes against reproducible defects. No generation success claim from schema validity alone.

## Isolated module comparison — original inspection

Run 46234906852; commit 95e6c13; same model, JSON policy, low reasoning, 2500 completion budget, memory disabled. All nine selected failures attempted; no rate limits. Nine deterministic controls passed. One GEN-VALID, three GF, five GEN-FIDELITY-FAIL. This is a selected failure subset, not an independent population or execution pass rate.

| Case | Focused result | Evidence |
|---|---|---|
| C03 | Fidelity failure | Fill value changed to "Search records with Notebook"; visibility target shortened to "Reference" |
| C06 | Schema failure | Missing assertion provenance repeated |
| C07 | Fidelity failure | Radio click instead of check; actual select value "north" replaced by label "North"; submit button targeted by label |
| C09 | Schema failure | Unsupported within placement in target |
| C11 | Partial checks passed | Row scope preserved and expected assertion text correct |
| C12 | Fidelity failure | Generic Activate button without Group Beta scope |
| C15 | Fidelity failure | Changed expected text and omitted contains mode |
| C17 | Schema failure | Invalid JSON |
| C18 | Fidelity failure | Completion omitted entirely; delete target name does not match actual button |

Original inspection diagnostics (run 46234961203, commit 9560313) confirmed missing link discovery, option values, container text and visible paragraphs. Enhanced inspection build, unit tests, fixture and inspection checks, sanity and targeted regression passed (run 46235477268, commit e958e3d). Enhanced combined generation is a separate pinned run 46235477267. Do not infer causation from single stochastic samples. Radio click can be a valid alternative; the initial structural oracle intentionally remains frozen for comparability while the identity audit checks alternate action and actual option value separately.

## Enhanced inspection comparison

Run 46235477267; commit e958e3d. All 18 cases attempted, no rate limits. Nine GEN-VALID, five GF, four GEN-FIDELITY-FAIL. All nine deterministic controls passed. The named-target audit passed for the nine structurally valid cases, but does not establish runtime resolution.

| Case | Original | Enhanced |
|---|---|---|
| C01 | GEN-VALID | GF: root requirementIds |
| C02 | GEN-VALID | GEN-VALID |
| C03 | GF | Fidelity: assert-text substituted for assert-visible |
| C04 | GEN-VALID | Fidelity: assert-text substituted for assert-visible |
| C05 | GEN-VALID | GEN-VALID |
| C06 | GF | GF: missing provenance |
| C07 | GF | GF: missing provenance |
| C08 | GEN-VALID | GF: root requirementIds |
| C09 | Fidelity | GEN-VALID |
| C10 | GEN-VALID | GEN-VALID |
| C11 | Fidelity | GEN-VALID |
| C12 | Fidelity | GEN-VALID |
| C13 | GEN-VALID | GEN-VALID |
| C14 | GEN-VALID | GEN-VALID |
| C15 | Fidelity | Fidelity: unrelated state-changing click; changed assertion |
| C16 | GEN-VALID | GEN-VALID |
| C17 | Fidelity | GF: unsupported link role and root requirementIds |
| C18 | Fidelity | Fidelity: incomplete workflow and incorrect status |

Scoping improved from 1/4 to 4/4; overall structural score stayed 9/18. These are single stochastic observations. Root-level requirement ID recovery must never infer step mappings or suppress review warnings. Clarify provenance, visible versus text assertions, exact comparison and supported link locator strategy in the generation prompt. The queued extended run 46236625243 remains pinned to pre-fix commit 956584a and is a baseline for the 22 new scenarios, not validation of these fixes.
