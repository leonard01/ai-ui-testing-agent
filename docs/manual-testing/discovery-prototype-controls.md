# Manual test · Prototype Discovery controls

## Set up the demo

1. In PowerShell, from the project folder, run `npm.cmd run start:demo`. Leave the terminal open.
2. Open the [prototype controls demo](http://127.0.0.1:3201/prototype-controls). Expect the **Prototype Discovery controls** heading and the **Show values** button.
3. Open the [review app](http://127.0.0.1:3100/). Choose **Discovery → Elements**. Enter `http://127.0.0.1:3201/prototype-controls` in **Page URL**. Click **Recall saved elements** and note which controls are already listed in **Saved elements**.
4. Click **Scan page** if a required control is missing. Select only missing controls under **Found elements** and click **Save selected elements**. If prompted, confirm the selected controls are new. Reuse the existing names for controls you saved or renamed before.

## A. Set slider, date, time and colour

1. In **Discovery → Flows**, enter `http://127.0.0.1:3201/prototype-controls` in **Flow page URL** and click **Load saved flows**.
2. Under **Saved flow**, select **Create new flow**. Enter `Prototype values` as the **Flow name**. Add a unique suffix if that name is in use.
3. Use **Add step** to enter these six rows. Select the saved names from setup if they differ.

   | Step | Element | Interaction | Value |
   | --- | --- | --- | --- |
   | 1 | `slider1` | **Set slider value** | `6` |
   | 2 | `date1` | **Set date** | `2026-08-12` |
   | 3 | `time1` | **Set time** | `12:30` |
   | 4 | `color1` | **Set colour** | `#336699` |
   | 5 | `button1` (**Show values**) | **Click** | Leave empty |
   | 6 | **Visible page text** | **Find text** | `6 / 2026-08-12 / 12:30 / #336699` |

4. Click **Save flow**, then **Verify with test run**. Expect **Latest test run · Passed** with six passing steps. Run the approved copy using the steps below.
5. Return to **Discovery → Flows**, load the same saved flow, and change step 1 to `7`. Save and verify. The slider uses increments of two. Expect step 1 to fail with a value error and steps 2–6 to be skipped. Restore `6`, then try `12:31` in step 3. Expect step 3 to fail because the fixture allows quarter-hour steps. Restore `12:30` and save. The approved copy should still pass.

## B. Expand or collapse a disclosure and turn a switch on or off

1. In **Discovery → Flows**, load the `/prototype-controls` page and select **Create new flow**. Set **Flow name** to `Prototype states`.
2. Add the steps below. The disclosure starts collapsed and the switch starts off.

   | Step | Element | Interaction | Value |
   | --- | --- | --- | --- |
   | 1 | `disclosure1` | **Expand** | Leave empty |
   | 2 | `switch1` | **Turn on** | Leave empty |
   | 3 | `disclosure1` | **Expand** | Leave empty |
   | 4 | `switch1` | **Turn on** | Leave empty |
   | 5 | `button2` (**Show states**) | **Click** | Leave empty |
   | 6 | **Visible page text** | **Find text** | `Expanded / On` |
   | 7 | `disclosure1` | **Collapse** | Leave empty |
   | 8 | `switch1` | **Turn off** | Leave empty |
   | 9 | `disclosure1` | **Collapse** | Leave empty |
   | 10 | `switch1` | **Turn off** | Leave empty |
   | 11 | `button2` (**Show states**) | **Click** | Leave empty |
   | 12 | **Visible page text** | **Find text** | `Collapsed / Off` |

3. Click **Save flow**, then **Verify with test run**. Expect twelve passing steps. The repeated actions should keep the requested state. Generate and run the approved copy using the steps below.

## C. Attach the bundled demo file

1. In **Discovery → Flows**, load the same page and select **Create new flow**. Name it `Prototype attachment`.
2. Add a row for `file1` (**Sample file**) and choose **Attach demo file**. This row takes no value.
3. Add **Visible page text → Find text** with `discovery-demo.txt / Discovery demo sample` as the expected text.
4. Save and choose **Verify with test run**. Expect two passing steps. The fixture displays the attached file's name and contents.
5. Generate, approve and run a copy using the steps below. Expect both steps to pass again. A file input on a different page should show that the demo attachment is unavailable.

## Run an approved copy

1. Click **New Test**. Enter a unique **Test name** and `http://127.0.0.1:3201/prototype-controls` as **Application URL**.
2. Under **Generate with**, choose **Use saved flow**. Select the flow under **Saved flow to reuse**, then click **Generate draft**.
3. Check the interactions, values, and expected text. Click **Approve all steps**, then **Save Test**.
4. In **Run Tests**, choose `http://127.0.0.1:3201` under **Test suite (website URL)** and choose the approved test under **Test**. Confirm that **Execution URL** includes `/prototype-controls`. Click **Run selected test**. Expect the passing **Find text** check in **Test Results** and a passing run in History.

If a result differs, report the section, the failing step, and the text shown in the result panel.
