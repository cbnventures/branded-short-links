import { getKeyHint } from '../lib/key-hint.js';
import { getPublicHost } from '../lib/public-host.js';
import { appAccessUsernamePattern, reservedAppPathPattern } from '../lib/regex.js';
import { linkItemSchema, linksSchema, trackerSchema } from '../lib/schema.js';
import { createAccessKey, createRandomId, hashAccessKey } from './access-keys.js';
import {
  allowedMethods,
  allowedRoles,
  buildDeployment,
  isDailyLimitMessage,
  nextUtcMidnightIso,
  parseIfMatch,
  readJsonBody,
  v2Error,
  v2Json,
  v2MethodNotAllowed,
} from './api-v2.js';
import {
  noteTokenUse,
  notifyDatabaseError,
  readSignInState,
  verifyDatabaseCredentials,
} from './database-app-api.js';
import {
  createLink,
  createToken,
  createTracker,
  deleteLink,
  deleteTracker,
  hasRequiredSchema,
  isOwnedDatabase,
  listActiveTokens,
  parseSettingRows,
  readContentMeta,
  readLinkClicks,
  readSettingsState,
  readV2Link,
  readV2LinkList,
  readV2Tracker,
  readV2TrackerList,
  restoreGeneration,
  revokeToken,
  toUtcDay,
  updateLink,
  updateTracker,
  writeSettings,
} from './database.js';
import { deleteCachedJson, getEdgeCache } from './edge-cache.js';
import { sendEventNotification } from './notify.js';

import type {
  Worker_DatabaseAppApiV2_ClickRangeDays,
  Worker_DatabaseAppApiV2_ContentProblemResponse_Context,
  Worker_DatabaseAppApiV2_ContentProblemResponse_Meta,
  Worker_DatabaseAppApiV2_ContentProblemResponse_Returns,
  Worker_DatabaseAppApiV2_ContentWriteResources,
  Worker_DatabaseAppApiV2_DayMilliseconds,
  Worker_DatabaseAppApiV2_DispatchRoute_Context,
  Worker_DatabaseAppApiV2_DispatchRoute_Resource,
  Worker_DatabaseAppApiV2_DispatchRoute_Returns,
  Worker_DatabaseAppApiV2_EtagHeaders_Etag,
  Worker_DatabaseAppApiV2_EtagHeaders_Returns,
  Worker_DatabaseAppApiV2_ForgetCachedRedirect_Cache,
  Worker_DatabaseAppApiV2_ForgetCachedRedirect_Context,
  Worker_DatabaseAppApiV2_ForgetCachedRedirect_Returns,
  Worker_DatabaseAppApiV2_ForgetCachedRedirect_Shortcode,
  Worker_DatabaseAppApiV2_ForgetSnapshot_Context,
  Worker_DatabaseAppApiV2_ForgetSnapshot_Returns,
  Worker_DatabaseAppApiV2_FormatLink_BaseUrl,
  Worker_DatabaseAppApiV2_FormatLink_Generation,
  Worker_DatabaseAppApiV2_FormatLink_Returns,
  Worker_DatabaseAppApiV2_FormatLink_Row,
  Worker_DatabaseAppApiV2_FormatToken_Returns,
  Worker_DatabaseAppApiV2_FormatToken_Row,
  Worker_DatabaseAppApiV2_FormatTracker_Fields,
  Worker_DatabaseAppApiV2_FormatTracker_Formatted,
  Worker_DatabaseAppApiV2_FormatTracker_Generation,
  Worker_DatabaseAppApiV2_FormatTracker_PlainFields,
  Worker_DatabaseAppApiV2_FormatTracker_Returns,
  Worker_DatabaseAppApiV2_FormatTracker_Row,
  Worker_DatabaseAppApiV2_FormatTracker_SecretFields,
  Worker_DatabaseAppApiV2_FormatTracker_UrlFields,
  Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Bindings,
  Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Config,
  Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_ContentDb,
  Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Context,
  Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Ctx,
  Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_EmailBinding,
  Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Message,
  Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Methods,
  Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Now,
  Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Request,
  Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_RestorePending,
  Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Returns,
  Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Route,
  Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_SignInRateLimit,
  Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_SignInState,
  Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_State,
  Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Verified,
  Worker_DatabaseAppApiV2_HandleLink_Body,
  Worker_DatabaseAppApiV2_HandleLink_ContentDb,
  Worker_DatabaseAppApiV2_HandleLink_Context,
  Worker_DatabaseAppApiV2_HandleLink_Current,
  Worker_DatabaseAppApiV2_HandleLink_DeleteOutcome,
  Worker_DatabaseAppApiV2_HandleLink_Generation,
  Worker_DatabaseAppApiV2_HandleLink_Id,
  Worker_DatabaseAppApiV2_HandleLink_IfMatch,
  Worker_DatabaseAppApiV2_HandleLink_Merged,
  Worker_DatabaseAppApiV2_HandleLink_Outcome,
  Worker_DatabaseAppApiV2_HandleLink_Problem,
  Worker_DatabaseAppApiV2_HandleLink_Request,
  Worker_DatabaseAppApiV2_HandleLink_Result,
  Worker_DatabaseAppApiV2_HandleLink_Returns,
  Worker_DatabaseAppApiV2_HandleLink_Row,
  Worker_DatabaseAppApiV2_HandleLinkClicks_Buckets,
  Worker_DatabaseAppApiV2_HandleLinkClicks_Clicks,
  Worker_DatabaseAppApiV2_HandleLinkClicks_ClicksByDay,
  Worker_DatabaseAppApiV2_HandleLinkClicks_Context,
  Worker_DatabaseAppApiV2_HandleLinkClicks_Day,
  Worker_DatabaseAppApiV2_HandleLinkClicks_Days,
  Worker_DatabaseAppApiV2_HandleLinkClicks_DaysParameter,
  Worker_DatabaseAppApiV2_HandleLinkClicks_FirstDayAt,
  Worker_DatabaseAppApiV2_HandleLinkClicks_Id,
  Worker_DatabaseAppApiV2_HandleLinkClicks_LinkClicks,
  Worker_DatabaseAppApiV2_HandleLinkClicks_Problem,
  Worker_DatabaseAppApiV2_HandleLinkClicks_Request,
  Worker_DatabaseAppApiV2_HandleLinkClicks_Returns,
  Worker_DatabaseAppApiV2_HandleLinkClicks_Total,
  Worker_DatabaseAppApiV2_HandleLinks_BaseUrl,
  Worker_DatabaseAppApiV2_HandleLinks_Body,
  Worker_DatabaseAppApiV2_HandleLinks_ClicksByLink,
  Worker_DatabaseAppApiV2_HandleLinks_ContentDb,
  Worker_DatabaseAppApiV2_HandleLinks_Context,
  Worker_DatabaseAppApiV2_HandleLinks_Generation,
  Worker_DatabaseAppApiV2_HandleLinks_LinkList,
  Worker_DatabaseAppApiV2_HandleLinks_ListProblem,
  Worker_DatabaseAppApiV2_HandleLinks_Meta,
  Worker_DatabaseAppApiV2_HandleLinks_Outcome,
  Worker_DatabaseAppApiV2_HandleLinks_Problem,
  Worker_DatabaseAppApiV2_HandleLinks_Request,
  Worker_DatabaseAppApiV2_HandleLinks_Result,
  Worker_DatabaseAppApiV2_HandleLinks_Returns,
  Worker_DatabaseAppApiV2_HandleLinks_Row,
  Worker_DatabaseAppApiV2_HandleSession_Config,
  Worker_DatabaseAppApiV2_HandleSession_FallbackUrl,
  Worker_DatabaseAppApiV2_HandleSession_Now,
  Worker_DatabaseAppApiV2_HandleSession_Request,
  Worker_DatabaseAppApiV2_HandleSession_Returns,
  Worker_DatabaseAppApiV2_HandleSession_Snapshot,
  Worker_DatabaseAppApiV2_HandleSession_State,
  Worker_DatabaseAppApiV2_HandleSession_Token,
  Worker_DatabaseAppApiV2_HandleSettings_Body,
  Worker_DatabaseAppApiV2_HandleSettings_ContentDb,
  Worker_DatabaseAppApiV2_HandleSettings_Context,
  Worker_DatabaseAppApiV2_HandleSettings_FallbackResult,
  Worker_DatabaseAppApiV2_HandleSettings_FallbackUrl,
  Worker_DatabaseAppApiV2_HandleSettings_Outcome,
  Worker_DatabaseAppApiV2_HandleSettings_Problem,
  Worker_DatabaseAppApiV2_HandleSettings_Request,
  Worker_DatabaseAppApiV2_HandleSettings_Returns,
  Worker_DatabaseAppApiV2_HandleSettings_RootPage,
  Worker_DatabaseAppApiV2_HandleSettings_Settings,
  Worker_DatabaseAppApiV2_HandleSettings_SettingsState,
  Worker_DatabaseAppApiV2_HandleToken_Context,
  Worker_DatabaseAppApiV2_HandleToken_Outcome,
  Worker_DatabaseAppApiV2_HandleToken_Returns,
  Worker_DatabaseAppApiV2_HandleTokens_AuthDb,
  Worker_DatabaseAppApiV2_HandleTokens_Body,
  Worker_DatabaseAppApiV2_HandleTokens_Context,
  Worker_DatabaseAppApiV2_HandleTokens_Key,
  Worker_DatabaseAppApiV2_HandleTokens_Name,
  Worker_DatabaseAppApiV2_HandleTokens_NotificationPromise,
  Worker_DatabaseAppApiV2_HandleTokens_Outcome,
  Worker_DatabaseAppApiV2_HandleTokens_Request,
  Worker_DatabaseAppApiV2_HandleTokens_Returns,
  Worker_DatabaseAppApiV2_HandleTokens_Role,
  Worker_DatabaseAppApiV2_HandleTokens_Row,
  Worker_DatabaseAppApiV2_HandleTokens_Tokens,
  Worker_DatabaseAppApiV2_HandleTracker_Body,
  Worker_DatabaseAppApiV2_HandleTracker_ContentDb,
  Worker_DatabaseAppApiV2_HandleTracker_Context,
  Worker_DatabaseAppApiV2_HandleTracker_Current,
  Worker_DatabaseAppApiV2_HandleTracker_DeleteOutcome,
  Worker_DatabaseAppApiV2_HandleTracker_Fields,
  Worker_DatabaseAppApiV2_HandleTracker_Generation,
  Worker_DatabaseAppApiV2_HandleTracker_Id,
  Worker_DatabaseAppApiV2_HandleTracker_IfMatch,
  Worker_DatabaseAppApiV2_HandleTracker_Outcome,
  Worker_DatabaseAppApiV2_HandleTracker_Problem,
  Worker_DatabaseAppApiV2_HandleTracker_Request,
  Worker_DatabaseAppApiV2_HandleTracker_Result,
  Worker_DatabaseAppApiV2_HandleTracker_Returns,
  Worker_DatabaseAppApiV2_HandleTracker_Row,
  Worker_DatabaseAppApiV2_HandleTracker_StoredFields,
  Worker_DatabaseAppApiV2_HandleTracker_Type,
  Worker_DatabaseAppApiV2_HandleTrackers_Body,
  Worker_DatabaseAppApiV2_HandleTrackers_ContentDb,
  Worker_DatabaseAppApiV2_HandleTrackers_Context,
  Worker_DatabaseAppApiV2_HandleTrackers_Created,
  Worker_DatabaseAppApiV2_HandleTrackers_Etag,
  Worker_DatabaseAppApiV2_HandleTrackers_Fields,
  Worker_DatabaseAppApiV2_HandleTrackers_Generation,
  Worker_DatabaseAppApiV2_HandleTrackers_Id,
  Worker_DatabaseAppApiV2_HandleTrackers_ListProblem,
  Worker_DatabaseAppApiV2_HandleTrackers_Meta,
  Worker_DatabaseAppApiV2_HandleTrackers_Outcome,
  Worker_DatabaseAppApiV2_HandleTrackers_Problem,
  Worker_DatabaseAppApiV2_HandleTrackers_Request,
  Worker_DatabaseAppApiV2_HandleTrackers_Result,
  Worker_DatabaseAppApiV2_HandleTrackers_Returns,
  Worker_DatabaseAppApiV2_HandleTrackers_TrackerList,
  Worker_DatabaseAppApiV2_HasOnlyKeys_Allowed,
  Worker_DatabaseAppApiV2_HasOnlyKeys_Body,
  Worker_DatabaseAppApiV2_HasOnlyKeys_Returns,
  Worker_DatabaseAppApiV2_InvalidRequest_Message,
  Worker_DatabaseAppApiV2_InvalidRequest_Request,
  Worker_DatabaseAppApiV2_InvalidRequest_Returns,
  Worker_DatabaseAppApiV2_LinkFields,
  Worker_DatabaseAppApiV2_MaskSecret_Returns,
  Worker_DatabaseAppApiV2_MaskSecret_Value,
  Worker_DatabaseAppApiV2_MaskUrl_Returns,
  Worker_DatabaseAppApiV2_MaskUrl_Value,
  Worker_DatabaseAppApiV2_ParseTrackerFields_Fields,
  Worker_DatabaseAppApiV2_ParseTrackerFields_FieldsRecord,
  Worker_DatabaseAppApiV2_ParseTrackerFields_Returns,
  Worker_DatabaseAppApiV2_ParseTrackerFields_Row,
  Worker_DatabaseAppApiV2_PepperCheckLabel,
  Worker_DatabaseAppApiV2_ReservedAppPathRegex,
  Worker_DatabaseAppApiV2_SecretHintMinimumLength,
  Worker_DatabaseAppApiV2_SessionSnapshotMaxAge,
  Worker_DatabaseAppApiV2_SettingFields,
  Worker_DatabaseAppApiV2_TokenFields,
  Worker_DatabaseAppApiV2_TokenRoles,
  Worker_DatabaseAppApiV2_TrackerPlainFields,
  Worker_DatabaseAppApiV2_TrackerSecretFields,
  Worker_DatabaseAppApiV2_TrackerUrlFields,
  Worker_DatabaseAppApiV2_VersionTag_Etag,
  Worker_DatabaseAppApiV2_VersionTag_Generation,
  Worker_DatabaseAppApiV2_VersionTag_Returns,
  Worker_DatabaseAppApiV2_WriteOutcomeResponse_ConflictError,
  Worker_DatabaseAppApiV2_WriteOutcomeResponse_Outcome,
  Worker_DatabaseAppApiV2_WriteOutcomeResponse_Request,
  Worker_DatabaseAppApiV2_WriteOutcomeResponse_Returns,
} from '../types/worker/database-app-api-v2.d.ts';

