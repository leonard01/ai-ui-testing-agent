# v0.4.2 — Deterministic manual test recording POC

Maintainer-approved planning decision, 5 December 2026 · [#63](https://github.com/leonard01/testlattice/issues/63). Build an independently useful feature POC, validate it and expand in later releases. Target v0.4.2 after v0.4.0 flow composition is stable; v0.4.1 screenshot evidence is independently scoped. No implementation authorised in the current v0.3.0 release or other earlier milestones. Agree detailed event, identity, persistence and security contracts before coding.

## Objective and user journey

New Test offers **Record manual test** alongside **Use saved flows** and AI-assisted authoring. Start a visible isolated browser at a reviewed URL; the tester performs supported actions; TestLattice captures meaningful interactions and bounded target evidence. Stop recording and review proposed page-specific elements and flows, add explicit assertions, approve the exact resolved test and replay through the existing deterministic runner. Save reusable elements/flows only with explicit review and consent. All capture, conversion, review and execution work with no hosted or local model and no provider key. A recording is an observation of behaviour, not an oracle for correctness.

| Stage | POC acceptance |
| --- | --- |
| Start | Explicit origin/page, recording indicator, isolated browser, bounded session; stop and cancel available. |
| Capture | Click, eligible ordinary text entry/clear, checkbox state, native single-select, reviewed same-origin navigation. Keypress/submit only as explicitly supported and needed. Capture meaningful events rather than pointer noise or unrestricted keystrokes. |
| Resolve | Deterministic bounded DOM/accessibility evidence taken at interaction time; use verified existing Discovery IDs when justified, otherwise propose new candidates. Flag ambiguity and unsupported events, never silently guess or drop. |
| Partition | Separate page-local flows at observed transitions, propose exact terminal destinations for user review. No implicit navigation to hide failures. |
| Review | Display chronological steps, elements, actions, values and page boundaries; explicit naming/selection/save of candidates and author-supplied assertions. Incomplete/ambiguous/unsupported recordings cannot silently become executable. |
| Approve and replay | Pin resolved revisions, target identities and explicit expectations in normal immutable approved snapshot. Run in a shared session using existing runner; show genuine Results and History. |

## Engineering boundaries

- Inspect released scanner, identity, flow storage, composition, review and runner contracts. Reuse them instead of introducing a parallel recorder engine or speculative AI layer. Separate transient captured event representation from durable reviewed test definitions. Use stable per-instance sequence IDs; coalesce input events deterministically while preserving final values, action ordering and causal page transitions. Capture pre-action evidence before a DOM mutation/navigation makes the element inaccessible. Deduplicate overlapping click/change/submit observations; test semantics explicitly rather than assume all event sequences can be reduced safely.
- POC is explicit, bounded same-origin recording in an authorised local test environment. A destination observed during manual navigation is merely a proposed expected destination until reviewed. Preserve exact page policy, target identity, credential and network safeguards from #170/#164; do not add unrestricted redirects, cross-origin workflows, popups/downloads, frame/shadow DOM capture or unsupported controls. A blocked/unsupported event or recorder interruption must be visible and prevent silently incomplete approval. Handle browser close, cancel, timeout and cleanup without writing saved test data.
- Exclude password, OTP, token, payment, hidden and private input capture; prohibit credential-bearing forms and secret-bearing URLs before collecting values. Use synthetic non-sensitive inputs only. No clipboard capture, unrestricted key logs, raw DOM/events, secrets in persisted drafts, screenshots/traces/video by default, uploads or model calls. Review whether sensitive changes can be prevented or detected before observation; fail closed when uncertain. Do not claim arbitrary hostile-page security or perfect locator reliability.
- No automatic assertion inference, automatic memory learning/retrieval, AI suggestions, authentication, credentials, component extraction or visual editor work in the POC. Preserve existing data, #163 default-off isolation and #159 future reactivation gate. Human review and explicit expectations remain mandatory.

## Incremental delivery and testing

1. Agree architecture and smallest supported event contract after preceding releases. Prototype bounded capture on synthetic same-page controls and safe session lifecycle. Demonstrate no sensitive capture and zero AI.
2. Convert to reviewable element/flow candidates with provenance, verify deterministic coalescing, exact ordering, identity evidence and page boundaries. Explicitly save via normal catalog validation, preserve existing IDs and drafts.
3. Review and add assertions, approve, save, replay in ordinary executor, inspect Results/History. Add supported two-page recording using verified composition contracts; fail on wrong destination without silently navigating. Independent fixture oracles verify actual ordered effects in replay, not merely green verdicts.
4. Expand #171 ledger with capture-specific positive/negative/boundary evidence. Test actual UI and browser interactions (automated Playwright drives real events for reproducibility), same-page and multi-page journeys, unsupported actions, duplicate/change/ambiguous targets, sensitive input/URL refusal, unexpected origin, cancellation, session loss, resource cleanup, stale revisions, unchanged historic snapshots, failure and later not-executed steps, no provider calls. No bypass using preseeded recording as full capture evidence.
5. Complete targeted checks, full deterministic CI, independent review, manual acceptance and updated release notes/version. Obtain explicit publication approval. No live Groq, merge, tag or publication without approval.

## Later enhancements (separately scoped)

Broader supported controls, pause/resume, editing while recording, richer identity and capture diagnostics, deliberate user-authored assertion capture and optional AI suggestions in the later intelligence phase only if separately approved. No automatic assertion or learning is required for the recorder to be useful.

## Release relationship

- v0.4.0: shared-session whole-flow composition.
- v0.4.1: per-step execution screenshots and visual replay (#165) — evidence, not recording human input.
- v0.4.2: manual interaction capture POC (#63) — authoring, not video capture. Distinct from #172 promotional recording.
- v0.4.3: component extraction and management, provisional.
- v0.4.4: static reusable parameters, provisional.
- v0.5.0: graphical construction, provisional.

The recorder is one of several authoring paths converging on the same deterministic execution and reporting architecture. Later scheduling can change based on actual release feedback; keep POC scope small.
