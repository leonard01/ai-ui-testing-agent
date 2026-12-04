# Product roadmap

**TestLattice — application-aware test automation**

Product name approved 4 December 2026. [#166 — Branding and public project website](https://github.com/leonard01/ai-ui-testing-agent/issues/166) tracks visible rebranding and a static project website for the v0.3 launch, subject to release readiness and design approval. No repository/package rename or deployment without separate approval. The core platform is deterministic; AI assistance is an optional architectural layer.

Updated 29 November 2026 · Directional milestones, not fixed delivery dates.

## Vision

A unified environment for designing, reviewing, executing and maintaining tests across application layers, with AI assistance and human-controlled expectations. The platform should remain useful without an AI connection: approved tests, manual editing, deterministic execution, reporting and CI/CD must not depend on model availability.

The current focus is browser-based UI testing. We intend to reach a stable, useful UI milestone at v0.5 before shifting the main development focus to REST API testing. UI testing will continue to evolve; individual testing disciplines do not need to reach v1.0 before we develop another.

## Release roadmap

| Milestone | Focus | Status |
| --- | --- | --- |
| v0.1–v0.2 | Natural-language browser tests, human review, Playwright execution, incremental editing, early site memory | Existing prototype |
| v0.3 | Reliable UI test lifecycle, deterministic Discovery and flow reuse, reporting, TestLattice visual refresh | Feature freeze · presentation and release validation |
| v0.4 | Independent application discovery, persistent evidence-based knowledge, state-aware generation and learning | Planned — next engineering priority |
| v0.5 | Professional test workspace, reporting, CI/CD and multi-module foundations | Planned — UI milestone |
| v0.6 | Initial REST API testing and shared platform integration | Planned |
| Beyond v0.6 | Mixed-protocol execution, repository intelligence, broader integration and testing disciplines | Exploratory |

### v0.3 — Reliable UI test lifecycle
- Optimise model context and completion budgets; expose measured token consumption and rate-limit diagnostics.
- Preserve explicit requirements and negative constraints; review mappings and unresolved functionality.
- Separate actionability assertions from actions (clickable without clicking, enabled, disabled, editable and not visible); protect against unintended actions.
- Improve locator and text-assertion repair, navigation, test organisation and execution results.
- Complete applicable deterministic and live-model acceptance before release. General AND/NOT and independent multi-term checks remain tracked in the backlog; exact release scope is subject to acceptance and prioritisation.

**Feature freeze (4 December 2026).** Remaining v0.3 work covers the approved visual refresh, release-blocking fixes and acceptance. The release includes the deterministic Discovery lifecycle, saved elements and flows, ordinary tests, reporting and run trends. Advanced memory ships disabled under [#163](https://github.com/leonard01/ai-ui-testing-agent/issues/163). Authentication remains paused. DISC-R02 remains a release gate.

**Approved v0.3 visual refresh:** [#168](https://github.com/leonard01/ai-ui-testing-agent/issues/168) — TestLattice branding and bounded dark/light presentation refresh, responsive layout, existing navigation and reporting styling. [Design and acceptance](docs/design/testlattice-ui-refresh.md). Deliver incrementally before final candidate regression; retain broader #106 workspace work for later. No expansion of execution or memory scope.

#### Current release sequence

| Order | Milestone | Exit criteria |
| --- | --- | --- |
| 1 | Verify the memory freeze [#163](https://github.com/leonard01/ai-ui-testing-agent/issues/163) | Passed [full deterministic CI](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/47343214592) and accepted by the maintainer on 4 December 2026. Independent review remains pending. [Manual isolation checklist](docs/manual-testing/release-memory-isolation.md). |
| 2 | Resolve [DISC-R02 saved-control identity](docs/engineering-reviews.md#disc-r02--a-saved-position-can-run-the-wrong-control) | Passed [full deterministic CI](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/47351864899) for the original, replacement and legacy targets. The maintainer confirmed the recovery works. Complete independent review and record any remaining checks from the [manual target identity checklist](docs/manual-testing/discovery-target-identity.md). |
| 3 | Finish Discovery and Reporting acceptance | The maintainer accepted saved-element rediscovery. The Find text scope visibility follow-up is implemented and needs a [manual visual check](docs/manual-testing/discovery-results-area.md#e-check-scope-visibility-after-the-typography-update). Confirm the downloadable report and trends acceptance recorded in the [handover](DEVELOPMENT_HANDOVER.md). Review outstanding findings. |
| 4 | Deliver the TestLattice visual refresh [#168](https://github.com/leonard01/ai-ui-testing-agent/issues/168) | Capture the baseline, then refresh the theme, branding, workspace, existing screens and reports. Verify responsive and accessible presentation and preserve workflow behaviour. [Visual acceptance checklist](docs/manual-testing/testlattice-ui-refresh.md). |
| 5 | Validate the release candidate | Run full deterministic regression on the candidate and reconcile applicable safety and quality gates. Obtain explicit maintainer approval before merging, tagging or publishing. |

### v0.4 — Application discovery and intelligence

The next memory release retains [#159](https://github.com/leonard01/ai-ui-testing-agent/issues/159) as a reactivation gate. Backlog design work includes [page labels for scanned controls](docs/design/discovery.md#backlog--identify-scanned-controls-before-saving), [suite naming and the Run Tests redesign](docs/website-test-suites.md#backlog--refactor-run-tests-and-add-suite-management), and further reporting expansion.

**Engineering pivot:** discovery and verified application knowledge are the foundation of test generation, rather than by-products of executing an AI-generated script. The existing runner, reviewer, validation and test infrastructure remain the foundation of the product.

**Current checkpoint (30 November 2026).** Increment 2a adds page-local bulk selection, persisted scan history, name edits and confirmed removal. Increment 3 adds local single-page flow authoring with ordered steps that reference saved elements. Both are implemented on the feature branch for independent review and manual acceptance. [Discovery design and acceptance](docs/design/discovery.md#increment-3-manual-acceptance).

**Latest Discovery checkpoint.** A standalone **Find text** step can inspect or verify exact visible text across the page, inside one selected results area, or in a native HTML heading. Additional targets and triggers require separate approval. Authentication and credential-backed authoring are paused. [Discovery interaction checklist](docs/design/discovery-interaction-checklist.md).

**Increment 4 is implemented on the feature branch.** Saved single-page flows can be run in Discovery with lightweight results shown below the editor. Independent review and manual acceptance are pending. [Increment 4 checklist](docs/design/discovery.md#increment-4-manual-acceptance).

**Earlier prototypes (paused):** Authentication and advanced discovery are inactive in the default workspace. Their code, stored data and regression coverage are preserved. Ordinary test generation and execution continue.

Development order:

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

**v0.4 proposed release quality gates (29 November 2026).** The maintainer prioritizes a measurable generation-success target rather than requiring perfect nondeterministic output. Adopt a target of at least 95% first-model-pass generation fidelity on supported scenarios, after deterministic validation/correction but without model retry or manual edits; at least 98% final fidelity after bounded automatic recovery; and at least 99% final structured-schema acceptance. Report clean unrepaired first-pass fidelity separately. These are engineering targets, not measured results or a claim about arbitrary sites. Use a frozen representative acceptance suite of at least 100 distinct scenarios, including held-out workflows, multi-state interactions, negative requirements and ambiguous targets; repeat cases to measure variability and report coverage and uncertainty. The final release gate remains subject to maintainer acceptance.

**Next memory-release blocker, conditional deferral — application mutation testing ([#159](https://github.com/leonard01/ai-ui-testing-agent/issues/159)).** #159 is not resolved. It may move out of this release only after #163 proves learning/retrieval/recovery are disabled in the shipped default workspace. Acquire and explicitly approve valid site memory, freeze it, then change data, control identity/availability and navigation or workflow structure at the same origin and URL. Compare memory off, empty and populated using independent expectations and real execution. Verify valid knowledge remains useful, current evidence takes priority, false positives and unintended actions are prevented, and invalid evidence can be quarantined and replaced only with explicit approval. All deterministic mutation cases and relevant controlled live comparisons must be evaluated before memory is released or reactivated; later-state uncertainty must be reported rather than assumed away.

**Current-release Discovery usability task.** Clarify the scope of **Find text** in the flow editor and verification results. The maintainer confirmed the existing scoped check works and requested clearer presentation before release. [Find text scope task](docs/design/discovery.md#current-release-task--clarify-find-text-scope).

Require all deterministic regressions and critical safety/requirement-preservation checks to pass, and actionable recovery guidance for all supported failure categories exercised by the acceptance suite. Distinguish generation fidelity from runtime execution and human review. Do not count incomplete runs, quota errors or unavailable sites as passes; report them separately and require completion of the planned acceptance evaluation before declaring the target met. Do not retune on the held-out acceptance set. Preserve independent expectations and report results by workflow/site family as well as aggregate rates. No release readiness claim from a six-case exploratory memory benchmark.

**Next-release priority (after v0.3):** [#164 — Reusable components, visual test composition and dynamic deterministic flows](https://github.com/leonard01/ai-ui-testing-agent/issues/164). Deliver incrementally: (A) component extraction/library and revisioning; (B) sequential test composition; (C) typed parameters and runtime data capture; (D) dynamic assertions and bounded observations; (E) IF/ELSE and compound Boolean conditions; (F) graphical test designer over the same execution model; (G) verified state contracts and component/branch reporting; (H) controlled dynamic-site acceptance (price feed and auction scenarios). Agree and validate each increment independently; A–B are the initial next-release priority, later slices subject to acceptance and release planning. No AI dependency, no v0.3 implementation. Dynamic tests complement rather than replace mocks for reproducible faults and rare states. Preserve required assertions, fail closed on ambiguous evidence, and coordinate #130, Discovery and deterministic application memory.

**Next-release Discovery usability backlog:** [show the saved element type beside its name in the Flows picker](docs/design/discovery.md#next-release-backlog--show-saved-element-type-in-flows). Review how both fields fit at narrow widths.

**Next-release reporting enhancement (after v0.3):** [#165 — Per-step execution screenshots, visual replay and optional AI evidence review](https://github.com/leonard01/ai-ui-testing-agent/issues/165). Capture actual browser evidence for every attempted step when full capture is selected, preserve immutable run/step association and inspect it in Results/History. Deliver deterministic capture and replay before explicit opt-in vision-capable AI audit of selected results and screenshots. AI findings remain advisory, never alter execution verdicts or expectations; apply privacy, redaction, storage and provider-cost controls. No v0.3 scope change.

### v0.5 — Professional test workspace and platform foundations
- Consistent design system, dark/light themes, optional alternative dark theme and system preference; persist selection and validate accessibility contrast.
- Refine test explorer, editor, test organisation, evidence and failure investigation. Consider visual element inspection and scoped DOM assertions based on backlog priority.
- Review a page selector within website suites in Run Tests and move suite deletion into dedicated Suite Management. [Run Tests backlog](docs/website-test-suites.md#backlog--refactor-run-tests-and-add-suite-management).
- Review daily run trends and their History drilldown, then scope version-aware comparisons separately. Continue improving requirement coverage, AI usage and reproducibility. [Reporting design](docs/design/reporting.md).
- Strengthen existing CLI/headless execution and CI/CD integration; portable results and framework interoperability.
- Prepare a modular architecture with shared lifecycle, reporting, memory and AI services; extract boundaries through real reuse rather than speculative rewriting.
- Revisit repository and product naming. UI milestone, not completion of all UI features.

### v0.6 — REST API testing prototype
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
