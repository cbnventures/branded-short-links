import {
  apiRouteIdPattern,
  d1DailyLimitErrorPattern,
  quotedValuePattern,
  weakEtagPrefixPattern,
} from '../lib/regex.js';

import type {
  Worker_ApiV2_AllowedMethods_Resource,
  Worker_ApiV2_AllowedMethods_Returns,
  Worker_ApiV2_AllowedRoles_IsRead,
  Worker_ApiV2_AllowedRoles_Method,
  Worker_ApiV2_AllowedRoles_Resource,
  Worker_ApiV2_AllowedRoles_Returns,
  Worker_ApiV2_BuildDeployment_BaseDomain,
  Worker_ApiV2_BuildDeployment_FallbackUrl,
  Worker_ApiV2_BuildDeployment_Mode,
  Worker_ApiV2_BuildDeployment_Returns,
  Worker_ApiV2_BuildDeployment_WorkerName,
  Worker_ApiV2_ClientAddress_Request,
  Worker_ApiV2_ClientAddress_Returns,
  Worker_ApiV2_CountSignInBlocks_Returns,
  Worker_ApiV2_DailyLimitErrorRegex,
  Worker_ApiV2_IsDailyLimitMessage_Message,
  Worker_ApiV2_IsDailyLimitMessage_Returns,
  Worker_ApiV2_IsSignInBlocked_Address,
  Worker_ApiV2_IsSignInBlocked_BlockedUntil,
  Worker_ApiV2_IsSignInBlocked_Now,
  Worker_ApiV2_IsSignInBlocked_Request,
  Worker_ApiV2_IsSignInBlocked_Returns,
  Worker_ApiV2_MatchV2Route_Id,
  Worker_ApiV2_MatchV2Route_Pathname,
  Worker_ApiV2_MatchV2Route_Returns,
  Worker_ApiV2_MatchV2Route_Segments,
  Worker_ApiV2_NextUtcMidnightIso_Day,
  Worker_ApiV2_NextUtcMidnightIso_Now,
  Worker_ApiV2_NextUtcMidnightIso_Returns,
  Worker_ApiV2_ParseIfMatch_Header,
  Worker_ApiV2_ParseIfMatch_Request,
  Worker_ApiV2_ParseIfMatch_Returns,
  Worker_ApiV2_ParseIfMatch_Trimmed,
  Worker_ApiV2_ParseIfMatch_Value,
  Worker_ApiV2_ReadJsonBody_Body,
  Worker_ApiV2_ReadJsonBody_BodyRecord,
  Worker_ApiV2_ReadJsonBody_Request,
  Worker_ApiV2_ReadJsonBody_Returns,
  Worker_ApiV2_RecordFailedSignIn_Address,
  Worker_ApiV2_RecordFailedSignIn_Now,
  Worker_ApiV2_RecordFailedSignIn_OldestAddress,
  Worker_ApiV2_RecordFailedSignIn_Outcome,
  Worker_ApiV2_RecordFailedSignIn_Request,
  Worker_ApiV2_RecordFailedSignIn_Returns,
  Worker_ApiV2_RecordFailedSignIn_SignInRateLimit,
  Worker_ApiV2_ResetSignInBlocks_Returns,
  Worker_ApiV2_RouteIdPattern,
  Worker_ApiV2_SignInBlockLimit,
  Worker_ApiV2_SignInBlockMilliseconds,
  Worker_ApiV2_SignInBlocks,
  Worker_ApiV2_V2Error_Error,
  Worker_ApiV2_V2Error_Extra,
  Worker_ApiV2_V2Error_Message,
  Worker_ApiV2_V2Error_Request,
  Worker_ApiV2_V2Error_Returns,
  Worker_ApiV2_V2Error_Status,
  Worker_ApiV2_V2Json_Body,
  Worker_ApiV2_V2Json_ExtraHeaders,
  Worker_ApiV2_V2Json_Request,
  Worker_ApiV2_V2Json_Returns,
  Worker_ApiV2_V2Json_Status,
  Worker_ApiV2_V2MethodNotAllowed_Methods,
  Worker_ApiV2_V2MethodNotAllowed_Request,
  Worker_ApiV2_V2MethodNotAllowed_Returns,
  Worker_ApiV2_V2PathPrefix,
  Worker_ApiV2_V2Unauthorized_Reason,
  Worker_ApiV2_V2Unauthorized_Request,
  Worker_ApiV2_V2Unauthorized_Returns,
} from '../types/worker/api-v2.d.ts';

