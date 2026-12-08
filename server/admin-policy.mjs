/**
 * Provider-independent authorization ONLY. This module does not authenticate anyone.
 * Never pass browser claims, request headers, email addresses, or decoded/unverified
 * tokens here. A future server-side authentication adapter must first validate the
 * identity/session (including signature, expiry and revocation), then supply its
 * exact issuer and subject. This module is intentionally NOT wired into that adapter.
 */
// One authorization level: every explicitly approved administrator has the same
// permissions. These API operation scopes are not separately assignable roles.
export const ADMIN_PERMISSIONS = Object.freeze([
  'content:read', 'content:write', 'content:publish',
]);

const fields = new Set(['id', 'issuer', 'subject', 'disabled', 'expiresAt']);
const plainObject = value => value !== null && typeof value === 'object' &&
  [Object.prototype, null].includes(Object.getPrototypeOf(value));
const exactString = (value, max) => typeof value === 'string' && value.length > 0 &&
  value.length <= max && value.trim() === value && !/[\u0000-\u001f\u007f]/.test(value);
const identityKey = (issuer, subject) => JSON.stringify([issuer, subject]);

/**
 * Compile an explicit server-owned approval list. Empty configuration denies all.
 * Invalid/ambiguous configuration throws rather than partially granting access.
 * Each entry: { id, issuer, subject, disabled?, expiresAt? }.
 * All approved entries receive the same Admin permissions; no role selection.
 * expiresAt, if supplied, is a canonical UTC ISO timestamp with milliseconds.
 * No accounts, domains, providers, or email-based enrollment are pre-approved.
 * Recompile after approval changes; this is not a session store or revocation service.
 */
export function createAdminPolicy(approvals = []) {
  if (!Array.isArray(approvals)) throw new TypeError('Administrator approvals must be an array.');
  const approved = new Map();
  const ids = new Set();
  for (const entry of approvals) {
    if (!plainObject(entry) || Reflect.ownKeys(entry).some(key => !fields.has(key)))
      throw new TypeError('Administrator approval contains unsupported fields.');
    const { id, issuer, subject, disabled = false, expiresAt = null } = entry;
    if (typeof id !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9:_-]{0,159}$/.test(id))
      throw new TypeError('Administrator approval requires a stable application ID of at most 160 characters.');
    if (!exactString(issuer, 2048) || !exactString(subject, 1024))
      throw new TypeError('Administrator approval requires an exact issuer and subject.');
    if (typeof disabled !== 'boolean') throw new TypeError('Administrator disabled must be a boolean.');
    let expires = null;
    if (expiresAt !== null) {
      expires = typeof expiresAt === 'string' ? Date.parse(expiresAt) : NaN;
      if (!Number.isFinite(expires) || new Date(expires).toISOString() !== expiresAt)
        throw new TypeError('Administrator expiresAt must be a canonical UTC ISO timestamp, for example 2030-01-01T00:00:00.000Z.');
    }
    const key = identityKey(issuer, subject);
    if (approved.has(key) || ids.has(id)) throw new TypeError('Duplicate administrator identity or application ID.');
    ids.add(id);
    // Copy primitive values so later mutation of the caller's configuration cannot grant access.
    approved.set(key, Object.freeze({ id, disabled, expires }));
  }

  /** Call only with an already authenticated server-side identity, on every private request. */
  return function evaluateVerifiedIdentity(identity, now = Date.now()) {
    if (!Number.isSafeInteger(now) || now < 0 || !plainObject(identity) ||
        !exactString(identity.issuer, 2048) || !exactString(identity.subject, 1024)) return null;
    const entry = approved.get(identityKey(identity.issuer, identity.subject));
    if (!entry || entry.disabled || (entry.expires !== null && now >= entry.expires)) return null;
    return Object.freeze({ id: entry.id, permissions: ADMIN_PERMISSIONS });
  };
}
