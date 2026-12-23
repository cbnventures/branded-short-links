import type { Lib_Schema_AppAccessConfig, Lib_Schema_AppAccessUserConfig, Lib_Schema_Config } from '../lib/schema.d.ts';
import type { Shared_D1SignInRateLimit } from '../shared.d.ts';
import type { Worker_ApiV2_MatchV2Route_Returns_Value } from './api-v2.d.ts';

/**
 * Worker - App API V2 - Handle Config App API V2.
 *
 * @since UNRELEASED
 */
export type Worker_AppApiV2_HandleConfigAppApiV2_Request = Request;

export type Worker_AppApiV2_HandleConfigAppApiV2_Config = Lib_Schema_Config;

export type Worker_AppApiV2_HandleConfigAppApiV2_Route = Worker_ApiV2_MatchV2Route_Returns_Value;

export type Worker_AppApiV2_HandleConfigAppApiV2_Ctx = ExecutionContext;

export type Worker_AppApiV2_HandleConfigAppApiV2_EmailBinding = SendEmail | undefined;

export type Worker_AppApiV2_HandleConfigAppApiV2_SignInRateLimit = Shared_D1SignInRateLimit | undefined;

export type Worker_AppApiV2_HandleConfigAppApiV2_TokenPepper = string | undefined;

export type Worker_AppApiV2_HandleConfigAppApiV2_Returns = Promise<Response>;

export type Worker_AppApiV2_HandleConfigAppApiV2_Now = number;

export type Worker_AppApiV2_HandleConfigAppApiV2_Methods = string[];

export type Worker_AppApiV2_HandleConfigAppApiV2_AppAccess = Lib_Schema_AppAccessConfig | undefined;

export type Worker_AppApiV2_HandleConfigAppApiV2_MatchedUser = Lib_Schema_AppAccessUserConfig | undefined;

export type Worker_AppApiV2_HandleConfigAppApiV2_RequestUrl = URL;

export type Worker_AppApiV2_HandleConfigAppApiV2_NotificationPromise = Promise<void>;

export type Worker_AppApiV2_HandleConfigAppApiV2_KeyChanged = boolean;
