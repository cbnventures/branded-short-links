import type {
  Worker_EdgeCache_CacheKeyUrl_BaseDomain,
  Worker_EdgeCache_CacheKeyUrl_Name,
  Worker_EdgeCache_CacheKeyUrl_Returns,
  Worker_EdgeCache_DeleteCachedJson_BaseDomain,
  Worker_EdgeCache_DeleteCachedJson_Cache,
  Worker_EdgeCache_DeleteCachedJson_Name,
  Worker_EdgeCache_DeleteCachedJson_Returns,
  Worker_EdgeCache_GetEdgeCache_Returns,
  Worker_EdgeCache_GetEdgeCache_Storage,
  Worker_EdgeCache_ReadCachedJson_BaseDomain,
  Worker_EdgeCache_ReadCachedJson_Cache,
  Worker_EdgeCache_ReadCachedJson_Name,
  Worker_EdgeCache_ReadCachedJson_Response,
  Worker_EdgeCache_ReadCachedJson_Returns,
  Worker_EdgeCache_WriteCachedJson_BaseDomain,
  Worker_EdgeCache_WriteCachedJson_Cache,
  Worker_EdgeCache_WriteCachedJson_Name,
  Worker_EdgeCache_WriteCachedJson_Returns,
  Worker_EdgeCache_WriteCachedJson_Value,
} from '../types/worker/edge-cache.d.ts';

/**
 * Worker - Edge Cache - Cache Key URL.
 *
 * Builds the internal URL a cached answer is stored under. The Cache API is only ever
 * read by this Worker, so the URL never answers a visitor directly.
 *
 * @param {Worker_EdgeCache_CacheKeyUrl_BaseDomain} baseDomain - Base domain.
 * @param {Worker_EdgeCache_CacheKeyUrl_Name}       name       - Name.
 *
 * @returns {Worker_EdgeCache_CacheKeyUrl_Returns}
 *
 * @since UNRELEASED
 */
function cacheKeyUrl(baseDomain: Worker_EdgeCache_CacheKeyUrl_BaseDomain, name: Worker_EdgeCache_CacheKeyUrl_Name): Worker_EdgeCache_CacheKeyUrl_Returns {
  return `https://${baseDomain}/__bsl/cache/${encodeURIComponent(name)}`;
}

/**
 * Worker - Edge Cache - Delete Cached JSON.
 *
 * Removes a saved value once D1 says it is gone, so a later outage cannot bring back
 * a deleted link. Failures are logged and dropped, like a failed save.
 *
 * @param {Worker_EdgeCache_DeleteCachedJson_Cache}      cache      - Cache.
 * @param {Worker_EdgeCache_DeleteCachedJson_BaseDomain} baseDomain - Base domain.
 * @param {Worker_EdgeCache_DeleteCachedJson_Name}       name       - Name.
 *
 * @returns {Worker_EdgeCache_DeleteCachedJson_Returns}
 *
 * @since UNRELEASED
 */
async function deleteCachedJson(cache: Worker_EdgeCache_DeleteCachedJson_Cache, baseDomain: Worker_EdgeCache_DeleteCachedJson_BaseDomain, name: Worker_EdgeCache_DeleteCachedJson_Name): Worker_EdgeCache_DeleteCachedJson_Returns {
  if (cache === undefined) {
    return;
  }

  try {
    await cache.delete(cacheKeyUrl(baseDomain, name));
  } catch (error) {
    console.info(JSON.stringify({
      event: 'edge-cache-delete-failed',
      error: String(error),
    }));
  }

  return;
}

/**
 * Worker - Edge Cache - Get Edge Cache.
 *
 * Returns this data center's default cache, or undefined where the Cache API does
 * not exist, so every caller can treat a missing cache as an empty one.
 *
 * @returns {Worker_EdgeCache_GetEdgeCache_Returns}
 *
 * @since UNRELEASED
 */
function getEdgeCache(): Worker_EdgeCache_GetEdgeCache_Returns {
  const storage: Worker_EdgeCache_GetEdgeCache_Storage = (typeof caches === 'undefined') ? undefined : caches;

  if (storage === undefined) {
    return undefined;
  }

  return storage['default'];
}

/**
 * Worker - Edge Cache - Read Cached JSON.
 *
 * Reads a JSON value this data center saved earlier. Any cache failure or unreadable
 * entry counts as a miss, because the cache only ever backs up D1.
 *
 * @param {Worker_EdgeCache_ReadCachedJson_Cache}      cache      - Cache.
 * @param {Worker_EdgeCache_ReadCachedJson_BaseDomain} baseDomain - Base domain.
 * @param {Worker_EdgeCache_ReadCachedJson_Name}       name       - Name.
 *
 * @returns {Worker_EdgeCache_ReadCachedJson_Returns}
 *
 * @since UNRELEASED
 */
async function readCachedJson(cache: Worker_EdgeCache_ReadCachedJson_Cache, baseDomain: Worker_EdgeCache_ReadCachedJson_BaseDomain, name: Worker_EdgeCache_ReadCachedJson_Name): Worker_EdgeCache_ReadCachedJson_Returns {
  if (cache === undefined) {
    return undefined;
  }

  try {
    const response: Worker_EdgeCache_ReadCachedJson_Response = await cache.match(cacheKeyUrl(baseDomain, name));

    if (response === undefined) {
      return undefined;
    }

    return await response.json();
  } catch {
    return undefined;
  }
}

/**
 * Worker - Edge Cache - Write Cached JSON.
 *
 * Saves a JSON value in this data center for seven days. Failures are logged and
 * dropped, because a missing backup must never break the answer being served.
 *
 * @param {Worker_EdgeCache_WriteCachedJson_Cache}      cache      - Cache.
 * @param {Worker_EdgeCache_WriteCachedJson_BaseDomain} baseDomain - Base domain.
 * @param {Worker_EdgeCache_WriteCachedJson_Name}       name       - Name.
 * @param {Worker_EdgeCache_WriteCachedJson_Value}      value      - Value.
 *
 * @returns {Worker_EdgeCache_WriteCachedJson_Returns}
 *
 * @since UNRELEASED
 */
async function writeCachedJson(cache: Worker_EdgeCache_WriteCachedJson_Cache, baseDomain: Worker_EdgeCache_WriteCachedJson_BaseDomain, name: Worker_EdgeCache_WriteCachedJson_Name, value: Worker_EdgeCache_WriteCachedJson_Value): Worker_EdgeCache_WriteCachedJson_Returns {
  if (cache === undefined) {
    return;
  }

  try {
    await cache.put(cacheKeyUrl(baseDomain, name), new Response(JSON.stringify(value), {
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=604800',
      },
    }));
  } catch (error) {
    console.info(JSON.stringify({
      event: 'edge-cache-put-failed',
      error: String(error),
    }));
  }

  return;
}

export {
  deleteCachedJson,
  getEdgeCache,
  readCachedJson,
  writeCachedJson,
};
