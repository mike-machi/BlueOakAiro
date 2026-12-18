# Startup-only emergency account recovery

Default: OFF. This is operator authority, not a public website feature. It requires the existing secure hosting settings editor and a normal restart; no terminal, SQL editor or GoDaddy Support. If those existing controls cannot be used, this procedure is unavailable. Never put a real password in chat, source, command arguments, a URL, screenshots or logs.

## Ordinary operation
Leave OPERATOR_RECOVERY_ENABLED=false. Add an independent second Owner through Accounts to reduce routine lockout. Recovery does not run in the browser and has no HTTP endpoint. All seven migration checksums and the complete authentication-table shape must match before recovery can run. No new migration is introduced; migrations 000–006 are unchanged.

## Emergency procedure (only after this release is deployed and migration 006 is complete)
1. Stop concurrent deployments. Confirm the existing target account's numeric ID in the database viewer. The job never creates an account or picks a default target. It restores this existing account to active Owner, including if it was disabled or pending.
2. Keep OPERATOR_RECOVERY_ENABLED=false while preparing settings. ADMIN_AUTH_MODE must be password. MYSQL_MIGRATE_ON_START, MYSQL_PREFLIGHT_ON_START, TEMP_ADMIN_SETUP_ON_START and TEMP_ADMIN_SETUP_CONFIRM_SHARED_DATABASE must all be false or unset. Never use bootstrap to recover an account.
3. Using secure hosting settings, prepare these NEW fields:
   - OPERATOR_RECOVERY_CONFIRM: RECOVER_EXISTING_ACCOUNT
   - OPERATOR_RECOVERY_REQUEST_ID: a fresh random 32-character lowercase hexadecimal identifier (128 bits); use a trusted local password manager/generator. This identifier is not the password. Never reuse it for another recovery.
   - OPERATOR_RECOVERY_ACCOUNT_ID: the exact existing positive decimal ID (no account: prefix).
   - OPERATOR_RECOVERY_EXPIRES_AT: a UTC ISO timestamp within the next 15 minutes, e.g. the format YYYY-MM-DDTHH:mm:ssZ. Use the real current time, not a copied example date.
   - OPERATOR_RECOVERY_PASSWORD: the new unique 15–128 printable-ASCII-character password, with uppercase, lowercase, digit and symbol, registered ONLY in the secure hosting secret store. Do not reuse the old bootstrap password field.
4. Set OPERATOR_RECOVERY_ENABLED=true LAST and use the normal restart. A settings change may already trigger restart. Await the newest startup log: '[startup] Operator recovery completed.' followed by the normal listening line. The completed message also asks you to disable recovery and remove its password. Errors are deliberately generic and stop startup; never fix a schema error by enabling migrations and recovery together.
5. Set OPERATOR_RECOVERY_ENABLED=false FIRST, then remove the recovery password from the host secret store. Clear the other request fields when convenient. A restart with recovery disabled does not touch the account.
6. Sign in with the selected account and its new password. Earlier sessions and outstanding setup/reset links are revoked, cooldown cleared, and one audit receipt records completion. The account's ID, email, display name and content history are preserved.

Repeating a completed request with the same target is a no-op, even after its expiry or after clearing its password. A reused request identifier with a different target fails. If startup says failed, do not assume the commit failed: a database connection can drop after commit. Inspect the account audit in the viewer or retry the SAME request/target under an approved operation; do not generate endless new requests. An unconsumed request must still be within its approval window. Disable the job if abandoning it so ordinary startup can resume.

The audit table is append-only in this application's interfaces. Do not purge operator recovery receipts. They are the durable replay protection, serialized with every other account mutation through admin_account_guard. Restoring an older database also rewinds receipts: BEFORE ANY RESTORE disable recovery, remove its password and retire the old request configuration. Then separately review any future recovery request.

This feature does not restore deleted content, fix migrations, import backups, or recover failed hosting infrastructure. Local MySQL 8.0.36 tests are not a hosted MySQL 8.4.8 deployment test. No process cleanup securely erases immutable JavaScript strings or removes a secret from the hosting store automatically.
