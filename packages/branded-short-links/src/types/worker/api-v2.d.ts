import type { Shared_D1SignInRateLimit, Shared_D1SignInRateLimit_Limit_Outcome } from '../shared.d.ts';

/**
 * Worker - API V2.
 *
 * @since UNRELEASED
 */
export type Worker_ApiV2_DailyLimitErrorRegex = RegExp;

export type Worker_ApiV2_RouteIdPattern = RegExp;

export type Worker_ApiV2_SignInBlockMilliseconds = number;

export type Worker_ApiV2_SignInBlockLimit = number;

export type Worker_ApiV2_SignInBlocks = Map<string, number>;

export type Worker_ApiV2_V2PathPrefix = string;

/**
 * Worker - API V2 - Allowed Methods.
 *
 * @since UNRELEASED
 */
export type Worker_ApiV2_AllowedMethods_Resource = 'link' | 'linkClicks' | 'links' | 'session' | 'settings' | 'token' | 'tokens' | 'tracker' | 'trackers';

export type Worker_ApiV2_AllowedMethods_Returns = string[];

/**
 * Worker - API V2 - Allowed Roles.
 *
 * @since UNRELEASED
 */
export type Worker_ApiV2_AllowedRoles_Resource = 'link' | 'linkClicks' | 'links' | 'session' | 'settings' | 'token' | 'tokens' | 'tracker' | 'trackers';

export type Worker_ApiV2_AllowedRoles_Method = string;

export type Worker_ApiV2_AllowedRoles_Returns = Array<'admin' | 'editor' | 'viewer'>;

export type Worker_ApiV2_AllowedRoles_IsRead = boolean;

/**
 * Worker - API V2 - Build Deployment.
 *
 * @since UNRELEASED
 */
export type Worker_ApiV2_BuildDeployment_WorkerName = string;

export type Worker_ApiV2_BuildDeployment_BaseDomain = string;

export type Worker_ApiV2_BuildDeployment_FallbackUrl = string | undefined;

export type Worker_ApiV2_BuildDeployment_Mode = 'config' | 'database';

export type Worker_ApiV2_BuildDeployment_Returns_Name = string;

export type Worker_ApiV2_BuildDeployment_Returns_BaseUrl = string;

export type Worker_ApiV2_BuildDeployment_Returns_FallbackUrl = string | null;

export type Worker_ApiV2_BuildDeployment_Returns_Mode = 'config' | 'database';

export type Worker_ApiV2_BuildDeployment_Returns_ApiV2 = true;

export type Worker_ApiV2_BuildDeployment_Returns = {
  name: Worker_ApiV2_BuildDeployment_Returns_Name;
  base_url: Worker_ApiV2_BuildDeployment_Returns_BaseUrl;
  fallback_url: Worker_ApiV2_BuildDeployment_Returns_FallbackUrl;
  mode: Worker_ApiV2_BuildDeployment_Returns_Mode;
  api_v2: Worker_ApiV2_BuildDeployment_Returns_ApiV2;
};

/**
 * Worker - API V2 - Client Address.
 *
 * @since UNRELEASED
 */
export type Worker_ApiV2_ClientAddress_Request = Request;

export type Worker_ApiV2_ClientAddress_Returns = string | undefined;

/**
 * Worker - API V2 - Count Sign In Blocks.
 *
 * @since UNRELEASED
 */
export type Worker_ApiV2_CountSignInBlocks_Returns = number;

/**
 * Worker - API V2 - Is Daily Limit Message.
 *
 * @since UNRELEASED
 */
export type Worker_ApiV2_IsDailyLimitMessage_Message = string;

export type Worker_ApiV2_IsDailyLimitMessage_Returns = boolean;

/**
 * Worker - API V2 - Is Sign In Blocked.
 *
 * @since UNRELEASED
 */
export type Worker_ApiV2_IsSignInBlocked_Request = Request;

export type Worker_ApiV2_IsSignInBlocked_Now = number;

export type Worker_ApiV2_IsSignInBlocked_Returns = boolean;

export type Worker_ApiV2_IsSignInBlocked_Address = string | undefined;

export type Worker_ApiV2_IsSignInBlocked_BlockedUntil = number | undefined;

/**
 * Worker - API V2 - Match V2 Route.
 *
 * @since UNRELEASED
 */
export type Worker_ApiV2_MatchV2Route_Pathname = string;

export type Worker_ApiV2_MatchV2Route_Returns_Value_Resource = 'link' | 'linkClicks' | 'links' | 'session' | 'settings' | 'token' | 'tokens' | 'tracker' | 'trackers';

