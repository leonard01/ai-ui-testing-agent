# Development handover — 30 November 2026

## Start here

Repository: leonard01/ai-ui-testing-agent. Active discovery branch: feat/discovery-authentication. Code checkpoint: 4404809d1a1f5be1b3351628e9a30aa24110c833. This document is a snapshot, not an assertion that later HEAD is unchanged. Read AGENTS.md, docs/authentication-discovery.md, ROADMAP.md, README.md and issue #160 (https://github.com/leonard01/ai-ui-testing-agent/issues/160). Do not merge into main.

## Active work on authentication discovery

Branch start verified against `origin/feat/discovery-authentication` at `1ac2dbfd42dd7659653968b1357d821d38440fb0`. The baseline CI log confirms the readiness test at `tests/review.spec.ts:1677` and the failing smoke tests hit the same strict-locator ambiguity. The Discovery workspace now labels its input “Discovery site URL”. The editor regression checks both accessible names. See the notes below for the pre-fix CI baseline and the remaining milestones.

### Credential API checkpoint

Loopback POST routes `/api/discovery-credentials/status`, `/save`, and `/remove` validate the exact persisted application, environment, and account. The write accepts both credential fields and the expected vault version. Responses contain only status and the opaque vault version, with cache disabled. The actual vault UUID is authoritative for secret changes. The legacy numeric `credentialRevision` stays read-only for old workspace files. Missing keys and unreadable records fail closed. Remove credentials using their current version before deleting an account. Workspace and vault mutations share an in-process scope lock, and removed account and flow IDs are retired durably. Recover an unreadable credential with the original key or restore a trusted backup before attempting normal account deletion.

Targeted credential API, vault and storage tests passed locally (10/10). The HTTP tests require local loopback access. The next checkpoint connects the write-only multi-account editor, then adds exact-revision execution and separate verification.

## Pre-fix UI regression baseline

Latest CI at 4404809: https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46368758859. Typecheck, build, 401/401 unit tests, schema and capability checks passed. Sanity: 61 passed, 12 failed. Targeted regression and full browser/smoke gates did not run after sanity failure. Earlier editor commit 0e6814f also failed CI (run 46368319349). The previous storage commit d478e35 passed CI (run 46367575479).

Known reproducible failure: existing tests/e2e-smoke.spec.ts uses page.getByLabel("Application URL"). The new Discovery screen in demo/review.html adds #flow-site-url with the same label as #base-url (Application URL (required)). Playwright strict mode finds both even when one screen is hidden. The log for job 141680458511 reports this at proposeFixture line 51, affecting many smoke cases. tests/review.spec.ts:1677 also failed in the sanity run; inspect full failure output to confirm its cause rather than assuming all 12 are identical.

Verify the correction with the Discovery editor, affected smoke and review specs, and the sanity suite. The original failing assertions are preserved. No provider calls are needed.

## Implemented discovery slices

- 35b7e99: src/discovery-flow.ts, typed strict draft/account contracts and structural review prerequisites. Account metadata contains scope, identity, friendly name, role and credentialRevision; no actual credentials. Flow kinds authentication/logout; stable step IDs; explicit assertions; same-origin paths; username/password references; incomplete drafts allowed. Review helper is not execution approval.
- d478e35: src/discovery-flow-storage.ts, bounded versioned draft/account metadata per origin/environment, atomic file replacement, single-process write coordination, optimistic conflict checks, duplicate/default-reference validation, revision increments. POST /api/discovery-flows/read and /save. Unit and API tests passed.
- 0e6814f: dedicated Discovery navigation and editor in demo/review.html. Add/edit/remove accounts, choose default account, edit flow/action/locator/reference, reorder/remove steps, save/reopen; fixed default environment ID in UI. New tests/discovery-flow-editor.spec.ts. Existing read-only/guided discovery remains available in Test Instructions; new editor is manual only.
- 4404809: src/discovery-credential-vault.ts, internal AES-256-GCM service with fresh IVs and account/environment/origin/version-bound authenticated data, externally provided DISCOVERY_VAULT_KEY, no plaintext fallback, status/save/resolve/remove, exact credential version for rotation/deletion/resolve, wrong-key/tamper rejection, isolated tests. Unit tests green; not exposed to UI/HTTP or runner yet.

