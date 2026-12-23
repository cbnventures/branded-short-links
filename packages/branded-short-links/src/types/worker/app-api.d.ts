import type {
  Lib_Schema_AppAccessConfig,
  Lib_Schema_AppAccessUserConfig,
  Lib_Schema_Config,
  Lib_Schema_LinkItemConfig,
} from '../lib/schema.d.ts';
import type { Shared_D1SignInRateLimit } from '../shared.d.ts';
import type { Worker_ApiV2_BuildDeployment_Returns } from './api-v2.d.ts';

/**
 * Worker - App API - Replaced Key Milliseconds.
 *
 * @since UNRELEASED
 */
export type Worker_AppApi_ReplacedKeyMilliseconds = number;

/**
 * Worker - App API - Find App Access User.
 *
 * @since UNRELEASED
 */
export type Worker_AppApi_FindAppAccessUser_Request = Request;

export type Worker_AppApi_FindAppAccessUser_Users = Lib_Schema_AppAccessUserConfig[];

export type Worker_AppApi_FindAppAccessUser_Returns = Promise<Lib_Schema_AppAccessUserConfig | undefined>;

export type Worker_AppApi_FindAppAccessUser_Authorization = string | null;

export type Worker_AppApi_FindAppAccessUser_EncodedCredentials = string;

export type Worker_AppApi_FindAppAccessUser_DecodedCredentials = string | undefined;

export type Worker_AppApi_FindAppAccessUser_SeparatorIndex = number;

export type Worker_AppApi_FindAppAccessUser_Username = string;

export type Worker_AppApi_FindAppAccessUser_AccessKey = string;

export type Worker_AppApi_FindAppAccessUser_UserMatches = boolean[];

export type Worker_AppApi_FindAppAccessUser_UsernameMatches = boolean;

export type Worker_AppApi_FindAppAccessUser_AccessKeyMatches = boolean;

export type Worker_AppApi_FindAppAccessUser_MatchedIndex = number;

/**
 * Worker - App API - Handle App Links Request.
 *
 * @since 2.1.0
 */
export type Worker_AppApi_HandleAppLinksRequest_Request = Request;

export type Worker_AppApi_HandleAppLinksRequest_Config = Lib_Schema_Config;

export type Worker_AppApi_HandleAppLinksRequest_Ctx = ExecutionContext | undefined;

export type Worker_AppApi_HandleAppLinksRequest_EmailBinding = SendEmail | undefined;

export type Worker_AppApi_HandleAppLinksRequest_SignInRateLimit = Shared_D1SignInRateLimit | undefined;

export type Worker_AppApi_HandleAppLinksRequest_TokenPepper = string | undefined;

export type Worker_AppApi_HandleAppLinksRequest_Returns = Promise<Response>;

export type Worker_AppApi_HandleAppLinksRequest_AppAccess = Lib_Schema_AppAccessConfig | undefined;

export type Worker_AppApi_HandleAppLinksRequest_MatchedUser = Lib_Schema_AppAccessUserConfig | undefined;

export type Worker_AppApi_HandleAppLinksRequest_BaseUrl = string;

export type Worker_AppApi_HandleAppLinksRequest_ResponseBody_ApiVersion = 1;

export type Worker_AppApi_HandleAppLinksRequest_ResponseBody_Deployment = Worker_ApiV2_BuildDeployment_Returns;

export type Worker_AppApi_HandleAppLinksRequest_ResponseBody_Links_Item_BrandedUrl = string;

export type Worker_AppApi_HandleAppLinksRequest_ResponseBody_Links_Item = Lib_Schema_LinkItemConfig & {
  branded_url: Worker_AppApi_HandleAppLinksRequest_ResponseBody_Links_Item_BrandedUrl;
};

export type Worker_AppApi_HandleAppLinksRequest_ResponseBody_Links = Worker_AppApi_HandleAppLinksRequest_ResponseBody_Links_Item[];

export type Worker_AppApi_HandleAppLinksRequest_ResponseBody = {
  api_version: Worker_AppApi_HandleAppLinksRequest_ResponseBody_ApiVersion;
  deployment: Worker_AppApi_HandleAppLinksRequest_ResponseBody_Deployment;
  links: Worker_AppApi_HandleAppLinksRequest_ResponseBody_Links;
};

export type Worker_AppApi_HandleAppLinksRequest_ResponseJson = string;

/**
 * Worker - App API - Matches Replaced Key.
 *
 * @since UNRELEASED
 */
export type Worker_AppApi_MatchesReplacedKey_Request = Request;

export type Worker_AppApi_MatchesReplacedKey_Users = Lib_Schema_AppAccessUserConfig[];

export type Worker_AppApi_MatchesReplacedKey_TokenPepper = string | undefined;

export type Worker_AppApi_MatchesReplacedKey_Now = number;

export type Worker_AppApi_MatchesReplacedKey_Returns = Promise<boolean>;

export type Worker_AppApi_MatchesReplacedKey_Credentials_Username = string;

export type Worker_AppApi_MatchesReplacedKey_Credentials_AccessKey = string;

export type Worker_AppApi_MatchesReplacedKey_Credentials = {
  username: Worker_AppApi_MatchesReplacedKey_Credentials_Username;
  accessKey: Worker_AppApi_MatchesReplacedKey_Credentials_AccessKey;
} | undefined;

export type Worker_AppApi_MatchesReplacedKey_User = Lib_Schema_AppAccessUserConfig | undefined;

export type Worker_AppApi_MatchesReplacedKey_SeparatorIndex = number;

export type Worker_AppApi_MatchesReplacedKey_Method = string;

export type Worker_AppApi_MatchesReplacedKey_StoredHash = string;

export type Worker_AppApi_MatchesReplacedKey_SubmittedHash = string;

/**
 * Worker - App API - Sha256 Hex.
 *
 * @since UNRELEASED
 */
export type Worker_AppApi_Sha256Hex_Value = string;

export type Worker_AppApi_Sha256Hex_Returns = Promise<string>;

export type Worker_AppApi_Sha256Hex_Digest = ArrayBuffer;

/**
 * Worker - App API - Unauthorized Response.
 *
 * @since 2.1.0
 */
export type Worker_AppApi_UnauthorizedResponse_Request = Request;

export type Worker_AppApi_UnauthorizedResponse_Config = Lib_Schema_Config;

export type Worker_AppApi_UnauthorizedResponse_Ctx = ExecutionContext | undefined;

export type Worker_AppApi_UnauthorizedResponse_EmailBinding = SendEmail | undefined;

export type Worker_AppApi_UnauthorizedResponse_SignInRateLimit = Shared_D1SignInRateLimit | undefined;

export type Worker_AppApi_UnauthorizedResponse_TokenPepper = string | undefined;

export type Worker_AppApi_UnauthorizedResponse_Returns = Promise<Response>;

export type Worker_AppApi_UnauthorizedResponse_RequestUrl = URL;

export type Worker_AppApi_UnauthorizedResponse_NotificationPromise = Promise<void>;

export type Worker_AppApi_UnauthorizedResponse_KeyChanged = boolean;
