import { APP_LINKS_API_PATH } from '../lib/item.js';
import { getPublicHost } from '../lib/public-host.js';
import { d1DailyLimitErrorPattern, trailingSlashPattern } from '../lib/regex.js';
import { databaseConfigSchema, linkItemSchema } from '../lib/schema.js';
import { matchV2Route, v2Error } from './api-v2.js';
import { handleDatabaseAppApiV2 } from './database-app-api-v2.js';
import { handleDatabaseAppLinksRequest } from './database-app-api.js';
import {
  describeDatabaseProblem,
  findLinkByShortcode,
  flushClickCounts,
  isOwnedDatabase,
  parseSettingRows,
  parseTrackerRows,
  pruneClickCounts,
  pruneReplacementRecords,
  readRedirectSnapshot,
  toUtcDay,
} from './database.js';
import {
  deleteCachedJson,
  getEdgeCache,
  readCachedJson,
  writeCachedJson,
} from './edge-cache.js';
import {
  handleRequest,
  reservedAppPathRegex,
  reservedPathNotFoundResponse,
} from './handlers.js';
import { sendEventNotification } from './notify.js';

import type {
  Worker_DatabaseHandlers_CachePutIntervalMs,
  Worker_DatabaseHandlers_ClickFlushIntervalMs,
  Worker_DatabaseHandlers_CreateDatabaseWorker_ConfigErrorNotifiers,
  Worker_DatabaseHandlers_CreateDatabaseWorker_Fetch_Ctx,
  Worker_DatabaseHandlers_CreateDatabaseWorker_Fetch_Env,
  Worker_DatabaseHandlers_CreateDatabaseWorker_Fetch_Request,
  Worker_DatabaseHandlers_CreateDatabaseWorker_Fetch_Returns,
  Worker_DatabaseHandlers_CreateDatabaseWorker_RawConfig,
  Worker_DatabaseHandlers_CreateDatabaseWorker_Result,
  Worker_DatabaseHandlers_CreateDatabaseWorker_Returns,
  Worker_DatabaseHandlers_CreateDatabaseWorker_Scheduled_Controller,
  Worker_DatabaseHandlers_CreateDatabaseWorker_Scheduled_Ctx,
  Worker_DatabaseHandlers_CreateDatabaseWorker_Scheduled_Env,
  Worker_DatabaseHandlers_CreateDatabaseWorker_Scheduled_Returns,
  Worker_DatabaseHandlers_CreateDatabaseWorker_Scheduled_WorkerName,
  Worker_DatabaseHandlers_CreateDatabaseWorker_State,
  Worker_DatabaseHandlers_D1DailyLimitErrorRegex,
  Worker_DatabaseHandlers_FlushClickBuffer_ContentDb,
  Worker_DatabaseHandlers_FlushClickBuffer_Entries,
  Worker_DatabaseHandlers_FlushClickBuffer_Now,
  Worker_DatabaseHandlers_FlushClickBuffer_Returns,
  Worker_DatabaseHandlers_FlushClickBuffer_State,
  Worker_DatabaseHandlers_ForgetRedirect_BaseDomain,
  Worker_DatabaseHandlers_ForgetRedirect_Cache,
  Worker_DatabaseHandlers_ForgetRedirect_Ctx,
  Worker_DatabaseHandlers_ForgetRedirect_Returns,
  Worker_DatabaseHandlers_ForgetRedirect_Shortcode,
  Worker_DatabaseHandlers_ForgetRedirect_State,
  Worker_DatabaseHandlers_HandleDatabaseRequest_AppBindings,
  Worker_DatabaseHandlers_HandleDatabaseRequest_Cache,
  Worker_DatabaseHandlers_HandleDatabaseRequest_CachedItem,
  Worker_DatabaseHandlers_HandleDatabaseRequest_CachedResult,
  Worker_DatabaseHandlers_HandleDatabaseRequest_Config,
  Worker_DatabaseHandlers_HandleDatabaseRequest_ConfigResponse,
  Worker_DatabaseHandlers_HandleDatabaseRequest_ContentDb,
  Worker_DatabaseHandlers_HandleDatabaseRequest_Ctx,
  Worker_DatabaseHandlers_HandleDatabaseRequest_EmailBinding,
  Worker_DatabaseHandlers_HandleDatabaseRequest_Env,
  Worker_DatabaseHandlers_HandleDatabaseRequest_FallbackSnapshot,
  Worker_DatabaseHandlers_HandleDatabaseRequest_Item,
  Worker_DatabaseHandlers_HandleDatabaseRequest_ItemResult,
  Worker_DatabaseHandlers_HandleDatabaseRequest_Link,
  Worker_DatabaseHandlers_HandleDatabaseRequest_NotificationPromise,
  Worker_DatabaseHandlers_HandleDatabaseRequest_Now,
  Worker_DatabaseHandlers_HandleDatabaseRequest_Pathname,
  Worker_DatabaseHandlers_HandleDatabaseRequest_Request,
  Worker_DatabaseHandlers_HandleDatabaseRequest_RequestUrl,
  Worker_DatabaseHandlers_HandleDatabaseRequest_Response,
  Worker_DatabaseHandlers_HandleDatabaseRequest_Returns,
  Worker_DatabaseHandlers_HandleDatabaseRequest_SessionBindings,
  Worker_DatabaseHandlers_HandleDatabaseRequest_Snapshot,
  Worker_DatabaseHandlers_HandleDatabaseRequest_State,
  Worker_DatabaseHandlers_HandleDatabaseRequest_V2Route,
  Worker_DatabaseHandlers_InvalidConfigurationResponse_Ctx,
  Worker_DatabaseHandlers_InvalidConfigurationResponse_EmailBinding,
  Worker_DatabaseHandlers_InvalidConfigurationResponse_Error,
  Worker_DatabaseHandlers_InvalidConfigurationResponse_NotificationPromise,
  Worker_DatabaseHandlers_InvalidConfigurationResponse_Notifiers,
  Worker_DatabaseHandlers_InvalidConfigurationResponse_Request,
  Worker_DatabaseHandlers_InvalidConfigurationResponse_RequestUrl,
  Worker_DatabaseHandlers_InvalidConfigurationResponse_Returns,
  Worker_DatabaseHandlers_IsDailyLimitError_Message,
  Worker_DatabaseHandlers_IsDailyLimitError_Returns,
  Worker_DatabaseHandlers_LoadSnapshot_ContentDb,
  Worker_DatabaseHandlers_LoadSnapshot_Now,
  Worker_DatabaseHandlers_LoadSnapshot_Returns,
  Worker_DatabaseHandlers_LoadSnapshot_Rows,
  Worker_DatabaseHandlers_LoadSnapshot_Snapshot,
  Worker_DatabaseHandlers_LoadSnapshot_State,
  Worker_DatabaseHandlers_LoadSnapshot_WorkerName,
  Worker_DatabaseHandlers_NextUtcMidnight_Date,
  Worker_DatabaseHandlers_NextUtcMidnight_Now,
  Worker_DatabaseHandlers_NextUtcMidnight_Returns,
  Worker_DatabaseHandlers_NoteDatabaseError_Error,
  Worker_DatabaseHandlers_NoteDatabaseError_Event,
  Worker_DatabaseHandlers_NoteDatabaseError_Message,
  Worker_DatabaseHandlers_NoteDatabaseError_Now,
  Worker_DatabaseHandlers_NoteDatabaseError_Returns,
  Worker_DatabaseHandlers_NoteDatabaseError_State,
  Worker_DatabaseHandlers_RecordClick_BufferKey,
  Worker_DatabaseHandlers_RecordClick_ContentDb,
  Worker_DatabaseHandlers_RecordClick_Ctx,
  Worker_DatabaseHandlers_RecordClick_Day,
  Worker_DatabaseHandlers_RecordClick_DeferredFlushPromise,
  Worker_DatabaseHandlers_RecordClick_Delay,
  Worker_DatabaseHandlers_RecordClick_DelayPromise,
  Worker_DatabaseHandlers_RecordClick_Existing,
  Worker_DatabaseHandlers_RecordClick_LinkId,
  Worker_DatabaseHandlers_RecordClick_Now,
  Worker_DatabaseHandlers_RecordClick_Returns,
  Worker_DatabaseHandlers_RecordClick_State,
  Worker_DatabaseHandlers_RememberRedirect_BaseDomain,
  Worker_DatabaseHandlers_RememberRedirect_Cache,
  Worker_DatabaseHandlers_RememberRedirect_Ctx,
  Worker_DatabaseHandlers_RememberRedirect_Item,
  Worker_DatabaseHandlers_RememberRedirect_LastPutAt,
  Worker_DatabaseHandlers_RememberRedirect_Now,
  Worker_DatabaseHandlers_RememberRedirect_Returns,
  Worker_DatabaseHandlers_RememberRedirect_State,
  Worker_DatabaseHandlers_ReportPrune_Owned,
  Worker_DatabaseHandlers_ReportPrune_PrunePromise,
  Worker_DatabaseHandlers_ReportPrune_Returns,
  Worker_DatabaseHandlers_ReportPrune_Role,
  Worker_DatabaseHandlers_ResolveAppBindings_Env,
  Worker_DatabaseHandlers_ResolveAppBindings_Returns,
  Worker_DatabaseHandlers_ResolveSessionBindings_Env,
  Worker_DatabaseHandlers_ResolveSessionBindings_Returns,
  Worker_DatabaseHandlers_SnapshotTtlMs,
  Worker_DatabaseHandlers_SyntheticConfig_Config,
  Worker_DatabaseHandlers_SyntheticConfig_Item,
  Worker_DatabaseHandlers_SyntheticConfig_Notifiers,
  Worker_DatabaseHandlers_SyntheticConfig_Returns,
  Worker_DatabaseHandlers_SyntheticConfig_Snapshot,
} from '../types/worker/database-handlers.d.ts';

