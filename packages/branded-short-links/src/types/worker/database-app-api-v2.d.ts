import type { z } from 'zod';

import type {
  Lib_Schema_DatabaseConfig,
  Lib_Schema_LinkItemConfig,
  Lib_Schema_LinksConfig,
  Lib_Schema_TrackerConfig,
} from '../lib/schema.d.ts';
import type {
  Shared_D1IsolateState,
  Shared_D1MetaRow,
  Shared_D1RedirectSettings,
  Shared_D1SessionBindings,
  Shared_D1SignInRateLimit,
  Shared_D1SignInState,
  Shared_D1TokenRow,
  Shared_D1UserSettings,
  Shared_D1V2LinkRow,
  Shared_D1V2RouteContext,
  Shared_D1V2TokenRow,
  Shared_D1V2TrackerRow,
  Shared_D1VerifiedCredentials,
  Shared_D1WriteOutcome,
} from '../shared.d.ts';
import type { Worker_ApiV2_MatchV2Route_Returns_Value, Worker_ApiV2_MatchV2Route_Returns_Value_Resource } from './api-v2.d.ts';
import type {
  Worker_Database_ReadLinkClicks_Returns_Value,
  Worker_Database_ReadSettingsState_Returns_Value,
  Worker_Database_ReadV2Link_Returns_Value,
  Worker_Database_ReadV2LinkList_Returns_Value,
  Worker_Database_ReadV2Tracker_Returns_Value,
  Worker_Database_ReadV2TrackerList_Returns_Value,
} from './database.d.ts';

