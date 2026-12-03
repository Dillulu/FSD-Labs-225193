const queryCache = new Map();
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

export function getCachedQuery(key) {
  const entry = queryCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > CACHE_TTL_MS) {
    queryCache.delete(key);
    return null;
  }
  return entry.data;
}

export function setCachedQuery(key, data) {
  if (queryCache.size >= 40) {
    const oldestKey = queryCache.keys().next().value;
    queryCache.delete(oldestKey);
  }
  queryCache.set(key, { data, timestamp: Date.now() });
}

export function clearQueryCache() {
  queryCache.clear();
}

export function getCacheSize() {
  return queryCache.size;
}