/**
 * Worker - Database Handlers - Cache Put Interval Ms.
 *
 * Each isolate saves a shortcode's last answer in the Cache API at most once an
 * hour, on its first redirect, so cache writes stay rare.
 *
 * @since UNRELEASED
 */
const cachePutIntervalMs: Worker_DatabaseHandlers_CachePutIntervalMs = 3600000;

/**
 * Worker - Database Handlers - Click Flush Interval Ms.
 *
 * Buffered clicks are written at most once per 20 seconds per isolate. A deferred
 * flush waits at most this long, inside Workers' 30-second waitUntil limit.
 *
 * @since UNRELEASED
 */
const clickFlushIntervalMs: Worker_DatabaseHandlers_ClickFlushIntervalMs = 20000;

/**
 * Worker - Database Handlers - D1 Daily Limit Error Regex.
 *
 * Case-insensitive match for D1's daily-limit errors. After one, click counting
 * stops until 00:00 UTC so the remaining writes are left for edits.
 *
 * @since UNRELEASED
 */
const d1DailyLimitErrorRegex: Worker_DatabaseHandlers_D1DailyLimitErrorRegex = new RegExp(d1DailyLimitErrorPattern, 'i');

/**
 * Worker - Database Handlers - Snapshot Ttl Ms.
 *
 * Trackers and settings stay in isolate memory for up to a minute, so a tracker or
 * settings edit can take that long to apply. Links are never cached.
 *
 * @since UNRELEASED
 */
