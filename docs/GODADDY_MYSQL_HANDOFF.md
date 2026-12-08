# Blue Oak — GoDaddy Node.js and Managed MySQL handoff

Prepared December 8, 2026. **Preparation is implemented; live GoDaddy integration is not verified.**
This guide supersedes the Supabase connection proposal and the older static-only hosting conclusions.

**Installation gate:** Read `INSTALLATION_READINESS_REPORT.md` before handoff. The local package/install/build checks passed, but Google login, sessions, file uploads and contact delivery are not operational. Final CMS handoff and any irreversible configuration freeze are NO-GO; only a separately controlled, isolated non-public hosting trial has a conditional GO recommendation. This is not permission to connect services, migrate/import/publish, or change DNS.

## Safe state on delivery

- `CONTENT_SOURCE=bundled` is the default. The public site uses its existing bundled content.
- The production Node server and Vite dev server expose the same content API implementation.
- No database connection is attempted by normal bundled public reads, install or build.
- No migration runs unless explicitly commanded or `MYSQL_MIGRATE_ON_START=true` is set.
- No content is seeded, imported, reviewed or published automatically at startup.
- `server/auth-adapter.mjs` deliberately exports `authorizeAdmin = undefined`. Every private API read/write fails with `503 AUTH_NOT_CONFIGURED`. Headers, query strings, fake user IDs and environment booleans cannot unlock it.
- Uploads and file-byte storage remain unavailable. File selection in the existing preview inspects metadata only.
- Nothing has been deployed and no DNS changes have been made.

## Files to hand to the GoDaddy integration tools

| Location | Responsibility |
| --- | --- |
| `server.mjs` | Node HTTP server; content API before protected static/SPA handling; optional migration startup hook |
| `server/content-api.mjs` | Same-origin JSON API, permission/origin checks, metadata limits, error redaction, bounded pagination and conservative rate limiting |
| `server/content-model.mjs` | Server validation, relationship checks, publication gate and public DTO projection |
| `server/mysql/connection.mjs` | Lazy mysql2 pool, five platform DB variables, date-only handling and optional verified TLS |
| `server/mysql/migrations/001_content.sql` | Initial repeatable MySQL schema; not executed during preparation |
| `server/mysql/migrate.mjs` | Advisory lock, checksum ledger and additive schema runner |
| `server/mysql/repository.mjs` | Transactions, stable legacy-to-numeric ID mapping, revision checks, versions and publication pointers |
| `server/mysql/bundled-seed.json` | Prepared public-source metadata and mandatory `migration_review`; no file bytes or browser drafts |
| `server/auth-adapter.mjs` | Deliberately locked integration boundary; implement after choosing authentication |
| `src/lib/content-api.ts` | Typed browser-to-Node fetch client; no database credentials or driver |
| `src/lib/PublicContentProvider.tsx`, `public-content-views.ts` | Public source selection, failure states and published staff/news/meeting/archive mapping |
| `src/admin/components/DatabasePanel.tsx` | Explicit load/save/review/publish controls; locked without authentication |
| `.env.example` | Names and safe defaults only; never upload real secrets |

## What is stored

Eight core tables: `staff_categories`, `staff_members`, `announcements`, `committees`, `meetings`, `documents`, `document_versions`, `activity_log`.
Additional tables: `content_state`, `content_revisions`, and the migration runner's `schema_migrations`.

Database-assigned integer IDs are returned to the UI as strings. Original source keys remain in unique `legacy_key` columns. Foreign keys connect staff/categories, meetings/committees and documents/versions. The application checks current-version ownership before updating document pointers. Date-only values remain `YYYY-MM-DD` and use MySQL `DATE`; mysql2 is configured not to turn them into JavaScript dates.

**Publication unit is the whole workspace**, not an individual row. Relational tables mirror editable content; immutable JSON revisions preserve the published snapshot independently of later drafts. All mutations lock `content_state`, compare the expected workspace revision, and commit the content revision, publication pointer (if applicable) and audit entry together. All UI record revisions represent this workspace token, not independent row locks. A stale client receives `409 REVISION_CONFLICT`.

Saving or archiving a draft never alters the public publication pointer. An explicit workspace publication makes all active saved records published and removes archived entries from public views. A historical fiscal-year archive is not editorial archival status: old meetings may remain published. Future announcement dates are display dates, not a scheduled-publishing service.

Every attachment replacement gets a new immutable file-reference version. Existing-link review attestations live in immutable content revisions; the version row retains its original creation/verification state. Reviewing a URL is **not** confirmation of upload completion, PDF contents, safe contents, private access, or availability. Changing the file reference resets the review. No bulk auto-review is implemented.

