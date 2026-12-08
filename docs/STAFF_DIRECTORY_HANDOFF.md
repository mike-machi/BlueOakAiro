# Staff directory — approved content and future MySQL handoff

Recorded December 8, 2026. The owner approved deferring the remaining optional staff content. This record covers the current app and prepared installation content; no live database import or publication has been performed.

## Authoritative files and current app behavior

- `src/data/staff.ts`: 36 active profiles in seven categories; the public bundled directory reads this through `PublicContentProvider`.
- `src/data/archived-staff.ts`: seven departed profiles preserved with their stable IDs, not shown publicly.
- `src/admin/data/preview-service.ts`: creates fresh editorial content from the same bundled source, including archived staff. Existing disconnected browser drafts are separate and are not authoritative installation content.
- `server/mysql/bundled-seed.json`: complete reconciled initial-import proposal, with 43 staff records (36 active, seven archived), plus the rest of the structured workspace and mandatory `migration_review`.
- `src/lib/public-content-views.ts`: maps a future published MySQL snapshot into the directory and excludes archived staff.
- `public/images/staff/`: local portrait assets, copied into the build and shipped in the source deployment package. MySQL stores path references; it does not store these image bytes.
- `tests/mysql-staff-roster.test.mjs`: checks roster, stable IDs, grades, approved contacts, shared extensions, photos, source/import agreement, deferred fields and public projection.

The current app uses `CONTENT_SOURCE=bundled`. Staff details show recorded extensions; missing optional fields remain blank or use the existing initials/biography fallback. This is the existing custom Node/MySQL integration, not a new database-provider setup. The future database is the hosting-provided MySQL service, accessed only by the app server, not embedded in the browser.

## Completed and approved

- 36 active staff; seven departed identities retained as archived, never permanently deleted.
- Nine incoming profiles, the approved grade assignments and Brittany Simons name change are included. Brittany's original stable record ID is preserved.
- Kellie Machi's approved title and full biography are preserved. Elizabeth Nail's MS credential and corresponding biography correction are included.
- MaryJo Cummiskey's supplied email and Cristina Solis-Herrera's approved email are included. Other missing emails were not guessed.
- All 12 published extensions are included, including shared assignments:

| Staff member | Extension |
| --- | --- |
| Sarah Eblin | 2024 |
| Cristina Solis-Herrera | 2049 (shared) |
| Michelle Breeze | 2049 (shared) |
| Maggie Buckley | 2006 |
| Kellie Machi | 2037 |
| Kelley Chandler | 2002 |
| Kayla Mahanay | 2007 (shared) |
| Luis Ortega | 2050 |
| Ashley Angel | 2011 |
| Natalie Wren | 2007 (shared) |
| Kathy Maddox | 2039 (shared) |
| Gigi Mettler | 2039 (shared) |

### Five portrait updates

| Staff member | Action | Path stored in prepared content |
| --- | --- | --- |
| Sarah Garcia | Added missing portrait | `/images/staff/Sarah-Garcia.jpg` |
| Hannah Hughes | Added missing portrait | `/images/staff/Hannah-Hughes.jpg` |
| Emma Todd | Added missing portrait | `/images/staff/Emma-Todd.webp` |
| Maggie Buckley | Replaced legacy portrait with current production version | `/images/staff/Maggie-Buckley-2026.jpg` |
| Elizabeth Nail | Replaced legacy portrait with current production version | `/images/staff/Elizabeth-Nail-2026.webp` |

The other 23 existing portraits matched production and were retained. Replacement filenames avoid reusing cached legacy URLs. See `STAFF_PHOTO_REVIEW.md` and `STAFF_PHOTO_REVIEW.json` for comparison evidence and checksums. Legacy files remain available for rollback.

## Intentionally deferred — owner accepted; leave unchanged

These are optional future additions, not failed updates or prerequisites for the approved bundled staff directory. They do not waive unrelated authentication, historical-document, database or publication checks.

