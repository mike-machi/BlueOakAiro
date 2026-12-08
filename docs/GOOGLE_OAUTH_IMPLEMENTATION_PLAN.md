# Google OAuth implementation plan — compatibility review only

Reviewed December 8, 2026. **Google sign-in is selected; implementation is not enabled.**

## 1. Approved scope and current state

The owner selected Google OAuth for school Google accounts and contractors using
non-school Google accounts. There is one application authorization level: Admin.
The approved work for this checkpoint is inspection and a concrete implementation
plan only. No OAuth setup tool was invoked, no credentials were requested, and no
provider, account, session, migration, deployment or live login was configured.

`server/auth-adapter.mjs` still exports `authorizeAdmin = undefined`. Protected
content APIs remain locked. Public bundled content, local preview behavior,
archive/restore, document review and explicit workspace publication are unchanged.
This document does not authorize a permanent-delete endpoint or Drive access.

## 2. Repository findings — inspected, not hosting verification

| Inspected file | Finding and implementation consequence |
| --- | --- |
| `server.mjs` | `npm start` runs a Node HTTP server. It dispatches the content API before static/SPA fallback; it has no auth-route loader. |
| `server/content-api.mjs` | Handles all `/api` and `/api/*` paths, returning JSON 404 for unknown routes. Future auth routing must run BEFORE this dispatcher. Private reads/writes call the injected authorizer. |
| `vite.config.ts` | Custom middleware mounts the same content API for development and built preview. It does not currently mount auth routes. |
| `server/auth-adapter.mjs` | Deliberately undefined; it must remain so until the approved integration and acceptance gates are satisfied. |
| `server/admin-policy.mjs` | Isolated policy accepts explicit exact issuer/subject approvals. Every approved person gets the same read/write/publish scopes. It is not a session verifier or store. |
| `server/mysql/migrate.mjs` | Existing MySQL migration ledger and runner are present. Any later authentication schema requires a reviewed additive migration, not edits to applied migrations. No migration is proposed for execution in this review. |
| `scripts/package-deploy.mjs` | Packages source including server files, excludes real `.env` files and key files. Packaging a handler is NOT the same as registering a route. No archive was generated in this review. |
| `package.json` | No authentication library is currently declared; install/build/start and existing tests are explicit scripts. No dependency changes in this review. |
| `src/App.tsx` | Existing `/admin` React routes are not a secure session boundary. Private server API checks must remain authoritative. |

The current GoDaddy handoff says preview/publish can share one database. A separate
non-production app/database must be confirmed before testing schema or sessions.
The actual hosting account, network, proxy and database have not been inspected.

## 3. Supported setup contract and compatibility gate

Source: the App Builder `setup_oauth` tool contract available in this session.
This is contract inspection, NOT generated-code inspection or a compatibility test.
The tool was intentionally NOT called.

The contract describes server-side PKCE, `api/auth/google/start.ts`,
`api/auth/google/callback.ts`, `api/auth/me.ts`, `api/auth/logout.ts`, React auth
helpers, and a Vite API middleware plugin. It describes preview/Vercel support.
It does not assert that `npm start` on this standalone server mounts these routes,
that generated TypeScript executes in Node without a loader/build step, or that
its session representation provides durable multi-instance logout/revocation.
Those properties are UNKNOWN until the permitted generated scaffold is reviewed.

### Required implementation order (future work only)

1. Confirm that the supported scaffold can be used and adapted to this standalone
   Node host without replacing its OAuth/PKCE flow or bypassing platform controls.
2. Only under a later implementation scope, invoke `setup_oauth` FIRST. Do not
   hand-write replacement `api/auth/*` endpoints, browser PKCE, or an independent
   custom OAuth flow as a workaround.
3. Inspect its actual handler interfaces, middleware/plugin, session semantics,
   callback behavior, module imports, runtime dependencies and cookie handling.
4. If supported, implement a small explicit host bridge that loads the supported
   handlers in `server.mjs` BEFORE `createContentApi`, and preserves equivalent
   dev/preview dispatch. Establish how its TypeScript is compiled/loaded in the
   production package. Do not assume file-based serverless routing exists here.
5. If supported bridging or session-store integration cannot be established,
   STOP with the specific compatibility issue. Do not enable the adapter, make
   a new OAuth implementation, switch hosting, or weaken cookies to make it run.

**Result:** no verified standalone OAuth integration path yet. Google selection
is compatible with the desired account mix in principle, but live GoDaddy OAuth
readiness is not established by the contract or these repository tests.

