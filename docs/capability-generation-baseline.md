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
