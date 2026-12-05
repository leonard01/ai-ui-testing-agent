# Manual test · New Test generation method

1. In PowerShell from the project folder, run `npm.cmd run start:demo`. Open the [review app](http://127.0.0.1:3100/) and click **New Test**.
2. Check that **Generate with** is set to **Use saved flow**. Expect **Saved flow to reuse**, with the picker disabled until there are saved flows for the application URL. The instructions and file import fields should be hidden.
3. Switch **Generate with** to **GroqCloud · hosted AI (free tier)**. Expect **Your test instructions (working)** and its file import field. Type `Keep these instructions while switching methods.` without generating a draft. Switch to **Use saved flow**, then back to GroqCloud. The field should reappear with the same text.
4. Click **New Test** again and confirm discarding the unsaved instructions. Expect **Use saved flow** to be restored as the default. In an existing workspace with a saved flow, enter its exact URL and select it. If the URL is already filled in, use **Refresh saved flows**. The usual saved-flow generation, approval and save process should be available.
5. In a separate New Test, select **Prewritten demonstration · no AI**. Enter `Manual - Prewritten generation` as the test name and `http://127.0.0.1:3000/` as the application URL. The instructions should stay hidden, and **Generate draft** should be enabled. Click it. Expect the fixed nine-step task lifecycle draft for review. There is no need to select or invoke the hosted provider to run the demonstration.

For any difference, record the method, step number, exact field visibility or message, and the commit under test.
