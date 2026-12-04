# Manual test · Discovery results-area text checks

Use this checklist on `feat/discovery-authentication` to check that **Find text** respects the selected area and to investigate the reported behaviour when applying a suggestion. The suggestion issue is open.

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

4. Click **Save flow**, then **Verify with test run**. Expect **Latest test run · Observation ready**. Type `Buy milk` in **Search captured text**. Expect **Tasks · List** and **Notifications · Status message** as separate locations for the same text.
5. Click **Use this area** beside **Tasks · List**. In step 3, check that **Tasks** is selected in **Element** and enter `Buy milk` in the **Value** field.
6. Click **Save flow**, then **Verify with test run**. Expect **Latest test run · Passed** and three passing steps.

## B. Check that notification-only text fails the Tasks check

1. In step 2, change **Element** to `button2` (**Notify only**). Select **Click** again if needed. Keep step 3 scoped to **Tasks** with `Buy milk` as the value.
2. Click **Save flow**, then **Verify with test run**. Expect **Latest test run · Failed**. Steps 1 and 2 should pass. Step 3 should fail and report **Found 0 exact matches**.
3. Type `Buy milk` in **Search captured text**. The shipped fixture's scoped capture should have zero matching entries. Record any suggestion shown. Section D covers what to do if an outside suggestion appears.

## C. Confirm that an approved saved-flow test uses the same scope

1. Leave the saved flow in its **Notify only** configuration from section B. Click **New Test** and set **Test name** to `Manual - notification outside Tasks`. Add a unique suffix if that name is already in use. Set **Application URL** to `http://127.0.0.1:3201/text-areas`.
2. Under **Generate with**, select **Use saved flow**. Under **Saved flow to reuse**, choose `Manual - Tasks text scope`. If the list is empty, click **Refresh saved flows** and check that **Application URL** includes `/text-areas`.
3. Click **Generate draft**. Review the steps and confirm that the final **Find text** step targets **Tasks** and expects `Buy milk`.
4. Click **Approve all steps**, then **Save Test**. Open **Run Tests**. In **Test suite (website URL)** choose `http://127.0.0.1:3201`, then choose `Manual - notification outside Tasks` under **Test**. Check that **Execution URL** is `http://127.0.0.1:3201/text-areas`.
5. Click **Run selected test**. In **Test Results**, expect **Enter text** and **Click** to pass and **Find text** to fail.

## D. Investigate the reported outside-area suggestion

1. If section B showed an outside suggestion, keep that flow open. If it happened on another page, enter that page's URL in **Flow page URL**, click **Load saved flows**, and choose the flow you originally tested. Use a flow you can edit for this check. Run **Verify with test run** with the original area selected and a failing **Find text** expectation.
2. Under **Search captured text**, search for the text you know appeared outside the selected area. If the suggestion is absent, record **Not reproduced** and the page URL. If the suggestion appears, record the **Element** and **Value** shown before choosing it.
3. Click **Use as expected text**. Record the new **Value** and the **Element** shown. If nothing is pending to save because the suggested text matched the old value, first save an expectation of `Missing task`, verify again, and choose the suggestion from that result.
4. Click **Save flow**. Click **Load saved flows** and select the same flow under **Saved flow**. Record the recalled area and expected text. Click **Verify with test run** again and record whether the check passed or failed.
5. Report the outcomes of sections A–C and whether D reproduced the issue. If it did, include the original area, selected suggestion, recalled area, and final verdict. Screenshots of step 3 and its result are enough to show the issue.
