import { getPublicHost } from '../lib/public-host.js';
import { constantTimeEqual, hashAccessKey, parseBasicCredentials } from './access-keys.js';
import {
  buildDeployment,
  recordFailedSignIn,
  v2Unauthorized,
} from './api-v2.js';
import { sendEventNotification } from './notify.js';

import type {
  Worker_AppApi_FindAppAccessUser_AccessKey,
  Worker_AppApi_FindAppAccessUser_AccessKeyMatches,
  Worker_AppApi_FindAppAccessUser_Authorization,
  Worker_AppApi_FindAppAccessUser_DecodedCredentials,
  Worker_AppApi_FindAppAccessUser_EncodedCredentials,
  Worker_AppApi_FindAppAccessUser_MatchedIndex,
  Worker_AppApi_FindAppAccessUser_Request,
  Worker_AppApi_FindAppAccessUser_Returns,
  Worker_AppApi_FindAppAccessUser_SeparatorIndex,
  Worker_AppApi_FindAppAccessUser_UserMatches,
  Worker_AppApi_FindAppAccessUser_Username,
  Worker_AppApi_FindAppAccessUser_UsernameMatches,
  Worker_AppApi_FindAppAccessUser_Users,
  Worker_AppApi_HandleAppLinksRequest_AppAccess,
  Worker_AppApi_HandleAppLinksRequest_BaseUrl,
  Worker_AppApi_HandleAppLinksRequest_Config,
  Worker_AppApi_HandleAppLinksRequest_Ctx,
  Worker_AppApi_HandleAppLinksRequest_EmailBinding,
  Worker_AppApi_HandleAppLinksRequest_MatchedUser,
  Worker_AppApi_HandleAppLinksRequest_Request,
  Worker_AppApi_HandleAppLinksRequest_ResponseBody,
  Worker_AppApi_HandleAppLinksRequest_ResponseJson,
  Worker_AppApi_HandleAppLinksRequest_Returns,
  Worker_AppApi_HandleAppLinksRequest_SignInRateLimit,
  Worker_AppApi_HandleAppLinksRequest_TokenPepper,
  Worker_AppApi_MatchesReplacedKey_Credentials,
  Worker_AppApi_MatchesReplacedKey_Method,
  Worker_AppApi_MatchesReplacedKey_Now,
  Worker_AppApi_MatchesReplacedKey_Request,
  Worker_AppApi_MatchesReplacedKey_Returns,
  Worker_AppApi_MatchesReplacedKey_SeparatorIndex,
  Worker_AppApi_MatchesReplacedKey_StoredHash,
  Worker_AppApi_MatchesReplacedKey_SubmittedHash,
  Worker_AppApi_MatchesReplacedKey_TokenPepper,
  Worker_AppApi_MatchesReplacedKey_User,
  Worker_AppApi_MatchesReplacedKey_Users,
  Worker_AppApi_ReplacedKeyMilliseconds,
  Worker_AppApi_Sha256Hex_Digest,
  Worker_AppApi_Sha256Hex_Returns,
  Worker_AppApi_Sha256Hex_Value,
  Worker_AppApi_UnauthorizedResponse_Config,
  Worker_AppApi_UnauthorizedResponse_Ctx,
  Worker_AppApi_UnauthorizedResponse_EmailBinding,
  Worker_AppApi_UnauthorizedResponse_KeyChanged,
  Worker_AppApi_UnauthorizedResponse_NotificationPromise,
  Worker_AppApi_UnauthorizedResponse_Request,
  Worker_AppApi_UnauthorizedResponse_RequestUrl,
  Worker_AppApi_UnauthorizedResponse_Returns,
  Worker_AppApi_UnauthorizedResponse_SignInRateLimit,
  Worker_AppApi_UnauthorizedResponse_TokenPepper,
} from '../types/worker/app-api.d.ts';