const snapshotTtlMs: Worker_DatabaseHandlers_SnapshotTtlMs = 60000;

/**
 * Worker - Database Handlers - Next Utc Midnight.
 *
 * Returns the next 00:00 UTC after a timestamp, which is when D1's Free-plan
 * daily limits reset.
 *
 * @param {Worker_DatabaseHandlers_NextUtcMidnight_Now} now - Now.
 *
 * @returns {Worker_DatabaseHandlers_NextUtcMidnight_Returns}
 *
 * @since UNRELEASED
 */
function nextUtcMidnight(now: Worker_DatabaseHandlers_NextUtcMidnight_Now): Worker_DatabaseHandlers_NextUtcMidnight_Returns {
  const date: Worker_DatabaseHandlers_NextUtcMidnight_Date = new Date(now);

  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + 1);
}

/**
 * Worker - Database Handlers - Is Daily Limit Error.
 *
 * Tells whether a D1 error message is the Free-plan daily row read or write limit,
 * in either documented wording, and nothing broader.
 *
 * @param {Worker_DatabaseHandlers_IsDailyLimitError_Message} message - Message.
 *
 * @returns {Worker_DatabaseHandlers_IsDailyLimitError_Returns}
 *
 * @since UNRELEASED
 */
function isDailyLimitError(message: Worker_DatabaseHandlers_IsDailyLimitError_Message): Worker_DatabaseHandlers_IsDailyLimitError_Returns {
  return d1DailyLimitErrorRegex.test(message);
}

/**
 * Worker - Database Handlers - Note Database Error.
 *
 * Logs a D1 failure. A daily-limit error also pauses click counting until the next
 * 00:00 UTC and drops buffered clicks, leaving the writes for edits.
 *
 * @param {Worker_DatabaseHandlers_NoteDatabaseError_State} state - State.
 * @param {Worker_DatabaseHandlers_NoteDatabaseError_Event} event - Event.
 * @param {Worker_DatabaseHandlers_NoteDatabaseError_Error} error - Error.
 * @param {Worker_DatabaseHandlers_NoteDatabaseError_Now}   now   - Now.
 *
 * @returns {Worker_DatabaseHandlers_NoteDatabaseError_Returns}
 *
 * @since UNRELEASED
 */
function noteDatabaseError(state: Worker_DatabaseHandlers_NoteDatabaseError_State, event: Worker_DatabaseHandlers_NoteDatabaseError_Event, error: Worker_DatabaseHandlers_NoteDatabaseError_Error, now: Worker_DatabaseHandlers_NoteDatabaseError_Now): Worker_DatabaseHandlers_NoteDatabaseError_Returns {
  const message: Worker_DatabaseHandlers_NoteDatabaseError_Message = String(error);

  console.info(JSON.stringify({
    event,
    error: message,
  }));

  if (isDailyLimitError(message) === true) {
    Reflect.set(state, 'clicksPausedUntil', nextUtcMidnight(now));

    state['clickBuffer'].clear();
  }

  return;
}

/**
 * Worker - Database Handlers - Flush Click Buffer.
 *
 * Writes every buffered click in one batch and empties the buffer. A failed flush is
 * logged and dropped, never retried, so the redirect path stays fast.
 *
 * @param {Worker_DatabaseHandlers_FlushClickBuffer_State}     state     - State.
 * @param {Worker_DatabaseHandlers_FlushClickBuffer_ContentDb} contentDb - Content db.
 * @param {Worker_DatabaseHandlers_FlushClickBuffer_Now}       now       - Now.
 *
 * @returns {Worker_DatabaseHandlers_FlushClickBuffer_Returns}
 *
 * @since UNRELEASED
 */
async function flushClickBuffer(state: Worker_DatabaseHandlers_FlushClickBuffer_State, contentDb: Worker_DatabaseHandlers_FlushClickBuffer_ContentDb, now: Worker_DatabaseHandlers_FlushClickBuffer_Now): Worker_DatabaseHandlers_FlushClickBuffer_Returns {
  const entries: Worker_DatabaseHandlers_FlushClickBuffer_Entries = Array.from(state['clickBuffer'].values());

  state['clickBuffer'].clear();

  Reflect.set(state, 'lastFlushAt', now);

  try {
    await flushClickCounts(contentDb, entries);
  } catch (error) {
    noteDatabaseError(state, 'database-click-flush-failed', error, Date.now());
  }

  return;
}

