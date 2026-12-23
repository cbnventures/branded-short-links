import type { MockInstance } from 'vitest';

import type { getWorkerConfigChoices } from '../../../../cli/menu/interactive.js';

/**
 * Tests - CLI - Menu - Worker Folders Menu.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Menu_WorkerFoldersMenu_TempRoot = string;

export type Tests_Cli_Menu_WorkerFoldersMenu_OriginalXdg = string | undefined;

export type Tests_Cli_Menu_WorkerFoldersMenu_OriginalAppData = string | undefined;

export type Tests_Cli_Menu_WorkerFoldersMenu_OriginalCwd = string;

export type Tests_Cli_Menu_WorkerFoldersMenu_OriginalToken = string | undefined;

export type Tests_Cli_Menu_WorkerFoldersMenu_OriginalPepper = string | undefined;

export type Tests_Cli_Menu_WorkerFoldersMenu_OriginalShellPreserved = string | undefined;

export type Tests_Cli_Menu_WorkerFoldersMenu_XdgDir = string;

export type Tests_Cli_Menu_WorkerFoldersMenu_WorkDir = string;

/**
 * Tests - CLI - Menu - Worker Folders Menu - Adds The Worker Flag To Menu Deploy Hints.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_AddsTheWorkerFlagToMenuDeployHints_InfoSpy = MockInstance;

export type Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_AddsTheWorkerFlagToMenuDeployHints_AlphaConfig = string;

/**
 * Tests - CLI - Menu - Worker Folders Menu - Goes Back From The Worker Picker.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_GoesBackFromTheWorkerPicker_AlphaConfig = string;

/**
 * Tests - CLI - Menu - Worker Folders Menu - Isolates Env Secrets Across Worker Switch.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_IsolatesEnvSecretsAcrossWorkerSwitch_AlphaConfig = string;

export type Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_IsolatesEnvSecretsAcrossWorkerSwitch_BetaConfig = string;

export type Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_IsolatesEnvSecretsAcrossWorkerSwitch_AlphaDir = string;

export type Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_IsolatesEnvSecretsAcrossWorkerSwitch_BetaDir = string;

/**
 * Tests - CLI - Menu - Worker Folders Menu - Worker Folders Menu - Leaves Every Old File At The Root When The Target Has A Config.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_LeavesEveryOldFileAtTheRootWhenTheTargetHasAConfig_RootXdgDir = string;

export type Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_LeavesEveryOldFileAtTheRootWhenTheTargetHasAConfig_TargetDir = string;

export type Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_LeavesEveryOldFileAtTheRootWhenTheTargetHasAConfig_WarnSpy = MockInstance;

/**
 * Tests - CLI - Menu - Worker Folders Menu - Lists Worker Choices With Names And The Current One.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_ListsWorkerChoicesWithNamesAndTheCurrentOne_AlphaConfig = string;

export type Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_ListsWorkerChoicesWithNamesAndTheCurrentOne_BetaConfig = string;

export type Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_ListsWorkerChoicesWithNamesAndTheCurrentOne_LooseDir = string;

export type Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_ListsWorkerChoicesWithNamesAndTheCurrentOne_Choices = ReturnType<typeof getWorkerConfigChoices>;

/**
 * Tests - CLI - Menu - Worker Folders Menu - Migrates Renames And Deletes.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_MigratesRenamesAndDeletes_InfoSpy = MockInstance;

export type Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_MigratesRenamesAndDeletes_RootXdgDir = string;

export type Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_MigratesRenamesAndDeletes_MigratedConfig = string;

export type Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_MigratesRenamesAndDeletes_RenamedDir = string;

export type Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_MigratesRenamesAndDeletes_RenamedConfig = string;

export type Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_MigratesRenamesAndDeletes_DefaultConfigDir = string;

/**
 * Tests - CLI - Menu - Worker Folders Menu - Switches And Creates.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_SwitchesAndCreates_InfoSpy = MockInstance;

export type Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_SwitchesAndCreates_FirstConfig = string;

export type Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_SwitchesAndCreates_BetaConfig = string;
