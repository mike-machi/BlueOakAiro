# Blue Oak admin readiness — historical Phases A and B

> **Superseded for database integration (December 8, 2026).** The baseline notes below describe the earlier disconnected-only implementation. The approved target is now GoDaddy Managed MySQL, not Supabase. Server API/repository/migration files and guarded UI adapters have since been implemented. Read `../GODADDY_MYSQL_HANDOFF.md` for the current architecture, commands, security gates, import review and acceptance limits. Supabase setup/Push instructions below are historical, not instructions to follow. No live database, authentication provider or upload service has been connected.

## Scope and current operating mode

This implementation prepares the admin interface and integration boundaries only.
It does not connect Supabase, create database tables, configure authentication,
activate document uploads, deploy the site, or change DNS/public-site data sources.

The four existing routes remain:

- `/admin`: overview, live session counts, disconnected state, original-draft recovery.
- `/admin/staff`: directory editing, categories/order, preview/archive/restore.
- `/admin/announcements`: news editing, date/category/pin controls, preview/archive/restore.
- `/admin/meetings`: actual meetings with multiple classified attachments.

### The meaning of statuses

- **Published snapshot**: imported bundled content as it existed before this session.
  This is not a claim that a database is connected or that a link was verified.
- **Preview draft**: recovered local work or edits in the current in-memory session.
- **Archived in preview**: excluded from active preview lists; reversible as a draft.

Saving, pinning, reordering, archiving, and restoring never change the public site.
Publishing is disabled and the disconnected repository rejects publish requests.
There are no working upload, authentication, or content-write HTTP endpoints.

## Preview session and legacy data

`PreviewProvider` owns one in-memory snapshot shared across admin routes. Data access
is isolated from editor components. `preview-service.ts` supplies validated seeds,
a clone-safe memory repository contract implementation, and blocked publish/upload
adapters. A future production adapter must preserve these semantics while replacing
in-memory operations with authenticated same-origin API calls.

Entering the portal reads these legacy keys without writing, deleting, or clearing them:

- `admin_staff_data`
- `admin_announcements_data`
- `admin_meetings_data`

Valid legacy work loads as draft content. Malformed/unsupported data falls back to
bundled content and produces a warning. Exact original strings remain available
as individual recovery downloads, including malformed JSON. A browser that blocks
storage access produces a warning rather than a false statement that no drafts exist.

New edits are not persisted to localStorage, IndexedDB, a filesystem, or a database.
They survive navigation between admin sections while the provider remains mounted,
but do not survive refresh or leaving the admin application. A before-unload warning
is registered after session edits. Opening the public site from the toolbar uses a
new tab so it does not intentionally discard the admin session.

**Backup preview** downloads a versioned JSON review/recovery artifact. It is not
publishing and there is no automated backup re-import in this phase. Migration must
explicitly reconcile this artifact and preserved originals. File bytes are never
included. Backups can contain staff contact data and should be handled appropriately.

## Staff and announcements

Staff keeps category associations and the existing fields: name, title, email,
biography, photo URL, credentials, joined year, phone extension, and display order.
Category create/rename/reorder does not delete existing people. Permanent deletion
is intentionally absent. Staff editing and reordering produce preview drafts.

Announcements keep title, description, posting date, category, optional link,
and pinned state. Lists sort pinned items first and then newest posting date.
Dates are date-only strings; approval of a future scheduled-publishing feature is
separate from entering a display date. No scheduled task currently runs.

URLs are restricted to HTTPS or root-relative paths; protocol-relative, executable,
and backslash-based paths are rejected. Rendering uses React text escaping, not HTML
insertion. These client validations are usability measures, not security boundaries;
production must independently validate every field server-side.

## Meeting workflow

All four current committees are available: BOCC, BOFC, BOPC, BOFaC.
Actual date-only meeting records are separate from attachments. July–June fiscal
years are derived from dates. Monthly placeholders never become database meeting rows.
Meetings on the same committee/date may be separate if explicitly distinguished by
a note (e.g. special meeting). Identical active committee/date/note records are blocked.

Each attachment has its own identifier, type (agenda/minutes/packet), title,
optional packet part, order, status, existing URL or selected-file metadata, and
version snapshot. Multiple packet parts are supported. Attachments can be reordered,
archived, and restored in the preview editor. Duplicate unnumbered types are warned
about without preventing legitimate distinct documents.

The seed includes existing historical archive metadata and preserves packet parts.
The original `archived-meetings.ts` states that many older PDF assets were removed.
Those existing links are not verified or repaired by this phase. They must be checked
during migration; do not bulk certify imported records as upload-verified.

### File selection is inspection, not uploading

