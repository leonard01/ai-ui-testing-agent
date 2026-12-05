# TestLattice

*Formerly AI UI Testing Agent. Application-aware test automation built around deterministic Discovery, reusable flows and evidence-led reporting, with optional AI assistance.*

**TestLattice is an actively developed proof of concept (POC), not a production-ready testing platform.** Each release is intended to expand supported functionality and improve reliability through development, feedback and regression testing. Current coverage is deliberately limited; successful tests on one site do not guarantee compatibility with other websites. The bundled test sites are the recommended starting point for evaluating the capabilities of the current release when used with TestLattice.

The new product name was selected on 4 December 2026. [Branding and public website task #166](https://github.com/leonard01/ai-ui-testing-agent/issues/166) tracks the remaining branding changes and website design; the existing repository URL, package identity and published release names are unchanged.

**Project direction:** [Product roadmap — from UI testing to a unified AI-native testing platform](ROADMAP.md) · [Roadmap discussion and feedback](https://github.com/leonard01/ai-ui-testing-agent/issues/103)

**v0.2.0 release candidate · AI-assisted browser test creation, review and execution · Playwright-powered**

**Describe a test in plain English, generate proposed browser steps, review or edit them, and execute the approved test.** No test automation code is needed for the primary web UI workflow.

> **Release status (23 November 2026):** v0.2.0 is **ready to publish** following the maintainer's completed manual testing and green CI on `main` (3/3 independent E2E smoke tests; 119/119 browser regression tests). The package version is `0.2.0`. **No Git tag or GitHub Release has been published yet.** This is a local QA prototype, not a production-ready autonomous testing platform.

## Current development release — v0.3 Discovery and Reporting (4 December 2026)

[Watch the TestLattice v0.3.0 release-candidate demo](#watch-the-testlattice-v030-demo) (1:23).

**Approved UI refresh:** [#168](https://github.com/leonard01/ai-ui-testing-agent/issues/168) introduces TestLattice branding, a coherent dark/light theme and wider, consistent workspace before release validation. Presentation only; no new test functionality. [Design and staged implementation](docs/design/testlattice-ui-refresh.md).

Feature work is frozen for v0.3. The release scope includes persistent saved elements, reusable deterministic flows, scoped assertions, ordinary test creation and execution, and reporting with failure triage, portable HTML and historical charts. The default review server disables advanced execution learning, memory retrieval and memory-based generation and recovery. [#163](https://github.com/leonard01/ai-ui-testing-agent/issues/163) tracks isolation acceptance, including [manual testing](docs/manual-testing/release-memory-isolation.md).

The next memory release builds on the preserved code, tests and stored knowledge. [#159](https://github.com/leonard01/ai-ui-testing-agent/issues/159) remains open and its deferral depends on accepting the isolation gate. Authentication remains paused. [DISC-R02](docs/engineering-reviews.md#disc-r02--a-saved-position-can-run-the-wrong-control) remains a release blocker. See the [current release sequence](ROADMAP.md#current-release-sequence).

**v0.3 known limitations:** [Draft release notes](CHANGELOG.md#030--testlattice-discovery-and-reporting-unpublished-release-notes-draft) explain the bounded initial DOM scan, generic element names, single-page sequential flows, restricted controls/authentication, incomplete evidence and nondeterministic AI. Dynamic controls absent from the initial DOM cannot yet be discovered within a flow. **Discovery-based testing is single-page only:** a button/link that navigates to another path on the same website cannot complete that transition in a v0.3 Discovery flow. Scan and test supported subpages independently; reviewed multi-page navigation is planned under [#170](https://github.com/leonard01/testlattice/issues/170). Ordinary reviewed tests retain their separate navigation contract. This is a pre-release document; final release validation is pending.

## Next milestones — incremental Discovery releases and flow composition

**Approved incremental release strategy — 5 December 2026.** During the pre-1.0 POC, use small, independently releasable increments: `0.x.y` sub-releases may introduce focused backward-compatible functionality as well as fixes; `0.x.0` milestones mark major new capabilities or architectural changes. This is an explicit project convention, not strict Semantic Versioning. Every published release requires applicable full deterministic regression on its final candidate, manual acceptance, independent review, updated coverage ledger and release notes, verified version and explicit maintainer publication approval. Do not bundle unrelated features or hold a completed release for later milestones.

| Version | Scope | Task |
| --- | --- | --- |
| v0.3.0 | Discovery, single-page flows, reporting and TestLattice branding | Current frozen release |
| v0.3.1 | Human-readable found-element labels and context | [#169](https://github.com/leonard01/testlattice/issues/169) |
| v0.3.2 | Initial element state and same-page Scan after this step | [#170 A/B](https://github.com/leonard01/testlattice/issues/170) |
| v0.3.3 | Reviewed terminal same-origin navigation and destination scanning; separate page-local flows | [#170 D](https://github.com/leonard01/testlattice/issues/170) |
| v0.4.0 | Multiple saved flows, one browser session, multi-page execution and flow-level reporting (component POC) | [#164](https://github.com/leonard01/testlattice/issues/164) |
| v0.4.1 | Per-step screenshots and playback | [#165 A/B](https://github.com/leonard01/testlattice/issues/165), provisional |
| v0.4.2 | Deterministic manual test recording POC | [#63](https://github.com/leonard01/testlattice/issues/63), provisional |
| v0.4.3 | Component extraction and management | #164, provisional |
| v0.4.4 | Typed reusable static parameters | #164, provisional |
| v0.5.0 | Graphical test construction | #164, provisional |
| v0.6 | Runtime variables, dynamic assertions and conditions | Provisional |
| v0.7 | Application intelligence and optional AI | Provisional |
| v0.8 | REST API testing | Provisional |

The v0.3.3 release verifies an explicitly approved final navigation action and supports scanning the destination in the same authoring session. It does not yet compose multiple page-local flows into one approved test. State-dependent destination authoring can replay the relevant preceding flow/prefix; general multi-flow replay and shared-session composed execution are v0.4.0. Keep query/fragment handling, richer state comparison, highlighting and changed-element UX separately scoped; do not force them into a release. No automatic navigation between composed flows, unreviewed cross-origin transitions, credentials, memory reactivation, or AI. #163, #159, DISC-R02 and #171 continue to apply.

[Detailed delivery plan](docs/design/v0.4-component-release.md). The prior combined v0.4 plan is superseded for scheduling; underlying scope and safety requirements are retained. No changes to the frozen v0.3.0 release. Later release numbers are directional.

**Manual test recording POC — v0.4.2 ([#63](https://github.com/leonard01/testlattice/issues/63)):** capture supported manual browser interactions deterministically, map them to reviewable page-scoped element candidates and flows, require explicit user assertions and approval, then replay via the existing shared-session executor. No AI, credential capture, automatic assertions, automatic learning or second runner. Separate from v0.4.1 execution evidence (#165) and the promotional recording harness (#172). [Design and acceptance](docs/design/manual-test-recording-poc.md). Validate the narrow POC before expanding it in subsequent releases; later version numbers remain provisional.

## Historical intelligence development — preserved for a later release

**Understand the application first. Generate tests from knowledge, not speculation.**

The project is evolving from AI-assisted test generation against an initial page snapshot into an application-aware testing agent. Test generation is the critical process: an accurately executed test is only useful when it faithfully represents the tester's intent. A larger prompt or a more capable model cannot reliably substitute for knowledge of unseen application states.

Our upcoming architecture is **discovery → persistent application knowledge → intent interpretation and test planning → reviewed generation → deterministic execution → continuous learning**.

| Development priority | Intended capability |
| --- | --- |
| 1. Independent application discovery | A dedicated discovery subsystem, usable before creating tests, identifies controls, supported interactions, containers, relationships and safe navigation. Read-only discovery comes first; state-changing exploration requires explicit authorization and suitable test environments. |
| 2. Evidence-based application memory | A scoped, persistent knowledge model records verified controls, page/state context, relationships, transitions and provenance. Observations, inferred relationships and human-confirmed requirements remain distinct. |
| 3. Memory-informed test generation | Retrieve only relevant, current knowledge when translating intent into a reviewable test. Preserve explicit requirements, flag unknown states and never invent missing application facts. |
| 4. Continuous learning and repair | Learn from successful approved execution and human-approved corrections; surface meaningful, intuitive recovery suggestions when evidence is insufficient. Keep human control of expectations and destructive actions. |
| 5. Measure the improvement | Compare identical scenarios with memory disabled, empty and populated; measure requirement/action/locator/assertion fidelity, schema failures, review corrections and token costs. Keep execution verdicts separate from generation quality. |

**Engineering checkpoint (29 November 2026):** the development branch [feat/live-regression-harness](https://github.com/leonard01/ai-ui-testing-agent/tree/feat/live-regression-harness) passed [full deterministic CI](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46265081163) at commit `78a7ea8`: 349 unit tests, 342 browser regression tests and 12 independent smoke-test executions. Its initial control-memory slice learns simple, uniquely resolved named controls from completely passing approved runs, stores bounded fingerprints rather than raw entered values, scopes hints to the exact page, and excludes stale/conflicting evidence. Site Memory can be disabled for generation. This is an experimental foundation on the development branch, **not a released full discovery engine**.

**Discovery milestone (29 November 2026, development branch only):** the experimental subsystem supports independent single-page and explicit multi-page discovery, temporary human-guided authenticated sessions, structural state identities, stored observation sequences, opt-in click recording with human confirmation, a knowledge browser, and bulk approval/removal of automatically suggested control names. Generation and token estimation retrieve up to four recent relevant hints across up to three consecutive tester-attested transitions when Site Memory is enabled. Historical evidence remains advisory; it is not proof of current behaviour or an executable workflow. Approved names are stored locally in plain text; typed values and browser storage are not exported by discovery.

**Current Discovery checkpoint (30 November 2026).** **Elements** includes page-local bulk selection, persisted scan history, saved name edits and confirmed removal. **Flows** lets you author, reorder and save single-page drafts using saved controls. Both increments are ready for independent review and manual acceptance. [Element management checklist](docs/design/discovery.md#increment-2a-manual-acceptance) · [Flow authoring checklist](docs/design/discovery.md#increment-3-manual-acceptance).

**Latest Discovery checkpoint.** **Visible heading → Find text** checks exact text in a native HTML heading at that flow step. Leave the value blank to search the headings captured during verification. Page-wide and selected-area text checks are also available. Approved saved-flow tests retain the chosen scope. [Manual acceptance](docs/design/discovery.md#visible-heading-manual-acceptance) · [Interaction checklist](docs/design/discovery-interaction-checklist.md).

**Execution reporting.** Results puts the first failing step and its available evidence near the top. **Download report** previews a standalone HTML file for one completed test. Suite results show tests in execution order, with a **Failures only** filter and a **Copy suite summary** preview. Reopen either report from **Reports → Test Execution History**. [Reporting acceptance](docs/design/reporting.md#downloadable-run-report-manual-acceptance).

**Run trends.** In **Reports → Test Execution History → Run trends**, switch the calendar heatmap between green passes and red failures, or view daily counts as stacked bars or lines. Select a day to open the recorded test runs behind it. [Manual acceptance](docs/design/reporting.md#run-trends-manual-acceptance).

**Use saved flow.** New Test creates an interaction-only draft from one ordinary saved flow. Review and approve its fixed snapshot, save it to the website catalog, then execute it from Run Tests and inspect its History entry. [Increment 5 manual acceptance](docs/design/discovery.md#increment-5-manual-acceptance).

**Prototype Discovery controls.** Ordinary saved flows can set a native slider, calendar date, time or colour, expand or collapse a disclosure, and turn a checkbox-backed switch on or off. The local demo offers one bundled sample attachment. [Prototype control manual checklist](docs/manual-testing/discovery-prototype-controls.md).

**Verify with test run (Discovery increment 4).** Run an unchanged saved flow with the deterministic runner and see transient per-step results in Discovery. Correct failures in the editor, save, and run again from step one. [Manual acceptance checklist](docs/design/discovery.md#increment-4-manual-acceptance).

**Earlier prototypes (paused):** The authentication editor, vault, runner, retention and advanced discovery implementation remain in the repository with their regression coverage and stored data. Ordinary test generation and execution remain available.

**Paused authentication discovery:** the implementation and saved data are retained for later work. The previous workflows are documented in the [historical authentication acceptance pack](docs/authentication-discovery.md).

[Full deterministic regression checkpoint](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46271714200/attempts/2) passed after one intermittent connection reset on the first attempt. Subsequent targeted regression passed for [automatic candidate review](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46273176905), [click recording](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46273758597), and [multi-state retrieval](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46274177249).

**Measuring discovery effectiveness:** the [offline matched memory benchmark](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46274840772) passed at `cba7e86` using actual synthetic browser discoveries and an injected model. Six frozen scenarios, three conditions (off/empty/populated), 18 generation operations. The [first live comparison](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46275549650) completed four matched scenarios (off 3/4, empty 2/4, populated 2/4); its rerun stopped at a confirmed provider rate limit. No live improvement has yet been established. The [offline evidence-based correction regression](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46277629392) reproduced an incorrect later-state link role and corrected it only with populated memory. [State-aware retrieval and negative-constraint safeguards](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46279015857) also passed; later-only same-URL controls are no longer treated as initial controls. The proposed release gate is 95% first-model-pass fidelity, 98% final fidelity and 99% final schema acceptance on a representative frozen suite, not these exploratory runs. [Benchmark design, local commands and interpretation](docs/live-regression-harness.md#discovery-memory-comparison--controlled-benchmark-v1-29-november-2026).

Deferred intelligence priorities (not v0.4): review the live comparison; expand representative workflows and independently acquired external-site memory; improve continuous learning and meaningful low-friction failure recovery. Model-provider expansion and further isolated prompt tuning remain secondary to application understanding. See the [intelligence roadmap](ROADMAP.md#v07--application-intelligence-and-optional-ai-provisional) for the sequence and acceptance criteria.

**Controlled execution learning (development branch, validation pending):** new execution-derived control and transition evidence is retained only after explicit Results-page approval, including eligible passed steps in failed runs. Candidates distinguish known, new, stale and conflicting knowledge. Approval provenance records the source run and preceding-step fingerprints. A tester can flag an incorrect passed interaction to quarantine approved evidence originating from that step and later steps in the same run; generation excludes those records. This is conservative execution-context invalidation, not a complete cross-run dependency graph. Legacy automatically learned execution records remain on disk but are withheld from retrieval until fresh execution and explicit approval replace them. The old login-before-shopping heuristic is retired from generation. No legacy data is silently trusted or deleted. Each AI generation attempt also has a local memory provenance record (operation ID, hashed hint identities and originating evidence references) showing which memory context was supplied, rather than claiming that the model relied on it. The [full deterministic regression rerun](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46292458714/attempts/2) passed at `c9d059b`: 383 unit, 12 smoke and 354 browser tests. An initial history-test timeout passed unchanged on rerun; it remains a stability watch item. The execution-only benchmark mode now seeds independent synthetic training runs via the real approval API and compares off/empty/populated workspaces against the existing frozen oracle. Zero eligible hints are recorded as coverage gaps. Run locally after building with `node scripts/discovery-memory-benchmark.mjs --live --memory-source=execution --cases=DM03,DM05,DM06` (uses Groq quota); the default guided-only benchmark remains unchanged. [First live execution-memory comparison](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46297615816) completed both matched scenarios: final fidelity off 1/2, empty 1/2, populated 1/2; first-model-pass fidelity 0/2, 1/2 and 1/2 respectively; measured tokens 5,796, 4,091 and 6,534 (16,421 total). DM03 retained an incorrect later-state link role despite available approved transition evidence. The subsequent narrow recovery change extends existing link-role recovery to approved one-hop execution evidence only when the live starting button is unique, visible and enabled and the request and draft prefixes match exactly. [Targeted regression](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46305208814) passed. The [repeat live comparison](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46309040692) completed two matched scenarios: final/first-model-pass fidelity off 0/2, empty 1/2, populated 2/2; tokens 3,883, 6,047 and 4,236 respectively. This is encouraging but not proof of general effectiveness. [Application mutation acceptance (#159)](https://github.com/leonard01/ai-ui-testing-agent/issues/159) remains a mandatory memory-reactivation blocker, conditionally deferred under #163. Initial deterministic coverage freezes approved execution memory while changing result data and control identity at the same URL, then tests failure and explicit quarantine/reapproval. [Mutation runtime tests passed](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46319805630) for changed data, renamed/disabled/duplicate controls and changed roles. A new entry-snapshot validation stage withholds historical first-click hints and dependent transitions when the current target is absent, disabled, ambiguous or incompatible; its trace records only the supplied hints. Withholding is per-generation, not deletion or a claim of complete current-state knowledge. [Entry-snapshot validation passed targeted CI](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46349451794). New deterministic tests independently seed guided and execution memory, then change downstream navigation or insert an unrequested prerequisite while keeping the initial URL and visible control unchanged; compare off/empty/populated against the original and restored application. Historical downstream hints can still be supplied when current entry evidence is compatible; the tests require runtime failure without silently navigating or executing the new prerequisite, preserving the original assertion and approved store. [Downstream mutation regression passed](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46350675451), with 20 expected runtime outcomes across both sources, all three memory conditions and the restored site. The benchmark now has an explicit synthetic-only mutation mode (`--cases=DM03 --account-mutation=redirect|prerequisite|original`) that executes only drafts passing the independent action oracle, records runtime outcome separately and flags unexpected passing or navigation. Its injected-provider validation and live mutation measurements remain pending.

## Current functionality — implemented on `main`

| Capability | What you can do now |
| --- | --- |
| **Plain-English test creation** | Enter the website URL and natural-language instructions; GroqCloud uses a bounded initial-page snapshot to propose steps. **Fixture** mode works without AI. |
| **Human review** | Inspect and edit steps, locators and expectations. Approve individually or use **Add All**; nothing saves or executes without an explicit action. |
| **Generation diagnostics (v0.2)** | Inspect the initial page snapshot, HTTP status, allowed/blocked third-party resource counts and generated JSON. Advisory warnings flag suspicious error-page assertions or quoted requirement values missing from the draft. On initial HTTP 4xx/5xx, generation stops before calling AI; HTTP 403 highlights a possible website automation block without claiming that is the only explanation. |
| **Search-flow safeguards (v0.2)** | Preserve an explicitly quoted search query as a separate **Fill** step before **Press Enter** when the draft omitted typing. Validate requested search text against identifiable returned result cards, not the search field or page-wide text; unsupported result markup fails rather than producing a false pass. |
| **Incremental regeneration (v0.2)** | Use **Reinterpret with AI** on a selected step to replace only that step, or that step and all subsequent steps. Preview the proposal and reapprove changes while retaining unaffected approvals. |
| **Working drafts and test editing (v0.2)** | Use **Save Draft** for unfinished work. Saved drafts appear under **Edit Existing Test** with a **Draft — not runnable** label and also in the **Saved working drafts** picker; they are intentionally excluded from **Run Tests** until approved. Resume them later, preserve original and amended instructions, and edit existing tests or **Save as New Test**. |
| **Website suites and execution** | Organise saved scripts by website. Run one script or up to **10** sequentially in isolated Chromium contexts, with **5/10/15-second** step timeout options. |
| **Diagnostics and repair** | Review per-step results, timing, actual vs expected values, screenshots/traces when available, selector preflight and human-approved locator/assertion repairs. |
| **Application memory proof of concept (v0.2)** | Learn only limited per-website evidence of a successful shopping flow following login, and suggest login as an **unverified** prerequisite on later relevant tests. The **Use Site Memory** checkbox (enabled by default) is above Test Instructions; its **?** button explains the feature and reveals **Check known prerequisites**. Opt-out supported; credentials are not stored in this memory. |
| **Requirements traceability** | Manually map requirements to test actions/assertions, see gaps and export a read-only coverage matrix. |
| **Portable Playwright export** | Export an approved script as standalone Playwright `.spec.ts`; later execution does not require the AI provider. |
| **Run history and developer tools** | Review historic executions by site; use CLI generation, execution and export; access Help and `.env.example` onboarding instructions. |

**Start here:** [Release history](#release-history) · [Publish v0.2.0](#publishing-v020-on-github) · [Quick start](#quick-start) · [GroqCloud API setup](#groqcloud-api-setup) · [Demo video](#watch-the-testlattice-v030-demo) · [More feature details](#feature-details) · [Known limitations](#limitations-and-known-gaps) · [Documentation](#documentation)

## Release history

| Version | Scope | State |
| --- | --- | --- |
| **v0.2.0** | Incremental AI reinterpretation; working drafts and existing-test editing; per-website login-prerequisite memory proof of concept; Run Tests UI improvements; generation diagnostics; guarded HTTP 403 handling; search-flow correctness fixes | **Ready to publish** — manual acceptance and CI passed; tag and GitHub release pending |
| **v0.1.0** | Baseline prototype: plain-English to reviewed JSON tests, Playwright execution, repair assistance, suites, history, traceability and standalone export | Baseline functionality; check [GitHub Releases](https://github.com/leonard01/ai-ui-testing-agent/releases) for published versions |

**Release approach:** Small incremental versions may carry focused fixes with their own tests and documentation. Duplicate-name rejection, multi-term search predicates and general AND/NOT assertions are planned for **v0.3**, not v0.2.0 (see [#59](https://github.com/leonard01/ai-ui-testing-agent/issues/59), [#60](https://github.com/leonard01/ai-ui-testing-agent/issues/60) and [#61](https://github.com/leonard01/ai-ui-testing-agent/issues/61)). Broader application memory and additional hosted-model integrations are also future work. See [CHANGELOG.md](CHANGELOG.md) for release notes.

## Publishing v0.2.0 on GitHub

**Maintainer checklist — the repository is ready; publication is a separate action:**

1. Open the [latest successful `main` CI run](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/45160164806) and confirm that the release commit contains the documentation you want to publish. Manual acceptance for v0.2.0 was completed on 23 November 2026.
2. Open [GitHub Releases → Draft a new release](https://github.com/leonard01/ai-ui-testing-agent/releases/new).
3. Under **Choose a tag**, type `v0.2.0` and select **Create new tag on publish** targeting **`main`** (or create it from the final release commit). Do **not** reuse an earlier release/tag.
4. Set the release title to **`v0.2.0 — AI UI Testing Agent (Prototype)`**. Use the `[0.2.0]` section in [CHANGELOG.md](CHANGELOG.md) as the release notes, including its limitations.
5. Consider checking **Set as a pre-release** because this is a pre-1.0, local, human-reviewed prototype. Click **Publish release** when satisfied.

No build artifacts, standalone installer or production deployment are required for this source-code release. Users clone the repository and follow [Quick start](#quick-start). Do not put API keys or `.env` secrets in a release. The current package version is already `0.2.0`.

## Quick start

Requires Node.js **22+**, npm and Playwright Chromium. Run these commands in a terminal:

```bash
git clone https://github.com/leonard01/ai-ui-testing-agent.git
cd ai-ui-testing-agent
npm ci
npx playwright install chromium
npm run start:demo
```

The command starts the review UI and the built-in demo sites together. **Use these sites with TestLattice to evaluate the current POC.** They demonstrate supported workflows in controlled conditions; some fixtures also contain unsupported or experimental controls for negative testing and future development. The dedicated Discovery authentication workflow is disabled in v0.3.

| Page | Address |
| --- | --- |
| Test builder | [http://127.0.0.1:3100/](http://127.0.0.1:3100/) |
| Task list demo | [http://127.0.0.1:3000/](http://127.0.0.1:3000/) |
| Authentication fixture | [http://127.0.0.1:3200/login](http://127.0.0.1:3200/login) |
| Element discovery and manual flow fixtures | [Elements](http://127.0.0.1:3201/) · [Flows](http://127.0.0.1:3201/flow) · [Headings](http://127.0.0.1:3201/headings) |
| Capability laboratory | [http://127.0.0.1:3202/](http://127.0.0.1:3202/) |

Press **Ctrl+C** to stop the group. Before restarting, stop any separately started server using these ports. Use `npm start` to run the review UI on its own.

Enter a **test name**, the sample URL and an instruction such as *“Add a task called Prepare interview, verify it appears, complete it, then delete it and verify the list is empty.”* Choose **Fixture** to avoid AI calls, click **Generate draft**, review/approve the steps, save the script, then select the website under **Run Tests** and execute.

For existing clones, use `git switch main` and `git pull --ff-only`. Your local `.env` will not be overwritten.

## GroqCloud API setup

To generate real AI test steps, obtain an API key at [GroqCloud API Keys](https://console.groq.com/keys), then copy the repository template:

```bash
cp .env.example .env
```

Add your own key in `.env`:

```dotenv
GROQ_API_KEY=gsk_your_actual_key
GROQ_MODEL=openai/gpt-oss-20b
```

`GROQ_MODEL` is optional. Restart the server after editing. **Do not commit `.env` or share credentials.** GroqCloud quota limits apply; Fixture mode and running already approved tests do not require Groq requests.

## Adaptive regression execution

`npm test` automatically selects local concurrency from available CPU and memory; CI uses a fixed two-worker profile. To override locally, use `npm run test:low-spec` (one worker), `npm run test:parallel` (two), or `npm run test:performance` (four). The startup summary explains the choice. Each wrapper run preserves JUnit, HTML, available failure evidence and environment metadata under `regression-history/<run-id>/`. Latest copies remain at `test-results/junit.xml`, `test-results/environment.json` and `playwright-report/`. Run sequentially when using latest copies; direct Playwright commands bypass history. Profiles do not change assertions, coverage or retries. See [execution profiles and diagnostic design](docs/adaptive-regression-and-ai-diagnostics.md) for thresholds, evidence and limitations.

## Development branches and testing gates

Users frequently clone `main` rather than install tagged releases. Treat `main` as the stable, release-quality branch.

- Create a feature integration branch from stable `main` for each feature or planned release scope (for example, `feature/application-memory`). Create short-lived task/fix branches from that integration branch and target their PRs at the integration branch, not `main`.
- Integrate related changes and fix regressions within the feature branch. Do not merge unfinished functionality into `main`. Promote the completed feature through a separate PR to `main`, with the full acceptance gate below. Urgent production fixes use an isolated hotfix branch and the same promotion quality gate; propagate the fix to active feature branches.
- Test creation belongs to the same PR as the change, never a separate backlog item. Consider deterministic and live-model coverage for every change; document non-applicability rather than creating irrelevant tests.

| Verification | Task/fix PR into feature branch | Feature/hotfix PR into main |
| --- | --- | --- |
| New or updated required tests | Mandatory in the same change | Confirm completeness |
| Automated deterministic tests | Relevant tests required; run full suite in CI for now | Full suite must pass |
| Smoke tests | Run in CI | Full smoke gate must pass |
| Manual functional/regression tests | Relevant cases only | Full applicable manual regression suite must pass |
| Live AI evaluations | Relevant cases only where applicable | Full applicable non-deterministic catalogue must pass its defined acceptance criteria |
| Evidence | Record relevant results | Record complete results against promotion candidate |

Keep the current full automated CI suite for all PRs while runtime is acceptable. If execution becomes too costly, introduce a targeted internal-PR subset without weakening the full main promotion gate. A green deterministic CI run alone does not establish manual or live AI acceptance.

From v0.3, follow the [manual release regression suite](docs/manual-release-regression.md) for cross-site breadth, rotating exploratory coverage and mandatory draft-to-execution fidelity. An unexplained mismatch between approved actions and actual execution blocks release.

### Definition of Done

- Add happy-path, negative, boundary, state-transition, recovery and regression tests as applicable. Use controlled fixtures and mocked responses for deterministic coverage.
- Update the live AI evaluation catalogue in the same change whenever AI interpretation, prompts, model behaviour, generation or AI-assisted repair is affected. Use stable case IDs, exact inputs, explicit prerequisites, numbered steps, expected outcomes, pass/fail criteria and repeat-run results.
- Evaluate AI outputs by user intent and independently verifiable behaviour, not identical wording or JSON. Record first-attempt outcomes separately from human-assisted recovery and infrastructure blocks. Record model, revision and redacted evidence.
- Reproduce defects with permanent regression tests where feasible. For AI defects, use both live evaluation and deterministic captured/mock-response coverage where applicable.
- Do not merge failing CI. Do not count blocked or unverified required checks as passes. Complete the verification appropriate to the PR destination before merging; keep outstanding required checks visible on the current change rather than deferring test creation.
- Before promotion to main, verify the complete integrated candidate, including any changes from main incorporated since earlier testing. Record the manual and live evaluation results on the promotion PR. Live evaluations remain separate from automated CI until a suitable gate exists.

## Independent Playwright E2E smoke suite

Run a fast **application-level release smoke** check from the repository root:

```bash
npm ci
npx playwright install chromium
npm run test:smoke
```

The dedicated `tests/e2e-smoke.spec.ts` suite drives the **real test-builder UI using Playwright directly**. It checks Fixture-mode generation, explicit human approval, saving and executing a test, run history, working-draft persistence, and running a two-test website suite. Each test uses isolated temporary storage and a separate local review server. No hosted AI key, external website or agent-authored JSON test harness is needed. Failures retain Playwright trace/screenshot evidence.

This is a **deterministic release gate**, not a verification of GroqCloud response quality. The maintainer has completed manual acceptance; live-model behaviour is still non-deterministic and is not benchmarked by the CI fixtures. The regular `npm test` command runs the broader regression suite.

**Latest verified release-candidate pipeline:** [GitHub Actions on `main`, 23 November 2026](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/45160164806): **3/3 independent UI E2E smoke tests and 119/119 browser regression tests passed**, plus type-check, build and unit/schema validation. These counts describe automated deterministic coverage, not 119 real GroqCloud generation calls.

## Watch the TestLattice v0.3.0 demo

The 1:23 release-candidate overview shows how to discover page controls, verify a saved flow, approve and run a test, and reopen its passing result from History.

[Open the video on GitHub](assets/testlattice-v0.3-overview.mp4) · [Download the 1080p MP4](assets/testlattice-v0.3-overview.mp4?raw=true)

## Watch the demo (73 seconds)

[![Watch the AI UI Testing Agent v0.1 demo — plain-English test creation, approval, execution and results](assets/demo-thumbnail.jpg)](https://raw.githubusercontent.com/leonard01/ai-ui-testing-agent/main/assets/AI_UI_Testing_Agent_v0.1_LinkedIn_Demo.mp4)

**[▶ Play the demo video (MP4)](https://raw.githubusercontent.com/leonard01/ai-ui-testing-agent/main/assets/AI_UI_Testing_Agent_v0.1_LinkedIn_Demo.mp4)**

This recording shows the sample application, a plain-English test description, AI-generated steps, human approval, browser execution and the final passing result. No test automation code is written during the demonstration.

## Feature details

The table above summarises the current capabilities; the following gives more operational detail.

| Area | Implementation details |
| --- | --- |
| **AI-assisted test design** | Enter plain-English requirements and an application URL. Inspect a bounded snapshot of the live page and generate a structured test draft with **GroqCloud**. Use **Fixture** mode for a completely offline, prewritten demonstration (no AI). |
| **Human review and editing** | Read every proposed step in plain English, edit its action/locator/value/expectation, confirm steps individually or use **Add All**, then choose **Save Test** or **Save & Run**. The latter persists the approved test and moves focus to live execution. **Save Draft** preserves incomplete work without making it runnable. Generation and Add All never save or execute automatically. |
| **Structured test scripts** | Store validated, framework-neutral JSON definitions, including action steps, assertion provenance, optional requirement links and the originating website URL. Reject malformed definitions before browser execution. |
| **Website test suites** | Group approved scripts by website origin (scheme, host and port). Select a website and see **only its scripts** in both single-test and batch selectors. Edit/delete a script, or delete a website suite, with confirmation. Older unassigned scripts remain accessible. |
| **Browser execution** | Run one approved script or **1–10 scripts sequentially** in isolated Playwright Chromium contexts. Supported actions: navigate, click, fill, press keys, check/uncheck and select a native dropdown option. |
| **Assertions and diagnostics** | Verify exact or contained text, visibility, URL and element counts. Search-result text assertions can check *identifiable returned result cards* rather than page-wide query echoes; show a failure if suitable result cards cannot be identified. Unscoped text, visibility and count checks show a **small advisory DOM-wide warning** in the draft summary, step editor and saved execution step results; this does not block approval or change pass/fail verdicts. Draft blockers (e.g. unreviewed credentials) and advisory quality/scope warnings appear in **one review box**, with blocking errors first. Warnings explicitly flag possible differences between the generated checks and the user's intended test. Display per-step verdicts, expected/observed values, timings and screenshots/traces when available. |
| **Selector inspection and repair** | Run read-only selector preflight; locate targets from explicit roles, labels, placeholders, visible text or live DOM intent. Show human-reviewable alternatives for missing/ambiguous locators and failed assertions. Distinguish blocked clicks from selector failures. Approved repairs save a corrected script and rerun from step 1. |
| **Requirements traceability** | Optionally link requirements to steps/assertions **manually**, show coverage gaps and view/export a read-only requirements matrix. AI cannot claim human-confirmed mappings. |
| **Playwright export** | Download a standalone `.spec.ts` for an approved script or export via CLI. Generated specs run with `@playwright/test`, without this agent or an AI service. |
| **Execution history** | Review completed executions **by website suite** at the bottom of the UI. History is collapsed behind **Show History**, filtered by website and paginated **10 at a time**. Reopen saved results after restarting; **Delete All History** clears run artifacts without deleting approved scripts. |
| **Developer workflow** | TypeScript, Node.js, local demo application, command-line runner/generator/exporter and GitHub Actions type-check, unit and Playwright browser tests. |

**Important terminology:** A **test suite** is a website's collection of saved **test scripts**. A **suite execution** is one occasion on which you run one script or a selected batch. A test can fail without stopping other scripts in the same batch.

The **structured JSON definition** is framework-neutral; **the current browser runner uses Playwright**. A framework-free execution backend is a future goal, not a current capability.

## Setup and usage reference

The [Quick start](#quick-start) above is the shortest setup path. The details below cover alternative launch methods.

### Quick launch (Windows, macOS or Linux)

After one-time setup (`npm ci` and `npx playwright install chromium`), run either command from the project root:

| Command | What it does |
| --- | --- |
| `npm start` | Builds the project and runs the test review UI at **http://127.0.0.1:3100**. |
| `npm run start:demo` | Builds once and starts the review UI and all demo sites listed in [Quick start](#quick-start). |

Leave the terminal running and use **Ctrl+C** to stop the server(s). The two Node servers run concurrently in the combined command, so one does not block the other. The original `npm run build`, `npm run review`, and `npm run demo` commands also remain available individually.

### 1. Install

```bash
git clone https://github.com/leonard01/ai-ui-testing-agent.git
cd ai-ui-testing-agent
npm ci
npx playwright install chromium
npm run build
```

For an existing checkout, run `git switch main`, `git pull --ff-only` and `npm run build` instead. Run `npm ci` again if dependencies have changed.

### 2. Start the demo website

In **terminal 1**:

```bash
npm run demo
```

The local task-list application is at **http://127.0.0.1:3000**. Use this for a reliable first test; you can later supply a different application URL.

### 3. Start the testing UI

In **terminal 2**, from the same repository:

```bash
npm run review
```

Open **http://127.0.0.1:3100**.

### 4. Create and run your first test

1. Open **New Test**, enter a unique **Test name** and set **Application URL** to `http://127.0.0.1:3000`.
2. **Generate with** defaults to **Use saved flow** for tests built from Discovery. For this quick start, select **Prewritten demonstration · no AI**.
3. Click **Generate draft** to load the fixed example that adds, completes and deletes a task named `Prepare interview`.
4. In **Review proposed steps**, inspect and edit the draft. Tick confirmations individually or click **Add All**. Choose **Save Draft** (for unfinished work), **Save Test** (persist without running), or **Save & Run** (save, start execution, and focus on live results). Previously saved drafts remain accessible in **Saved working drafts**, even while the editor is open. Drafts also appear in the **Edit Existing Test** menu for their website as **Draft — not runnable**; only fully approved scripts appear under **Run Tests**.
5. Under **Run Tests**, select the website test suite and its approved test script, then click **Run selected test** to rerun without saving a duplicate. You can also select several scripts from that website and click **Run selected suite**.
6. Examine the step results. On a failure, review the diagnostic evidence and any suggested corrections; the tool never silently changes an expected result.

**Saving is not execution.** Each test run requires a separate action. The browser runs headlessly from the UI, and test execution does **not** call an AI model.

## Example workflow

```text
Requirements / application URL
        ↓
Optional AI-generated or Fixture draft
        ↓
Review, edit and approve steps (or Add All)
        ↓
Save approved JSON test script
        ↓
Choose website test suite → run one or several scripts
        ↓
Inspect pass/fail results, screenshots and traces
        ↓
Human-approved locator/expectation correction → rerun
        ↓
Reopen execution history or export standalone Playwright spec
```

**Real AI generation:** See [GroqCloud API setup](#groqcloud-api-setup) at the top. In the UI choose **GroqCloud**. Copy `.env.example` to `.env` in the repository root (`cp .env.example .env`), then set `GROQ_API_KEY` to your key from https://console.groq.com/keys. The optional `GROQ_MODEL` defaults to `openai/gpt-oss-20b`. Restart the app after editing `.env`; your local `.env` is gitignored and won't be overwritten by pulls. Alternatively, set `GROQ_API_KEY` in your environment. Groq's free tier has provider-imposed limits; availability and quotas can change. The key remains in the local server and should **never** be committed. In the CLI, you can also explicitly choose **Ollama** (local model) or **OpenAI** (usage may incur charges). No cloud provider is selected automatically.

## CLI and automation

The UI is optional; the same repository supports direct JSON execution and export:

```bash
# Run the existing nine-step local-demo case (demo server must be running)
npm run agent -- run examples/add-task.json

# Watch the browser
npm run agent -- run examples/add-task.json --headed

# Export portable Playwright TypeScript (does not execute it)
npm run agent -- export examples/add-task.json --base-url http://127.0.0.1:3000 --output generated/add-task.spec.ts

# Generate a draft without contacting AI
npm run generate -- generate --provider fixture --requirements examples/requirements-task-list.md --output generated/fixture-draft.json

# Type-check, build, unit tests, and browser integration tests
npm run typecheck
npm run build
npm run test:unit
npm test
```

Run results are saved under `run-results/` by default. Successful runs report `passed`; failures distinguish `assertion-failed` from `execution-error`. Later steps are marked `skipped` after a failure. Failure screenshots (`failure.png`) and traces (`trace.zip`) are captured when available; evidence-capture failures are recorded separately.

Run a saved trace with `npx playwright show-trace path/to/trace.zip`. The browser test suite uses its own isolated fixtures and can start the local demo automatically.

**CI:** GitHub Actions runs type-checking, build, unit/schema validation, the independent UI E2E smoke suite and Playwright browser tests. The verified [v0.2.0 `main` run](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/45160164806) passed **3/3 smoke tests and 119/119 browser tests**; see [GitHub Actions](https://github.com/leonard01/ai-ui-testing-agent/actions) for subsequent runs.

## Limitations and known gaps

This prototype is meant to **demonstrate an end-to-end QA workflow**, not replace mature testing frameworks yet.

- **Playwright-backed execution only.** Additional runner backends, framework integrations and exporters beyond Playwright are not yet implemented.
- **Human oversight is required.** AI-generated steps and expectations can be incorrect. `Add All` is a bulk reviewer action, not independent validation. A green execution does not prove that requirements were specified correctly.
- **Live AI quality is not benchmarked.** CI uses fixtures/mocks rather than paid model calls. Real hosted-model output and reliability on arbitrary websites need further evaluation.
- **Authentication and advanced memory.** The v0.3 default workspace disables dedicated credential/authentication and advanced automatic memory functionality; the old shopping login-prerequisite heuristic is not restored. Review ordinary AI-generated steps and reject unsupported credentials. See the v0.3 release notes above; historical v0.2 behavior is described in its changelog.
- **Web UI testing only.** No API/mobile/load testing, automatic exploration, recording browser interactions or interactive human–AI browser takeover in the current release candidate.
- **Protected production websites are not reliable demo targets.** The tool does not bypass CAPTCHA, robot checks, access controls or anti-bot protection. Prefer test environments and official test fixtures.
- **Selector repairs can be fragile.** Numbered choices for identically named elements rely on DOM order and can break if the page changes. Human approval and subsequent reruns remain necessary.
- **Execution history is operational, not an immutable audit log.** Replacing a saved test may remove the superseded test and some related evidence. Removing an approved website suite does **not** automatically erase its history; **Delete All History** is a separate, global action.
- **Single browser execution at a time.** Suite runs are serial and use isolated contexts, intentionally reducing pressure on less powerful machines. The UI is a local development tool, not a hosted multi-user service.

**v0.2 release status:** Manual functional acceptance and the latest deterministic CI have passed. The package version is `0.2.0`; the `v0.2.0` Git tag and GitHub release are **not yet published**. Incremental regeneration sees the initial page snapshot, not the live page state after preceding steps. General AND/NOT assertions and independent multi-term result checks belong to v0.3.

## Documentation

| Guide | Focus |
| --- | --- |
| [Test review UI](docs/test-review-ui.md) | Step editing, Add All, execution and human-assisted repairs |
| [Requirements generation](docs/requirements-generation.md) | Groq, Ollama, OpenAI and Fixture configuration |
| [Website test suites](docs/website-test-suites.md) | Suite grouping, saved script organization and deletion |
| [Execution history](docs/persistent-history.md) | Restart recovery, pagination, deleting history and storage |
| [Standalone Playwright export](docs/playwright-export.md) | Portable specs and running them in another project |
| [Requirements traceability](docs/requirements-traceability.md) | Human-mapped requirements and coverage reports |
| [Live DOM discovery](docs/targeted-dom-discovery.md) | Intent locators, ambiguity and selector evidence |

## Troubleshooting

| Symptom | Check |
| --- | --- |
| `npm` not recognized | Install Node.js 22+ and reopen your terminal |
| Chromium missing | Run `npx playwright install chromium` |
| `Cannot find module dist/...` | Run `npm run build` |
| Port 3000 or 3100 already in use | Stop the previously running demo/review server |
| Test reports `assertion-failed` | Compare the approved expected and observed values |
| Test reports `execution-error` | Check selector ambiguity, blocked clicks, timeouts or off-origin navigation |
| Real AI generation unavailable | Check the configured provider/key; Fixture needs no AI credentials |
| Robot check appears | Use an automation-friendly test environment; bypassing bot checks is out of scope |
| Generation stops at HTTP 403 | The site refused automated inspection. Bot protection is possible but not proven; check normal browser access and ask the test-environment owner about permissions or allowlisting |

## Contributing

Feedback, defect reports and reproducible examples are welcome through [GitHub Issues](https://github.com/leonard01/ai-ui-testing-agent/issues).

**Guiding principles:** explicit approvals; test expectations from requirements rather than observed bugs; reproducible browser runs; clear failure evidence; optional AI assistance; and portable, reviewable test definitions.
