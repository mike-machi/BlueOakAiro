# Administrator management — hosted-baseline replacement

This release is built against mike-machi/BlueOakAiro commit `0d903676`, NOT the earlier local development baseline. It retains createAuthService, createAuthRoutes, /api/auth/login/logout/me, account:<id> content actors, binary session-token hashes, the existing MySQL session tables, and Strict HttpOnly cookie Path=/api. The adapter, server mounting, startup entry point, host config, lockfile and all six prior migrations are unchanged. This revised release changes the startup task runner to add disabled-by-default operator recovery; migration 006 is also unchanged from the prior review.

## Account use
The existing singleton account becomes the initial Owner using its actual database ID; its password is not changed. Owner can edit website content and manage accounts at /admin/administrators. Administrator can edit content but cannot manage accounts. Both can use /admin/my-password. No OAuth, email service, public signup or public recovery endpoint is added.

Owner enters a name, email, access level and their current password to issue a private setup link. Share it securely yourself; no automatic mail is sent. Invitations expire after 24 hours; reset links after one hour. Tokens are stored as SHA-256 binary hashes, returned once, and held only in screen memory. Password setup at /admin/account-setup uses the URL fragment, removes that fragment, and does not sign the person in. Passwords must be 15–128 printable ASCII characters with uppercase, lowercase, a number and a symbol, retaining the hosted strength policy. Existing passwords remain valid without a forced reset.

Account deactivation, role changes, password changes and reset redemption revoke the affected person's sessions and password links. Issuing a reset alone does not sign them out; deactivate immediately when access is suspect. Reactivation does not revive old sessions or links. Last-active-Owner protection is serialized under a database guard lock. Accounts are retained, not deleted. Audit records retain account actor IDs and never passwords or raw tokens. Audit storage has no automatic retention/purge policy.

## Migration 006 — deliberate constraint transition
`006_administrator_management.sql` is NOT purely additive: it changes admin_accounts.singleton_guard from NOT NULL DEFAULT 0 to NULL DEFAULT NULL. It retains the existing CHECK(singleton_guard=0) and unique index: MySQL permits NULL through that CHECK and multiple NULLs in a unique index. The legacy row remains guard=0. New accounts explicitly use NULL. No account ID is narrowed or replaced; all new account foreign keys are INT UNSIGNED.

Four tables are added: admin_account_profiles, admin_account_guard, admin_account_tokens, admin_account_audit. The existing singleton is assigned an active Owner profile with INSERT IGNORE. Existing disabled state, IDs, credential hashes, sessions, content and revisions are retained. All six earlier migrations remain byte-identical. DDL is repeatable after interruption but is not one atomic transaction. A partial migration is an incident requiring inspection, not automatic blind retry.

The migration runner is unchanged and applies ALL pending files. Do not run it until an authorized operator independently checks the live ledger, checksums and schema and establishes that only this exact 006 is pending. Merely counting files on disk or remembering an earlier run is not verification. Never rewrite earlier migrations, edit ledger hashes, import a schema dump over live data, seed accounts, or enable automatic migration/bootstrap flags.

## Hold and rollout boundary
This package is for read-only Airo pre-transfer inspection FIRST. It does not authorize GitHub transfer, a GoDaddy pull, deployment, migration, restart, password recovery or account changes. Confirm the target commit, configuration status (redacted), database sharing, full database/photo backup and tested restore process, and a trusted operator recovery mechanism. A content export is not a complete database backup. Precheck must STOP on missing access/evidence or source/schema drift. The platform may restart on pull: approve a coordinated maintenance plan BEFORE any pull so new auth code is never served against the old schema.

## Trusted operator recovery
Preferred on this host: the startup-only, single-use job described in `docs/OPERATOR_RECOVERY.md`. It uses the existing secure settings editor and normal restart, not a terminal, SQL editor, Support, or public endpoint. It requires a complete verified schema and explicitly targets an existing numeric account ID. Recovery is off by default and must not run alongside migration or bootstrap. Disable it and remove its password after use.

The legacy CLI remains an alternative ONLY on hosts that expose secure command/stdin access: `node scripts/admin-account.mjs recover-owner --email <existing-account-email> --confirm-owner-recovery`. Michael's current UI does not expose that access, so do not prescribe this CLI here. Neither route creates accounts. Never put passwords in chat, command arguments, source or logs, invent a public recovery route, or use bootstrap flags for recovery.

## Verification and limits
Default `npm test` runs existing suites and static account checks; real-MySQL acceptance is skipped unless BLUEOAK_ISOLATED_MYSQL_SOCKET points to the deliberately hard-coded disposable test socket /tmp/blueoak-mysql8-run/mysql.sock. That opt-in suite creates/drops synthetic databases named blueoak_admin_isolated_*, never uses app MYSQL_* credentials, and cannot target GoDaddy. Test helpers may create synthetic accounts, content revisions, sessions and tokens ONLY in that disposable database. They are not production maintenance tools.

Browser checks require Playwright/Chromium in the local verification workspace; they use the built candidate and isolated MySQL, not live accounts. Package evidence does not establish hosted ledger/backup readiness or live-browser acceptance.

## Rollback limits
Preserve the prior app commit and a verified full backup. Code-only rollback to the singleton implementation does not support new accounts and does not undo password changes. The retained guard=0 legacy row still identifies the original account, but restoring old code must be reviewed and tested. Do not drop tables, delete accounts or edit migration history as a shortcut. Restoring a shared database can lose subsequent content edits and requires a separate incident plan.
