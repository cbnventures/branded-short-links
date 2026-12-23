import type { Lib_Schema_LinkItemConfig, Lib_Schema_TrackerConfig } from '../../lib/schema.d.ts';
import type {
  Shared_CliAccessToken,
  Shared_DatabaseLink,
  Shared_DatabaseTracker,
  Shared_WorkerApiRequest,
  Shared_WorkerApiResult,
} from '../../shared.d.ts';

/**
 * CLI - Commands - Database Content - Recovery Budget.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseContent_RecoveryBudget_Used = boolean;

export type Cli_Commands_DatabaseContent_RecoveryBudget = {
  used: Cli_Commands_DatabaseContent_RecoveryBudget_Used;
};

/**
 * CLI - Commands - Database Content - Add Database Link.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseContent_AddDatabaseLink_ConfigPath = string;

export type Cli_Commands_DatabaseContent_AddDatabaseLink_Link = Lib_Schema_LinkItemConfig & {};

export type Cli_Commands_DatabaseContent_AddDatabaseLink_Returns = Promise<void>;

export type Cli_Commands_DatabaseContent_AddDatabaseLink_Result = Shared_WorkerApiResult & {};

/**
 * CLI - Commands - Database Content - Add Database Tracker.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseContent_AddDatabaseTracker_ConfigPath = string;

export type Cli_Commands_DatabaseContent_AddDatabaseTracker_Tracker = Lib_Schema_TrackerConfig & {};

export type Cli_Commands_DatabaseContent_AddDatabaseTracker_Returns = Promise<void>;

export type Cli_Commands_DatabaseContent_AddDatabaseTracker_Result = Shared_WorkerApiResult & {};

/**
 * CLI - Commands - Database Content - Call Worker.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseContent_CallWorker_ConfigPath = string;

export type Cli_Commands_DatabaseContent_CallWorker_Request = Shared_WorkerApiRequest & {};

export type Cli_Commands_DatabaseContent_CallWorker_Returns = Promise<Shared_WorkerApiResult>;

export type Cli_Commands_DatabaseContent_CallWorker_Raw = unknown;

export type Cli_Commands_DatabaseContent_CallWorker_PublicHost = string;

export type Cli_Commands_DatabaseContent_CallWorker_Stored = Shared_CliAccessToken | undefined;

export type Cli_Commands_DatabaseContent_CallWorker_Token = Shared_CliAccessToken & {};

export type Cli_Commands_DatabaseContent_CallWorker_Result = Shared_WorkerApiResult & {};

export type Cli_Commands_DatabaseContent_CallWorker_Retried = Shared_CliAccessToken & {};

/**
 * CLI - Commands - Database Content - Describe Worker Error.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseContent_DescribeWorkerError_Status = number;

export type Cli_Commands_DatabaseContent_DescribeWorkerError_Body = unknown;

export type Cli_Commands_DatabaseContent_DescribeWorkerError_ConfigPath = string | undefined;

export type Cli_Commands_DatabaseContent_DescribeWorkerError_Returns = string;

export type Cli_Commands_DatabaseContent_DescribeWorkerError_Code = string | undefined;

export type Cli_Commands_DatabaseContent_DescribeWorkerError_Reason = string | undefined;

export type Cli_Commands_DatabaseContent_DescribeWorkerError_ResetsAt = string | undefined;

export type Cli_Commands_DatabaseContent_DescribeWorkerError_Message = string | undefined;

export type Cli_Commands_DatabaseContent_DescribeWorkerError_Now = Date;

export type Cli_Commands_DatabaseContent_DescribeWorkerError_ResetTime = Date;

/**
 * CLI - Commands - Database Content - Edit Database Link.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseContent_EditDatabaseLink_ConfigPath = string;

export type Cli_Commands_DatabaseContent_EditDatabaseLink_Link = Shared_DatabaseLink & {};

export type Cli_Commands_DatabaseContent_EditDatabaseLink_Updates = Partial<Lib_Schema_LinkItemConfig>;

export type Cli_Commands_DatabaseContent_EditDatabaseLink_Returns = Promise<boolean>;

export type Cli_Commands_DatabaseContent_EditDatabaseLink_Result = Shared_WorkerApiResult & {};

export type Cli_Commands_DatabaseContent_EditDatabaseLink_Current = Shared_DatabaseLink | undefined;

/**
 * CLI - Commands - Database Content - Edit Database Tracker.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseContent_EditDatabaseTracker_ConfigPath = string;

export type Cli_Commands_DatabaseContent_EditDatabaseTracker_Tracker = Shared_DatabaseTracker & {};

export type Cli_Commands_DatabaseContent_EditDatabaseTracker_Updates = Record<string, unknown>;

export type Cli_Commands_DatabaseContent_EditDatabaseTracker_Returns = Promise<boolean>;

export type Cli_Commands_DatabaseContent_EditDatabaseTracker_Body = Record<string, unknown>;

export type Cli_Commands_DatabaseContent_EditDatabaseTracker_Result = Shared_WorkerApiResult & {};

export type Cli_Commands_DatabaseContent_EditDatabaseTracker_Current = Shared_DatabaseTracker | undefined;

/**
 * CLI - Commands - Database Content - Format Kept Value.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseContent_FormatKeptValue_Hint = string | undefined;

export type Cli_Commands_DatabaseContent_FormatKeptValue_Returns = string;

/**
 * CLI - Commands - Database Content - Get Database Settings.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseContent_GetDatabaseSettings_ConfigPath = string;

export type Cli_Commands_DatabaseContent_GetDatabaseSettings_Returns_FallbackUrl = string | undefined;

export type Cli_Commands_DatabaseContent_GetDatabaseSettings_Returns_RootPage = boolean;

export type Cli_Commands_DatabaseContent_GetDatabaseSettings_Returns = Promise<{
  fallback_url: Cli_Commands_DatabaseContent_GetDatabaseSettings_Returns_FallbackUrl;
  root_page: Cli_Commands_DatabaseContent_GetDatabaseSettings_Returns_RootPage;
}>;

export type Cli_Commands_DatabaseContent_GetDatabaseSettings_Result = Shared_WorkerApiResult & {};

export type Cli_Commands_DatabaseContent_GetDatabaseSettings_Body = unknown;

export type Cli_Commands_DatabaseContent_GetDatabaseSettings_Settings = unknown;

export type Cli_Commands_DatabaseContent_GetDatabaseSettings_FallbackUrl = string | undefined;

/**
 * CLI - Commands - Database Content - Is Kept Value.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseContent_IsKeptValue_Value = string;

export type Cli_Commands_DatabaseContent_IsKeptValue_Returns = boolean;

/**
 * CLI - Commands - Database Content - List Database Links.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseContent_ListDatabaseLinks_ConfigPath = string;

export type Cli_Commands_DatabaseContent_ListDatabaseLinks_Returns = Promise<Shared_DatabaseLink[]>;

export type Cli_Commands_DatabaseContent_ListDatabaseLinks_Result = Shared_WorkerApiResult & {};

export type Cli_Commands_DatabaseContent_ListDatabaseLinks_Body = unknown;

export type Cli_Commands_DatabaseContent_ListDatabaseLinks_Rows = unknown;

/**
 * CLI - Commands - Database Content - List Database Trackers.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseContent_ListDatabaseTrackers_ConfigPath = string;

export type Cli_Commands_DatabaseContent_ListDatabaseTrackers_Returns = Promise<Shared_DatabaseTracker[]>;

export type Cli_Commands_DatabaseContent_ListDatabaseTrackers_Result = Shared_WorkerApiResult & {};

export type Cli_Commands_DatabaseContent_ListDatabaseTrackers_Body = unknown;

export type Cli_Commands_DatabaseContent_ListDatabaseTrackers_Rows = unknown;

/**
 * CLI - Commands - Database Content - Read Field.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseContent_ReadField_Body = unknown;

export type Cli_Commands_DatabaseContent_ReadField_Name = string;

export type Cli_Commands_DatabaseContent_ReadField_Returns = string | undefined;

export type Cli_Commands_DatabaseContent_ReadField_Value = unknown;

/**
 * CLI - Commands - Database Content - Recover CLI Token.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseContent_RecoverCliToken_ConfigPath = string;

export type Cli_Commands_DatabaseContent_RecoverCliToken_Problem = string;

export type Cli_Commands_DatabaseContent_RecoverCliToken_Returns = Promise<Shared_CliAccessToken>;

export type Cli_Commands_DatabaseContent_RecoverCliToken_Answer_Create = boolean | undefined;

export type Cli_Commands_DatabaseContent_RecoverCliToken_Answer = {
  create: Cli_Commands_DatabaseContent_RecoverCliToken_Answer_Create;
};

/**
 * CLI - Commands - Database Content - Remove Database Link.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseContent_RemoveDatabaseLink_ConfigPath = string;

export type Cli_Commands_DatabaseContent_RemoveDatabaseLink_Link = Shared_DatabaseLink & {};

export type Cli_Commands_DatabaseContent_RemoveDatabaseLink_Returns = Promise<boolean>;

export type Cli_Commands_DatabaseContent_RemoveDatabaseLink_Result = Shared_WorkerApiResult & {};

export type Cli_Commands_DatabaseContent_RemoveDatabaseLink_Current = Shared_DatabaseLink | undefined;

/**
 * CLI - Commands - Database Content - Remove Database Tracker.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseContent_RemoveDatabaseTracker_ConfigPath = string;

export type Cli_Commands_DatabaseContent_RemoveDatabaseTracker_Tracker = Shared_DatabaseTracker & {};

export type Cli_Commands_DatabaseContent_RemoveDatabaseTracker_Returns = Promise<boolean>;

export type Cli_Commands_DatabaseContent_RemoveDatabaseTracker_Result = Shared_WorkerApiResult & {};

export type Cli_Commands_DatabaseContent_RemoveDatabaseTracker_Current = Shared_DatabaseTracker | undefined;

/**
 * CLI - Commands - Database Content - Require Success.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseContent_RequireSuccess_Result = Shared_WorkerApiResult & {};

export type Cli_Commands_DatabaseContent_RequireSuccess_Missing = string;

export type Cli_Commands_DatabaseContent_RequireSuccess_Taken = string;

export type Cli_Commands_DatabaseContent_RequireSuccess_ConfigPath = string;

export type Cli_Commands_DatabaseContent_RequireSuccess_Returns = void;

/**
 * CLI - Commands - Database Content - Require Worker Reached.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseContent_RequireWorkerReached_Result = Shared_WorkerApiResult & {};

export type Cli_Commands_DatabaseContent_RequireWorkerReached_Returns = Shared_WorkerApiResult;

/**
 * CLI - Commands - Database Content - Set Database Settings.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseContent_SetDatabaseSettings_ConfigPath = string;

export type Cli_Commands_DatabaseContent_SetDatabaseSettings_Updates_FallbackUrl = string | null;

export type Cli_Commands_DatabaseContent_SetDatabaseSettings_Updates_RootPage = boolean;

export type Cli_Commands_DatabaseContent_SetDatabaseSettings_Updates = {
  fallback_url?: Cli_Commands_DatabaseContent_SetDatabaseSettings_Updates_FallbackUrl;
  root_page?: Cli_Commands_DatabaseContent_SetDatabaseSettings_Updates_RootPage;
};

export type Cli_Commands_DatabaseContent_SetDatabaseSettings_Returns = Promise<void>;

export type Cli_Commands_DatabaseContent_SetDatabaseSettings_Result = Shared_WorkerApiResult & {};

/**
 * CLI - Commands - Database Content - Show Current Link.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseContent_ShowCurrentLink_Link = Shared_DatabaseLink | undefined;

export type Cli_Commands_DatabaseContent_ShowCurrentLink_Returns = void;

/**
 * CLI - Commands - Database Content - Show Current Tracker.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseContent_ShowCurrentTracker_Tracker = Shared_DatabaseTracker | undefined;

export type Cli_Commands_DatabaseContent_ShowCurrentTracker_Returns = void;

/**
 * CLI - Commands - Database Content - Spend Recovery.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseContent_SpendRecovery_ConfigPath = string;

export type Cli_Commands_DatabaseContent_SpendRecovery_Problem = string;

export type Cli_Commands_DatabaseContent_SpendRecovery_Returns = Promise<Shared_CliAccessToken>;

export type Cli_Commands_DatabaseContent_SpendRecovery_Token = Shared_CliAccessToken & {};

/**
 * CLI - Commands - Database Content - Start Worker Command.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseContent_StartWorkerCommand_Returns = void;

/**
 * CLI - Commands - Database Content - To Database Link.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseContent_ToDatabaseLink_Row = unknown;

export type Cli_Commands_DatabaseContent_ToDatabaseLink_Returns = Shared_DatabaseLink & {};

/**
 * CLI - Commands - Database Content - To Database Tracker.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseContent_ToDatabaseTracker_Row = unknown;

export type Cli_Commands_DatabaseContent_ToDatabaseTracker_Returns = Shared_DatabaseTracker & {};

export type Cli_Commands_DatabaseContent_ToDatabaseTracker_Tracker = Record<string, unknown>;

export type Cli_Commands_DatabaseContent_ToDatabaseTracker_Field = string;

export type Cli_Commands_DatabaseContent_ToDatabaseTracker_Value = unknown;

export type Cli_Commands_DatabaseContent_ToDatabaseTracker_Hint = string | undefined;