/**
 * Worker - Database App API V2 - Click Range Days.
 *
 * The click ranges the graph offers, in days. Any other days value is refused, so
 * one request can never read more than a year of rows.
 *
 * @since UNRELEASED
 */
const clickRangeDays: Worker_DatabaseAppApiV2_ClickRangeDays = [
  7,
  30,
  90,
  365,
];

/**
 * Worker - Database App API V2 - Content Write Resources.
 *
 * The routes that change the content database. While a restore is pending, a write to
 * any of them is paused before the content database is read.
 *
 * @since UNRELEASED
 */
const contentWriteResources: Worker_DatabaseAppApiV2_ContentWriteResources = [
  'links',
  'link',
  'trackers',
  'tracker',
  'settings',
];

/**
 * Worker - Database App API V2 - Day Milliseconds.
 *
 * Milliseconds in one day,
 * used to step through UTC days.
 *
 * @since UNRELEASED
 */
const dayMilliseconds: Worker_DatabaseAppApiV2_DayMilliseconds = 86400000;

/**
 * Worker - Database App API V2 - Link Fields.
 *
 * The link fields a
 * request body may carry.
 *
 * @since UNRELEASED
 */
const linkFields: Worker_DatabaseAppApiV2_LinkFields = [
  'shortcode',
  'redirect_url',
  'http_response',
];

/**
 * Worker - Database App API V2 - Pepper Check Label.
 *
 * Hashed with the pepper to compare against the auth database's pepper_check, so a
 * data center still on an old pepper can't change tokens after a rotation.
 *
 * @since UNRELEASED
 */
const pepperCheckLabel: Worker_DatabaseAppApiV2_PepperCheckLabel = 'bsl-pepper-check';

/**
 * Worker - Database App API V2 - Reserved App Path Regex.
 *
 * Case-insensitive match for /__bsl
 * and below, which no shortcode may use.
 *
 * @since UNRELEASED
 */
const reservedAppPathRegex: Worker_DatabaseAppApiV2_ReservedAppPathRegex = new RegExp(reservedAppPathPattern, 'i');

/**
 * Worker - Database App API V2 - Secret Hint Minimum Length.
 *
 * Secrets shorter than this are shown as set with no hint, so the last four
 * characters never give away most of a short secret.
 *
 * @since UNRELEASED
 */
const secretHintMinimumLength: Worker_DatabaseAppApiV2_SecretHintMinimumLength = 12;

/**
 * Worker - Database App API V2 - Session Snapshot Max Age.
 *
 * How old this isolate's settings copy may be for the session to show its fallback
 * URL. It matches the redirect path's 60-second settings cache.
 *
 * @since UNRELEASED
 */
const sessionSnapshotMaxAge: Worker_DatabaseAppApiV2_SessionSnapshotMaxAge = 60000;