The current revision/audit model retains full workspace snapshots, including individual link reviews. Confirm database quota and a compliant retention/backup policy before production; historical revisions are not automatically purged. Initial import/save/publish touches the full structured workspace: measure transaction duration and request timeouts in GoDaddy. This is suitable for a small school content workspace, not a claim of benchmarked large-scale CMS throughput.

## Prepared metadata and review obligations

Current prepared content: **7 staff categories, 43 staff records (36 active and seven archived), 4 announcements, 4 committees, 256 meeting records and 615 attachment entries**.

### Approved staff directory handoff

The current bundled app and `server/mysql/bundled-seed.json` contain the same approved roster, stable identities, names/grade assignments, corrected contact details and credentials, all 12 published phone extensions (including shared lines), and all five portrait updates. Public expanded profiles display extensions when present. The active roster has 28 portraits; archived staff are retained but excluded from public views.

Read **`docs/STAFF_DIRECTORY_HANDOFF.md`** before initial import. It records completed changes, exact photo paths, accepted missing fields, and the staff-specific acceptance checklist. The owner explicitly deferred eight missing portraits, three missing emails, 15 missing biographies, and confirmation of any additional extensions. Leave these fields blank; do not invent content or treat these staff omissions as new release blockers.

The prepared JSON is the future import payload, not proof of a live database update. The five photos ship as local deployment assets; MySQL stores their image-path references, not image bytes. Keep `CONTENT_SOURCE=bundled` until the separate migration, authenticated review, explicit workspace publication, and cutover steps below are complete. Existing historical-document and other launch review obligations remain unchanged.

The prepared seed preserves all **600 unique archive URLs** in the original public archive sources. Two duplicate committee/date/normalized-note identities are proposed to merge; every attachment and its source identifier is retained. `migration_review.merged_meetings` records the source-to-target meeting map.

The earlier disconnected preview omitted dates containing ordinal suffixes or trailing annotations. The parser now normalizes those safely without changing public source arrays. `migration_review.date_normalizations` records 85 review entries, including qualifiers, source fiscal-year disagreements and rescheduled-date flags. **The first date printed in a rescheduled label is retained; it is not silently replaced with an inferred rescheduled date.** Review and correct those draft dates before publication.

There are **572 unique referenced document paths without files in the local public assets**. These are pre-existing missing historical files, not successful uploads. Paths, titles and metadata are preserved, but GoDaddy/MySQL cannot recreate missing PDFs. Restore files from an authoritative source or deliberately archive unavailable attachments before publishing the database workspace. Existence checks do not certify the other files either.

The seed is a migration proposal, not a live database backup. Browser draft recovery downloads are not included automatically. Reconcile any user-downloaded preview backup separately; it must not overwrite the approved source seed blindly. Preview backups contain neither full immutable history nor actual files and cannot substitute for a MySQL backup.

To regenerate the proposal locally, atomically, without any database access:

```sh
npm run content:export --silent -- --reconcile-duplicates --output server/mysql/bundled-seed.json
```

Without `--reconcile-duplicates`, duplicate identities stop export. An incomplete or unparseable source stops export. `--output` preserves the previous artifact on failure. Generation is a build/operator activity, not application-user disk storage.

## GoDaddy install and initial connection sequence

### 1. Install the source app in bundled mode

- Install: `npm ci --omit=dev` (GoDaddy may use `npm install` itself).
- Build: `npm run build`.
- Start: `npm start`.
- All packages required to build/run are intentionally in `dependencies` because the hosting install can omit dev dependencies.
- Use the GoDaddy-provided `PORT`; the server binds `0.0.0.0` and validates it.
- Root `.npmrc` contains only the public npm registry. The ZIP exporter sanitizes that entry.
- Keep `CONTENT_SOURCE=bundled` and `MYSQL_MIGRATE_ON_START=false` initially.

Use the managed Node.js product, not PHP/cPanel instructions or a static-only dist upload. The source upload includes the Node server, SQL files, scripts, lockfile, assets and restore manifest. Runtime depends on mysql2 even when the pool is not used.

### 2. Verify the target and connection settings

Use a dedicated app/database. **GoDaddy preview and publish can share one database; preview is not a safe migration sandbox.** Use a separately provisioned non-production app/database for connection and migration tests and confirm actual isolation in your plan.

The integration reads `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` from server `process.env`. GoDaddy's managed MySQL guidance supplies these values. Register/inspect them securely in the hosting tools, never in source, public `VITE_*` variables, screenshots, chat, or the ZIP. Do not overwrite platform values with the commented examples.

