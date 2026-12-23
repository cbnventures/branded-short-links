import { APP_LINKS_API_PATH } from '../lib/item.js';
import { reservedAppPathPattern, trailingSlashPattern } from '../lib/regex.js';
import { matchV2Route } from './api-v2.js';
import { handleConfigAppApiV2 } from './app-api-v2.js';
import { handleAppLinksRequest } from './app-api.js';
import { landingPage, notFoundPage, redirectPage } from './landing/page.js';
import { sendEventNotification } from './notify.js';
import { fireTrackers } from './trackers.js';

import type {
  Worker_Handlers_HandleRequest_Config,
  Worker_Handlers_HandleRequest_Ctx,
  Worker_Handlers_HandleRequest_EmailBinding,
  Worker_Handlers_HandleRequest_FallbackLogPayload,
  Worker_Handlers_HandleRequest_FallbackResponse,
  Worker_Handlers_HandleRequest_FallbackUrl,
  Worker_Handlers_HandleRequest_FireTrackersPromise,
  Worker_Handlers_HandleRequest_NotFoundBody,
  Worker_Handlers_HandleRequest_Pathname,
  Worker_Handlers_HandleRequest_PathNotificationPromise,
  Worker_Handlers_HandleRequest_RedirectLogPayload,
  Worker_Handlers_HandleRequest_RedirectResponse,
  Worker_Handlers_HandleRequest_Request,
  Worker_Handlers_HandleRequest_RequestUrl,
  Worker_Handlers_HandleRequest_Returns,
  Worker_Handlers_HandleRequest_RootLogPayload,
  Worker_Handlers_HandleRequest_RootNotificationPromise,
  Worker_Handlers_HandleRequest_RootPage,
  Worker_Handlers_HandleRequest_RootResponse,
  Worker_Handlers_HandleRequest_RootStatus,
  Worker_Handlers_HandleRequest_Shortcode,
  Worker_Handlers_HandleRequest_SignInRateLimit,
  Worker_Handlers_HandleRequest_TokenPepper,
  Worker_Handlers_HandleRequest_V2Route,
  Worker_Handlers_ReservedAppPathRegex,
  Worker_Handlers_ReservedPathNotFoundResponse_Request,
  Worker_Handlers_ReservedPathNotFoundResponse_Returns,
} from '../types/worker/handlers.d.ts';

/**
 * Worker - Handlers - Reserved App Path Regex.
 *
 * Case-insensitive match for /__bsl and every path below it, which belong to the
 * app API in both modes and never reach a shortcode lookup.
 *
 * @since UNRELEASED
 */
const reservedAppPathRegex: Worker_Handlers_ReservedAppPathRegex = new RegExp(reservedAppPathPattern, 'i');

/**
 * Worker - Handlers - Reserved Path Not Found Response.
 *
 * Answers an unknown path under /__bsl/ with a JSON 404. It never sends an
 * unknown-short-link notification, because no shortcode can live there.
 *
 * @param {Worker_Handlers_ReservedPathNotFoundResponse_Request} request - Request.
 *
 * @returns {Worker_Handlers_ReservedPathNotFoundResponse_Returns}
 *
 * @since UNRELEASED
 */
