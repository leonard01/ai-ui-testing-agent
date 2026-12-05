# Agent engineering instructions

These are maintainer-approved working conventions for the AI UI Testing Agent. Read this file and DEVELOPMENT_HANDOVER.md before making changes. README.md, ROADMAP.md, docs/ and relevant GitHub issues provide project context. Fetch the remote feature branch, inspect local status and safely synchronise before starting; preserve local uncommitted work and stop on conflicts rather than overwrite it. Verify actual branch HEAD, code and CI results; handover notes may become stale.

## Product and architecture

- Portfolio-quality AI-native QA/SDET project first; commercialisation is optional. Prefer reliable, demonstrable functionality over speculative scope.
- TypeScript, Playwright, Node 22, deterministic runner and human-reviewed structured test definitions. AI interprets intent and proposes actions; deterministic code validates, executes, manages credentials and reports results. Do not turn the runner into an arbitrary code execution engine.
- Discovery first: understand the application before generating tests. Guided discovery is preferred for establishing knowledge; execution-derived learning is supplementary.
- A successful browser interaction is not proof of correct test intent or an authenticated state. Preserve explicit user instructions, negative constraints, assertion values and requirement traceability. Never silently add actions or change expectations.
- Persistent generation-relevant knowledge requires explicit human approval. Distinguish observations, inferred relationships and verified requirements. Passed steps from a failed run can be candidates, but not automatically retained; later observations may depend on an incorrect earlier step. Do not silently overwrite conflicting evidence. Respect scope, freshness, provenance, quarantine and version.
- Approved memory is advisory and may be stale. Current observed evidence takes precedence. A failed lookup or uncertain state should produce meaningful recovery guidance; aim for intuitive two-click recovery where possible.
- Authentication flows are reusable and independent of accounts; support multiple named accounts per application/environment and default selection. Verify the outcome separately from the login click, pin exact flow/account/credential revisions, and require separate retention approval. Credential switching is deterministic, not an AI call.

## Feature design

- Use [the feature design template](docs/design/feature-template.md) for substantial new functionality. Agree the objective first, then work through the remaining design sections with the maintainer. Use concise text, diagrams and mock-ups. Record decisions and reasons as they are agreed; do not treat proposals as approved requirements.
- The [Discovery design](docs/design/discovery.md) is the canonical design record. Increments 1–6a cover elements, persistence, manual flows, verification, saved-flow test reuse and native form controls. The current approved work is increment 7a in section 16. Additional candidates are tracked in the [coverage checklist](docs/design/discovery-interaction-checklist.md). Previous credential work in section 18 is paused.

## Working practice

- Work autonomously through implementation, test execution, diagnosis and correction once the scope is agreed. Avoid repeatedly requesting routine decisions. Pause only for material scope, security, irreversible action or unresolved product decisions.
- Reproduce reported defects with existing evidence or a targeted test before changing production code. Identify the failure mechanism; add regression coverage. Do not merely intuit a bug from source, relax assertions, disable tests, increase timeouts or add retries to make CI green.
- Make focused, reviewable commits on the active feature branch. Inspect git status and actual changes before editing; preserve other work. Do not merge into main, publish a release, create a tag, force-push, or deploy without explicit maintainer approval.
- Keep README/roadmap accurate, make upcoming functionality prominent, and update relevant issues/handover notes at milestones. Distinguish implemented, tested, verified and planned work. Do not claim tests ran when they did not.
- Give the maintainer milestone summaries, actual test results, blockers, commit/branch information and precise manual acceptance steps. Where tooling supports it, continue through tests and CI without waiting for a user to relay pipeline results. Do not promise unattended work outside the available session.
- Whenever handing something to the maintainer for manual testing, create or update a standalone Markdown checklist under `docs/manual-testing/` and link it in the handoff. Include the startup command, exact URLs, screen and control names, values to enter, numbered actions, expected results and what to report if a step differs. Mark reproduction steps for open issues separately from acceptance of a fix.

## Independent review and engineering feedback

- The maintainer and ChatGPT project define product scope, architecture and acceptance; Codex primarily implements and validates. Either agent may continue from committed checkpoints.
- Significant milestones require an independent review of the actual diff, tests, architectural compliance, security, requirement preservation, false-positive risks, usability, recovery, maintainability and unnecessary complexity. Green CI is necessary but does not establish functional completeness.
- Read [docs/engineering-reviews.md](docs/engineering-reviews.md) before starting subsequent work. It records observations, requested changes, reasons, priorities, evidence and acceptance conditions. Apply accepted principles to future work, not just to the original defect. Distinguish a source-review hypothesis from a reproduced defect, a proposed improvement from approved scope, and a closed finding from an open one.
- When implementing a review correction, record the cause, why the change was selected, alternatives or tradeoffs where material, test evidence and commit reference in the review record and handover. If a proposed fix is inappropriate, explain with evidence rather than blindly applying it. Do not silently close findings or broaden scope.
- Retain the good parts of a reviewed implementation; prefer narrowly justified corrections to wholesale rewrites. Keep user-visible functionality and deterministic evidence at the centre of acceptance.
- Manual acceptance and independent review are separate from implementation. Do not merge or release until the maintainer approves; findings marked proposed or deferred are not permission to implement them immediately.

## Test and release strategy