/**
 * Worker - App API - Replaced Key Milliseconds.
 *
 * How long a key a side effect replaced still answers key_changed, the same 90 days
 * the CLI keeps its hash in config.json.
 *
 * @since UNRELEASED
 */
const replacedKeyMilliseconds: Worker_AppApi_ReplacedKeyMilliseconds = 90 * 24 * 60 * 60 * 1000;

/**
 * Worker - App API - Unauthorized Response.
 *
 * Returns a generic Basic authentication challenge without revealing whether
 * the submitted username or access key was incorrect, and counts the attempt.
 *
 * @param {Worker_AppApi_UnauthorizedResponse_Request}         request         - Request.
 * @param {Worker_AppApi_UnauthorizedResponse_Config}          config          - Config.
 * @param {Worker_AppApi_UnauthorizedResponse_Ctx}             ctx             - Ctx.
 * @param {Worker_AppApi_UnauthorizedResponse_EmailBinding}    emailBinding    - Email binding.
 * @param {Worker_AppApi_UnauthorizedResponse_SignInRateLimit} signInRateLimit - Sign in rate limit.
 * @param {Worker_AppApi_UnauthorizedResponse_TokenPepper}     tokenPepper     - Token pepper.
 *
 * @returns {Worker_AppApi_UnauthorizedResponse_Returns}
 *
 * @since 2.1.0
 */
async function unauthorizedResponse(request: Worker_AppApi_UnauthorizedResponse_Request, config: Worker_AppApi_UnauthorizedResponse_Config, ctx?: Worker_AppApi_UnauthorizedResponse_Ctx, emailBinding?: Worker_AppApi_UnauthorizedResponse_EmailBinding, signInRateLimit?: Worker_AppApi_UnauthorizedResponse_SignInRateLimit, tokenPepper?: Worker_AppApi_UnauthorizedResponse_TokenPepper): Worker_AppApi_UnauthorizedResponse_Returns {
  const requestUrl: Worker_AppApi_UnauthorizedResponse_RequestUrl = new URL(request['url']);
  const notificationPromise: Worker_AppApi_UnauthorizedResponse_NotificationPromise = sendEventNotification(config['notifiers'] ?? [], 'app-sign-in-rejected', {
    path: requestUrl['pathname'],
  }, emailBinding);

  if (ctx !== undefined) {
    ctx.waitUntil(notificationPromise);
  }

  await recordFailedSignIn(signInRateLimit, request, Date.now());

  const keyChanged: Worker_AppApi_UnauthorizedResponse_KeyChanged = await matchesReplacedKey(request, (config['app_access'] === undefined) ? [] : config['app_access']['users'], tokenPepper, Date.now());

  return v2Unauthorized(request, (keyChanged === true) ? 'key_changed' : 'invalid_credentials');
}

/**
 * Worker - App API - Matches Replaced Key.
 *
 * Checks the submitted key against the hash of the key a side effect replaced in the
 * last 90 days: SHA-256 for a replaced short key, HMAC with the token pepper for a key
 * that came from Database mode. A match only explains the 401; it never signs in.
 *
 * @param {Worker_AppApi_MatchesReplacedKey_Request}     request     - Request.
 * @param {Worker_AppApi_MatchesReplacedKey_Users}       users       - Users.
 * @param {Worker_AppApi_MatchesReplacedKey_TokenPepper} tokenPepper - Token pepper.
 * @param {Worker_AppApi_MatchesReplacedKey_Now}         now         - Now.
 *
 * @returns {Worker_AppApi_MatchesReplacedKey_Returns}
 *
 * @since UNRELEASED
 */
