/**
 * Password hashing (scrypt via node:crypto) and validation.
 *
 * No plaintext passwords are ever logged, stored, or returned from this module.
 * Callers must clear their own plaintext references after calling hashPassword.
 *
 * Hash format (self-describing, forward-compatible):
 *   scrypt$<N>$<r>$<p>$<saltHex>$<hashHex>
 *
 * Supported parameter sets (SUPPORTED_PARAMS allowlist):
 *   Each entry carries the exact N, r, p, keylen, saltlen, and maxmem values
 *   that were valid when that hash was produced. verifyPassword resolves the
 *   stored parameters against this allowlist; any combination not on the list
 *   is rejected before any crypto work is attempted.
 *
 * Current (default) parameters — OWASP interactive login recommendation:
 *   N=32768 (2^15), r=8, p=3, keylen=64, saltlen=32, maxmem=128 MiB
 *
 *   Memory cost:
 *   Node's documentation describes the approximate memory requirement as
 *   128 * N * r bytes, with additional overhead. The p parameter controls
 *   parallelism and adds further memory cost beyond that base figure. The
 *   exact threshold enforced by Node's scrypt implementation is
 *   implementation-defined and may exceed the 128*N*r formula. Passing an
 *   explicit maxmem well above any reasonable estimate avoids relying on the
 *   default (which is too small for N=32768) and avoids sensitivity to the
 *   exact threshold value.
 *
 *   We use maxmem=128 MiB (134,217,728 bytes). This provides substantial
 *   headroom above the approximate 128*N*r*p figure of ~96 MiB and above
 *   the 128*N*r base of ~32 MiB. The parameters N, r, p, and keylen are
 *   not weakened; only the explicit maxmem is set to avoid the default.
 *
 *   Background: Node's default maxmem is 32 MiB. For N=32768 r=8 the
 *   approximate base memory is also ~32 MiB, and the implementation's
 *   threshold check rejects that combination with the default maxmem.
 *   The fix is to pass an explicit maxmem, not to lower N.
 *
 *   The previous N=16384 r=8 p=1 setting was a silent weakening; it is
 *   retained in the allowlist only so any hashes already produced with it
 *   remain verifiable. Do not use it for new hashes.
 */
import { scrypt, randomBytes, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);

// ---------------------------------------------------------------------------
// Supported parameter allowlist
// ---------------------------------------------------------------------------

/**
 * Each entry describes one supported parameter combination.
 * The key is the canonical string "N$r$p" as it appears in the stored hash.
 * verifyPassword resolves stored parameters against this map; anything not
 * present is rejected without attempting any crypto work.
 *
 * To add a new parameter set: add a new entry here and update CURRENT_PARAMS.
 * Do not remove old entries while any stored hashes may use them.
 */
export const SUPPORTED_PARAMS = new Map([
  // Current recommended set (OWASP interactive login, 2024).
  ['32768$8$3', { N: 32768, r: 8, p: 3, keylen: 64, saltlen: 32, maxmem: 128 * 1024 * 1024 }],
  // Previous set — retained so existing hashes produced with N=16384 r=8 p=1
  // remain verifiable. Do not use for new hashes.
  ['16384$8$1', { N: 16384, r: 8, p: 1, keylen: 64, saltlen: 32, maxmem: 64 * 1024 * 1024 }],
]);

/** Parameters used for all new hashes. */
export const CURRENT_PARAMS = SUPPORTED_PARAMS.get('32768$8$3');

const HASH_PREFIX = 'scrypt$';

// ---------------------------------------------------------------------------
// Password strength validation
// ---------------------------------------------------------------------------

/**
 * Minimum password rules:
 *   - At least 12 characters
 *   - At most 1024 characters
 *   - Printable ASCII only (no control characters, no non-ASCII)
 *   - At least one uppercase letter
 *   - At least one lowercase letter
 *   - At least one digit
 *   - At least one special character (non-alphanumeric ASCII printable)
 *
 * Returns null on success, or a human-readable error string.
 * Never throws.
 */
