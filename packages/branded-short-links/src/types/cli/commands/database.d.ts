import type {
  Lib_Schema_AppAccessUserConfig,
  Lib_Schema_Config,
  Lib_Schema_DatabaseConfig,
  Lib_Schema_SettingsConfig,
} from '../../lib/schema.d.ts';
import type {
  Shared_CloudflareD1CreateOutcome,
  Shared_CloudflareD1Database,
  Shared_CloudflareD1Result,
  Shared_CloudflareTarget,
  Shared_ContentSnapshot,
  Shared_DatabaseConnection,
  Shared_DatabaseNames,
  Shared_DatabaseRemote,
  Shared_DatabaseState,
  Shared_DatabaseToken,
  Shared_LocatedDatabase,
  Shared_LocatedDatabases,
  Shared_OpenedDatabaseMode,
} from '../../shared.d.ts';

/**
 * CLI - Commands - Database - Database Limit Message.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Database_DatabaseLimitMessage = string;

export type Cli_Commands_Database_DeployFailedMessage = string;

export type Cli_Commands_Database_NonInteractiveMessage = string;

export type Cli_Commands_Database_PepperEnvKey = string;

/**
 * CLI - Commands - Database - Deploy Failed Message.
 *
 * @since UNRELEASED
 */

/**
 * CLI - Commands - Database - Non Interactive Message.
 *
 * @since UNRELEASED
 */

/**
 * CLI - Commands - Database - Pepper Env Key.
 *
 * @since UNRELEASED
 */

