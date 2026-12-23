import type { Stats } from 'node:fs';

import type {
  Lib_Schema_AppAccessUserConfig,
  Lib_Schema_Config,
  Lib_Schema_DatabaseConfig,
} from '../../lib/schema.d.ts';
import type { Shared_WorkerFolderMigration } from '../../shared.d.ts';

/**
 * CLI - Commands - Config IO.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ConfigIo_StaleTempFileAge = number;

export type Cli_Commands_ConfigIo_PairedConfigEntries = string[];

export type Cli_Commands_ConfigIo_TrackedWorkerEnvValues_Entry_LoadedValue = string;

export type Cli_Commands_ConfigIo_TrackedWorkerEnvValues_Entry_OriginalValue = string | undefined;

export type Cli_Commands_ConfigIo_TrackedWorkerEnvValues_Entry = {
  loadedValue: Cli_Commands_ConfigIo_TrackedWorkerEnvValues_Entry_LoadedValue;
  originalValue: Cli_Commands_ConfigIo_TrackedWorkerEnvValues_Entry_OriginalValue;
};

export type Cli_Commands_ConfigIo_TrackedWorkerEnvValues = Map<string, Cli_Commands_ConfigIo_TrackedWorkerEnvValues_Entry>;

/**
 * CLI - Commands - Config IO - Create Worker Folder.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ConfigIo_CreateWorkerFolder_FolderName = string;

export type Cli_Commands_ConfigIo_CreateWorkerFolder_Returns = string;

export type Cli_Commands_ConfigIo_CreateWorkerFolder_PlannedDir = string;

export type Cli_Commands_ConfigIo_CreateWorkerFolder_RootExisted = boolean;

export type Cli_Commands_ConfigIo_CreateWorkerFolder_FolderExisted = boolean;

export type Cli_Commands_ConfigIo_CreateWorkerFolder_FolderDir = string;

export type Cli_Commands_ConfigIo_CreateWorkerFolder_ConfigPath = string;

export type Cli_Commands_ConfigIo_CreateWorkerFolder_SamplePath = string;

export type Cli_Commands_ConfigIo_CreateWorkerFolder_SampleConfig = Lib_Schema_Config & {};

/**
 * CLI - Commands - Config IO - Delete Worker Folder.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ConfigIo_DeleteWorkerFolder_FolderName = string;

export type Cli_Commands_ConfigIo_DeleteWorkerFolder_Returns = void;

/**
 * CLI - Commands - Config IO - Discover Config Dirs.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ConfigIo_DiscoverConfigDirs_Returns = string[];

/**
 * CLI - Commands - Config IO - Find Active Config Dir.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ConfigIo_FindActiveConfigDir_Returns = string | undefined;

/**
 * CLI - Commands - Config IO - Find Node Env Keys.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ConfigIo_FindNodeEnvKeys_EnvFilePath = string;

export type Cli_Commands_ConfigIo_FindNodeEnvKeys_Returns = string[];

export type Cli_Commands_ConfigIo_FindNodeEnvKeys_NodeKeys = string[];

export type Cli_Commands_ConfigIo_FindNodeEnvKeys_Entry_Key = string;

export type Cli_Commands_ConfigIo_FindNodeEnvKeys_Entry_Value = string;

export type Cli_Commands_ConfigIo_FindNodeEnvKeys_Entry = {
  key: Cli_Commands_ConfigIo_FindNodeEnvKeys_Entry_Key;
  value: Cli_Commands_ConfigIo_FindNodeEnvKeys_Entry_Value;
} | undefined;

/**
 * CLI - Commands - Config IO - Get Command Hint.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ConfigIo_GetCommandHint_ConfigPath = string | undefined;

export type Cli_Commands_ConfigIo_GetCommandHint_Command = string;

export type Cli_Commands_ConfigIo_GetCommandHint_Returns = string;

export type Cli_Commands_ConfigIo_GetCommandHint_FolderName = string | undefined;

/**
 * CLI - Commands - Config IO - Get Created Worker Folder Message.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ConfigIo_GetCreatedWorkerFolderMessage_FolderName = string;

export type Cli_Commands_ConfigIo_GetCreatedWorkerFolderMessage_ConfigPath = string;

export type Cli_Commands_ConfigIo_GetCreatedWorkerFolderMessage_Returns = string;

/**
 * CLI - Commands - Config IO - Get Delete Worker Folder Prompt.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ConfigIo_GetDeleteWorkerFolderPrompt_FolderName = string;

export type Cli_Commands_ConfigIo_GetDeleteWorkerFolderPrompt_InUse = boolean;

export type Cli_Commands_ConfigIo_GetDeleteWorkerFolderPrompt_Returns = string;

export type Cli_Commands_ConfigIo_GetDeleteWorkerFolderPrompt_InUseNote = string;

/**
 * CLI - Commands - Config IO - Get Deploy Hint.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ConfigIo_GetDeployHint_ConfigPath = string;

export type Cli_Commands_ConfigIo_GetDeployHint_Returns = string;

/**
 * CLI - Commands - Config IO - Get Loaded Env File Path.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ConfigIo_GetLoadedEnvFilePath_ConfigDir = string;

export type Cli_Commands_ConfigIo_GetLoadedEnvFilePath_Returns = string;

/**
 * CLI - Commands - Config IO - Get Migrate Skipped Message.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ConfigIo_GetMigrateSkippedMessage_Result = Shared_WorkerFolderMigration & {};

export type Cli_Commands_ConfigIo_GetMigrateSkippedMessage_Returns = string;

export type Cli_Commands_ConfigIo_GetMigrateSkippedMessage_LeftNames = string;

/**
 * CLI - Commands - Config IO - Get Worker Folder Name.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ConfigIo_GetWorkerFolderName_ConfigPath = string;

export type Cli_Commands_ConfigIo_GetWorkerFolderName_Returns = string | undefined;

export type Cli_Commands_ConfigIo_GetWorkerFolderName_ConfigRoot = string;

export type Cli_Commands_ConfigIo_GetWorkerFolderName_FolderDir = string;

export type Cli_Commands_ConfigIo_GetWorkerFolderName_FolderName = string;

/**
 * CLI - Commands - Config IO - Has Legacy Root Config.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ConfigIo_HasLegacyRootConfig_Returns = boolean;

export type Cli_Commands_ConfigIo_HasLegacyRootConfig_ConfigDir = string;

/**
 * CLI - Commands - Config IO - Is Entry Taken.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ConfigIo_IsEntryTaken_EntryPath = string;

export type Cli_Commands_ConfigIo_IsEntryTaken_Returns = boolean;

/**
 * CLI - Commands - Config IO - List Worker Folders.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ConfigIo_ListWorkerFolders_Returns = string[];

/**
 * CLI - Commands - Config IO.
 *
 * @since 2.0.0
 */
