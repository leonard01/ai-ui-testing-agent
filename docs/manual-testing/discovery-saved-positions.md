# Manual test · Saved positions after rediscovery

## Start the demo

1. In PowerShell, from the project folder, run `npm.cmd run start:demo`. Leave the terminal open.
2. Open the [review app](http://127.0.0.1:3100/) and choose **Discovery → Elements**.

## A. Check a scan with only saved positions

1. Enter `http://127.0.0.1:3201/text-areas` in **Page URL** and click **Scan page**. The [fixture](http://127.0.0.1:3201/text-areas) has a **Task** textbox, **Add task** and **Notify only**.
2. If any controls are available to add, select them, check **I confirm each selected control is new** if shown, then click **Save selected elements**. If all three positions are already saved, continue to step 3.
3. Click **Scan page** again. Expect **3 found · 3 at saved positions · 0 available to add**. Each row should display **Saved position** and its saved name. The rows should have no selection checkboxes. **Add all on current page** and **Save selected elements** should be hidden.
4. Tab to **View saved elements** and press Enter. The page should move to **Saved elements** and focus its heading. Compare the names in the saved list with the names in **Found elements**.
5. Open **Discovery → Flows**, enter `http://127.0.0.1:3201/text-areas` in **Flow page URL**, and click **Load saved flows**. Choose **New Flow**, click **Add step**, and check that the **Element** dropdown offers the same saved names. Leave the new draft unsaved.

## B. Check a scan with saved positions and controls available to add

1. Return to **Discovery → Elements**. Enter `http://127.0.0.1:3201/` in **Page URL** and click **Scan page**. The [pagination fixture](http://127.0.0.1:3201/) has 23 buttons. If it has zero saved positions, select only `button1` and click **Save selected elements**, then scan again. If all 23 positions are saved, stop the demo with Ctrl+C, start it using `npm.cmd run start:demo -- --append`, reload the review app and scan the same URL. That variant has 24 buttons.
2. Check that the summary counts the entire scan. For example, with only `button1` saved, expect **23 found · 1 at saved positions · 22 available to add**, even though the table shows only ten rows. Use **Next** in the **Found elements** pagination to locate an available button if needed.
3. Select one available row and activate **View saved elements**. Click **Edit name** beside a saved button, enter `Saved demo button`, and click **Save name**. The selected new row should stay selected when you return to **Found elements**. The overlap row should display **Saved as Saved demo button**. Return to the appropriate page of the found list if the edited row is on another page.
4. **Save selected elements** should remain disabled until you check **I confirm each selected control is new**. Check it and save. Click **Scan page** again and confirm the saved-position count grew by one, the existing name is still present, and the new record appears exactly once.

If a result differs, capture the page URL, scan summary, affected row and the step number. The wording **Saved position** refers to locator overlap. Execution after a same-position replacement is tracked separately as [DISC-R02](../engineering-reviews.md#disc-r02--a-saved-position-can-run-the-wrong-control).
