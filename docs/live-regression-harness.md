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

Commit `ff543f6`; [CI 46258363657](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46258363657) passed. [Live run 46258363651](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46258363651) triggered with seed 42, 16 cases (two per site), memory disabled, same model settings as above. Completed: 6/16 passed static fidelity, 8/16 produced schema-valid drafts failing fidelity, and 2/16 failed generation. First-attempt schema acceptance 12/16; final schema acceptance 14/16. The eight-site corpus, exact seed, commit and oracle revision form a reproducible baseline for future memory evaluation. Do not silently change that corpus or compare a later oracle revision as though it were identical.

The reserve site preflight adds candidates separately; they are not included in v1. An expanded corpus must receive a new version after preflight and independent expectations. Do not run extra live calls just to diagnose an inaccessible website. Defer broad locator repair pending memory work; remaining observed shortcomings in later-state assertion grounding and requirement preservation should become explicit cold/warm comparison cases. Do not interpret model schema acceptance as execution readiness or memory benefit.

#### Seed 42 v1 evidence and follow-up

| Site | Case IDs | Fidelity |
|---|---|---:|
| TodoMVC | WR-007, WR-016 | 1/2 |
| SauceDemo | WR-005, WR-012 | 1/2 |
| The Internet | WR-008, WR-010 | 2/2 |
| Selenium Web Form | WR-006, WR-011 | 0/2 |
| Automation Exercise | WR-001, WR-014 | 0/2 |
| Practice Test Automation | WR-004, WR-013 | 2/2 |
| DemoQA | WR-003, WR-015 | 0/2 |
| jQuery UI | WR-002, WR-009 | 0/2 |

Outstanding evidence: WR-005 and WR-009 exhausted schema validation attempts (invalid target discriminator and unsupported role respectively); WR-001/014 failed search control identity; WR-006/011 omitted explicit result subject in visibility assertion; WR-003/015 used anonymous status text assertions in place of visible output text; WR-002 failed accordion identity and assertion expectations. WR-016 placed its first task visibility assertion before the second task was added, rather than asserting both at the end. Keep the v1 strict ordered verdict, but distinguish this order discrepancy from missing actions. A future oracle revision may evaluate independent assertion commutation separately; do not retroactively upgrade v1 results. These are generation-only observations, not runtime failure counts.

The 37/40 controlled capability result and 6/16 external randomized result are descriptive only; their case complexity, coverage, and oracles differ. The controlled suite is not a matched experimental control. For memory evaluation, preserve a memory-off reference and compare matched cases with the same corpus version, seed, model, prompt configuration and oracle. Record memory-off, enabled-but-empty, and verified-memory-populated states separately. Only independently observed or human-approved site facts may seed the populated condition, not inferred model output or the oracle answers. Record exact memory provenance and isolation; prevent cross-site leakage and prevent memory from overriding explicit instructions. Evaluate fidelity, schema acceptance, retries, token usage and failure categories; report coverage limits and repeat runs when quota permits. Generation-only comparisons must not execute generated tests or imply a verified browser outcome.

Reserve preflight run 46259533388 was cancelled by an unrelated documentation push. Move concurrency to the eligible inspection job so skipped runs do not cancel active inspection work; retry the no-model preflight. No new inference needed for this retry.

#### Memory comparison plumbing

The harness now defaults to `--memory-condition=off`. Explicit `--memory-condition=empty` is available for generation-only runs: it uses a fresh isolated workspace, verifies that the selected origin has no stored memory before generation, and rejects unexpected memory suggestions. Summary metadata records the condition and per-case suggestion counts; no memory content is published. The `external-random` workflow dispatch accepts either condition. The v1 corpus and its oracle are unchanged.

Populated memory is deliberately not yet accepted by this harness. The current production memory stores only evidence that a previous successful shopping test included authentication. The frozen external corpus does not exercise that signal meaningfully. Extend the memory contract and establish independent evidence before comparing populated memory. Do not manufacture successful-run records. The reserve-site preflight (46261849835) found no usable reserve entry points and Automation Exercise temporarily lost its initial control coverage. Retain the historical eight-site corpus and report inspection failures separately.

### Reserve preflight and memory readiness

