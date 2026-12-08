# Blue Oak — Node hosting and GoDaddy MySQL preparation

**Read `INSTALLATION_READINESS_REPORT.md` before installing.** The current decision is conditional GO for an isolated non-public hosting trial, but NO-GO for final handoff as a functioning authenticated CMS or an irreversible code/configuration freeze. The report distinguishes unfinished code from hosting-only configuration and records the fresh package verification.

**Technical handoff: read `GODADDY_MYSQL_HANDOFF.md` next.** It contains the authoritative MySQL setup sequence, security gates, API contract, prepared seed review, remaining decisions and test limitations.

This is a Vite/React single-page application with a Node production server and a server-only mysql2 integration. Existing public source content and assets remain available in default bundled mode. MySQL schema/repository/API and guarded admin/public adapters are prepared, but no live database, authentication provider, upload service, deployment or DNS connection has been configured.

Older static-only audit and verification sections below are retained as history and do not establish current GoDaddy acceptance. Current local verification is recorded in `MYSQL_PREPARATION_VERIFICATION.md`.

## Hosting settings

- Install: `npm ci --omit=dev` for the local reproduction of GoDaddy's production-only install. All packages required by the hosted build are now in `dependencies`; no dev-dependency override is needed.
- Build: `npm run build`.
- Start: `npm start`.
- Environment: set `PORT` to the platform-provided port. Production defaults to 3000;
  development defaults to 5173; Vite preview defaults to 4173. All bind to `0.0.0.0`.
- `PORT` must be an integer from 1 through 65535. Ports are strict: a busy port fails
  rather than silently using a different port.
- Use a Node version supported by the locked dependencies; verification used Node 22.22.2.
- Keep `mysql2` installed at runtime. Vite, TypeScript and the other build tools intentionally remain production dependencies because the host installs production packages before building. Pruning dev dependencies is neither a database setup step nor a way to remove these build dependencies.
- Vite preview remains available, but `npm start` is the actual production server.

## Historical static-only audit against the seven requirements

| Requirement         | Original state                                                                             | Change/result                                                                                                                |
| ------------------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| 1. package.json     | Valid root manifest, `name: app`, semver `version: 0.0.0`; missing main                    | Added `main: server.mjs`; existing name/version preserved                                                                    |
| 2. build/start      | Working TypeScript/Vite build; no production start script                                  | Added `start`; build first restores deduplicated deployment assets                                                           |
| 3. production port  | No production server                                                                       | Node server reads `process.env.PORT`, binds `0.0.0.0`, defaults to 3000                                                      |
| 4. dependencies     | Browser PDF library incorrectly in dev dependencies                                        | Moved `pdfjs-dist` to dependencies; all other runtime dependencies retained; no server runtime packages added                |
| 5. environment      | No secrets or configured external backend services found; PDF worker used a CDN            | Removed CDN dependency by bundling matching local worker; production config reads process.env; secrets excluded from archive |
| 6. Vite             | Dev host already correct; PORT not configured; preview defaults implicit                   | Dev/preview read shared PORT validator; allowed-hosts and existing HMR configuration preserved                               |
| 7. ZIP under 100 MB | Measured ordinary compressed source ZIP: 115,279,808 bytes, even without node_modules/dist | Dedicated exporter omits generated files and stores identical public assets once; hard-fails at 100,000,000 bytes            |

### Environment/security interpretation

Public school-resource hyperlinks, Google map/calendar embeds, donation links, and
social URLs are editorial content, not secret values or configurable backend endpoints.
They are deliberately unchanged to preserve the existing site. The new MySQL module reads the five `DB_*` values from server-side `process.env` only. No real credentials have been configured or included in the ZIP. `.env.example` documents names and safe defaults; database credentials must never be exposed as client-side `VITE_*` variables.
The frontend does not reference `process.env` (which would crash a browser bundle).

## Create the upload ZIP

```sh
npm run package:deploy
```

Output: `artifacts/blue-oak-hosting.zip`. Upload **that ZIP**, not the project directory
or a manually generated ZIP containing node_modules, dist, or .git. No third-party ZIP
package or external zip utility is needed.

Excluded: node_modules, .git, dist/build, build caches, coverage, artifacts/ZIPs,
local user-uploads, sandbox configuration/work folders, generated photo-review images,
logs, tsbuildinfo files, environment files (except public example/sample templates),
private-key/certificate files and local npm credentials. Source, package-lock, app assets,
production server, build scripts, and remaining documentation are included.

### Lossless asset deduplication

Ordinary compression alone exceeds the limit. The exporter compares SHA-256 hashes
of public assets, writes one original per hash, and adds `deploy-assets.json` to the
ZIP with each duplicate's original path, source path, and expected checksum.
`npm run build` invokes `scripts/restore-assets.mjs`, which recreates every omitted
asset at its original path **before Vite copies public assets into dist**. The script
checks source checksums, rejects unsafe paths, never overwrites modified existing
files, and is idempotent. The working project's public directory is not deduplicated
or altered by packaging. The regular repository build works without a manifest.

Do not remove the manifest or restore script from an exported project. Do not upload
just dist: this platform expects the source project and runs npm install/build/start.
PDF quality, contents, and URLs remain byte-identical after restoration.

## Production behavior and verification

The Node server serves only dist; it never serves project sources or .env files.
React routes support direct navigation and refresh. Missing static files return real 404 responses; unknown API routes return JSON 404 rather than SPA HTML. The implemented content API uses the safe defaults and authentication gate described in the handoff guide. Static GET/HEAD, PDF byte ranges, conditional responses, appropriate MIME types, and caching for hashed build assets remain supported.

```sh
npm run build
npm run test:hosting
PORT=43127 npm start
# In a separate terminal:
curl -I http://localhost:43127/admin/meetings
```

The test command checks routing, PDF bytes/ranges, HEAD/304 semantics, missing files,
method handling, worker MIME type, path protections and safe/idempotent restoration.
## Historical verification — before MySQL integration

The following results describe the earlier static-hosting package, not the current source or current ZIP. See `MYSQL_PREPARATION_VERIFICATION.md` for the current preparation results.

- Production TypeScript/Vite build passed.
- All 10 hosting tests and all 12 existing admin regression tests passed.
- Generated upload ZIP is approximately **90.96 MB**, below the strict 100,000,000-byte limit.
- ZIP integrity/CRC and exclusion checks passed; 52 duplicate asset paths are represented by the restore manifest.
- Fresh ZIP extraction followed by the platform-style `npm install` and `npm run build` passed.
- All 264 original public assets matched their restored and built copies byte-for-byte.
- Development, preview, and production servers each served SPA deep links on a custom environment-provided PORT.
- Production served a real PDF byte-range response and its bundled local PDF worker.
- After `npm prune --omit=dev`, production still started and passed the same checks without Vite or TypeScript installed.
- All previously locked dependency versions were preserved.
- Public assets, public page/data source, and admin source are unchanged.

Vite still reports its existing non-blocking large-bundle warning. No deployment or DNS changes were performed.
