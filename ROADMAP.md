# Product roadmap

**TestLattice — application-aware test automation**

Product name approved 4 December 2026. [#166 — Branding and public project website](https://github.com/leonard01/ai-ui-testing-agent/issues/166) tracks visible rebranding and a static project website for the v0.3 launch, subject to release readiness and design approval. No repository/package rename or deployment without separate approval. The core platform is deterministic; AI assistance is an optional architectural layer.

Updated 4 December 2026 · Directional milestones, not fixed delivery dates.

## Vision

A unified environment for designing, reviewing, executing and maintaining tests across application layers, with AI assistance and human-controlled expectations. The platform should remain useful without an AI connection: approved tests, manual editing, deterministic execution, reporting and CI/CD must not depend on model availability.

The current focus is browser-based UI testing. We intend to establish reusable UI components, dynamic deterministic execution and then optional application intelligence before expanding into REST API testing. UI testing will continue to evolve; individual testing disciplines do not need to reach v1.0 before we develop another.

## Release roadmap

| Milestone | Focus | Status |
| --- | --- | --- |
| v0.1–v0.2 | Natural-language browser tests, human review, Playwright execution, incremental editing, early site memory | Existing prototype |
| v0.3.0 | Reliable UI test lifecycle, deterministic Discovery and flow reuse, reporting, TestLattice visual refresh | Feature freeze · release validation |
| Post-v0.3.0 | Public/private workspace separation (#173) | Priority gate before v0.3.1 |
| v0.3.1 | Human-readable found-element details | Planned next sub-release |
| v0.3.2 | Initial state and same-page dynamic Discovery | Planned |
| v0.3.3 | Reviewed terminal navigation and destination scanning | Planned |
| v0.4.0 | Whole-flow composition and shared-session multi-page testing POC | Planned milestone |
| v0.4.1 | Per-step screenshot recording and playback | Provisional |
| v0.4.2 | Deterministic manual test recording POC | [#63](https://github.com/leonard01/testlattice/issues/63), provisional |
| v0.4.3 | Component extraction and management | Provisional |
| v0.4.4 | Reusable static parameters | Provisional |
| v0.5.0 | Graphical test construction | Provisional |
| v0.6 | Runtime data, dynamic assertions, conditional flows and branch coverage | Provisional |
| v0.7 | Application intelligence, optional AI and memory reactivation gates | Provisional |
| v0.8 | Initial REST API testing and shared platform integration | Provisional |
| Beyond v0.8 | Mixed-protocol execution, repository intelligence, broader integration and testing disciplines | Exploratory |

### v0.3 — Reliable UI test lifecycle
- Optimise model context and completion budgets; expose measured token consumption and rate-limit diagnostics.
- Preserve explicit requirements and negative constraints; review mappings and unresolved functionality.
- Separate actionability assertions from actions (clickable without clicking, enabled, disabled, editable and not visible); protect against unintended actions.
- Improve locator and text-assertion repair, navigation, test organisation and execution results.
- Complete applicable deterministic and live-model acceptance before release. General AND/NOT and independent multi-term checks remain tracked in the backlog; exact release scope is subject to acceptance and prioritisation.

**Feature freeze (4 December 2026).** Remaining v0.3 work covers the approved visual refresh, release-blocking fixes and acceptance. The release includes the deterministic Discovery lifecycle, saved elements and flows, ordinary tests, reporting and run trends. Advanced memory ships disabled under [#163](https://github.com/leonard01/ai-ui-testing-agent/issues/163). Authentication remains paused. DISC-R02 remains a release gate.

**Approved v0.3 visual refresh:** [#168](https://github.com/leonard01/ai-ui-testing-agent/issues/168) — TestLattice branding and bounded dark/light presentation refresh, responsive layout, existing navigation and reporting styling. [Design and acceptance](docs/design/testlattice-ui-refresh.md). Deliver incrementally before final candidate regression; retain broader #106 workspace work for later. No expansion of execution or memory scope.

**Release notes:** [v0.3 draft and known limitations](CHANGELOG.md#030--testlattice-discovery-and-reporting-unpublished-release-notes-draft). Confirm against the final candidate before publication.

**Deterministic lifecycle regression — [#171](https://github.com/leonard01/testlattice/issues/171) (5 December 2026):** audit and expand UI-driven Discovery → saved elements → flow → verification → approved test → Results/History coverage across all bundled site families. Target every implemented element/action pair and assertion variant with independent fixture effects, positive and negative paths, short and longer meaningful flows, and explicit accounting for unsupported/paused cases. Start with current v0.3 coverage and gaps, then grow with each release. No product scope expansion or live AI. [Design and acceptance](docs/design/deterministic-lifecycle-regression.md).

**Post-v0.3.0 priority gate — [#173](https://github.com/leonard01/testlattice/issues/173):** complete the maintainer-approved separation of public release materials and the private development workspace immediately after v0.3.0 publication, before v0.3.1 development. Preserve history and confirm development tooling/CI and public release access. Detailed migration instructions are held separately by the maintainer. This does not delay v0.3.0 or authorise repository administration now.

#### Current release sequence

| Order | Milestone | Exit criteria |
| --- | --- | --- |
| 1 | Verify the memory freeze [#163](https://github.com/leonard01/ai-ui-testing-agent/issues/163) | Passed [full deterministic CI](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/47343214592) and accepted by the maintainer on 4 December 2026. Independent review remains pending. [Manual isolation checklist](docs/manual-testing/release-memory-isolation.md). |
| 2 | Resolve [DISC-R02 saved-control identity](docs/engineering-reviews.md#disc-r02--a-saved-position-can-run-the-wrong-control) | Passed [full deterministic CI](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/47351864899) for the original, replacement and legacy targets. The maintainer confirmed the recovery works. Complete independent review and record any remaining checks from the [manual target identity checklist](docs/manual-testing/discovery-target-identity.md). |
| 3 | Finish Discovery and Reporting acceptance | The maintainer accepted saved-element rediscovery. The Find text scope visibility follow-up is implemented and needs a [manual visual check](docs/manual-testing/discovery-results-area.md#e-check-scope-visibility-after-the-typography-update). Confirm the downloadable report and trends acceptance recorded in the [handover](DEVELOPMENT_HANDOVER.md). Review outstanding findings. |
| 4 | Deliver the TestLattice visual refresh [#168](https://github.com/leonard01/ai-ui-testing-agent/issues/168) | Capture the baseline, then refresh the theme, branding, workspace, existing screens and reports. Verify responsive and accessible presentation and preserve workflow behaviour. [Visual acceptance checklist](docs/manual-testing/testlattice-ui-refresh.md). |
| 5 | Validate the release candidate | Run full deterministic regression on the candidate and reconcile applicable safety and quality gates. Obtain explicit maintainer approval before merging, tagging or publishing. |

### v0.3.x — Incremental Discovery; v0.4.0 — Flow composition POC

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

### v0.4.x–v0.5.0 — Recording and component evolution (provisional)
- v0.4.1: #165 A/B local evidence recording and replay, independently scoped after core composition.
- v0.4.2: #63 deterministic manual interaction capture and replay POC; [design](docs/design/manual-test-recording-poc.md).
- v0.4.3: #164 extraction/library and component lifecycle management with immutable approved snapshots.
- v0.4.4: typed author-supplied static parameters and explicit bindings.
- v0.5.0: initial visual sequential construction; later branching remains v0.6. Agree each scope separately.

### v0.6 — Dynamic deterministic automation (provisional)
- Remaining #164 runtime capture, typed outputs, arithmetic and dynamic assertions, bounded observation, IF/ELSE, AND/OR/NOT and additional Boolean operators as useful.
- Extend the same visual editor to branches/joins; explicit state contracts, selected-path evidence and branch coverage.
- Synthetic price-feed and auction acceptance with independent expectations, controlled concurrency/fault fixtures and no real transactions. Conditions must not hide assertion failures; no arbitrary code or unbounded loops.

### v0.7 — Application intelligence and optional AI (provisional)
- Resume #104/#129/#130 only after explicit approval and #159 mutation acceptance; build on verified components rather than inventing individual interactions. #165 C optional AI execution audit and provider work/benchmarks remain separate staged scope.
- Preserve memory code, evidence, tests and earlier targets; no automatic reactivation. The following historical plan is retained as design context and does not override the Discovery-first decision.

The next memory release retains [#159](https://github.com/leonard01/ai-ui-testing-agent/issues/159) as a reactivation gate. Backlog design work includes [page labels for scanned controls](docs/design/discovery.md#backlog--identify-scanned-controls-before-saving), [suite naming and the Run Tests redesign](docs/website-test-suites.md#backlog--refactor-run-tests-and-add-suite-management), and further reporting expansion.

**Engineering pivot:** discovery and verified application knowledge are the foundation of test generation, rather than by-products of executing an AI-generated script. The existing runner, reviewer, validation and test infrastructure remain the foundation of the product.

**Current checkpoint (30 November 2026).** Increment 2a adds page-local bulk selection, persisted scan history, name edits and confirmed removal. Increment 3 adds local single-page flow authoring with ordered steps that reference saved elements. Both are implemented on the feature branch for independent review and manual acceptance. [Discovery design and acceptance](docs/design/discovery.md#increment-3-manual-acceptance).

**Latest Discovery checkpoint.** A standalone **Find text** step can inspect or verify exact visible text across the page, inside one selected results area, or in a native HTML heading. Additional targets and triggers require separate approval. Authentication and credential-backed authoring are paused. [Discovery interaction checklist](docs/design/discovery-interaction-checklist.md).

**Increment 4 is implemented on the feature branch.** Saved single-page flows can be run in Discovery with lightweight results shown below the editor. Independent review and manual acceptance are pending. [Increment 4 checklist](docs/design/discovery.md#increment-4-manual-acceptance).

**Earlier prototypes (paused):** Authentication and advanced discovery are inactive in the default workspace. Their code, stored data and regression coverage are preserved. Ordinary test generation and execution continue.

Historical memory design sequence (not active v0.4 work):

1. **Discovery architecture and contracts.** Define independent discovery boundaries, an evidence/provenance model, application/environment scope, stable identities and page/state representations. Establish migration or coexistence with the existing prerequisite and control-memory prototypes.
2. **Read-only discovery.** Build a dedicated discovery entry point independent of test generation; catalogue supported HTML elements, semantics, interactions, hierarchy, containers, links and known navigation. Bound depth, page count, time and scope. Represent incomplete, blocked and ambiguous discovery explicitly; never claim comprehensive coverage from a partial crawl.
3. **Persistent application knowledge.** Store verified observations and relationships, distinguish static page structure from dynamic state, and track source, freshness, conflicts and confidence. Support review, edit, disable and deletion; consider import/export after the core model stabilises. Do not retain credentials, raw form values or unnecessary sensitive DOM data.
4. **State transitions and learning.** Record observed state changes from approved interactions; distinguish observations from inferred transitions and verified requirements. Explore state-changing workflows only with explicit authorization and suitable test data. Learn from successful approved runs and human-approved repairs without automatically treating observed behavior as correct.
5. **Knowledge-informed generation.** Retrieve relevant context by application, state and test intent; preserve requirements, uncertainty, human review and deterministic validation. Offer meaningful, low-friction recovery for unknown or ambiguous targets. Avoid replaying or guessing actions solely to fill gaps in the model.
6. **Measure effectiveness.** Run controlled comparisons on fixed scenarios with memory off, empty and populated. Track requirement, action, locator and assertion fidelity separately from schema validity, execution outcomes, reviewer effort and token cost. Establish a reproducible baseline before claiming improvement.

The existing development branch's deterministic checkpoint is commit `78a7ea8` ([full CI](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46265081163)). The narrow control-memory implementation and its passing lifecycle tests are a starting point, not the final application knowledge architecture.

The authentication feature branch implements named-account discovery, isolated sign-in and logout verification, and separate retention of scoped evidence. Verified sign-in prerequisites can be offered during generation when the account is explicitly requested. See the [authentication acceptance checklist](docs/authentication-discovery.md). Credential overrides for ordinary test generation and execution, external SSO, and MFA remain later work.

A persistent requirements repository with stable IDs, test links, coverage gaps and change impact remains planned. Prioritize discovery and memory contracts before this work, broader provider integration and speculative prompt tuning. Preserve the longer-term unified platform vision.

Acceptance for the current Discovery release requires the deterministic Discovery and reporting lifecycle, verified memory isolation (#163), correction of DISC-R02 and all applicable existing safety/quality gates. The following memory release requires conservative state/transition learning, generation consuming relevant evidence without overriding tester intent and measured comparisons against the existing baseline.

**Historical memory-release quality targets (29 November 2026; retained for v0.7 planning).** The maintainer prioritizes a measurable generation-success target rather than requiring perfect nondeterministic output. Adopt a target of at least 95% first-model-pass generation fidelity on supported scenarios, after deterministic validation/correction but without model retry or manual edits; at least 98% final fidelity after bounded automatic recovery; and at least 99% final structured-schema acceptance. Report clean unrepaired first-pass fidelity separately. These are engineering targets, not measured results or a claim about arbitrary sites. Use a frozen representative acceptance suite of at least 100 distinct scenarios, including held-out workflows, multi-state interactions, negative requirements and ambiguous targets; repeat cases to measure variability and report coverage and uncertainty. The final release gate remains subject to maintainer acceptance.

**Next memory-release blocker, conditional deferral — application mutation testing ([#159](https://github.com/leonard01/ai-ui-testing-agent/issues/159)).** #159 is not resolved. It may move out of this release only after #163 proves learning/retrieval/recovery are disabled in the shipped default workspace. Acquire and explicitly approve valid site memory, freeze it, then change data, control identity/availability and navigation or workflow structure at the same origin and URL. Compare memory off, empty and populated using independent expectations and real execution. Verify valid knowledge remains useful, current evidence takes priority, false positives and unintended actions are prevented, and invalid evidence can be quarantined and replaced only with explicit approval. All deterministic mutation cases and relevant controlled live comparisons must be evaluated before memory is released or reactivated; later-state uncertainty must be reported rather than assumed away.

**Current-release Discovery usability task.** Clarify the scope of **Find text** in the flow editor and verification results. The maintainer confirmed the existing scoped check works and requested clearer presentation before release. [Find text scope task](docs/design/discovery.md#current-release-task--clarify-find-text-scope).

Require all deterministic regressions and critical safety/requirement-preservation checks to pass, and actionable recovery guidance for all supported failure categories exercised by the acceptance suite. Distinguish generation fidelity from runtime execution and human review. Do not count incomplete runs, quota errors or unavailable sites as passes; report them separately and require completion of the planned acceptance evaluation before declaring the target met. Do not retune on the held-out acceptance set. Preserve independent expectations and report results by workflow/site family as well as aggregate rates. No release readiness claim from a six-case exploratory memory benchmark.


### Cross-release backlog — professional workspace and platform foundations
- Build on v0.3 #168 design system and themes; refine consistency and accessibility incrementally.
- Refine test explorer, editor, test organisation, evidence and failure investigation. Consider visual element inspection and scoped DOM assertions based on backlog priority.
- Review a page selector within website suites in Run Tests and move suite deletion into dedicated Suite Management. [Run Tests backlog](docs/website-test-suites.md#backlog--refactor-run-tests-and-add-suite-management).
- Review daily run trends and their History drilldown, then scope version-aware comparisons separately. Continue improving requirement coverage, AI usage and reproducibility. [Reporting design](docs/design/reporting.md).
- Strengthen existing CLI/headless execution and CI/CD integration; portable results and framework interoperability.
- Prepare a modular architecture with shared lifecycle, reporting, memory and AI services; extract boundaries through real reuse rather than speculative rewriting.
- Revisit repository and product naming. UI milestone, not completion of all UI features.


### v0.8 — REST API testing prototype (provisional)
- Deterministic HTTP runner, request/response editor, methods, headers, authentication through secure references, environment variables and assertions.
- OpenAPI import/discovery, natural-language generation and explicit review of expected responses.
- Shared requirements, memory, reporting, test organisation and CI/CD.
- Begin with manually authored and executable API tests without AI, then add AI assistance.
- Establish foundations for mixed UI/API workflows, shared variables, data setup/cleanup and later protocol adapters.


## Longer-term workstreams (not committed to release numbers)

| Workstream | Intended direction |
| --- | --- |
| Cross-layer testing | Combine UI, REST, gRPC, GraphQL, database and messaging actions in one workflow, passing typed values and evidence between steps. |
| Functional/integration testing | Registered execution adapters, existing harnesses and service/domain context rather than arbitrary AI-generated code execution. |
| Change-driven test intelligence | Configurable PR-triggered analysis, from risk overview to test recommendations, impacted regression selection, reviewable scripts and permitted execution in isolated environments. Manual/push triggers opt-in; incremental diff analysis, evidence-backed repository memory and feedback. |
| Quality analytics | Flakiness, failure clustering, traceability, change impact and test effectiveness; measure accepted suggestions, correction rates and costs. |
| Framework interoperability | Import/orchestrate/export existing suites and collect common results; avoid requiring migration to a proprietary runner. |
| Additional disciplines | Contract, accessibility, performance, security-oriented checks and controlled chaos testing, subject to appropriate adapters, safety boundaries and validation. Unit testing is not a target discipline. |

## Architectural principles

- Discover and understand the application before generating tests; retrieve verified, relevant evidence rather than relying on model speculation.
- AI for interpretation and recommendations; deterministic code for execution, validation and reporting wherever practical.
- Human-controlled expectations; explicit authorization for state-changing or destructive actions.
- Provider independence and measurable AI cost/quality.
- Persistent, reviewable, evidence-backed knowledge; scoped credentials and least-privilege access.
- Modular monorepo as the initial direction, with optional/selective builds and tests as modules mature.
- Existing frameworks and CI/CD should remain interoperable. No need to reach v1.0 in any module before moving to another.

## Tracking and contributions

This roadmap describes direction, not a promise that a feature already exists. Priorities can change with testing feedback. See [GitHub Issues](https://github.com/leonard01/ai-ui-testing-agent/issues) for detailed backlog and [GitHub Releases](https://github.com/leonard01/ai-ui-testing-agent/releases) for published functionality. Feedback and reproducible use cases are welcome.
