import type { Command } from 'commander';

import type { Shared_ContentLinkOptions, Shared_ContentTrackerOptions, Shared_WorkerFolderMigration } from '../shared.d.ts';
import type { Cli_Commands_Validate_ValidateConfig_Returns } from './commands/validate.d.ts';

/**
 * CLI - Index.
 *
 * @since 2.0.0
 */
export type Cli_Index_Program = Command;

/**
 * CLI - Index - Create Program.
 *
 * @since UNRELEASED
 */
export type Cli_Index_CreateProgram_Returns = Command;

export type Cli_Index_CreateProgram_CliProgram = Command;

export type Cli_Index_CreateProgram_WorkerCommand = Command;

export type Cli_Index_CreateProgram_Folders = string[];

export type Cli_Index_CreateProgram_ListActiveDir = string | undefined;

export type Cli_Index_CreateProgram_Current = boolean;

export type Cli_Index_CreateProgram_CurrentNote = string;

export type Cli_Index_CreateProgram_CreateName = string;

export type Cli_Index_CreateProgram_CreatedConfigPath = string;

export type Cli_Index_CreateProgram_MigrateTarget = string | undefined;

export type Cli_Index_CreateProgram_TargetFolder = string;

export type Cli_Index_CreateProgram_MigrateResult = Shared_WorkerFolderMigration & {};

export type Cli_Index_CreateProgram_OldName = string;

export type Cli_Index_CreateProgram_NewName = string;

export type Cli_Index_CreateProgram_NewDir = string;

export type Cli_Index_CreateProgram_DeleteName = string;

export type Cli_Index_CreateProgram_DeleteOptions = Record<string, unknown>;

export type Cli_Index_CreateProgram_TargetDir = string;

export type Cli_Index_CreateProgram_Confirmed = boolean;

export type Cli_Index_CreateProgram_DeleteActiveDir = string | undefined;

export type Cli_Index_CreateProgram_InUse = boolean;

export type Cli_Index_CreateProgram_CancelState_Cancelled = boolean;

export type Cli_Index_CreateProgram_CancelState = {
  cancelled: Cli_Index_CreateProgram_CancelState_Cancelled;
};

export type Cli_Index_CreateProgram_Answer = Record<string, unknown>;

export type Cli_Index_CreateProgram_AccessCommand = Command;

export type Cli_Index_CreateProgram_AddUsername = string;

export type Cli_Index_CreateProgram_AddOptions_Config = string | undefined;

export type Cli_Index_CreateProgram_AddOptions_Format = string | undefined;

export type Cli_Index_CreateProgram_AddOptions_Role = string | undefined;

export type Cli_Index_CreateProgram_AddOptions_Worker = string | undefined;

export type Cli_Index_CreateProgram_AddOptions = {
  config?: Cli_Index_CreateProgram_AddOptions_Config;
  format: Cli_Index_CreateProgram_AddOptions_Format;
  role: Cli_Index_CreateProgram_AddOptions_Role;
  worker?: Cli_Index_CreateProgram_AddOptions_Worker;
};

export type Cli_Index_CreateProgram_AddConfigPath = string;

export type Cli_Index_CreateProgram_AddedUser_Username = string;

export type Cli_Index_CreateProgram_AddedUser_AccessKey = string;

export type Cli_Index_CreateProgram_AddedUser = {
  username: Cli_Index_CreateProgram_AddedUser_Username;
  access_key: Cli_Index_CreateProgram_AddedUser_AccessKey;
};

export type Cli_Index_CreateProgram_AddWorkerUrl = string;

export type Cli_Index_CreateProgram_ListConfigPath = string;

export type Cli_Index_CreateProgram_RotateUsername = string;

export type Cli_Index_CreateProgram_RotateOptions_Config = string | undefined;

export type Cli_Index_CreateProgram_RotateOptions_Format = string | undefined;

export type Cli_Index_CreateProgram_RotateOptions_Worker = string | undefined;

export type Cli_Index_CreateProgram_RotateOptions = {
  config?: Cli_Index_CreateProgram_RotateOptions_Config;
  format: Cli_Index_CreateProgram_RotateOptions_Format;
  worker?: Cli_Index_CreateProgram_RotateOptions_Worker;
};

export type Cli_Index_CreateProgram_RotateConfigPath = string;

export type Cli_Index_CreateProgram_RotatedUser_Username = string;

export type Cli_Index_CreateProgram_RotatedUser_AccessKey = string;

export type Cli_Index_CreateProgram_RotatedUser = {
  username: Cli_Index_CreateProgram_RotatedUser_Username;
  access_key: Cli_Index_CreateProgram_RotatedUser_AccessKey;
};

export type Cli_Index_CreateProgram_RotatedAddWorkerUrl = string;

export type Cli_Index_CreateProgram_QrUsername = string;

export type Cli_Index_CreateProgram_QrConfigPath = string;

export type Cli_Index_CreateProgram_QrAddWorkerUrl = string;

export type Cli_Index_CreateProgram_RemoveUsername = string;

