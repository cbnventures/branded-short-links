import { getPublicHost } from '../lib/public-host.js';
import { linkItemSchema } from '../lib/schema.js';
import {
  hashAccessKey,
  isAccessKeyFormat,
  isLegacyAccessKeyFormat,
  parseBasicCredentials,
  timingSafeBytesEqual,
} from './access-keys.js';
import {
  buildDeployment,
  isDailyLimitMessage,
  nextUtcMidnightIso,
  recordFailedSignIn,
  v2Error,
} from './api-v2.js';
import {
  describeDatabaseProblem,
  hasRequiredSchema,
  isOwnedDatabase,
  markTokenUsed,
  parseSettingRows,
  readAuthState,
  readLinkList,
  toUtcDay,
} from './database.js';
import {
  getEdgeCache,
  readCachedJson,
  writeCachedJson,
} from './edge-cache.js';
import { sendEventNotification } from './notify.js';

import type {
  Worker_DatabaseAppApi_BuildLinksBody_BaseUrl,
  Worker_DatabaseAppApi_BuildLinksBody_Config,
  Worker_DatabaseAppApi_BuildLinksBody_LinkList,
  Worker_DatabaseAppApi_BuildLinksBody_Links,
  Worker_DatabaseAppApi_BuildLinksBody_PublicHost,
  Worker_DatabaseAppApi_BuildLinksBody_Result,
  Worker_DatabaseAppApi_BuildLinksBody_Returns,
  Worker_DatabaseAppApi_BuildLinksBody_Settings,
  Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Bindings,
  Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Body,
  Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Cache,
  Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_CacheName,
  Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Config,
  Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Ctx,
  Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_EmailBinding,
  Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_LinkList,
  Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Now,
  Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Request,
  Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns,
  Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SignInRateLimit,
  Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SignInState,
  Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Verified,
  Worker_DatabaseAppApi_JsonResponse_Body,
  Worker_DatabaseAppApi_JsonResponse_ExtraHeaders,
  Worker_DatabaseAppApi_JsonResponse_Request,
  Worker_DatabaseAppApi_JsonResponse_Returns,
  Worker_DatabaseAppApi_JsonResponse_Status,
  Worker_DatabaseAppApi_NoteTokenUse_AuthDb,
  Worker_DatabaseAppApi_NoteTokenUse_Ctx,
  Worker_DatabaseAppApi_NoteTokenUse_MarkUsedPromise,
  Worker_DatabaseAppApi_NoteTokenUse_Now,
  Worker_DatabaseAppApi_NoteTokenUse_Returns,
  Worker_DatabaseAppApi_NoteTokenUse_Today,
  Worker_DatabaseAppApi_NoteTokenUse_Token,
  Worker_DatabaseAppApi_NotifyDatabaseError_Config,
  Worker_DatabaseAppApi_NotifyDatabaseError_Ctx,
  Worker_DatabaseAppApi_NotifyDatabaseError_EmailBinding,
  Worker_DatabaseAppApi_NotifyDatabaseError_NotificationPromise,
  Worker_DatabaseAppApi_NotifyDatabaseError_Problem,
  Worker_DatabaseAppApi_NotifyDatabaseError_Request,
  Worker_DatabaseAppApi_NotifyDatabaseError_RequestUrl,
  Worker_DatabaseAppApi_NotifyDatabaseError_Returns,
  Worker_DatabaseAppApi_NotifyDatabaseError_Role,
  Worker_DatabaseAppApi_ReadSignInState_ApiVersion,
  Worker_DatabaseAppApi_ReadSignInState_AuthState,
  Worker_DatabaseAppApi_ReadSignInState_Bindings,
  Worker_DatabaseAppApi_ReadSignInState_Config,
  Worker_DatabaseAppApi_ReadSignInState_Credentials,
  Worker_DatabaseAppApi_ReadSignInState_Ctx,
  Worker_DatabaseAppApi_ReadSignInState_EmailBinding,
  Worker_DatabaseAppApi_ReadSignInState_Now,
  Worker_DatabaseAppApi_ReadSignInState_Request,
  Worker_DatabaseAppApi_ReadSignInState_Returns,
  Worker_DatabaseAppApi_RejectedSignInResponse_Config,
  Worker_DatabaseAppApi_RejectedSignInResponse_Ctx,
  Worker_DatabaseAppApi_RejectedSignInResponse_EmailBinding,
  Worker_DatabaseAppApi_RejectedSignInResponse_NotificationPromise,
  Worker_DatabaseAppApi_RejectedSignInResponse_Now,
  Worker_DatabaseAppApi_RejectedSignInResponse_Reason,
  Worker_DatabaseAppApi_RejectedSignInResponse_Request,
  Worker_DatabaseAppApi_RejectedSignInResponse_RequestUrl,
  Worker_DatabaseAppApi_RejectedSignInResponse_Returns,
  Worker_DatabaseAppApi_RejectedSignInResponse_SignInRateLimit,
  Worker_DatabaseAppApi_VerifyDatabaseCredentials_AuthState,
  Worker_DatabaseAppApi_VerifyDatabaseCredentials_Bindings,
  Worker_DatabaseAppApi_VerifyDatabaseCredentials_Config,
  Worker_DatabaseAppApi_VerifyDatabaseCredentials_Credentials,
  Worker_DatabaseAppApi_VerifyDatabaseCredentials_Ctx,
  Worker_DatabaseAppApi_VerifyDatabaseCredentials_EmailBinding,
  Worker_DatabaseAppApi_VerifyDatabaseCredentials_Encoder,
  Worker_DatabaseAppApi_VerifyDatabaseCredentials_IsCurrentKey,
  Worker_DatabaseAppApi_VerifyDatabaseCredentials_KeyChanged,
  Worker_DatabaseAppApi_VerifyDatabaseCredentials_KeyHash,
  Worker_DatabaseAppApi_VerifyDatabaseCredentials_KeyHashBytes,
  Worker_DatabaseAppApi_VerifyDatabaseCredentials_MatchedToken,
  Worker_DatabaseAppApi_VerifyDatabaseCredentials_Now,
  Worker_DatabaseAppApi_VerifyDatabaseCredentials_Request,
  Worker_DatabaseAppApi_VerifyDatabaseCredentials_Returns,
  Worker_DatabaseAppApi_VerifyDatabaseCredentials_SignInRateLimit,
  Worker_DatabaseAppApi_VerifyDatabaseCredentials_TokenMatches,
} from '../types/worker/database-app-api.d.ts';