/**
 * Worker - Database App API V2 - Setting Fields.
 *
 * The settings the app may read and change.
 * Every other setting stays with the CLI.
 *
 * @since UNRELEASED
 */
const settingFields: Worker_DatabaseAppApiV2_SettingFields = [
  'fallback_url',
  'root_page',
];

/**
 * Worker - Database App API V2 - Token Fields.
 *
 * The fields a new access
 * token request carries.
 *
 * @since UNRELEASED
 */
const tokenFields: Worker_DatabaseAppApiV2_TokenFields = [
  'name',
  'role',
];

/**
 * Worker - Database App API V2 - Token Roles.
 *
 * The roles an access
 * token can have.
 *
 * @since UNRELEASED
 */
const tokenRoles: Worker_DatabaseAppApiV2_TokenRoles = [
  'admin',
  'editor',
  'viewer',
];

/**
 * Worker - Database App API V2 - Tracker Plain Fields.
 *
 * The tracker fields answered as stored, by tracker type. Any stored field outside
 * these lists is never copied into an answer.
 *
 * @since UNRELEASED
 */
const trackerPlainFields: Worker_DatabaseAppApiV2_TrackerPlainFields = {
  'facebook': ['pixel_id'],
  'ga4': ['measurement_id'],
  'ntfy': ['topic'],
  'ntfy-reverse-proxy': [],
  'plain-text': [],
  'posthog': [],
};

/**
 * Worker - Database App API V2 - Tracker Secret Fields.
 *
 * The tracker fields that hold secrets, by tracker type. The API answers them only
 * as set or not set, with a short hint, and never returns the value.
 *
 * @since UNRELEASED
 */
const trackerSecretFields: Worker_DatabaseAppApiV2_TrackerSecretFields = {
  'facebook': [],
  'ga4': ['api_secret'],
  'ntfy': ['token'],
  'ntfy-reverse-proxy': ['token'],
  'plain-text': ['token'],
  'posthog': ['api_key'],
};

/**
 * Worker - Database App API V2 - Tracker URL Fields.
 *
 * The tracker fields that hold a URL, by tracker type. A webhook or endpoint URL can
 * itself be the secret, in its host, path, or query, so it is answered only as set.
 *
 * @since UNRELEASED
 */
const trackerUrlFields: Worker_DatabaseAppApiV2_TrackerUrlFields = {
  'facebook': [],
  'ga4': [],
  'ntfy': ['server'],
  'ntfy-reverse-proxy': ['url'],
  'plain-text': ['url'],
  'posthog': ['host'],
};

/**
 * Worker - Database App API V2 - Etag Headers.
 *
 * The ETag header for a row's current
 * version, quoted as HTTP expects.
 *
 * @param {Worker_DatabaseAppApiV2_EtagHeaders_Etag} etag - Etag.
 *
 * @returns {Worker_DatabaseAppApiV2_EtagHeaders_Returns}
 *
 * @since UNRELEASED
 */
function etagHeaders(etag: Worker_DatabaseAppApiV2_EtagHeaders_Etag): Worker_DatabaseAppApiV2_EtagHeaders_Returns {
  return {
    'ETag': `"${etag}"`,
  };
}

/**
 * Worker - Database App API V2 - Has Only Keys.
 *
 * Checks that a request body holds
 * no field outside the allowed list.
 *
 * @param {Worker_DatabaseAppApiV2_HasOnlyKeys_Body}    body    - Body.
 * @param {Worker_DatabaseAppApiV2_HasOnlyKeys_Allowed} allowed - Allowed.
 *
 * @returns {Worker_DatabaseAppApiV2_HasOnlyKeys_Returns}
 *
 * @since UNRELEASED
 */
function hasOnlyKeys(body: Worker_DatabaseAppApiV2_HasOnlyKeys_Body, allowed: Worker_DatabaseAppApiV2_HasOnlyKeys_Allowed): Worker_DatabaseAppApiV2_HasOnlyKeys_Returns {
  return Object.keys(body).every((key) => allowed.includes(key));
}

/**
 * Worker - Database App API V2 - Invalid Request.
 *
 * The 400 answer for a body or query
 * value the route does not accept.
 *
 * @param {Worker_DatabaseAppApiV2_InvalidRequest_Request} request - Request.
 * @param {Worker_DatabaseAppApiV2_InvalidRequest_Message} message - Message.
 *
 * @returns {Worker_DatabaseAppApiV2_InvalidRequest_Returns}
 *
 * @since UNRELEASED
 */
function invalidRequest(request: Worker_DatabaseAppApiV2_InvalidRequest_Request, message: Worker_DatabaseAppApiV2_InvalidRequest_Message): Worker_DatabaseAppApiV2_InvalidRequest_Returns {
  return v2Error(request, 400, 'invalid_request', message);
}

/**
 * Worker - Database App API V2 - Forget Cached Redirect.
 *
 * Deletes this data center's saved answer for a shortcode after its link changed, so
 * a later outage cannot serve the old destination.
 *
 * @param {Worker_DatabaseAppApiV2_ForgetCachedRedirect_Context}   context   - Context.
 * @param {Worker_DatabaseAppApiV2_ForgetCachedRedirect_Shortcode} shortcode - Shortcode.
 *
 * @returns {Worker_DatabaseAppApiV2_ForgetCachedRedirect_Returns}
 *
 * @since UNRELEASED
 */
function forgetCachedRedirect(context: Worker_DatabaseAppApiV2_ForgetCachedRedirect_Context, shortcode: Worker_DatabaseAppApiV2_ForgetCachedRedirect_Shortcode): Worker_DatabaseAppApiV2_ForgetCachedRedirect_Returns {
  const cache: Worker_DatabaseAppApiV2_ForgetCachedRedirect_Cache = getEdgeCache();

  context['state']['lastCachePutAt'].delete(shortcode);

  if (cache !== undefined) {
    context['ctx'].waitUntil(deleteCachedJson(cache, getPublicHost(context['config']['settings'], context['request']['url']), `redirect${shortcode}`));
  }

  return;
}

/**
 * Worker - Database App API V2 - Forget Snapshot.
 *
 * Drops this isolate's copy of the settings and trackers, so the next redirect here
 * reads the change. Other isolates pick it up within a minute.
 *
 * @param {Worker_DatabaseAppApiV2_ForgetSnapshot_Context} context - Context.
 *
 * @returns {Worker_DatabaseAppApiV2_ForgetSnapshot_Returns}
 *
 * @since UNRELEASED
 */
function forgetSnapshot(context: Worker_DatabaseAppApiV2_ForgetSnapshot_Context): Worker_DatabaseAppApiV2_ForgetSnapshot_Returns {
  Reflect.set(context['state'], 'snapshot', undefined);

  return;
}

/**
 * Worker - Database App API V2 - Content Problem Response.
 *
 * Checks the content markers read with a request. Foreign markers answer 500 and an
 * older schema 503 schema_outdated, both with the database-error notification.
 *
 * @param {Worker_DatabaseAppApiV2_ContentProblemResponse_Context} context - Context.
 * @param {Worker_DatabaseAppApiV2_ContentProblemResponse_Meta}    meta    - Meta.
 *
 * @returns {Worker_DatabaseAppApiV2_ContentProblemResponse_Returns}
 *
 * @since UNRELEASED
 */
function contentProblemResponse(context: Worker_DatabaseAppApiV2_ContentProblemResponse_Context, meta: Worker_DatabaseAppApiV2_ContentProblemResponse_Meta): Worker_DatabaseAppApiV2_ContentProblemResponse_Returns {
  if (isOwnedDatabase(meta, 'content', context['config']['settings']['worker_name']) === false) {
    console.info(JSON.stringify({
      event: 'database-content-not-owned',
    }));

    notifyDatabaseError(context['request'], context['config'], 'content', 'Its markers belong to another Worker or role', context['ctx'], context['emailBinding']);

    return v2Error(context['request'], 500, 'internal_error', 'Internal server error');
  }

  if (hasRequiredSchema(meta) === false) {
    console.info(JSON.stringify({
      event: 'database-content-schema-too-old',
    }));

    notifyDatabaseError(context['request'], context['config'], 'content', 'Its schema is older than this version needs', context['ctx'], context['emailBinding']);

    return v2Error(context['request'], 503, 'schema_outdated', 'This Worker\'s database needs an update.');
  }

  return undefined;
}

/**
 * Worker - Database App API V2 - Write Outcome Response.
 *
 * Answers a write that changed nothing: paused, taken, gone, changed elsewhere, the
 * last Admin, locked by the CLI, or no longer allowed.
 *
 * @param {Worker_DatabaseAppApiV2_WriteOutcomeResponse_Request}       request       - Request.
 * @param {Worker_DatabaseAppApiV2_WriteOutcomeResponse_Outcome}       outcome       - Outcome.
 * @param {Worker_DatabaseAppApiV2_WriteOutcomeResponse_ConflictError} conflictError - Conflict error.
 *
 * @returns {Worker_DatabaseAppApiV2_WriteOutcomeResponse_Returns}
 *
 * @since UNRELEASED
 */
