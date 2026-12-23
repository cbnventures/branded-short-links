import type {
  Lib_Schema_Config,
  Lib_Schema_LinkItemConfig,
} from '../lib/schema.d.ts';
import type { Shared_D1SignInRateLimit } from '../shared.d.ts';
import type { Worker_ApiV2_MatchV2Route_Returns_Value } from './api-v2.d.ts';

/**
 * Worker - Handlers.
 *
 * @since UNRELEASED
 */
export type Worker_Handlers_ReservedAppPathRegex = RegExp;

/**
 * Worker - Handlers - Handle Request.
 *
 * @since 2.0.0
 */
export type Worker_Handlers_HandleRequest_Request = Request;

export type Worker_Handlers_HandleRequest_Config = Lib_Schema_Config;

export type Worker_Handlers_HandleRequest_Ctx = ExecutionContext;

export type Worker_Handlers_HandleRequest_EmailBinding = SendEmail | undefined;

export type Worker_Handlers_HandleRequest_SignInRateLimit = Shared_D1SignInRateLimit | undefined;

export type Worker_Handlers_HandleRequest_TokenPepper = string | undefined;

export type Worker_Handlers_HandleRequest_Returns = Promise<Response>;

export type Worker_Handlers_HandleRequest_RequestUrl = URL;

export type Worker_Handlers_HandleRequest_Pathname = string;

export type Worker_Handlers_HandleRequest_V2Route = Worker_ApiV2_MatchV2Route_Returns_Value | undefined;

export type Worker_Handlers_HandleRequest_Shortcode = Lib_Schema_LinkItemConfig | undefined;

export type Worker_Handlers_HandleRequest_RootPage = boolean;

export type Worker_Handlers_HandleRequest_NotFoundBody = string;

export type Worker_Handlers_HandleRequest_RootNotificationPromise = Promise<void>;

export type Worker_Handlers_HandleRequest_PathNotificationPromise = Promise<void>;

export type Worker_Handlers_HandleRequest_FallbackUrl = URL;

export type Worker_Handlers_HandleRequest_RootStatus = 200 | 301;

export type Worker_Handlers_HandleRequest_RootResponse = Response;

export type Worker_Handlers_HandleRequest_RootLogPayload = string;

export type Worker_Handlers_HandleRequest_FallbackResponse = Response;

export type Worker_Handlers_HandleRequest_FallbackLogPayload = string;

export type Worker_Handlers_HandleRequest_FireTrackersPromise = Promise<void>;

export type Worker_Handlers_HandleRequest_RedirectResponse = Response;

export type Worker_Handlers_HandleRequest_RedirectLogPayload = string;

/**
 * Worker - Handlers - Reserved Path Not Found Response.
 *
 * @since UNRELEASED
 */
export type Worker_Handlers_ReservedPathNotFoundResponse_Request = Request;

export type Worker_Handlers_ReservedPathNotFoundResponse_Returns = Response;