/**
 * Worker - Database App API - JSON Response.
 *
 * Builds a private, never-cached JSON answer, as the Config-mode API does. HEAD
 * requests get the same status and headers with no body.
 *
 * @param {Worker_DatabaseAppApi_JsonResponse_Request}      request      - Request.
 * @param {Worker_DatabaseAppApi_JsonResponse_Status}       status       - Status.
 * @param {Worker_DatabaseAppApi_JsonResponse_Body}         body         - Body.
 * @param {Worker_DatabaseAppApi_JsonResponse_ExtraHeaders} extraHeaders - Extra headers.
 *
 * @returns {Worker_DatabaseAppApi_JsonResponse_Returns}
 *
 * @since UNRELEASED
 */
function jsonResponse(request: Worker_DatabaseAppApi_JsonResponse_Request, status: Worker_DatabaseAppApi_JsonResponse_Status, body: Worker_DatabaseAppApi_JsonResponse_Body, extraHeaders: Worker_DatabaseAppApi_JsonResponse_ExtraHeaders = {}): Worker_DatabaseAppApi_JsonResponse_Returns {
  return new Response((request['method'] === 'HEAD') ? null : JSON.stringify(body, null, 2), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'private, no-store',
      ...extraHeaders,
    },
  });
}

/**
 * Worker - Database App API - Rejected Sign In Response.
 *
 * Answers a failed sign-in with today's 401 and Basic challenge, plus a reason the
 * new apps read. It counts the attempt against the address and notifies as before.
 *
 * @param {Worker_DatabaseAppApi_RejectedSignInResponse_Request}         request         - Request.
 * @param {Worker_DatabaseAppApi_RejectedSignInResponse_Config}          config          - Config.
 * @param {Worker_DatabaseAppApi_RejectedSignInResponse_Reason}          reason          - Reason.
 * @param {Worker_DatabaseAppApi_RejectedSignInResponse_Ctx}             ctx             - Ctx.
 * @param {Worker_DatabaseAppApi_RejectedSignInResponse_EmailBinding}    emailBinding    - Email binding.
 * @param {Worker_DatabaseAppApi_RejectedSignInResponse_SignInRateLimit} signInRateLimit - Sign in rate limit.
 * @param {Worker_DatabaseAppApi_RejectedSignInResponse_Now}             now             - Now.
 *
 * @returns {Worker_DatabaseAppApi_RejectedSignInResponse_Returns}
 *
 * @since UNRELEASED
 */
