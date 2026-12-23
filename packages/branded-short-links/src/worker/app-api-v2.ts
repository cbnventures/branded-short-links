import { getPublicHost } from '../lib/public-host.js';
import {
  allowedMethods,
  buildDeployment,
  recordFailedSignIn,
  v2Error,
  v2Json,
  v2MethodNotAllowed,
  v2Unauthorized,
} from './api-v2.js';
import { findAppAccessUser, matchesReplacedKey } from './app-api.js';
import { sendEventNotification } from './notify.js';

import type {
  Worker_AppApiV2_HandleConfigAppApiV2_AppAccess,
  Worker_AppApiV2_HandleConfigAppApiV2_Config,
  Worker_AppApiV2_HandleConfigAppApiV2_Ctx,
  Worker_AppApiV2_HandleConfigAppApiV2_EmailBinding,
  Worker_AppApiV2_HandleConfigAppApiV2_KeyChanged,
  Worker_AppApiV2_HandleConfigAppApiV2_MatchedUser,
  Worker_AppApiV2_HandleConfigAppApiV2_Methods,
  Worker_AppApiV2_HandleConfigAppApiV2_NotificationPromise,
  Worker_AppApiV2_HandleConfigAppApiV2_Now,
  Worker_AppApiV2_HandleConfigAppApiV2_Request,
  Worker_AppApiV2_HandleConfigAppApiV2_RequestUrl,
  Worker_AppApiV2_HandleConfigAppApiV2_Returns,
  Worker_AppApiV2_HandleConfigAppApiV2_Route,
  Worker_AppApiV2_HandleConfigAppApiV2_SignInRateLimit,
  Worker_AppApiV2_HandleConfigAppApiV2_TokenPepper,
} from '../types/worker/app-api-v2.d.ts';

/**
 * Worker - App API V2 - Handle Config App API V2.
 *
 * Serves the v2 app API for a Config-mode Worker. Users from app_access sign in as
 * Viewers; session answers, and every other route answers 409 config_mode.
 *
 * @param {Worker_AppApiV2_HandleConfigAppApiV2_Request}         request         - Request.
 * @param {Worker_AppApiV2_HandleConfigAppApiV2_Config}          config          - Config.
 * @param {Worker_AppApiV2_HandleConfigAppApiV2_Route}           route           - Route.
 * @param {Worker_AppApiV2_HandleConfigAppApiV2_Ctx}             ctx             - Ctx.
 * @param {Worker_AppApiV2_HandleConfigAppApiV2_EmailBinding}    emailBinding    - Email binding.
 * @param {Worker_AppApiV2_HandleConfigAppApiV2_SignInRateLimit} signInRateLimit - Sign in rate limit.
 * @param {Worker_AppApiV2_HandleConfigAppApiV2_TokenPepper}     tokenPepper     - Token pepper.
 *
 * @returns {Worker_AppApiV2_HandleConfigAppApiV2_Returns}
 *
 * @since UNRELEASED
 */
async function handleConfigAppApiV2(request: Worker_AppApiV2_HandleConfigAppApiV2_Request, config: Worker_AppApiV2_HandleConfigAppApiV2_Config, route: Worker_AppApiV2_HandleConfigAppApiV2_Route, ctx: Worker_AppApiV2_HandleConfigAppApiV2_Ctx, emailBinding?: Worker_AppApiV2_HandleConfigAppApiV2_EmailBinding, signInRateLimit?: Worker_AppApiV2_HandleConfigAppApiV2_SignInRateLimit, tokenPepper?: Worker_AppApiV2_HandleConfigAppApiV2_TokenPepper): Worker_AppApiV2_HandleConfigAppApiV2_Returns {
  const now: Worker_AppApiV2_HandleConfigAppApiV2_Now = Date.now();
  const methods: Worker_AppApiV2_HandleConfigAppApiV2_Methods = allowedMethods(route['resource']);
  const appAccess: Worker_AppApiV2_HandleConfigAppApiV2_AppAccess = config['app_access'];

  if (methods.includes(request['method']) === false) {
    return v2MethodNotAllowed(request, methods);
  }

  // Without app_access the app API does not exist here, as in v1.
  if (appAccess === undefined || appAccess['users']['length'] === 0) {
    return v2Error(request, 404, 'not_found', 'Not found');
  }

  const matchedUser: Worker_AppApiV2_HandleConfigAppApiV2_MatchedUser = await findAppAccessUser(request, appAccess['users']);

  if (matchedUser === undefined) {
    const requestUrl: Worker_AppApiV2_HandleConfigAppApiV2_RequestUrl = new URL(request['url']);
    const notificationPromise: Worker_AppApiV2_HandleConfigAppApiV2_NotificationPromise = sendEventNotification(config['notifiers'] ?? [], 'app-sign-in-rejected', {
      path: requestUrl['pathname'],
    }, emailBinding);

    ctx.waitUntil(notificationPromise);

    await recordFailedSignIn(signInRateLimit, request, now);

    const keyChanged: Worker_AppApiV2_HandleConfigAppApiV2_KeyChanged = await matchesReplacedKey(request, appAccess['users'], tokenPepper, now);

    return v2Unauthorized(request, (keyChanged === true) ? 'key_changed' : 'invalid_credentials');
  }

  if (route['resource'] !== 'session') {
    return v2Error(request, 409, 'config_mode', 'This Worker uses Config mode. Links can be changed from the app after switching it to Database mode.');
  }

  return v2Json(request, 200, {
    api_version: 2,
    mode: 'config',
    role: 'viewer',
    token_name: matchedUser['username'],
    deployment: buildDeployment(config['settings']['worker_name'], getPublicHost(config['settings'], request['url']), config['links']['fallback_url'], 'config'),
  });
}

export {
  handleConfigAppApiV2,
};