export type Worker_ApiV2_MatchV2Route_Returns_Value_Id = string | undefined;

export type Worker_ApiV2_MatchV2Route_Returns_Value = {
  resource: Worker_ApiV2_MatchV2Route_Returns_Value_Resource;
  id: Worker_ApiV2_MatchV2Route_Returns_Value_Id;
};

export type Worker_ApiV2_MatchV2Route_Returns = Worker_ApiV2_MatchV2Route_Returns_Value | undefined;

export type Worker_ApiV2_MatchV2Route_Segments = string[];

export type Worker_ApiV2_MatchV2Route_Id = string | undefined;

/**
 * Worker - API V2 - Next Utc Midnight Iso.
 *
 * @since UNRELEASED
 */
export type Worker_ApiV2_NextUtcMidnightIso_Now = number;

export type Worker_ApiV2_NextUtcMidnightIso_Returns = string;

export type Worker_ApiV2_NextUtcMidnightIso_Day = Date;

/**
 * Worker - API V2 - Parse If Match.
 *
 * @since UNRELEASED
 */
export type Worker_ApiV2_ParseIfMatch_Request = Request;

export type Worker_ApiV2_ParseIfMatch_Returns = string | undefined;

export type Worker_ApiV2_ParseIfMatch_Header = string | null;

export type Worker_ApiV2_ParseIfMatch_Trimmed = string;

export type Worker_ApiV2_ParseIfMatch_Value = string;

/**
 * Worker - API V2 - Read Json Body.
 *
 * @since UNRELEASED
 */
export type Worker_ApiV2_ReadJsonBody_Request = Request;

export type Worker_ApiV2_ReadJsonBody_Returns = Promise<Record<string, unknown> | undefined>;

export type Worker_ApiV2_ReadJsonBody_Body = unknown;

export type Worker_ApiV2_ReadJsonBody_BodyRecord = Record<string, unknown>;

/**
 * Worker - API V2 - Record Failed Sign In.
 *
 * @since UNRELEASED
 */
export type Worker_ApiV2_RecordFailedSignIn_SignInRateLimit = Shared_D1SignInRateLimit | undefined;

export type Worker_ApiV2_RecordFailedSignIn_Request = Request;

export type Worker_ApiV2_RecordFailedSignIn_Now = number;

export type Worker_ApiV2_RecordFailedSignIn_Returns = Promise<void>;

export type Worker_ApiV2_RecordFailedSignIn_Address = string | undefined;

export type Worker_ApiV2_RecordFailedSignIn_Outcome = Shared_D1SignInRateLimit_Limit_Outcome;

export type Worker_ApiV2_RecordFailedSignIn_OldestAddress = string | undefined;

/**
 * Worker - API V2 - Reset Sign In Blocks.
 *
 * @since UNRELEASED
 */
export type Worker_ApiV2_ResetSignInBlocks_Returns = void;

/**
 * Worker - API V2 - V2 Error.
 *
 * @since UNRELEASED
 */
export type Worker_ApiV2_V2Error_Request = Request;

export type Worker_ApiV2_V2Error_Status = number;

export type Worker_ApiV2_V2Error_Error = string;

export type Worker_ApiV2_V2Error_Message = string;

export type Worker_ApiV2_V2Error_Extra = Record<string, unknown>;

export type Worker_ApiV2_V2Error_Returns = Response;

/**
 * Worker - API V2 - V2 Json.
 *
 * @since UNRELEASED
 */
export type Worker_ApiV2_V2Json_Request = Request;

export type Worker_ApiV2_V2Json_Status = number;

export type Worker_ApiV2_V2Json_Body = unknown;

export type Worker_ApiV2_V2Json_ExtraHeaders = Record<string, string>;

export type Worker_ApiV2_V2Json_Returns = Response;

/**
 * Worker - API V2 - V2 Method Not Allowed.
 *
 * @since UNRELEASED
 */
export type Worker_ApiV2_V2MethodNotAllowed_Request = Request;

export type Worker_ApiV2_V2MethodNotAllowed_Methods = string[];

export type Worker_ApiV2_V2MethodNotAllowed_Returns = Response;

/**
 * Worker - API V2 - V2 Unauthorized.
 *
 * @since UNRELEASED
 */
export type Worker_ApiV2_V2Unauthorized_Request = Request;

export type Worker_ApiV2_V2Unauthorized_Reason = 'invalid_credentials' | 'key_changed';

export type Worker_ApiV2_V2Unauthorized_Returns = Response;
