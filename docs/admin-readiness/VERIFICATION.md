# Phases A and B — verification results

## Automated results

- `npm run build`: PASS (TypeScript project build and Vite production build).
- `scripts/admin-readiness.test.ts`: 12 tests passed, 0 failed.
- Public content preservation: `git diff --exit-code -- src/data src/pages public` passed.
- Development route HTTP smoke checks: `/`, `/admin`, `/admin/staff`,
  `/admin/announcements`, and `/admin/meetings` returned HTTP 200.
- HTTP smoke checks establish route availability, not browser rendering or interaction correctness.

## Test coverage

1. All four committees, actual meeting dates, unique identifiers, and historical packet parts.
2. Valid legacy staff draft recovery without storage writes, preserving original bytes.
3. Malformed and wrong-shaped draft recovery without deleting originals.
4. Safe fallback and warnings when browser storage is inaccessible.
5. Honoring intentionally empty legacy lists.
6. Legacy meeting-link preservation and invalid-date warnings.
7. Clone-safe in-memory repository operations and blocked publishing.
8. Blocked upload adapter (no simulated upload success).
9. Safe URL protocols and rejection of executable/credential-bearing URLs.
10. Strict dates and July fiscal-year boundaries.
11. PDF metadata checks, including the expected 30 MB file size and proposed 50 MB ceiling.
12. No persistent browser writes, HTTP requests, Supabase connection, or database schema in active admin source.

## Re-run the tests

The project already includes esbuild through Vite. Bundle the TypeScript test for Node:

```sh
node --input-type=module -e "import {build} from 'esbuild'; await build({entryPoints:['scripts/admin-readiness.test.ts'],bundle:true,platform:'node',format:'esm',outfile:'/tmp/blue-oak-admin-tests.mjs'});"
node --test /tmp/blue-oak-admin-tests.mjs
```

## Verification limitations and launch gates

- Browser-level visual and interaction checks were not completed. The available
  Chromium binary cannot start because `libnspr4.so`, `libnss3.so`, and
  `libnssutil3.so` are missing. Do not describe HTTP checks as visual verification.
- Vite reports a non-fatal JavaScript chunk-size warning. Review bundle splitting
  and performance before production launch.
- The dependency installation reported security-audit findings. They were not
  automatically remediated; audit and assess dependencies before production launch.
- Authentication, authorization, database access, file transfer, and live publishing
  are intentionally not activated or tested in Phases A/B.
- The preview is not a secured production admin area. Do not enter private content.
- New preview edits are in-memory only. Download a preview backup before refreshing
  or leaving the portal; original browser-local drafts remain untouched.
- Historical document metadata includes pre-existing links whose PDF files may be
  missing. File availability, migration and redirects remain separate launch work.
