# Authentication acceptance checklist — preparation only

## Decision and scope

There is one authorization level: **Admin**. Every explicitly approved administrator
may use all existing protected read, write, archive/restore, review and publish
operations. Staff and contractors follow identical approval rules. There is no
public registration, domain-wide enrollment, reviewer/editor/publisher selection,
or new permanent-delete operation. Existing content safeguards remain in force.

The owner has now selected Google OAuth for school and non-school Google accounts.
The compatibility review and proposed implementation are documented in
`GOOGLE_OAUTH_IMPLEMENTATION_PLAN.md`. That review does not implement login, create
accounts, provision storage, invoke OAuth setup, or connect Google.
`authorizeAdmin` stays undefined. The isolated policy is not imported by the
production server or Vite entry point. Pending integration items below remain open.

## Evidence categories

- **Prepared/tested**: repository behavior exercised with synthetic identities,
  injected authorization callbacks, streams and an in-memory fake repository.
- **Pending real integration**: cannot be established until a separately approved
  identity/session implementation and staging environment exist. A test double
  returning null is not evidence of real token verification or session revocation.
- No checklist item authorizes OAuth scaffolding, credentials, provider-managed
  automation, platform workarounds or live Admin enablement.

## Prepared/tested acceptance criteria

| ID | Requirement | Evidence |
| --- | --- | --- |
| P01 | Empty or absent authentication configuration denies all private reads and writes before storage access. | Policy lockout and boundary tests; actual adapter remains undefined. |
| P02 | Headers, cookies, query strings, browser actor IDs, role claims and environment unlock flags do not enable the default adapter. | Forged-input lockout tests. |
| P03 | A null verifier result denies private operations; a verifier exception fails closed without leaking internal details. | Injected rejecting/throwing test callbacks only. |
| P04 | Malformed adapter output cannot grant access. | API result-shape/permission rejection tests. |
| P05 | Only exact approved issuer/subject pairs qualify; school-domain/email claims are insufficient. | Policy and API boundary tests using synthetic claims. |
| P06 | All approved people have the same Admin permissions. Legacy role configuration is rejected. | Single-Admin policy tests. |
| P07 | Approval expiration is checked per request; a rebuilt disabled/removed approval denies subsequent access. | Policy clock and API reevaluation tests. This is not a session-revocation service. |
| P08 | Missing, wrong or cross-site origins block protected writes even with a test-approved Admin. | Boundary origin tests; missing APP_ORIGIN fails closed. |
| P09 | Admin approval retains revision conflicts, exact document reviews and explicit whole-workspace publication. | Synthetic add/edit/archive/restore/publish flow and existing API regressions. |
| P10 | Browser actor overrides are rejected; successful writes retain canonical server-derived actor attribution. | Payload rejection and fake audit-log assertions. |
| P11 | Existing unsupported permanent deletion and file uploads remain unavailable. | Boundary operation/status tests. |

## Pending real authentication and staging verification

These items are requirements for the eventual integration, **not implemented or
verified features**. Do not mark them passed based on the preparation tests.

- [ ] Confirm a permitted integration path for the school-owned identity connection
      and the standalone GoDaddy Node server. Do not assume API-route scaffolding
      will be mounted by that server.
- [ ] Choose and review a real identity/session implementation under a separate plan.
- [ ] Establish correct issuer/subject values through verified account enrollment;
      approve actual people explicitly. No automatic approval by email/domain.
- [ ] Verify identity/token signatures, trusted issuer, intended audience and
      validity times server-side. Reject altered, expired, wrong-issuer and
      wrong-audience tokens and replayed authentication responses as applicable.
- [ ] Validate the chosen login protocol's request/response binding and replay
      protections. No client flag or decoded-but-unverified token may establish identity.
- [ ] Test session integrity, expiry and revocation using the actual session system,
      including tampered, missing, expired and previously logged-out sessions.
- [ ] Ensure logout invalidates the server-side session; copying an old cookie must
      not restore access. Approval removal must affect the next protected request.
- [ ] Configure Secure/HttpOnly cookies with appropriate SameSite and request-forgery
      protection. Test the real preview and staging origin/cookie behavior without
      relaxing protections to bypass a platform limitation.
- [ ] Confirm correct HTTPS origin and proxy handling on staging; verify that
      untrusted forwarded headers cannot establish identity or bypass controls.
- [ ] Confirm approvals and session state have approved durable, server-side storage;
      test expiry, process restart behavior and revocation across server instances.
- [ ] Verify no credentials or session tokens are exposed in client assets,
      responses, logs, deployment archives or public documents.
- [ ] Test the actual staff/contractor account lifecycle and protected endpoints on
      staging before enabling Admin in production.

## Commands and interpretation

```sh
npm run test:authorization
node --test tests/mysql-api.test.mjs
```

The authorization command covers the single-Admin policy and the prepared API
boundary. The second command covers existing API regressions. Tests use no external
identity service or live database. Passing them means preparation passed, not that
Google login, real session security or production hosting is operational.

## Preparation verification result

- `npm run test:authorization`: **28 passed** (20 single-Admin policy tests and
  8 provider-independent boundary tests); zero failed or skipped.
- `node --test tests/mysql-api.test.mjs`: **8 passed**; zero failed or skipped.
- **36 focused tests passed in total.** `git diff --check` also passed.
- Baseline comparison confirmed no changes to `server/auth-adapter.mjs`,
  `server.mjs`, `server/content-api.mjs`, `vite.config.ts`, `.env.example`, or
  `package-lock.json`; package dependencies are unchanged.
- The actual `authorizeAdmin` export remains undefined, and application entry
  points do not import the isolated policy. Live Admin access stays locked.
- No OAuth tooling, provider connection, credentials, real approved accounts,
  deployment, or live database was configured during this preparation.

These results do not satisfy the pending real-integration checklist above.

## Mandatory stop conditions

Stop and report any request to select or invoke automatic OAuth setup, connect an
external provider, supply credentials, enable the live adapter, bypass a platform
restriction, broaden access or change storage/integration architecture. Obtain a
separately approved plan before those actions. Drive access is a later independent
integration, not an authentication mechanism for administrators.