async function matchesReplacedKey(request: Worker_AppApi_MatchesReplacedKey_Request, users: Worker_AppApi_MatchesReplacedKey_Users, tokenPepper: Worker_AppApi_MatchesReplacedKey_TokenPepper, now: Worker_AppApi_MatchesReplacedKey_Now): Worker_AppApi_MatchesReplacedKey_Returns {
  const credentials: Worker_AppApi_MatchesReplacedKey_Credentials = parseBasicCredentials(request);

  if (credentials === undefined) {
    return false;
  }

  const user: Worker_AppApi_MatchesReplacedKey_User = users.find((candidate) => candidate['username'] === credentials['username']);

  if (
    user === undefined
    || user['replaced_key_hash'] === undefined
    || user['replaced_at'] === undefined
  ) {
    return false;
  }

  // Replacement records answer key_changed for 90 days after the replacement.
  if (Date.parse(user['replaced_at']) < now - replacedKeyMilliseconds) {
    return false;
  }

  const separatorIndex: Worker_AppApi_MatchesReplacedKey_SeparatorIndex = user['replaced_key_hash'].indexOf(':');
  const method: Worker_AppApi_MatchesReplacedKey_Method = user['replaced_key_hash'].slice(0, separatorIndex);
  const storedHash: Worker_AppApi_MatchesReplacedKey_StoredHash = user['replaced_key_hash'].slice(separatorIndex + 1);

  if (method === 'hmac' && tokenPepper === undefined) {
    return false;
  }

  const submittedHash: Worker_AppApi_MatchesReplacedKey_SubmittedHash = (method === 'hmac') ? await hashAccessKey(tokenPepper ?? '', credentials['accessKey']) : await sha256Hex(credentials['accessKey']);

  return constantTimeEqual(submittedHash, storedHash);
}

/**
 * Worker - App API - Sha256 Hex.
 *
 * SHA-256 of a value as lowercase hex, the form a replaced short key's hash takes in
 * config.json.
 *
 * @param {Worker_AppApi_Sha256Hex_Value} value - Value.
 *
 * @returns {Worker_AppApi_Sha256Hex_Returns}
 *
 * @since UNRELEASED
 */
async function sha256Hex(value: Worker_AppApi_Sha256Hex_Value): Worker_AppApi_Sha256Hex_Returns {
  const digest: Worker_AppApi_Sha256Hex_Digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));

  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Worker - App API - Find App Access User.
 *
 * Reads the Basic credentials and returns the configured user they match. Every
 * user is compared in full, so timing does not reveal which user or key matched.
 *
 * @param {Worker_AppApi_FindAppAccessUser_Request} request - Request.
 * @param {Worker_AppApi_FindAppAccessUser_Users}   users   - Users.
 *
 * @returns {Worker_AppApi_FindAppAccessUser_Returns}
 *
 * @since UNRELEASED
 */
async function findAppAccessUser(request: Worker_AppApi_FindAppAccessUser_Request, users: Worker_AppApi_FindAppAccessUser_Users): Worker_AppApi_FindAppAccessUser_Returns {
  const authorization: Worker_AppApi_FindAppAccessUser_Authorization = request['headers'].get('Authorization');

  if (authorization === null || authorization.toLowerCase().startsWith('basic ') === false) {
    return undefined;
  }

  const encodedCredentials: Worker_AppApi_FindAppAccessUser_EncodedCredentials = authorization.slice(6);
  let decodedCredentials: Worker_AppApi_FindAppAccessUser_DecodedCredentials = undefined;

  try {
    decodedCredentials = atob(encodedCredentials);
  } catch {
    return undefined;
  }

  const separatorIndex: Worker_AppApi_FindAppAccessUser_SeparatorIndex = decodedCredentials.indexOf(':');

  if (separatorIndex < 1) {
    return undefined;
  }

  const username: Worker_AppApi_FindAppAccessUser_Username = decodedCredentials.slice(0, separatorIndex).trim().toLowerCase();
  const accessKey: Worker_AppApi_FindAppAccessUser_AccessKey = decodedCredentials.slice(separatorIndex + 1);
  const userMatches: Worker_AppApi_FindAppAccessUser_UserMatches = await Promise.all(users.map(async (user) => {
    const usernameMatches: Worker_AppApi_FindAppAccessUser_UsernameMatches = await constantTimeEqual(user['username'], username);
    const accessKeyMatches: Worker_AppApi_FindAppAccessUser_AccessKeyMatches = await constantTimeEqual(user['access_key'], accessKey);

    return usernameMatches === true && accessKeyMatches === true;
  }));
  const matchedIndex: Worker_AppApi_FindAppAccessUser_MatchedIndex = userMatches.indexOf(true);

  return users[matchedIndex];
}