async function rejectedSignInResponse(request: Worker_DatabaseAppApi_RejectedSignInResponse_Request, config: Worker_DatabaseAppApi_RejectedSignInResponse_Config, reason: Worker_DatabaseAppApi_RejectedSignInResponse_Reason, ctx: Worker_DatabaseAppApi_RejectedSignInResponse_Ctx, emailBinding: Worker_DatabaseAppApi_RejectedSignInResponse_EmailBinding, signInRateLimit: Worker_DatabaseAppApi_RejectedSignInResponse_SignInRateLimit, now: Worker_DatabaseAppApi_RejectedSignInResponse_Now): Worker_DatabaseAppApi_RejectedSignInResponse_Returns {
  const requestUrl: Worker_DatabaseAppApi_RejectedSignInResponse_RequestUrl = new URL(request['url']);
  const notificationPromise: Worker_DatabaseAppApi_RejectedSignInResponse_NotificationPromise = sendEventNotification(config['notifiers'], 'app-sign-in-rejected', {
    path: requestUrl['pathname'],
  }, emailBinding);

  ctx.waitUntil(notificationPromise);

  await recordFailedSignIn(signInRateLimit, request, now);

  return jsonResponse(request, 401, {
    status: 'error',
    message: 'Unauthorized',
    reason,
  }, {
    'WWW-Authenticate': 'Basic realm="Branded Short Links", charset="UTF-8"',
  });
}

/**
 * Worker - Database App API - Note Token Use.
 *
 * Writes the token's last-used day at most once a day, in the background. Called only
 * after the request is allowed, so a refused role never counts as a use.
 *
 * @param {Worker_DatabaseAppApi_NoteTokenUse_AuthDb} authDb - Auth db.
 * @param {Worker_DatabaseAppApi_NoteTokenUse_Token}  token  - Token.
 * @param {Worker_DatabaseAppApi_NoteTokenUse_Ctx}    ctx    - Ctx.
 * @param {Worker_DatabaseAppApi_NoteTokenUse_Now}    now    - Now.
 *
 * @returns {Worker_DatabaseAppApi_NoteTokenUse_Returns}
 *
 * @since UNRELEASED
 */
function noteTokenUse(authDb: Worker_DatabaseAppApi_NoteTokenUse_AuthDb, token: Worker_DatabaseAppApi_NoteTokenUse_Token, ctx: Worker_DatabaseAppApi_NoteTokenUse_Ctx, now: Worker_DatabaseAppApi_NoteTokenUse_Now): Worker_DatabaseAppApi_NoteTokenUse_Returns {
  const today: Worker_DatabaseAppApi_NoteTokenUse_Today = toUtcDay(now);

  if (token['last_used_on'] === today) {
    return;
  }

  const markUsedPromise: Worker_DatabaseAppApi_NoteTokenUse_MarkUsedPromise = markTokenUsed(authDb, token['id'], today).catch((error) => {
    console.info(JSON.stringify({
      event: 'database-token-mark-used-failed',
      error: String(error),
    }));

    return;
  });

  ctx.waitUntil(markUsedPromise);

  return;
}

/**
 * Worker - Database App API - Notify Database Error.
 *
 * Sends the database-error notification for a failed app API read. It shares the
 * once-per-10-minutes limit with the redirect path, so one outage sends one alert.
 *
 * @param {Worker_DatabaseAppApi_NotifyDatabaseError_Request}      request      - Request.
 * @param {Worker_DatabaseAppApi_NotifyDatabaseError_Config}       config       - Config.
 * @param {Worker_DatabaseAppApi_NotifyDatabaseError_Role}         role         - Role.
 * @param {Worker_DatabaseAppApi_NotifyDatabaseError_Problem}      problem      - Problem.
 * @param {Worker_DatabaseAppApi_NotifyDatabaseError_Ctx}          ctx          - Ctx.
 * @param {Worker_DatabaseAppApi_NotifyDatabaseError_EmailBinding} emailBinding - Email binding.
 *
 * @returns {Worker_DatabaseAppApi_NotifyDatabaseError_Returns}
 *
 * @since UNRELEASED
 */
