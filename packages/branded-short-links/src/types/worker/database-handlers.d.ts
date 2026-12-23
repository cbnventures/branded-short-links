import type { z } from 'zod';

import type {
  Lib_Schema_Config,
  Lib_Schema_Config_Notifiers,
  Lib_Schema_DatabaseConfig,
  Lib_Schema_LinkItemConfig,
} from '../lib/schema.d.ts';
import type {
  Shared_D1Bindings,
  Shared_D1ClickEntry,
  Shared_D1IsolateState,
  Shared_D1LinkRow,
  Shared_D1RedirectSettings,
  Shared_D1RedirectSnapshot,
  Shared_D1SessionBindings,
  Shared_D1WorkerEnv,
} from '../shared.d.ts';
import type { Worker_ApiV2_MatchV2Route_Returns_Value } from './api-v2.d.ts';

/**
 * Worker - Database Handlers.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseHandlers_CachePutIntervalMs = number;

export type Worker_DatabaseHandlers_ClickFlushIntervalMs = number;

export type Worker_DatabaseHandlers_D1DailyLimitErrorRegex = RegExp;

export type Worker_DatabaseHandlers_SnapshotTtlMs = number;

/**
 * Worker - Database Handlers - Create Database Worker.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseHandlers_CreateDatabaseWorker_RawConfig = unknown;

export type Worker_DatabaseHandlers_CreateDatabaseWorker_ConfigErrorNotifiers = Lib_Schema_Config_Notifiers;

export type Worker_DatabaseHandlers_CreateDatabaseWorker_Returns_FetchRequest = Request;

export type Worker_DatabaseHandlers_CreateDatabaseWorker_Returns_FetchEnv = Shared_D1WorkerEnv<D1Database, SendEmail>;

export type Worker_DatabaseHandlers_CreateDatabaseWorker_Returns_FetchCtx = ExecutionContext;

export type Worker_DatabaseHandlers_CreateDatabaseWorker_Returns_FetchReturns = Promise<Response>;

export type Worker_DatabaseHandlers_CreateDatabaseWorker_Returns_Fetch = (request: Worker_DatabaseHandlers_CreateDatabaseWorker_Returns_FetchRequest, env: Worker_DatabaseHandlers_CreateDatabaseWorker_Returns_FetchEnv, ctx: Worker_DatabaseHandlers_CreateDatabaseWorker_Returns_FetchCtx) => Worker_DatabaseHandlers_CreateDatabaseWorker_Returns_FetchReturns;

export type Worker_DatabaseHandlers_CreateDatabaseWorker_Returns_ScheduledController = ScheduledController;

export type Worker_DatabaseHandlers_CreateDatabaseWorker_Returns_ScheduledEnv = Shared_D1WorkerEnv<D1Database, SendEmail>;

export type Worker_DatabaseHandlers_CreateDatabaseWorker_Returns_ScheduledCtx = ExecutionContext;

export type Worker_DatabaseHandlers_CreateDatabaseWorker_Returns_ScheduledReturns = Promise<void>;

export type Worker_DatabaseHandlers_CreateDatabaseWorker_Returns_Scheduled = (controller: Worker_DatabaseHandlers_CreateDatabaseWorker_Returns_ScheduledController, env: Worker_DatabaseHandlers_CreateDatabaseWorker_Returns_ScheduledEnv, ctx: Worker_DatabaseHandlers_CreateDatabaseWorker_Returns_ScheduledCtx) => Worker_DatabaseHandlers_CreateDatabaseWorker_Returns_ScheduledReturns;

export type Worker_DatabaseHandlers_CreateDatabaseWorker_Returns = {
  fetch: Worker_DatabaseHandlers_CreateDatabaseWorker_Returns_Fetch;
  scheduled: Worker_DatabaseHandlers_CreateDatabaseWorker_Returns_Scheduled;
};

export type Worker_DatabaseHandlers_CreateDatabaseWorker_Result = z.ZodSafeParseResult<Lib_Schema_DatabaseConfig>;

export type Worker_DatabaseHandlers_CreateDatabaseWorker_State = Shared_D1IsolateState;

/**
 * Worker - Database Handlers - Create Database Worker - Fetch.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseHandlers_CreateDatabaseWorker_Fetch_Request = Request;

export type Worker_DatabaseHandlers_CreateDatabaseWorker_Fetch_Env = Shared_D1WorkerEnv<D1Database, SendEmail>;

export type Worker_DatabaseHandlers_CreateDatabaseWorker_Fetch_Ctx = ExecutionContext;

export type Worker_DatabaseHandlers_CreateDatabaseWorker_Fetch_Returns = Promise<Response>;

/**
 * Worker - Database Handlers - Create Database Worker - Scheduled.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseHandlers_CreateDatabaseWorker_Scheduled_Controller = ScheduledController;

export type Worker_DatabaseHandlers_CreateDatabaseWorker_Scheduled_Env = Shared_D1WorkerEnv<D1Database, SendEmail>;

export type Worker_DatabaseHandlers_CreateDatabaseWorker_Scheduled_Ctx = ExecutionContext;

export type Worker_DatabaseHandlers_CreateDatabaseWorker_Scheduled_Returns = Promise<void>;

export type Worker_DatabaseHandlers_CreateDatabaseWorker_Scheduled_WorkerName = string;

/**
 * Worker - Database Handlers - Flush Click Buffer.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseHandlers_FlushClickBuffer_State = Shared_D1IsolateState;

export type Worker_DatabaseHandlers_FlushClickBuffer_ContentDb = D1Database;

export type Worker_DatabaseHandlers_FlushClickBuffer_Now = number;

export type Worker_DatabaseHandlers_FlushClickBuffer_Returns = Promise<void>;

export type Worker_DatabaseHandlers_FlushClickBuffer_Entries = Shared_D1ClickEntry[];

/**
 * Worker - Database Handlers - Forget Redirect.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseHandlers_ForgetRedirect_State = Shared_D1IsolateState;

export type Worker_DatabaseHandlers_ForgetRedirect_Cache = Cache | undefined;

export type Worker_DatabaseHandlers_ForgetRedirect_BaseDomain = string;

export type Worker_DatabaseHandlers_ForgetRedirect_Shortcode = string;

export type Worker_DatabaseHandlers_ForgetRedirect_Ctx = ExecutionContext;

export type Worker_DatabaseHandlers_ForgetRedirect_Returns = void;

/**
 * Worker - Database Handlers - Handle Database Request.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseHandlers_HandleDatabaseRequest_Request = Request;

export type Worker_DatabaseHandlers_HandleDatabaseRequest_Config = Lib_Schema_DatabaseConfig;

export type Worker_DatabaseHandlers_HandleDatabaseRequest_Env = Shared_D1WorkerEnv<D1Database, SendEmail>;

export type Worker_DatabaseHandlers_HandleDatabaseRequest_State = Shared_D1IsolateState;

export type Worker_DatabaseHandlers_HandleDatabaseRequest_Ctx = ExecutionContext;

export type Worker_DatabaseHandlers_HandleDatabaseRequest_EmailBinding = SendEmail | undefined;

export type Worker_DatabaseHandlers_HandleDatabaseRequest_Returns = Promise<Response>;

export type Worker_DatabaseHandlers_HandleDatabaseRequest_Now = number;

export type Worker_DatabaseHandlers_HandleDatabaseRequest_RequestUrl = URL;

export type Worker_DatabaseHandlers_HandleDatabaseRequest_Pathname = string;

export type Worker_DatabaseHandlers_HandleDatabaseRequest_V2Route = Worker_ApiV2_MatchV2Route_Returns_Value | undefined;

export type Worker_DatabaseHandlers_HandleDatabaseRequest_SessionBindings = Shared_D1SessionBindings<D1Database> | undefined;

export type Worker_DatabaseHandlers_HandleDatabaseRequest_AppBindings = Shared_D1Bindings<D1Database> | undefined;

export type Worker_DatabaseHandlers_HandleDatabaseRequest_ConfigResponse = Response;

export type Worker_DatabaseHandlers_HandleDatabaseRequest_ContentDb = D1Database | undefined;

export type Worker_DatabaseHandlers_HandleDatabaseRequest_Cache = Cache | undefined;

export type Worker_DatabaseHandlers_HandleDatabaseRequest_Snapshot = Shared_D1RedirectSettings | undefined;

export type Worker_DatabaseHandlers_HandleDatabaseRequest_Link = Shared_D1LinkRow | null;

export type Worker_DatabaseHandlers_HandleDatabaseRequest_NotificationPromise = Promise<void>;

export type Worker_DatabaseHandlers_HandleDatabaseRequest_CachedResult = z.ZodSafeParseResult<Lib_Schema_LinkItemConfig>;

export type Worker_DatabaseHandlers_HandleDatabaseRequest_CachedItem = Lib_Schema_LinkItemConfig & {};

export type Worker_DatabaseHandlers_HandleDatabaseRequest_FallbackSnapshot = Shared_D1RedirectSettings & {};

export type Worker_DatabaseHandlers_HandleDatabaseRequest_ItemResult = z.ZodSafeParseResult<Lib_Schema_LinkItemConfig> | undefined;

export type Worker_DatabaseHandlers_HandleDatabaseRequest_Item = Lib_Schema_LinkItemConfig | undefined;

export type Worker_DatabaseHandlers_HandleDatabaseRequest_Response = Response;

/**
 * Worker - Database Handlers - Invalid Configuration Response.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseHandlers_InvalidConfigurationResponse_Request = Request;

export type Worker_DatabaseHandlers_InvalidConfigurationResponse_Notifiers = Lib_Schema_Config_Notifiers;

export type Worker_DatabaseHandlers_InvalidConfigurationResponse_Error = string;

export type Worker_DatabaseHandlers_InvalidConfigurationResponse_Ctx = ExecutionContext;

export type Worker_DatabaseHandlers_InvalidConfigurationResponse_EmailBinding = SendEmail | undefined;

export type Worker_DatabaseHandlers_InvalidConfigurationResponse_Returns = Response;

export type Worker_DatabaseHandlers_InvalidConfigurationResponse_RequestUrl = URL;

export type Worker_DatabaseHandlers_InvalidConfigurationResponse_NotificationPromise = Promise<void>;

/**
 * Worker - Database Handlers - Is Daily Limit Error.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseHandlers_IsDailyLimitError_Message = string;

export type Worker_DatabaseHandlers_IsDailyLimitError_Returns = boolean;

/**
 * Worker - Database Handlers - Load Snapshot.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseHandlers_LoadSnapshot_State = Shared_D1IsolateState;

export type Worker_DatabaseHandlers_LoadSnapshot_ContentDb = D1Database;

export type Worker_DatabaseHandlers_LoadSnapshot_WorkerName = string;

export type Worker_DatabaseHandlers_LoadSnapshot_Now = number;

export type Worker_DatabaseHandlers_LoadSnapshot_Returns = Promise<Shared_D1RedirectSettings>;

export type Worker_DatabaseHandlers_LoadSnapshot_Rows = Shared_D1RedirectSnapshot & {};

export type Worker_DatabaseHandlers_LoadSnapshot_Snapshot = Shared_D1RedirectSettings & {};

/**
 * Worker - Database Handlers - Next Utc Midnight.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseHandlers_NextUtcMidnight_Now = number;

export type Worker_DatabaseHandlers_NextUtcMidnight_Returns = number;

export type Worker_DatabaseHandlers_NextUtcMidnight_Date = Date;

/**
 * Worker - Database Handlers - Note Database Error.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseHandlers_NoteDatabaseError_State = Shared_D1IsolateState;

export type Worker_DatabaseHandlers_NoteDatabaseError_Event = string;

export type Worker_DatabaseHandlers_NoteDatabaseError_Error = unknown;

export type Worker_DatabaseHandlers_NoteDatabaseError_Now = number;

export type Worker_DatabaseHandlers_NoteDatabaseError_Returns = void;

export type Worker_DatabaseHandlers_NoteDatabaseError_Message = string;

/**
 * Worker - Database Handlers - Record Click.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseHandlers_RecordClick_State = Shared_D1IsolateState;

export type Worker_DatabaseHandlers_RecordClick_ContentDb = D1Database;

export type Worker_DatabaseHandlers_RecordClick_LinkId = string;

export type Worker_DatabaseHandlers_RecordClick_Now = number;

export type Worker_DatabaseHandlers_RecordClick_Ctx = ExecutionContext;

export type Worker_DatabaseHandlers_RecordClick_Returns = void;

export type Worker_DatabaseHandlers_RecordClick_Day = string;

export type Worker_DatabaseHandlers_RecordClick_BufferKey = string;

export type Worker_DatabaseHandlers_RecordClick_Existing = Shared_D1ClickEntry | undefined;

export type Worker_DatabaseHandlers_RecordClick_Delay = number;

export type Worker_DatabaseHandlers_RecordClick_DelayPromise = Promise<void>;

export type Worker_DatabaseHandlers_RecordClick_DeferredFlushPromise = Promise<void>;

/**
 * Worker - Database Handlers - Remember Redirect.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseHandlers_RememberRedirect_State = Shared_D1IsolateState;

export type Worker_DatabaseHandlers_RememberRedirect_Cache = Cache | undefined;

export type Worker_DatabaseHandlers_RememberRedirect_BaseDomain = string;

export type Worker_DatabaseHandlers_RememberRedirect_Item = Lib_Schema_LinkItemConfig;

export type Worker_DatabaseHandlers_RememberRedirect_Now = number;

export type Worker_DatabaseHandlers_RememberRedirect_Ctx = ExecutionContext;

export type Worker_DatabaseHandlers_RememberRedirect_Returns = void;

export type Worker_DatabaseHandlers_RememberRedirect_LastPutAt = number | undefined;

/**
 * Worker - Database Handlers - Report Prune.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseHandlers_ReportPrune_Role = 'auth' | 'content';

export type Worker_DatabaseHandlers_ReportPrune_PrunePromise = Promise<boolean>;

export type Worker_DatabaseHandlers_ReportPrune_Returns = Promise<void>;

export type Worker_DatabaseHandlers_ReportPrune_Owned = boolean;

/**
 * Worker - Database Handlers - Resolve App Bindings.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseHandlers_ResolveAppBindings_Env = Shared_D1WorkerEnv<D1Database, SendEmail>;

export type Worker_DatabaseHandlers_ResolveAppBindings_Returns = Shared_D1Bindings<D1Database> | undefined;

/**
 * Worker - Database Handlers - Resolve Session Bindings.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseHandlers_ResolveSessionBindings_Env = Shared_D1WorkerEnv<D1Database, SendEmail>;

export type Worker_DatabaseHandlers_ResolveSessionBindings_Returns = Shared_D1SessionBindings<D1Database> | undefined;

/**
 * Worker - Database Handlers - Synthetic Config.
 *
 * @since UNRELEASED
 */
export type Worker_DatabaseHandlers_SyntheticConfig_Config = Lib_Schema_DatabaseConfig;

export type Worker_DatabaseHandlers_SyntheticConfig_Snapshot = Shared_D1RedirectSettings;

export type Worker_DatabaseHandlers_SyntheticConfig_Item = Lib_Schema_LinkItemConfig | undefined;

export type Worker_DatabaseHandlers_SyntheticConfig_Notifiers = Lib_Schema_Config_Notifiers;

export type Worker_DatabaseHandlers_SyntheticConfig_Returns = Lib_Schema_Config;
