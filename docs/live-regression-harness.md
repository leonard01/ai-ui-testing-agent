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
