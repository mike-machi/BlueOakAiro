# Blue Oak — pre-installation readiness report

Audit date: December 8, 2026. Scope: local source, build, tests, source ZIP,
clean offline install and local production HTTP behavior. **No deployment, provider
connection, real database operation, Google setup or live Admin enablement occurred.**

## Decision

**NO-GO for final handoff as a functioning authenticated CMS or for an irreversible
code/configuration freeze. Conditional GO for an isolated, non-public hosting trial
only, with the limitations below understood and a tested replacement/rollback path.**

The app builds and packages successfully. That does not make its deliberately
unfinished authentication, upload and contact-delivery features operational.
Given the owner's warning about reduced control after installation, do not rely on
the GoDaddy AI tool to design or complete these features after the final handoff.

This report authorizes no feature implementation or service setup. The school owns
the future Google OAuth application but has explicitly deferred creating/linking it.
Production hostname: `blueoakcharterschool.org`. Staging address is pending hosting
provisioning. HTTPS/canonical redirects and callback registration are unverified.

## 1. Finish or explicitly resolve BEFORE final handoff

### P0 — confirm a reversible operating model

Before treating any installation as final, obtain and demonstrate the actual way to:

- Replace/redeploy application source and its lockfile without losing database data.
- Set/change server-only environment values and restart the Node process.
- Run controlled one-off migration/import commands, or approve an equivalent supported
  operator workflow. Migration-on-start exists; **import-on-start does not**.
- Export/back up and restore the real database, and preserve durable files separately.
- Retain a known-good source package, record its checksum and restore an earlier release.
- Read redacted startup/application logs and determine a failed deployment's state.

These are account/product-specific acceptance requirements, not capabilities proven
by this local audit. If any cannot be demonstrated, stop before an irreversible
handoff. An AI conversation alone is not a verified update/restore mechanism.
A code rollback does not undo database changes. Switching to bundled content is not
a database rollback and may re-expose old content.

### P0 — implement Google login/session/approval code before calling this a live CMS

Evidence: `server/auth-adapter.mjs:1–10`; `server.mjs:44–67`;
`server/content-api.mjs:68–76`; `src/admin/components/AdminShell.tsx:96–132`.

- The live authorizer remains undefined. All private database reads/writes stay locked.
- The three inspected Google start/callback/session paths return JSON 404 locally.
- No real session store, login/logout UX, account-enrollment workflow or revocation
  service is implemented. The isolated Admin policy is not a session implementation.
- Generated serverless files would not automatically run on this standalone Node
  server. Authentication routing must precede the content API's `/api/*` dispatcher
  and be available in production as well as development.
- Complete the supported integration review, code and local tests under a separate
  implementation scope. Then perform real-account staging acceptance before activation.
  If the supported approach cannot meet the requirements, report the blocker rather
  than hand-roll an alternative or change hosts silently.

Follow `GOOGLE_OAUTH_IMPLEMENTATION_PLAN.md` and
`AUTHENTICATION_ACCEPTANCE_CHECKLIST.md`. Keep one explicitly approved Admin level
for school and non-school Google identities. No domain-wide or first-user approval.
**Do not invoke OAuth setup, request credentials or create/link a Google app now.**

The staging address is needed for real configuration/testing, not a reason to mistake
missing application code for a future environment switch. If possible, provision the
isolated hosting target to obtain its address without freezing the final app. If the
host requires an upload first, treat it as a provisional non-public trial, and prove
that a later package can replace it before handing over control.

### P0 — correct the contact form before public launch

Evidence: `src/pages/ContactPage.tsx:100–104, 169–178`.
The submit handler only prevents the default action and sets local React state. It
transmits no message but displays **“Message Sent!”** and promises a response.

Implement and verify a real server-side delivery service, or replace/disable the form
with honest phone/email contact actions. Delivery credentials are not the only missing
piece: an endpoint, validation, abuse controls, error handling and truthful success
states are needed. No delivery provider was chosen or contacted in this audit.

### P0 for document completeness — resolve missing historical PDFs

An independent source-literal existence scan confirmed **572 unique missing
`/docs/archive/` paths**, with no other missing literal image/document paths in that
scan. This is pre-existing missing content, not asset loss caused by the packager.

The seed retains 600 unique archive URLs / 615 attachment entries. It also retains
85 date-review items and two proposed meeting merges. No source URLs were discarded.
Restore authoritative files at their intended paths or obtain approval for explicit
unavailable/archival handling; do not delete metadata or auto-approve broken links.
If file replacement after installation will be difficult, restore them here before
freezing the package. Authenticated document-link review and publication still follow.

### P0 if uploads are required at launch — implement durable file storage/transfer

