# Manual test · Site memory isolation for the Discovery and Reporting release

## Start the normal workspace

1. In PowerShell, from the project folder, run `npm.cmd run start:demo`. Leave the terminal open.
2. Open the [review app](http://127.0.0.1:3100/). Use the normal workspace. Existing approved tests, flows, and knowledge files can stay in place.

## A. Create and run an ordinary test

1. Open **New Test**. Set **Application URL** to `http://127.0.0.1:3000`. Set **Test name** to `Manual memory isolation`, adding a unique suffix if needed.
2. Under **Generate with**, select **Prewritten demonstration · no AI**. Check that **Use Site Memory** and **Check known prerequisites** are absent. Enter `Add a task called Buy milk and verify that Buy milk is visible.` in **Test instructions**, then click **Generate draft**.
3. Review the prewritten draft. Click **Approve all steps**, then **Save Test**. Open **Run Tests**, select the `http://127.0.0.1:3000` website suite and your test, and click **Run selected test**.
4. Expect a completed **Test Results** report with its verdict and steps. Verify that the report has no **Application memory**, **Retain** or **Quarantine** controls. Open **Reports → Test Execution History** and reopen the same run. Confirm its steps and available evidence are still displayed.

## B. Exercise the deterministic Discovery route

1. Under **Discovery → Elements**, enter `http://127.0.0.1:3201/text-areas` and click **Scan page**. Expect the Task textbox, **Add task** and **Notify only**. Save one new control if available, or use **View saved elements** to see the existing records.
2. Open **Discovery → Flows**, set **Flow page URL** to `http://127.0.0.1:3201/text-areas`, and click **Load saved flows**. Reopen a saved flow for that page and click **Verify with test run**. If the page has no saved flow, follow [section A of the results-area checklist](discovery-results-area.md#a-check-that-text-inside-tasks-passes) to create one.
3. Open **New Test**, give the test a unique name, and enter the same `/text-areas` URL. Select **Use saved flow**, choose the verified flow, and click **Generate draft**. Review, approve, and save the draft. In **Run Tests**, select it and run it. Confirm the result matches the flow's verification.

## C. Check direct requests and restart

1. Open a second PowerShell terminal. Run the following against the local review app. Expect three lines showing HTTP `503`.

   ```powershell
   foreach ($path in 'learning/approve', 'learning/quarantine', 'guided-discovery/start') {
     try {
       (Invoke-WebRequest -UseBasicParsing -Uri "http://127.0.0.1:3100/api/$path" -Method Post -ContentType 'application/json' -Body '{"experimentalMemory":true,"useApplicationMemory":true,"baseURL":"http://127.0.0.1:3000"}').StatusCode
     } catch {
       if (-not $_.Exception.Response) { throw }
       [int]$_.Exception.Response.StatusCode
     }
   }
   ```

2. Stop the demo in the first terminal with Ctrl+C and restart it with `npm.cmd run start:demo`. Reload the review page. Repeat step 1 and expect the same three responses.
3. Confirm the test saved in section A still appears under **Existing Tests** and the Discovery controls from section B still appear after **Recall saved elements**. This checks ordinary workspace persistence across the restart.

If a check differs, record the section, step, UI message or HTTP status. Use synthetic fixture values only. The automated isolation case independently compares provider requests and saved memory files from empty and populated workspaces.