/**
 * Worker - Database App API V2.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseAppApiV2_ClickRangeDays = number[];

export type Worker_DatabaseAppApiV2_ContentWriteResources = string[];

export type Worker_DatabaseAppApiV2_DayMilliseconds = number;

export type Worker_DatabaseAppApiV2_LinkFields = string[];

export type Worker_DatabaseAppApiV2_PepperCheckLabel = string;

export type Worker_DatabaseAppApiV2_ReservedAppPathRegex = RegExp;

export type Worker_DatabaseAppApiV2_SecretHintMinimumLength = number;

export type Worker_DatabaseAppApiV2_SessionSnapshotMaxAge = number;

export type Worker_DatabaseAppApiV2_SettingFields = string[];

export type Worker_DatabaseAppApiV2_TokenFields = string[];

export type Worker_DatabaseAppApiV2_TokenRoles = Array<'admin' | 'editor' | 'viewer'>;

export type Worker_DatabaseAppApiV2_TrackerPlainFields = Record<string, string[]>;

export type Worker_DatabaseAppApiV2_TrackerSecretFields = Record<string, string[]>;

export type Worker_DatabaseAppApiV2_TrackerUrlFields = Record<string, string[]>;

/**
 * Worker - Database App API V2 - Content Problem Response.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseAppApiV2_ContentProblemResponse_Context = Shared_D1V2RouteContext<D1Database, ExecutionContext, SendEmail>;

export type Worker_DatabaseAppApiV2_ContentProblemResponse_Meta = Shared_D1MetaRow[];

export type Worker_DatabaseAppApiV2_ContentProblemResponse_Returns = Response | undefined;

/**
 * Worker - Database App API V2 - Dispatch Route.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseAppApiV2_DispatchRoute_Resource = Worker_ApiV2_MatchV2Route_Returns_Value_Resource;

export type Worker_DatabaseAppApiV2_DispatchRoute_Context = Shared_D1V2RouteContext<D1Database, ExecutionContext, SendEmail>;

export type Worker_DatabaseAppApiV2_DispatchRoute_Returns = Promise<Response>;

/**
 * Worker - Database App API V2 - Etag Headers.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseAppApiV2_EtagHeaders_Etag = string;

export type Worker_DatabaseAppApiV2_EtagHeaders_Returns = Record<string, string>;

/**
 * Worker - Database App API V2 - Forget Cached Redirect.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseAppApiV2_ForgetCachedRedirect_Context = Shared_D1V2RouteContext<D1Database, ExecutionContext, SendEmail>;

export type Worker_DatabaseAppApiV2_ForgetCachedRedirect_Shortcode = string;

export type Worker_DatabaseAppApiV2_ForgetCachedRedirect_Returns = void;

export type Worker_DatabaseAppApiV2_ForgetCachedRedirect_Cache = Cache | undefined;

/**
 * Worker - Database App API V2 - Forget Snapshot.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseAppApiV2_ForgetSnapshot_Context = Shared_D1V2RouteContext<D1Database, ExecutionContext, SendEmail>;

export type Worker_DatabaseAppApiV2_ForgetSnapshot_Returns = void;

/**
 * Worker - Database App API V2 - Format Link.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseAppApiV2_FormatLink_Row = Shared_D1V2LinkRow;

export type Worker_DatabaseAppApiV2_FormatLink_BaseUrl = string;

export type Worker_DatabaseAppApiV2_FormatLink_Generation = string;

export type Worker_DatabaseAppApiV2_FormatLink_Returns_Id = string;

export type Worker_DatabaseAppApiV2_FormatLink_Returns_Shortcode = string;

export type Worker_DatabaseAppApiV2_FormatLink_Returns_RedirectUrl = string;

export type Worker_DatabaseAppApiV2_FormatLink_Returns_HttpResponse = number;

export type Worker_DatabaseAppApiV2_FormatLink_Returns_BrandedUrl = string;

export type Worker_DatabaseAppApiV2_FormatLink_Returns_Etag = string;

export type Worker_DatabaseAppApiV2_FormatLink_Returns = {
  id: Worker_DatabaseAppApiV2_FormatLink_Returns_Id;
  shortcode: Worker_DatabaseAppApiV2_FormatLink_Returns_Shortcode;
  redirect_url: Worker_DatabaseAppApiV2_FormatLink_Returns_RedirectUrl;
  http_response: Worker_DatabaseAppApiV2_FormatLink_Returns_HttpResponse;
  branded_url: Worker_DatabaseAppApiV2_FormatLink_Returns_BrandedUrl;
  etag: Worker_DatabaseAppApiV2_FormatLink_Returns_Etag;
};

/**
 * Worker - Database App API V2 - Format Token.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseAppApiV2_FormatToken_Row = Shared_D1V2TokenRow;

export type Worker_DatabaseAppApiV2_FormatToken_Returns_Id = string;

export type Worker_DatabaseAppApiV2_FormatToken_Returns_Name = string;

export type Worker_DatabaseAppApiV2_FormatToken_Returns_Role = 'admin' | 'editor' | 'viewer';

export type Worker_DatabaseAppApiV2_FormatToken_Returns_CreatedAt = string;

export type Worker_DatabaseAppApiV2_FormatToken_Returns_LastUsedOn = string | null;

export type Worker_DatabaseAppApiV2_FormatToken_Returns = {
  id: Worker_DatabaseAppApiV2_FormatToken_Returns_Id;
  name: Worker_DatabaseAppApiV2_FormatToken_Returns_Name;
  role: Worker_DatabaseAppApiV2_FormatToken_Returns_Role;
  created_at: Worker_DatabaseAppApiV2_FormatToken_Returns_CreatedAt;
  last_used_on: Worker_DatabaseAppApiV2_FormatToken_Returns_LastUsedOn;
};

/**
 * Worker - Database App API V2 - Format Tracker.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseAppApiV2_FormatTracker_Row = Shared_D1V2TrackerRow;

export type Worker_DatabaseAppApiV2_FormatTracker_Generation = string;

export type Worker_DatabaseAppApiV2_FormatTracker_Returns = Record<string, unknown>;

export type Worker_DatabaseAppApiV2_FormatTracker_Fields = Record<string, unknown>;

export type Worker_DatabaseAppApiV2_FormatTracker_PlainFields = string[];

export type Worker_DatabaseAppApiV2_FormatTracker_UrlFields = string[];

export type Worker_DatabaseAppApiV2_FormatTracker_SecretFields = string[];

export type Worker_DatabaseAppApiV2_FormatTracker_Formatted = Record<string, unknown>;

/**
 * Worker - Database App API V2 - Handle Database App Api V2.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Request = Request;

export type Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Config = Lib_Schema_DatabaseConfig;

export type Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Bindings = Shared_D1SessionBindings<D1Database>;

export type Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_State = Shared_D1IsolateState;

export type Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Route = Worker_ApiV2_MatchV2Route_Returns_Value;

export type Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Ctx = ExecutionContext;

export type Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_EmailBinding = SendEmail | undefined;

export type Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_SignInRateLimit = Shared_D1SignInRateLimit | undefined;

export type Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Returns = Promise<Response>;

export type Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Now = number;

export type Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Methods = string[];

export type Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_SignInState = Shared_D1SignInState;

export type Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Verified = Shared_D1VerifiedCredentials;

export type Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_ContentDb = D1Database | undefined;

export type Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_RestorePending = boolean;

export type Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Context = Shared_D1V2RouteContext<D1Database, ExecutionContext, SendEmail>;

export type Worker_DatabaseAppApiV2_HandleDatabaseAppApiV2_Message = string;

/**
 * Worker - Database App API V2 - Handle Link.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseAppApiV2_HandleLink_Context = Shared_D1V2RouteContext<D1Database, ExecutionContext, SendEmail>;

export type Worker_DatabaseAppApiV2_HandleLink_Returns = Promise<Response>;

export type Worker_DatabaseAppApiV2_HandleLink_Request = Request;

export type Worker_DatabaseAppApiV2_HandleLink_ContentDb = D1Database;

export type Worker_DatabaseAppApiV2_HandleLink_Id = string;

export type Worker_DatabaseAppApiV2_HandleLink_IfMatch = string | undefined;

export type Worker_DatabaseAppApiV2_HandleLink_Body = Record<string, unknown> | undefined;

export type Worker_DatabaseAppApiV2_HandleLink_Current = Worker_Database_ReadV2Link_Returns_Value & {};

export type Worker_DatabaseAppApiV2_HandleLink_Problem = Response | undefined;

export type Worker_DatabaseAppApiV2_HandleLink_Generation = string;

export type Worker_DatabaseAppApiV2_HandleLink_DeleteOutcome = Shared_D1WriteOutcome;

export type Worker_DatabaseAppApiV2_HandleLink_Merged = Record<string, unknown>;

export type Worker_DatabaseAppApiV2_HandleLink_Result = z.ZodSafeParseResult<Lib_Schema_LinkItemConfig>;

export type Worker_DatabaseAppApiV2_HandleLink_Row = Shared_D1V2LinkRow;

export type Worker_DatabaseAppApiV2_HandleLink_Outcome = Shared_D1WriteOutcome;

/**
 * Worker - Database App API V2 - Handle Link Clicks.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseAppApiV2_HandleLinkClicks_Context = Shared_D1V2RouteContext<D1Database, ExecutionContext, SendEmail>;

export type Worker_DatabaseAppApiV2_HandleLinkClicks_Returns = Promise<Response>;

export type Worker_DatabaseAppApiV2_HandleLinkClicks_Request = Request;

export type Worker_DatabaseAppApiV2_HandleLinkClicks_Id = string;

export type Worker_DatabaseAppApiV2_HandleLinkClicks_DaysParameter = string | null;

export type Worker_DatabaseAppApiV2_HandleLinkClicks_Days = number;

export type Worker_DatabaseAppApiV2_HandleLinkClicks_FirstDayAt = number;

export type Worker_DatabaseAppApiV2_HandleLinkClicks_LinkClicks = Worker_Database_ReadLinkClicks_Returns_Value & {};

export type Worker_DatabaseAppApiV2_HandleLinkClicks_Problem = Response | undefined;

export type Worker_DatabaseAppApiV2_HandleLinkClicks_ClicksByDay = Map<string, number>;

export type Worker_DatabaseAppApiV2_HandleLinkClicks_Buckets_Item_Day = string;

export type Worker_DatabaseAppApiV2_HandleLinkClicks_Buckets_Item_Clicks = number;

export type Worker_DatabaseAppApiV2_HandleLinkClicks_Buckets_Item = {
  day: Worker_DatabaseAppApiV2_HandleLinkClicks_Buckets_Item_Day;
  clicks: Worker_DatabaseAppApiV2_HandleLinkClicks_Buckets_Item_Clicks;
};

export type Worker_DatabaseAppApiV2_HandleLinkClicks_Buckets = Worker_DatabaseAppApiV2_HandleLinkClicks_Buckets_Item[];

export type Worker_DatabaseAppApiV2_HandleLinkClicks_Total = number;

export type Worker_DatabaseAppApiV2_HandleLinkClicks_Day = string;

export type Worker_DatabaseAppApiV2_HandleLinkClicks_Clicks = number;

/**
 * Worker - Database App API V2 - Handle Links.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseAppApiV2_HandleLinks_Context = Shared_D1V2RouteContext<D1Database, ExecutionContext, SendEmail>;

export type Worker_DatabaseAppApiV2_HandleLinks_Returns = Promise<Response>;

export type Worker_DatabaseAppApiV2_HandleLinks_Request = Request;

export type Worker_DatabaseAppApiV2_HandleLinks_ContentDb = D1Database;

export type Worker_DatabaseAppApiV2_HandleLinks_BaseUrl = string;

export type Worker_DatabaseAppApiV2_HandleLinks_LinkList = Worker_Database_ReadV2LinkList_Returns_Value & {};

export type Worker_DatabaseAppApiV2_HandleLinks_ListProblem = Response | undefined;

export type Worker_DatabaseAppApiV2_HandleLinks_ClicksByLink = Map<string, number>;

export type Worker_DatabaseAppApiV2_HandleLinks_Body = Record<string, unknown> | undefined;

export type Worker_DatabaseAppApiV2_HandleLinks_Result = z.ZodSafeParseResult<Lib_Schema_LinkItemConfig>;

export type Worker_DatabaseAppApiV2_HandleLinks_Meta = Shared_D1MetaRow[];

export type Worker_DatabaseAppApiV2_HandleLinks_Problem = Response | undefined;

export type Worker_DatabaseAppApiV2_HandleLinks_Row = Shared_D1V2LinkRow;

export type Worker_DatabaseAppApiV2_HandleLinks_Outcome = Shared_D1WriteOutcome;

export type Worker_DatabaseAppApiV2_HandleLinks_Generation = string;

/**
 * Worker - Database App API V2 - Handle Session.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseAppApiV2_HandleSession_Request = Request;

export type Worker_DatabaseAppApiV2_HandleSession_Config = Lib_Schema_DatabaseConfig;

export type Worker_DatabaseAppApiV2_HandleSession_State = Shared_D1IsolateState;

export type Worker_DatabaseAppApiV2_HandleSession_Token = Shared_D1TokenRow;

export type Worker_DatabaseAppApiV2_HandleSession_Now = number;

export type Worker_DatabaseAppApiV2_HandleSession_Returns = Response;

export type Worker_DatabaseAppApiV2_HandleSession_Snapshot = Shared_D1RedirectSettings | undefined;

export type Worker_DatabaseAppApiV2_HandleSession_FallbackUrl = string | undefined;

/**
 * Worker - Database App API V2 - Handle Settings.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseAppApiV2_HandleSettings_Context = Shared_D1V2RouteContext<D1Database, ExecutionContext, SendEmail>;

export type Worker_DatabaseAppApiV2_HandleSettings_Returns = Promise<Response>;

export type Worker_DatabaseAppApiV2_HandleSettings_Request = Request;

export type Worker_DatabaseAppApiV2_HandleSettings_ContentDb = D1Database;

export type Worker_DatabaseAppApiV2_HandleSettings_Body = Record<string, unknown> | undefined;

export type Worker_DatabaseAppApiV2_HandleSettings_FallbackUrl = unknown;

export type Worker_DatabaseAppApiV2_HandleSettings_RootPage = unknown;

export type Worker_DatabaseAppApiV2_HandleSettings_FallbackResult = z.ZodSafeParseResult<Lib_Schema_LinksConfig>;

export type Worker_DatabaseAppApiV2_HandleSettings_SettingsState = Worker_Database_ReadSettingsState_Returns_Value & {};

export type Worker_DatabaseAppApiV2_HandleSettings_Problem = Response | undefined;

export type Worker_DatabaseAppApiV2_HandleSettings_Settings = Shared_D1UserSettings;

export type Worker_DatabaseAppApiV2_HandleSettings_Outcome = Shared_D1WriteOutcome;

/**
 * Worker - Database App API V2 - Handle Token.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseAppApiV2_HandleToken_Context = Shared_D1V2RouteContext<D1Database, ExecutionContext, SendEmail>;

export type Worker_DatabaseAppApiV2_HandleToken_Returns = Promise<Response>;

export type Worker_DatabaseAppApiV2_HandleToken_Outcome = Shared_D1WriteOutcome;

/**
 * Worker - Database App API V2 - Handle Tokens.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseAppApiV2_HandleTokens_Context = Shared_D1V2RouteContext<D1Database, ExecutionContext, SendEmail>;

export type Worker_DatabaseAppApiV2_HandleTokens_Returns = Promise<Response>;

export type Worker_DatabaseAppApiV2_HandleTokens_Request = Request;

export type Worker_DatabaseAppApiV2_HandleTokens_AuthDb = D1Database;

export type Worker_DatabaseAppApiV2_HandleTokens_Tokens = Shared_D1V2TokenRow[];

export type Worker_DatabaseAppApiV2_HandleTokens_Body = Record<string, unknown> | undefined;

export type Worker_DatabaseAppApiV2_HandleTokens_Name = unknown;

export type Worker_DatabaseAppApiV2_HandleTokens_Role = 'admin' | 'editor' | 'viewer' | undefined;

export type Worker_DatabaseAppApiV2_HandleTokens_Key = string;

export type Worker_DatabaseAppApiV2_HandleTokens_Row = Shared_D1V2TokenRow;

export type Worker_DatabaseAppApiV2_HandleTokens_Outcome = Shared_D1WriteOutcome;

export type Worker_DatabaseAppApiV2_HandleTokens_NotificationPromise = Promise<void>;

/**
 * Worker - Database App API V2 - Handle Tracker.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseAppApiV2_HandleTracker_Context = Shared_D1V2RouteContext<D1Database, ExecutionContext, SendEmail>;

export type Worker_DatabaseAppApiV2_HandleTracker_Returns = Promise<Response>;

export type Worker_DatabaseAppApiV2_HandleTracker_Request = Request;

export type Worker_DatabaseAppApiV2_HandleTracker_ContentDb = D1Database;

export type Worker_DatabaseAppApiV2_HandleTracker_Id = string;

export type Worker_DatabaseAppApiV2_HandleTracker_IfMatch = string | undefined;

export type Worker_DatabaseAppApiV2_HandleTracker_Body = Record<string, unknown> | undefined;

export type Worker_DatabaseAppApiV2_HandleTracker_Current = Worker_Database_ReadV2Tracker_Returns_Value & {};

export type Worker_DatabaseAppApiV2_HandleTracker_Problem = Response | undefined;

export type Worker_DatabaseAppApiV2_HandleTracker_Generation = string;

export type Worker_DatabaseAppApiV2_HandleTracker_DeleteOutcome = Shared_D1WriteOutcome;

export type Worker_DatabaseAppApiV2_HandleTracker_Type = string;

export type Worker_DatabaseAppApiV2_HandleTracker_Fields = Record<string, unknown>;

export type Worker_DatabaseAppApiV2_HandleTracker_Result = z.ZodSafeParseResult<Lib_Schema_TrackerConfig>;

export type Worker_DatabaseAppApiV2_HandleTracker_StoredFields = Record<string, unknown>;

export type Worker_DatabaseAppApiV2_HandleTracker_Row = Shared_D1V2TrackerRow;

export type Worker_DatabaseAppApiV2_HandleTracker_Outcome = Shared_D1WriteOutcome;

/**
 * Worker - Database App API V2 - Handle Trackers.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseAppApiV2_HandleTrackers_Context = Shared_D1V2RouteContext<D1Database, ExecutionContext, SendEmail>;

export type Worker_DatabaseAppApiV2_HandleTrackers_Returns = Promise<Response>;

export type Worker_DatabaseAppApiV2_HandleTrackers_Request = Request;

export type Worker_DatabaseAppApiV2_HandleTrackers_ContentDb = D1Database;

export type Worker_DatabaseAppApiV2_HandleTrackers_TrackerList = Worker_Database_ReadV2TrackerList_Returns_Value & {};

export type Worker_DatabaseAppApiV2_HandleTrackers_ListProblem = Response | undefined;

export type Worker_DatabaseAppApiV2_HandleTrackers_Body = Record<string, unknown> | undefined;

export type Worker_DatabaseAppApiV2_HandleTrackers_Result = z.ZodSafeParseResult<Lib_Schema_TrackerConfig>;

export type Worker_DatabaseAppApiV2_HandleTrackers_Meta = Shared_D1MetaRow[];

export type Worker_DatabaseAppApiV2_HandleTrackers_Problem = Response | undefined;

export type Worker_DatabaseAppApiV2_HandleTrackers_Fields = Record<string, unknown>;

export type Worker_DatabaseAppApiV2_HandleTrackers_Id = string;

export type Worker_DatabaseAppApiV2_HandleTrackers_Etag = string;

export type Worker_DatabaseAppApiV2_HandleTrackers_Outcome = Shared_D1WriteOutcome;

export type Worker_DatabaseAppApiV2_HandleTrackers_Created = Worker_Database_ReadV2Tracker_Returns_Value & {};

export type Worker_DatabaseAppApiV2_HandleTrackers_Generation = string;

/**
 * Worker - Database App API V2 - Has Only Keys.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseAppApiV2_HasOnlyKeys_Body = Record<string, unknown>;

export type Worker_DatabaseAppApiV2_HasOnlyKeys_Allowed = string[];

export type Worker_DatabaseAppApiV2_HasOnlyKeys_Returns = boolean;

/**
 * Worker - Database App API V2 - Invalid Request.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseAppApiV2_InvalidRequest_Request = Request;

export type Worker_DatabaseAppApiV2_InvalidRequest_Message = string;

export type Worker_DatabaseAppApiV2_InvalidRequest_Returns = Response;

/**
 * Worker - Database App API V2 - Mask Secret.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseAppApiV2_MaskSecret_Value = unknown;

export type Worker_DatabaseAppApiV2_MaskSecret_Returns_Set = boolean;

export type Worker_DatabaseAppApiV2_MaskSecret_Returns_Hint = string;

export type Worker_DatabaseAppApiV2_MaskSecret_Returns = {
  set: Worker_DatabaseAppApiV2_MaskSecret_Returns_Set;
  hint?: Worker_DatabaseAppApiV2_MaskSecret_Returns_Hint;
};

/**
 * Worker - Database App API V2 - Mask URL.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseAppApiV2_MaskUrl_Value = unknown;

export type Worker_DatabaseAppApiV2_MaskUrl_Returns_Set = boolean;

export type Worker_DatabaseAppApiV2_MaskUrl_Returns = {
  set: Worker_DatabaseAppApiV2_MaskUrl_Returns_Set;
};

/**
 * Worker - Database App API V2 - Parse Tracker Fields.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseAppApiV2_ParseTrackerFields_Row = Shared_D1V2TrackerRow;

export type Worker_DatabaseAppApiV2_ParseTrackerFields_Returns = Record<string, unknown>;

export type Worker_DatabaseAppApiV2_ParseTrackerFields_Fields = unknown;

export type Worker_DatabaseAppApiV2_ParseTrackerFields_FieldsRecord = Record<string, unknown>;

/**
 * Worker - Database App API V2 - Version Tag.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseAppApiV2_VersionTag_Etag = string;

export type Worker_DatabaseAppApiV2_VersionTag_Generation = string;

export type Worker_DatabaseAppApiV2_VersionTag_Returns = string;

/**
 * Worker - Database App API V2 - Write Outcome Response.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseAppApiV2_WriteOutcomeResponse_Request = Request;

export type Worker_DatabaseAppApiV2_WriteOutcomeResponse_Outcome = Shared_D1WriteOutcome;

export type Worker_DatabaseAppApiV2_WriteOutcomeResponse_ConflictError = 'name_taken' | 'shortcode_taken';

export type Worker_DatabaseAppApiV2_WriteOutcomeResponse_Returns = Response;