function writeOutcomeResponse(request: Worker_DatabaseAppApiV2_WriteOutcomeResponse_Request, outcome: Worker_DatabaseAppApiV2_WriteOutcomeResponse_Outcome, conflictError: Worker_DatabaseAppApiV2_WriteOutcomeResponse_ConflictError): Worker_DatabaseAppApiV2_WriteOutcomeResponse_Returns {
  switch (outcome['status']) {
    case 'paused': {
      return v2Error(request, 409, 'content_writes_paused', 'Changes are paused while the database is restored or Database mode is turned off.', {
        reason: outcome['reason'] ?? 'restore',
      });
    }

    case 'conflict': {
      return v2Error(request, 409, conflictError, (conflictError === 'shortcode_taken') ? 'Another link already uses this shortcode.' : 'Another item already uses this name.');
    }

    case 'not_found': {
      return v2Error(request, 404, 'not_found', 'Not found');
    }

    case 'precondition_failed': {
      return v2Error(request, 412, 'precondition_failed', 'This item changed since it was loaded.');
    }

    case 'last_admin': {
      return v2Error(request, 409, 'last_admin', 'The last Admin token cannot be revoked.');
    }

    case 'locked': {
      return v2Error(request, 409, 'locked', 'This Worker is being changed from the terminal. Try again in a minute.');
    }

    case 'forbidden': {
      return v2Error(request, 403, 'forbidden_role', 'This access token\'s role cannot do this.');
    }

    default: {
      return v2Error(request, 500, 'internal_error', 'Internal server error');
    }
  }
}

/**
 * Worker - Database App API V2 - Version Tag.
 *
 * The ETag the API answers with: the row's ETag, plus the restore generation once a
 * restore has run, so an ETag from before a restore never matches after it.
 *
 * @param {Worker_DatabaseAppApiV2_VersionTag_Etag}       etag       - Etag.
 * @param {Worker_DatabaseAppApiV2_VersionTag_Generation} generation - Generation.
 *
 * @returns {Worker_DatabaseAppApiV2_VersionTag_Returns}
 *
 * @since UNRELEASED
 */
function versionTag(etag: Worker_DatabaseAppApiV2_VersionTag_Etag, generation: Worker_DatabaseAppApiV2_VersionTag_Generation): Worker_DatabaseAppApiV2_VersionTag_Returns {
  if (generation === '') {
    return etag;
  }

  return `${etag}.${generation}`;
}

/**
 * Worker - Database App API V2 - Format Link.
 *
 * The link fields the API answers with,
 * including its branded URL and ETag.
 *
 * @param {Worker_DatabaseAppApiV2_FormatLink_Row}        row        - Row.
 * @param {Worker_DatabaseAppApiV2_FormatLink_BaseUrl}    baseUrl    - Base url.
 * @param {Worker_DatabaseAppApiV2_FormatLink_Generation} generation - Generation.
 *
 * @returns {Worker_DatabaseAppApiV2_FormatLink_Returns}
 *
 * @since UNRELEASED
 */
function formatLink(row: Worker_DatabaseAppApiV2_FormatLink_Row, baseUrl: Worker_DatabaseAppApiV2_FormatLink_BaseUrl, generation: Worker_DatabaseAppApiV2_FormatLink_Generation): Worker_DatabaseAppApiV2_FormatLink_Returns {
  return {
    id: row['id'],
    shortcode: row['shortcode'],
    redirect_url: row['redirect_url'],
    http_response: row['http_response'],
    branded_url: `${baseUrl}${row['shortcode']}`,
    etag: versionTag(row['etag'], generation),
  };
}

/**
 * Worker - Database App API V2 - Mask Secret.
 *
 * Turns a stored secret into set or not set, with the last four characters as a hint
 * when the secret is long enough.
 *
 * @param {Worker_DatabaseAppApiV2_MaskSecret_Value} value - Value.
 *
 * @returns {Worker_DatabaseAppApiV2_MaskSecret_Returns}
 *
 * @since UNRELEASED
 */
function maskSecret(value: Worker_DatabaseAppApiV2_MaskSecret_Value): Worker_DatabaseAppApiV2_MaskSecret_Returns {
  if (typeof value !== 'string' || value === '') {
    return {
      set: false,
    };
  }

  if (value['length'] < secretHintMinimumLength) {
    return {
      set: true,
    };
  }

  return {
    set: true,
    hint: `…${value.slice(-4)}`,
  };
}

/**
 * Worker - Database App API V2 - Mask URL.
 *
 * Turns a stored URL into set or not set. No part of it is answered, not even the
 * host, because a webhook URL can be a secret anywhere in it.
 *
 * @param {Worker_DatabaseAppApiV2_MaskUrl_Value} value - Value.
 *
 * @returns {Worker_DatabaseAppApiV2_MaskUrl_Returns}
 *
 * @since UNRELEASED
 */
function maskUrl(value: Worker_DatabaseAppApiV2_MaskUrl_Value): Worker_DatabaseAppApiV2_MaskUrl_Returns {
  return {
    set: typeof value === 'string' && value !== '',
  };
}

/**
 * Worker - Database App API V2 - Parse Tracker Fields.
 *
 * Reads a tracker row's stored fields. A value that is not a JSON object reads as
 * no fields.
 *
 * @param {Worker_DatabaseAppApiV2_ParseTrackerFields_Row} row - Row.
 *
 * @returns {Worker_DatabaseAppApiV2_ParseTrackerFields_Returns}
 *
 * @since UNRELEASED
 */
function parseTrackerFields(row: Worker_DatabaseAppApiV2_ParseTrackerFields_Row): Worker_DatabaseAppApiV2_ParseTrackerFields_Returns {
  let fields: Worker_DatabaseAppApiV2_ParseTrackerFields_Fields = undefined;

  try {
    fields = JSON.parse(row['config']);
  } catch {
    fields = undefined;
  }

  if (
    typeof fields !== 'object'
    || fields === null
    || Array.isArray(fields) === true
  ) {
    return {};
  }

  return {
    ...fields as Worker_DatabaseAppApiV2_ParseTrackerFields_FieldsRecord,
  };
}

/**
 * Worker - Database App API V2 - Format Tracker.
 *
 * The tracker fields the API answers with: only the known fields of its type. Secrets
 * are only set or not set, and URLs that could hold one are only set.
 *
 * @param {Worker_DatabaseAppApiV2_FormatTracker_Row}        row        - Row.
 * @param {Worker_DatabaseAppApiV2_FormatTracker_Generation} generation - Generation.
 *
 * @returns {Worker_DatabaseAppApiV2_FormatTracker_Returns}
 *
 * @since UNRELEASED
 */
function formatTracker(row: Worker_DatabaseAppApiV2_FormatTracker_Row, generation: Worker_DatabaseAppApiV2_FormatTracker_Generation): Worker_DatabaseAppApiV2_FormatTracker_Returns {
  const fields: Worker_DatabaseAppApiV2_FormatTracker_Fields = parseTrackerFields(row);
  const plainFields: Worker_DatabaseAppApiV2_FormatTracker_PlainFields = trackerPlainFields[row['type']] ?? [];
  const urlFields: Worker_DatabaseAppApiV2_FormatTracker_UrlFields = trackerUrlFields[row['type']] ?? [];
  const secretFields: Worker_DatabaseAppApiV2_FormatTracker_SecretFields = trackerSecretFields[row['type']] ?? [];
  const formatted: Worker_DatabaseAppApiV2_FormatTracker_Formatted = {
    id: row['id'],
    etag: versionTag(row['etag'], generation),
    name: row['name'],
    type: row['type'],
    position: row['position'],
  };

  for (const plainField of plainFields) {
    if (Reflect.has(fields, plainField) === true) {
      Reflect.set(formatted, plainField, fields[plainField]);
    }
  }

  for (const urlField of urlFields) {
    if (Reflect.has(fields, urlField) === true) {
      Reflect.set(formatted, urlField, maskUrl(fields[urlField]));
    }
  }

  for (const secretField of secretFields) {
    Reflect.set(formatted, secretField, maskSecret(fields[secretField]));
  }

  return formatted;
}

/**
 * Worker - Database App API V2 - Format Token.
 *
 * The access token fields the API answers with. The key hash is never read, so it
 * can never be returned.
 *
 * @param {Worker_DatabaseAppApiV2_FormatToken_Row} row - Row.
 *
 * @returns {Worker_DatabaseAppApiV2_FormatToken_Returns}
 *
 * @since UNRELEASED
 */