export type Cli_Index_CreateProgram_RemoveConfigPath = string;

export type Cli_Index_CreateProgram_DatabaseCommand = Command;

export type Cli_Index_CreateProgram_ExportOptions_Config = string | undefined;

export type Cli_Index_CreateProgram_ExportOptions_File = string | undefined;

export type Cli_Index_CreateProgram_ExportOptions_Worker = string | undefined;

export type Cli_Index_CreateProgram_ExportOptions = {
  config?: Cli_Index_CreateProgram_ExportOptions_Config;
  file: Cli_Index_CreateProgram_ExportOptions_File;
  worker?: Cli_Index_CreateProgram_ExportOptions_Worker;
};

export type Cli_Index_CreateProgram_RestoreOptions_At = string | undefined;

export type Cli_Index_CreateProgram_RestoreOptions_Cancel = boolean | undefined;

export type Cli_Index_CreateProgram_RestoreOptions_Config = string | undefined;

export type Cli_Index_CreateProgram_RestoreOptions_Worker = string | undefined;

export type Cli_Index_CreateProgram_RestoreOptions = {
  at: Cli_Index_CreateProgram_RestoreOptions_At;
  cancel: Cli_Index_CreateProgram_RestoreOptions_Cancel;
  config?: Cli_Index_CreateProgram_RestoreOptions_Config;
  worker?: Cli_Index_CreateProgram_RestoreOptions_Worker;
};

export type Cli_Index_CreateProgram_LinksCommand = Command;

export type Cli_Index_CreateProgram_AddShortcode = string;

export type Cli_Index_CreateProgram_AddLinkOptions = Shared_ContentLinkOptions & Record<string, unknown>;

export type Cli_Index_CreateProgram_EditShortcode = string;

export type Cli_Index_CreateProgram_EditLinkOptions = Shared_ContentLinkOptions & Record<string, unknown>;

export type Cli_Index_CreateProgram_TypedShortcode = string;

export type Cli_Index_CreateProgram_TrackersCommand = Command;

export type Cli_Index_CreateProgram_NotifierCommand = Command;

export type Cli_Index_CreateProgram_TrackerName = string;

export type Cli_Index_CreateProgram_TrackerOptions = Shared_ContentTrackerOptions & Record<string, unknown>;

export type Cli_Index_CreateProgram_TrackerConfigPath = string;

export type Cli_Index_CreateProgram_TypedName = string;

export type Cli_Index_CreateProgram_ValidateOptions = Record<string, unknown>;

export type Cli_Index_CreateProgram_ValidateConfigPath = string;

export type Cli_Index_CreateProgram_Result_Valid = Cli_Commands_Validate_ValidateConfig_Returns['valid'];

export type Cli_Index_CreateProgram_Result_Errors = Cli_Commands_Validate_ValidateConfig_Returns['errors'];

export type Cli_Index_CreateProgram_Result = {
  valid: Cli_Index_CreateProgram_Result_Valid;
  errors: Cli_Index_CreateProgram_Result_Errors;
};

export type Cli_Index_CreateProgram_GenerateOptions = Record<string, unknown>;

export type Cli_Index_CreateProgram_GenerateConfigPath = string;

export type Cli_Index_CreateProgram_DeployOptions = Record<string, unknown>;

export type Cli_Index_CreateProgram_DeployConfigPath = string;

/**
 * CLI - Index - Is Database Mode.
 *
 * @since UNRELEASED
 */
export type Cli_Index_IsDatabaseMode_ConfigPath = string;

export type Cli_Index_IsDatabaseMode_Returns = boolean;

/**
 * CLI - Index - Is Direct Execution.
 *
 * @since UNRELEASED
 */
export type Cli_Index_IsDirectExecution_Returns = boolean;

export type Cli_Index_IsDirectExecution_ModuleRealPath = string;

export type Cli_Index_IsDirectExecution_EntryRealPath = string;

/**
 * CLI - Index - Main.
 *
 * @since 2.0.0
 */
export type Cli_Index_Main_Argv = string[];

export type Cli_Index_Main_Returns = Promise<void>;

export type Cli_Index_Main_ConfigDirs = string[];

export type Cli_Index_Main_CliProgram = Command;

/**
 * CLI - Index - Resolve Command Config.
 *
 * @since UNRELEASED
 */
export type Cli_Index_ResolveCommandConfig_Options = Record<string, unknown>;

export type Cli_Index_ResolveCommandConfig_Returns = string;

export type Cli_Index_ResolveCommandConfig_ExplicitConfig = string | undefined;

export type Cli_Index_ResolveCommandConfig_WorkerFolder = string | undefined;

export type Cli_Index_ResolveCommandConfig_ConfigPath = string;

export type Cli_Index_ResolveCommandConfig_ConfigDirCount = number;

export type Cli_Index_ResolveCommandConfig_FolderName = string | undefined;

/**
 * CLI - Index - Run Action.
 *
 * @since UNRELEASED
 */
export type Cli_Index_RunAction_Action = () => Promise<void>;

export type Cli_Index_RunAction_Returns = Promise<void>;