function notifyDatabaseError(request: Worker_DatabaseAppApi_NotifyDatabaseError_Request, config: Worker_DatabaseAppApi_NotifyDatabaseError_Config, role: Worker_DatabaseAppApi_NotifyDatabaseError_Role, problem: Worker_DatabaseAppApi_NotifyDatabaseError_Problem, ctx: Worker_DatabaseAppApi_NotifyDatabaseError_Ctx, emailBinding?: Worker_DatabaseAppApi_NotifyDatabaseError_EmailBinding): Worker_DatabaseAppApi_NotifyDatabaseError_Returns {
  const requestUrl: Worker_DatabaseAppApi_NotifyDatabaseError_RequestUrl = new URL(request['url']);
  const notificationPromise: Worker_DatabaseAppApi_NotifyDatabaseError_NotificationPromise = sendEventNotification(config['notifiers'], 'database-error', {
    path: requestUrl['pathname'],
    error: describeDatabaseProblem(role, problem),
  }, emailBinding);

  ctx.waitUntil(notificationPromise);

  return;
}

/**
 * Worker - Database App API - Build Links Body.
 *
 * Builds the v1 answer from the content database. It keeps api_version 1 and the
 * deployment fields old apps read, adds api_v2 for new apps, and leaves out trackers.
 *
 * @param {Worker_DatabaseAppApi_BuildLinksBody_Config}     config     - Config.
 * @param {Worker_DatabaseAppApi_BuildLinksBody_LinkList}   linkList   - Link list.
 * @param {Worker_DatabaseAppApi_BuildLinksBody_PublicHost} publicHost - Public host.
 *
 * @returns {Worker_DatabaseAppApi_BuildLinksBody_Returns}
 *
 * @since UNRELEASED
 */
function buildLinksBody(config: Worker_DatabaseAppApi_BuildLinksBody_Config, linkList: Worker_DatabaseAppApi_BuildLinksBody_LinkList, publicHost: Worker_DatabaseAppApi_BuildLinksBody_PublicHost): Worker_DatabaseAppApi_BuildLinksBody_Returns {
  const baseUrl: Worker_DatabaseAppApi_BuildLinksBody_BaseUrl = `https://${publicHost}`;
  const settings: Worker_DatabaseAppApi_BuildLinksBody_Settings = parseSettingRows(linkList['settings']);
  const links: Worker_DatabaseAppApi_BuildLinksBody_Links = [];

  for (const row of linkList['links']) {
    const result: Worker_DatabaseAppApi_BuildLinksBody_Result = linkItemSchema.safeParse(row);

    if (result['success'] === false) {
      console.info(JSON.stringify({
        event: 'database-link-invalid',
        shortcode: row['shortcode'],
      }));

      continue;
    }

    links.push({
      ...result['data'],
      branded_url: `${baseUrl}${result['data']['shortcode']}`,
    });
  }

  return {
    api_version: 1,
    deployment: buildDeployment(config['settings']['worker_name'], publicHost, settings['fallback_url'], 'database'),
    links,
  };
}

/**
 * Worker - Database App API - Read Sign In State.
 *
 * Reads and checks the auth database for a sign-in, shared by v1 and v2: markers,
 * schema version and active tokens. v1 keeps its 500s; v2 adds 503 answers.
 *
 * @param {Worker_DatabaseAppApi_ReadSignInState_Request}      request      - Request.
 * @param {Worker_DatabaseAppApi_ReadSignInState_Config}       config       - Config.
 * @param {Worker_DatabaseAppApi_ReadSignInState_Bindings}     bindings     - Bindings.
 * @param {Worker_DatabaseAppApi_ReadSignInState_Ctx}          ctx          - Ctx.
 * @param {Worker_DatabaseAppApi_ReadSignInState_EmailBinding} emailBinding - Email binding.
 * @param {Worker_DatabaseAppApi_ReadSignInState_ApiVersion}   apiVersion   - Api version.
 * @param {Worker_DatabaseAppApi_ReadSignInState_Now}          now          - Now.
 *
 * @returns {Worker_DatabaseAppApi_ReadSignInState_Returns}
 *
 * @since UNRELEASED
 */
