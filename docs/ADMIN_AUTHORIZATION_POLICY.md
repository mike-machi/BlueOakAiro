# Isolated administrator authorization policy

## Scope and current state

`server/admin-policy.mjs` prepares provider-independent authorization rules only.
It is **not imported by the application runtime**, does not authenticate users, and
does not change `server/auth-adapter.mjs`: `authorizeAdmin` remains undefined.
All live private reads/writes therefore remain locked with `AUTH_NOT_CONFIGURED`.

No Google/OAuth setup, identity-provider SDK, network integration, new dependencies,
credentials, real approved accounts, database changes, session service, or platform
integration automation were introduced. This is not production login readiness.

## Rules

- Empty approval list denies everyone. There is no registration or domain-wide approval.
- Approval requires the exact pair of issuer and subject from a future **server-verified**
  identity. Matching is case-sensitive; no provider or school domain is privileged.
- School staff and outside contractors use the same explicit approval rules.
- There is exactly one level: **Admin**. Every explicitly approved account has all
  three existing API scopes: `content:read`, `content:write`, and `content:publish`.
  Those scopes support existing API safeguards; they are not assignable user roles.
- Each approval has a unique stable application `id` (up to 160 characters), exact
  `issuer` and `subject`, an optional `disabled` boolean, and optional `expiresAt`.
  There is no role field; legacy role configuration is rejected, not silently migrated.
- Browser-supplied roles, IDs, or permissions cannot approve an account or alter its
  server-owned application ID. The same rules apply to staff and contractors.
- Admin approval covers existing protected content operations. Existing archive,
  publication, revision, and document-review safeguards remain; no permanent-delete
  endpoint or new deletion behavior is introduced.
- `expiresAt` must use canonical UTC ISO format with milliseconds, for example
  `2030-01-01T00:00:00.000Z`. Omission or null means no expiration. Access is denied
  at and after that instant, checked on every evaluation. Invalid configuration
  throws; invalid identity or evaluation time returns null.
- Duplicate identities/IDs and unsupported configuration fields are rejected.
- Approval configuration is copied when the policy is compiled. Recompile after
  changing approvals. This module does not implement hot reload or session revocation.

## Future integration boundary — not implemented

A separately approved authentication adapter must validate identity and session
signature, issuer, intended audience, expiry, and revocation **before** evaluating
this policy on each private request. Browser claims, request headers, unverified
JWT contents, or a `verified: true` flag must never be treated as authentication.
The policy cannot distinguish genuine identity claims from fabricated input.

A future account-enrollment process must establish the correct verified issuer and
subject, then approve those exact values. There is no email-based bootstrap in this
module, no real account list, and no login endpoint. Do not wire a request directly
into this policy or set `authorizeAdmin` merely because the policy tests pass.

Account removal must be enforced on subsequent private requests; session invalidation
and logout still require implementation and tests in the future authentication layer.
Do not weaken existing origin, permission, draft/publication, or storage safeguards.

## Verification

Run `npm run test:authorization` for isolated policy tests and the locked-adapter
regression. Run `node --test tests/mysql-api.test.mjs` for existing API authorization,
origin, write, and publication regressions using a fake repository and loopback HTTP.
These tests do not connect to Google, MySQL, or another external service. Synthetic
identities are confined to tests; no fixture identities are approved at runtime.

The current single-Admin policy replaces the earlier multi-role policy. Its
verification is accompanied by `AUTHENTICATION_ACCEPTANCE_CHECKLIST.md`, which
separates prepared boundary tests from pending real authentication requirements.
Passing preparation tests does not verify live authentication, real-account
enrollment, logout/session revocation, or deployment.

## Stop conditions

Stop and report any requirement to invoke OAuth setup, connect a provider, supply
credentials, enable live Admin, bypass platform controls, or add provider-managed
integration automation. Those actions are outside this preparation step.
