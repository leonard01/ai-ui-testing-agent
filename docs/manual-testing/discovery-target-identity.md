# Manual test · Saved Discovery target identity

## A. Save and run against the original control

1. In PowerShell from the project directory, run `npm.cmd run start:demo`. Open the [review app](http://127.0.0.1:3100/) and the [target identity fixture](http://127.0.0.1:3201/target-identity). Expect one **Save draft** button.
2. Open **Discovery → Elements** in the review app. Enter `http://127.0.0.1:3201/target-identity` in **Page URL**, then click **Scan page**. Name the button `Review Save draft` and use **Save selected elements**. If the current target is already saved, use the name shown after **Saved as** in the following steps. If an older record overlaps the current control, use **Review as new target**, give it a distinct name and confirm the review before saving.
3. Open **Discovery → Flows**. Enter the same URL in **Flow page URL** and click **Load saved flows**. Click **New Flow** and name it `Identity fixture flow`. Add two steps.

   | Step | Element | Interaction | Value |
   | --- | --- | --- | --- |
   | 1 | `Review Save draft` | **Click** | Leave empty |
   | 2 | **Visible page text** | **Find text** | `Action performed: Save draft` |

4. Click **Save flow**, then **Verify with test run**. Expect both steps to pass. The exact expected text appears only after the fixture records the button action.
5. Open **New Test**, enter `Original target identity` as the test name and the fixture URL as the application URL. Choose **Use saved flow** and select `Identity fixture flow`. Click **Generate draft**, review the two flow steps, click **Approve all steps**, and click **Save Test**.
6. In **Run Tests**, select the website suite for `http://127.0.0.1:3201` and the new test, then click **Run selected test**. Expect a passing report. If the flow or test name already exists, use a unique suffix and keep track of both names.

## B. Confirm the replacement is blocked

1. Stop the demo with Ctrl+C. Run `npm.cmd run start:demo -- --identity-replacement`. Open the same [fixture URL](http://127.0.0.1:3201/target-identity) and confirm the button now says **Archive draft**.
2. Reload the review app. Open **Discovery → Flows**, load the fixture URL and choose `Identity fixture flow`. Click **Verify with test run**. Expect **Click** to fail with a target identity message and **Find text** to be marked as skipped or not executed.
3. Open **Run Tests** and run `Original target identity` again. Expect the same identity failure and skipped text check. The [automated case](../../tests/discovery-target-identity.spec.ts) also checks the fixture's independent action log for zero clicks.
4. Go to **Discovery → Elements**, enter the fixture URL and click **Scan page**. Expect **Target changed** beside the old target's name in both **Found elements** and **Saved elements**. If you already reviewed the replacement, the scan also shows its current saved name and tells you which target to select in Flows.

## C. Review a new target and approve a fresh test

1. In **Found elements**, find the row showing **Target changed** for `Review Save draft`. If the row already shows **Saved as Review Archive draft**, go to step 3. Otherwise click **Review as new target**.
2. Compare the control against the fixture page. Enter `Review Archive draft` under **Name for new target**, check **I reviewed this control on the page**, and click **Save new target**. The **Saved elements** list should show both names. Click **Scan page** again. Expect the old target to show **Target changed** and the current target to show **Saved as Review Archive draft**.
3. Open **Discovery → Flows**, load the fixture URL, and select `Identity fixture flow`. In step 1, select `Review Archive draft` and **Click**. In step 2, explicitly change the expected text to `Action performed: Archive draft`. Save and verify. Both steps should pass.
4. In **New Test**, repeat the saved-flow draft and approval process with the name `Reviewed replacement identity`. Run the new test. Both flow steps should pass. Run `Original target identity` again and confirm it still stops at the target identity check.

An older flow may show a message that the saved target has no verified identity. Use the review process in section C to select the current control and approve a fresh test. The prior signed test remains available for viewing.

You can leave the old element in the saved list. If you try to delete it while a flow still uses it, the app names the affected flows. Reselect the intended target and save each affected flow before deleting its old element.

## D. Review two changed targets from one scan

1. Start the original demo with `npm.cmd run start:demo`. Open the [two-target fixture](http://127.0.0.1:3201/target-identity-multiple). Confirm it shows **Save draft** and **Open draft**.
2. Open the [review app](http://127.0.0.1:3100/), go to **Discovery → Elements**, and scan `http://127.0.0.1:3201/target-identity-multiple`. On the first scan, name the two controls `Original Save draft` and `Original Open draft`, select both, and click **Save selected elements**. Confirm both names appear under **Saved elements**.
3. Stop the demo with Ctrl+C and run `npm.cmd run start:demo -- --identity-replacement`. Reload the fixture and confirm it shows **Archive draft** and **Preview draft**. Reload the review app after the restart and scan the same URL once. Expect **Target changed** and **Review as new target** for both rows.
4. On the row for `Original Save draft`, click **Review as new target**. Enter `Replacement Archive draft`, check **I reviewed this control on the page**, and click **Save new target**. Expect **Saved as Replacement Archive draft** on that row.
5. On the row for `Original Open draft`, click **Review as new target** using the current scan. Enter `Replacement Preview draft`. Confirm **Save new target** is disabled until you check **I reviewed this control on the page**, then click it. Expect **Saved as Replacement Preview draft** and all four names under **Saved elements**. Steps 4 and 5 should work without another page reload or scan.

If a result differs, record the section, step, active fixture variant and message shown in Results. The identity check compares available DOM evidence, so controls whose markup and labels remain indistinguishable can still require application changes to provide a distinct identifier.