Evidence: `server/content-api.mjs:76`; `src/admin/components/MeetingEditor.tsx`;
`src/admin/components/StaffEditor.tsx`; the handoff's file-storage section.

PDF selection inspects metadata only; photo fields accept existing paths/URLs. No PDF
or photo bytes are uploaded. Document upload endpoints remain unavailable. The proposed
large-PDF workflow requires a separately approved durable service and tested transfer,
private draft access, validation, version/replacement, retries and publication behavior.
Do not use the deployment filesystem as storage. Existing public file URLs are not made
private by archiving metadata.

Either finish this integration before final handoff or explicitly accept an
existing-hosted-links-only launch with a workable process to add files outside this app.
Do not present metadata inspection as a successful upload. No service was selected here.

### P1 — settle what school staff must be able to change without source edits

Evidence: `src/admin/components/AdminShell.tsx` navigation;
`src/admin/data/PreviewProvider.tsx:62–83`; `src/lib/PublicContentProvider.tsx`.

Current editors cover staff/categories, announcements and committee meetings/documents,
with guarded MySQL draft/review/publication controls. They are not an all-pages CMS.
Contact copy, much public-page prose, calendar/embed configuration, navigation and
other page-local constants still require source changes. If these need ordinary staff
editing after installation, that scope needs code before configuration/source control
becomes constrained; do not promise the existing Admin screens provide it.

Preview edits are session-only until authorized database load/save is implemented and
used. Old browser drafts are preserved/read for recovery, not automatically written or
synchronized. Refresh/leaving can discard unsaved session work. Downloading preview
JSON is not publication. No permanent-delete capability was added.

## 2. Known engineering follow-ups before release freeze

- **Broken optional diagnostic:** `node scripts/site-readiness-audit.mjs` failed with
  `ReferenceError: require is not defined` when its transpile-and-evaluate helper
  (`:24–27`) encountered a relative TypeScript import. It did not refresh the old
  `docs/site-asset-inventory.json`. Repair/test this diagnostic before relying on it;
  it is not a runtime build failure. This audit used a separate literal existence
  scan, seed comparison and full byte checks rather than reporting the stale file
  as current evidence.
- **Public route/legacy URL acceptance:** the server provides SPA deep links and real
  static/API 404s, but the React catch-all still shows a generic page-being-built screen.
  Verify the intended not-found experience and approve an old-to-new URL redirect map
  for the existing site before DNS cutover. Do not infer successful React rendering
  or a real page merely from an HTTP 200.
- **Dependency security review:** no fresh online advisory scan was run in this
  no-external-service audit. Run the vulnerability review and address applicable
  findings before release; successful builds/tests are not a security certification.
- **Browser/accessibility/interaction acceptance remains open:** mobile navigation,
  keyboard/focus behavior, actual PDF rendering/downloads, school Calendar/Maps/forms,
  links, contact behavior and third-party embeds need real-browser checks. The current
  calendar source is school-specific; the old report's US-Holidays finding is no
  longer current. Remote availability/permissions were not tested.
- **Performance warning:** production build succeeds but warns about the approximately
  1,225.50 kB main JS chunk (338.33 kB gzip). Further route/PDF loading optimization
  merits review, but the warning alone is not a failed build.
- Do not reopen the eight photos, three emails, fifteen biographies or additional
  extensions the owner explicitly deferred in `STAFF_DIRECTORY_HANDOFF.md` as new
  mandatory blockers. Preserve approved staff data and assets.

## 3. What genuinely waits for GoDaddy / school configuration

Do not assume hosting defaults or preview/publish isolation. Verify on the actual plan:

| Item | Required action / safe starting point |
| --- | --- |
| Runtime/build | Use a Node version compatible with locked dependencies. Local verification used Node 22.22.2 / npm 10.9.7. Production dependencies include the build tools intentionally. |
| Commands | Install `npm ci --omit=dev`; build `npm run build`; start `npm start`. Test on the actual host, including native/platform dependencies. |
| Port/proxy | Use hosting-provided `PORT`; app binds `0.0.0.0`. Confirm HTTPS termination, proxy behavior, timeouts and the observed client IP before changing trust or rate limits. |
| Public source | Start with `CONTENT_SOURCE=bundled`. Do not select MySQL before an approved published snapshot exists. |
| Migrations | Start with `MYSQL_MIGRATE_ON_START=false`. Apply deliberately against the verified target; migration-on-start is a controlled fallback, not an import mechanism. |
| Database | Securely set all five `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` values when ready. Verify MySQL version, grants, quota, backups and restoration. Never expose credentials as `VITE_*`. |
| Connection security | Confirm host networking/TLS requirements. `MYSQL_TLS=platform` does not assert encrypted transport. Use verified TLS/CA settings where required; never bypass certificate verification. Default pool limit is 4; confirm actual allowance. |
| Isolation | Establish a genuinely separate non-production app/database and confirm it does not mutate production. A preview label is not evidence of isolation. |
| Origin | Set `APP_ORIGIN` to the exact deployed HTTPS origin for future authenticated writes. Production hostname is confirmed, but HTTPS/canonical host behavior must be checked. No guessed staging URL. |
| Document links | Set exact `DOCUMENT_ALLOWED_HOSTS` only for approved external PDF hosts; no arbitrary wildcard destination approval. |
| OAuth | School-owned Google app, creation/linking explicitly deferred. After later authorization, configure exact supported callback URIs and server-only credentials; perform real account/session tests. No auth environment switch exists today. |
| Operations | Establish command execution, environment updates/restart, logs, backups, source replacement and rollback before relying on the hosted tool. |