export function validatePasswordStrength(password) {
  if (typeof password !== 'string') return 'Password must be a string.';
  if (password.length < 12) return 'Password must be at least 12 characters.';
  if (password.length > 1024) return 'Password must not exceed 1024 characters.';
  if (/[\u0000-\u001f\u007f-\uffff]/.test(password))
    return 'Password must contain only printable ASCII characters.';
  if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter.';
  if (!/[a-z]/.test(password)) return 'Password must contain at least one lowercase letter.';
  if (!/[0-9]/.test(password)) return 'Password must contain at least one digit.';
  if (!/[^A-Za-z0-9]/.test(password))
    return 'Password must contain at least one special character.';
  return null;
}

// ---------------------------------------------------------------------------
// Hash and verify
// ---------------------------------------------------------------------------

/**
 * Hash a plaintext password using the current parameter set.
 * Returns a self-describing hash string:
 *   scrypt$<N>$<r>$<p>$<saltHex>$<hashHex>
 *
 * Throws on internal crypto failure. Never logs or returns the plaintext.
 */
export async function hashPassword(plaintext) {
  const { N, r, p, keylen, saltlen, maxmem } = CURRENT_PARAMS;
  const salt = randomBytes(saltlen);
  const derived = await scryptAsync(plaintext, salt, keylen, { N, r, p, maxmem });
  return HASH_PREFIX + N + '$' + r + '$' + p + '$' + salt.toString('hex') + '$' + derived.toString('hex');
}

/**
 * Verify a plaintext password against a stored hash string.
 *
 * Always returns a boolean; never throws on bad input (returns false).
 * Uses timingSafeEqual to prevent timing attacks.
 *
 * Verification steps:
 *   1. Parse the stored string into prefix + five fields.
 *   2. Resolve "N$r$p" against the SUPPORTED_PARAMS allowlist — reject if absent.
 *   3. Validate saltHex and hashHex: hex-only characters, exact expected byte lengths.
 *   4. Derive the key with the stored parameters and compare with timingSafeEqual.
 */
export async function verifyPassword(plaintext, stored) {
  try {
    if (typeof plaintext !== 'string' || typeof stored !== 'string') return false;
    if (!stored.startsWith(HASH_PREFIX)) return false;

    const inner = stored.slice(HASH_PREFIX.length);
    // Expect exactly 5 '$'-separated fields: N, r, p, saltHex, hashHex.
    const dollarCount = (inner.match(/\$/g) ?? []).length;
    if (dollarCount !== 4) return false;

    const firstDollar  = inner.indexOf('$');
    const secondDollar = inner.indexOf('$', firstDollar + 1);
    const thirdDollar  = inner.indexOf('$', secondDollar + 1);
    const fourthDollar = inner.indexOf('$', thirdDollar + 1);

    const storedN  = inner.slice(0, firstDollar);
    const storedR  = inner.slice(firstDollar + 1, secondDollar);
    const storedP  = inner.slice(secondDollar + 1, thirdDollar);
    const saltHex  = inner.slice(thirdDollar + 1, fourthDollar);
    const hashHex  = inner.slice(fourthDollar + 1);

    // Resolve against allowlist — rejects any combination not explicitly supported.
    const paramKey = storedN + '$' + storedR + '$' + storedP;
    const params = SUPPORTED_PARAMS.get(paramKey);
    if (!params) return false;

    const { N, r, p, keylen, saltlen, maxmem } = params;

    // Validate encoding and exact byte lengths before allocating Buffers.
    if (!/^[0-9a-f]+$/.test(saltHex)) return false;
    if (!/^[0-9a-f]+$/.test(hashHex)) return false;
    if (saltHex.length !== saltlen * 2) return false;
    if (hashHex.length !== keylen * 2) return false;

    const salt     = Buffer.from(saltHex, 'hex');
    const expected = Buffer.from(hashHex, 'hex');

    const derived = await scryptAsync(plaintext, salt, keylen, { N, r, p, maxmem });
    return timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}
