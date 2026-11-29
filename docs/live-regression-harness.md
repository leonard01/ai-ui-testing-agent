# Live regression harness (#158)

Initial engineering harness, not full manual acceptance. No production changes. Run from repository root with Node 22+, dependencies and Chromium installed.

```powershell
npm run build
node --test tests/unit/live-regression.test.mjs
npm run test:live -- --list
npm run test:live -- --controls
```

Controls require no API key. Each uses a fresh runner context and an isolated local fixture with a state observer. CONTROL-PASS means the expected control verdict and observed state agree, not a live AI pass. Evidence is under ignored `regression-history/live-*`.

After controls pass, configure local `.env` as usual and explicitly opt in:

```powershell
npm run test:live -- --live --cases=F01,F02,F03,F04 --limit=4
```

The limit counts generation operations, not individual model calls; existing application retry policy still applies. Default pacing 60 seconds between operations. Stops on recognized provider auth/quota errors. Each invocation has separate evidence. Local generation captures diagnostic evidence; keep it private and inspect before sharing. External generation is opt-in `--external-generation`; no automatic external execution. Unfrozen cases and manual variants are recorded as incomplete, not successful. Local primary state oracle alone does not establish full fidelity, and remaining cases require dedicated oracles and UI workflows. Exact port differs from original demo for isolation. No release acceptance or live results claimed until run and reviewed.

## GitHub Actions execution

The dedicated `.github/workflows/live-regression.yml` workflow is limited to this repository and `feat/live-regression-harness`. It runs only on an explicitly marked push (see the workflow for supported markers) or an explicit workflow dispatch (GitHub may require the workflow to exist on the default branch for manual dispatch; no default branch change is needed for the push trigger). It first builds and runs unit tests; the baseline profile additionally runs all nine deterministic controls before four local live scenarios. Generation profiles run generation only, with independent fixture and inspection checks for capability profiles, with JSON response policy, low reasoning, 2500 completion budget, memory disabled, and default pacing. No external live execution or raw provider payload publication. Incomplete live acceptance exits nonzero by design. Public repository: published diagnostics are restricted to synthetic fixtures and redacted/bounded summaries, not raw HTTP bodies, traces, snapshots or credential-bearing tests. Do not add real credentials or private scenarios to this workflow.

One-time owner setup: Repository Settings > Environments > New environment, name `live-regression`. Restrict deployment branches to the exact trusted branch `feat/live-regression-harness` (selected branches; no tags). Add an environment secret named `LIVE_REGRESSION_GROQ_API_KEY` containing the Groq key. Do not commit the key or paste it into chat. Review workflow before enabling. For the first baseline and subsequent intentional runs, a commit with the explicit trigger marker on that branch starts execution. The existing repository-wide GROQ_API_KEY is not used by this workflow. Inspect Actions > Live regression baseline for run ID, logs and the collated summary artifact. The connected GitHub integration can retrieve known run/job IDs and logs but does not list push runs by commit, so discovery of new run IDs may require the Actions page or public GitHub API. Review each baseline before making production fixes.

### First remote baseline

Owner confirmed environment configuration. Trigger the initial four-case remote baseline; no application changes. Preserve the resulting CI report separately from local baseline at `493e201`.

The remote discovery path is verified via the GitHub Actions REST API, followed by job log retrieval. The preflight now checks the provider models endpoint without inference before running the baseline.

### F01 recovery verification

CI passed at `8a5a4b0` (run 46228086436). Repeat the four-case remote baseline with the targeted requirementNotes reconciliation change; compare with attempt 4 of run 46226380777. No locator fix included yet.

F01 rerun at `4242695` produced root-level notes but still failed schema validation. The remote reporter now retains bounded validation messages. Repeat the baseline to diagnose the remaining failure; no new application fix in this run.

### Capability generation benchmark — 2026-11-29

Full focused baseline at `8624210`, [CI run 46247610782](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46247610782) passed; [live run 46247610767](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46247610767) completed all 18 cases. Model openai/gpt-oss-20b, JSON, low reasoning, completion budget 2500, memory disabled.

- First-attempt schema acceptance: 17/18. C13 required bounded correction for missing initial navigation.
- Final schema acceptance: 18/18. Combined structural and identity fidelity: 17/18 (C01–C17).
- C06 recovered missing assertion provenance; C17 recovered inappropriate link label.
- C18 remains open: checkbox toggle instead of check, guessed Delete accessible name, explicit expected text changed from "1 task, 1 completed" to "1 tasks, 1 completed". Previous retest omitted completion and deletion entirely. Retain this as a requirement-preservation and later-state grounding benchmark; do not hardcode a task-specific repair.
- Fidelity is a partial generation oracle, not a browser execution result. The earlier 12/18 identity-audited baseline used a less complete verdict; comparison is directional, not a controlled estimate of repeatability.

Next: run the extended generation-only suite (14 keyboard cases and eight widget/workflow cases) with the existing capability-extended profile. No production logic changes or generated test execution. Record failures before choosing further fixes. Then assess external sites and seeded random generation separately.

### Extended and external generation benchmarks

- [Extended capability run 46250718639](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46250718639): 20/22 passed partial fidelity checks; K10 (Space) JSON-generation error and X07 (scoped checkbox) schema-validation failure. Combined with focused run 46247610767, 37/40 cases met their respective static checks. No generated tests executed.
- [External preflight run 46254692024](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46254692024): five original entry points plus three alternate entry points usable. W06 inspection error; W10 controls outside bounded snapshot. The standalone W09 accordion is not evidence of iframe support.
- [First external generation run 46254487548](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46254487548): W01 and W03 passed; W02/W04/W07 failed partial fidelity. [Follow-up 46255326116](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46255326116) exposed credential-placeholder oracle mismatch and missing locator/assertion expectations. Preserve historical verdicts; the credential oracle was subsequently corrected rather than weakening the production credential guard.
- [Retest 46257577776](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46257577776): W07 passed; W02 and W04 failed their final visibility expectation, after passing preceding expectations. Actual runtime locator correctness is not established by these checks.

### Seeded external benchmark v1

Commit `ff543f6`; [CI 46258363657](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46258363657) passed. [Live run 46258363651](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46258363651) triggered with seed 42, 16 cases (two per site), memory disabled, same model settings as above. Results pending at time of this entry. The eight-site corpus, exact seed, commit and oracle revision form a reproducible baseline for future memory evaluation. Do not silently change that corpus or compare a later oracle revision as though it were identical.

The reserve site preflight adds candidates separately; they are not included in v1. An expanded corpus must receive a new version after preflight and independent expectations. Do not run extra live calls just to diagnose an inaccessible website. Defer broad locator repair pending memory work; remaining observed shortcomings in later-state assertion grounding and requirement preservation should become explicit cold/warm comparison cases. Do not interpret model schema acceptance as execution readiness or memory benefit.