/**
 * Worker - API V2 - Daily Limit Error Regex.
 *
 * Matches the D1 Free-plan daily read and write limit errors, which v2 passes on as
 * 503 daily_limit with the next reset.
 *
 * @since UNRELEASED
 */
const dailyLimitErrorRegex: Worker_ApiV2_DailyLimitErrorRegex = new RegExp(d1DailyLimitErrorPattern, 'i');

/**
 * Worker - API V2 - Route ID Pattern.
 *
 * The characters a link, tracker, or token ID can hold. Anything else in an ID
 * position is an unknown route.
 *
 * @since UNRELEASED
 */
const routeIdPattern: Worker_ApiV2_RouteIdPattern = new RegExp(apiRouteIdPattern);

/**
 * Worker - API V2 - Sign In Block Milliseconds.
 *
 * How long this isolate refuses sign-ins from an address after the rate-limiting
 * binding said its failed attempts went over the limit.
 *
 * @since UNRELEASED
 */
const signInBlockMilliseconds: Worker_ApiV2_SignInBlockMilliseconds = 60000;

/**
 * Worker - API V2 - Sign In Block Limit.
 *
 * The most addresses one isolate keeps blocked. Ended blocks are pruned first; past
 * the limit the oldest block is dropped, so a flood of addresses can't grow memory.
 *
 * @since UNRELEASED
 */
const signInBlockLimit: Worker_ApiV2_SignInBlockLimit = 10000;

/**
 * Worker - API V2 - Sign In Blocks.
 *
 * Addresses this isolate refuses sign-ins
 * from, with the time the block ends.
 *
 * @since UNRELEASED
 */
const signInBlocks: Worker_ApiV2_SignInBlocks = new Map();

/**
 * Worker - API V2 - V2 Path Prefix.
 *
 * Every v2 route lives under this prefix,
 * next to the unchanged v1 /__bsl/links.
 *
 * @since UNRELEASED
 */
const v2PathPrefix: Worker_ApiV2_V2PathPrefix = '/__bsl/v2/';

/**
 * Worker - API V2 - Match V2 Route.
 *
 * Maps a path under /__bsl/v2/ to its resource and ID. Paths that are not a v2
 * route return undefined and get the reserved-prefix 404.
 *
 * @param {Worker_ApiV2_MatchV2Route_Pathname} pathname - Pathname.
 *
 * @returns {Worker_ApiV2_MatchV2Route_Returns}
 *
 * @since UNRELEASED
 */
function matchV2Route(pathname: Worker_ApiV2_MatchV2Route_Pathname): Worker_ApiV2_MatchV2Route_Returns {
  if (pathname.startsWith(v2PathPrefix) === false) {
    return undefined;
  }

  const segments: Worker_ApiV2_MatchV2Route_Segments = pathname.slice(v2PathPrefix['length']).split('/');
  const id: Worker_ApiV2_MatchV2Route_Id = segments[1];

  if (id !== undefined && routeIdPattern.test(id) === false) {
    return undefined;
  }

  if (segments['length'] === 1) {
    switch (segments[0]) {
      case 'session': {
        return {
          resource: 'session',
          id: undefined,
        };
      }

      case 'links':
      case 'trackers':
      case 'tokens':
      case 'settings': {
        return {
          resource: segments[0],
          id: undefined,
        };
      }

      default: {
        return undefined;
      }
    }
  }

  if (segments['length'] === 2 && id !== undefined) {
    switch (segments[0]) {
      case 'links': {
        return {
          resource: 'link',
          id,
        };
      }

      case 'trackers': {
        return {
          resource: 'tracker',
          id,
        };
      }

      case 'tokens': {
        return {
          resource: 'token',
          id,
        };
      }

      default: {
        return undefined;
      }
    }
  }

  if (
    segments['length'] === 3
    && segments[0] === 'links'
    && segments[2] === 'clicks'
    && id !== undefined
  ) {
    return {
      resource: 'linkClicks',
      id,
    };
  }

  return undefined;
}