export type Cli_Commands_ConfigIo_LoadConfig_Returns = unknown;

export type Cli_Commands_ConfigIo_LoadConfig_ConfigPath = string;

export type Cli_Commands_ConfigIo_LoadConfig_RawContent = string;

/**
 * CLI - Commands - Config IO - Load Env For Config.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ConfigIo_LoadEnvForConfig_ConfigDir = string;

export type Cli_Commands_ConfigIo_LoadEnvForConfig_Returns = void;

export type Cli_Commands_ConfigIo_LoadEnvForConfig_PreviousEnv = Map<string, string | undefined>;

export type Cli_Commands_ConfigIo_LoadEnvForConfig_EnvFilePath = string;

export type Cli_Commands_ConfigIo_LoadEnvForConfig_SkippedKeys = Set<string>;

export type Cli_Commands_ConfigIo_LoadEnvForConfig_Key = string;

export type Cli_Commands_ConfigIo_LoadEnvForConfig_CurrentValue = string | undefined;

export type Cli_Commands_ConfigIo_LoadEnvForConfig_PreviousValue = string | undefined;

/**
 * CLI - Commands - Config IO - Make New Folder Private.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ConfigIo_MakeNewFolderPrivate_FolderPath = string;

export type Cli_Commands_ConfigIo_MakeNewFolderPrivate_ExistedBefore = boolean;

export type Cli_Commands_ConfigIo_MakeNewFolderPrivate_Returns = void;

/**
 * CLI - Commands - Config IO - Migrate Legacy Root Config.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ConfigIo_MigrateLegacyRootConfig_TargetFolder = string;

export type Cli_Commands_ConfigIo_MigrateLegacyRootConfig_Returns = Shared_WorkerFolderMigration & {};

export type Cli_Commands_ConfigIo_MigrateLegacyRootConfig_TargetPath = string;

export type Cli_Commands_ConfigIo_MigrateLegacyRootConfig_TakenEntries = string[];

export type Cli_Commands_ConfigIo_MigrateLegacyRootConfig_TargetExisted = boolean;

export type Cli_Commands_ConfigIo_MigrateLegacyRootConfig_Migration = Omit<Shared_WorkerFolderMigration, 'takenEntries'>;

export type Cli_Commands_ConfigIo_MigrateLegacyRootConfig_RootDir = string;

/**
 * CLI - Commands - Config IO.
 *
 * @since 2.0.0
 */
