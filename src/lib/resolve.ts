import { lookupDidForHandle } from "./cloudflare";

type CacheEntry = { did: string | null; expiresAt: number };

// In-memory cache pinned to globalThis to survive HMR, matching the pattern
// used for OAuth state/session stores. Cloudflare is the source of truth;
// this only smooths out repeated lookups for the same handle.
const globals = globalThis as unknown as {
  __gniDidCache?: Map<string, CacheEntry>;
};

const cache = (globals.__gniDidCache ??= new Map());

const HIT_TTL_MS = 5 * 60_000;
const MISS_TTL_MS = 60_000;

/**
 * Resolve a claimed handle to its owning DID, with a short in-process cache.
 * Positive results cache longer than negative ones so a handle claimed a
 * moment ago resolves correctly almost immediately.
 */
export async function resolveDidForHandle(
  handle: string,
): Promise<string | null> {
  const now = Date.now();
  const cached = cache.get(handle);
  if (cached && cached.expiresAt > now) {
    return cached.did;
  }

  let did: string | null;
  try {
    did = await lookupDidForHandle(handle);
  } catch (err) {
    // Fail open: if Cloudflare is unreachable/misconfigured, treat the
    // handle as unresolved (route to the claim form) rather than crashing
    // the request. Don't cache the failure so the next request retries.
    console.error("DID resolution failed", err);
    return cached?.did ?? null;
  }

  cache.set(handle, {
    did,
    expiresAt: now + (did ? HIT_TTL_MS : MISS_TTL_MS),
  });
  return did;
}