Follow the detailed commands in `GODADDY_MYSQL_HANDOFF.md`:

1. Confirm the isolated target, backups and connection settings.
2. Explicitly migrate, then run `mysql:check` (status endpoint alone does not check DB).
3. Review reconciliation/missing-file/date items and import drafts with explicit flags.
4. Complete real authentication and document review acceptance under the approved scope.
5. Test draft save/conflicts, archive/restore and explicit whole-workspace publication.
6. Verify the public published projection; then approve `CONTENT_SOURCE=mysql` cutover.
7. Conduct browser/operational acceptance, verify production rollback and only then
   approve public/DNS cutover. No DNS or production change is authorized by this report.

## 4. Completed local verification

| Check | Result and limit |
| --- | --- |
| Working tree at start | Clean; source/configuration/dependencies remained unchanged during inspection. |
| `npm test` | **101 tests passed:** 28 authorization, 43 MySQL preparation, 10 hosting, 12 Admin readiness, 8 testimonials. No failures/skips. MySQL tests do not use a live engine. |
| `npm run build` | Passed TypeScript and production Vite build, with chunk-size warning above. |
| `npm run package:deploy` | Audit candidate: 91,791,522 bytes (91.79 MB), below strict 100,000,000-byte limit. This measurement preceded adding this report; final candidate metadata is recorded separately under `artifacts/`. |
| ZIP inspection | CRC, required server/migration/seed/build files, path safety, unique members, expected exclusions and sanitized `.npmrc` passed. Filename checks are not an exhaustive secret-content audit. |
| Asset restoration | All 52 deduplication entries restored. All **269 public files** matched both restored source assets and built public assets byte-for-byte. |
| Clean extracted install | `npm ci --omit=dev --offline --no-audit --no-fund` passed from local cache: 141 packages. Not proof of GoDaddy registry/network compatibility. |
| Extracted build/tests | Production build passed; same 101 tests passed after clean install. |
| Extracted production CLI | `node server.mjs` (the `npm start` entry) started on configured `PORT` with bundled content and locked services. Process stopped after test. |
| Seed consistency | Regenerated source export matched shipped seed, excluding export timestamp. No DB was contacted. |
| Local HTTP | Public/admin SPA paths 200; unknown auth APIs 404; locked private snapshot 503; bundled public snapshot API 503 as designed; dotfiles/source and missing PDF 404; PDF byte range and bundled worker checks passed. Not React/browser acceptance. |
| Status | `source: bundled`, `authentication_configured: false`, `uploads_enabled: false`. Not a database health check. |

A read-only parallel reviewer could not access sandbox files. Its attempted review
provided no findings; the source inspection and checks above were performed directly.
No live database, real identity, email delivery, upload storage, GoDaddy account/network,
TLS configuration, security advisory service, or DNS was exercised.

## 5. Exact handoff instruction for the hosting operator / AI tool

> Treat this as a provisional hosting trial, NOT a complete CMS or approved public
> launch. Read this report, `GODADDY_MYSQL_HANDOFF.md`, the Google OAuth plan and the
> authentication checklist first. Keep bundled public content, migration-on-start
> false, auth adapter locked and uploads unavailable. Install from the prepared
> source ZIP, preserving `deploy-assets.json` and restoration scripts; do not upload
> only `dist`. Securely supply only approved server environment values. Confirm the
> separate staging address/database, command execution, environment/restart controls,
> logs, source replacement and rollback. Do not connect Google, approve accounts,
> migrate/import/publish, enable uploads, switch to MySQL public reads or change DNS
> without the corresponding explicit approval. Report unsupported controls or code
> requirements instead of removing gates, adding public import endpoints, writing
> runtime uploads to the deployment disk or treating browser flags as authorization.

## Bottom line

There is worthwhile work left **here**, not merely on GoDaddy. Resolve the prioritized
code gaps and operational contract before final handoff. A controlled hosting trial
can obtain missing environment facts, but must remain replaceable and must not be
mistaken for final application readiness.