function formatToken(row: Worker_DatabaseAppApiV2_FormatToken_Row): Worker_DatabaseAppApiV2_FormatToken_Returns {
  return {
    id: row['id'],
    name: row['name'],
    role: row['role'],
    created_at: new Date(row['created_at']).toISOString(),
    last_used_on: row['last_used_on'],
  };
}

/**
 * Worker - Database App API V2 - Handle Session.
 *
 * Answers who is signed in, with which role, and the deployment block, from the auth
 * database alone. The fallback URL comes only from this isolate's settings copy.
 *
 * @param {Worker_DatabaseAppApiV2_HandleSession_Request} request - Request.
 * @param {Worker_DatabaseAppApiV2_HandleSession_Config}  config  - Config.
 * @param {Worker_DatabaseAppApiV2_HandleSession_State}   state   - State.
 * @param {Worker_DatabaseAppApiV2_HandleSession_Token}   token   - Token.
 * @param {Worker_DatabaseAppApiV2_HandleSession_Now}     now     - Now.
 *
 * @returns {Worker_DatabaseAppApiV2_HandleSession_Returns}
 *
 * @since UNRELEASED
 */
function handleSession(request: Worker_DatabaseAppApiV2_HandleSession_Request, config: Worker_DatabaseAppApiV2_HandleSession_Config, state: Worker_DatabaseAppApiV2_HandleSession_State, token: Worker_DatabaseAppApiV2_HandleSession_Token, now: Worker_DatabaseAppApiV2_HandleSession_Now): Worker_DatabaseAppApiV2_HandleSession_Returns {
  const snapshot: Worker_DatabaseAppApiV2_HandleSession_Snapshot = state['snapshot'];
  let fallbackUrl: Worker_DatabaseAppApiV2_HandleSession_FallbackUrl = undefined;

  // rotate-pepper checks a new Admin key with the session, so it never waits on the content database.
  if (snapshot !== undefined && now - state['snapshotLoadedAt'] < sessionSnapshotMaxAge) {
    fallbackUrl = snapshot['settings']['fallback_url'];
  }

  return v2Json(request, 200, {
    api_version: 2,
    mode: 'database',
    role: token['role'],
    token_name: token['name'],
    deployment: buildDeployment(config['settings']['worker_name'], getPublicHost(config['settings'], request['url']), fallbackUrl, 'database'),
  });
}

/**
 * Worker - Database App API V2 - Handle Links.
 *
 * Lists every link with its clicks over the last seven UTC days, or creates a link
 * with a new random ID and ETag.
 *
 * @param {Worker_DatabaseAppApiV2_HandleLinks_Context} context - Context.
 *
 * @returns {Worker_DatabaseAppApiV2_HandleLinks_Returns}
 *
 * @since UNRELEASED
 */
async function handleLinks(context: Worker_DatabaseAppApiV2_HandleLinks_Context): Worker_DatabaseAppApiV2_HandleLinks_Returns {
  const request: Worker_DatabaseAppApiV2_HandleLinks_Request = context['request'];
  const contentDb: Worker_DatabaseAppApiV2_HandleLinks_ContentDb = context['bindings']['contentDb'];
  const baseUrl: Worker_DatabaseAppApiV2_HandleLinks_BaseUrl = `https://${getPublicHost(context['config']['settings'], context['request']['url'])}`;

  if (request['method'] !== 'POST') {
    const linkList: Worker_DatabaseAppApiV2_HandleLinks_LinkList = await readV2LinkList(contentDb, toUtcDay(context['now'] - (6 * dayMilliseconds)));
    const listProblem: Worker_DatabaseAppApiV2_HandleLinks_ListProblem = contentProblemResponse(context, linkList['meta']);

    if (listProblem !== undefined) {
      return listProblem;
    }

    const clicksByLink: Worker_DatabaseAppApiV2_HandleLinks_ClicksByLink = new Map();

    for (const clickRow of linkList['clicks']) {
      clicksByLink.set(clickRow['link_id'], Number(clickRow['clicks']));
    }

    return v2Json(request, 200, {
      links: linkList['links'].map((row) => ({
        ...formatLink(row, baseUrl, restoreGeneration(linkList['meta'])),
        clicks_7d: clicksByLink.get(row['id']) ?? 0,
      })),
    });
  }

  const body: Worker_DatabaseAppApiV2_HandleLinks_Body = await readJsonBody(request);

  if (body === undefined) {
    return invalidRequest(request, 'The request body must be a JSON object.');
  }

  if (typeof body['shortcode'] === 'string' && reservedAppPathRegex.test(body['shortcode']) === true) {
    return v2Error(request, 400, 'reserved_shortcode', 'Shortcodes under /__bsl are reserved for the app API.');
  }

  const result: Worker_DatabaseAppApiV2_HandleLinks_Result = linkItemSchema.safeParse(body);

  if (result['success'] === false) {
    return invalidRequest(request, 'The link is not valid.');
  }

  const meta: Worker_DatabaseAppApiV2_HandleLinks_Meta = await readContentMeta(contentDb);
  const problem: Worker_DatabaseAppApiV2_HandleLinks_Problem = contentProblemResponse(context, meta);

  if (problem !== undefined) {
    return problem;
  }

  const row: Worker_DatabaseAppApiV2_HandleLinks_Row = {
    id: createRandomId(),
    shortcode: result['data']['shortcode'],
    redirect_url: result['data']['redirect_url'],
    http_response: result['data']['http_response'],
    etag: createRandomId(),
  };
  const outcome: Worker_DatabaseAppApiV2_HandleLinks_Outcome = await createLink(contentDb, {
    id: row['id'],
    shortcode: row['shortcode'],
    redirectUrl: row['redirect_url'],
    httpResponse: row['http_response'],
    etag: row['etag'],
    now: context['now'],
  }, context['restorePending']);

  if (outcome['status'] !== 'applied') {
    return writeOutcomeResponse(request, outcome, 'shortcode_taken');
  }

  const generation: Worker_DatabaseAppApiV2_HandleLinks_Generation = restoreGeneration(meta);

  return v2Json(request, 201, {
    link: formatLink(row, baseUrl, generation),
  }, etagHeaders(versionTag(row['etag'], generation)));
}

/**
 * Worker - Database App API V2 - Handle Link.
 *
 * Changes or deletes one link. Both need If-Match with the current ETag, and both
 * forget the link's cached redirect in this data center.
 *
 * @param {Worker_DatabaseAppApiV2_HandleLink_Context} context - Context.
 *
 * @returns {Worker_DatabaseAppApiV2_HandleLink_Returns}
 *
 * @since UNRELEASED
 */
async function handleLink(context: Worker_DatabaseAppApiV2_HandleLink_Context): Worker_DatabaseAppApiV2_HandleLink_Returns {
  const request: Worker_DatabaseAppApiV2_HandleLink_Request = context['request'];
  const contentDb: Worker_DatabaseAppApiV2_HandleLink_ContentDb = context['bindings']['contentDb'];
  const id: Worker_DatabaseAppApiV2_HandleLink_Id = context['id'] ?? '';
  const ifMatch: Worker_DatabaseAppApiV2_HandleLink_IfMatch = parseIfMatch(request);
  let body: Worker_DatabaseAppApiV2_HandleLink_Body = undefined;

  if (ifMatch === undefined) {
    return v2Error(request, 428, 'if_match_required', 'Send the link\'s ETag in If-Match.');
  }

  if (request['method'] === 'PATCH') {
    body = await readJsonBody(request);

    if (body === undefined || hasOnlyKeys(body, linkFields) === false) {
      return invalidRequest(request, 'The request body must be a JSON object with link fields only.');
    }
  }

  const current: Worker_DatabaseAppApiV2_HandleLink_Current = await readV2Link(contentDb, id);
  const problem: Worker_DatabaseAppApiV2_HandleLink_Problem = contentProblemResponse(context, current['meta']);

  if (problem !== undefined) {
    return problem;
  }

  if (current['link'] === undefined) {
    return v2Error(request, 404, 'not_found', 'Not found');
  }

  const generation: Worker_DatabaseAppApiV2_HandleLink_Generation = restoreGeneration(current['meta']);

  if (ifMatch !== versionTag(current['link']['etag'], generation)) {
    return v2Error(request, 412, 'precondition_failed', 'This item changed since it was loaded.');
  }

  if (request['method'] === 'DELETE' || body === undefined) {
    const deleteOutcome: Worker_DatabaseAppApiV2_HandleLink_DeleteOutcome = await deleteLink(contentDb, id, current['link']['etag'], generation, context['restorePending']);

    if (deleteOutcome['status'] !== 'applied') {
      return writeOutcomeResponse(request, deleteOutcome, 'shortcode_taken');
    }

    forgetCachedRedirect(context, current['link']['shortcode']);

    return v2Json(request, 204, null);
  }

  const merged: Worker_DatabaseAppApiV2_HandleLink_Merged = {
    shortcode: current['link']['shortcode'],
    redirect_url: current['link']['redirect_url'],
    http_response: current['link']['http_response'],
    ...body,
  };

  if (typeof merged['shortcode'] === 'string' && reservedAppPathRegex.test(merged['shortcode']) === true) {
    return v2Error(request, 400, 'reserved_shortcode', 'Shortcodes under /__bsl are reserved for the app API.');
  }

  const result: Worker_DatabaseAppApiV2_HandleLink_Result = linkItemSchema.safeParse(merged);

  if (result['success'] === false) {
    return invalidRequest(request, 'The link is not valid.');
  }

  const row: Worker_DatabaseAppApiV2_HandleLink_Row = {
    id,
    shortcode: result['data']['shortcode'],
    redirect_url: result['data']['redirect_url'],
    http_response: result['data']['http_response'],
    etag: createRandomId(),
  };
  const outcome: Worker_DatabaseAppApiV2_HandleLink_Outcome = await updateLink(contentDb, {
    id,
    expectedEtag: current['link']['etag'],
    shortcode: row['shortcode'],
    redirectUrl: row['redirect_url'],
    httpResponse: row['http_response'],
    etag: row['etag'],
    generation,
    now: context['now'],
  }, context['restorePending']);

  if (outcome['status'] !== 'applied') {
    return writeOutcomeResponse(request, outcome, 'shortcode_taken');
  }

  forgetCachedRedirect(context, current['link']['shortcode']);

  if (row['shortcode'] !== current['link']['shortcode']) {
    forgetCachedRedirect(context, row['shortcode']);
  }

  return v2Json(request, 200, {
    link: formatLink(row, `https://${getPublicHost(context['config']['settings'], context['request']['url'])}`, generation),
  }, etagHeaders(versionTag(row['etag'], generation)));
}