[Reserve inspection run 46261849835](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46261849835) completed independently of the generation benchmark. None of R01 (OrangeHRM), R02 (LambdaTest), or R03 (Test Pages) met all initial-control checks. R01 returned HTTP 200 with zero inspected controls; R02/R03 reached the 60-control snapshot bound with missing expected controls. This does not prove the sites are unusable. W05-products also returned zero controls on this run despite passing earlier preflight: seven distinct original sites/alternate entry points passed this particular run, compared with eight previously. Keep reserve candidates and historical coverage separate, and keep corpus v1 unchanged.

Current application memory (`src/application-memory.ts`, schema version 1) persists one abstract successful-authentication-before-shopping observation per origin. It does not retain independently verified locators, page-state transitions, assertion targets, or confirmed failure repairs. Furthermore, its shopping suggestion is suppressed when the instruction already mentions login. The existing eight-site corpus does not constitute a valid populated-memory experiment for this limited implementation.

Concurrent branch work added `--memory-condition=off|empty` to the generation harness (commits 93c5be1 and 8de23f3). Default remains off; empty explicitly enables memory in a new isolated workspace and records suggestion counts. Populated mode must remain rejected until suitable verified evidence and ingestion exist. Empty and off supply no historical prerequisite hints under current behavior; use deterministic prompt/route verification to establish this before spending live quota. A single empty-vs-off live comparison would mostly measure model stochasticity, not the effect of learned site knowledge.

Next memory capability priorities: independently observed page-state identity and target evidence; human-approved locator correction with actual verification and origin/state scope; transition evidence for controls/assertions appearing after actions; explicit conflict/negative instruction safeguards; stale-evidence fallback and privacy filtering. Memory entries must not store credential values, arbitrary user-entered values, raw page dumps, or the benchmark oracle. Preserve existing v1 memory files and define migration/versioning before changing storage. Validate learning and retrieval using synthetic fixtures and offline providers first, then run matched live off/empty/populated conditions with identical corpus and documented evidence. No generated external tests may be executed by this generation-only harness.


## Discovery memory comparison — controlled benchmark v1 (29 November 2026)

The earlier external corpus is unchanged. The new, separate controlled discovery-memory benchmark is implemented in `scripts/discovery-memory-benchmark.mjs`. Offline integration passed in [CI 46274840772](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46274840772) at `cba7e86`: all 18 requests exercised real seeded observations and an injected model. This establishes the harness and condition isolation, not a live accuracy improvement.

- Six frozen scenarios across three synthetic application workflows, three matched conditions (18 generation operations, excluding model retries).
- Off: a copy of the populated memory with Site Memory disabled. Empty: a separate workspace with memory enabled and no stored knowledge. Populated: memory enabled with nine actually captured states and six tester-attested relationships from three scripted demonstrations.
- The fixture and scripted discovery demonstrations are independent of the case/oracle module. No generated test is executed, no successful-run evidence is manufactured, and no external website or real workspace is used.
- Rotate condition order across cases. Compare identical entry URLs, descriptions, model settings and strict ordered action/identity oracle. The oracle rejects extra actions; role-free intent can qualify, so the result does not prove runtime locator validity.
- Record schema acceptance, first-attempt acceptance, static fidelity, prompt/output/total tokens where reported, model calls, elapsed generation duration, and hint counts. Only complete matched triplets contribute to the paired comparison. Missing provider usage is unknown, not zero. Incomplete provider/harness runs are distinguished from observed fidelity/schema failures.
- A single six-case comparison is exploratory; no general accuracy or statistical significance claim is warranted. Repeat on a larger frozen suite and independently acquired external-site evidence when quotas allow.

### Run locally

```powershell
git switch feat/live-regression-harness
git pull
npm ci
npm run build
npx playwright install chromium
# Offline integration, no live inference:
npx playwright test tests/application-discovery.spec.ts --grep "discovery memory benchmark seeds"
# Live, with the local GROQ_API_KEY configured:
node scripts/discovery-memory-benchmark.mjs --live
```

The live command defaults to JSON response policy, low reasoning, gpt-oss-20b, 2500 completion tokens and 60 seconds between generation operations; existing environment settings take precedence locally. Set them explicitly to reproduce CI. Optional `--interval-ms=...` changes pacing; retain default pacing for quota-limited runs. Results are in `regression-history/live-discovery-*/summary.json`. Other files in that run directory may include local provider usage and diagnostic evidence; do not publish raw payloads.

### Run in GitHub Actions

