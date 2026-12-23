import type { Command } from 'commander';
import type { MockInstance } from 'vitest';

/**
 * Tests - CLI - Index.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Index_TempRoot = string;

export type Tests_Cli_Index_OriginalXdg = string | undefined;

export type Tests_Cli_Index_OriginalAppData = string | undefined;

export type Tests_Cli_Index_OriginalCwd = string;

export type Tests_Cli_Index_XdgDir = string;

export type Tests_Cli_Index_WorkDir = string;

/**
 * Tests - CLI - Index - Cli Commands Database Access Js.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Index_CliCommandsDatabaseAccessJs_Actual = Record<string, unknown>;

/**
 * Tests - CLI - Index - Adds The Worker Flag To Deploy Hints.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Index_CliIndex_AddsTheWorkerFlagToDeployHints_InfoSpy = MockInstance;

/**
 * Tests - CLI - Index - Creates Validates And Generates.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Index_CliIndex_CreatesValidatesAndGenerates_WorkerConfigPath = string;

export type Tests_Cli_Index_CliIndex_CreatesValidatesAndGenerates_GeneratedTomlPath = string;

/**
 * Tests - CLI - Index - Describes Worker Options In Plain Words.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Index_CliIndex_DescribesWorkerOptionsInPlainWords_Program = Command;

export type Tests_Cli_Index_CliIndex_DescribesWorkerOptionsInPlainWords_Texts = string[];

export type Tests_Cli_Index_CliIndex_DescribesWorkerOptionsInPlainWords_Pending = Command[];

export type Tests_Cli_Index_CliIndex_DescribesWorkerOptionsInPlainWords_Command = Command;

/**
 * Tests - CLI - Index - CLI Index - Leaves Every Old File At The Root When The Target Has A Config.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Index_CliIndex_LeavesEveryOldFileAtTheRootWhenTheTargetHasAConfig_RootXdgDir = string;

export type Tests_Cli_Index_CliIndex_LeavesEveryOldFileAtTheRootWhenTheTargetHasAConfig_TargetDir = string;

export type Tests_Cli_Index_CliIndex_LeavesEveryOldFileAtTheRootWhenTheTargetHasAConfig_WarnSpy = MockInstance;

/**
 * Tests - CLI - Index - Lists Access Tokens From The Auth Database In Database Mode.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Index_CliIndex_ListsAccessTokensFromTheAuthDatabaseInDatabaseMode_ConfigPath = string;

export type Tests_Cli_Index_CliIndex_ListsAccessTokensFromTheAuthDatabaseInDatabaseMode_StdoutSpy = MockInstance;

/**
 * Tests - CLI - Index - Lists Worker Folders With Names And The Current One.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Index_CliIndex_ListsWorkerFoldersWithNamesAndTheCurrentOne_AlphaConfigPath = string;

export type Tests_Cli_Index_CliIndex_ListsWorkerFoldersWithNamesAndTheCurrentOne_BetaConfigPath = string;

export type Tests_Cli_Index_CliIndex_ListsWorkerFoldersWithNamesAndTheCurrentOne_StdoutSpy = MockInstance;

/**
 * Tests - CLI - Index - Migrates Renames And Deletes.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Index_CliIndex_MigratesRenamesAndDeletes_RootXdgDir = string;

export type Tests_Cli_Index_CliIndex_MigratesRenamesAndDeletes_ErrorSpy = MockInstance;

export type Tests_Cli_Index_CliIndex_MigratesRenamesAndDeletes_OriginalIsTTY = boolean | undefined;

/**
 * Tests - CLI - Index - Notes Which Worker Folder Is Used When Several Exist.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Index_CliIndex_NotesWhichWorkerFolderIsUsedWhenSeveralExist_AlphaConfigPath = string;

export type Tests_Cli_Index_CliIndex_NotesWhichWorkerFolderIsUsedWhenSeveralExist_StderrSpy = MockInstance;

/**
 * Tests - CLI - Index - Opens Menu On No Args.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Index_CliIndex_OpensMenuOnNoArgs_DefaultConfigPath = string;

/**
 * Tests - CLI - Index - Reads Only The Env Beside The Config Passed With Config.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Index_CliIndex_ReadsOnlyTheEnvBesideTheConfigPassedWithConfig_CustomDir = string;

export type Tests_Cli_Index_CliIndex_ReadsOnlyTheEnvBesideTheConfigPassedWithConfig_CustomConfigPath = string;

export type Tests_Cli_Index_CliIndex_ReadsOnlyTheEnvBesideTheConfigPassedWithConfig_OriginalToken = string | undefined;

export type Tests_Cli_Index_CliIndex_ReadsOnlyTheEnvBesideTheConfigPassedWithConfig_OriginalPepper = string | undefined;

/**
 * Tests - CLI - Index - Registers Commands.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Index_CliIndex_RegistersCommands_Program = Command;

export type Tests_Cli_Index_CliIndex_RegistersCommands_CommandNames = string[];

/**
 * Tests - CLI - Index - Rejects A Mistyped Worker Folder.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Index_CliIndex_RejectsAMistypedWorkerFolder_ErrorSpy = MockInstance;