/**
 * Worker - Database App API V2 - Handle Link Clicks.
 *
 * Answers one link's clicks per UTC day for 7, 30, 90, or 365 days ending today,
 * oldest first, with days without clicks as zero.
 *
 * @param {Worker_DatabaseAppApiV2_HandleLinkClicks_Context} context - Context.
 *
 * @returns {Worker_DatabaseAppApiV2_HandleLinkClicks_Returns}
 *
 * @since UNRELEASED
 */
async function handleLinkClicks(context: Worker_DatabaseAppApiV2_HandleLinkClicks_Context): Worker_DatabaseAppApiV2_HandleLinkClicks_Returns {
  const request: Worker_DatabaseAppApiV2_HandleLinkClicks_Request = context['request'];
  const id: Worker_DatabaseAppApiV2_HandleLinkClicks_Id = context['id'] ?? '';
  const daysParameter: Worker_DatabaseAppApiV2_HandleLinkClicks_DaysParameter = new URL(request['url'])['searchParams'].get('days');
  const days: Worker_DatabaseAppApiV2_HandleLinkClicks_Days = Number(daysParameter);

  if (daysParameter === null || clickRangeDays.includes(days) === false) {
    return invalidRequest(request, 'days must be 7, 30, 90, or 365.');
  }

  const firstDayAt: Worker_DatabaseAppApiV2_HandleLinkClicks_FirstDayAt = context['now'] - ((days - 1) * dayMilliseconds);
  const linkClicks: Worker_DatabaseAppApiV2_HandleLinkClicks_LinkClicks = await readLinkClicks(context['bindings']['contentDb'], id, toUtcDay(firstDayAt));
  const problem: Worker_DatabaseAppApiV2_HandleLinkClicks_Problem = contentProblemResponse(context, linkClicks['meta']);

  if (problem !== undefined) {
    return problem;
  }

  if (linkClicks['exists'] === false) {
    return v2Error(request, 404, 'not_found', 'Not found');
  }

  const clicksByDay: Worker_DatabaseAppApiV2_HandleLinkClicks_ClicksByDay = new Map();
  const buckets: Worker_DatabaseAppApiV2_HandleLinkClicks_Buckets = [];
  let total: Worker_DatabaseAppApiV2_HandleLinkClicks_Total = 0;

  for (const dayRow of linkClicks['days']) {
    clicksByDay.set(dayRow['day'], Number(dayRow['clicks']));
  }

  for (let index = 0; index < days; index += 1) {
    const day: Worker_DatabaseAppApiV2_HandleLinkClicks_Day = toUtcDay(firstDayAt + (index * dayMilliseconds));
    const clicks: Worker_DatabaseAppApiV2_HandleLinkClicks_Clicks = clicksByDay.get(day) ?? 0;

    total += clicks;

    buckets.push({
      day,
      clicks,
    });
  }

  return v2Json(request, 200, {
    link_id: id,
    days,
    total,
    buckets,
  });
}

/**
 * Worker - Database App API V2 - Handle Trackers.
 *
 * Lists the trackers in firing order without their secrets, or adds a tracker after
 * the last one.
 *
 * @param {Worker_DatabaseAppApiV2_HandleTrackers_Context} context - Context.
 *
 * @returns {Worker_DatabaseAppApiV2_HandleTrackers_Returns}
 *
 * @since UNRELEASED
 */
async function handleTrackers(context: Worker_DatabaseAppApiV2_HandleTrackers_Context): Worker_DatabaseAppApiV2_HandleTrackers_Returns {
  const request: Worker_DatabaseAppApiV2_HandleTrackers_Request = context['request'];
  const contentDb: Worker_DatabaseAppApiV2_HandleTrackers_ContentDb = context['bindings']['contentDb'];

  if (request['method'] !== 'POST') {
    const trackerList: Worker_DatabaseAppApiV2_HandleTrackers_TrackerList = await readV2TrackerList(contentDb);
    const listProblem: Worker_DatabaseAppApiV2_HandleTrackers_ListProblem = contentProblemResponse(context, trackerList['meta']);

    if (listProblem !== undefined) {
      return listProblem;
    }

    return v2Json(request, 200, {
      trackers: trackerList['trackers'].map((row) => formatTracker(row, restoreGeneration(trackerList['meta']))),
    });
  }

  const body: Worker_DatabaseAppApiV2_HandleTrackers_Body = await readJsonBody(request);

  if (body === undefined) {
    return invalidRequest(request, 'The request body must be a JSON object.');
  }

  const result: Worker_DatabaseAppApiV2_HandleTrackers_Result = trackerSchema.safeParse(body);

  if (result['success'] === false) {
    return invalidRequest(request, 'The tracker is not valid.');
  }

  const meta: Worker_DatabaseAppApiV2_HandleTrackers_Meta = await readContentMeta(contentDb);
  const problem: Worker_DatabaseAppApiV2_HandleTrackers_Problem = contentProblemResponse(context, meta);

  if (problem !== undefined) {
    return problem;
  }

  const fields: Worker_DatabaseAppApiV2_HandleTrackers_Fields = {
    ...result['data'],
  };
  const id: Worker_DatabaseAppApiV2_HandleTrackers_Id = createRandomId();
  const etag: Worker_DatabaseAppApiV2_HandleTrackers_Etag = createRandomId();

  Reflect.deleteProperty(fields, 'name');

  Reflect.deleteProperty(fields, 'type');

  const outcome: Worker_DatabaseAppApiV2_HandleTrackers_Outcome = await createTracker(contentDb, {
    id,
    name: result['data']['name'],
    type: result['data']['type'],
    config: JSON.stringify(fields),
    etag,
    now: context['now'],
  }, context['restorePending']);

  if (outcome['status'] !== 'applied') {
    return writeOutcomeResponse(request, outcome, 'name_taken');
  }

  forgetSnapshot(context);

  const created: Worker_DatabaseAppApiV2_HandleTrackers_Created = await readV2Tracker(contentDb, id);

  if (created['tracker'] === undefined) {
    return v2Error(request, 500, 'internal_error', 'Internal server error');
  }

  const generation: Worker_DatabaseAppApiV2_HandleTrackers_Generation = restoreGeneration(created['meta']);

  return v2Json(request, 201, {
    tracker: formatTracker(created['tracker'], generation),
  }, etagHeaders(versionTag(etag, generation)));
}

/**
 * Worker - Database App API V2 - Handle Tracker.
 *
 * Changes or deletes one tracker with If-Match. A change keeps every stored field the
 * body leaves out, so the app can save without knowing the secrets; null removes one.
 *
 * @param {Worker_DatabaseAppApiV2_HandleTracker_Context} context - Context.
 *
 * @returns {Worker_DatabaseAppApiV2_HandleTracker_Returns}
 *
 * @since UNRELEASED
 */
