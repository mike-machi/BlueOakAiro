# MySQL preparation — local verification

Date: December 8, 2026. This is an offline preparation record, not production sign-off.

## Passed in the working project

- 43 MySQL/API/model/migration/adapter/staff tests: passed (including add/clear of optional PATCH fields, approved roster, shared extensions, portrait assets, deferred fields, public projection and rendered extension labels).
- Total: 65 tests across the three suites, all passed.
- 10 existing hosting tests: passed.
- 12 existing admin data/recovery regressions: passed.
- TypeScript and production Vite build: passed.
- `npm audit`: zero known vulnerabilities at verification time; not a security certification.
- Build requirements moved into production dependencies; server-only `mysql2` added. Unused Drizzle/PGlite packages removed.
- Safe defaults: bundled public content, no automatic content import, migrations opt-in, undefined authentication adapter, private API access locked, uploads unavailable.
- Prepared seed: 7 staff categories, 43 staff records (36 active and seven archived), 4 announcements, 4 committees, 256 meetings, 615 attachment entries, all 600 unique source archive URLs retained.
- Staff refresh: all 12 published extensions, including shared lines, and all five portrait changes agree between the bundled app, fresh export and prepared import. Public expanded profiles now display recorded extensions.
- Accepted deferrals: eight missing portraits, three missing emails, 15 missing biographies and confirmation of any additional extensions. These stay blank; no content was invented. See `STAFF_DIRECTORY_HANDOFF.md` for the owner-approved deferral list and future import checklist.
- The latest staff refresh reran the working-project tests/build and offline export comparison. The full-install checks below describe the earlier preparation run; clean installation and live GoDaddy acceptance have not been repeated as part of this refresh.
- Reconciliation review: 2 merged meeting identities and 85 date-normalization/review entries. No date, URL, PDF or document content has been independently certified.
- 572 referenced local document URLs lack an asset in this project. Their metadata is preserved; their missing files have not been invented or restored.

## Original full-install packaging checks (earlier preparation run)

- Deployment ZIP integrity/CRC, safe path/exclusion rules and required backend/SQL/handoff files: passed.
- ZIP contains a generated registry-only `.npmrc`, not copied local npm credentials: passed.
- Clean ZIP extraction followed by `NODE_ENV=production npm ci --omit=dev` and a production build: passed.
- Tests rerun from the extracted project: passed.
- Actual Node production startup on a separate custom port: passed.
- Default bundled status, locked admin API, SPA deep routes, unknown JSON API 404, and source/.env protections: passed.
- Real bundled PDF byte-range serving and matching local PDF worker serving: passed.
- Intentional MySQL mode with all DB variables removed: returned an unavailable response, not bundled or private data; no database connection occurred.
- SHA-256 comparison of all 264 original public assets against working, extracted/restored and built copies: passed, byte-for-byte.
- Package remains below the strict 100,000,000-byte cap (approximately 91.04 MB); 52 duplicate asset paths are restored losslessly at build time.

The final ZIP is refreshed to include this verification record. This reproduction checks generic Node installation/startup, not the actual GoDaddy infrastructure.

## Staff handoff refresh verification — December 8, 2026

- Fresh offline export matches the complete prepared import; refreshing the seed changes its export timestamp only, not approved content.
- Working-project tests: 65 passed (43 MySQL/content/staff, 10 hosting, 12 admin); TypeScript and Vite production build passed.
- Staff details render all 12 recorded extensions and omit absent values. The accepted deferrals remain blank in bundled content, the prepared import and the future public MySQL projection.
- Current deployment ZIP rebuilt below the strict 100,000,000-byte cap (approximately 91.76 MB). ZIP CRC integrity and byte-for-byte inclusion of the current seed, staff sources, extension component, regression tests and handoff notes were verified.
- All 28 active portrait assets, including the five refreshed portraits, were verified in the local build and deployment package (with the package's existing duplicate-asset restoration manifest where applicable).
- `STAFF_DIRECTORY_HANDOFF.md` records approved changes, deferrals and the later GoDaddy draft-import/review/publication sequence. No database connection, migration, import, publication, deployment or DNS change occurred during this refresh.

## Limits and required GoDaddy acceptance

The tests use test-only identities and a MySQL query-protocol fake. They validate application logic, not SQL-engine syntax/behavior, MySQL permissions, TLS, advisory locking under real deployment concurrency, quotas, latency or backup/restore.

No live database connection, SQL migration, data import, authentication-provider setup, upload-storage setup, deployment or DNS change was performed. Authentication and large-document storage still require separate decisions and implementation/acceptance. The current source is preparation, not a ready-to-open production admin service.

The public browser paths have build and data-adapter checks; a real browser/device acceptance pass on GoDaddy remains required. Vite's non-blocking large-chunk warning remains. See `GODADDY_MYSQL_HANDOFF.md` for operating steps, explicit cutover, backup/restore, rate-limit/proxy review and remaining gates.
