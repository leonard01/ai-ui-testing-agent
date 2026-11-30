# Authentication discovery · v0.4

[Tracking issue #160](https://github.com/leonard01/ai-ui-testing-agent/issues/160) · [Engineering handover](../DEVELOPMENT_HANDOVER.md)

The Discovery workspace lets a tester edit reusable sign-in and sign-out flows, verify them against named accounts, and separately approve their verification for site memory. A flow belongs to an application origin and environment. The editor exposes the default environment for each origin. The same sign-in flow can be checked against several roles.

**Paused on 30 November 2026.** Normal startup disables this experimental subsystem. The maintainer has paused this acceptance pack in favour of single-page reusable flows. To resume isolated authentication testing later, explicitly opt in with `export ENABLE_AUTH_DISCOVERY=1` (Git Bash) or `$env:ENABLE_AUTH_DISCOVERY='1'` (PowerShell) before starting the server. Keep the original vault key and stored data. Do not treat paused tests as passed.

## Local acceptance fixture

Use Node 22, install the locked dependencies, and install Chromium. Start the synthetic site and review server in separate terminals.

```sh
npm ci
npx playwright install chromium
npm run build
node dist/demo/discovery-auth-fixture.js
```

Supply a disposable vault key explicitly in the review server's terminal. The example generates a 32-byte key for this local fixture and sets it only in the current shell. Use a separately managed, stable key for any other local vault.

```sh
export DISCOVERY_VAULT_KEY="$(node -e 'process.stdout.write(require("node:crypto").randomBytes(32).toString("base64"))')"
npm start
```

PowerShell equivalent:

```powershell
$env:DISCOVERY_VAULT_KEY = node -e "process.stdout.write(require('node:crypto').randomBytes(32).toString('base64'))"
npm.cmd start
```

Reuse the same key if you restart the review server with the same generated workspace. Vault data from an earlier key is locked. A disposable fixture should use an unused checkout or a fresh local workspace so it does not conflict with earlier acceptance sessions.

## Manual acceptance checklist

1. Open the review URL printed by `npm start`. On **Test Instructions**, check that **Application URL** and **Generate draft** still work using **Prewritten demonstration · no AI**. For the original demonstration, start `npm run demo` and use `http://127.0.0.1:3000`.
2. Open **Discovery** and enter `http://127.0.0.1:3200`. Add two accounts named `Standard` (role `Member`) and `Admin` (role `Administrator`). Select **Save discovery drafts**. Enter and save the listed synthetic values for each account separately.

   | Account | Username | Password |
   | --- | --- | --- |
   | Standard | `standard@example.test` | `fixture-standard-password` |
   | Admin | `admin@example.test` | `fixture-admin-password` |

3. Switch between accounts and reload the editor. Both values remain blank in the editor while status shows they are configured. Removing an account with stored credentials asks you to remove the credentials first.
4. Add a flow with entry path `/login` and select **Suggest sign-in steps from entry page**. The separate suggested draft contains `Email` and `Password` credential references and a `Sign in` button click. Add a final **Verify visible** step with role `heading` and name `Dashboard`. Optionally set `Standard` as the default. Save the draft.
5. Select `Standard` in **Account for verification** and enter `/account` under **Additional protected pages**. Select **Review verification run**. Check the exact account, credential version, saved flow revision, ordered actions, outcome, and observation path. The count at `http://127.0.0.1:3200/fixture-status` should stay unchanged until you select **Approve and run verification**. The result should show four passed steps and two observed states. Before retention, **Retained authentication evidence** should remain empty.
6. Select **Approve and retain verification** and inspect the evidence. Run the same flow for `Admin`, leaving the optional paths blank. Review and retain `Admin` independently. To verify role-specific behavior, change the final heading to `Administrator`, save the new revision, then observe successful `Admin` verification and failed `Standard` verification. The earlier revision becomes stale. Restore the `Dashboard` assertion and reverify each account before continuing.
7. On **Test Instructions**, use `http://127.0.0.1:3200/login` and the prewritten provider. Keep **Use Site Memory** enabled. Enter `Sign in as Standard` on the first line and `Verify that Dashboard is visible` on the next line. Generate, then expand **Review verified sign-in prerequisite** at the top of **Test Draft**. The prewritten steps remain the demonstration case. Turn off **Use Site Memory** and regenerate. Re-enable it and change the request to `Sign in as Standard` followed by `Use an invalid password`. The prerequisite should be absent in both cases.
8. Create a **Logout** flow with entry `/dashboard`, a button click for `Sign out`, and final **Verify path** `/login`. Choose `Standard` and review the exact prerequisite sign-in and logout together. Approve execution and confirm the logout outcome. If you retain it, quarantining the supporting sign-in makes the dependent record stale.
9. In the account editor, replace `Standard` credentials with an intentionally incorrect synthetic password. Its previous verification becomes stale and a fresh run fails. You cannot retain this failed result. Restore the synthetic password, reverify, and explicitly retain it. Quarantine it under **Retained authentication evidence** and confirm generation stops offering it.
10. For multi-page login, start a new authentication flow at `/multi-login` and request suggestions. Review the first page's `Email` and `Continue` steps, then add the `Password` credential reference, `Sign in` click, and final `/dashboard` path assertion. Use a configured account and verify the complete sequence. Use `/public-login` with a final `Public page` heading assertion to check that a successful click and public marker fail independent verification.

## Design and limits

- The vault stores AES-256-GCM records tied to scope, account, and a random credential version. The key is a separate canonical 32-byte base64 value. There is no fallback key, key recovery, operating-system vault integration, or endpoint for reading either stored field. Drafts carry the legacy numeric `credentialRevision` for file compatibility. Execution pins the vault UUID and a separate account profile revision.
- Execution approves exactly one saved flow revision and account. A single-use approval expires in ten minutes. A second explicit approval retains successful verification for the same current pin. Edits, rotation, removal, expiry, conflicts, and quarantine are checked before reuse. The failure path reports a category and step count, without raw browser errors, credentials, URLs, screenshots, traces, session storage, or authenticated HTML.
- Chromium runs in a fresh, temporary browser through a loopback transport restricted to the approved origin, including redirect hops. Use HTTPS for remote fixtures. Local plain HTTP is available on loopback. WebSockets, service workers, cross-origin requests, and popups are outside the supported flow. Applications that require cross-origin assets may fail verification. The OS and the authorized test application remain trusted. The browser process and application necessarily receive the synthetic secrets while filling and submitting them.
- Login verification checks that the final visible marker or protected path was not already satisfied at entry and cannot be reproduced by a fresh guest visit. The authenticated session must also reproduce the criterion by reopening the protected path. The tester remains responsible for selecting a meaningful account-specific outcome. Optional protected pages are explicit, bounded observations using the verified session. Retained states carry structural fingerprints and visible control counts rather than page text, field values, cookies, or DOM artifacts. A state fingerprint records an observation. Use a separate requirement assertion in the test.
- Suggestions use allowlisted login controls from the anonymous inventory. Add the outcome assertion manually. Multi-page suggestions cover the observed entry page. Generation offers only a unique, current retained sign-in matching the exact entry path and a first-line `Sign in as <account name>` instruction. The current entry must still support the first action. Explicit negative constraints suppress it. The offer is separately reviewable and never runs or inserts the saved credential flow into a test. Provider-backed generation receives only a generic historical hint. The discovery UI supports direct verification without a model.
- Account selection or credential overrides in Test Instructions, post-generation editing, and ordinary test execution remain deferred. External SSO, MFA, and autonomous exploration are outside this milestone. The workspace and its vault assume one review-server process.