/**
 * Worker - Database Handlers - Record Click.
 *
 * Adds one click to the isolate's buffer and makes sure a flush will run: now when
 * the last one was 20 seconds ago, or deferred in waitUntil until then.
 *
 * @param {Worker_DatabaseHandlers_RecordClick_State}     state     - State.
 * @param {Worker_DatabaseHandlers_RecordClick_ContentDb} contentDb - Content db.
 * @param {Worker_DatabaseHandlers_RecordClick_LinkId}    linkId    - Link id.
 * @param {Worker_DatabaseHandlers_RecordClick_Now}       now       - Now.
 * @param {Worker_DatabaseHandlers_RecordClick_Ctx}       ctx       - Ctx.
 *
 * @returns {Worker_DatabaseHandlers_RecordClick_Returns}
 *
 * @since UNRELEASED
 */
function recordClick(state: Worker_DatabaseHandlers_RecordClick_State, contentDb: Worker_DatabaseHandlers_RecordClick_ContentDb, linkId: Worker_DatabaseHandlers_RecordClick_LinkId, now: Worker_DatabaseHandlers_RecordClick_Now, ctx: Worker_DatabaseHandlers_RecordClick_Ctx): Worker_DatabaseHandlers_RecordClick_Returns {
  if (now < state['clicksPausedUntil']) {
    return;
  }

  const day: Worker_DatabaseHandlers_RecordClick_Day = toUtcDay(now);
  const bufferKey: Worker_DatabaseHandlers_RecordClick_BufferKey = `${linkId} ${day}`;
  const existing: Worker_DatabaseHandlers_RecordClick_Existing = state['clickBuffer'].get(bufferKey);

  state['clickBuffer'].set(bufferKey, {
    linkId,
    day,
    clicks: (existing === undefined) ? 1 : existing['clicks'] + 1,
  });

  // A deferred flush is already waiting, and it writes this click too.
  if (state['flushPending'] === true) {
    return;
  }

  const delay: Worker_DatabaseHandlers_RecordClick_Delay = Math.max(0, clickFlushIntervalMs - (now - state['lastFlushAt']));

  if (delay === 0) {
    ctx.waitUntil(flushClickBuffer(state, contentDb, now));

    return;
  }

  Reflect.set(state, 'flushPending', true);

  // A quiet burst gets no later redirect to flush it, so this one waits out the interval itself.
  const delayPromise: Worker_DatabaseHandlers_RecordClick_DelayPromise = new Promise((resolvePromise) => {
    setTimeout(resolvePromise, delay);

    return;
  });
  const deferredFlushPromise: Worker_DatabaseHandlers_RecordClick_DeferredFlushPromise = delayPromise.then(async () => {
    Reflect.set(state, 'flushPending', false);

    await flushClickBuffer(state, contentDb, Date.now());

    return;
  });

  ctx.waitUntil(deferredFlushPromise);

  return;
}

/**
 * Worker - Database Handlers - Remember Redirect.
 *
 * Saves a shortcode's answer in this data center's cache on the isolate's first
 * redirect of it each hour, so a D1 outage can still serve it.
 *
 * @param {Worker_DatabaseHandlers_RememberRedirect_State}      state      - State.
 * @param {Worker_DatabaseHandlers_RememberRedirect_Cache}      cache      - Cache.
 * @param {Worker_DatabaseHandlers_RememberRedirect_BaseDomain} baseDomain - Base domain.
 * @param {Worker_DatabaseHandlers_RememberRedirect_Item}       item       - Item.
 * @param {Worker_DatabaseHandlers_RememberRedirect_Now}        now        - Now.
 * @param {Worker_DatabaseHandlers_RememberRedirect_Ctx}        ctx        - Ctx.
 *
 * @returns {Worker_DatabaseHandlers_RememberRedirect_Returns}
 *
 * @since UNRELEASED
 */
function rememberRedirect(state: Worker_DatabaseHandlers_RememberRedirect_State, cache: Worker_DatabaseHandlers_RememberRedirect_Cache, baseDomain: Worker_DatabaseHandlers_RememberRedirect_BaseDomain, item: Worker_DatabaseHandlers_RememberRedirect_Item, now: Worker_DatabaseHandlers_RememberRedirect_Now, ctx: Worker_DatabaseHandlers_RememberRedirect_Ctx): Worker_DatabaseHandlers_RememberRedirect_Returns {
  if (cache === undefined) {
    return;
  }

  const lastPutAt: Worker_DatabaseHandlers_RememberRedirect_LastPutAt = state['lastCachePutAt'].get(item['shortcode']);

  if (lastPutAt !== undefined && now - lastPutAt < cachePutIntervalMs) {
    return;
  }

  state['lastCachePutAt'].set(item['shortcode'], now);

  ctx.waitUntil(writeCachedJson(cache, baseDomain, `redirect${item['shortcode']}`, item));

  return;
}

/**
 * Worker - Database Handlers - Forget Redirect.
 *
 * Deletes a shortcode's saved answer once D1 says the link is gone, so a later outage
 * cannot serve a deleted link from this data center's cache.
 *
 * @param {Worker_DatabaseHandlers_ForgetRedirect_State}      state      - State.
 * @param {Worker_DatabaseHandlers_ForgetRedirect_Cache}      cache      - Cache.
 * @param {Worker_DatabaseHandlers_ForgetRedirect_BaseDomain} baseDomain - Base domain.
 * @param {Worker_DatabaseHandlers_ForgetRedirect_Shortcode}  shortcode  - Shortcode.
 * @param {Worker_DatabaseHandlers_ForgetRedirect_Ctx}        ctx        - Ctx.
 *
 * @returns {Worker_DatabaseHandlers_ForgetRedirect_Returns}
 *
 * @since UNRELEASED
 */
