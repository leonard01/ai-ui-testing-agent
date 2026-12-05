# Changelog

This project is a pre-1.0 prototype. Release increments are deliberately small; later `0.2.x` updates can add focused functionality as well as fixes.

## [0.3.0] — TestLattice: Discovery and Reporting (unpublished release-notes draft)

The project is being renamed from AI UI Testing Agent to TestLattice. v0.3 establishes a deterministic way to discover application controls, build and verify reusable single-page flows, create approved executable tests, and investigate results. AI-assisted natural-language generation remains available as a separate authoring option. The following notes describe the intended frozen release scope; final candidate verification, visual refresh acceptance, version bump and publication remain separate release gates.

**TestLattice is an actively developed proof of concept (POC), not a production-ready testing platform.** Each release is intended to expand supported functionality and improve reliability through development, feedback and regression testing. Current coverage is deliberately limited; successful tests on one site do not guarantee compatibility with other websites. The bundled test sites are the recommended starting point for evaluating the capabilities of the current release when used with TestLattice.

### Try the current capabilities

With Node.js 22+, install the dependencies and Chromium (`npm ci`, `npx playwright install chromium`), then run `npm run start:demo` from the repository root. Open TestLattice at [http://127.0.0.1:3100/](http://127.0.0.1:3100/) and try the bundled local sites:

| Bundled site | What to evaluate |
| --- | --- |
| [Task list](http://127.0.0.1:3000/) | Basic test creation, review, execution and results. The prewritten demonstration (Fixture) mode requires no AI key. |
| [Element discovery](http://127.0.0.1:3201/) and [manual flows](http://127.0.0.1:3201/flow) | Scan, save/name controls, build and verify same-page flows, and create approved tests. |
| [Native controls](http://127.0.0.1:3201/controls), [headings](http://127.0.0.1:3201/headings) and [results areas](http://127.0.0.1:3201/text-areas) | Explore supported interactions and scoped visible-text assertions. |
| [Capability laboratory](http://127.0.0.1:3202/) | Explore a wider range of browser controls and scenarios; not all lab features are supported by this release. |

These controlled examples give a practical indication of current functionality, not a guarantee of exhaustive control coverage or real-world reliability. The bundled authentication fixture is retained for development; dedicated Discovery authentication is disabled in v0.3. See the [interaction checklist](docs/design/discovery-interaction-checklist.md) and limitations below. Press Ctrl+C to stop the demo servers.

### Added and improved
- Independent, read-only single-page element discovery with persistent saved elements, editable names, scan history, explicit save and dependency protection.
- Ordered flow authoring, supported native interactions, flow verification, and reviewed test creation from saved flows without a model or API key.
- New Test defaults to **Use saved flow**. The editable instructions and file import appear when hosted AI is selected, and the prewritten demonstration can generate without a description.
- Exact visible text checks at a flow step (page, selected results area or native heading) and temporary post-action text observation.
- Live target identity and actionability checks. Changed, ambiguous or legacy unverified targets require explicit review, reselection and fresh test approval rather than silent replacement.
- Flow verification explains when a saved link leads to another page on the same site. [Same-site page navigation is planned for v0.4](docs/design/v0.4-component-release.md#next-release-discovery-backlog).
- Detailed run reports and suite failure triage, expected/observed evidence where recorded, offline HTML export, historical trends, pass/fail heatmap and History drilldown.
- TestLattice branding and dark/light visual refresh (#168) are included in the planned release; confirm actual implementation and acceptance before publication.

### Known limitations — read before using Discovery and flows
- **Initial-state inventory, not full application discovery.** The scanner inspects a bounded rendering of one page (currently up to 2,000 DOM nodes and 200 supported controls). It may return supported controls already in the DOM that are hidden, disabled or read-only; these are observations, not proof that the control will become available or usable. Controls created only after an interaction (e.g. opening a modal or revealing a form) cannot be found by the initial scan if absent from the DOM. There is no general scan-after-flow-step authoring operation, automatic exploration or state graph in v0.3. Find new text captures bounded text after selected interactions, not a reusable control inventory. [Dynamic Discovery #170](https://github.com/leonard01/ai-ui-testing-agent/issues/170) is planned for v0.4.
- **Element naming and identification.** New controls have generic names such as button1 or textbox5. Users must identify and name intended controls themselves. Readable observed page labels/context and optional visual identification are planned under [#169](https://github.com/leonard01/ai-ui-testing-agent/issues/169). Repeated labels and changed DOM can require explicit review; no guaranteed automatic repair or locator identity across application changes. Legacy position-only records require review before execution.
- **Discovery URL and link restrictions.** Pages whose addresses contain query parameters (`?`) or fragments (`#`) cannot currently be used to save or recall elements, even when the page can be scanned. Use a supported HTTP(S) page address without credentials, query or fragment; do not strip a query/fragment if that changes the intended application state. For native link execution in saved Discovery flows, the destination must remain the exact saved page address; links that navigate elsewhere, open another window or download a file are not supported by that flow contract.
- **Single-page testing only in Discovery.** Flow verification and approved tests created from saved Discovery flows operate on one exact page URL, not an entire website. Clicking a button, link or other control that navigates to a subpage (e.g. `/catalog` → `/catalog/details`) is unsupported in v0.3, even on the same origin. The interaction fails or is blocked and later steps are not executed. Reloads, popups and downloads are also restricted. Users may scan supported subpages individually and create separate single-page flows, but cannot chain these into one multi-page Discovery test. Reviewed same-origin navigation is planned for v0.4 ([#170, increment D](https://github.com/leonard01/testlattice/issues/170)). This limitation applies to saved Discovery flows and tests derived from them; ordinary reviewed tests use their own existing navigation contract. Component extraction/composition, reusable parameters, graphical flow construction, runtime variables, conditional branching and dynamic assertions are later work ([#164](https://github.com/leonard01/ai-ui-testing-agent/issues/164)). No arbitrary script execution.
- **Supported interactions are deliberately bounded.** Ordinary buttons/links, eligible textboxes and checkboxes, supported native radio, single-select dropdown (exact unique enabled option label), number, range, date, time, colour, disclosure and checkbox-backed switch variants are covered by specific contracts. Custom comboboxes, virtualized lists, rich interactions, frames and shadow DOM are not comprehensively supported. File attachment is limited to a bundled sample on the local prototype fixture. A control being discovered does not establish that every interaction is supported. See the [Discovery interaction checklist](docs/design/discovery-interaction-checklist.md). Sensitive/credential forms are restricted in ordinary Discovery.
- **Assertions and evidence.** Discovery Find text verifies exact visible text within the chosen scope; a blank expectation is an observation, not an approved executable assertion. It does not establish backend correctness or full requirement coverage. General saved-element visibility assertions and broader dynamic/control-state checks remain backlog. Reports display evidence that was actually recorded; screenshots/traces may be unavailable on some execution paths (including flow verification/flow-derived paths). Full per-step screenshot timeline and AI audit are not implemented ([#165](https://github.com/leonard01/ai-ui-testing-agent/issues/165)). History reflects retained local records, not a tamper-proof audit log; exports contain only approved shareable evidence.
- **Memory and authentication.** Advanced automatic learning, memory-based retrieval/generation/recovery, guided discovery and dedicated credential/authentication workflows remain disabled in the default shipped workspace under [#163](https://github.com/leonard01/ai-ui-testing-agent/issues/163). Saved elements, flows, ordinary generation and current-run diagnostics remain available; the old login-before-shopping heuristic is not restored. Preserved experimental code/data are not released functionality. [#159](https://github.com/leonard01/ai-ui-testing-agent/issues/159) remains a future reactivation gate.
- **AI remains nondeterministic.** Generated steps, locators and expectations require human review; schema-valid output or passing execution alone does not prove intended coverage. Generation/regeneration is not a general later-state discovery engine. Hosted provider limits/errors apply; fixture/mocked deterministic CI cannot establish arbitrary-site or live-model reliability. No guarantee of generation success.
- **Environment and platform.** Local Playwright/Chromium browser-testing prototype, not a hosted multi-user QA service. Suite execution is serial; no dedicated API/mobile/load testing. Protected sites may block automation; no CAPTCHA or access-control bypass. Use authorised synthetic test environments and reviewed data, particularly for interactions with side effects.

### Verification and publication
The final release candidate must complete the applicable independent review, manual acceptance, safety gates and full deterministic regression. Earlier green CI and acceptance checkpoints are documented in [DEVELOPMENT_HANDOVER.md](DEVELOPMENT_HANDOVER.md); do not represent them as final-candidate results. Live hosted-model experiments require separate approval. Before publishing, update the actual version, final feature list, verified test totals/commit, known limitations and release links. No tag or release is implied by this draft.

## [0.2.0] — Release-ready; Git tag and GitHub release pending

### Added
- **Incremental AI reinterpretation:** Replace one selected test step, or that step and all following steps, with a reviewed AI-generated patch. Preserve approvals and IDs outside the changed range; require human approval of replacement steps.
- **Resumable working drafts:** Save incomplete reviews independently of runnable tests, reopen drafts after restarting, and retain original versus amended instructions.
- **Existing-test editing:** Reopen saved tests, explicitly save changes or save a separate test without silently modifying an approved script.
- **Application-memory proof of concept:** For each website origin, derive limited evidence from fully passed approved shopping workflows that logged in first. Offer an optional, unverified login-prerequisite suggestion; do not store credentials or raw DOM in this memory.
- **Help and configuration onboarding:** Prominent Help dialog; tracked `.env.example`, GroqCloud key instructions and link to https://console.groq.com/keys.

### Improved
- **Run Tests usability:** Side-by-side suite/test selection, selected-suite filtering, and step timeout controls (5, 10, or 15 seconds).
- **Saved-test website selection:** After approving and saving a JSON test, Run Tests now selects the script's persisted website suite and matching execution URL instead of retaining the previously selected site.
- **Generation/review clarity:** Readiness and progress messaging, explicit required fields, active URL source highlighting, and clearer failed-generation handling that avoids saving stale draft steps.
- **Draft generation diagnostics:** Review initial-page HTTP/load evidence, allowed/blocked cross-origin resource counts and validated generated JSON. Advisory warnings identify unexpected error-page assertions and missing quoted requirement values before approval.
- **Real-website compatibility:** Permit public HTTPS GET/HEAD subresources (such as CDN scripts, styles and read-only API responses) during initial inspection and Playwright execution; continue blocking cross-origin navigation, third-party unsafe methods, IP literals and obvious local hosts. This does not bypass site-specific anti-bot restrictions or genuine website errors.
- **Blocked-site fail-closed generation:** When the inspected website returns HTTP 4xx/5xx, stop before contacting the AI model and show the upstream status/resource diagnostics. Never offer a synthetic test that treats an access-denied/error page as successful application behaviour.
- **403 error guidance:** Highlight that website security may be blocking automation, while explicitly noting that HTTP 403 can also mean missing login, access permissions or network restrictions; suggest contacting the test-environment owner.
- **Search-result assertion correctness:** When a tester asks to validate returned search results, scope the expected text to identifiable result cards rather than the search field, heading, navigation or whole page. Fail safely if no matching result card is found; preserve the scope in review UI, preflight and Playwright export.
- **Search submission correctness:** For one explicitly quoted search query, if the AI mistakenly proposes pressing Enter on an identifiable search input without first typing the query, add a separate human-reviewable Fill action and clarify the submit step description. Avoid inventing queries or changing unrelated Enter actions.
- **Regression coverage and stability:** Automated validation of new workflows and safer HTTP test-server cleanup.

### Known limitations
- AI step generation can be non-deterministic. Incremental regeneration uses an **initial** page snapshot rather than replaying the already-approved prefix to observe later page state.
- Per-website memory is deliberately narrow, based only on qualifying login-then-shopping observations; it does not discover or store credentials, retrieve arbitrary past tests, or prove login is mandatory.
- The primary browser execution engine is Playwright/Chromium; framework-neutral JSON definitions are not a second framework-free runner.
- Real-model GroqCloud quality and arbitrary-site success are not guaranteed by fixture/mocked CI tests. GroqCloud usage limits apply.
- Inferred login prerequisites and credential values are **not verified**: reviewers must confirm authorised test credentials before approving generated authentication steps (see [issue #45](https://github.com/leonard01/ai-ui-testing-agent/issues/45)).
- General AND/NOT assertions, independent multi-term search predicates and same-site duplicate-name rejection are tracked for v0.3 ([#61](https://github.com/leonard01/ai-ui-testing-agent/issues/61), [#60](https://github.com/leonard01/ai-ui-testing-agent/issues/60), [#59](https://github.com/leonard01/ai-ui-testing-agent/issues/59)).

### Verification
- **Maintainer's manual functional acceptance completed 23 November 2026.**
- **Latest release-candidate CI:** [successful GitHub Actions run on `main`](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/45160164806), commit `cfb9ead`: **3/3 independent UI E2E smoke tests**, **119/119 browser regression tests**, plus type-check, build and unit/schema validation.
- Automated CI uses controlled fixtures/mocks and does not establish hosted GroqCloud quality. The project is a local prototype with human-reviewed tests, not a production-ready autonomous QA platform.
- Publication of the `v0.2.0` tag and GitHub release is a separate maintainer action. No published release is implied by this changelog.

## v0.1 baseline

Initial working prototype covering plain-English test generation, explicit human approval, validated JSON scripts, website suites, Playwright execution, diagnostics and repairs, execution history, traceability and portable Playwright export. Exact published versions are tracked at [GitHub Releases](https://github.com/leonard01/ai-ui-testing-agent/releases).