/**
 * CLI - Commands - Database - Ask To Continue.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Database_AskToContinue_Returns = Promise<boolean>;

export type Cli_Commands_Database_AskToContinue_Answer_Proceed = boolean | undefined;

export type Cli_Commands_Database_AskToContinue_Answer = {
  proceed: Cli_Commands_Database_AskToContinue_Answer_Proceed;
};

/**
 * CLI - Commands - Database - Build Admin Name Question.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Database_BuildAdminNameQuestion_TakenNames = string[];

export type Cli_Commands_Database_BuildAdminNameQuestion_Returns_Type = 'text';

export type Cli_Commands_Database_BuildAdminNameQuestion_Returns_Name = 'adminName';

export type Cli_Commands_Database_BuildAdminNameQuestion_Returns_Message = string;

export type Cli_Commands_Database_BuildAdminNameQuestion_Returns_Validate = (value: unknown) => string | true;

export type Cli_Commands_Database_BuildAdminNameQuestion_Returns = {
  type: Cli_Commands_Database_BuildAdminNameQuestion_Returns_Type;
  name: Cli_Commands_Database_BuildAdminNameQuestion_Returns_Name;
  message: Cli_Commands_Database_BuildAdminNameQuestion_Returns_Message;
  validate: Cli_Commands_Database_BuildAdminNameQuestion_Returns_Validate;
};

/**
 * CLI - Commands - Database - Check Admin Name.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Database_CheckAdminName_Value = unknown;

export type Cli_Commands_Database_CheckAdminName_TakenNames = string[];

export type Cli_Commands_Database_CheckAdminName_Returns = string | true;

export type Cli_Commands_Database_CheckAdminName_NormalizedName = string;

/**
 * CLI - Commands - Database - Connect.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Database_Connect_Settings = Lib_Schema_SettingsConfig;

export type Cli_Commands_Database_Connect_Interactive = boolean;

export type Cli_Commands_Database_Connect_ConfigPath = string;

export type Cli_Commands_Database_Connect_NeedsHost = boolean;

export type Cli_Commands_Database_Connect_Returns = Promise<Shared_DatabaseConnection>;

export type Cli_Commands_Database_Connect_Token = string;

export type Cli_Commands_Database_Connect_Target = Shared_CloudflareTarget;

/**
 * CLI - Commands - Database - Count Token Rows.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Database_CountTokenRows_Remote = Shared_DatabaseRemote & {};

export type Cli_Commands_Database_CountTokenRows_AuthId = string;

export type Cli_Commands_Database_CountTokenRows_Returns = Promise<number>;

export type Cli_Commands_Database_CountTokenRows_Results = Shared_CloudflareD1Result[];

export type Cli_Commands_Database_CountTokenRows_Row = Record<string, unknown> | undefined;

/**
 * CLI - Commands - Database - Delete Database.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Database_DeleteDatabase_Remote = Shared_DatabaseRemote & {};

export type Cli_Commands_Database_DeleteDatabase_Database = Shared_LocatedDatabase & {};

export type Cli_Commands_Database_DeleteDatabase_Returns = Promise<void>;

export type Cli_Commands_Database_DeleteDatabase_Outcome = 'deleted' | 'missing';

/**
 * CLI - Commands - Database - Delete Databases.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Database_DeleteDatabases_ConfigPath = string;

export type Cli_Commands_Database_DeleteDatabases_Returns = Promise<void>;

export type Cli_Commands_Database_DeleteDatabases_Settings = Lib_Schema_SettingsConfig & {};

export type Cli_Commands_Database_DeleteDatabases_WorkerName = string;

export type Cli_Commands_Database_DeleteDatabases_Connection = Shared_DatabaseConnection & {};

export type Cli_Commands_Database_DeleteDatabases_Databases = Shared_LocatedDatabases & {};

export type Cli_Commands_Database_DeleteDatabases_Found = Shared_LocatedDatabase[];

export type Cli_Commands_Database_DeleteDatabases_BoundIds = string[];

export type Cli_Commands_Database_DeleteDatabases_Answer_WorkerName = string | undefined;

export type Cli_Commands_Database_DeleteDatabases_Answer = {
  workerName: Cli_Commands_Database_DeleteDatabases_Answer_WorkerName;
};

export type Cli_Commands_Database_DeleteDatabases_OperationId = string;

/**
 * CLI - Commands - Database - Deploy Database Mode.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Database_DeployDatabaseMode_ConfigPath = string;

export type Cli_Commands_Database_DeployDatabaseMode_Token = string;

export type Cli_Commands_Database_DeployDatabaseMode_Interactive = boolean;

export type Cli_Commands_Database_DeployDatabaseMode_Returns = Promise<void>;

export type Cli_Commands_Database_DeployDatabaseMode_Config = Lib_Schema_DatabaseConfig & {};

export type Cli_Commands_Database_DeployDatabaseMode_Settings = Lib_Schema_DatabaseConfig['settings'];

export type Cli_Commands_Database_DeployDatabaseMode_Target = Shared_CloudflareTarget;

export type Cli_Commands_Database_DeployDatabaseMode_Remote = Shared_DatabaseRemote & {};

export type Cli_Commands_Database_DeployDatabaseMode_Databases = Shared_LocatedDatabases & {};

export type Cli_Commands_Database_DeployDatabaseMode_Content = Shared_LocatedDatabase | undefined;

export type Cli_Commands_Database_DeployDatabaseMode_Auth = Shared_LocatedDatabase | undefined;

export type Cli_Commands_Database_DeployDatabaseMode_OperationId = string;

export type Cli_Commands_Database_DeployDatabaseMode_Pepper = string | undefined;

export type Cli_Commands_Database_DeployDatabaseMode_PepperCheck = string | undefined;

export type Cli_Commands_Database_DeployDatabaseMode_SecretNames = string[];

export type Cli_Commands_Database_DeployDatabaseMode_SecretDeferred = boolean;

export type Cli_Commands_Database_DeployDatabaseMode_WranglerTomlPath = string;

export type Cli_Commands_Database_DeployDatabaseMode_Outcome = 'failed' | 'published' | 'unknown';

export type Cli_Commands_Database_DeployDatabaseMode_PublicHost = string;

/**
 * CLI - Commands - Database - Disable Database.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Database_DisableDatabase_ConfigPath = string;

export type Cli_Commands_Database_DisableDatabase_Returns = Promise<void>;

export type Cli_Commands_Database_DisableDatabase_Raw = unknown;

export type Cli_Commands_Database_DisableDatabase_DatabaseConfig = Lib_Schema_DatabaseConfig & {};

export type Cli_Commands_Database_DisableDatabase_Settings = Lib_Schema_DatabaseConfig['settings'];

export type Cli_Commands_Database_DisableDatabase_Connection = Shared_DatabaseConnection & {};

export type Cli_Commands_Database_DisableDatabase_Remote = Shared_DatabaseRemote & {};

export type Cli_Commands_Database_DisableDatabase_Databases = Shared_LocatedDatabases & {};

export type Cli_Commands_Database_DisableDatabase_Content = Shared_LocatedDatabase | undefined;

export type Cli_Commands_Database_DisableDatabase_Auth = Shared_LocatedDatabase | undefined;

export type Cli_Commands_Database_DisableDatabase_ListedTokens = Shared_DatabaseToken[];

export type Cli_Commands_Database_DisableDatabase_OperationId = string;

export type Cli_Commands_Database_DisableDatabase_BackupPath = string | undefined;

export type Cli_Commands_Database_DisableDatabase_Paused = boolean;

export type Cli_Commands_Database_DisableDatabase_PublishAttempted = boolean;

export type Cli_Commands_Database_DisableDatabase_Snapshot = Shared_ContentSnapshot & {};

export type Cli_Commands_Database_DisableDatabase_Tokens = Shared_DatabaseToken[];

export type Cli_Commands_Database_DisableDatabase_Today = string;

export type Cli_Commands_Database_DisableDatabase_Users = Lib_Schema_AppAccessUserConfig[] & {};

export type Cli_Commands_Database_DisableDatabase_ConfigModeConfig = Lib_Schema_Config & {};

export type Cli_Commands_Database_DisableDatabase_WranglerTomlPath = string;

export type Cli_Commands_Database_DisableDatabase_Outcome = 'failed' | 'published' | 'unknown';

/**
 * CLI - Commands - Database - Enable Database.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Database_EnableDatabase_ConfigPath = string;

export type Cli_Commands_Database_EnableDatabase_Returns = Promise<void>;

export type Cli_Commands_Database_EnableDatabase_Validation_Valid = boolean;

export type Cli_Commands_Database_EnableDatabase_Validation_Errors = string[];

export type Cli_Commands_Database_EnableDatabase_Validation = {
  valid: Cli_Commands_Database_EnableDatabase_Validation_Valid;
  errors: Cli_Commands_Database_EnableDatabase_Validation_Errors;
};

export type Cli_Commands_Database_EnableDatabase_Config = Lib_Schema_Config & {};

export type Cli_Commands_Database_EnableDatabase_Settings = Lib_Schema_SettingsConfig & {};

export type Cli_Commands_Database_EnableDatabase_Users = Lib_Schema_AppAccessUserConfig[] & {};

export type Cli_Commands_Database_EnableDatabase_ShortKeyUsers = Lib_Schema_AppAccessUserConfig[] & {};

export type Cli_Commands_Database_EnableDatabase_Connection = Shared_DatabaseConnection & {};

export type Cli_Commands_Database_EnableDatabase_Remote = Shared_DatabaseRemote & {};

export type Cli_Commands_Database_EnableDatabase_Existing = Shared_LocatedDatabases & {};

export type Cli_Commands_Database_EnableDatabase_EnableDone = boolean;

export type Cli_Commands_Database_EnableDatabase_UsedBefore = boolean;

export type Cli_Commands_Database_EnableDatabase_PendingQrNames = string[];

export type Cli_Commands_Database_EnableDatabase_ReissuedUsers = Lib_Schema_AppAccessUserConfig[] & {};

export type Cli_Commands_Database_EnableDatabase_ChangingNames = string[];

export type Cli_Commands_Database_EnableDatabase_AdminName = string | undefined;

export type Cli_Commands_Database_EnableDatabase_AdminAnswer_AdminName = string | undefined;

export type Cli_Commands_Database_EnableDatabase_AdminAnswer = {
  adminName: Cli_Commands_Database_EnableDatabase_AdminAnswer_AdminName;
};

export type Cli_Commands_Database_EnableDatabase_Content = Shared_LocatedDatabase & {};

export type Cli_Commands_Database_EnableDatabase_Auth = Shared_LocatedDatabase & {};

export type Cli_Commands_Database_EnableDatabase_OperationId = string;

export type Cli_Commands_Database_EnableDatabase_BackupPath = string | undefined;

export type Cli_Commands_Database_EnableDatabase_PublishAttempted = boolean;

export type Cli_Commands_Database_EnableDatabase_Pepper = string;

export type Cli_Commands_Database_EnableDatabase_SecretDeferred = boolean;

export type Cli_Commands_Database_EnableDatabase_Now = number;

export type Cli_Commands_Database_EnableDatabase_Today = string;

export type Cli_Commands_Database_EnableDatabase_ReplacedUsers_Item_Username = string;

export type Cli_Commands_Database_EnableDatabase_ReplacedUsers_Item_OldKey = string;

export type Cli_Commands_Database_EnableDatabase_ReplacedUsers_Item_NewKey = string;

export type Cli_Commands_Database_EnableDatabase_ReplacedUsers_Item = {
  username: Cli_Commands_Database_EnableDatabase_ReplacedUsers_Item_Username;
  oldKey: Cli_Commands_Database_EnableDatabase_ReplacedUsers_Item_OldKey;
  newKey: Cli_Commands_Database_EnableDatabase_ReplacedUsers_Item_NewKey;
};

export type Cli_Commands_Database_EnableDatabase_ReplacedUsers = Cli_Commands_Database_EnableDatabase_ReplacedUsers_Item[];

export type Cli_Commands_Database_EnableDatabase_NewKeys = Map<string, string>;

export type Cli_Commands_Database_EnableDatabase_ImportedUsers = Lib_Schema_AppAccessUserConfig[] & {};

export type Cli_Commands_Database_EnableDatabase_ReplacedUser = Cli_Commands_Database_EnableDatabase_ReplacedUsers_Item | undefined;

export type Cli_Commands_Database_EnableDatabase_ReissuedKey = string | undefined;

export type Cli_Commands_Database_EnableDatabase_Admin_Id = string;

export type Cli_Commands_Database_EnableDatabase_Admin_Name = string;

export type Cli_Commands_Database_EnableDatabase_Admin_Key = string;

export type Cli_Commands_Database_EnableDatabase_Admin = {
  id: Cli_Commands_Database_EnableDatabase_Admin_Id;
  name: Cli_Commands_Database_EnableDatabase_Admin_Name;
  key: Cli_Commands_Database_EnableDatabase_Admin_Key;
} | undefined;

export type Cli_Commands_Database_EnableDatabase_KeepTokenId = string | undefined;

export type Cli_Commands_Database_EnableDatabase_KeptNames = string[];

export type Cli_Commands_Database_EnableDatabase_CliToken_Id = string;

export type Cli_Commands_Database_EnableDatabase_CliToken_Name = string;

export type Cli_Commands_Database_EnableDatabase_CliToken_Key = string;

export type Cli_Commands_Database_EnableDatabase_CliToken = {
  id: Cli_Commands_Database_EnableDatabase_CliToken_Id;
  name: Cli_Commands_Database_EnableDatabase_CliToken_Name;
  key: Cli_Commands_Database_EnableDatabase_CliToken_Key;
};

export type Cli_Commands_Database_EnableDatabase_WranglerTomlPath = string;

export type Cli_Commands_Database_EnableDatabase_Outcome = 'failed' | 'published' | 'unknown';

/**
 * CLI - Commands - Database - Export Database.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Database_ExportDatabase_ConfigPath = string;

export type Cli_Commands_Database_ExportDatabase_File = string;

export type Cli_Commands_Database_ExportDatabase_Returns = Promise<string>;

export type Cli_Commands_Database_ExportDatabase_Raw = unknown;

export type Cli_Commands_Database_ExportDatabase_Current = Lib_Schema_Config | Lib_Schema_DatabaseConfig;

export type Cli_Commands_Database_ExportDatabase_Settings = Lib_Schema_SettingsConfig & {};

export type Cli_Commands_Database_ExportDatabase_Connection = Shared_DatabaseConnection & {};

export type Cli_Commands_Database_ExportDatabase_Databases = Shared_LocatedDatabases & {};

export type Cli_Commands_Database_ExportDatabase_Snapshot = Shared_ContentSnapshot & {};

export type Cli_Commands_Database_ExportDatabase_Exported = Lib_Schema_Config & {};

export type Cli_Commands_Database_ExportDatabase_Timestamp = string;

export type Cli_Commands_Database_ExportDatabase_ExportPath = string;

/**
 * CLI - Commands - Database - Find Databases.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Database_FindDatabases_Remote = Shared_DatabaseRemote & {};

export type Cli_Commands_Database_FindDatabases_WorkerName = string;

export type Cli_Commands_Database_FindDatabases_AdoptEmpty = boolean;

export type Cli_Commands_Database_FindDatabases_Returns = Promise<Shared_LocatedDatabases>;

export type Cli_Commands_Database_FindDatabases_Names = Shared_DatabaseNames & {};

export type Cli_Commands_Database_FindDatabases_Found = (Shared_CloudflareD1Database | undefined)[];

export type Cli_Commands_Database_FindDatabases_States = (Shared_DatabaseState | undefined)[];

export type Cli_Commands_Database_FindDatabases_Roles = ('auth' | 'content')[];

export type Cli_Commands_Database_FindDatabases_Located = (Shared_LocatedDatabase | undefined)[];

export type Cli_Commands_Database_FindDatabases_State = Shared_DatabaseState | undefined;

export type Cli_Commands_Database_FindDatabases_Role = 'auth' | 'content';

export type Cli_Commands_Database_FindDatabases_Adoptable = boolean;

/**
 * CLI - Commands - Database - Generate Database Mode.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Database_GenerateDatabaseMode_ConfigPath = string;

export type Cli_Commands_Database_GenerateDatabaseMode_Returns = Promise<void>;

export type Cli_Commands_Database_GenerateDatabaseMode_Settings = Lib_Schema_SettingsConfig & {};

export type Cli_Commands_Database_GenerateDatabaseMode_Connection = Shared_DatabaseConnection & {};

export type Cli_Commands_Database_GenerateDatabaseMode_Databases = Shared_LocatedDatabases & {};

/**
 * CLI - Commands - Database - Get Deploy Unknown Message.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Database_GetDeployUnknownMessage_ConfigPath = string;

export type Cli_Commands_Database_GetDeployUnknownMessage_Returns = string;

/**
 * CLI - Commands - Database - Get Missing Databases Message.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Database_GetMissingDatabasesMessage_ConfigPath = string;

export type Cli_Commands_Database_GetMissingDatabasesMessage_Returns = string;

/**
 * CLI - Commands - Database - Get Pepper Mismatch Message.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Database_GetPepperMismatchMessage_ConfigPath = string;

export type Cli_Commands_Database_GetPepperMismatchMessage_Returns = string;

/**
 * CLI - Commands - Database - Migrate.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Database_Migrate_AccountId = string;

export type Cli_Commands_Database_Migrate_Role = 'auth' | 'content';

export type Cli_Commands_Database_Migrate_Name = string;

export type Cli_Commands_Database_Migrate_DatabaseId = string;

export type Cli_Commands_Database_Migrate_Token = string | undefined;

export type Cli_Commands_Database_Migrate_Returns = void;

/**
 * CLI - Commands - Database - Open Database Mode.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Database_OpenDatabaseMode_ConfigPath = string;

export type Cli_Commands_Database_OpenDatabaseMode_Interactive = boolean;

export type Cli_Commands_Database_OpenDatabaseMode_NeedsHost = boolean;

export type Cli_Commands_Database_OpenDatabaseMode_Returns = Promise<Shared_OpenedDatabaseMode>;

export type Cli_Commands_Database_OpenDatabaseMode_Raw = unknown;

export type Cli_Commands_Database_OpenDatabaseMode_Settings = Shared_OpenedDatabaseMode['settings'];

export type Cli_Commands_Database_OpenDatabaseMode_Connection = Shared_DatabaseConnection & {};

export type Cli_Commands_Database_OpenDatabaseMode_Databases = Shared_LocatedDatabases & {};

/**
 * CLI - Commands - Database - Parse Pending Qr Names.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Database_ParsePendingQrNames_Value = string | undefined;

export type Cli_Commands_Database_ParsePendingQrNames_Returns = string[];

export type Cli_Commands_Database_ParsePendingQrNames_Parsed = unknown;

/**
 * CLI - Commands - Database - Prepare Database.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Database_PrepareDatabase_Remote = Shared_DatabaseRemote & {};

export type Cli_Commands_Database_PrepareDatabase_Role = 'auth' | 'content';

export type Cli_Commands_Database_PrepareDatabase_WorkerName = string;

export type Cli_Commands_Database_PrepareDatabase_Existing = Shared_LocatedDatabase | undefined;

export type Cli_Commands_Database_PrepareDatabase_Returns = Promise<Shared_LocatedDatabase>;

export type Cli_Commands_Database_PrepareDatabase_Name = string;

export type Cli_Commands_Database_PrepareDatabase_Created = Shared_CloudflareD1CreateOutcome & {};

/**
 * CLI - Commands - Database - Read Settings.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Database_ReadSettings_ConfigPath = string;

export type Cli_Commands_Database_ReadSettings_Returns = Lib_Schema_SettingsConfig & {};

export type Cli_Commands_Database_ReadSettings_Raw = unknown;

/**
 * CLI - Commands - Database - Reissue Pending Qr Codes.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Database_ReissuePendingQrCodes_ConfigPath = string;

export type Cli_Commands_Database_ReissuePendingQrCodes_Remote = Shared_DatabaseRemote & {};

export type Cli_Commands_Database_ReissuePendingQrCodes_Auth = Shared_LocatedDatabase & {};

export type Cli_Commands_Database_ReissuePendingQrCodes_OperationId = string;

export type Cli_Commands_Database_ReissuePendingQrCodes_Pepper = string;

export type Cli_Commands_Database_ReissuePendingQrCodes_PublicHost = string;

export type Cli_Commands_Database_ReissuePendingQrCodes_Returns = Promise<void>;

export type Cli_Commands_Database_ReissuePendingQrCodes_Meta = Record<string, string>;

export type Cli_Commands_Database_ReissuePendingQrCodes_PendingQrNames = string[];

export type Cli_Commands_Database_ReissuePendingQrCodes_Needs = string;

export type Cli_Commands_Database_ReissuePendingQrCodes_Pronoun = string;

export type Cli_Commands_Database_ReissuePendingQrCodes_NewKeys = Map<string, string>;

export type Cli_Commands_Database_ReissuePendingQrCodes_PendingNames = string[];

export type Cli_Commands_Database_ReissuePendingQrCodes_Results = Shared_CloudflareD1Result[];

/**
 * CLI - Commands - Database - Require Pepper.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Database_RequirePepper_PepperCheck = string | undefined;

export type Cli_Commands_Database_RequirePepper_Returns = string;

export type Cli_Commands_Database_RequirePepper_ConfigPath = string;

export type Cli_Commands_Database_RequirePepper_Pepper = string | undefined;

/**
 * CLI - Commands - Database - Resolve Pepper.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Database_ResolvePepper_Remote = Shared_DatabaseRemote & {};

export type Cli_Commands_Database_ResolvePepper_AuthId = string;

export type Cli_Commands_Database_ResolvePepper_OperationId = string;

export type Cli_Commands_Database_ResolvePepper_Returns = Promise<string>;

export type Cli_Commands_Database_ResolvePepper_ConfigPath = string;

export type Cli_Commands_Database_ResolvePepper_ConfigDir = string;

export type Cli_Commands_Database_ResolvePepper_State = Shared_DatabaseState & {};

export type Cli_Commands_Database_ResolvePepper_PepperCheck = string | undefined;

export type Cli_Commands_Database_ResolvePepper_EnvPepper = string | undefined;

export type Cli_Commands_Database_ResolvePepper_Pepper = string;

/**
 * CLI - Commands - Database - Set Content Pause.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Database_SetContentPause_Remote = Shared_DatabaseRemote & {};

export type Cli_Commands_Database_SetContentPause_ContentId = string;

export type Cli_Commands_Database_SetContentPause_Reason = 'disable' | 'restore' | undefined;

export type Cli_Commands_Database_SetContentPause_Returns = Promise<void>;

/**
 * CLI - Commands - Database - Upload Pepper.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Database_UploadPepper_Remote = Shared_DatabaseRemote & {};

export type Cli_Commands_Database_UploadPepper_WorkerName = string;

export type Cli_Commands_Database_UploadPepper_Pepper = string;

export type Cli_Commands_Database_UploadPepper_Returns = Promise<boolean>;

export type Cli_Commands_Database_UploadPepper_Outcome = 'missing_worker' | 'saved';
