# Development handover · 30 November 2026

## Start here

Repository `leonard01/ai-ui-testing-agent`, branch `feat/discovery-authentication`. Confirm HEAD and CI before making changes. Read [AGENTS.md](AGENTS.md), the [Discovery design](docs/design/discovery.md), the [engineering reviews](docs/engineering-reviews.md), [README](README.md), and [roadmap](ROADMAP.md). Use deterministic fixtures and injected providers. The maintainer has reserved live Groq calls, main merges, and releases for separate approval. Authentication issue [#160](https://github.com/leonard01/ai-ui-testing-agent/issues/160) remains paused.

## Active Codex handover — increment 5: single saved flow reuse in test creation

**Scope:** The maintainer confirms Discovery verification works and requests the next handover. Implement only the deterministic single-flow reuse increment in [Discovery design section 17](docs/design/discovery.md#17-increment-5--use-one-saved-flow-in-test-creation). No application code changed in this handover. Prior manual acceptance is reported by the maintainer, not independently reproduced here.

1. Confirm remote HEAD, CI and existing flow authoring/verification contracts. Inspect `src/manual-discovery-flow-store.ts`, `src/manual-discovery-flow-verification.ts` (locate actual mapping module if named differently), `src/runner.ts`, `src/schema.ts`, `src/review-server.ts`, and `demo/review.html`. Reuse the server-side resolver, action mapping and restricted runner.
2. Add Use saved flow to New Test's Generate with selector. Recall exact-URL flows locally; require test name and one saved flow. Construct a deterministic reviewable draft from the server-resolved snapshot. No AI, target scan, unrelated demonstration steps or invented requirements. Clearly distinguish this mode from AI generation.
3. Integrate explicit approval, saved test recall and Run Tests/results/history using a narrowly validated interaction-only flow-derived test path. Existing ordinary test schema requires assertions: preserve this requirement, do not fabricate an assertion or permit a generic bypass. Pin source URL, source flow/element revisions and exact resolved steps as a server-validated snapshot. Initial draft is read-only except naming/organisation. Later flow changes do not silently change saved tests. Reject inconsistent or tampered input. Preserve the restricted single-page runtime safeguards, no learning and no raw sensitive artifacts; safe ordinary run summaries/history are allowed for explicitly saved tests. Other test modes stay intact.
4. Test the full lifecycle and independent fixture side effects, all supported actions, missing targets/skipped steps, navigation and sensitive-control refusal, stale input, source changes, restart, invalid provenance, ordinary assertion requirement, zero AI/browser calls during draft construction and zero model calls during execution. No unreviewed execution. Verify existing Discovery and ordinary regression paths. Do not force unsupported editing/export/repair/suite operations into scope; fail closed with a clear explanation if encountered.
5. Run typecheck/build, targeted deterministic tests and appropriate CI. Reproduce and diagnose failures, preserve existing gates, commit focused changes, update design/handover/README and provide manual acceptance steps. Stop for independent review and maintainer acceptance.

**Engineering defaults:** fixed copied flow snapshot rather than live references in saved tests; narrowly scoped interaction-only test variant; no new assertions. Document the actual storage/validation and supported paths. Treat successful execution as action completion, not outcome verification. Structural locators remain potentially stale.

**Excluded:** multiple flows, parameters, AI/semantic selection, new actions or element types, passive assertion targets, Require verification checkbox, automatic repair, dynamic/multi-page discovery, authentication, live Groq, main merge and release. Broader expansion in section 16 remains planned. Preserve old data, paused features and #159.

**Implementation checkpoint.** Started at remote `3896894` with its [baseline CI gate passing](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46438497594). New Test loads one flow from the exact page and opens a read-only interaction draft with the source revisions and reviewed literal values. Approval rechecks the snapshot and writes a signed record in the ordinary website catalog. The workspace key at `generated/.saved-flow-test.key` must travel with backups of these approved copies. Single-test dispatch reuses the restricted runner and writes only sanitized Reports and History data. Pending drafts are temporary. Editing, working-draft save, export, repair and batch execution remain outside the saved-flow test path. Ordinary schema validation still requires assertions. See the [increment 5 acceptance checklist](docs/design/discovery.md#increment-5-manual-acceptance).

**Targeted validation.** Typecheck, build and five Chromium cases passed. The new cases cover same-URL choices, draft review and approval, the signed snapshot after source edits or deletion and server restart, ordinary Run Tests and History, and independent observation of all five interactions. They also cover stale input, forged edits, unsigned ordinary saves, unapproved runs, setup failure, missing and changed targets, navigation and sensitive-control refusal. No browser context was opened during the new draft and approval path. The first Windows run exposed result polling that reached its deadline before the navigation case completed. The test now awaits actual browser-context closure before checking the asynchronously persisted result, with its assertions and deadlines intact.

**Regression correction.** All 417 local unit tests and five ordinary browser regressions passed, including prewritten generation, mocked Groq, approval, naming and execution. The [first full CI run](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46442090835) stopped at the independent smoke gate. Its existing `getByLabel("Application URL")` locator also matched the hidden saved-flow chooser because that chooser's label contained the same phrase. The chooser now uses **Saved flow to reuse**. The new browser test checks that the Application URL label remains unique in both modes. The original smoke tests remain unchanged.

**Local retest.** After the label fix, the combined smoke and saved-flow Chromium run passed 16 of 17 cases. The existing website-suite smoke case timed out waiting for its second fixture draft while ordinary generation was still in progress. That case passed unchanged when run alone.

**GitHub validation.** Implementation commit `5e41367` and label correction `c38008b` are published on the feature branch. The corrected [full deterministic gate](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46442747355) passed typecheck, build, 417 unit tests, 12 independent smoke tests, 378 browser and structured-runner tests, and capability checks. The live Groq job was skipped.

**Next step.** Independent review and maintainer acceptance of increment 5. Use the checklist to verify the fixed copy after changing the source flow, and use the missing-button fixture to verify failure and not-executed counts.

## Open maintainer feedback — next correction batch

The maintainer confirms flow execution works but reports newly saved elements unavailable after rediscovery on a page with an existing flow. See [DISC-R01](docs/engineering-reviews.md#disc-r01--newly-saved-controls-reported-unavailable-after-rediscovery). Reproduce the full sequence before a fix; distinguish unsupported types from supported controls incorrectly blocked. Preserve existing guards and improve unavailable reasons. Reloading saved flows did not help; three textboxes and one checkbox work manually on the website but are unavailable in Flows. Prioritise scanner/persisted eligibility evidence, including disabled/readOnly/flowTextEntry and actual native/custom control semantics, over a refresh-only fix. Reproduce before correction. No code changes or verified fix yet.

## Historical Codex handover — increment 4: verify with test run

**Approved scope:** maintainer requests execution next, with **Verify with test run** beside **Save flow** in Discovery → Flows, and lightweight inline results. Read [section 15 of the Discovery design](docs/design/discovery.md#15-increment-4--verify-a-saved-flow-with-a-test-run). Increments 2a and 3 are implemented; maintainer authorises progression, not a claim that each manual case was independently verified.

1. Inspect current HEAD, CI, `src/manual-discovery-flow-store.ts`, `src/discovery-element-store.ts`, `src/runner.ts`, schema and flow editor. Reuse existing storage and runner. No second executor or ordinary test creation path.
2. Resolve the exact saved flow and current element references server-side; check revisions and all action/value compatibility before launch. Use saved-only execution for now. Map the five existing actions to runner contracts; Clear text is fill empty. Keep initial navigation separate from authored results. Require live target compatibility and single-page scope; fail safely on uncertainty. No silent repair or fallback. Keep runtime checks narrowly scoped to Discovery flow execution so ordinary runner semantics remain intact.
3. Add the button beside Save flow and transient results beneath it: running state, overall verdict, duration, passed/failed/not-executed counts and compact ordered step statuses with sanitized failure reason. Stop at first failure; manual edit/save/rerun from the beginning. Setup failure is separate. Explain disabled button state and prevent concurrent runs. Bind results to the run snapshot and invalidate the display on draft/page changes.
4. Test the success and failure paths against a controlled fixture with independently observed effects. Cover all five action kinds, missing/ambiguous/incompatible targets, single-page navigation constraints, stale/invalid input, skipped steps, setup failures, stale display, fresh reruns, zero provider calls and no mutation of saved definitions or ordinary tests/history/learning. Preserve existing ordinary workflow tests. No automatic learning or persistent verification status. Clean up transient runner artifacts and avoid returning raw errors or secrets.
5. Run typecheck, build, targeted deterministic regression and appropriate CI. Diagnose failures before changes. Commit reviewable work, report real results, update design/handover, provide manual acceptance steps and stop for independent review.

**Excluded:** AI, automatic recovery, retries/skip, assertions, per-step Require verification checkbox, test creation integration, Run Tests navigation, multiple flows, parameters, authentication, multi-page discovery, persisted verification flags/history, live Groq, main merge and release. The new button verifies successful execution of actions, not business outcomes. Initial engineering default: saved unchanged flows only, no implicit save; transient results only.

**Implementation checkpoint.** Increment 4 started at remote `f13975e` after its [baseline compile gate](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46430578600) passed. The verify endpoint pins the flow and element revisions and revalidates saved references under the page lock. It uses a restricted entry point to the same runner, with a fresh browser context, a single exact initial document request, live target checks and no artifact output. Setup errors and step failures have separate sanitized results. Discovery invalidates results when the draft, selected flow or page changes. The known limitation remains that a position and control type cannot distinguish same-type substitutions. See the [increment 4 manual checklist](docs/design/discovery.md#increment-4-manual-acceptance).

**Targeted validation.** Local typecheck, build and all three flow-verification Chromium tests passed. The fixture independently recorded all five interactions. The tests exercised dirty drafts, duplicate requests, invalid or stale snapshots, a manually corrected rerun, missing and ambiguous controls, changed or sensitive controls, redirects, new windows, same-document URL changes and setup errors. They also checked that requests to unapproved documents were blocked, the records stayed unchanged and no provider or persistent run output was used.

**Local regression.** All 417 unit tests passed with loopback access. The combined existing Discovery and runner browser run passed 13 of 14 tests. The ordinary assertion-evidence case recorded the expected observed text but its locator evaluation reached the 150 ms timeout before it could report the mismatch. The same case passed unchanged in isolation. Both manual fixture modes responded successfully and the missing-button mode omitted only the task button.

**GitHub validation.** Implementation commit `dfbcdb1` passed the [full deterministic CI gate](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46433099315). Typecheck, build, 417 unit tests, 12 independent smoke tests, 376 browser and structured-runner tests, and the capability checks passed. The live Groq job was skipped.

**Next step.** Maintainer reports verification works. Detailed manual failure-case acceptance and independent review remain separate evidence; do not claim unreported results. Next expansion is in design.

## Historical Codex handover — element refinements and manual flow authoring

**Date:** 30 November 2026. Implementation started at remote `939f970`, with [baseline CI passing](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46423835570). The maintainer approved increments 2a and 3 after increment 2.

### A. Element management refinements (increment 2a)

Follow [section 13 of the design](docs/design/discovery.md#13-element-management-refinements--next-handover).

- Add **Add all on current page** (select every eligible row on the current 10-item page for the existing explicit save; do not save silently or change selection on other pages).
- Add a dropdown of previously successfully scanned URLs, with manual URL entry retained; local bounded history survives restart, including scans with no saved elements. Selecting a URL does not scan.
- Edit saved element names and delete saved elements with explicit confirmation. Preserve IDs and locators when renaming. Never cascade-delete. Preserve the existing scan and rediscovery safeguards.

Complete targeted tests and make a reviewable checkpoint before B.

**Implementation checkpoint.** Current-page bulk selection retains selections elsewhere and leaves saved overlaps unavailable. The last 30 successfully observed saveable addresses are stored separately, including scans without saved controls. Name-only edits preserve IDs and locators. Confirmed removal retains the page revision and requires a fresh scan to add the control again. See the [2a manual checklist](docs/design/discovery.md#increment-2a-manual-acceptance).

**Validation.** Typecheck, build, all 6 focused storage tests and all 5 element Discovery browser tests passed locally. Checkpoint `8876e39` passed the [GitHub sanity gate](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46425622161). Browser coverage includes page-local selection, unsaved scan history after restart, saved name edits and confirmed deletion.

### B. Manual flow editor (increment 3)

Follow [section 14 of the design](docs/design/discovery.md#14-increment-3--manual-single-page-flow-authoring).

- Discovery sub-items: **Elements** and **Flows**. URL selection and saved-flow dropdown scoped to that exact URL. Create new named flow, edit existing, delete flow with confirmation.
- Each ordered step selects a saved element, then a compatible interaction. Show a value input only if required. Add, edit, remove and reorder steps; retain unsaved edits or warn before discarding.
- Store stable flow/step IDs and saved element references, not duplicated names/locators. Nonblank unique flow name per URL; at least one complete step. Enforce references and actions server-side. Local versioned atomic JSON; recall without scanning. Protect referenced elements from deletion and list dependent flows. Ensure coordinated writes cannot produce dangling references.
- Keep the first action subset small: Click, Enter text, Clear text, Check, Uncheck where compatible with the existing contracts. Use non-secret literal input data. Clearly defer other actions. Saved means authored, not executed or validated.
- The additional safeguards and narrow action subset are implementation defaults for this batch; record any material deviation and its rationale. Do not expand scope.

**Implementation checkpoint.** The default workspace now has Elements and Flows. The editor uses current saved element names and server-derived action options. Drafts survive switching sections, and switching the loaded page or flow asks before discarding edits. The loopback authoring API and versioned JSON under `generated/discovery-manual-flows` are independent of the paused authentication workspace. Writes use the same per-page lock as element deletion. New scans record positive text-entry type evidence, so legacy textboxes remain saved with their IDs and locators but are unavailable for Enter text or Clear text. See [implementation details and recovery](docs/design/discovery.md#increment-3-implementation) and the [manual flow checklist](docs/design/discovery.md#increment-3-manual-acceptance).

**Local validation.** Typecheck and build passed. All 10 focused Discovery storage tests passed, including stale and competing writes, both deletion orders, and corrupt data. The 5 existing element browser tests and the new full flow authoring browser test passed. The first flow test run exposed an ambiguous text-field locator caused by the paused editor's hidden “Flow name” field. The test now selects the visible textbox by role, preserving the paused editor. The application fixture checks observed target requests and an injected model stub checks provider calls during authoring and recall. All 416 unit tests passed on the serial rerun with local loopback access. The default Windows sandbox had denied connections in two existing credential API tests. The rebuilt fixture served `/`, `/flow` and `/other` on a spare port while port 3201 was occupied.

**GitHub validation.** Checkpoint `f5c6fb3` passed the [full deterministic gate](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46427546126): typecheck, build, 416 unit tests, 12 independent smoke tests, and 373 browser and structured-runner tests. The capability fixture and production inspection checks passed. The live Groq job was skipped.

**Next step.** Independent review and maintainer acceptance of both increments. Further implementation needs a separate approved scope.

### Validation and stop point

Inspect current HEAD, source and CI first. Reuse existing contracts and storage conventions. Add deterministic unit and browser tests for both stages against controlled fixtures. Cover pagination, local restart, URL isolation, edit/delete, flow order and required values, stable references, deletion protection, invalid/stale writes, no provider calls and no target navigation during authoring/recall. Preserve existing tests, ordinary test workflows and paused data. Run typecheck/build, targeted regression and appropriate CI; diagnose failures before corrections. Commit reviewable checkpoints, report actual results, update design/handover and supply manual acceptance instructions. Stop after increment 3 for independent review and maintainer acceptance.

**Explicitly excluded:** Require verification checkbox (backlog only; no new fields or UI), assertions, flow execution, ordinary test generation integration, flow composition, parameters, authentication, multi-page flows, semantic retrieval, AI calls and advanced discovery. No live Groq, main merge or release. The old authentication implementation and #159 remain separate.

## Historical Codex handover — Discovery increment 2

**Approved by maintainer:** 30 November 2026. Increment 1 is accepted for progression. Increment 2 implements pagination, local persistence, recall and rediscovery. The [approved acceptance criteria](docs/design/discovery.md#11-increment-2-acceptance) and [manual checklist](docs/design/discovery.md#12-increment-2-implementation-and-manual-acceptance) cover this checkpoint.

### Work in order

1. Inspect current scanner, UI, regression tests and branch CI. Preserve the working scan and all paused functionality.
2. Add 10-item pagination to found and saved views. Preserve names and selections across pages; test 23 controls (10/10/3).
3. Add validated, versioned, atomic local JSON storage per canonical page URL, using explicit selected-element save as approval. Store stable IDs, user names, types, locator candidates, supported actions and observed state/time. No raw DOM, form values or secrets. No automatic saving on scan.
4. Add recall by URL with zero requests to the target site or AI provider. Verify after server restart and for distinct paths. Distinguish empty state from error.
5. Require rediscovery to add elements. Preserve saved identities/names and records absent from a later scan. No silent duplicate insertion, remapping, overwrite or deletion. A positional CSS match is not proof of identity; flag uncertainty for review and do not pretend full reconciliation is implemented. Use simple conservative handling.
6. Test all acceptance cases in the design, including edits/selections across pages, explicit save spanning pages, failed scans/writes and invalid files, unchanged and changed rediscovery, zero AI and unchanged ordinary test creation/execution. Keep previous deterministic regression coverage; update intentional UI expectations without weakening the original scanner checks.
7. Run typecheck, build, targeted tests and appropriate CI. Diagnose failures before fixing; report actual results, commits and manual acceptance instructions. Update this handover and design implementation status. Stop for independent review and manual acceptance.

**Boundaries:** No flows, semantic retrieval, AI, authentication, interaction execution, automatic naming, advanced discovery or complex reconciliation. No live Groq calls, main merge or release. No vault key needed. Initial saved URL scope excludes query/fragment/userinfo; do not silently strip them. Existing prototype data must remain untouched.

## Current design checkpoint

Discovery increment 1 implements a single **Page URL**, **Scan page**, and a list of standard controls. It reuses the Playwright inventory, applies interactive-type filtering before the inventory limit, and keeps each editable sequential name separate from the scan-local ID and uniquely observed structural CSS locator. Potential actions are static by type. Every scan starts fresh. The UI reports incomplete or failed scans. Page labels, field values, provider calls and persistent evidence are outside the scan path.

Default server instances pause the earlier advanced routes and guided Discovery hints. The existing authentication gate remains default off. Coverage for those implementations uses explicit test or benchmark opt-ins. Ordinary test generation, execution and execution-derived learning use their existing paths. Prior Discovery and vault data are preserved.

## Increment 2 implementation

- Found and saved rows have separate pagers of 10. Found row edits and selections live in the current scan. Save includes the complete selected set and consumes the scan on success.
- `src/discovery-element-store.ts` holds recent scan tokens in memory. Selected records are taken from the observed scan, and only approved display names come from the request. Storage uses validated, versioned JSON under `generated/discovery-elements`, scoped by the canonical URL and written by atomic replacement with a revision check. Recall reads the file without creating a browser context.
- Saved identity, name and prior observation are preserved on rediscovery. An overlapping locator blocks re-adding that row. Appending a non-overlapping candidate to a saved page requires explicit confirmation that it is new. Structural locators do not establish identity across changed renderings. A failed or redirected scan cannot be used to save against the requested address.
- Maintainer review and manual acceptance are the next steps after deterministic validation. Flow creation, authentication and generation integration remain out of this increment.

### Increment 2 validation

- Started from remote `63f1639` and checked its [baseline CI](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46417088563). Local typecheck, build and all four storage tests passed. A simulated replacement failure preserved the original JSON bytes and left no temporary file.
- Windows browser traces showed that the test was sometimes checking the UI while the scan request was still in progress. The target's 404 was observed even when the earlier combined test did not reach the UI assertion. Scan tests now await the actual response, and partial and failed scans have their own fixture case. The original locator, scan, and error assertions remain covered with the same timeouts.
- The four focused Discovery browser cases passed locally. An ordinary draft-and-execution smoke case timed out during page inspection and passed unchanged in isolation. The full unit suite passed 410/410 when run serially after the existing CLI subprocess test timed out in a parallel Windows run.
- The [full deterministic GitHub gate for `c02f888`](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46420300792) passed typecheck, build, 410 unit tests, 371 browser tests and 12 independent smoke tests. The live Groq job was skipped. Increment 2 awaits independent review and the [manual acceptance checklist](docs/design/discovery.md#12-increment-2-implementation-and-manual-acceptance). Stop here before scheduling any later increment.

## Historical scope — single-page flows after element scanning

Authentication remains behind its existing development opt-in `ENABLE_AUTH_DISCOVERY=1`. The acceptance pack for that prototype is suspended and prior findings AUTH-R01–R09 remain open. Increment 3 implements manual authoring in the default Discovery workspace. Execution and retrieval remain deferred.

## Checkpoints and implementation

| Checkpoint | Functionality and design |
| --- | --- |
| `35b7e99`, `d478e35`, `0e6814f` | Strict draft/account contracts, versioned origin/environment workspace, independent Discovery editor, multiple account metadata profiles, default account and reusable flows. |
| `4404809`, `08181db` | AES-256-GCM vault and loopback status/save/remove API. Current persisted account required. Compare-and-swap uses the actual random vault version. Secret removal precedes account deletion. Server-controlled account and flow tombstones prevent resurrection. Shared scope lock coordinates workspace and credential operations. |
| `f7a29d7` | Renamed the Discovery input to **Discovery site URL**. GitHub's prior sanity failures came from a strict-locator collision with the Test Instructions **Application URL** input, including the readiness assertion. Preserved the old smoke assertions and added a unique-name check. |
| `5683d19` and follow-up hardening | The masked write-only editor scopes credentials to the selected saved account. Run preparation pins flow revision and content, account profile revision, and actual vault version. The preview lists exact approved actions and optional observation paths. A single-use ticket expires in ten minutes. Execution uses a dedicated browser and an origin-bound transport that checks redirect hops. An independent guest visit and a return to the protected page in the authenticated session verify the outcome. Logout requires one current retained authentication prerequisite and verifies subsequent loss of access. |
| Retention and generation | Results are transient until separate human approval. The store retains only bounded structural evidence, provenance, a 30-day freshness window, and quarantine. Vault rotation and draft/profile edits invalidate prior evidence. Negative instructions suppress prior sign-in offers. A current unique account and a matching entry path that still supports the first action are required. Generation can show the prerequisite and pass a generic advisory hint to the provider, with provenance. The verified flow remains separate from the generated test. |
| Suggestions and authenticated states | Suggestions use anonymous read-only inventory and allowlisted labels. Add an independent outcome manually. After independent sign-in, the runner can observe up to four approved protected paths in the same session, comparing with clean guest access. Retained observations have structural fingerprints and visible control counts. |

## Element scanning validation

- Started from `1c51913`. The new Chromium test initially reproduced the missing scan endpoint (`404`). After implementation, local typecheck, build and the scan regression passed. The synthetic page checks interactive-only DOM order, duplicate labels, render-time controls, observed states, unique structural locators, transient renames, scan errors, paused routes and zero provider calls or saved results.
- Locally, 406 unit tests and seven focused Chromium checks passed, including ordinary test creation and execution, default-off authentication and guided Discovery retrieval, and opt-in coverage for the preserved prototypes.
- The [full deterministic GitHub gate for `50ff6a5`](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46414192951) passed typecheck, build, 406 unit tests, 368 browser tests and 12 smoke tests. The live Groq job was skipped. The maintainer subsequently reported scanning works and approved increment 2. The [increment 1 manual checklist](docs/design/discovery.md#10-increment-1-implementation-and-manual-acceptance) remains historical; not every individual manual case was independently reported.

## Historical authentication validation

- Branch start was verified against remote `1ac2dbf`. GitHub CI passed for the [URL fix](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46373795862) and [vault API](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46374951048). The earlier sanity run at `4404809` had 61 passing and 12 failing tests, including duplicate accessible-name errors.
- Targeted API, encrypted-vault, and workspace tests passed 10/10 locally. The targeted authentication, editor, original smoke, and readiness browser rerun passed 7/7, including the original smoke case that timed out on the first local attempt.
- Browser testing uncovered three defects. Chromium's DNS rule also affected its loopback proxy, inventory deduplication hid a sign-in button that shared a heading's name, and the multi-page fixture truncated its original phase cookie. The fixes exempt the loopback proxy, match allowlisted fingerprints within the expected kind, and use an opaque phase token. The chained 307 redirect regression checks that the second origin receives zero requests. A follow-up regression rejects a transient signed-in marker that cannot be reproduced on an authenticated revisit.
- [Full deterministic CI at `5683d19`](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46377390195) passed 404 unit, 365 browser and 12 independent smoke tests. [Follow-up CI at `f571f70`](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46378513872) passed 406 unit and 12 smoke tests and failed one browser assertion when opening retained evidence requested the same scope twice. The same failure reproduced locally. The UI now fetches evidence once after retention and serializes status and evidence reads after edits. The expandable prerequisite is visible inside Test Draft. The final regression must exercise both changes.
- A Windows unit run under concurrent browser load hit an existing CLI subprocess timeout. The unchanged rerun with four workers passed 406/406. Both GitHub runs skipped the live Groq job.
- The local UI checkpoint `83f2aae` passed all six Discovery browser tests and all 12 smoke cases in one run. Two smoke cases had timed out on the previous Windows run. They passed unchanged on the targeted rerun. The regression now verifies that the prerequisite expands in Test Draft and does not submit another login.
- The final code checkpoint `83f2aae` is on the remote feature branch. Its [full GitHub CI](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46382576696) passed typecheck, build, 406 unit tests, 366 browser tests, and 12 independent smoke tests on Node 22. The live Groq job was skipped. The supplementary Windows full browser run was stopped after the exact GitHub gate passed. It showed timing-sensitive failures in existing cases, including a navigation exceeding its unchanged 300 ms deadline.
- Historical next step (now suspended): maintainer manual acceptance using the synthetic authentication fixture. Resume only after the single-page flow milestone and explicit approval. The full deterministic green result applies to the code at `83f2aae`.
- Use `npm run typecheck`, `npm run build`, `npm run test:unit`, `npx playwright test tests/discovery-auth.spec.ts tests/discovery-flow-editor.spec.ts`, `npm run test:sanity`, `npm run test:smoke`, and `npm test`. Browser and HTTP regression tests need loopback access. The isolated runner is separate from the Playwright test page and supports the normal `PLAYWRIGHT_BROWSERS_PATH` configuration.

## Independent review checkpoint

The maintainer has agreed to use Codex for implementation and the ChatGPT project for independent technical review and architectural guidance. The first review is recorded in [docs/engineering-reviews.md](docs/engineering-reviews.md), including what to preserve, six source-review observations, priorities, rationale and proposed acceptance. Read it before subsequent work. Those authentication findings remain deferred. They do not expand the current increment 2 scope. Keep this record current with causes, reasons, commits and verified regression evidence so either agent can take over without conversation access.

## Manual acceptance and boundaries

Follow the [increment 2 manual checklist](docs/design/discovery.md#12-increment-2-implementation-and-manual-acceptance) against the bundled 23-control loopback fixture. The [authentication checklist](docs/authentication-discovery.md#manual-acceptance-checklist) remains available for the paused prototype.

The paused authentication vault assumes a single process and a separately provisioned key. Preserve the key for any existing vault. External assets, WebSockets, service workers, popups, SSO and MFA are unsupported in the isolated authentication context. Account overrides in Test Instructions, the test editor and ordinary execution remain deferred, alongside network/API testing and autonomous exploration.

## Separate release blocker

[#159](https://github.com/leonard01/ai-ui-testing-agent/issues/159) remains open on `feat/live-regression-harness`. Its last documented full CI at `2d489237` passed 388 unit, 359 browser, and 12 smoke tests ([deterministic CI](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46359775013)). The separate live mutation run failed the expected-runtime-outcome gate ([mutation results](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46359775196)). In the execution-memory redirect case, populated memory produced an oracle-valid draft that failed safely. Off and empty failed fidelity before execution. In the guided case, the oracle-valid off draft stopped at the first click instead of the later expected step. Populated and empty failed fidelity. No unexpected pass or navigation was reported. Investigate this independently, without an automatic live rerun or a claim of general generation-fidelity targets being met.
