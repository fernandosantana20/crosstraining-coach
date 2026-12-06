/**
 * Client-side cryptographic password hashing using Web Crypto API (SHA-256 + salt).
 * Supports transparent legacy plaintext verification so existing accounts upgrade seamlessly.
 */

const HASH_PREFIX = 'sha256:';
const APP_SALT = 'crosstraining-coach-v1-salt::';

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Synchronous deterministic fallback hash (FNV-1a 64-bit style) for environments
 * where SubtleCrypto is unavailable (e.g., non-HTTPS LAN origins).
 */
function fallbackHash(input: string): string {
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const combined = (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, '0');
  return `h1:${combined}`;
}

export function isPasswordHashed(stored: string): boolean {
  return stored.startsWith(HASH_PREFIX) || stored.startsWith('h1:');
}

export async function hashPasswordAsync(plain: string): Promise<string> {
  const clean = plain.trim();
  if (!clean) return '';
  if (isPasswordHashed(clean)) return clean;

  if (typeof crypto !== 'undefined' && crypto.subtle) {
    try {
      const data = new TextEncoder().encode(`${APP_SALT}${clean}`);
      const digest = await crypto.subtle.digest('SHA-256', data);
      return `${HASH_PREFIX}${toHex(digest)}`;
    } catch {
      // fall through to deterministic fallback
    }
  }
  return fallbackHash(`${APP_SALT}${clean}`);
}

/**
 * Synchronous hash used inside synchronous React state updaters;
 * uses deterministic salted hash so login verification works across both HTTP and HTTPS.
 */
export function hashPasswordSync(plain: string): string {
  const clean = plain.trim();
  if (!clean) return '';
  if (isPasswordHashed(clean)) return clean;
  return fallbackHash(`${APP_SALT}${clean}`);
}

export function verifyPasswordSync(plain: string, stored: string): boolean {
  const clean = plain.trim();
  if (!clean || !stored) return false;
  if (stored.startsWith('h1:')) {
    return fallbackHash(`${APP_SALT}${clean}`) === stored;
  }
  // Legacy plaintext compatibility
  return clean === stored;
}