export type Cli_Commands_ConfigIo_NormalizeConfig_Config = Lib_Schema_Config;

export type Cli_Commands_ConfigIo_NormalizeConfig_Returns = Lib_Schema_Config;

export type Cli_Commands_ConfigIo_NormalizeConfig_Links = Lib_Schema_Config['links'];

export type Cli_Commands_ConfigIo_NormalizeConfig_Trackers = Lib_Schema_Config['trackers'];

export type Cli_Commands_ConfigIo_NormalizeConfig_Notifiers = NonNullable<Lib_Schema_Config['notifiers']>;

export type Cli_Commands_ConfigIo_NormalizeConfig_Settings = Lib_Schema_Config['settings'];

export type Cli_Commands_ConfigIo_NormalizeConfig_AppAccess = Lib_Schema_Config['app_access'];

export type Cli_Commands_ConfigIo_NormalizeConfig_SortedItems = Lib_Schema_Config['links']['items'];

export type Cli_Commands_ConfigIo_NormalizeConfig_NormalizedLinks = Lib_Schema_Config['links'];

export type Cli_Commands_ConfigIo_NormalizeConfig_NormalizedTrackers = Lib_Schema_Config['trackers'];

export type Cli_Commands_ConfigIo_NormalizeConfig_NormalizedNotifiers = NonNullable<Lib_Schema_Config['notifiers']>;

export type Cli_Commands_ConfigIo_NormalizeConfig_SortedUsers = Lib_Schema_AppAccessUserConfig[] | undefined;

export type Cli_Commands_ConfigIo_NormalizeConfig_NormalizedAppAccess = Lib_Schema_Config['app_access'];

/**
 * CLI - Commands - Config IO - Rename Worker Folder.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ConfigIo_RenameWorkerFolder_OldName = string;

export type Cli_Commands_ConfigIo_RenameWorkerFolder_NewName = string;

export type Cli_Commands_ConfigIo_RenameWorkerFolder_Returns = string;

/**
 * CLI - Commands - Config IO - Reset Tracked Worker Env.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ConfigIo_ResetTrackedWorkerEnv_Returns = void;

export type Cli_Commands_ConfigIo_ResetTrackedWorkerEnv_Key = string;

export type Cli_Commands_ConfigIo_ResetTrackedWorkerEnv_Entry_LoadedValue = string;

export type Cli_Commands_ConfigIo_ResetTrackedWorkerEnv_Entry_OriginalValue = string | undefined;

export type Cli_Commands_ConfigIo_ResetTrackedWorkerEnv_Entry = {
  loadedValue: Cli_Commands_ConfigIo_ResetTrackedWorkerEnv_Entry_LoadedValue;
  originalValue: Cli_Commands_ConfigIo_ResetTrackedWorkerEnv_Entry_OriginalValue;
};

/**
 * CLI - Commands - Config IO - Resolve Active Config Path.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ConfigIo_ResolveActiveConfigPath_ExplicitPath = string | undefined;

export type Cli_Commands_ConfigIo_ResolveActiveConfigPath_WorkerFolder = string | undefined;

export type Cli_Commands_ConfigIo_ResolveActiveConfigPath_Returns = string;

export type Cli_Commands_ConfigIo_ResolveActiveConfigPath_FolderDir = string;

export type Cli_Commands_ConfigIo_ResolveActiveConfigPath_FolderConfigPath = string;

export type Cli_Commands_ConfigIo_ResolveActiveConfigPath_RootExisted = boolean;

export type Cli_Commands_ConfigIo_ResolveActiveConfigPath_DiscoveredDir = string | undefined;

export type Cli_Commands_ConfigIo_ResolveActiveConfigPath_PlannedDefaultDir = string;

export type Cli_Commands_ConfigIo_ResolveActiveConfigPath_DefaultExisted = boolean;

export type Cli_Commands_ConfigIo_ResolveActiveConfigPath_DefaultDir = string;

export type Cli_Commands_ConfigIo_ResolveActiveConfigPath_ConfigPath = string;

export type Cli_Commands_ConfigIo_ResolveActiveConfigPath_SamplePath = string;

/**
 * CLI - Commands - Config IO - Restore Config Backup.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ConfigIo_RestoreConfigBackup_ConfigPath = string;

export type Cli_Commands_ConfigIo_RestoreConfigBackup_BackupPath = string;

export type Cli_Commands_ConfigIo_RestoreConfigBackup_Returns = void;

/**
 * CLI - Commands - Config IO.
 *
 * @since 2.0.0
 */
export type Cli_Commands_ConfigIo_SaveConfig_ConfigPath = string;

