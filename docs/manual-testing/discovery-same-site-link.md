# Manual test · Same-site link message in Discovery

1. In PowerShell from the project folder, run `npm.cmd run start:demo`. Leave the terminal open and open the [review app](http://127.0.0.1:3100/).
2. Go to **Discovery → Elements**. Set **Page URL** to `https://demoqa.com/` and click **Scan page**. On the tested rendering, `link3` was the **Elements** link. If the site's layout has changed, use a fresh scan on the expected rendering before continuing.
3. If the row already says **Saved as**, note its saved name. Otherwise, select `link3`, rename it to `DemoQA Elements link`, and click **Save selected elements**. If the page already has saved controls, check **I confirm each selected control is new** first.
4. Go to **Discovery → Flows**. Set **Flow page URL** to `https://demoqa.com/`, click **Load saved flows** and choose **New Flow**. Give it the unique name `Manual - DemoQA Elements link` and click **Add step**.
5. Select the saved link and choose **Click**. Click **Save flow**, then **Verify with test run**.
6. Under **Latest test run**, expect **Failed** and one failed step. The step should say that the link leads to another page on the same site, that v0.3 flows stay on the saved page, and that same-site navigation is planned for v0.4.

If the scan cannot load DemoQA, record the scan message and mark the check blocked. If verification reaches the Click step with a different message, record the saved element name, exact error and branch commit.