async function readSignInState(request: Worker_DatabaseAppApi_ReadSignInState_Request, config: Worker_DatabaseAppApi_ReadSignInState_Config, bindings: Worker_DatabaseAppApi_ReadSignInState_Bindings, ctx: Worker_DatabaseAppApi_ReadSignInState_Ctx, emailBinding: Worker_DatabaseAppApi_ReadSignInState_EmailBinding, apiVersion: Worker_DatabaseAppApi_ReadSignInState_ApiVersion, now: Worker_DatabaseAppApi_ReadSignInState_Now): Worker_DatabaseAppApi_ReadSignInState_Returns {
  const credentials: Worker_DatabaseAppApi_ReadSignInState_Credentials = parseBasicCredentials(request);
  let authState: Worker_DatabaseAppApi_ReadSignInState_AuthState = undefined;

  // Sign-in needs the auth database. If it can't be read, the key can't be checked: no cache.
  try {
    authState = await readAuthState(bindings['authDb'], (credentials === undefined) ? '' : credentials['username'], now);
  } catch (error) {
    console.info(JSON.stringify({
      event: 'database-auth-read-failed',
      error: String(error),
    }));

    notifyDatabaseError(request, config, 'auth', String(error), ctx, emailBinding);

    if (apiVersion === 2 && isDailyLimitMessage(String(error)) === true) {
      return {
        response: v2Error(request, 503, 'daily_limit', 'Cloudflare\'s daily database limit was reached.', { resets_at: nextUtcMidnightIso(now) }),
        authState: undefined,
      };
    }

    return {
      response: (apiVersion === 2) ? v2Error(request, 500, 'internal_error', 'Internal server error') : jsonResponse(request, 500, {
        status: 'error',
        message: 'Internal server error',
      }),
      authState: undefined,
    };
  }

  // Foreign markers fail closed with a 500 in both versions.
  if (isOwnedDatabase(authState['meta'], 'auth', config['settings']['worker_name']) === false) {
    console.info(JSON.stringify({
      event: 'database-auth-not-owned',
    }));

    notifyDatabaseError(request, config, 'auth', 'Its markers belong to another Worker or role', ctx, emailBinding);

    return {
      response: (apiVersion === 2) ? v2Error(request, 500, 'internal_error', 'Internal server error') : jsonResponse(request, 500, {
        status: 'error',
        message: 'Internal server error',
      }),
      authState: undefined,
    };
  }

  // An auth schema older than the app API needs: v1 answers 500, v2 answers 503 schema_outdated.
  if (hasRequiredSchema(authState['meta']) === false) {
    console.info(JSON.stringify({
      event: 'database-auth-schema-too-old',
    }));

    notifyDatabaseError(request, config, 'auth', 'Its schema is older than this version needs', ctx, emailBinding);

    return {
      response: (apiVersion === 2) ? v2Error(request, 503, 'schema_outdated', 'This Worker\'s database needs an update.') : jsonResponse(request, 500, {
        status: 'error',
        message: 'Internal server error',
      }),
      authState: undefined,
    };
  }

  if (authState['activeTokens'] === 0) {
    return {
      response: (apiVersion === 2) ? v2Error(request, 404, 'not_found', 'Not found') : jsonResponse(request, 404, {
        status: 'error',
        message: 'Not found',
      }),
      authState: undefined,
    };
  }

  return {
    response: undefined,
    authState,
  };
}

