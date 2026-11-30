# Development handover · 30 November 2026

## Start here

Repository `leonard01/ai-ui-testing-agent`, branch `feat/discovery-authentication`, tracking issue [#160](https://github.com/leonard01/ai-ui-testing-agent/issues/160). Confirm current HEAD and CI before making changes. Read [AGENTS.md](AGENTS.md), the [authentication design and acceptance checklist](docs/authentication-discovery.md), [README](README.md), and [roadmap](ROADMAP.md). Use deterministic fixtures and injected providers. The maintainer has reserved live Groq calls, main merges, and releases for separate approval.

## Checkpoints and implementation

| Checkpoint | Functionality and design |
| --- | --- |
| `35b7e99`, `d478e35`, `0e6814f` | Strict draft/account contracts, versioned origin/environment workspace, independent Discovery editor, multiple account metadata profiles, default account and reusable flows. |
| `4404809`, `08181db` | AES-256-GCM vault and loopback status/save/remove API. Current persisted account required. Compare-and-swap uses the actual random vault version. Secret removal precedes account deletion. Server-controlled account and flow tombstones prevent resurrection. Shared scope lock coordinates workspace and credential operations. |
| `f7a29d7` | Renamed the Discovery input to **Discovery site URL**. GitHub's prior sanity failures came from a strict-locator collision with the Test Instructions **Application URL** input, including the readiness assertion. Preserved the old smoke assertions and added a unique-name check. |
| Authentication implementation | The masked write-only editor scopes credentials to the selected saved account. Run preparation pins flow revision and content, account profile revision, and actual vault version. The preview lists exact approved actions and optional observation paths. A single-use ticket expires in ten minutes. Execution uses a dedicated browser and an origin-bound transport that checks redirect hops. A clean anonymous visit independently checks authentication. Logout requires one current retained authentication prerequisite and verifies subsequent loss of access. |
| Retention and generation | Results are transient until separate human approval. The store retains only bounded structural evidence, provenance, freshness, and quarantine. Vault rotation and draft/profile edits invalidate prior evidence. Negative instructions suppress prior sign-in offers. A current unique account and matching entry path are required. Generation can show the prerequisite and pass a generic advisory hint to the provider, with provenance. The verified flow remains separate from the generated test. |
| Suggestions and authenticated states | Suggestions use anonymous read-only inventory and allowlisted labels. Add an independent outcome manually. After independent sign-in, the runner can observe up to four approved protected paths in the same session, comparing with clean guest access. Retained observations have structural fingerprints and visible control counts. |

## Validation and current work

- Branch start was verified against remote `1ac2dbf`. GitHub deterministic CI for `f7a29d7` and `08181db` completed successfully. The earlier sanity run at `4404809` had 61 passing and 12 failing tests, including duplicate accessible-name errors. This is the pre-fix baseline.
- The targeted API, encrypted-vault, and workspace suite passed 10/10 locally. The first local editor run passed both Discovery editor tests and the Test Instructions readiness test. One smoke test timed out during draft generation in the local Windows environment after the label issue was fixed. Rerun with GitHub's Node 22 full gate as the acceptance check.
- Initial authentication browser testing reproduced two implementation defects. The Chromium DNS rule also affected the loopback proxy address, and the inventory's cross-kind name deduplication suppressed the sign-in button when the heading had the same text. The implementation exempts the proxy address and matches allowlisted fingerprints within the expected control kind. Rerun the focused browser suite after changes.
- Use `npm run typecheck`, `npm run build`, `npm run test:unit`, `npx playwright test tests/discovery-auth.spec.ts tests/discovery-flow-editor.spec.ts`, `npm run test:sanity`, `npm run test:smoke`, and `npm test`. Browser and HTTP regression tests need loopback access. The isolated runner is separate from the Playwright test page and supports the normal `PLAYWRIGHT_BROWSERS_PATH` configuration.

## Manual acceptance and boundaries

Follow the [manual checklist](docs/authentication-discovery.md#manual-acceptance-checklist) using the bundled synthetic fixture. The fixture covers two roles, multi-page sign-in, logout, invalid credentials, a public false-success outcome, and generation with Site Memory enabled or disabled. Use **Prewritten demonstration · no AI**. Running a verification and retaining it are separate user decisions.

The local server assumes a single process and a separately provisioned vault key. Preserve the key for an existing vault. External assets, WebSockets, service workers, popups, SSO and MFA are unsupported in the isolated verification context. Use HTTPS except for local loopback fixtures. Site Memory treats retained state fingerprints as historical observations. Account overrides in Test Instructions, the test editor, and ordinary execution remain deferred, alongside network/API testing and autonomous exploration.

## Separate release blocker

[#159](https://github.com/leonard01/ai-ui-testing-agent/issues/159) remains open on `feat/live-regression-harness`. Its last documented full CI at `2d489237` passed 388 unit, 359 browser, and 12 smoke tests ([deterministic CI](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46359775013)). The separate live mutation run failed the expected-runtime-outcome gate ([mutation results](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46359775196)). In the execution-memory redirect case, populated memory produced an oracle-valid draft that failed safely. Off and empty failed fidelity before execution. In the guided case, the oracle-valid off draft stopped at the first click instead of the later expected step. Populated and empty failed fidelity. No unexpected pass or navigation was reported. Investigate this independently, without an automatic live rerun or a claim of general generation-fidelity targets being met.