Confirm actual MySQL version (schema targets MySQL 8.0+ / InnoDB), connection grants, database quota, pool limits, network accessibility, TLS/CA requirements, backup retention, restore procedure and preview/publish behavior. These account-specific facts are not verified here.

`MYSQL_POOL_LIMIT` defaults to 4 (allowed 1–20); use the plan's actual allowance. `MYSQL_TLS=platform` uses provider networking without asserting TLS. `MYSQL_TLS=required` enables TLS with certificate verification; an optional trusted PEM CA can be supplied as server-only `MYSQL_SSL_CA`. **Confirm and select the appropriate mode in GoDaddy; never disable certificate verification to bypass a failure.**

The operator `mysql:check` command checks both the connection and initialized content schema. A missing schema fails; it does not create tables. Sandbox remote access to the managed database is not assumed.

### 3. Apply the shipped migration deliberately

Use the hosting command tools against the verified non-production target:

```sh
npm run mysql:migrate -- --confirm-shared-database
npm run mysql:check
```

If hosting only exposes install/build/start, temporarily set `MYSQL_MIGRATE_ON_START=true` for the controlled startup, then return it to false. Startup runs only the schema runner, not imports or publication. A failed migration prevents that new server from starting.

The runner obtains a MySQL advisory lock, checks applied file checksums, executes trusted shipped SQL statements, records completion only after success and inserts the technical singleton state row. MySQL DDL is not one rollbackable transaction. The initial schema uses repeatable creates for recovery after partial failure. Verify table shapes and permissions in GoDaddy. Never edit a migration that has already been applied; create a reviewed additive migration instead. Rolling back app code does not roll back database schema or content.

### 4. Review and import drafts only

Inspect `migration_review` in the prepared seed first, including missing files, dates and duplicate identities. After acknowledgement:

```sh
npm run mysql:import -- --file server/mysql/bundled-seed.json --actor YOUR_APPROVED_OPERATOR_ID --confirm-shared-database --accept-reconciliation
```

The actor is an operator attribution string for this trusted command, **not an authentication bypass or browser identity**. The command is not exposed as an HTTP endpoint. If the hosting product has no one-off command execution, agree a controlled import execution method with the GoDaddy integration tools first; do not add an ungated import endpoint or turn import into an every-startup seed.

Import requires empty content tables and an empty workspace. Repeating the same normalized import is idempotent; a different import into an occupied workspace is rejected. Import creates drafts and resets all URL reviews to unverified. It does not publish, activate MySQL public reads, upload files, or replace preserved browser originals.

### 5. Finish the separate authentication decision

**Decision update:** Google OAuth has been selected for explicitly approved school
and non-school Google accounts, with one Admin level. Read
`GOOGLE_OAUTH_IMPLEMENTATION_PLAN.md` for the compatibility review, proposed
production route/session requirements and unresolved integration gates. That review
has not run OAuth setup, connected Google, or unlocked the adapter. Generated
serverless handlers must not be assumed to run on this standalone server.

Implement the approved identity/session service in `server/auth-adapter.mjs` and its sign-in/out UX. Required adapter:

```js
// Verified server-side result only, never trusted client headers or a request-body actor.
async function authorizeAdmin(req) {
  // Validate real signed/session-backed identity, expiry/revocation and approved school-admin membership.
  // return null when not signed in, or {id: stableVerifiedIdentity, permissions: [...]}.
}
```

Every private route requires `content:read`. Saves, archives/restores and link reviews additionally require `content:write`; publication requires `content:publish`. Use Secure/HttpOnly cookies, appropriate SameSite/CSRF protections, no public admin registration, expiry/revocation and administrator allowlisting. Set `APP_ORIGIN` to the exact HTTPS origin (HTTP is permitted only for loopback development). Test 401, 403, logout/revocation and cross-origin failures. An adapter's presence in status is not proof that its implementation is secure or that MySQL is reachable.

The current in-process limiter uses socket peer addresses and ignores untrusted forwarded headers. Confirm GoDaddy's proxy topology before enabling a trusted client-IP strategy; otherwise multiple visitors may share a limit. Defaults: 300 reads or 30 writes per minute per observed peer, bounded tracking map. Add/tune hosting-edge and identity-aware limits and test behavior under load before production.

### 6. Validate publishing and switch public reads last