Use the `discovery-memory` dispatch profile on the trusted feature branch, or an explicit push marker `[run-discovery-memory]` when dispatch is unavailable. It always runs all three conditions; leave the legacy memory_condition input at its default off. It uses the existing restricted live-regression environment secret and provider preflight. Only the collated synthetic summary is uploaded; the ordinary deterministic CI never triggers live inference.


### First live comparison and quality gates

[Live run 46275549650](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46275549650) stopped on a provider error after 13 of 18 planned generation operations. The four complete matched scenarios yielded 3/4 off, 2/4 empty and 2/4 populated fidelity passes; final schema acceptance was 4/4, 3/4 and 3/4 respectively. Measured total tokens were 9294, 9380 and 12702 respectively. This is incomplete, exploratory evidence: memory did not improve aggregate fidelity on these four scenarios and the observed token overhead includes model retries. DM03 failed control-role fidelity in all three conditions despite populated memory identifying the later-state link. DM02 failed schema validation with populated memory; DM01 failed schema validation with empty memory. DM05 stopped on an upstream error; its precise upstream status/category was not retained in the original report. Do not infer the exact provider cause or count unattempted cases as generation failures.

Subsequent work retains bounded provider and schema diagnostics, and conservatively replaces an unsupported/incorrect role with role-free runtime intent for an exact requested click on an observed later-state link, only when the draft and request prefixes match the confirmed discovery path. The correction does not introduce an action or guarantee runtime correctness. The independent oracle and the original six test descriptions remain unchanged. A targeted regression passed at `5bc9e51` ([CI 46277111772](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46277111772)).

The proposed release criteria are documented in [the roadmap](../ROADMAP.md#v04--application-discovery-and-intelligence). The benchmark reports first-model-pass fidelity (one model call, correct final draft after any deterministic correction), clean first-pass fidelity (no recorded JSON/semantic repairs), final fidelity after automated recovery, and schema acceptance as separate counts. The six-case discovery benchmark is a development experiment, not the release acceptance suite. The representative frozen release benchmark requires at least 100 distinct scenarios, held-out cases and repeated trials, with complete planned assessments. The proposed targets are 95% first-model-pass fidelity, 98% final fidelity and 99% final schema acceptance, with 100% deterministic regression and critical safety checks. Report availability/provider interruptions separately and never count unassessed cases as successes.


### Matched rerun after discovery-based role recovery

[CI 46277629392](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46277629392) passed at `ef8c9b2`: 365 unit tests, 63 sanity browser executions and 54 targeted browser executions (overlapping suites, not unique test counts). The injected-provider integration now deliberately reproduces DM03's incorrect later-state link role in every condition and demonstrates recovery only in the populated condition. This verifies the correction path, not a live improvement estimate.

Repeat the original six scenarios, all three conditions, identical model/response/reasoning/completion settings, and unchanged oracle. Record clean first-pass, first-model-pass and final fidelity separately; inspect actual provider categories and bounded schema diagnostics on interruption. The second live run is explicitly opted in by this commit. Do not change the scoring oracle or pool incomplete unmatched rows to claim an improvement. No further model calls are required merely to establish deterministic correction behavior.


### Second live comparison — provider-limited

[Live run 46277986877](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46277986877) at `39bec74` stopped on an explicit upstream HTTP 429 (`rate-limit`) during its second generation operation. DM01/off passed on one model call after a recorded JSON repair (2070 tokens); no matched triplets completed. Do not interpret this as evidence that memory worsened or improved. The precise diagnostic now distinguishes this provider failure from a schema or fidelity failure. Deterministic CI passed at the same commit. Do not immediately repeat the live run against the same exhausted provider quota.

To conserve quota without altering the test descriptions or oracle, run a complete matched triplet, or a small group of triplets, explicitly:

```powershell
node scripts/discovery-memory-benchmark.mjs --live --cases=DM03
node scripts/discovery-memory-benchmark.mjs --live --cases=DM05,DM06
```

Use the optional `discovery_cases` input with the `discovery-memory` workflow profile when dispatch is available. Blank retains all six cases. The original condition rotation is preserved for every selected case, even when run independently. Each report records selected IDs and whether the full corpus was selected. Completion is relative to the selected batch, not the full suite. Never combine individual off/empty/populated rows across interrupted runs to manufacture a matched triplet. Report complete triplets with their commit, settings, seed provenance and selection; a subset cannot establish the full acceptance gate. These changes do not trigger further live inference.
