# Manual test · Create a second Discovery flow for the same page

## Start the app

1. In PowerShell, from the project folder, run `npm.cmd run start:demo`. Leave the terminal open.
2. Open the [flow demo](http://127.0.0.1:3201/flow). Expect the **Flow authoring fixture** heading and the **Add task** button.
3. Open the [review app](http://127.0.0.1:3100/). Choose **Discovery → Flows**. Enter `http://127.0.0.1:3201/flow` in **Flow page URL** and click **Load saved flows**. Expect **New Flow** beside the **Saved flow** dropdown.

## Save two independent flows

1. Click **New Flow**. Expect a blank **Flow name** and an empty steps table. Enter `Manual - heading check` as the name. If using this checklist again, give both flows unique names.
2. Click **Add step**. Select **Visible heading** for the element, choose **Find text**, and enter `Flow authoring fixture` as the expected text. Click **Save flow**. Expect `Manual - heading check` to be selected under **Saved flow**.
3. Change the visible **Flow name** to `Discard me` without saving. Click **New Flow**. In the discard confirmation, choose **Cancel**. Expect the unsaved name and heading step to remain visible.
4. Click **New Flow** again. Confirm that you want to discard the unsaved changes. Expect a blank, focused **Flow name**, no steps, and **Verify with test run** disabled until you save the new flow.
5. Enter `Manual - page text check` as the name. Click **Add step**, choose **Visible page text → Find text**, and enter `Add task` as the expected text. Click **Save flow**. Expect both flow names in **Saved flow** and the second flow to be selected.

## Reopen and check both flows

1. Reload the review page. Open **Discovery → Flows**, enter `http://127.0.0.1:3201/flow` again, and click **Load saved flows**.
2. Choose `Manual - heading check` under **Saved flow**. Expect the original name and the **Visible heading** step with `Flow authoring fixture` as the expected text. Click **Verify with test run** and expect **Passed**.
3. Choose `Manual - page text check`. Expect the **Visible page text** step with `Add task` as the expected text. Verify it and expect **Passed**.
4. If anything differs, report the step, the flow name that remained selected, and whether both saved names still appear in the dropdown.
