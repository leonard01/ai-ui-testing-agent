# TestLattice v0.3 manual regression

Use this checklist on `feat/discovery-authentication`. Record the commit, browser and viewport. The foundation checkpoint covers A. Run B–E again on the final release candidate. The dedicated checklists linked below give the additional fixture setup for each release gate.

## Setup

1. Open PowerShell in the project folder. Use Node 22, run `npm.cmd ci`, then `npx.cmd playwright install chromium` if Chromium is missing.
2. Run `npm.cmd run start:demo` and leave the terminal open. Open the [review app](http://127.0.0.1:3100/) and the [flow fixture](http://127.0.0.1:3201/flow). Use synthetic data in a disposable checkout for checks that save, replace or delete records.
3. Keep generation on **Prewritten demonstration · no AI** or **Use saved flow**. Use a fresh browser profile to check the default appearance. Record Pass, Fail or Blocked for each section and keep the synthetic test names unique if you repeat it.

## A. Branding, appearance and layout

1. Open the app in a fresh browser profile. Expect **TestLattice** in the tab title and header, with a lattice mark and dark appearance. Open **Help** and check it names TestLattice. Close it with Escape and check focus returns to **Help**.
2. Open **New Test**. Select **GroqCloud · hosted AI (free tier)** under **Generate with** to show the instructions. Enter `Manual appearance draft` in **Test name** and `Keep these unsaved instructions.` in **Your test instructions (working)**. Select **Light** from **Appearance**. Confirm the name and instructions remain and **New Test** is still selected. This step needs no generation or save.
3. Reload the app. Expect **Light** to remain selected. Choose **Dark**, then **System**. In Chromium DevTools, open the Rendering panel and emulate `prefers-color-scheme: light`, then `dark`. Expect **System** to follow both changes. Reload and confirm the **System** selection persists. Turn off the emulation when done.
4. Check **Discovery**, **New Test**, **Existing Tests**, **Run Tests**, **Reports → Test Execution History** and **AI Usage Analytics** at 1440×900, 1280×720 and 390 px wide. In both themes, check readable labels, focused and selected controls, and reachable primary actions. A wide table may scroll within its own panel. Check 200% browser zoom at desktop width as well.
5. With the mouse aside, use Tab, Shift+Tab, Enter and Escape to move between the appearance selector, Help, navigation and one form. Confirm focus is visible, navigation highlights the current screen, and the Help dialog keeps focus inside until closed.

## B. Discovery and saved-flow execution

1. In **Discovery → Elements**, enter `http://127.0.0.1:3201/flow` in **Page URL** and click **Scan page**. Expect the Task textbox and Add task button among the controls in **Found elements**. Select `textbox1` and `button1` and click **Save selected elements**. If they are already saved, reuse their names from **Saved elements**. Use the confirmation checkbox if the page already has saved elements.
2. Click **Scan page** again. Expect the two controls to identify their saved names. Switch between Light and Dark and check that the found and saved lists stay visible with the same names and rows.
3. Open **Discovery → Flows**. Enter the same fixture URL in **Flow page URL**, click **Load saved flows**, then **New Flow**. Name it `Manual v0.3 heading flow`. Add one step. Choose **Visible heading** in its element selector, **Find text** as the interaction, and enter `Flow authoring fixture` as **Expected text**. Expect **Search scope** to show **Visible headings**.
4. Click **Save flow**, then **Verify with test run**. Expect **Passed**, with the selected search scope shown in the result. Add a separate flow named `Manual v0.3 failing heading` with the same step and `Missing release regression heading` as the expected text. Save and verify it. Expect a visible failure and captured heading evidence. Keep the passing flow intact.
5. Open **New Test**. Enter `Manual v0.3 approved flow` in **Test name** and `http://127.0.0.1:3201/flow` as the application URL. Choose **Use saved flow** under **Generate with**, select `Manual v0.3 heading flow`, then click **Generate draft**. Review the navigation and exact heading check. Click **Approve all steps**, then **Save Test**.
6. Open **Existing Tests**. Search for `Manual v0.3 approved flow`, click **View**, and confirm the approved heading remains `Flow authoring fixture`. Open **Run Tests**, select the fixture's website suite and `Manual v0.3 approved flow`, then click **Run selected test**. Expect a passing result and the matching step order.
7. Complete sections A–D of the [target identity checklist](discovery-target-identity.md) to cover old approved tests and two-target recovery. Restart the original demo after the replacement fixture check, then complete the [new flow isolation](discovery-new-flow.md) and [scoped text](discovery-results-area.md) checklists.

## C. Ordinary test lifecycle and reports

1. Follow [A. Create and run an ordinary test](release-memory-isolation.md#a-create-and-run-an-ordinary-test). This creates and executes `Manual memory isolation` using a local prewritten test. Confirm the approved instructions survive reopening the test from **Existing Tests**.
2. Open **Reports → Test Execution History**. Select the website for the demo, open the passing run, and check timing and step outcomes. Use step 5 of the [run report checklist](../design/reporting.md#manual-acceptance) to create a failing test with a deliberately incorrect task count. In its results, check execution order, then choose **Failed** under **Show execution steps**. Select **All steps**, use **Back to history**, and confirm the History filters. Follow the [suite triage checklist](../design/reporting.md#suite-triage-manual-acceptance) for **Failures only** and member drilldown.
3. Follow the [downloadable run report checklist](../design/reporting.md#downloadable-run-report-manual-acceptance) for offline export and optional sharing details. Follow the [Run trends checklist](../design/reporting.md#run-trends-manual-acceptance) for the pass/fail heatmap and the existing chart modes. Repeat the report visibility checks in Light and Dark.

## D. Isolation and compatibility

1. Run the [memory isolation checklist](release-memory-isolation.md) using its normal startup. Check that **Use Site Memory**, **Check known prerequisites** and the Discovery **Credentials** tab are absent from the default workspace in both themes.
2. Reload the browser, recall the elements for `http://127.0.0.1:3201/flow`, and reopen the saved passing flow and approved test from B. Check that both retain their names and exact expected heading. Repeat after restarting the demo.
3. Use the [target identity checklist](discovery-target-identity.md) to confirm that a prior approved test still stops when the live target identity changes, even after the replacement has a new saved record.

## E. Acceptance record

Record the result for each section, with the exact step, test or flow name, expected and actual outcome, theme and viewport for any failure. Include a screenshot from synthetic data when it helps show the issue. Report blocked cases separately from failures. Target identity, assertion preservation, saved data and default-off memory need separate evidence before release approval.
