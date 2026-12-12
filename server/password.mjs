/**
 * Password hashing (scrypt via node:crypto) and validation.
 * No plaintext passwords are ever logged, stored, or returned from this module.
 * Callers must clear their own plaintext references after calling hash/verify.
 */
import { scrypt, randomBytes, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);

// scrypt parameters: N=2^14 (16384), r=8, p=1 — meets OWASP minimum for interactive logins.
// keylen=64 bytes → 128 hex chars. Salt=32 bytes → 64 hex chars.
const N = 16384, r = 8, p = 1, keylen = 64, saltlen = 32;
const HASH_PREFIX = 'scrypt$';

/**
 * Minimum password rules:
 *   - At least 12 characters
 *   - At least one uppercase letter
 *   - At least one lowercase letter
 *   - At least one digit
 *   - At least one special character (non-alphanumeric ASCII printable)
 *   - No control characters or non-ASCII
 *
 * Returns null on success, or a human-readable error string.
 */
export function validatePasswordStrength(password) {
  if (typeof password !== 'string') return 'Password must be a string.';
  if (password.length < 12) return 'Password must be at least 12 characters.';
  if (password.length > 1024) return 'Password must not exceed 1024 characters.';
  if (/[\u0000-\u001f\u007f-\uffff]/.test(password)) return 'Password must contain only printable ASCII characters.';
  if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter.';
  if (!/[a-z]/.test(password)) return 'Password must contain at least one lowercase letter.';
  if (!/[0-9]/.test(password)) return 'Password must contain at least one digit.';
  if (!/[^A-Za-z0-9]/.test(password)) return 'Password must contain at least one special character.';
  return null;
}

/**
 * Hash a plaintext password. Returns a self-describing string:
 *   scrypt$<N>$<r>$<p>$<saltHex>$<hashHex>
 * Throws on internal crypto failure.
 */
export async function hashPassword(plaintext) {
  const salt = randomBytes(saltlen);
  const derived = await scryptAsync(plaintext, salt, keylen, { N, r, p });
  return `${HASH_PREFIX}${N}$${r}$${p}$${salt.toString('hex')}$${derived.toString('hex')}`;
}

/**
 * Verify a plaintext password against a stored hash string.
 * Always returns a boolean; never throws on bad input (returns false).
 * Uses timingSafeEqual to prevent timing attacks.
 */
export async function verifyPassword(plaintext, stored) {
  try {
    if (typeof plaintext !== 'string' || typeof stored !== 'string') return false;
    if (!stored.startsWith(HASH_PREFIX)) return false;
    const parts = stored.slice(HASH_PREFIX.length).split('$');
    if (parts.length !== 5) return false;
    const [storedN, storedR, storedP, saltHex, hashHex] = parts;
    if (Number(storedN) !== N || Number(storedR) !== r || Number(storedP) !== p) return false;
    if (!/^[0-9a-f]+$/.test(saltHex) || !/^[0-9a-f]+$/.test(hashHex)) return false;
    const salt = Buffer.from(saltHex, 'hex');
    const expected = Buffer.from(hashHex, 'hex');
    if (expected.length !== keylen) return false;
    const derived = await scryptAsync(plaintext, salt, keylen, { N, r, p });
    return timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}
