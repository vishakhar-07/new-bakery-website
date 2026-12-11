import api, { onApiMutation } from "../api";

const DEFAULT_TTL_MS = 60 * 1000; // 60 seconds fresh window
const cache = new Map();

function buildKey(url, params) {
  if (!params || typeof params !== "object") return url;

  const entries = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== "")
    .sort(([a], [b]) => a.localeCompare(b));

  if (entries.length === 0) return url;

  const search = new URLSearchParams(entries).toString();
  return `${url}?${search}`;
}

export function getCachedData(url, params) {
  const key = buildKey(url, params);
  return cache.get(key)?.data;
}

export function findCachedProduct(idOrSlug) {
  if (!idOrSlug) return null;
  const target = String(idOrSlug).toLowerCase();

  const direct = cache.get(`/products/${idOrSlug}`)?.data;
  if (direct && direct._id) return direct;

  for (const [key, entry] of cache.entries()) {
    if (!key.startsWith("/products") || !Array.isArray(entry?.data)) continue;
    const match = entry.data.find(
      (item) =>
        item?._id === idOrSlug ||
        (item?.slug && item.slug.toLowerCase() === target)
    );
    if (match) return match;
  }

  return null;
}

export function isCacheFresh(url, params, ttlMs = DEFAULT_TTL_MS) {
  const key = buildKey(url, params);
  const entry = cache.get(key);
  if (!entry || entry.data === undefined) return false;
  return Date.now() - entry.timestamp < ttlMs;
}

export async function cachedGet(url, { params, ttlMs = DEFAULT_TTL_MS, force = false } = {}) {
  const key = buildKey(url, params);
  const existing = cache.get(key);

  if (!force && existing) {
    if (existing.data !== undefined && Date.now() - existing.timestamp < ttlMs) {
      return existing.data;
    }

    if (existing.promise) {
      return existing.promise;
    }
  }

  const requestPromise = api
    .get(url, params ? { params } : undefined)
    .then((res) => {
      cache.set(key, {
        data: res.data,
        timestamp: Date.now(),
        promise: null,
      });
      return res.data;
    })
    .catch((error) => {
      const current = cache.get(key);
      if (current?.promise === requestPromise) {
        if (current.data !== undefined) {
          cache.set(key, {
            data: current.data,
            timestamp: current.timestamp,
            promise: null,
          });
        } else {
          cache.delete(key);
        }
      }
      throw error;
    });

  cache.set(key, {
    data: existing?.data,
    timestamp: existing?.timestamp || 0,
    promise: requestPromise,
  });

  return requestPromise;
}

export function prefetchGet(url, options) {
  return cachedGet(url, options).catch(() => null);
}

export function invalidateStoreCache(urlPrefix) {
  if (!urlPrefix) {
    cache.clear();
    return;
  }

  for (const key of cache.keys()) {
    if (key.startsWith(urlPrefix)) {
      cache.delete(key);
    }
  }
}

onApiMutation((url) => {
  if (url.includes("/products")) {
    invalidateStoreCache("/products");
  } else if (url.includes("/categories")) {
    invalidateStoreCache("/categories");
    invalidateStoreCache("/subcategories");
    invalidateStoreCache("/products");
  } else if (url.includes("/subcategories")) {
    invalidateStoreCache("/subcategories");
    invalidateStoreCache("/products");
  } else if (url.includes("/blogs")) {
    invalidateStoreCache("/blogs");
  } else if (url.includes("/website-settings")) {
    invalidateStoreCache("/website-settings");
  }
});