/**
 * Worker - Database App API - Verify Database Credentials.
 *
 * Checks the Basic credentials against the auth rows read for that name, in constant
 * time. Legacy keys can only answer key_changed. Failures are counted per address.
 *
 * @param {Worker_DatabaseAppApi_VerifyDatabaseCredentials_Request}         request         - Request.
 * @param {Worker_DatabaseAppApi_VerifyDatabaseCredentials_Config}          config          - Config.
 * @param {Worker_DatabaseAppApi_VerifyDatabaseCredentials_Bindings}        bindings        - Bindings.
 * @param {Worker_DatabaseAppApi_VerifyDatabaseCredentials_AuthState}       authState       - Auth state.
 * @param {Worker_DatabaseAppApi_VerifyDatabaseCredentials_Ctx}             ctx             - Ctx.
 * @param {Worker_DatabaseAppApi_VerifyDatabaseCredentials_EmailBinding}    emailBinding    - Email binding.
 * @param {Worker_DatabaseAppApi_VerifyDatabaseCredentials_SignInRateLimit} signInRateLimit - Sign in rate limit.
 * @param {Worker_DatabaseAppApi_VerifyDatabaseCredentials_Now}             now             - Now.
 *
 * @returns {Worker_DatabaseAppApi_VerifyDatabaseCredentials_Returns}
 *
 * @since UNRELEASED
 */
async function verifyDatabaseCredentials(request: Worker_DatabaseAppApi_VerifyDatabaseCredentials_Request, config: Worker_DatabaseAppApi_VerifyDatabaseCredentials_Config, bindings: Worker_DatabaseAppApi_VerifyDatabaseCredentials_Bindings, authState: Worker_DatabaseAppApi_VerifyDatabaseCredentials_AuthState, ctx: Worker_DatabaseAppApi_VerifyDatabaseCredentials_Ctx, emailBinding: Worker_DatabaseAppApi_VerifyDatabaseCredentials_EmailBinding, signInRateLimit: Worker_DatabaseAppApi_VerifyDatabaseCredentials_SignInRateLimit, now: Worker_DatabaseAppApi_VerifyDatabaseCredentials_Now): Worker_DatabaseAppApi_VerifyDatabaseCredentials_Returns {
  const credentials: Worker_DatabaseAppApi_VerifyDatabaseCredentials_Credentials = parseBasicCredentials(request);

  if (credentials === undefined) {
    return {
      response: await rejectedSignInResponse(request, config, 'invalid_credentials', ctx, emailBinding, signInRateLimit, now),
      token: undefined,
      keyHash: '',
    };
  }

  const isCurrentKey: Worker_DatabaseAppApi_VerifyDatabaseCredentials_IsCurrentKey = isAccessKeyFormat(credentials['accessKey']);

  /*
   * Legacy keys (M3 import contract): a memorable or compact Config-mode key is stored only as a
   * replacement record whose key_hash is HMAC-SHA-256(BSL_TOKEN_PEPPER, the key exactly as written
   * in config.json, no trimming or case change), as lowercase hex, with revoked_at and replaced_by
   * set. It is hashed and compared like a bsl_ key, so it can answer key_changed for 90 days, but
   * it never signs in, even if it matches an active row.
   */
  if (isCurrentKey === false && isLegacyAccessKeyFormat(credentials['accessKey']) === false) {
    return {
      response: await rejectedSignInResponse(request, config, 'invalid_credentials', ctx, emailBinding, signInRateLimit, now),
      token: undefined,
      keyHash: '',
    };
  }

  const encoder: Worker_DatabaseAppApi_VerifyDatabaseCredentials_Encoder = new TextEncoder();
  const keyHash: Worker_DatabaseAppApi_VerifyDatabaseCredentials_KeyHash = await hashAccessKey(bindings['pepper'], credentials['accessKey']);
  const keyHashBytes: Worker_DatabaseAppApi_VerifyDatabaseCredentials_KeyHashBytes = encoder.encode(keyHash);
  let matchedToken: Worker_DatabaseAppApi_VerifyDatabaseCredentials_MatchedToken = undefined;
  let keyChanged: Worker_DatabaseAppApi_VerifyDatabaseCredentials_KeyChanged = false;

  // Every row is compared in full with timingSafeEqual, so the answer time does not reveal which row matched.
  for (const token of authState['tokens']) {
    const tokenMatches: Worker_DatabaseAppApi_VerifyDatabaseCredentials_TokenMatches = timingSafeBytesEqual(encoder.encode(token['key_hash']), keyHashBytes);

    if (
      tokenMatches === true
      && token['revoked_at'] === null
      && isCurrentKey === true
    ) {
      matchedToken = token;
    }

    if (
      tokenMatches === true
      && token['revoked_at'] !== null
      && token['replaced_by'] !== null
    ) {
      keyChanged = true;
    }
  }

  if (matchedToken === undefined) {
    return {
      response: await rejectedSignInResponse(request, config, (keyChanged === true) ? 'key_changed' : 'invalid_credentials', ctx, emailBinding, signInRateLimit, now),
      token: undefined,
      keyHash: '',
    };
  }

  return {
    response: undefined,
    token: matchedToken,
    keyHash,
  };
}