File selection checks ONLY filename, browser-reported MIME type, and size. No bytes
are read, encoded, copied, uploaded, or stored. The preview shows `not_uploaded`.
A selected file cannot also claim an existing hosted URL. All selected-file metadata
is session-only and a backup cannot restore access to the actual local file.

The proposed 50 MiB per-file ceiling is a review setting, not a validated production
limit or proof of a PDF's contents. A future implementation needs server-side type
validation, safe-name/key generation, abuse checks, authorization, and transfer checks.
There are no simulated upload success states or progress bars.

### Large-file integration boundary

The builder's supported standard runtime upload path stores small files in database
records, with a 2 MB pre-encoding limit. It does not provide the proposed 30 MB
workflow as a drop-in feature. Never write user uploads into the application's own
deployment filesystem or `public/` directory. Do not route a large base64 PDF through
ordinary JSON content CRUD endpoints.

Dedicated storage remains an architectural candidate requiring separate support,
security, size, retry, retention, and hosting validation. This phase neither selects
nor provisions that integration. A single-admin-login experience is the target, not
a promise that a provider integration is already available.

Replacement versions, upload completion verification, orphan cleanup, download
permission enforcement, and real audit history are production requirements documented
below. They are not simulated as completed features in this disconnected UI.

## Future schema blueprint (not executable DDL)

No `src/db/schema.ts` or migration is created in this phase. After separate connection
approval, express schema evolution in that file and use the platform's Push to
Supabase flow. Do not run raw DDL, migrations, or dashboard SQL as a shortcut.

All entities should have an identifier and created/updated timestamps. Content rows
should also have an optimistic-concurrency revision and actor fields where applicable.
Use database-assigned integer identifiers plus an explicit unique legacy key for
migration. The UI currently uses string identifiers; the production DTO adapter must
map database IDs consistently to strings and maintain legacy-to-database lookup tables.
Never treat a name, category index, or filename as a durable production primary key.

| Entity            | Proposed columns and relationships                                                                                                                                                                   |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| staff_categories  | id, legacy_key, name, description, sort_order                                                                                                                                                        |
| staff_members     | id, legacy_key, category_id FK, name, title, bio, email, image_reference, credentials, joined_year, phone_ext, sort_order, status, revision                                                          |
| announcements     | id, legacy_key, title, description, posting_date DATE, category, link, pinned, status, revision                                                                                                      |
| committees        | id, legacy_key, abbreviation unique, name, schedule, sort_order                                                                                                                                      |
| meetings          | id, legacy_key, committee_id FK, meeting_date DATE, note, status, revision                                                                                                                           |
| documents         | id, legacy_key, meeting_id FK, type, title, packet_part nullable, sort_order, status, current_version_id, revision                                                                                   |
| document_versions | id, document_id FK, version_number, external reference OR supported stored-file reference (decision gated), original_filename, size_bytes, content_type, verification_state, uploaded_by, created_at |
| activity_log      | id, actor_id, action, entity_type, entity_id, revision, redacted change summary, timestamp                                                                                                           |

Future constraints: nonnegative display order; positive packet parts only for packet
types; valid content status/type/category; positive file sizes; version uniqueness per
document; foreign keys; unique committee abbreviation and legacy keys. Public archive
placement and editorial archive status are different concepts: a historical meeting
may remain published even though it appears under an older fiscal year.

Staff DTO mapping is explicit: `joined_year` -> `joinedYear`, `phone_ext` -> `phoneExt`;
announcement `posting_date` -> `date`. Publish adapters must validate and translate
these names, not pass the component object straight through to a database insert.

## Planned API contract (no routes activated)

Frontend -> same-origin `/api/*` -> server-only data client -> Supabase.
No browser Supabase SDK, service-role keys, or `VITE_SUPABASE_*` variables.
Do not add environment variables or request secrets until connection is approved.

Collection patterns:

- `GET /api/admin/staff`, `/announcements`, `/committees`, `/meetings`
- `POST /api/admin/staff`, `/announcements`, `/meetings` creates a draft.
- `PATCH /api/admin/{collection}/{id}` updates a draft with expected revision.
- `POST /api/admin/{collection}/{id}/archive` and `/restore` change editorial status.
- `POST /api/admin/{collection}/{id}/publish` validates and publishes explicitly.
- `GET/POST/PATCH /api/admin/staff-categories[...]` for category operations.
- `GET /api/public/staff`, `/announcements`, `/meetings` return published views only.

List queries should support scoped filters, bounded page size, and deterministic
pagination. Draft saves must not make future-dated postings publicly visible as an
implicit side effect. Public reads must omit private drafts, administrative contacts,
raw actor details, internal file references, and unpublished versions.

An illustrative draft request (future contract):

```json
{
  "expected_revision": 3,
  "title": "September council meeting",
  "meeting_date": "2026-09-15",
  "committee_id": "1",
  "status": "draft"
}
```