- [#171](https://github.com/leonard01/testlattice/issues/171): maintain a measured deterministic Discovery lifecycle coverage ledger; every new supported element/action/assertion pair must have corresponding complete lifecycle evidence, independent fixture effects and appropriate negatives. Use short/long flows and all bundled site families; account for unsupported/paused cases separately. No AI or fixture-smoke-only substitution. Keep full regression and sanity scopes distinct.

- Setup: Node 22; npm ci; npx playwright install chromium (with dependencies in CI). Local application: npm start; see console URL. Local fixture mode and injected providers are preferred for deterministic tests.
- Run npm run typecheck, npm run build, npm run test:unit and targeted Playwright specs for changes. Use npm run test:sanity for development. Full acceptance: npm run test:smoke and npm test. Inspect package.json and workflow files for actual flags and environment.
- CI supports commit markers [test:generation], [test:ui], [test:locators], [test:compile] and other configured scopes; [full-regression] requests complete deterministic coverage. Verify the selected scope and job conclusions. Maintain full-suite checks twice daily on the active release feature branch, daily on main and before release; inspect existing scheduling before altering it.
- Tests must distinguish generation fidelity, schema validity, requirements preservation and execution outcome. A schema-valid draft or passing execution alone is not evidence of a correct generated test. Independently score expected actions/locators/assertions against frozen oracles.
- Release targets: >=95% first-model-pass fidelity on representative supported scenarios, >=98% final fidelity after bounded automatic recovery, >=99% final schema acceptance; not yet demonstrated. Report clean first-pass separately and distinguish incomplete/provider-blocked runs. Compare off/empty/populated memory conditions. Do not retune on held-out acceptance data.
- Hosted Groq quota is limited. Do NOT make live model calls, use a live CI marker/profile, or consume provider credentials unless the maintainer explicitly authorises that experiment. Mock/inject the model for deterministic tests. A successful auth check is not evidence of inference availability.
- Release scope decision 4 December: advanced memory is frozen; #163 requires verified default-off isolation before #159 can be deferred. #159 remains open and blocks future memory reactivation. DISC-R02 is a separate current-release blocker; do not waive it. Do not treat a green deterministic suite as closing outstanding safety gates.

## Credentials and safety

- Work only with authorised synthetic test environments/accounts. No arbitrary external sign-in, destructive exploration, real credentials in tests or cross-origin credential transfer.
- Never place actual credentials or encryption keys in tracked files, draft/test JSON, retained application memory, model prompts, logs, export, telemetry, screenshots or traces. Use synthetic values in regression fixtures. Never persist plaintext credentials. Secret resolution is local and scoped; fail closed on missing, stale, ambiguous or wrong-scope credentials.
- Avoid leaking secrets through DOM inspection, error text, URLs, request logs or diagnostic artifacts. Disable sensitive evidence where safe redaction cannot be guaranteed; document residual limits. Encryption at rest is not proof of complete runtime security.
- By default manual Discovery keeps authorised test credentials only in the running review server. Account aliases and flow bindings persist. Re-enter credentials after a restart. The separate encrypted vault still requires the externally supplied DISCOVERY_VAULT_KEY. Never generate or persist a fallback key. No HTTP route should return stored credentials. Validate account existence, scope, deletion and rotation. Never log environment secret values.

## Scope boundaries

- Next-release decision (5 December): v0.4 Advanced Discovery and whole-flow composition POC (#169/#170/#164). Read [release plan](docs/design/v0.4-component-release.md) after v0.3 release and explicit next-sprint approval. Page-specific flows, reviewed terminal transitions, authoring-only live rescans, ordered multi-flow New Test, pinned snapshots and one session; no automatic navigation between blocks. No separate component library/parameters/graph/branching or AI learning. #171 mandatory lifecycle coverage, #165 A/B optional. #159 reactivation gate, #163 default-off and auth pause remain. Later provisional: full components v0.5, dynamic execution v0.6, intelligence v0.7, API v0.8.

- Approved v0.3 presentation-only refresh: [#168](https://github.com/leonard01/ai-ui-testing-agent/issues/168) and [design](docs/design/testlattice-ui-refresh.md). Apply TestLattice branding and theme/layout improvements incrementally; preserve functionality and safety gates. No mockup-only features, no changes to runner/storage/API contracts, no live AI or release actions. Use the standalone visual/manual acceptance checklist.

- Current release is Discovery, deterministic flow reuse and Reporting. Implement the approved memory isolation gate #163, retain all stored knowledge/code/tests and explicit isolated test opt-in, and defer new memory features and #159 acceptance until the next memory release. Follow the current handover, not historical milestones. No ordinary client can turn the paused features back on. Authentication remains paused. Keep current-run diagnostics, repair, Discovery persistence and ordinary validation active.

- Current approved Discovery work: standalone Find text steps check exact visible text in flow order. A blank Find text value opens temporary observation and must be filled before a flow-derived test can be approved. Preserve existing linked new-occurrence checks and signed tests, and keep captures out of stored evidence and learning. Agree later scope before implementation. Authentication and credential-backed manual flows remain paused. No live provider calls, main merge or release. Stop for independent review.
- Account overrides in Test Instructions, post-generation editor and per-execution selection are explicitly deferred until discovery is complete, with a zero-AI-call design. Preserve intentional invalid credentials in negative tests.
- SSO/MFA and bounded autonomous exploration are later phases. API testing is later; current focus is Discovery, reusable automation, Reporting and release stabilization; memory effectiveness resumes in the later intelligence milestone after explicit approval.
