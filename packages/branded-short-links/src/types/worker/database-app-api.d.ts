import type { z } from 'zod';

import type {
  Lib_Schema_DatabaseConfig,
  Lib_Schema_LinkItemConfig,
} from '../lib/schema.d.ts';
import type {
  Shared_D1AuthState,
  Shared_D1Bindings,
  Shared_D1LinkList,
  Shared_D1SessionBindings,
  Shared_D1SignInRateLimit,
  Shared_D1SignInState,
  Shared_D1TokenRow,
  Shared_D1UserSettings,
  Shared_D1VerifiedCredentials,
} from '../shared.d.ts';
import type { Worker_AccessKeys_ParseBasicCredentials_Returns } from './access-keys.d.ts';
import type { Worker_ApiV2_BuildDeployment_Returns } from './api-v2.d.ts';

/**
 * Worker - Database App API - Build Links Body.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseAppApi_BuildLinksBody_Config = Lib_Schema_DatabaseConfig;

export type Worker_DatabaseAppApi_BuildLinksBody_LinkList = Shared_D1LinkList;

export type Worker_DatabaseAppApi_BuildLinksBody_PublicHost = string;

export type Worker_DatabaseAppApi_BuildLinksBody_Returns_ApiVersion = 1;

export type Worker_DatabaseAppApi_BuildLinksBody_Returns_Deployment = Worker_ApiV2_BuildDeployment_Returns & {};

export type Worker_DatabaseAppApi_BuildLinksBody_Returns_Links_Item_BrandedUrl = string;

export type Worker_DatabaseAppApi_BuildLinksBody_Returns_Links_Item = Lib_Schema_LinkItemConfig & {
  branded_url: Worker_DatabaseAppApi_BuildLinksBody_Returns_Links_Item_BrandedUrl;
};

export type Worker_DatabaseAppApi_BuildLinksBody_Returns_Links = Worker_DatabaseAppApi_BuildLinksBody_Returns_Links_Item[];

export type Worker_DatabaseAppApi_BuildLinksBody_Returns = {
  api_version: Worker_DatabaseAppApi_BuildLinksBody_Returns_ApiVersion;
  deployment: Worker_DatabaseAppApi_BuildLinksBody_Returns_Deployment;
  links: Worker_DatabaseAppApi_BuildLinksBody_Returns_Links;
};

export type Worker_DatabaseAppApi_BuildLinksBody_BaseUrl = string;

export type Worker_DatabaseAppApi_BuildLinksBody_Settings = Shared_D1UserSettings;

export type Worker_DatabaseAppApi_BuildLinksBody_Links_Item_BrandedUrl = string;

export type Worker_DatabaseAppApi_BuildLinksBody_Links_Item = Lib_Schema_LinkItemConfig & {
  branded_url: Worker_DatabaseAppApi_BuildLinksBody_Links_Item_BrandedUrl;
};

export type Worker_DatabaseAppApi_BuildLinksBody_Links = Worker_DatabaseAppApi_BuildLinksBody_Links_Item[];

export type Worker_DatabaseAppApi_BuildLinksBody_Result = z.ZodSafeParseResult<Lib_Schema_LinkItemConfig>;

/**
 * Worker - Database App API - Handle Database App Links Request.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Request = Request;

export type Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Config = Lib_Schema_DatabaseConfig;

export type Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Bindings = Shared_D1Bindings<D1Database>;

export type Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Ctx = ExecutionContext;

export type Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_EmailBinding = SendEmail | undefined;

export type Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SignInRateLimit = Shared_D1SignInRateLimit | undefined;

export type Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns = Promise<Response>;

export type Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Now = number;

export type Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SignInState = Shared_D1SignInState;

export type Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Verified = Shared_D1VerifiedCredentials;

export type Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Cache = Cache | undefined;

export type Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_CacheName = string;

export type Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_LinkList = Shared_D1LinkList | undefined;

export type Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Body = unknown;

/**
 * Worker - Database App API - JSON Response.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseAppApi_JsonResponse_Request = Request;

export type Worker_DatabaseAppApi_JsonResponse_Status = number;

export type Worker_DatabaseAppApi_JsonResponse_Body = unknown;

export type Worker_DatabaseAppApi_JsonResponse_ExtraHeaders = Record<string, string>;

export type Worker_DatabaseAppApi_JsonResponse_Returns = Response;

/**
 * Worker - Database App API - Note Token Use.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseAppApi_NoteTokenUse_AuthDb = D1Database;

export type Worker_DatabaseAppApi_NoteTokenUse_Token = Shared_D1TokenRow;

export type Worker_DatabaseAppApi_NoteTokenUse_Ctx = ExecutionContext;

export type Worker_DatabaseAppApi_NoteTokenUse_Now = number;

export type Worker_DatabaseAppApi_NoteTokenUse_Returns = void;

export type Worker_DatabaseAppApi_NoteTokenUse_Today = string;

export type Worker_DatabaseAppApi_NoteTokenUse_MarkUsedPromise = Promise<void>;

/**
 * Worker - Database App API - Notify Database Error.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseAppApi_NotifyDatabaseError_Request = Request;

export type Worker_DatabaseAppApi_NotifyDatabaseError_Config = Lib_Schema_DatabaseConfig;

export type Worker_DatabaseAppApi_NotifyDatabaseError_Role = 'auth' | 'content';

export type Worker_DatabaseAppApi_NotifyDatabaseError_Problem = string;

export type Worker_DatabaseAppApi_NotifyDatabaseError_Ctx = ExecutionContext;

export type Worker_DatabaseAppApi_NotifyDatabaseError_EmailBinding = SendEmail | undefined;

export type Worker_DatabaseAppApi_NotifyDatabaseError_Returns = void;

export type Worker_DatabaseAppApi_NotifyDatabaseError_RequestUrl = URL;

export type Worker_DatabaseAppApi_NotifyDatabaseError_NotificationPromise = Promise<void>;

/**
 * Worker - Database App API - Read Sign In State.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseAppApi_ReadSignInState_Request = Request;

export type Worker_DatabaseAppApi_ReadSignInState_Config = Lib_Schema_DatabaseConfig;

export type Worker_DatabaseAppApi_ReadSignInState_Bindings = Shared_D1SessionBindings<D1Database>;

export type Worker_DatabaseAppApi_ReadSignInState_Ctx = ExecutionContext;

export type Worker_DatabaseAppApi_ReadSignInState_EmailBinding = SendEmail | undefined;

export type Worker_DatabaseAppApi_ReadSignInState_ApiVersion = 1 | 2;

export type Worker_DatabaseAppApi_ReadSignInState_Now = number;

export type Worker_DatabaseAppApi_ReadSignInState_Returns = Promise<Shared_D1SignInState>;

export type Worker_DatabaseAppApi_ReadSignInState_Credentials = Worker_AccessKeys_ParseBasicCredentials_Returns | undefined;

export type Worker_DatabaseAppApi_ReadSignInState_AuthState = Shared_D1AuthState | undefined;

/**
 * Worker - Database App API - Rejected Sign In Response.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseAppApi_RejectedSignInResponse_Request = Request;

export type Worker_DatabaseAppApi_RejectedSignInResponse_Config = Lib_Schema_DatabaseConfig;

export type Worker_DatabaseAppApi_RejectedSignInResponse_Reason = 'invalid_credentials' | 'key_changed';

export type Worker_DatabaseAppApi_RejectedSignInResponse_Ctx = ExecutionContext;

export type Worker_DatabaseAppApi_RejectedSignInResponse_EmailBinding = SendEmail | undefined;

export type Worker_DatabaseAppApi_RejectedSignInResponse_SignInRateLimit = Shared_D1SignInRateLimit | undefined;

export type Worker_DatabaseAppApi_RejectedSignInResponse_Now = number;

export type Worker_DatabaseAppApi_RejectedSignInResponse_Returns = Promise<Response>;

export type Worker_DatabaseAppApi_RejectedSignInResponse_RequestUrl = URL;

export type Worker_DatabaseAppApi_RejectedSignInResponse_NotificationPromise = Promise<void>;

/**
 * Worker - Database App API - Verify Database Credentials.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseAppApi_VerifyDatabaseCredentials_Request = Request;

export type Worker_DatabaseAppApi_VerifyDatabaseCredentials_Config = Lib_Schema_DatabaseConfig;

export type Worker_DatabaseAppApi_VerifyDatabaseCredentials_Bindings = Shared_D1SessionBindings<D1Database>;

export type Worker_DatabaseAppApi_VerifyDatabaseCredentials_AuthState = Shared_D1AuthState;

export type Worker_DatabaseAppApi_VerifyDatabaseCredentials_Ctx = ExecutionContext;

export type Worker_DatabaseAppApi_VerifyDatabaseCredentials_EmailBinding = SendEmail | undefined;

export type Worker_DatabaseAppApi_VerifyDatabaseCredentials_SignInRateLimit = Shared_D1SignInRateLimit | undefined;

export type Worker_DatabaseAppApi_VerifyDatabaseCredentials_Now = number;

export type Worker_DatabaseAppApi_VerifyDatabaseCredentials_Returns = Promise<Shared_D1VerifiedCredentials>;

export type Worker_DatabaseAppApi_VerifyDatabaseCredentials_Credentials = Worker_AccessKeys_ParseBasicCredentials_Returns | undefined;

export type Worker_DatabaseAppApi_VerifyDatabaseCredentials_IsCurrentKey = boolean;

export type Worker_DatabaseAppApi_VerifyDatabaseCredentials_Encoder = TextEncoder;

export type Worker_DatabaseAppApi_VerifyDatabaseCredentials_KeyHash = string;

export type Worker_DatabaseAppApi_VerifyDatabaseCredentials_KeyHashBytes = Uint8Array;

export type Worker_DatabaseAppApi_VerifyDatabaseCredentials_MatchedToken = Shared_D1TokenRow | undefined;

export type Worker_DatabaseAppApi_VerifyDatabaseCredentials_KeyChanged = boolean;

export type Worker_DatabaseAppApi_VerifyDatabaseCredentials_TokenMatches = boolean;
