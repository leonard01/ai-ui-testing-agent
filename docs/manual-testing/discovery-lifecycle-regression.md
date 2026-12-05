# Discovery lifecycle regression · v0.3

Record the branch and commit under test. Use a disposable checkout or choose unique flow and test names to avoid editing existing records.

## Start the demo

1. From the repository root run `npm.cmd run start:demo` and leave the terminal open. Use `npm run start:demo` on macOS or Linux.
2. Open [TestLattice](http://127.0.0.1:3100/) and the [Task list fixture](http://127.0.0.1:3000/). The fixture starts with `0 tasks, 0 completed`.

## Passing case · save and run a task-list flow

1. In **Discovery → Elements**, enter `http://127.0.0.1:3000/` in **Page URL** and click **Scan page**.
2. In **Found elements**, select the textbox and button corresponding to **Task** and **Add** on the fixture. Name them `Task input` and `Add task`, then click **Save selected elements**. If either is already saved, use its name from **Saved elements**. When adding a control to a page that already has saved elements, use the confirmation checkbox if prompted.
3. Open **Discovery → Flows**. Set **Flow page URL** to `http://127.0.0.1:3000/`, click **Load saved flows**, then click **New Flow**. Enter `Regression task success` as the flow name.
4. Use **Add step** for each of these rows, in order.

   | Element | Interaction | Value |
   | --- | --- | --- |
   | Task input | Enter text | `Release checklist` |
   | Add task | Click | |
   | Visible page text | Find text | `1 task, 0 completed` |

5. Click **Save flow** and **Verify with test run**. Expect three passed steps in the order above.
6. Open **New Test**. Enter `Regression task approved` as **Test name** and `http://127.0.0.1:3000/` as **Application URL**. With **Use saved flow** selected in **Generate with**, select `Regression task success` from **Saved flow to reuse** and click **Generate draft**. Review the opening URL, step order and exact expected text. Click **Approve all steps**, then **Save Test**.
7. Open **Run Tests**. Choose `http://127.0.0.1:3000` from **Test suite (website URL)**, choose `Regression task approved` from **Test**, and click **Run selected test**. Expect **PASSED** and the three authored steps in order. Copy the run ID in **Results**.
8. Open **Reports → Test Execution History**. Find `Regression task approved` and click **Open results**. Compare the run ID, verdict and step order with step 7. Restart the demo and repeat this History check to confirm the run survived a restart.
9. To check the fixture independently, use its browser tab to enter `Release checklist` and click **Add**. Verify that the row contains `Release checklist` and the status reads `1 task, 0 completed`. Reload that tab before repeating the check.

## Failing case · text outside the selected heading

1. Open the [heading fixture](http://127.0.0.1:3201/headings). On a fresh load click **Notify only**. Verify that `Task details` appears as status text and that the only heading remains `Task list`.
2. In **Discovery → Elements**, scan `http://127.0.0.1:3201/headings`. Select the second button (**Notify only**), name it `Notify only`, and click **Save selected elements**. Use the existing saved name if the button was saved previously.
3. In **Discovery → Flows**, set **Flow page URL** to `http://127.0.0.1:3201/headings`. Click **Load saved flows**, then **New Flow**. Name the flow `Regression heading mismatch`. Add **Notify only → Click**, followed by **Visible heading → Find text** with `Task details` as the expected value.
4. Click **Save flow** and **Verify with test run**. Expect the click to pass and the heading check to fail. The notification text must not satisfy the heading check.
5. In **New Test**, enter `Regression heading approved` as **Test name**, use `http://127.0.0.1:3201/headings` as **Application URL**, and select `Regression heading mismatch` under **Saved flow to reuse**. Generate the draft, review the exact expectation, click **Approve all steps**, and click **Save Test**.
6. Run `Regression heading approved` from the `http://127.0.0.1:3201` suite. Expect **FAILED** in **Results**, with **Click** passed and the exact **Find text** check showing an assertion failure. Reopen the run from **Reports → Test Execution History** and check the same failure and run ID.

If a step differs, report the commit, fixture URL, first differing step, expected and observed behaviour, and run ID if available. Include a screenshot of the affected screen if useful.