async function handleTracker(context: Worker_DatabaseAppApiV2_HandleTracker_Context): Worker_DatabaseAppApiV2_HandleTracker_Returns {
  const request: Worker_DatabaseAppApiV2_HandleTracker_Request = context['request'];
  const contentDb: Worker_DatabaseAppApiV2_HandleTracker_ContentDb = context['bindings']['contentDb'];
  const id: Worker_DatabaseAppApiV2_HandleTracker_Id = context['id'] ?? '';
  const ifMatch: Worker_DatabaseAppApiV2_HandleTracker_IfMatch = parseIfMatch(request);
  let body: Worker_DatabaseAppApiV2_HandleTracker_Body = undefined;

  if (ifMatch === undefined) {
    return v2Error(request, 428, 'if_match_required', 'Send the tracker\'s ETag in If-Match.');
  }

  if (request['method'] === 'PATCH') {
    body = await readJsonBody(request);

    if (body === undefined) {
      return invalidRequest(request, 'The request body must be a JSON object.');
    }
  }

  const current: Worker_DatabaseAppApiV2_HandleTracker_Current = await readV2Tracker(contentDb, id);
  const problem: Worker_DatabaseAppApiV2_HandleTracker_Problem = contentProblemResponse(context, current['meta']);

  if (problem !== undefined) {
    return problem;
  }

  if (current['tracker'] === undefined) {
    return v2Error(request, 404, 'not_found', 'Not found');
  }

  const generation: Worker_DatabaseAppApiV2_HandleTracker_Generation = restoreGeneration(current['meta']);

  if (ifMatch !== versionTag(current['tracker']['etag'], generation)) {
    return v2Error(request, 412, 'precondition_failed', 'This item changed since it was loaded.');
  }

  if (request['method'] === 'DELETE' || body === undefined) {
    const deleteOutcome: Worker_DatabaseAppApiV2_HandleTracker_DeleteOutcome = await deleteTracker(contentDb, id, current['tracker']['etag'], generation, context['restorePending']);

    if (deleteOutcome['status'] !== 'applied') {
      return writeOutcomeResponse(request, deleteOutcome, 'name_taken');
    }

    forgetSnapshot(context);

    return v2Json(request, 204, null);
  }

  const type: Worker_DatabaseAppApiV2_HandleTracker_Type = (typeof body['type'] === 'string') ? body['type'] : current['tracker']['type'];
  const fields: Worker_DatabaseAppApiV2_HandleTracker_Fields = (type === current['tracker']['type']) ? parseTrackerFields(current['tracker']) : {};

  // A changed type starts from no stored fields, so one type's secret never carries over to another.
  for (const fieldName of Object.keys(body)) {
    if (fieldName === 'name' || fieldName === 'type') {
      continue;
    }

    if (body[fieldName] === null) {
      Reflect.deleteProperty(fields, fieldName);

      continue;
    }

    Reflect.set(fields, fieldName, body[fieldName]);
  }

  const result: Worker_DatabaseAppApiV2_HandleTracker_Result = trackerSchema.safeParse({
    ...fields,
    name: body['name'] ?? current['tracker']['name'],
    type,
  });

  if (result['success'] === false) {
    return invalidRequest(request, 'The tracker is not valid.');
  }

  const storedFields: Worker_DatabaseAppApiV2_HandleTracker_StoredFields = {
    ...result['data'],
  };

  Reflect.deleteProperty(storedFields, 'name');

  Reflect.deleteProperty(storedFields, 'type');

  const row: Worker_DatabaseAppApiV2_HandleTracker_Row = {
    id,
    name: result['data']['name'],
    type: result['data']['type'],
    config: JSON.stringify(storedFields),
    position: current['tracker']['position'],
    etag: createRandomId(),
  };
  const outcome: Worker_DatabaseAppApiV2_HandleTracker_Outcome = await updateTracker(contentDb, {
    id,
    expectedEtag: current['tracker']['etag'],
    name: row['name'],
    type: row['type'],
    config: row['config'],
    etag: row['etag'],
    generation,
    now: context['now'],
  }, context['restorePending']);

  if (outcome['status'] !== 'applied') {
    return writeOutcomeResponse(request, outcome, 'name_taken');
  }

  forgetSnapshot(context);

  return v2Json(request, 200, {
    tracker: formatTracker(row, generation),
  }, etagHeaders(versionTag(row['etag'], generation)));
}

/**
 * Worker - Database App API V2 - Handle Tokens.
 *
 * Lists the active access tokens without keys or hashes, or creates one while no CLI
 * command holds the lock. The new key is in this answer only.
 *
 * @param {Worker_DatabaseAppApiV2_HandleTokens_Context} context - Context.
 *
 * @returns {Worker_DatabaseAppApiV2_HandleTokens_Returns}
 *
 * @since UNRELEASED
 */
async function handleTokens(context: Worker_DatabaseAppApiV2_HandleTokens_Context): Worker_DatabaseAppApiV2_HandleTokens_Returns {
  const request: Worker_DatabaseAppApiV2_HandleTokens_Request = context['request'];
  const authDb: Worker_DatabaseAppApiV2_HandleTokens_AuthDb = context['bindings']['authDb'];

  if (request['method'] !== 'POST') {
    const tokens: Worker_DatabaseAppApiV2_HandleTokens_Tokens = await listActiveTokens(authDb);

    return v2Json(request, 200, {
      tokens: tokens.map((row) => formatToken(row)),
    });
  }

  const body: Worker_DatabaseAppApiV2_HandleTokens_Body = await readJsonBody(request);

  if (body === undefined || hasOnlyKeys(body, tokenFields) === false) {
    return invalidRequest(request, 'The request body must be a JSON object with name and role only.');
  }

  const name: Worker_DatabaseAppApiV2_HandleTokens_Name = body['name'];
  const role: Worker_DatabaseAppApiV2_HandleTokens_Role = tokenRoles.find((tokenRole) => tokenRole === body['role']);

  if (typeof name !== 'string' || appAccessUsernamePattern.test(name) === false) {
    return invalidRequest(request, 'Names use lowercase letters, digits, periods, underscores, and hyphens, up to 64 characters.');
  }

  if (role === undefined) {
    return invalidRequest(request, 'role must be viewer, editor, or admin.');
  }

  const key: Worker_DatabaseAppApiV2_HandleTokens_Key = createAccessKey();
  const row: Worker_DatabaseAppApiV2_HandleTokens_Row = {
    id: createRandomId(),
    name,
    role,
    created_at: context['now'],
    last_used_on: null,
  };
  const outcome: Worker_DatabaseAppApiV2_HandleTokens_Outcome = await createToken(authDb, {
    id: row['id'],
    name,
    role,
    keyHash: await hashAccessKey(context['bindings']['pepper'], key),
    keyHint: getKeyHint(key) ?? null,
    now: context['now'],
    callerId: context['token']['id'],
    pepperCheck: await hashAccessKey(context['bindings']['pepper'], pepperCheckLabel),
  });

  if (outcome['status'] !== 'applied') {
    return writeOutcomeResponse(request, outcome, 'name_taken');
  }

  const notificationPromise: Worker_DatabaseAppApiV2_HandleTokens_NotificationPromise = sendEventNotification(context['config']['notifiers'], 'token-created', {
    path: new URL(request['url'])['pathname'],
    tokenName: name,
    tokenRole: role,
  }, context['emailBinding']);

  context['ctx'].waitUntil(notificationPromise);

  return v2Json(request, 201, {
    token: formatToken(row),
    key,
  });
}

/**
 * Worker - Database App API V2 - Handle Token.
 *
 * Revokes one access token at once while no CLI command holds the lock. The last
 * active Admin is never revoked.
 *
 * @param {Worker_DatabaseAppApiV2_HandleToken_Context} context - Context.
 *
 * @returns {Worker_DatabaseAppApiV2_HandleToken_Returns}
 *
 * @since UNRELEASED
 */
async function handleToken(context: Worker_DatabaseAppApiV2_HandleToken_Context): Worker_DatabaseAppApiV2_HandleToken_Returns {
  const outcome: Worker_DatabaseAppApiV2_HandleToken_Outcome = await revokeToken(context['bindings']['authDb'], {
    id: context['id'] ?? '',
    now: context['now'],
    callerId: context['token']['id'],
    pepperCheck: await hashAccessKey(context['bindings']['pepper'], pepperCheckLabel),
  });

  if (outcome['status'] !== 'applied') {
    return writeOutcomeResponse(context['request'], outcome, 'name_taken');
  }

  return v2Json(context['request'], 204, null);
}

/**
 * Worker - Database App API V2 - Handle Settings.
 *
 * Reads or changes the fallback URL and root page. A change applies to redirects in
 * this isolate at once and everywhere else within a minute.
 *
 * @param {Worker_DatabaseAppApiV2_HandleSettings_Context} context - Context.
 *
 * @returns {Worker_DatabaseAppApiV2_HandleSettings_Returns}
 *
 * @since UNRELEASED
 */