/**
 * Worker - API V2 - Allowed Methods.
 *
 * Lists the HTTP methods a v2 resource answers. Any other method gets 405 with
 * Allow before the auth database is read.
 *
 * @param {Worker_ApiV2_AllowedMethods_Resource} resource - Resource.
 *
 * @returns {Worker_ApiV2_AllowedMethods_Returns}
 *
 * @since UNRELEASED
 */
function allowedMethods(resource: Worker_ApiV2_AllowedMethods_Resource): Worker_ApiV2_AllowedMethods_Returns {
  switch (resource) {
    case 'links':
    case 'trackers':
    case 'tokens': {
      return [
        'GET',
        'HEAD',
        'POST',
      ];
    }

    case 'link':
    case 'tracker': {
      return [
        'PATCH',
        'DELETE',
      ];
    }

    case 'token': {
      return ['DELETE'];
    }

    case 'settings': {
      return [
        'GET',
        'HEAD',
        'PATCH',
      ];
    }

    default: {
      return [
        'GET',
        'HEAD',
      ];
    }
  }
}

/**
 * Worker - API V2 - Allowed Roles.
 *
 * The role table from the proposal: Viewers read links, clicks and settings, Editors
 * also change links, and only Admins see or change trackers, tokens and settings.
 *
 * @param {Worker_ApiV2_AllowedRoles_Resource} resource - Resource.
 * @param {Worker_ApiV2_AllowedRoles_Method}   method   - Method.
 *
 * @returns {Worker_ApiV2_AllowedRoles_Returns}
 *
 * @since UNRELEASED
 */
function allowedRoles(resource: Worker_ApiV2_AllowedRoles_Resource, method: Worker_ApiV2_AllowedRoles_Method): Worker_ApiV2_AllowedRoles_Returns {
  const isRead: Worker_ApiV2_AllowedRoles_IsRead = method === 'GET' || method === 'HEAD';

  if (
    resource === 'trackers'
    || resource === 'tracker'
    || resource === 'tokens'
    || resource === 'token'
  ) {
    return ['admin'];
  }

  if (isRead === true) {
    return [
      'viewer',
      'editor',
      'admin',
    ];
  }

  if (resource === 'links' || resource === 'link') {
    return [
      'editor',
      'admin',
    ];
  }

  return ['admin'];
}

/**
 * Worker - API V2 - Build Deployment.
 *
 * The deployment block the v1 and v2 answers share. api_v2 tells new apps that this
 * Worker answers v2, so they never ask an old Worker for a v2 path.
 *
 * @param {Worker_ApiV2_BuildDeployment_WorkerName}  workerName  - Worker name.
 * @param {Worker_ApiV2_BuildDeployment_BaseDomain}  baseDomain  - Base domain.
 * @param {Worker_ApiV2_BuildDeployment_FallbackUrl} fallbackUrl - Fallback url.
 * @param {Worker_ApiV2_BuildDeployment_Mode}        mode        - Mode.
 *
 * @returns {Worker_ApiV2_BuildDeployment_Returns}
 *
 * @since UNRELEASED
 */
function buildDeployment(workerName: Worker_ApiV2_BuildDeployment_WorkerName, baseDomain: Worker_ApiV2_BuildDeployment_BaseDomain, fallbackUrl: Worker_ApiV2_BuildDeployment_FallbackUrl, mode: Worker_ApiV2_BuildDeployment_Mode): Worker_ApiV2_BuildDeployment_Returns {
  return {
    name: workerName,
    base_url: `https://${baseDomain}`,
    fallback_url: fallbackUrl ?? null,
    mode,
    api_v2: true,
  };
}