function forgetRedirect(state: Worker_DatabaseHandlers_ForgetRedirect_State, cache: Worker_DatabaseHandlers_ForgetRedirect_Cache, baseDomain: Worker_DatabaseHandlers_ForgetRedirect_BaseDomain, shortcode: Worker_DatabaseHandlers_ForgetRedirect_Shortcode, ctx: Worker_DatabaseHandlers_ForgetRedirect_Ctx): Worker_DatabaseHandlers_ForgetRedirect_Returns {
  if (cache === undefined) {
    return;
  }

  state['lastCachePutAt'].delete(shortcode);

  ctx.waitUntil(deleteCachedJson(cache, baseDomain, `redirect${shortcode}`));

  return;
}

/**
 * Worker - Database Handlers - Load Snapshot.
 *
 * Returns the trackers and settings, re-read from D1 when the copy in memory is a
 * minute old. Foreign markers are an error; an older schema version is not.
 *
 * @param {Worker_DatabaseHandlers_LoadSnapshot_State}      state      - State.
 * @param {Worker_DatabaseHandlers_LoadSnapshot_ContentDb}  contentDb  - Content db.
 * @param {Worker_DatabaseHandlers_LoadSnapshot_WorkerName} workerName - Worker name.
 * @param {Worker_DatabaseHandlers_LoadSnapshot_Now}        now        - Now.
 *
 * @returns {Worker_DatabaseHandlers_LoadSnapshot_Returns}
 *
 * @since UNRELEASED
 */
async function loadSnapshot(state: Worker_DatabaseHandlers_LoadSnapshot_State, contentDb: Worker_DatabaseHandlers_LoadSnapshot_ContentDb, workerName: Worker_DatabaseHandlers_LoadSnapshot_WorkerName, now: Worker_DatabaseHandlers_LoadSnapshot_Now): Worker_DatabaseHandlers_LoadSnapshot_Returns {
  if (state['snapshot'] !== undefined && now - state['snapshotLoadedAt'] < snapshotTtlMs) {
    return state['snapshot'];
  }

  const rows: Worker_DatabaseHandlers_LoadSnapshot_Rows = await readRedirectSnapshot(contentDb);

  if (isOwnedDatabase(rows['meta'], 'content', workerName) === false) {
    throw new Error('The content database does not belong to this Worker');
  }

  const snapshot: Worker_DatabaseHandlers_LoadSnapshot_Snapshot = {
    settings: parseSettingRows(rows['settings']),
    trackers: parseTrackerRows(rows['trackers']),
  };

  Reflect.set(state, 'snapshot', snapshot);

  Reflect.set(state, 'snapshotLoadedAt', now);

  return snapshot;
}

/**
 * Worker - Database Handlers - Synthetic Config.
 *
 * Builds a Config-mode config from D1 answers, so misses, landing pages, fallbacks,
 * trackers, and redirects behave exactly as in Config mode.
 *
 * @param {Worker_DatabaseHandlers_SyntheticConfig_Config}    config    - Config.
 * @param {Worker_DatabaseHandlers_SyntheticConfig_Snapshot}  snapshot  - Snapshot.
 * @param {Worker_DatabaseHandlers_SyntheticConfig_Item}      item      - Item.
 * @param {Worker_DatabaseHandlers_SyntheticConfig_Notifiers} notifiers - Notifiers.
 *
 * @returns {Worker_DatabaseHandlers_SyntheticConfig_Returns}
 *
 * @since UNRELEASED
 */
function syntheticConfig(config: Worker_DatabaseHandlers_SyntheticConfig_Config, snapshot: Worker_DatabaseHandlers_SyntheticConfig_Snapshot, item: Worker_DatabaseHandlers_SyntheticConfig_Item, notifiers: Worker_DatabaseHandlers_SyntheticConfig_Notifiers): Worker_DatabaseHandlers_SyntheticConfig_Returns {
  return {
    settings: config['settings'],
    links: {
      root_page: snapshot['settings']['root_page'],
      fallback_url: snapshot['settings']['fallback_url'],
      items: (item === undefined) ? [] : [item],
    },
    trackers: snapshot['trackers'],
    notifiers,
  };
}

/**
 * Worker - Database Handlers - Handle Database Request.
 *
 * Routes a Database-mode request: the reserved prefix first, then one link lookup.
 * Redirects need only BSL_DB; a D1 failure serves the cache or fallback, never a 5xx.
 *
 * @param {Worker_DatabaseHandlers_HandleDatabaseRequest_Request}      request      - Request.
 * @param {Worker_DatabaseHandlers_HandleDatabaseRequest_Config}       config       - Config.
 * @param {Worker_DatabaseHandlers_HandleDatabaseRequest_Env}          env          - Env.
 * @param {Worker_DatabaseHandlers_HandleDatabaseRequest_State}        state        - State.
 * @param {Worker_DatabaseHandlers_HandleDatabaseRequest_Ctx}          ctx          - Ctx.
 * @param {Worker_DatabaseHandlers_HandleDatabaseRequest_EmailBinding} emailBinding - Email binding.
 *
 * @returns {Worker_DatabaseHandlers_HandleDatabaseRequest_Returns}
 *
 * @since UNRELEASED
 */
