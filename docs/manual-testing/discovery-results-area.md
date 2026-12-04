# Manual test · Discovery results-area text checks

Use this checklist on `feat/discovery-authentication` to verify the **Find text** scope labels, area settings and scoped results. Section D covers the earlier report about suggestions outside the selected area.

## Start the app and save the fixture controls

1. In PowerShell, from the project folder, run `npm.cmd run start:demo`. Leave that terminal open.
2. Open the [text-areas fixture](http://127.0.0.1:3201/text-areas). Expect the **Task results** heading, a **Task** textbox, and the **Add task** and **Notify only** buttons.
3. Open the [review app](http://127.0.0.1:3100/). Choose **Discovery → Elements**. Enter `http://127.0.0.1:3201/text-areas` in **Page URL** and click **Scan page**.
4. Select the textbox and both buttons under **Found elements**, then click **Save selected elements**. On a fresh fixture scan, `textbox1` is **Task**, `button1` is **Add task**, and `button2` is **Notify only**. If they are already saved, use **Recall saved elements** and reuse them. Use their saved names if you previously renamed them.

## A. Check that text inside Tasks passes

1. In **Discovery → Flows**, enter `http://127.0.0.1:3201/text-areas` in **Flow page URL** and click **Load saved flows**.
2. Select **Create new flow** under **Saved flow**. Set **Flow name** to `Manual - Tasks text scope`. If that name is already in use, add a unique suffix and use the new name throughout this checklist.
3. Click **Add step** three times. Use these values in the three rows.

   | Step | Element | Interaction | Value |
   | --- | --- | --- | --- |
   | 1 | `textbox1` | **Enter text** | `Buy milk` |
   | 2 | `button1` | **Click** | Leave empty |
   | 3 | **Visible page text** | **Find text** | Leave blank |

4. Confirm step 3 shows **Search scope** set to **Whole page**, an empty **Expected text** field and instructions for inspecting captured text. Click **Save flow**, then **Verify with test run**. Expect **Latest test run · Observation ready**. Type `Buy milk` in **Search captured text**. Expect **Tasks · List** and **Notifications · Status message** as separate locations for the same text.
5. Click **Use this area** beside **Tasks · List**. In step 3, expect **Search scope** to show **Saved area · Tasks**. Open **Area settings**. Change **Area display name** to `Task list` and check that the locator still reads **List · Label Tasks**. Close **Area settings**.
6. Leave **Expected text** blank, save and verify again. Expect **Observation ready** and **Search scope · Saved area · Task list** in the results. Search for `Buy milk` and choose **Use as expected text**. Expect the field to contain `Buy milk` and the scope to still show **Saved area · Task list**.
7. Click **Save flow**, then **Verify with test run**. Expect **Latest test run · Passed** and three passing steps. Click **Load saved flows** and confirm that step 3 still shows **Saved area · Task list** and `Buy milk`.

## B. Check that notification-only text fails the Tasks check

1. In step 2, change **Element** to `button2` (**Notify only**). Select **Click** again if needed. Keep step 3 set to **Saved area · Task list** with `Buy milk` as the value.
2. Click **Save flow**, then **Verify with test run**. Expect **Latest test run · Failed**. Steps 1 and 2 should pass. Step 3 should show **Search scope · Saved area · Task list** and report **Found 0 exact matches**.
3. Type `Buy milk` in **Search captured text**. The shipped fixture's scoped capture should have zero matching entries. Record any suggestion shown. Section D covers what to do if an outside suggestion appears.

## C. Confirm that an approved saved-flow test uses the same scope

1. Leave the saved flow in its **Notify only** configuration from section B. Click **New Test** and set **Test name** to `Manual - notification outside Tasks`. Add a unique suffix if that name is already in use. Set **Application URL** to `http://127.0.0.1:3201/text-areas`.
2. Under **Generate with**, select **Use saved flow**. Under **Saved flow to reuse**, choose `Manual - Tasks text scope`. If the list is empty, click **Refresh saved flows** and check that **Application URL** includes `/text-areas`.
3. Click **Generate draft**. Review the steps and confirm that the final **Find text** step targets **Task list** and expects `Buy milk`.
4. Click **Approve all steps**, then **Save Test**. Open **Run Tests**. In **Test suite (website URL)** choose `http://127.0.0.1:3201`, then choose `Manual - notification outside Tasks` under **Test**. Check that **Execution URL** is `http://127.0.0.1:3201/text-areas`.
5. Click **Run selected test**. In **Test Results**, expect **Enter text** and **Click** to pass and **Find text** to fail.

## D. Investigate the reported outside-area suggestion

1. If section B showed an outside suggestion, keep that flow open. If it happened on another page, enter that page's URL in **Flow page URL**, click **Load saved flows**, and choose the flow you originally tested. Use a flow you can edit for this check. Run **Verify with test run** with the original area selected and a failing **Find text** expectation.
2. Under **Search captured text**, search for the text you know appeared outside the selected area. If the suggestion is absent, record **Not reproduced** and the page URL. If the suggestion appears, record the **Search scope** and **Expected text** shown before choosing it.
3. Click **Use as expected text**. Record the new **Expected text** and **Search scope** shown. If nothing is pending to save because the suggested text matched the old value, first save an expectation of `Missing task`, verify again, and choose the suggestion from that result.
4. Click **Save flow**. Click **Load saved flows** and select the same flow under **Saved flow**. Record the recalled area and expected text. Click **Verify with test run** again and record whether the check passed or failed.
5. Report the outcomes of sections A–C and whether D reproduced the issue. If it did, include the original area, selected suggestion, recalled area, and final verdict. Screenshots of step 3 and its result are enough to show the issue.

## E. Check scope visibility after the typography update

If the saved flow from section A is already available, start here. Otherwise, start the demo and complete section A first.

1. Set the browser zoom to 100%. In **Discovery → Flows**, enter `http://127.0.0.1:3201/text-areas` in **Flow page URL**, click **Load saved flows**, and select `Manual - Tasks text scope` or the name you used in section A. With **Area settings** closed, check that **Search scope** and **Saved area · Task list** are larger and bolder than the nearby field label and text.
2. Click **Verify with test run**. In **Latest test run**, confirm the Find text result shows **Search scope · Saved area · Task list** in bold at a readable size. When the captured-text panel appears, check that it gives the scope the same emphasis.
3. In step 3, select **Whole page**, then **Visible headings**. Confirm the scope label and each active value are easy to spot next to **Expected text**. Click **Load saved flows** and confirm discarding the unsaved changes. If any scope is hard to read, record where it appears and include a screenshot at normal zoom.