### Eight photos

August Miller; MaryJo Cummiskey; Liz Anderson; Rosanne McCulley; Melissa Hardee; Jessica Martin; Jennifer Stough; Eugene Zhidelev.

No production portrait was available during the review. Keep the initials fallback until an approved image is supplied.

### Three email addresses

Melissa Hardee; Jessica Martin; Jennifer Stough.

Do not infer an address from the school's naming pattern. Add only school-confirmed addresses.

### Fifteen biographies

Hannah Hughes; Abigail Segobia; MaryJo Cummiskey; Liz Anderson; Rosanne McCulley; Melissa Hardee; Jessica Martin; Luis Ortega; Natalie Wren; Shawn Von Rotz; Cristina Solis-Herrera; Michelle Breeze; Jennifer Stough; Gigi Mettler; Eugene Zhidelev.

Leave existing empty biographies unchanged. Do not generate biographies or overwrite existing approved copy.

### Other extensions

24 active profiles have no recorded extension. This is not evidence that a number is missing: all 12 published assignments are included. Add further extensions only after school confirmation; shared lines are valid and must not be deduplicated away.

## Future GoDaddy installation and initial import

Follow `GODADDY_MYSQL_HANDOFF.md` for the complete environment, backups, authentication, migration, reconciliation, document-review and publication requirements. Staff approval does not bypass them.

1. Install the latest source package, including this document, `server/mysql/bundled-seed.json`, all portrait assets, scripts and the generated asset-restoration manifest. Keep `CONTENT_SOURCE=bundled` and automatic migrations off initially. Build and verify the bundled staff directory first; these updates do not require MySQL to be visible.
2. Use a separately verified non-production database for acceptance work. Inspect hosting-provided server-only connection variables securely and verify backups and the actual target. Preview and production may share a database; do not assume isolation.
3. Deliberately apply the shipped schema and check it using the commands in the main handoff. No schema change is needed specifically for these staff updates: existing staff fields include `image`, `phoneExt`, stable legacy identity, and editorial status.
4. Review the complete seed's `migration_review`, including existing historical-document/date issues. Do not replace the workspace with a staff-only payload or delete unrelated records to bypass publication gates.
5. Only when ready, run the existing initial draft importer against the verified target:

```sh
npm run mysql:import -- --file server/mysql/bundled-seed.json --actor YOUR_APPROVED_OPERATOR_ID --confirm-shared-database --accept-reconciliation
```

This is an operator-run instruction for later, not a command executed during preparation. It imports drafts, retains archival identities, and does not publish or switch the public source. The importer requires empty content/workspace tables; an identical repeat is idempotent, but a changed import into an occupied workspace is rejected. If content already exists, back up and reconcile through the authenticated draft workflow or a separately reviewed update procedure; do not truncate tables or force a reseed.

6. Complete the approved authentication integration. In authorized drafts, verify all 43 staff records, including the seven archived records; compare the 36 intended public staff, grade assignments, contacts, 12 extensions and five updated image paths. Keep all deferred blanks intact.
7. Confirm portrait files are served from the deployment with the correct content type and visible images; a JSON path or HTTP 200 alone does not prove an image is present. MySQL import does not upload or recreate files.
8. Complete all workspace publication gates, explicitly publish, and only then select `CONTENT_SOURCE=mysql` after approval. Verify archived staff stay hidden and the public directory matches the approved bundled roster, photos and extensions. Draft saves do not publish automatically.

## Refreshing the proposal safely

If approved source content changes before installation, regenerate the proposal without database access:

```sh
npm run content:export --silent -- --reconcile-duplicates --output server/mysql/bundled-seed.json
npm test
npm run build
npm run package:deploy
```

Review the resulting diff and update these notes for any newly approved changes. Do not merge stale browser-recovery exports over the prepared seed. The source ZIP is `artifacts/blue-oak-hosting.zip`; creating it does not deploy the app or import a database.