/**
 * Worker - API V2 - V2 JSON.
 *
 * Builds a private, never-cached JSON
 * answer. HEAD and 204 answers carry no body.
 *
 * @param {Worker_ApiV2_V2Json_Request}      request      - Request.
 * @param {Worker_ApiV2_V2Json_Status}       status       - Status.
 * @param {Worker_ApiV2_V2Json_Body}         body         - Body.
 * @param {Worker_ApiV2_V2Json_ExtraHeaders} extraHeaders - Extra headers.
 *
 * @returns {Worker_ApiV2_V2Json_Returns}
 *
 * @since UNRELEASED
 */
function v2Json(request: Worker_ApiV2_V2Json_Request, status: Worker_ApiV2_V2Json_Status, body: Worker_ApiV2_V2Json_Body, extraHeaders: Worker_ApiV2_V2Json_ExtraHeaders = {}): Worker_ApiV2_V2Json_Returns {
  return new Response((request['method'] === 'HEAD' || status === 204) ? null : JSON.stringify(body, null, 2), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'private, no-store',
      ...extraHeaders,
    },
  });
}

/**
 * Worker - API V2 - V2 Error.
 *
 * Builds a v2 error answer: the machine-readable code in error, a short English
 * message, and any extra fields such as reason or resets_at.
 *
 * @param {Worker_ApiV2_V2Error_Request} request - Request.
 * @param {Worker_ApiV2_V2Error_Status}  status  - Status.
 * @param {Worker_ApiV2_V2Error_Error}   error   - Error.
 * @param {Worker_ApiV2_V2Error_Message} message - Message.
 * @param {Worker_ApiV2_V2Error_Extra}   extra   - Extra.
 *
 * @returns {Worker_ApiV2_V2Error_Returns}
 *
 * @since UNRELEASED
 */
function v2Error(request: Worker_ApiV2_V2Error_Request, status: Worker_ApiV2_V2Error_Status, error: Worker_ApiV2_V2Error_Error, message: Worker_ApiV2_V2Error_Message, extra: Worker_ApiV2_V2Error_Extra = {}): Worker_ApiV2_V2Error_Returns {
  return v2Json(request, status, {
    status: 'error',
    error,
    message,
    ...extra,
  });
}

/**
 * Worker - API V2 - V2 Method Not Allowed.
 *
 * Answers a method the route does not
 * serve with 405 and Allow, as v1 does.
 *
 * @param {Worker_ApiV2_V2MethodNotAllowed_Request} request - Request.
 * @param {Worker_ApiV2_V2MethodNotAllowed_Methods} methods - Methods.
 *
 * @returns {Worker_ApiV2_V2MethodNotAllowed_Returns}
 *
 * @since UNRELEASED
 */
function v2MethodNotAllowed(request: Worker_ApiV2_V2MethodNotAllowed_Request, methods: Worker_ApiV2_V2MethodNotAllowed_Methods): Worker_ApiV2_V2MethodNotAllowed_Returns {
  return v2Json(request, 405, {
    status: 'error',
    error: 'method_not_allowed',
    message: 'Method not allowed',
  }, {
    'Allow': methods.join(', '),
  });
}

/**
 * Worker - API V2 - V2 Unauthorized.
 *
 * The 401 every failed sign-in gets, with the Basic challenge the apps expect and
 * the reason new apps read.
 *
 * @param {Worker_ApiV2_V2Unauthorized_Request} request - Request.
 * @param {Worker_ApiV2_V2Unauthorized_Reason}  reason  - Reason.
 *
 * @returns {Worker_ApiV2_V2Unauthorized_Returns}
 *
 * @since UNRELEASED
 */
function v2Unauthorized(request: Worker_ApiV2_V2Unauthorized_Request, reason: Worker_ApiV2_V2Unauthorized_Reason): Worker_ApiV2_V2Unauthorized_Returns {
  return v2Json(request, 401, {
    status: 'error',
    message: 'Unauthorized',
    reason,
  }, {
    'WWW-Authenticate': 'Basic realm="Branded Short Links", charset="UTF-8"',
  });
}

/**
 * Worker - API V2 - Parse If Match.
 *
 * Reads the ETag from an If-Match header, without quotes. A weak validator stays as
 * sent so it never matches. Returns undefined when the header is missing or empty.
 *
 * @param {Worker_ApiV2_ParseIfMatch_Request} request - Request.
 *
 * @returns {Worker_ApiV2_ParseIfMatch_Returns}
 *
 * @since UNRELEASED
 */