## 4. Google configuration requirements

This section is based on the official Google sources in section 10, not on a
Google project inspected for this app.

- Configure an audience that allows outside accounts: not Internal-only or
  Personal-only. External eligibility does not imply application Admin approval.
- Use OIDC identity scopes only: `openid email profile`. No Drive, Gmail,
  Calendar, offline API access or refresh-token storage is required by this plan.
- Use a web client with exact registered HTTPS callback URIs. Do not infer a
  callback from an incoming Host/forwarded header or assume wildcard callbacks.
- Validate signed ID tokens server-side with a supported library, including
  issuer, audience, expiry and transaction binding. Stable `sub`, not email, is
  the identity key. Email/domain claims and an `hd` hint are not Admin approval.
- Confirm the current project audience, publication/branding requirements and
  school Workspace restrictions with the project/Workspace owner. Basic identity
  scopes have testing exceptions; the Google test-user list must NOT be treated
  as this application's approval boundary.

### Client ownership confirmed; creation and linking explicitly deferred

Michael confirmed that **the school will own the Google OAuth application**.
Managed sign-in is not the selected ownership model. This decision does NOT
approve creating a Google application, invoking OAuth setup, requesting credentials,
linking a provider, or enabling Admin now. The owner explicitly stated that the
school is not yet ready to create or link the application. Wait for a subsequent
explicit instruction to resume setup; do not initiate it when hosting is provisioned
automatically.

If setup is separately authorized later and the compatibility gates pass, use the
supported own-client path (`use_own_client: true`), not managed credentials.
Register secrets only through the secure secret dialog and later through the
host's secure environment controls. No secret belongs in chat, source, a ZIP or
`VITE_*` values. No credentials are needed for this documentation checkpoint.

**Production hostname confirmed by the owner:** `blueoakcharterschool.org`.
The intended HTTPS origin is `https://blueoakcharterschool.org`; HTTPS operation,
canonical redirects and any `www` alias have not been verified. This is not a DNS,
hosting, environment-variable or Google Console change.

**Staging address pending:** GoDaddy will provide it after Node.js hosting is
initiated. Do not invent a staging address or substitute the production site for
staging tests.

Proposed callback PATH (not a registered URL): `/api/auth/google/callback`.
The corresponding proposed production callback is
`https://blueoakcharterschool.org/api/auth/google/callback`, pending supported
scaffold compatibility and final canonical-origin verification. No callback has
been registered; the exact staging callback remains unknown. Use separate
non-production and production OAuth clients/projects as appropriate to current
Google policy; do not configure a production client with private developer-only
test redirects. Preserve the actual URI returned by the supported setup contract
and stop if it conflicts with the required GoDaddy callback origin.

## 5. Explicit approval and first-administrator enrollment

Requirements for future implementation; no accounts are approved here:

1. Verify the Google identity through the supported flow first. Any verified
   but unapproved person receives no Admin session or protected content access.
2. A trusted operator performs out-of-band identity confirmation before approving
   the verified issuer/subject pair. There is no first-user-wins bootstrap,
   domain-wide approval, email-only lookup grant or public enrollment endpoint.
3. The proposed enrollment workflow temporarily records only verified identity
   claims in a restricted, expiring pending record. A trusted server-side command
   can expose them to the operator for confirmation. Pending status grants no
   content permissions. Review privacy/retention before implementing this record.
4. Resolve the bootstrap operator and confirmation channel before first enrollment.
   Do not put a bootstrap secret or setup bypass in a browser URL or route.
5. Persist each approval with a stable app actor ID, exact issuer/subject,
   disabled state and optional expiry. All approved accounts have the same Admin
   level. Retain stable IDs for audit history when access is disabled or revoked.
6. Use exact binary/case-sensitive identity comparisons. If the verified provider
   uses recognized issuer variants, map them through one reviewed post-verification
   rule before approval lookup; never normalize arbitrary unverified identities.
7. Load current approvals per protected request, or use a rigorously invalidated
   store. The isolated policy copies its input, so a stale compiled instance must
   not keep granting access after disabling/removing an account.

Contractors and staff follow the same enrollment steps. A changed email address
must not grant a new person access or silently remap an existing approved identity.

## 6. Session and durable storage design

Proposed extension of the existing server-side Managed MySQL architecture, not a
new provider selection or an implemented schema. Do NOT use browser/localStorage,
process-only memory, deployment disk or content snapshots as a session store.