async function handleDatabaseRequest(request: Worker_DatabaseHandlers_HandleDatabaseRequest_Request, config: Worker_DatabaseHandlers_HandleDatabaseRequest_Config, env: Worker_DatabaseHandlers_HandleDatabaseRequest_Env, state: Worker_DatabaseHandlers_HandleDatabaseRequest_State, ctx: Worker_DatabaseHandlers_HandleDatabaseRequest_Ctx, emailBinding?: Worker_DatabaseHandlers_HandleDatabaseRequest_EmailBinding): Worker_DatabaseHandlers_HandleDatabaseRequest_Returns {
  const now: Worker_DatabaseHandlers_HandleDatabaseRequest_Now = Date.now();
  const requestUrl: Worker_DatabaseHandlers_HandleDatabaseRequest_RequestUrl = new URL(request['url']);
  const pathname: Worker_DatabaseHandlers_HandleDatabaseRequest_Pathname = requestUrl['pathname'].replace(trailingSlashPattern, '') || '/';

  // The app API owns the whole /__bsl/ prefix. The redirect path below never reads the auth database.
  if (reservedAppPathRegex.test(pathname) === true) {
    const v2Route: Worker_DatabaseHandlers_HandleDatabaseRequest_V2Route = matchV2Route(pathname);

    if (pathname !== APP_LINKS_API_PATH && v2Route === undefined) {
      return reservedPathNotFoundResponse(request);
    }

    // The session is the auth-only probe rotate-pepper uses, so it needs only the auth database and the pepper.
    if (v2Route !== undefined && v2Route['resource'] === 'session') {
      const sessionBindings: Worker_DatabaseHandlers_HandleDatabaseRequest_SessionBindings = resolveSessionBindings(env);

      if (sessionBindings !== undefined) {
        return handleDatabaseAppApiV2(request, config, sessionBindings, state, v2Route, ctx, emailBinding, env['BSL_SIGN_IN_RATE_LIMIT']);
      }
    }

    const appBindings: Worker_DatabaseHandlers_HandleDatabaseRequest_AppBindings = resolveAppBindings(env);

    // Only the signed-in API needs the auth database and the pepper; redirects keep working without them.
    if (appBindings === undefined) {
      console.info(JSON.stringify({
        event: 'database-bindings-missing',
      }));

      const configResponse: Worker_DatabaseHandlers_HandleDatabaseRequest_ConfigResponse = invalidConfigurationResponse(request, config['notifiers'], 'The app API needs the BSL_DB and BSL_AUTH_DB bindings and the BSL_TOKEN_PEPPER secret', ctx, emailBinding);

      // v2 clients read a machine-readable code from the v2 error envelope; v1 keeps its old answer.
      if (v2Route !== undefined) {
        return v2Error(request, 500, 'configuration_error', 'This Worker\'s Database mode setup is incomplete.');
      }

      return configResponse;
    }

    if (v2Route !== undefined) {
      return handleDatabaseAppApiV2(request, config, appBindings, state, v2Route, ctx, emailBinding, env['BSL_SIGN_IN_RATE_LIMIT']);
    }

    return handleDatabaseAppLinksRequest(request, config, appBindings, ctx, emailBinding, env['BSL_SIGN_IN_RATE_LIMIT']);
  }

  // Other methods get the Config-mode 405 without touching D1.
  if (request['method'] !== 'GET' && request['method'] !== 'HEAD') {
    return handleRequest(request, syntheticConfig(config, {
      settings: {
        root_page: true,
        fallback_url: undefined,
      },
      trackers: [],
    }, undefined, config['notifiers']), ctx, emailBinding);
  }

  const contentDb: Worker_DatabaseHandlers_HandleDatabaseRequest_ContentDb = env['BSL_DB'];
  const cache: Worker_DatabaseHandlers_HandleDatabaseRequest_Cache = getEdgeCache();
  let snapshot: Worker_DatabaseHandlers_HandleDatabaseRequest_Snapshot = undefined;
  let link: Worker_DatabaseHandlers_HandleDatabaseRequest_Link = null;

  try {
    // A missing binding takes the rate-limited database-error path below, named here so the log says which one.
    if (contentDb === undefined) {
      console.info(JSON.stringify({
        event: 'database-binding-missing',
        binding: 'BSL_DB',
      }));

      throw new Error('The BSL_DB binding is missing');
    }

    snapshot = await loadSnapshot(state, contentDb, config['settings']['worker_name'], now);

    // Latency check (M1 exit): this lookup is the round trip to measure from distant data centers.
    if (pathname !== '/') {
      link = await findLinkByShortcode(contentDb, pathname);
    }
  } catch (error) {
    noteDatabaseError(state, 'database-redirect-read-failed', error, now);

    // One database-error alert replaces the unknown-short-link alerts an outage would cause.
    const notificationPromise: Worker_DatabaseHandlers_HandleDatabaseRequest_NotificationPromise = sendEventNotification(config['notifiers'], 'database-error', {
      path: requestUrl['pathname'],
      error: describeDatabaseProblem('content', String(error)),
    }, emailBinding);

    ctx.waitUntil(notificationPromise);

    if (pathname !== '/') {
      const cachedResult: Worker_DatabaseHandlers_HandleDatabaseRequest_CachedResult = linkItemSchema.safeParse(await readCachedJson(cache, getPublicHost(config['settings'], request['url']), `redirect${pathname}`));

      if (cachedResult['success'] === true) {
        const cachedItem: Worker_DatabaseHandlers_HandleDatabaseRequest_CachedItem = cachedResult['data'];

        console.info(JSON.stringify({
          shortcode: cachedItem['shortcode'],
          redirect_url: cachedItem['redirect_url'],
          http_response: cachedItem['http_response'],
          trackers: [],
          source: 'edge-cache',
        }));

        return Response.redirect(cachedItem['redirect_url'], cachedItem['http_response']);
      }
    }

    // No cached answer: the last settings this isolate saw (or the defaults), with no further notifications.
    const fallbackSnapshot: Worker_DatabaseHandlers_HandleDatabaseRequest_FallbackSnapshot = {
      settings: (state['snapshot'] === undefined) ? {
        root_page: true,
        fallback_url: undefined,
      } : state['snapshot']['settings'],
      trackers: [],
    };

    return handleRequest(request, syntheticConfig(config, fallbackSnapshot, undefined, []), ctx, emailBinding);
  }

  const itemResult: Worker_DatabaseHandlers_HandleDatabaseRequest_ItemResult = (link === null) ? undefined : linkItemSchema.safeParse({
    shortcode: pathname,
    http_response: link['http_response'],
    redirect_url: link['redirect_url'],
  });
  const item: Worker_DatabaseHandlers_HandleDatabaseRequest_Item = (itemResult !== undefined && itemResult['success'] === true) ? itemResult['data'] : undefined;
  const response: Worker_DatabaseHandlers_HandleDatabaseRequest_Response = await handleRequest(request, syntheticConfig(config, snapshot, item, config['notifiers']), ctx, emailBinding);

  if (link === null || item === undefined) {
    // D1 answered, so a cached copy of this shortcode is stale.
    if (pathname !== '/') {
      forgetRedirect(state, cache, getPublicHost(config['settings'], request['url']), pathname, ctx);
    }

    return response;
  }

  // HEAD requests redirect the same way but are not clicks.
  if (request['method'] === 'GET' && contentDb !== undefined) {
    recordClick(state, contentDb, link['id'], now, ctx);
  }

  rememberRedirect(state, cache, getPublicHost(config['settings'], request['url']), item, now, ctx);

  return response;
}

