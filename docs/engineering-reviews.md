# Independent engineering reviews

This is a persistent feedback record shared by the maintainer, ChatGPT project and coding agents. It is not a claim that a model learns from prior sessions automatically. Read the latest relevant entries, apply the rationale to future implementations, and link changes and regression evidence when findings are resolved.

## 30 November 2026 — Authentication discovery, first Codex implementation

Reviewed code checkpoint: `83f2aae`; handover checkpoint: `d8aa49d`. Branch: `feat/discovery-authentication`. Scope: authentication discovery (#160), secure references (#142). Current release blocker #159 remains separate.

Evidence: actual source inspection of authentication orchestration, runner, transport, credential API, workspace storage, memory, suggestions, generation integration and relevant regression tests. Independently verified [full CI](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46382576696): 406 unit, 366 browser and 12 independent smoke tests passed; live Groq skipped. Manual acceptance remains outstanding. Findings below are source-review observations and proposed follow-up work, not reproduced defects or approved implementation changes unless explicitly identified as such.

### Retain these implementation decisions

- Reproduce defects with actual browser tests, then fix the cause. The duplicate URL-label regression was corrected without weakening the existing assertions. This is the preferred debugging approach.
- Keep credential values separate from drafts, memory and providers. Preserve encrypted storage, exact-version approval, account/environment scoping and origin restrictions. Preserve server-side account and flow identity retirement and shared scope coordination.
- Do not infer authentication from a click or transient marker. Independent guest comparison and authenticated revisit are meaningful safeguards. Keep these tests, together with invalid credentials, public markers, multi-page authentication, cross-origin redirects, rotation and separate retention approval.
- Maintain a transparent handover, test evidence and regular remote checkpoints. The implementation is a good foundation; no general rewrite is requested.

### Open review observations

| ID | Priority | Finding and rationale | Proposed acceptance |
| --- | --- | --- | --- |
| AUTH-R01 | High | Retrieval in `src/discovery-auth.ts` requires a first-line, narrowly formatted `Sign in as <account>` request, exact entry path and unique current evidence. This conservative first slice is understandable, but natural-language generation is the product's primary interface; wording should not be the limiting factor. | Use a deterministic explicit account selection/reference where possible, supplement with bounded semantic intent interpretation only if needed. Test paraphrases, multi-line instructions, ambiguous account selection and explicit invalid-credential/logged-out requirements. Never infer an account or insert an unapproved prerequisite silently. |
| AUTH-R02 | High | `src/review-server.ts` offers a reviewable authentication prerequisite and a generic advisory hint; normal saved tests do not yet execute the reusable flow. The product goal is reusable verified authentication, not merely an informational banner. | Design a versioned flow reference with visible expandable steps, human approval, deterministic local resolution and correct requirement mapping. Verify ordinary tests can execute an approved login exactly once and then perform requested actions. Negative tests and memory opt-out must retain their intent. Coordinate with deferred ordinary credential selection; do not add it without scope approval. |
| AUTH-R03 | High | `src/discovery-auth-runner.ts` / `src/discovery-auth-memory.ts` retain structural fingerprints and control counts after authentication. These are useful evidence but cannot by themselves tell generation which controls, containers or transitions exist. This is the key distinction between verifying login and understanding the application. | Extend the existing evidence model with scoped, reviewed non-sensitive semantic control identities and relationships, linked to role/state and provenance. Test independently acquired post-login knowledge on representative workflows (e.g. cart access), off/empty/populated comparisons, mutation and role isolation. Do not retain product data as universal expectations or raw authenticated DOM. |
| AUTH-R04 | High | `src/discovery-auth.ts` uses bounded in-process `failedAt` tracking to suppress older verified pins; outcome-unverified failures can also persist quarantine, while other failures may only suppress in process. A restart or eviction may change eligibility. This is a specific source-review hypothesis, not a reproduced false positive. | Reproduce with a synthetic previously approved flow, distinguish genuine contradiction from infrastructure failure, inspect eligibility before and after restart and bounded-map eviction. Persist justified invalidation/provenance where needed, without permanently quarantining valid knowledge solely for transient infrastructure errors. No unreviewed evidence may become trusted. |
| AUTH-R05 | Medium | `src/discovery-auth-suggestions.ts` uses allowlisted English field and button names. This is a safe narrow baseline but limited coverage on common variations and nonstandard forms. | Expand through semantic input types, accessible labels, form structure and bounded suggestions; expose ambiguity and allow manual correction. Use deterministic inspection first and avoid unnecessary provider calls. Test varied labels, duplicates, multi-page forms and no-password states. No speculative clicks or automatic execution. |
| AUTH-R06 | Medium | Authentication runner returns broad failure categories and passed-step counts. Security-conscious redaction is appropriate, but a tester needs an actionable recovery path. | Add sanitized step-specific evidence and meaningful actions for missing, disabled, ambiguous or changed targets and unverifiable outcome. Keep the two-click recovery goal; never expose actual secrets or auto-approve replacements. Test recovery and user-visible diagnostics. |

### Product principle reinforced by this review

Discovery must produce useful application intelligence, not just verified execution. Authentication is an enabling workflow: the user should be able to discover what is available after sign-in, establish human-approved knowledge, and see measurable improvements in subsequent test generation. Implement the smallest safe evidence slice that supports the next representative workflow. Prefer deterministic handling of credentials and execution over model calls; AI handles interpretation and proposals. Keep observations distinct from expectations.

### Status and next action

All findings are open for review and prioritisation; none are claimed fixed. Complete the existing manual acceptance checklist in `docs/authentication-discovery.md` first. Combine the maintainer's findings with this review into an agreed implementation batch. Do not start a new feature batch or close #159 on the basis of this document. No application code was changed by this review.

For subsequent reviews, record checkpoint, actual evidence inspected, finding ID, severity, rationale, proposed acceptance, scope approval and resolution commit/test evidence.

## 30 November 2026 — Maintainer manual acceptance feedback

### AUTH-R07 — Discovery workspace usability (deferred redesign)

Priority: high usability improvement; schedule after current manual acceptance and correction of defects found during testing. Maintainer reports that the Discovery screen is not intuitive. In particular, creating an account requires saving discovery drafts at the bottom of the workspace before credential fields become available, then returning to the account section to enter credentials. This separates two parts of one natural user task.

Preferred direction: redesign the Discovery workspace around clear user tasks rather than storage implementation details. Account creation and credential configuration should feel like one coherent operation, with obvious local save/confirmation and next actions. Preserve server-side account identity, scoped encrypted storage, explicit execution and retention approval, and safe secret handling. Review the wider screen layout and navigation with the maintainer before implementing. The precise design is not yet approved.

Sequencing: continue manual testing of current functionality; reproduce and correct functional defects first. Then agree a screen redesign and acceptance criteria. Do not start this redesign during the current acceptance run. No production code changed by this entry.

#### Navigation refinement from maintainer during acceptance

The maintainer proposes separate Discovery submenus for Accounts and Flows because these entities do not need to be edited simultaneously. Keep the selected application/environment shared across screens. Accounts should own profile and credential management; Flows should own reusable flow editing and verification, referencing saved accounts by selection rather than embedding the account editor. A separate Knowledge view for approved observations, retained evidence and quarantine is a proposed extension for design discussion, not approved scope. Rationale: separate entity lifecycles, reduce cognitive load, avoid long mixed-purpose forms, and support future non-authentication flows. Preserve the previously agreed sequencing: finish manual acceptance and functional corrections before agreeing and implementing the redesign.