| Proposed record | Required data and behavior |
| --- | --- |
| Administrator approvals | Stable app ID; unique exact issuer/subject; enabled/disabled; optional expiry; approval attribution/timestamps. No selectable roles. |
| Sessions | Cryptographic opaque token digest (not raw bearer token), approved identity reference, creation/last-use, idle and absolute expiry, revocation timestamp. |
| Login transactions | Short-lived state/nonce/PKCE material owned by the supported scaffold; single-use consumption, expiry and browser binding. Confirm supported durable store integration before implementing. |
| Pending enrollment (if accepted) | Minimal verified identity, expiry and operator-confirmation state; never an Admin session; strict retention and access controls. |
| Security events | Minimal sign-in/approval/revocation events without codes, raw tokens, client secrets, session cookies or PKCE verifiers. |

The scaffold's actual store interface must be reviewed before choosing concrete
schema or code. If it uses self-contained cookies without a supported immediate
revocation mechanism, this requirement is NOT met; stop instead of relabeling
cookie expiry as logout invalidation.

Proposed session policy for the implementation review: 30-minute idle timeout,
8-hour absolute timeout, no persistent "remember me" and session ID rotation at
login. These are proposed app settings, not Google defaults. Use Secure, HttpOnly,
host-only cookies and appropriate SameSite/path settings; test actual preview and
staging behavior. Keep browser bearer tokens and ID tokens out of web storage.
Do not weaken protections if the preview iframe cannot complete sign-in.

Every protected request must check session integrity, expiry and revocation,
then current approval eligibility, then return the canonical actor and fixed
Admin scopes. Store failure fails closed. Revocation must work after process
restarts and across all server instances. Approval disabling should revoke its
sessions transactionally; per-request approval checks are also required.

Logout revokes the LOCAL application session server-side, then clears its cookie.
An old copied cookie must not work. Do not promise that local logout signs out of
Google, that Google logout revokes local sessions, or that this app instantly knows
when a Workspace account is disabled. Test/document upstream revocation behavior
separately; no continuous Google account-status integration is included here.

## 7. Route and UI responsibilities — proposed, not implemented

| Route or boundary | Required behavior |
| --- | --- |
| `/api/auth/google/start` | Supported server-side start handler; transaction binding, bounded safe return location and rate limit. Never trust arbitrary return URLs. |
| `/api/auth/google/callback` | Supported callback handler; validate transaction and identity, single-use code/state, then explicit approval before Admin session issuance. No token-bearing redirects/logs. |
| `GET /api/auth/me` | Minimal current approved actor/session state; no raw tokens or private approval list; no-store responses. Session existence alone does not prove Admin approval. |
| `POST /api/auth/logout` | Revoke session and clear cookie; approved-origin and request-forgery checks. A GET must not mutate session state. |
| `/api/admin/*` | Existing content API remains authoritative. Adapter returns only verified current approved actor + fixed scopes, or null; store errors fail closed. |
| `/admin/*` React routes | Use supported auth helpers and existing router to show signed-out, unapproved, loading and error states; no client role selector. Clear/reload private in-memory content on logout/account changes. |

Handler names above follow the setup contract. Actual methods and shape must be
reviewed after scaffolding; required security changes must use supported extension
points, not an independent replacement OAuth implementation. Existing per-request
origin checks, payload validation, server actor attribution, document review,
revision conflicts and whole-workspace publication remain intact.

OAuth callbacks arrive as cross-site navigations: validate them with the supported
protocol's state/nonce/PKCE mechanism, not by blindly applying the content JSON
write-origin rule to callback GETs. Keep ordinary protected writes same-origin.
Use configured trusted origins; confirm HTTPS/proxy behavior without trusting
arbitrary forwarded headers. Validate popup completion origins; reject open redirects.

## 8. Concrete implementation sequence and verification

The following sequence is future work and has NOT been executed:

1. Resolve section 9 inputs and confirm a supported host bridge path.
2. Run the mandatory supported OAuth setup only in the implementation scope;
   inspect generated behavior before credentials, routing or adapter changes.
3. Register credentials securely only if required by the chosen setup mode.
4. Implement the supported production bridge and matching dev/preview wiring;
   add runtime dependencies to production dependencies, with a reproducible build.
5. Review/add durable approval/session storage through the existing migration
   system. Apply only to a confirmed isolated non-production target; no startup seed.
6. Add explicit operator enrollment, supported session validation/revocation and
   the auth-aware Admin boundary. Do not turn on public MySQL reads as a side effect.