1. Back up any local session work, then load authorized database drafts from the overview.
2. Test editing, saving, stale revision conflicts, archive/restore and account permissions.
3. Resolve the missing PDF/date review items; review each remaining active existing attachment link individually.
4. Set exact `DOCUMENT_ALLOWED_HOSTS` for any approved external PDF destinations; local published document paths must be safe `/docs/` paths. No arbitrary server fetch is performed.
5. Confirm explicit whole-workspace publication. Draft saves alone never publish.
6. Verify published JSON and draft/version confidentiality in a non-production deployment using `CONTENT_SOURCE=mysql`.
7. Only after approval, set production `CONTENT_SOURCE=mysql`. New page loads use the published snapshot; already open pages may need refresh. No realtime or scheduled publishing is implemented.
8. Test public staff search, news, current/archive routes, packet parts, July–June placement, PDFs/ranges, mobile behavior and the full authentication lifecycle.

MySQL mode deliberately shows an unavailable/retry state on a database error. It does **not** silently resurrect bundled content. An operator may deliberately return `CONTENT_SOURCE=bundled` as an emergency static fallback, but that re-exposes the bundled snapshot and is not a database rollback. Assess archived/removed content before doing that.

## API reference

All errors: `{error:{code,message,fields}}`, no SQL/credentials. JSON metadata only, max 1 MiB. Mutation bodies require `expected_revision` from the loaded database workspace; actor identity is server-derived.

- `GET /api/content-status`: public source and adapter/storage availability only; no DB query or health claim.
- `GET /api/public/snapshot`: published, whitelisted data only when MySQL public mode is selected; 503 until first publication or when unavailable.
- `GET /api/admin/snapshot`: authenticated canonical draft workspace and revision.
- `PUT /api/admin/snapshot`: `{data,expected_revision}`, atomic draft save.
- `POST /api/admin/snapshot/publish`: `{expected_revision}`, atomic workspace publication.
- `POST /api/admin/documents/:id/review-link`: `{url,expected_revision}`, exact-URL review attestation.
- `GET /api/admin/{staff-categories,staff,announcements,committees,meetings}[/:id]`: private reads; collections use bounded `limit`/`cursor` and deterministic ID order.
- `POST` collection / `PATCH` item: `{record,expected_revision}` creates/updates drafts. Mutations return the full canonical workspace and revision in `{data: ...}`, not just the individual row; this preserves all remapped identifiers. Status transitions remain server-controlled. Category/committee removal is intentionally unsupported.
- `POST` item `/archive` or `/restore`: saves a draft status change, never implicit public deletion.
- Individual item `/publish` returns `409 WORKSPACE_PUBLICATION_REQUIRED`; it never publishes unrelated drafts silently. Use the explicit workspace operation.
- Upload/file-transfer routes remain unavailable; unknown APIs return real JSON 404, not SPA HTML.

## File storage is a separate decision

Do not save runtime uploads in the application's code, `public/`, local uploads folders or deployment filesystem. This implementation stores references and metadata only and accepts no PDF/image bytes. The existing supported small-file database workflow is limited to 2 MB before encoding; the reviewed 30–50 MB workflow needs a separately approved durable service, authentication/private access, transfer verification, size/type controls, retries, retention and hosting validation. No provider has been selected or provisioned.

Existing public PDFs cannot be made private merely by archiving their metadata. Private new drafts must use an access-controlled service, not guessable public links. Contact delivery, newsletters, external enrollment/donation forms, student data and unrelated page content are unchanged and not newly persisted by this work.

## Offline verification and remaining limits

Run `npm test`, `npm run build`, and `npm audit`. Tests include real local HTTP requests, strict validation, private-route locking, role/origin checks, payload limits, redaction, draft/public separation, conflicts, rollback, immutable file references, migration-ledger behavior, source-link preservation and public mapping. The MySQL protocol fake does **not** execute SQL against a MySQL engine or verify the hosting network, grants, TLS, SQL mode, indexes, backups, quotas, proxy headers, restart behavior, performance or real identity provider. Those remain GoDaddy acceptance checks. The app has not been deployed.

## Reference documents for the GoDaddy tools

Read the latest GoDaddy-owned repository guidance before making platform-specific connection changes:
- https://github.com/godaddy/nodejs-hosting-agent-skill/blob/main/skills/godaddy-nodejs-hosting/SKILL.md
- https://github.com/godaddy/nodejs-hosting-agent-skill/blob/main/skills/godaddy-nodejs-hosting/contract.md
- https://github.com/godaddy/nodejs-hosting-agent-skill/blob/main/skills/godaddy-nodejs-hosting/examples.md

This is a custom Node/MySQL integration, not an App Builder Supabase connection or Push-to-Supabase workflow.