Successful responses return the canonical saved record, new revision, and timestamp.
Errors use `{ "error": { "code": "...", "message": "...", "fields": {} } }`.
Expected statuses: 400 invalid input, 401 unauthenticated, 403 forbidden, 404 not found,
409 revision conflict, 413 rejected size, 429 rate limited, 503 integration unavailable.
The server derives actor identity and allowed status transitions; never trust those
from client payloads. Reject unknown fields and oversized metadata requests.

### Upload and publishing contract — validation gate

The shared future upload interface describes an intent (meeting, type, filename,
content type, size) and an expiring receipt. Its disconnected implementation rejects
all requests. It contains no working upload URL, transfer method, or storage credential.

A future approved service would need a separate intent/transfer/verify lifecycle.
Production publication must verify every active attachment, the current version,
actual transfer completion, file existence, authorized destination, and parent meeting
state. Empty/pending attachments cannot become public links. Bulk publishing should
be atomic where required; failed metadata writes after transfer need reconciliation.
Retries need idempotency keys. Replacements create immutable new versions and retain
the previous published version until the replacement is verified and approved.

Do not implement this interface by bypassing the hosting/storage validation gate.

## Security and sharing decisions before live connection

Proposed scope: explicitly approved school administrators manage all three sections;
public visitors read only published content. Confirm this sharing model before
creating user-specific tables or access policies. Role-scoped committee editing is a
future option, not included silently.

Production requirements:

1. Choose and approve authentication; disable public administrator self-registration.
2. Validate session and authorization on EVERY write and private read server-side.
3. Use secure, HttpOnly session cookies, appropriate SameSite/CSRF protection, origin
   checks, bounded payloads, rate limiting, and safe error/log redaction.
4. Database access is server-mediated. RLS is enabled; app-only service-role tables
   need no permissive public policies. Do not add USING(true) to make access work.
5. Private drafts require real storage/download access enforcement, not hidden links.
6. Validate URLs server-side; do not fetch arbitrary user-supplied URLs (SSRF risk).
7. Log actions without copying secrets or private file contents into audit messages.
8. Test unknown-user, revoked-user, expired-session, and concurrent-edit scenarios.

The current preview is deliberately labelled **not secured**. It must not be launched
as a production admin portal without the above controls. It cannot modify public
content in its current mode, and must not contain confidential information.

## GoDaddy validation and migration gates

### Phase C — separately approve infrastructure validation

- Confirm exact Node.js product, runtime version, build/start commands, assigned port,
  SPA fallback, `/api/*` routing, TLS, cookie origin, environment-secret management.
- Validate a supported durable document service and max request size/timeouts.
- Test a representative 30 MB PDF, proposed 50 MiB ceiling, interrupted transfer,
  retry, duplicate submit, storage-outage, and unauthorized download cases.
- Determine retention/version policy, quotas/cost, backup/restore responsibility.
- Confirm supported production handler architecture. Vite is a development server,
  not the assumed GoDaddy production server; no production start script is added yet.

### Phase D — separately approve connections and implementation

- Connect Supabase through the platform flow; confirm content sharing and auth.
- Author schema and apply via Push to Supabase; implement actual server API handlers.
- Add typed frontend API adapter and replace preview services deliberately.
- Implement only the upload solution that passed the separate support/security gate.
- Keep drafts private; test publish/unpublish/archive and revision conflicts.

### Phase E — separately approve migration and launch

- Export legacy originals and session review backups before switching providers.
- Inventory existing faculty, announcements, meetings, archive parts, and URLs.
- Resolve duplicate/invalid dates and assign stable legacy-to-database IDs.
- Verify PDF assets independently; older archive links are known to need review.
- Preserve working old URLs or prepare a reviewed redirect map; do not assume every
  imported link has a file behind it.
- Import to staging; reconcile counts, metadata, order, packet parts, and permissions.
- Verify public reads use published content and outages do not silently fall back to
  stale bundled content after launch.
- Test backups and rollback; keep WordPress available until cutover is approved.
- Deploy/DNS/cutover only after explicit launch approval.

## Local verification

`npm run build` checks the TypeScript application and production bundle.
Run the standalone pure-service tests without adding dependencies:

```sh
node --input-type=module -e "import {build} from 'esbuild'; await build({entryPoints:['scripts/admin-readiness.test.ts'],bundle:true,platform:'node',format:'esm',outfile:'/tmp/blue-oak-admin-tests.mjs'});"
node --test /tmp/blue-oak-admin-tests.mjs
```

Browser verification should cover all four admin URLs, mobile overflow, dark mode and
portal dialogs, legacy draft recovery, cancel/edit/archive/restore/order controls,
metadata-only file selection, disabled publishing/upload, backups, and public-page
isolation. A successful HTTP response alone is not a completed visual/browser test.
