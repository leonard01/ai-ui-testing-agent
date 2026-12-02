# Execution reporting

**Status** Increment 1 accepted by the maintainer on 2 December 2026. Independent review pending. [Full deterministic CI](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46814044213).

**Objective** Help a tester tell what ran, why it failed, and what evidence to share from the original execution.

## Current foundation

**Reports → Test Execution History** already lists saved executions with website, outcome and search filters. It can reopen a single run or a website suite and drill into a suite member. **Results** has step verdicts, timings, expected and observed values where recorded, and links to available JSON, screenshots and Playwright traces. Use these records and routes for the first increment.

## Increment 1 · Run report and shareable summary

1. **Open results** from History or land there after a run. The report header shows the test, verdict, application, timestamp, duration and step totals. Keep the run ID available for support and correlation.
2. On failure, put the first failing step or setup error immediately below the headline. Show the verdict, the expected condition, the recorded observation when available and the runner's diagnostic. Keep assertion mismatches distinct from execution errors. Surface evidence links alongside the failure when they exist.
3. Keep steps in execution order. Highlight the failed step and show which steps never ran. Keep a passing report focused on the outcome, steps and timings. Keep requirement coverage warnings visible separately from the run verdict.
4. **Copy failure summary** opens a reviewable Markdown preview containing the run ID, timestamp, failing step number and verdict. The reviewer can opt in to available test and assertion descriptions, comparison values and a diagnostic. Copy from the preview with a selectable text fallback.
5. **Back to history** restores the previous filters and page. Reopen the original report so later edits to an approved test cannot change the result being viewed.

### Evidence and compatibility

Build the view and summary deterministically from the current job snapshot and stored run report. Read legacy reports with missing optional fields. Label a missing observation **No observed value recorded** and keep diagnostic text separate. In a saved heading-flow test the report contains the expected heading and a mismatch reason. The temporary page capture, match counts, screenshot and trace are unavailable on that path. Suite members use the same run view from the existing suite drilldown.

The default Markdown uses structured metadata only. The optional comparison text is limited to recorded text, count and visibility assertion mismatches. The server omits strings containing common private-data markers, such as credential labels, URLs and paths. The Markdown uses deterministic diagnostic summaries for ordinary failures and recognised fixed reasons for saved flows. Local artifact links, raw runner errors, action input values and captured DOM stay in their existing destinations. The opt-in preview gives the reviewer a chance to spot site-specific sensitive text before copying. No report files or stored expectations are changed.

## Acceptance

- Open a fresh result and the same run from History after restart. The run ID, verdict, test name, steps and available evidence agree.
- Run the synthetic heading demo with **Show details** and **Notify only**. The first report passes. The second shows a passed click and a failed heading assertion, with the exact expectation and the recorded runner reason.
- Open an ordinary failed test with a recorded expected and observed value and available screenshot or trace. Verify all three are accurately represented. Open a setup error with no failed step and a legacy report with missing fields.
- Check that the copied summary matches its preview, omits unavailable or excluded material and offers a manual-copy fallback. Test that long values and user-supplied text remain readable and render as text.
- Open a suite member, return to the suite and return to the original History page. Confirm report viewing and copying make no model calls and do not modify the test or its run.

### Manual acceptance