## Next engineering milestones

1. Fix and verify the UI regression first.
2. Integrate credential vault status/set/rotate/remove API and write-only masked credential UI for multiple accounts. Validate account existence from persisted workspace, scope, and version server-side. Coordinate metadata deletion with secret deletion or tombstones; never silently resurrect credentials. Reconcile account credentialRevision metadata with the vault's random version IDs; pin actual vault version to approval/verification. Explicitly handle unavailable/locked/corrupt records and configuration. No decrypted secret response, no secret in metadata, prompt or diagnostics. The current key is a separately supplied 32-byte base64 value, not OS-vault integration.
3. Implement isolated deterministic authentication flow execution: require explicit approval of exact saved flow revision, account and credential version, same-origin restricted navigation and secret handling. Verify independent success assertion, do not infer success from click. Fail safely on invalid/missing credentials and ambiguity. Protect sensitive browser evidence, URL redirects, requests and model context. Test multiple roles, invalid login, logout, multi-page login, origin isolation and rotations with synthetic accounts.
4. Review actual results and explicitly approve memory retention separately from execution. Scope verification to account/role/environment/revision and observed state; edited or rotated credentials invalidate relevant verification. No implicit approval or automatic overwrites. Quarantine invalid evidence and dependents conservatively.
5. Suggest authentication flows from existing read-only/guided inspection, editable before execution; capture authenticated states and discover further application flows. Reuse verified flows as visible expandable prerequisites only when relevant and approved, never against explicit negative instructions or intentionally invalid credentials. Compare memory off/empty/populated; no live provider calls without permission.
6. Run deterministic full regression and prepare manual acceptance instructions. Defer ordinary Test Instructions/post-generation credential override and per-run overrides until discovery is complete (must be deterministic, zero AI calls). SSO/MFA and bounded autonomous exploration deferred.

## Other branch and release blocker

feat/live-regression-harness is the controlled-memory release branch. Its last verified checkpoint in this conversation was 2d489237f02e6bb88a4eb2342032a4cf85099064, full CI https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46359775013: 388 unit, 359 browser, 12 smoke passed. Live mutation run https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46359775196 failed the expected-runtime-outcome gate. In execution-memory redirect case, populated generated an oracle-valid draft that failed safely as expected; off and empty drafts failed fidelity and were not executed. In guided prerequisite mutation case, off was oracle-valid but stopped at the initial click rather than the later expected step; no unexpected pass/navigation reported. Populated and empty failed generation fidelity. Do not claim this was a stale-memory false positive; investigate the early execution failure and generation quality. #159 remains open. Do not start live reruns automatically. Inspect actual branch status if returning to this work.

## Manual inspection

git fetch origin
git switch feat/discovery-authentication
git pull --ff-only
npm ci
npm start

Open the local review URL from terminal output, select Discovery, open an application URL, create multiple account metadata profiles and a reusable flow, choose a default account, add/reorder/edit steps and save/reopen. Currently passwords and execution are NOT exposed. Existing Test Instructions must continue functioning. New functionality requires acceptance before any merge.

## Known limitations

- Draft store and vault assume one local server process; no multi-process transaction/lock.
- Current UI only exposes a default environment per origin; richer environment management is later.
- Key provisioning, rotation/recovery and OS credential manager are not implemented. Loss of key renders ciphertext unreadable.
- No runtime secret-safe execution, approval or memory integration implemented for authentication yet.
- Existing same-run provenance and quarantine are not a complete cross-run dependency graph.
- Latest UI regression is a real open defect, not a successful release checkpoint.
- No current evidence establishes general 95% generation fidelity; small live comparisons are exploratory.