/**
 * Worker - Database App API - Handle Database App Links Request.
 *
 * Serves the v1 links API from D1: sign-in reads only the auth database and the
 * link list reads only the content database, with the Config-mode statuses.
 *
 * @param {Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Request}         request         - Request.
 * @param {Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Config}          config          - Config.
 * @param {Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Bindings}        bindings        - Bindings.
 * @param {Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Ctx}             ctx             - Ctx.
 * @param {Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_EmailBinding}    emailBinding    - Email binding.
 * @param {Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SignInRateLimit} signInRateLimit - Sign in rate limit.
 *
 * @returns {Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns}
 *
 * @since UNRELEASED
 */
async function handleDatabaseAppLinksRequest(request: Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Request, config: Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Config, bindings: Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Bindings, ctx: Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Ctx, emailBinding?: Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_EmailBinding, signInRateLimit?: Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SignInRateLimit): Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns {
  const now: Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Now = Date.now();

  const signInState: Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SignInState = await readSignInState(request, config, bindings, ctx, emailBinding, 1, now);

  if (signInState['response'] !== undefined || signInState['authState'] === undefined) {
    return signInState['response'] ?? jsonResponse(request, 500, {
      status: 'error',
      message: 'Internal server error',
    });
  }

  if (request['method'] !== 'GET' && request['method'] !== 'HEAD') {
    return jsonResponse(request, 405, {
      status: 'error',
      message: 'Method not allowed',
    }, {
      'Allow': 'GET, HEAD',
    });
  }

  const verified: Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Verified = await verifyDatabaseCredentials(request, config, bindings, signInState['authState'], ctx, emailBinding, signInRateLimit, now);

  if (verified['response'] !== undefined || verified['token'] === undefined) {
    return verified['response'] ?? jsonResponse(request, 500, {
      status: 'error',
      message: 'Internal server error',
    });
  }

  // Every role may read v1, so the sign-in counts as a use here.
  noteTokenUse(bindings['authDb'], verified['token'], ctx, now);

  const cache: Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Cache = getEdgeCache();
  const cacheName: Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_CacheName = `links-${verified['keyHash']}`;
  let linkList: Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_LinkList = undefined;
  let body: Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Body = undefined;

  // Sign-in succeeded, so a failed content read may fall back to this token's last good answer.
  try {
    linkList = await readLinkList(bindings['contentDb']);
  } catch (error) {
    console.info(JSON.stringify({
      event: 'database-content-read-failed',
      error: String(error),
    }));

    notifyDatabaseError(request, config, 'content', String(error), ctx, emailBinding);

    body = await readCachedJson(cache, getPublicHost(config['settings'], request['url']), cacheName);
  }

  if (linkList !== undefined) {
    // A readable but foreign or too-old content database fails closed, with no cached answer.
    if (
      isOwnedDatabase(linkList['meta'], 'content', config['settings']['worker_name']) === false
      || hasRequiredSchema(linkList['meta']) === false
    ) {
      console.info(JSON.stringify({
        event: 'database-content-not-usable',
      }));

      notifyDatabaseError(request, config, 'content', (isOwnedDatabase(linkList['meta'], 'content', config['settings']['worker_name']) === false) ? 'Its markers belong to another Worker or role' : 'Its schema is older than this version needs', ctx, emailBinding);

      return jsonResponse(request, 500, {
        status: 'error',
        message: 'Internal server error',
      });
    }

    body = buildLinksBody(config, linkList, getPublicHost(config['settings'], request['url']));

    ctx.waitUntil(writeCachedJson(cache, getPublicHost(config['settings'], request['url']), cacheName, body));
  }

  if (body === undefined) {
    return jsonResponse(request, 500, {
      status: 'error',
      message: 'Internal server error',
    });
  }

  return jsonResponse(request, 200, body);
}

export {
  handleDatabaseAppLinksRequest,
  noteTokenUse,
  notifyDatabaseError,
  readSignInState,
  verifyDatabaseCredentials,
};