function reservedPathNotFoundResponse(request: Worker_Handlers_ReservedPathNotFoundResponse_Request): Worker_Handlers_ReservedPathNotFoundResponse_Returns {
  return new Response((request['method'] === 'HEAD') ? null : JSON.stringify({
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

/**
 * Worker - Handlers - Handle Request.
 *
 * Routes an incoming request to the correct response based on
 * the configured shortcodes, fallback URL, and HTTP method.
 *
 * @returns {Worker_Handlers_HandleRequest_Returns}
 *
 * @since 2.0.0
 */
async function handleRequest(
  request: Worker_Handlers_HandleRequest_Request,
  config: Worker_Handlers_HandleRequest_Config,
  ctx: Worker_Handlers_HandleRequest_Ctx,
  emailBinding?: Worker_Handlers_HandleRequest_EmailBinding,
  signInRateLimit?: Worker_Handlers_HandleRequest_SignInRateLimit,
  tokenPepper?: Worker_Handlers_HandleRequest_TokenPepper,
): Worker_Handlers_HandleRequest_Returns {
  const requestUrl: Worker_Handlers_HandleRequest_RequestUrl = new URL(request['url']);

  // Match shortcode (strip trailing slash).
  const pathname: Worker_Handlers_HandleRequest_Pathname = requestUrl['pathname'].replace(trailingSlashPattern, '') || '/';

  if (pathname === APP_LINKS_API_PATH) {
    return handleAppLinksRequest(request, config, ctx, emailBinding, signInRateLimit, tokenPepper);
  }

  const v2Route: Worker_Handlers_HandleRequest_V2Route = matchV2Route(pathname);

  if (v2Route !== undefined) {
    return handleConfigAppApiV2(request, config, v2Route, ctx, emailBinding, signInRateLimit, tokenPepper);
  }

  if (reservedAppPathRegex.test(pathname) === true) {
    return reservedPathNotFoundResponse(request);
  }

  const shortcode: Worker_Handlers_HandleRequest_Shortcode = config['links']['items'].find((item) => pathname === item['shortcode']);

  // GET/HEAD → landing page, not found, fallback, or redirect.
  if (request['method'] === 'GET' || request['method'] === 'HEAD') {
    if (shortcode === undefined) {
      const rootPage: Worker_Handlers_HandleRequest_RootPage = config['links']['root_page'] ?? true;

      // No fallback URL configured.
      if (config['links']['fallback_url'] === undefined) {
        if (pathname === '/' || pathname === '') {
          if (rootPage === true) {
            return landingPage(config);
          }

          const notFoundBody: Worker_Handlers_HandleRequest_NotFoundBody = JSON.stringify({
            status: 'error',
            message: 'Not found',
          }, null, 2);
          const rootNotificationPromise: Worker_Handlers_HandleRequest_RootNotificationPromise = sendEventNotification(config['notifiers'] ?? [], 'unknown-short-link', {
            path: pathname,
            shortcode: pathname,
          }, emailBinding);

          ctx.waitUntil(rootNotificationPromise);

          return new Response((request['method'] === 'HEAD') ? null : notFoundBody, {
            status: 404,
            headers: { 'Content-Type': 'application/json' },
          });
        }

        const pathNotificationPromise: Worker_Handlers_HandleRequest_PathNotificationPromise = sendEventNotification(config['notifiers'] ?? [], 'unknown-short-link', {
          path: pathname,
          shortcode: pathname,
        }, emailBinding);

        ctx.waitUntil(pathNotificationPromise);

        return notFoundPage(config, requestUrl);
      }

      // Fallback URL configured → redirect.
      const fallbackUrl: Worker_Handlers_HandleRequest_FallbackUrl = new URL(config['links']['fallback_url']);

      if (pathname === '/' || pathname === '') {
        const rootStatus: Worker_Handlers_HandleRequest_RootStatus = (rootPage === true) ? 200 : 301;
        const rootResponse: Worker_Handlers_HandleRequest_RootResponse = (rootPage === true) ? redirectPage(config, fallbackUrl['origin']) : Response.redirect(fallbackUrl['origin'], 301);

        const rootLogPayload: Worker_Handlers_HandleRequest_RootLogPayload = JSON.stringify({
          shortcode: null,
          redirect_url: fallbackUrl['origin'],
          http_response: rootStatus,
          trackers: [],
        });

        console.info(rootLogPayload);

        return rootResponse;
      }

      const fallbackResponse: Worker_Handlers_HandleRequest_FallbackResponse = Response.redirect(
        `${fallbackUrl['origin']}${requestUrl['pathname']}${requestUrl['search']}`,
        301,
      );

      const fallbackLogPayload: Worker_Handlers_HandleRequest_FallbackLogPayload = JSON.stringify({
        shortcode: null,
        redirect_url: config['links']['fallback_url'],
        http_response: 301,
        trackers: [],
      });

      console.info(fallbackLogPayload);

      return fallbackResponse;
    }

    // Fire trackers in background, redirect immediately.
    const fireTrackersPromise: Worker_Handlers_HandleRequest_FireTrackersPromise = fireTrackers(config['trackers'], request, shortcode, config['notifiers'] ?? [], emailBinding);

    ctx.waitUntil(fireTrackersPromise);

    const redirectResponse: Worker_Handlers_HandleRequest_RedirectResponse = Response.redirect(shortcode['redirect_url'], shortcode['http_response']);

    const redirectLogPayload: Worker_Handlers_HandleRequest_RedirectLogPayload = JSON.stringify({
      shortcode: shortcode['shortcode'],
      redirect_url: shortcode['redirect_url'],
      http_response: shortcode['http_response'],
      trackers: config['trackers'].map((tracker) => tracker['name']),
    });

    console.info(redirectLogPayload);

    return redirectResponse;
  }

  // Non-GET/HEAD → 405.
  return new Response(JSON.stringify({
    status: 'error',
    message: 'Method not allowed',
  }, null, 2), {
    status: 405,
    headers: {
      'Content-Type': 'application/json',
      'Allow': 'GET, HEAD',
    },
  });
}

export {
  handleRequest,
  reservedAppPathRegex,
  reservedPathNotFoundResponse,
};