function parseIfMatch(request: Worker_ApiV2_ParseIfMatch_Request): Worker_ApiV2_ParseIfMatch_Returns {
  const header: Worker_ApiV2_ParseIfMatch_Header = request['headers'].get('If-Match');

  if (header === null) {
    return undefined;
  }

  const trimmed: Worker_ApiV2_ParseIfMatch_Trimmed = header.trim();

  // A weak validator is kept as sent: it never equals a strong ETag, so the write answers 412.
  if (weakEtagPrefixPattern.test(trimmed) === true) {
    return trimmed;
  }

  const value: Worker_ApiV2_ParseIfMatch_Value = trimmed.replace(quotedValuePattern, '$1');

  return (value === '') ? undefined : value;
}

/**
 * Worker - API V2 - Read JSON Body.
 *
 * Reads a request body that must be a JSON object. Anything else returns undefined,
 * which the caller answers with 400.
 *
 * @param {Worker_ApiV2_ReadJsonBody_Request} request - Request.
 *
 * @returns {Worker_ApiV2_ReadJsonBody_Returns}
 *
 * @since UNRELEASED
 */
async function readJsonBody(request: Worker_ApiV2_ReadJsonBody_Request): Worker_ApiV2_ReadJsonBody_Returns {
  let body: Worker_ApiV2_ReadJsonBody_Body = undefined;

  try {
    body = await request.json();
  } catch {
    return undefined;
  }

  if (
    typeof body !== 'object'
    || body === null
    || Array.isArray(body) === true
  ) {
    return undefined;
  }

  return body as Worker_ApiV2_ReadJsonBody_BodyRecord;
}

/**
 * Worker - API V2 - Is Daily Limit Message.
 *
 * Checks an error message for the
 * D1 Free-plan daily limit wording.
 *
 * @param {Worker_ApiV2_IsDailyLimitMessage_Message} message - Message.
 *
 * @returns {Worker_ApiV2_IsDailyLimitMessage_Returns}
 *
 * @since UNRELEASED
 */
function isDailyLimitMessage(message: Worker_ApiV2_IsDailyLimitMessage_Message): Worker_ApiV2_IsDailyLimitMessage_Returns {
  return dailyLimitErrorRegex.test(message);
}

/**
 * Worker - API V2 - Next Utc Midnight Iso.
 *
 * The next 00:00 UTC as an ISO 8601
 * string, when D1's daily limits reset.
 *
 * @param {Worker_ApiV2_NextUtcMidnightIso_Now} now - Now.
 *
 * @returns {Worker_ApiV2_NextUtcMidnightIso_Returns}
 *
 * @since UNRELEASED
 */
function nextUtcMidnightIso(now: Worker_ApiV2_NextUtcMidnightIso_Now): Worker_ApiV2_NextUtcMidnightIso_Returns {
  const day: Worker_ApiV2_NextUtcMidnightIso_Day = new Date(now);

  return new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate() + 1)).toISOString();
}

/**
 * Worker - API V2 - Client Address.
 *
 * The visitor's IP address as Cloudflare
 * reports it, used only as the rate-limit key.
 *
 * @param {Worker_ApiV2_ClientAddress_Request} request - Request.
 *
 * @returns {Worker_ApiV2_ClientAddress_Returns}
 *
 * @since UNRELEASED
 */
function clientAddress(request: Worker_ApiV2_ClientAddress_Request): Worker_ApiV2_ClientAddress_Returns {
  return request['headers'].get('CF-Connecting-IP') ?? undefined;
}

/**
 * Worker - API V2 - Is Sign In Blocked.
 *
 * Checks whether this isolate has blocked the request's address. A block only stops
 * counting more failures; a correct key from a blocked address still signs in.
 *
 * @param {Worker_ApiV2_IsSignInBlocked_Request} request - Request.
 * @param {Worker_ApiV2_IsSignInBlocked_Now}     now     - Now.
 *
 * @returns {Worker_ApiV2_IsSignInBlocked_Returns}
 *
 * @since UNRELEASED
 */