/**
 * Worker - App API - Handle App Links Request.
 *
 * Authenticates a configured app-access user and returns the deployment's links.
 * Trackers and login credentials are left out; apps 2.2.3 never read trackers.
 *
 * @param {Worker_AppApi_HandleAppLinksRequest_Request}         request         - Request.
 * @param {Worker_AppApi_HandleAppLinksRequest_Config}          config          - Config.
 * @param {Worker_AppApi_HandleAppLinksRequest_Ctx}             ctx             - Ctx.
 * @param {Worker_AppApi_HandleAppLinksRequest_EmailBinding}    emailBinding    - Email binding.
 * @param {Worker_AppApi_HandleAppLinksRequest_SignInRateLimit} signInRateLimit - Sign in rate limit.
 * @param {Worker_AppApi_HandleAppLinksRequest_TokenPepper}     tokenPepper     - Token pepper.
 *
 * @returns {Worker_AppApi_HandleAppLinksRequest_Returns}
 *
 * @since 2.1.0
 */
async function handleAppLinksRequest(request: Worker_AppApi_HandleAppLinksRequest_Request, config: Worker_AppApi_HandleAppLinksRequest_Config, ctx?: Worker_AppApi_HandleAppLinksRequest_Ctx, emailBinding?: Worker_AppApi_HandleAppLinksRequest_EmailBinding, signInRateLimit?: Worker_AppApi_HandleAppLinksRequest_SignInRateLimit, tokenPepper?: Worker_AppApi_HandleAppLinksRequest_TokenPepper): Worker_AppApi_HandleAppLinksRequest_Returns {
  const appAccess: Worker_AppApi_HandleAppLinksRequest_AppAccess = config['app_access'];

  if (appAccess === undefined || appAccess['users']['length'] === 0) {
    return new Response(JSON.stringify({
      status: 'error',
      message: 'Not found',
    }, null, 2), {
      status: 404,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'private, no-store',
      },
    });
  }

  if (request['method'] !== 'GET' && request['method'] !== 'HEAD') {
    return new Response(JSON.stringify({
      status: 'error',
      message: 'Method not allowed',
    }, null, 2), {
      status: 405,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'private, no-store',
        'Allow': 'GET, HEAD',
      },
    });
  }

  const matchedUser: Worker_AppApi_HandleAppLinksRequest_MatchedUser = await findAppAccessUser(request, appAccess['users']);

  if (matchedUser === undefined) {
    return unauthorizedResponse(request, config, ctx, emailBinding, signInRateLimit, tokenPepper);
  }

  const baseUrl: Worker_AppApi_HandleAppLinksRequest_BaseUrl = `https://${getPublicHost(config['settings'], request['url'])}`;
  const responseBody: Worker_AppApi_HandleAppLinksRequest_ResponseBody = {
    api_version: 1,
    deployment: buildDeployment(config['settings']['worker_name'], getPublicHost(config['settings'], request['url']), config['links']['fallback_url'], 'config'),
    links: config['links']['items'].map((item) => ({
      ...item,
      branded_url: `${baseUrl}${item['shortcode']}`,
    })),
  };
  const responseJson: Worker_AppApi_HandleAppLinksRequest_ResponseJson = JSON.stringify(responseBody, null, 2);

  return new Response((request['method'] === 'HEAD') ? null : responseJson, {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'private, no-store',
    },
  });
}

export {
  findAppAccessUser,
  handleAppLinksRequest,
  matchesReplacedKey,
};
