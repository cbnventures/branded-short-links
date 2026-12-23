/**
 * Worker - Edge Cache - Cache Key URL.
 *
 * @since UNRELEASED
 */
export type Worker_EdgeCache_CacheKeyUrl_BaseDomain = string;

export type Worker_EdgeCache_CacheKeyUrl_Name = string;

export type Worker_EdgeCache_CacheKeyUrl_Returns = string;

/**
 * Worker - Edge Cache - Delete Cached JSON.
 *
 * @since UNRELEASED
 */
export type Worker_EdgeCache_DeleteCachedJson_Cache = Cache | undefined;

export type Worker_EdgeCache_DeleteCachedJson_BaseDomain = string;

export type Worker_EdgeCache_DeleteCachedJson_Name = string;

export type Worker_EdgeCache_DeleteCachedJson_Returns = Promise<void>;

/**
 * Worker - Edge Cache - Get Edge Cache.
 *
 * @since UNRELEASED
 */
export type Worker_EdgeCache_GetEdgeCache_Returns = Cache | undefined;

export type Worker_EdgeCache_GetEdgeCache_Storage = CacheStorage | undefined;

/**
 * Worker - Edge Cache - Read Cached JSON.
 *
 * @since UNRELEASED
 */
export type Worker_EdgeCache_ReadCachedJson_Cache = Cache | undefined;

export type Worker_EdgeCache_ReadCachedJson_BaseDomain = string;

export type Worker_EdgeCache_ReadCachedJson_Name = string;

export type Worker_EdgeCache_ReadCachedJson_Returns = Promise<unknown>;

export type Worker_EdgeCache_ReadCachedJson_Response = Response | undefined;

/**
 * Worker - Edge Cache - Write Cached JSON.
 *
 * @since UNRELEASED
 */
export type Worker_EdgeCache_WriteCachedJson_Cache = Cache | undefined;

export type Worker_EdgeCache_WriteCachedJson_BaseDomain = string;

export type Worker_EdgeCache_WriteCachedJson_Name = string;

export type Worker_EdgeCache_WriteCachedJson_Value = unknown;

export type Worker_EdgeCache_WriteCachedJson_Returns = Promise<void>;