/**
 * Worker - Database Handlers - Invalid Configuration Response.
 *
 * Answers with the existing 500 for a config error and sends the config-error
 * notification, as Config mode does for an invalid config.
 *
 * @param {Worker_DatabaseHandlers_InvalidConfigurationResponse_Request}      request      - Request.
 * @param {Worker_DatabaseHandlers_InvalidConfigurationResponse_Notifiers}    notifiers    - Notifiers.
 * @param {Worker_DatabaseHandlers_InvalidConfigurationResponse_Error}        error        - Error.
 * @param {Worker_DatabaseHandlers_InvalidConfigurationResponse_Ctx}          ctx          - Ctx.
 * @param {Worker_DatabaseHandlers_InvalidConfigurationResponse_EmailBinding} emailBinding - Email binding.
 *
 * @returns {Worker_DatabaseHandlers_InvalidConfigurationResponse_Returns}
 *
 * @since UNRELEASED
 */
function invalidConfigurationResponse(request: Worker_DatabaseHandlers_InvalidConfigurationResponse_Request, notifiers: Worker_DatabaseHandlers_InvalidConfigurationResponse_Notifiers, error: Worker_DatabaseHandlers_InvalidConfigurationResponse_Error, ctx: Worker_DatabaseHandlers_InvalidConfigurationResponse_Ctx, emailBinding?: Worker_DatabaseHandlers_InvalidConfigurationResponse_EmailBinding): Worker_DatabaseHandlers_InvalidConfigurationResponse_Returns {
  const requestUrl: Worker_DatabaseHandlers_InvalidConfigurationResponse_RequestUrl = new URL(request['url']);
  const notificationPromise: Worker_DatabaseHandlers_InvalidConfigurationResponse_NotificationPromise = sendEventNotification(notifiers, 'config-error', {
    path: requestUrl['pathname'],
    error,
  }, emailBinding);

  ctx.waitUntil(notificationPromise);

  return new Response(JSON.stringify({
    status: 'error',
    message: 'Invalid configuration',
  }, null, 2), {
    status: 500,
    headers: { 'Content-Type': 'application/json' },
  });
}

/**
 * Worker - Database Handlers - Resolve App Bindings.
 *
 * Returns the two D1 bindings and the token pepper the app API needs, or undefined
 * when any is missing. Redirects never call this.
 *
 * @param {Worker_DatabaseHandlers_ResolveAppBindings_Env} env - Env.
 *
 * @returns {Worker_DatabaseHandlers_ResolveAppBindings_Returns}
 *
 * @since UNRELEASED
 */
function resolveAppBindings(env: Worker_DatabaseHandlers_ResolveAppBindings_Env): Worker_DatabaseHandlers_ResolveAppBindings_Returns {
  if (
    env['BSL_DB'] === undefined
    || env['BSL_AUTH_DB'] === undefined
    || env['BSL_TOKEN_PEPPER'] === undefined
    || env['BSL_TOKEN_PEPPER'] === ''
  ) {
    return undefined;
  }

  return {
    contentDb: env['BSL_DB'],
    authDb: env['BSL_AUTH_DB'],
    pepper: env['BSL_TOKEN_PEPPER'],
  };
}

/**
 * Worker - Database Handlers - Resolve Session Bindings.
 *
 * Returns the auth database and the token pepper the session needs, with the content
 * database only if it is bound, or undefined when either of the first two is missing.
 *
 * @param {Worker_DatabaseHandlers_ResolveSessionBindings_Env} env - Env.
 *
 * @returns {Worker_DatabaseHandlers_ResolveSessionBindings_Returns}
 *
 * @since UNRELEASED
 */