function isSignInBlocked(request: Worker_ApiV2_IsSignInBlocked_Request, now: Worker_ApiV2_IsSignInBlocked_Now): Worker_ApiV2_IsSignInBlocked_Returns {
  const address: Worker_ApiV2_IsSignInBlocked_Address = clientAddress(request);

  if (address === undefined) {
    return false;
  }

  const blockedUntil: Worker_ApiV2_IsSignInBlocked_BlockedUntil = signInBlocks.get(address);

  return blockedUntil !== undefined && blockedUntil > now;
}

/**
 * Worker - API V2 - Record Failed Sign In.
 *
 * Counts one failed sign-in against the address with the Workers rate-limiting
 * binding. Once it refuses, this isolate blocks the address and stops counting it.
 *
 * @param {Worker_ApiV2_RecordFailedSignIn_SignInRateLimit} signInRateLimit - Sign in rate limit.
 * @param {Worker_ApiV2_RecordFailedSignIn_Request}         request         - Request.
 * @param {Worker_ApiV2_RecordFailedSignIn_Now}             now             - Now.
 *
 * @returns {Worker_ApiV2_RecordFailedSignIn_Returns}
 *
 * @since UNRELEASED
 */
async function recordFailedSignIn(signInRateLimit: Worker_ApiV2_RecordFailedSignIn_SignInRateLimit, request: Worker_ApiV2_RecordFailedSignIn_Request, now: Worker_ApiV2_RecordFailedSignIn_Now): Worker_ApiV2_RecordFailedSignIn_Returns {
  const address: Worker_ApiV2_RecordFailedSignIn_Address = clientAddress(request);

  // A blocked address is already over the limit, so its later failures aren't counted again.
  if (
    signInRateLimit === undefined
    || address === undefined
    || isSignInBlocked(request, now) === true
  ) {
    return;
  }

  try {
    const outcome: Worker_ApiV2_RecordFailedSignIn_Outcome = await signInRateLimit.limit({ key: address });

    if (outcome['success'] === false) {
      for (const blockedAddress of signInBlocks.keys()) {
        if ((signInBlocks.get(blockedAddress) ?? 0) <= now) {
          signInBlocks.delete(blockedAddress);
        }
      }

      // Map keeps insertion order, so the first key is the oldest block.
      while (signInBlocks['size'] >= signInBlockLimit) {
        const oldestAddress: Worker_ApiV2_RecordFailedSignIn_OldestAddress = signInBlocks.keys().next()['value'];

        if (oldestAddress === undefined) {
          break;
        }

        signInBlocks.delete(oldestAddress);
      }

      signInBlocks.set(address, now + signInBlockMilliseconds);
    }
  } catch (error) {
    console.info(JSON.stringify({
      event: 'sign-in-rate-limit-failed',
      error: String(error),
    }));
  }

  return;
}

/**
 * Worker - API V2 - Count Sign In Blocks.
 *
 * How many addresses this isolate
 * keeps blocked. Used by tests.
 *
 * @returns {Worker_ApiV2_CountSignInBlocks_Returns}
 *
 * @since UNRELEASED
 */
function countSignInBlocks(): Worker_ApiV2_CountSignInBlocks_Returns {
  return signInBlocks['size'];
}

/**
 * Worker - API V2 - Reset Sign In Blocks.
 *
 * Clears this isolate's blocked
 * addresses. Used by tests.
 *
 * @returns {Worker_ApiV2_ResetSignInBlocks_Returns}
 *
 * @since UNRELEASED
 */
function resetSignInBlocks(): Worker_ApiV2_ResetSignInBlocks_Returns {
  signInBlocks.clear();

  return;
}

export {
  allowedMethods,
  allowedRoles,
  buildDeployment,
  countSignInBlocks,
  isDailyLimitMessage,
  matchV2Route,
  nextUtcMidnightIso,
  parseIfMatch,
  readJsonBody,
  recordFailedSignIn,
  resetSignInBlocks,
  v2Error,
  v2Json,
  v2MethodNotAllowed,
  v2Unauthorized,
};