7. Run existing policy, boundary, API, migration, hosting and admin regressions.
   Add real handler tests for state/nonce/PKCE replay, token signature/issuer/audience,
   transaction expiry, approval denial, origin forgery, session fixation, logout,
   stale-cookie replay, revocation and cross-instance store failures.
8. Exercise the BUILT server started by `npm start`, not only Vite: ensure auth
   routes do not return content JSON 404 or SPA HTML; inspect cookies and redirects.
9. Test a real approved school account, approved external account, unapproved
   school account and unapproved external account on isolated staging. Test actual
   logout, account removal, expiry, restart and two-instance revocation.
10. Verify secret exclusion from browser assets/logs/archive and preserve public
    pages and locked behavior on missing/invalid config. Release only after the
    pending acceptance checklist is satisfied. This review does not enable release.

Reference regression commands (no live provider or DB required):

```sh
npm run test:authorization
node --test tests/mysql-api.test.mjs
npm run test:hosting
```

### Local verification completed during this review

- `npm run test:authorization`: 28 passed, zero failed or skipped.
- `node --test tests/mysql-api.test.mjs`: 8 passed, zero failed or skipped.
- `npm run test:hosting`: 10 passed, zero failed or skipped.
- Total: **46 regression tests passed**. `git diff --check` passed.
- A temporary loopback instance of the production Node entry point, using existing
  built assets and bundled-mode content API, returned JSON `404 NOT_FOUND` for
  the three inspected paths: `/api/auth/google/start`,
  `/api/auth/google/callback`, and `/api/auth/me`. This confirms the CURRENT
  absence of handlers, not compatibility of a future generated scaffold.
- The same probe confirmed private content returns `503 AUTH_NOT_CONFIGURED` and
  status reports `authentication_configured: false`.
- Git comparison confirmed runtime server/client code, configuration, dependencies
  and scripts were unchanged. Only the new plan and existing handoff/checklist
  documentation changed. No build, migration, archive generation or deployment
  was performed in this review.
- No generated OAuth code, external login, school account, live database or GoDaddy
  environment was exercised. Real authentication and staging checks remain pending.

## 9. Blockers and remaining inputs

| Item | Status / consequence |
| --- | --- |
| Supported OAuth-to-standalone bridge | NOT established. Contract covers Vite/Vercel, not this production server. Hard gate before integration. |
| Supported session persistence/revocation | UNKNOWN until scaffold review. Do not implement a competing auth/session flow to bypass limitations. |
| Google client ownership | CONFIRMED: the school will own the Google OAuth application. Creation and linking are explicitly deferred; no setup or credential request is authorized now. |
| Production hostname / intended origin | CONFIRMED hostname: `blueoakcharterschool.org`. Intended origin: `https://blueoakcharterschool.org`; canonical redirects, TLS and proposed callback remain unverified/unregistered. |
| Staging origin | PENDING: to be provided by GoDaddy after Node.js hosting is initiated. No staging callback can be finalized yet. |
| Isolated staging app/MySQL | Not verified; preview/publish may share data according to existing handoff. No migration or account testing now. |
| Initial approved people and trusted enrollment operator | Not supplied; no real account approved. Names/emails alone will not be used as authorization proof. |
| School Workspace OAuth policy and consent/publication requirements | Account-specific checks pending with school/project owner. |

If the supported platform path cannot meet the standalone-host or session-store
requirements, report that blocker. Do not silently deploy elsewhere, invoke another
provider, enable Admin, or hand-roll auth as a workaround.

## 10. Evidence and source references

Repository evidence: files listed in section 2; `docs/GODADDY_MYSQL_HANDOFF.md`;
`docs/AUTHENTICATION_ACCEPTANCE_CHECKLIST.md`. The App Builder tool contract was
read from the available `setup_oauth` description, without invoking it. Its actual
generated implementation, school Google project and GoDaddy account were not inspected.

Official Google documentation reviewed for this plan:

- OpenID Connect: https://developers.google.com/identity/openid-connect/openid-connect
- Web server OAuth and exact callbacks: https://developers.google.com/identity/protocols/oauth2/web-server
- Audience choices: https://support.google.com/cloud/answer/15549945
- App state/testing exceptions: https://developers.google.com/identity/protocols/oauth2/production-readiness/overview
- Production configuration policy: https://developers.google.com/identity/protocols/oauth2/production-readiness/policy-compliance

These references establish Google-side requirements, not this application's runtime
security or hosting compatibility. Review current requirements again at implementation.