1. Restart `npm run start:demo` and open the [review app](http://127.0.0.1:3100/). Use the [heading fixture checklist](discovery.md#visible-heading-manual-acceptance) to prepare two flows with the same exact `Task details` heading check. Set the click to **Show details** in one and **Notify only** in the other.
2. In **New Test → Use saved flow**, generate, approve and save a test from each flow. Run both from **Run Tests**. The failure should show the heading check, the expectation and the recorded mismatch. Expand the passed click and inspect the other steps. Check the application, timestamp and run ID.
3. Open **Copy failure summary**. Confirm the initial preview has the verdict, run ID, timestamp and failed step. Include the report details, review the preview and copy it. Paste into a local text editor and compare it with the preview.
4. Open **Reports → Test Execution History**. Choose the fixture website, select **Failed** and search for the failed test. Reopen it and confirm the same run ID. Use **Back to history** and check the filters. Restart the review app and open that run again to confirm it is still available.
5. For a report with attachments, generate a test using **Generate with → Prewritten demonstration · no AI** for the [task list demo](http://127.0.0.1:3000/). Edit an expected status to a deliberately wrong task count, approve and run. Confirm the failure report shows the expected and observed values and that its recorded screenshot, trace and JSON open successfully.

## Increment 2 · Suite failure triage

**Objective** Let a tester identify which cases need attention after a batch and open or share the relevant results.

**Status** Accepted by the maintainer on 2 December 2026. Independent review pending. [Full deterministic CI](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46822617198).

1. Show all tests in their original execution order by default, with their execution numbers. After completion, **Failures only** shows assertion failures and execution errors at their original numbers and in the same relative order. **All tests** returns to the full list.
2. Show separate counts for **Passed**, **Assertion failed**, and **Execution error**. Count either an execution-error verdict or a runner job error as an execution error, once per test. Use the existing batch snapshot as the source.
3. Open the existing member report directly from its row. Returning from a member keeps the selected filter. If an older member report is unavailable, show that on its row while retaining the recorded outcome.
4. **Copy suite summary** opens a Markdown preview for a completed suite. Include suite run ID, timestamp, outcome totals and member run references for failures where available. Allow the reviewer to opt in to eligible test names. Reuse the single-run sharing safeguards and clipboard fallback. Keep the existing suite JSON available for local inspection.

Validate a mixed batch with a pass before a failure, a reportable execution error, and a runner error without a step report. Check the separate counts, the original execution sequence, drilldown and return, copy preview, and reopening the batch from History after restart. Also check a running batch, an all-pass batch, and an older batch with an unavailable member report.

### Suite triage manual acceptance

1. Start `npm run start:demo`. In **New Test**, use **Generate with → Prewritten demonstration · no AI** to create two approved tests for the [task list demo](http://127.0.0.1:3000/). Give the second a deliberately wrong expected task count.
2. In **Run Tests**, select both tests and click **Run selected suite**. When it completes, confirm one pass and one assertion failure. The original execution order is shown under **All tests**.
3. Choose **Failures only**. Confirm the failed test keeps its original number. Open its report, check the first failure, then use **Back to suite results**. Confirm the filter stays selected. Restore **All tests**.
4. Choose **Copy suite summary**. Review the run reference, totals and failed test number. Try copying with and without the optional test name. In **Reports → Test Execution History**, reopen the batch and check its outcomes and member reports.

## Increment 3 · Download a run report

Let a reviewer open a completed run's recorded report as a standalone HTML file in a regular browser. The maintainer approved the single-run preview and export, including reports reopened from History.

**Status** Implemented and validated. Independent review and maintainer acceptance pending. [Full deterministic CI](https://github.com/leonard01/ai-ui-testing-agent/actions/runs/46828299175).

- **Download report** opens a preview in Results. The default includes verdict, run reference, timestamp, timings and numbered step outcomes in execution order.
- Two options start unchecked. **Include test and step names** adds eligible labels. **Include failure details** adds the first failure's eligible comparison and diagnostic text. Use the existing share safeguards and label unavailable observations only when the selected details need that context.
- **Download HTML** saves the exact HTML in the sandboxed preview. The file uses recorded data, embedded styles and static markup. The server escapes text and applies the existing comparison and diagnostic filters. Optional step names come from actions whose descriptions are eligible for sharing. Value-entry labels, raw runner diagnostics, artifact links and application URLs stay local.

### Downloadable run report manual acceptance

1. Start `npm run start:demo` and open the [review app](http://127.0.0.1:3100/). Use **Prewritten demonstration · no AI** to create a passing test and a test with an intentionally wrong expected task count.
2. Run the passing test. In **Results → Download report**, check the verdict, run ID, timings and ordered steps. Click **Download HTML** with the default options.
3. Run the failing test. Reopen it from **Reports → Test Execution History** and click **Download report**. Toggle names and failure details independently. Review each change and download the desired version.
4. Stop the review app. Open both files in a browser. Compare the run IDs, verdicts and step order with the previews. Check that only the selected optional details appear.

## Historical reporting proposal

**Objective** See when failures started, where they occurred and which reports explain them.

### First increment · Run trends

- Open **Run trends** in **Reports → Test Execution History**. Choose a website and date range. A stacked bar shows the number of **Passed**, **Assertion failed** and **Execution error** test executions per day. State the chart's time zone and the available history range.
- Select a day to see its contributing runs and open their existing reports. Keep the website, date range and selected day on return. The same filtered records drive the bars and the drilldown.
- Build the counts from retained completed run records. Count each execution by run ID, including suite members. A suite's aggregate result adds no extra count. Include runner errors even when they have no step report. Leave running or interrupted jobs out of the outcome totals. An empty day means the selected scope has no retained runs on that day.
- Use the existing History store. It currently restores up to 1,000 individual run records and 1,000 suite records. Older files can still be on disk, and previously replaced or deleted records may be absent. The chart's label describes the available records. [History retention](../persistent-history.md#local-storage-and-restart).

**Acceptance example.** Run one passing test alone, then a suite on the same website with one pass, one assertion failure and one execution error. The day shows two passed runs, one assertion failure and one execution error. All four open through drilldown. Record a run for a second website and confirm the first website's filter excludes it. Also check an empty day, a run near midnight in the displayed time zone and the same counts after restart.

### Later choices

Add per-test history when the records identify the same test reliably across runs. Show duration trends and compare revisions or environments when those identifiers are available. Flakiness, longer retention and historical export can each be scoped after inspecting real data.
