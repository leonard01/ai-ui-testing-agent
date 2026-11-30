# Authentication discovery — v0.4 design

Tracking: #160, #142. Separate feature branch; current release blocker #159 remains open.

Authentication is the first specialised type of a generic, versioned discovery flow editor. Discovery proposes actions from inspected controls or guided observations. The tester edits, reorders, adds or removes steps, selects a named account, defines an independent success assertion and approves an exact revision for isolated execution. Review actual outcomes before separately approving memory retention. Failed or unverified login never establishes authenticated state.

## Account separation

Multiple named account profiles may share one flow. Each profile belongs to an application origin and environment, with a role, stable identity and credential revision. An optional default is a convenience, not authority to silently substitute an account. Account metadata is distinct from credentials: username and password references resolve locally from an OS vault or an explicitly configured secret source; no plaintext fallback. Editing or rotating credentials invalidates corresponding verification, not the reusable flow. Role-specific evidence must not imply other roles behave identically.

## Delivery sequence

1. Draft contracts and review prerequisites (this commit).
2. Persistent draft editor and application account metadata management; no execution without safe resolution.
3. Secure credential provider and isolated, origin-bound runner with secret-safe diagnostics.
4. Exact-revision approval, account-scoped verification, explicit retention, provenance and quarantine.
5. Discovery suggestions and post-login state capture; generation integration with visible, reviewable prerequisites and explicit instruction precedence.
6. After discovery: account selection or temporary override in test instructions, after generation and per execution, without model calls.

Initial support: same-origin username/email and password, multi-page login, role-specific accounts and logout. External SSO and MFA deferred. The first contract deliberately allows incomplete drafts but has a separate review gate. It does not implement persistence, approval, credential storage, security enforcement during execution or trusted memory. Explicit success assertions require human semantic review; structural validation cannot prove authentication. No production secrets in tests.

## Credential vault foundation

The local encrypted-record service uses AES-256-GCM, fresh random IVs, and authenticated application/environment/account/version identity. It requires a separate, canonical 32-byte base64 key supplied in the process environment as `DISCOVERY_VAULT_KEY` (or passed by a trusted local integration). There is no fallback or key stored alongside the records. Keep the key outside the repository and workspace, ideally in an OS credential manager or a secret manager; losing it makes existing records unreadable. Key provisioning, rotation, recovery, UI unlock and OS-vault integration are not implemented. The service is not an OS vault. Local process compromise, memory inspection and arbitrary application behavior are not covered by at-rest encryption. JavaScript strings cannot be reliably zeroized.

Credential versions are random identifiers separate from flow revisions and account metadata. They must be pinned to execution approval and verification. No HTTP route exposes decrypted values. The next integration must validate account existence and scope on the server, coordinate credential deletion and metadata edits, and ensure deleted accounts cannot silently regain old credentials. Until then this service is internal only: users still cannot save passwords from the editor, and no credential is sent to a browser or model. No secret values in tests other than synthetic fixtures.