async function handleSettings(context: Worker_DatabaseAppApiV2_HandleSettings_Context): Worker_DatabaseAppApiV2_HandleSettings_Returns {
  const request: Worker_DatabaseAppApiV2_HandleSettings_Request = context['request'];
  const contentDb: Worker_DatabaseAppApiV2_HandleSettings_ContentDb = context['bindings']['contentDb'];
  let body: Worker_DatabaseAppApiV2_HandleSettings_Body = undefined;

  if (request['method'] === 'PATCH') {
    body = await readJsonBody(request);

    if (body === undefined) {
      return invalidRequest(request, 'The request body must be a JSON object.');
    }

    if (hasOnlyKeys(body, settingFields) === false) {
      return v2Error(request, 400, 'unknown_setting', 'Only fallback_url and root_page can be changed here.');
    }

    if (Object.keys(body)['length'] === 0) {
      return invalidRequest(request, 'Send at least one setting.');
    }
  }

  const fallbackUrl: Worker_DatabaseAppApiV2_HandleSettings_FallbackUrl = (body === undefined) ? undefined : body['fallback_url'];
  const rootPage: Worker_DatabaseAppApiV2_HandleSettings_RootPage = (body === undefined) ? undefined : body['root_page'];

  if (rootPage !== undefined && typeof rootPage !== 'boolean') {
    return invalidRequest(request, 'root_page must be true or false.');
  }

  if (fallbackUrl !== undefined && fallbackUrl !== null) {
    const fallbackResult: Worker_DatabaseAppApiV2_HandleSettings_FallbackResult = linksSchema.safeParse({
      fallback_url: fallbackUrl,
      items: [],
    });

    if (typeof fallbackUrl !== 'string' || fallbackResult['success'] === false) {
      return invalidRequest(request, 'fallback_url must be a URL, or null to remove it.');
    }
  }

  const settingsState: Worker_DatabaseAppApiV2_HandleSettings_SettingsState = await readSettingsState(contentDb);
  const problem: Worker_DatabaseAppApiV2_HandleSettings_Problem = contentProblemResponse(context, settingsState['meta']);

  if (problem !== undefined) {
    return problem;
  }

  const settings: Worker_DatabaseAppApiV2_HandleSettings_Settings = parseSettingRows(settingsState['settings']);

  if (body === undefined) {
    return v2Json(request, 200, {
      settings: {
        fallback_url: settings['fallback_url'] ?? null,
        root_page: settings['root_page'],
      },
    });
  }

  const outcome: Worker_DatabaseAppApiV2_HandleSettings_Outcome = await writeSettings(contentDb, {
    fallbackUrl: (typeof fallbackUrl === 'string' || fallbackUrl === null) ? fallbackUrl : undefined,
    rootPage,
  }, context['restorePending']);

  if (outcome['status'] !== 'applied') {
    return writeOutcomeResponse(request, outcome, 'name_taken');
  }

  forgetSnapshot(context);

  return v2Json(request, 200, {
    settings: {
      fallback_url: (typeof fallbackUrl === 'string' || fallbackUrl === null) ? fallbackUrl : settings['fallback_url'] ?? null,
      root_page: rootPage ?? settings['root_page'],
    },
  });
}

/**
 * Worker - Database App API V2 - Dispatch Route.
 *
 * Sends a signed-in, role-checked request to its route. The session never comes here;
 * it is answered before the content database is needed.
 *
 * @param {Worker_DatabaseAppApiV2_DispatchRoute_Resource} resource - Resource.
 * @param {Worker_DatabaseAppApiV2_DispatchRoute_Context}  context  - Context.
 *
 * @returns {Worker_DatabaseAppApiV2_DispatchRoute_Returns}
 *
 * @since UNRELEASED
 */
async function dispatchRoute(resource: Worker_DatabaseAppApiV2_DispatchRoute_Resource, context: Worker_DatabaseAppApiV2_DispatchRoute_Context): Worker_DatabaseAppApiV2_DispatchRoute_Returns {
  switch (resource) {
    case 'links': {
      return handleLinks(context);
    }

    case 'link': {
      return handleLink(context);
    }

    case 'linkClicks': {
      return handleLinkClicks(context);
    }

    case 'trackers': {
      return handleTrackers(context);
    }

    case 'tracker': {
      return handleTracker(context);
    }

    case 'tokens': {
      return handleTokens(context);
    }

    case 'token': {
      return handleToken(context);
    }

    case 'settings': {
      return handleSettings(context);
    }

    default: {
      return v2Error(context['request'], 404, 'not_found', 'Not found');
    }
  }
}

/**
 * Worker - Database App API V2 - Handle Database App API V2.
 *
 * Serves the v2 app API from D1: the method, sign-in from the auth database, the role,
 * then the restore pause, all before any content read. D1 errors answer 503 or 500.
 *
 * @param {Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Request}         request         - Request.
 * @param {Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Config}          config          - Config.
 * @param {Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Bindings}        bindings        - Bindings.
 * @param {Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_State}           state           - State.
 * @param {Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Route}           route           - Route.
 * @param {Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Ctx}             ctx             - Ctx.
 * @param {Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_EmailBinding}    emailBinding    - Email binding.
 * @param {Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_SignInRateLimit} signInRateLimit - Sign in rate limit.
 *
 * @returns {Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Returns}
 *
 * @since UNRELEASED
 */
async function handleDatabaseAppApiV2(request: Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Request, config: Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Config, bindings: Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Bindings, state: Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_State, route: Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Route, ctx: Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Ctx, emailBinding?: Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_EmailBinding, signInRateLimit?: Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_SignInRateLimit): Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Returns {
  const now: Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Now = Date.now();
  const methods: Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Methods = allowedMethods(route['resource']);

  if (methods.includes(request['method']) === false) {
    return v2MethodNotAllowed(request, methods);
  }

  const signInState: Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_SignInState = await readSignInState(request, config, bindings, ctx, emailBinding, 2, now);

  if (signInState['response'] !== undefined || signInState['authState'] === undefined) {
    return signInState['response'] ?? v2Error(request, 500, 'internal_error', 'Internal server error');
  }

  const verified: Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Verified = await verifyDatabaseCredentials(request, config, bindings, signInState['authState'], ctx, emailBinding, signInRateLimit, now);

  if (verified['response'] !== undefined || verified['token'] === undefined) {
    return verified['response'] ?? v2Error(request, 500, 'internal_error', 'Internal server error');
  }

  // The role is checked before any content read or write.
  if (allowedRoles(route['resource'], request['method']).includes(verified['token']['role']) === false) {
    return v2Error(request, 403, 'forbidden_role', 'This access token\'s role cannot do this.');
  }

  noteTokenUse(bindings['authDb'], verified['token'], ctx, now);

  // The session is the auth-only probe: it never reads, or waits on, the content database.
  if (route['resource'] === 'session') {
    return handleSession(request, config, state, verified['token'], now);
  }

  const contentDb: Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_ContentDb = bindings['contentDb'];

  if (contentDb === undefined) {
    return v2Error(request, 500, 'configuration_error', 'This Worker\'s Database mode setup is incomplete.');
  }

  const restorePending: Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_RestorePending = signInState['authState']['meta'].some((row) => row['key'] === 'restore_pending');

  // A restore can leave an older content schema behind, so content writes stop here, before any content read.
  if (
    restorePending === true
    && contentWriteResources.includes(route['resource']) === true
    && request['method'] !== 'GET'
    && request['method'] !== 'HEAD'
  ) {
    return writeOutcomeResponse(request, {
      status: 'paused',
      reason: 'restore',
    }, 'name_taken');
  }

  const context: Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Context = {
    request,
    config,
    bindings: {
      contentDb,
      authDb: bindings['authDb'],
      pepper: bindings['pepper'],
    },
    state,
    ctx,
    emailBinding,
    token: verified['token'],
    restorePending,
    id: route['id'],
    now,
  };

  try {
    return await dispatchRoute(route['resource'], context);
  } catch (error) {
    const message: Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Message = String(error);

    console.info(JSON.stringify({
      event: 'database-app-api-v2-failed',
      resource: route['resource'],
      error: message,
    }));

    notifyDatabaseError(request, config, (route['resource'] === 'tokens' || route['resource'] === 'token') ? 'auth' : 'content', message, ctx, emailBinding);

    if (isDailyLimitMessage(message) === true) {
      return v2Error(request, 503, 'daily_limit', 'Cloudflare\'s daily database limit was reached.', {
        resets_at: nextUtcMidnightIso(now),
      });
    }

    return v2Error(request, 500, 'internal_error', 'Internal server error');
  }
}

export {
  handleDatabaseAppApiV2,
};
