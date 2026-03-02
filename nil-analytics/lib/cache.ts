// ---------------------------------------------------------------------------
// Shared in-memory cache with TTL and max-size eviction
// ---------------------------------------------------------------------------

const MAX_ENTRIES = 200;

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const store = new Map<string, CacheEntry<unknown>>();

/** Retrieve a cached value, or null if missing / expired. */
export function getCached<T>(key: string): T | null {
  const entry = store.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return null;
  }
  return entry.data as T;
}

/** Store a value with the given TTL (seconds). Evicts oldest entries when full. */
export function setCache<T>(key: string, data: T, ttlSeconds: number): void {
  // Evict oldest entries if we've hit the cap
  if (store.size >= MAX_ENTRIES) {
    const firstKey = store.keys().next().value;
    if (firstKey !== undefined) store.delete(firstKey);
  }
  store.set(key, { data, expiresAt: Date.now() + ttlSeconds * 1000 });
}