export type Cli_Commands_ConfigIo_SaveConfig_Config = Lib_Schema_Config;

export type Cli_Commands_ConfigIo_SaveConfig_Returns = void;

export type Cli_Commands_ConfigIo_SaveConfig_NormalizedConfig_Settings = Lib_Schema_Config['settings'];

export type Cli_Commands_ConfigIo_SaveConfig_NormalizedConfig_Links = Lib_Schema_Config['links'];

export type Cli_Commands_ConfigIo_SaveConfig_NormalizedConfig_Trackers = Lib_Schema_Config['trackers'];

export type Cli_Commands_ConfigIo_SaveConfig_NormalizedConfig_Notifiers = NonNullable<Lib_Schema_Config['notifiers']>;

export type Cli_Commands_ConfigIo_SaveConfig_NormalizedConfig_AppAccess = Lib_Schema_Config['app_access'];

export type Cli_Commands_ConfigIo_SaveConfig_NormalizedConfig = {
  settings: Cli_Commands_ConfigIo_SaveConfig_NormalizedConfig_Settings;
  links: Cli_Commands_ConfigIo_SaveConfig_NormalizedConfig_Links;
  trackers: Cli_Commands_ConfigIo_SaveConfig_NormalizedConfig_Trackers;
  notifiers?: Cli_Commands_ConfigIo_SaveConfig_NormalizedConfig_Notifiers;
  app_access?: Cli_Commands_ConfigIo_SaveConfig_NormalizedConfig_AppAccess;
};

/**
 * CLI - Commands - Config IO - Save Database Config.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ConfigIo_SaveDatabaseConfig_ConfigPath = string;

export type Cli_Commands_ConfigIo_SaveDatabaseConfig_Config = Lib_Schema_DatabaseConfig & {};

export type Cli_Commands_ConfigIo_SaveDatabaseConfig_Returns = void;

export type Cli_Commands_ConfigIo_SaveDatabaseConfig_Notifiers = Lib_Schema_DatabaseConfig['notifiers'];

/**
 * CLI - Commands - Config IO - Set Tracked Env Value.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ConfigIo_SetTrackedEnvValue_Key = string;

export type Cli_Commands_ConfigIo_SetTrackedEnvValue_Value = string;

export type Cli_Commands_ConfigIo_SetTrackedEnvValue_Returns = void;

export type Cli_Commands_ConfigIo_SetTrackedEnvValue_Existing_LoadedValue = string;

export type Cli_Commands_ConfigIo_SetTrackedEnvValue_Existing_OriginalValue = string | undefined;

export type Cli_Commands_ConfigIo_SetTrackedEnvValue_Existing = {
  loadedValue: Cli_Commands_ConfigIo_SetTrackedEnvValue_Existing_LoadedValue;
  originalValue: Cli_Commands_ConfigIo_SetTrackedEnvValue_Existing_OriginalValue;
} | undefined;

export type Cli_Commands_ConfigIo_SetTrackedEnvValue_OriginalValue = string | undefined;

/**
 * CLI - Commands - Config IO - Sweep Stale Temp Files.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ConfigIo_SweepStaleTempFiles_FolderPath = string;

export type Cli_Commands_ConfigIo_SweepStaleTempFiles_Returns = void;

export type Cli_Commands_ConfigIo_SweepStaleTempFiles_Cutoff = number;

export type Cli_Commands_ConfigIo_SweepStaleTempFiles_EntryPath = string;

export type Cli_Commands_ConfigIo_SweepStaleTempFiles_Stats = Stats;

/**
 * CLI - Commands - Config IO - Write Config Backup.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ConfigIo_WriteConfigBackup_ConfigPath = string;

export type Cli_Commands_ConfigIo_WriteConfigBackup_Returns = string;

export type Cli_Commands_ConfigIo_WriteConfigBackup_Timestamp = string;

export type Cli_Commands_ConfigIo_WriteConfigBackup_Content = Buffer;

export type Cli_Commands_ConfigIo_WriteConfigBackup_Attempt = number;

export type Cli_Commands_ConfigIo_WriteConfigBackup_Suffix = string;

export type Cli_Commands_ConfigIo_WriteConfigBackup_BackupPath = string;

/**
 * CLI - Commands - Config IO - Write Config File.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ConfigIo_WriteConfigFile_ConfigPath = string;

export type Cli_Commands_ConfigIo_WriteConfigFile_Content = string;

export type Cli_Commands_ConfigIo_WriteConfigFile_Returns = void;

export type Cli_Commands_ConfigIo_WriteConfigFile_TemporaryPath = string;
