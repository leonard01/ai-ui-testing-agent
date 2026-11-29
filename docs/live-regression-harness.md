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

The dedicated `.github/workflows/live-regression.yml` workflow is limited to this repository and `feat/live-regression-harness`. It runs only on a push whose head commit contains `[run-live-baseline]` or an explicit workflow dispatch (GitHub may require the workflow to exist on the default branch for manual dispatch; no default branch change is needed for the push trigger). It first builds, runs harness unit tests and all nine deterministic controls; only then runs four local live scenarios with JSON response policy, low reasoning, 2500 completion budget, memory disabled, and default pacing. No external live execution or raw provider payload publication. Incomplete live acceptance exits nonzero by design. Public repository: published diagnostics are restricted to synthetic fixtures and redacted/bounded summaries, not raw HTTP bodies, traces, snapshots or credential-bearing tests. Do not add real credentials or private scenarios to this workflow.

One-time owner setup: Repository Settings > Environments > New environment, name `live-regression`. Restrict deployment branches to the exact trusted branch `feat/live-regression-harness` (selected branches; no tags). Add an environment secret named `LIVE_REGRESSION_GROQ_API_KEY` containing the Groq key. Do not commit the key or paste it into chat. Review workflow before enabling. For the first baseline and subsequent intentional runs, a commit with the explicit trigger marker on that branch starts execution. The existing repository-wide GROQ_API_KEY is not used by this workflow. No live trigger has been issued yet. Inspect Actions > Live regression baseline for run ID, logs and the collated summary artifact. The connected GitHub integration can retrieve known run/job IDs and logs but does not list push runs by commit, so discovery of new run IDs may require the Actions page or public GitHub API. No production fixes before baseline review.

### First remote baseline

Owner confirmed environment configuration. Trigger the initial four-case remote baseline; no application changes. Preserve the resulting CI report separately from local baseline at `493e201`.

The remote discovery path is verified via the GitHub Actions REST API, followed by job log retrieval. The preflight now checks the provider models endpoint without inference before running the baseline.

### F01 recovery verification

CI passed at `8a5a4b0` (run 46228086436). Repeat the four-case remote baseline with the targeted requirementNotes reconciliation change; compare with attempt 4 of run 46226380777. No locator fix included yet.

F01 rerun at `4242695` produced root-level notes but still failed schema validation. The remote reporter now retains bounded validation messages. Repeat the baseline to diagnose the remaining failure; no new application fix in this run.