function resolveSessionBindings(env: Worker_DatabaseHandlers_ResolveSessionBindings_Env): Worker_DatabaseHandlers_ResolveSessionBindings_Returns {
  if (
    env['BSL_AUTH_DB'] === undefined
    || env['BSL_TOKEN_PEPPER'] === undefined
    || env['BSL_TOKEN_PEPPER'] === ''
  ) {
    return undefined;
  }

  return {
    contentDb: env['BSL_DB'],
    authDb: env['BSL_AUTH_DB'],
    pepper: env['BSL_TOKEN_PEPPER'],
  };
}

/**
 * Worker - Database Handlers - Report Prune.
 *
 * Logs the outcome of one database's daily prune. A database whose markers do not
 * match this Worker is skipped by the delete itself and logged here.
 *
 * @param {Worker_DatabaseHandlers_ReportPrune_Role}         role         - Role.
 * @param {Worker_DatabaseHandlers_ReportPrune_PrunePromise} prunePromise - Prune promise.
 *
 * @returns {Worker_DatabaseHandlers_ReportPrune_Returns}
 *
 * @since UNRELEASED
 */
async function reportPrune(role: Worker_DatabaseHandlers_ReportPrune_Role, prunePromise: Worker_DatabaseHandlers_ReportPrune_PrunePromise): Worker_DatabaseHandlers_ReportPrune_Returns {
  try {
    const owned: Worker_DatabaseHandlers_ReportPrune_Owned = await prunePromise;

    if (owned === false) {
      console.info(JSON.stringify({
        event: 'database-prune-skipped',
        role,
      }));
    }
  } catch (error) {
    console.info(JSON.stringify({
      event: 'database-prune-failed',
      role,
      error: String(error),
    }));
  }

  return;
}

/**
 * Worker - Database Handlers - Create Database Worker.
 *
 * Builds the Database-mode Worker: the config is validated once, and each isolate
 * keeps its own snapshot, click buffer, and cache-put times.
 *
 * @param {Worker_DatabaseHandlers_CreateDatabaseWorker_RawConfig}            rawConfig            - Raw config.
 * @param {Worker_DatabaseHandlers_CreateDatabaseWorker_ConfigErrorNotifiers} configErrorNotifiers - Config error notifiers.
 *
 * @returns {Worker_DatabaseHandlers_CreateDatabaseWorker_Returns}
 *
 * @since UNRELEASED
 */
function createDatabaseWorker(rawConfig: Worker_DatabaseHandlers_CreateDatabaseWorker_RawConfig, configErrorNotifiers: Worker_DatabaseHandlers_CreateDatabaseWorker_ConfigErrorNotifiers): Worker_DatabaseHandlers_CreateDatabaseWorker_Returns {
  const result: Worker_DatabaseHandlers_CreateDatabaseWorker_Result = databaseConfigSchema.safeParse(rawConfig);
  const state: Worker_DatabaseHandlers_CreateDatabaseWorker_State = {
    snapshot: undefined,
    snapshotLoadedAt: 0,
    clickBuffer: new Map(),
    lastFlushAt: 0,
    clicksPausedUntil: 0,
    flushPending: false,
    lastCachePutAt: new Map(),
  };

  return {
    async fetch(
      request: Worker_DatabaseHandlers_CreateDatabaseWorker_Fetch_Request,
      env: Worker_DatabaseHandlers_CreateDatabaseWorker_Fetch_Env,
      ctx: Worker_DatabaseHandlers_CreateDatabaseWorker_Fetch_Ctx,
    ): Worker_DatabaseHandlers_CreateDatabaseWorker_Fetch_Returns {
      if (result['success'] === false) {
        console.info(JSON.stringify(result['error']['issues']));

        return invalidConfigurationResponse(request, configErrorNotifiers, 'Invalid configuration', ctx, env['BRANDED_SHORT_LINKS_EMAIL']);
      }

      return handleDatabaseRequest(request, result['data'], env, state, ctx, env['BRANDED_SHORT_LINKS_EMAIL']);
    },
    async scheduled(
      controller: Worker_DatabaseHandlers_CreateDatabaseWorker_Scheduled_Controller,
      env: Worker_DatabaseHandlers_CreateDatabaseWorker_Scheduled_Env,
      ctx: Worker_DatabaseHandlers_CreateDatabaseWorker_Scheduled_Ctx,
    ): Worker_DatabaseHandlers_CreateDatabaseWorker_Scheduled_Returns {
      if (result['success'] === false) {
        return;
      }

      const workerName: Worker_DatabaseHandlers_CreateDatabaseWorker_Scheduled_WorkerName = result['data']['settings']['worker_name'];

      // Each database is pruned on its own, and each delete checks that database's markers itself.
      if (env['BSL_DB'] !== undefined) {
        ctx.waitUntil(reportPrune('content', pruneClickCounts(env['BSL_DB'], workerName, controller['scheduledTime'])));
      }

      if (env['BSL_AUTH_DB'] !== undefined) {
        ctx.waitUntil(reportPrune('auth', pruneReplacementRecords(env['BSL_AUTH_DB'], workerName, controller['scheduledTime'])));
      }

      return;
    },
  };
}

export {
  createDatabaseWorker,
  isDailyLimitError,
};
