import type { Stats } from 'node:fs';

import type { Bootstrap } from '@cbnventures/nova/toolkit';
import type { MockInstance } from 'vitest';

import type { Lib_Schema_Config } from '../../../lib/schema.d.ts';
import type { Shared_WorkerFolderMigration } from '../../../shared.d.ts';

/**
 * Tests - CLI - Commands - Worker Config IO.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerConfigIo_TempRoot = string;

export type Tests_Cli_Commands_WorkerConfigIo_OriginalXdg = string | undefined;

export type Tests_Cli_Commands_WorkerConfigIo_OriginalAppData = string | undefined;

export type Tests_Cli_Commands_WorkerConfigIo_OriginalToken = string | undefined;

export type Tests_Cli_Commands_WorkerConfigIo_OriginalPepper = string | undefined;

export type Tests_Cli_Commands_WorkerConfigIo_OriginalShellPreserved = string | undefined;

export type Tests_Cli_Commands_WorkerConfigIo_OriginalCwd = string;

export type Tests_Cli_Commands_WorkerConfigIo_XdgDir = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkDir = string;

/**
 * Tests - CLI - Commands - Worker Config IO - Creates And Lists Folders.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_CreatesAndListsFolders_AlphaPath = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_CreatesAndListsFolders_BetaPath = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_CreatesAndListsFolders_AlphaConfig = Lib_Schema_Config & {};

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_CreatesAndListsFolders_Folders = string[];

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_CreatesAndListsFolders_Discovered = string[];

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_CreatesAndListsFolders_ResolvedWorker = string;

/**
 * Tests - CLI - Commands - Worker Config IO - Explains The Worker Folder Name Rule.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ExplainsTheWorkerFolderNameRule_InvalidName = string;

/**
 * Tests - CLI - Commands - Worker Config IO - Ignores Cwd And Project Root Env Files For A Worker Without One.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_IgnoresCwdAndProjectRootEnvFilesForAWorkerWithoutOne_BareConfigPath = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_IgnoresCwdAndProjectRootEnvFilesForAWorkerWithoutOne_BareDir = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_IgnoresCwdAndProjectRootEnvFilesForAWorkerWithoutOne_ProjectDir = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_IgnoresCwdAndProjectRootEnvFilesForAWorkerWithoutOne_NestedDir = string;

/**
 * Tests - CLI - Commands - Worker Config IO - Keeps Config And Env Together When Migrating.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_KeepsConfigAndEnvTogetherWhenMigrating_LegacyRootDir = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_KeepsConfigAndEnvTogetherWhenMigrating_TargetDir = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_KeepsConfigAndEnvTogetherWhenMigrating_Migration = Shared_WorkerFolderMigration & {};

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_KeepsConfigAndEnvTogetherWhenMigrating_SecondMigration = Shared_WorkerFolderMigration & {};

/**
 * Tests - CLI - Commands - Worker Config IO - Migrates Renames And Deletes.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_MigratesRenamesAndDeletes_LegacyRootDir = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_MigratesRenamesAndDeletes_Migration = Shared_WorkerFolderMigration & {};

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_MigratesRenamesAndDeletes_RenamedDir = string;

/**
 * Tests - CLI - Commands - Worker Config IO - Names The Folder Env In API Token Messages.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_NamesTheFolderEnvInAPITokenMessages_TokenDir = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_NamesTheFolderEnvInAPITokenMessages_EnvPath = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_NamesTheFolderEnvInAPITokenMessages_InfoSpy = MockInstance;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_NamesTheFolderEnvInAPITokenMessages_WarnSpy = MockInstance;

/**
 * Tests - CLI - Commands - Worker Config IO - Names The Worker Folder In Deploy Hints.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_NamesTheWorkerFolderInDeployHints_HintConfigPath = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_NamesTheWorkerFolderInDeployHints_LooseConfigPath = string;

/**
 * Tests - CLI - Commands - Worker Config IO - Needs The Active Config Folder For Every Env Read And Write.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_NeedsTheActiveConfigFolderForEveryEnvReadAndWrite_FolderDir = string;

/**
 * Tests - CLI - Commands - Worker Config IO - Parses The Token Line Like Read Env Value.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ParsesTheTokenLineLikeReadEnvValue_ParseConfigPath = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ParsesTheTokenLineLikeReadEnvValue_ParseDir = string;

/**
 * Tests - CLI - Commands - Worker Config IO - Prefers Worker Env Over Process Env For Read Env Value.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_PrefersWorkerEnvOverProcessEnvForReadEnvValue_WorkerAPath = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_PrefersWorkerEnvOverProcessEnvForReadEnvValue_WorkerBPath = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_PrefersWorkerEnvOverProcessEnvForReadEnvValue_WorkerCPath = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_PrefersWorkerEnvOverProcessEnvForReadEnvValue_WorkerADir = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_PrefersWorkerEnvOverProcessEnvForReadEnvValue_WorkerBDir = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_PrefersWorkerEnvOverProcessEnvForReadEnvValue_WorkerCDir = string;

/**
 * Tests - CLI - Commands - Worker Config IO - Reads The Given Folder Env Before The Shell.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ReadsTheGivenFolderEnvBeforeTheShell_FolderDir = string;

/**
 * Tests - CLI - Commands - Worker Config IO - Rejects A Missing Worker Folder Without Creating It.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_RejectsAMissingWorkerFolderWithoutCreatingIt_MissingDir = string;

/**
 * Tests - CLI - Commands - Worker Config IO - Replaces The Env File Atomically When Saving The Token.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ReplacesTheEnvFileAtomicallyWhenSavingTheToken_AtomicConfigPath = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ReplacesTheEnvFileAtomicallyWhenSavingTheToken_AtomicDir = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ReplacesTheEnvFileAtomicallyWhenSavingTheToken_AtomicEnvPath = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ReplacesTheEnvFileAtomicallyWhenSavingTheToken_InodeBefore = number;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ReplacesTheEnvFileAtomicallyWhenSavingTheToken_StatsAfter = Stats;

/**
 * Tests - CLI - Commands - Worker Config IO - Resets Tracked Worker Env On Demand.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResetsTrackedWorkerEnvOnDemand_ResetAPath = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResetsTrackedWorkerEnvOnDemand_ResetBPath = string;

/**
 * Tests - CLI - Commands - Worker Config IO - Resets Worker Loaded Env Secrets When Switching Workers.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResetsWorkerLoadedEnvSecretsWhenSwitchingWorkers_WorkerAPath = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResetsWorkerLoadedEnvSecretsWhenSwitchingWorkers_WorkerBPath = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResetsWorkerLoadedEnvSecretsWhenSwitchingWorkers_WorkerCPath = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResetsWorkerLoadedEnvSecretsWhenSwitchingWorkers_WorkerADir = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResetsWorkerLoadedEnvSecretsWhenSwitchingWorkers_WorkerBDir = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResetsWorkerLoadedEnvSecretsWhenSwitchingWorkers_WorkerCDir = string;

/**
 * Tests - CLI - Commands - Worker Config IO - Resolves And Writes Env.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResolvesAndWritesEnv_WorkerConfigPath = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResolvesAndWritesEnv_WorkerDir = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResolvesAndWritesEnv_RootXdgDir = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResolvesAndWritesEnv_Mode = string;

/**
 * Tests - CLI - Commands - Worker Config IO - Seeds Default On First Run.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_SeedsDefaultOnFirstRun_StderrSpy = MockInstance;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_SeedsDefaultOnFirstRun_SeededPath = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_SeedsDefaultOnFirstRun_Loaded = Lib_Schema_Config & {};

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_SeedsDefaultOnFirstRun_Mode = string;

/**
 * Tests - CLI - Commands - Worker Config IO - Tracks Keys Loaded Before A Load Env Failure.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_TracksKeysLoadedBeforeALoadEnvFailure_FailAPath = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_TracksKeysLoadedBeforeALoadEnvFailure_FailBPath = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_TracksKeysLoadedBeforeALoadEnvFailure_FailADir = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_TracksKeysLoadedBeforeALoadEnvFailure_FailBDir = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_TracksKeysLoadedBeforeALoadEnvFailure_RealLoadEnv = typeof Bootstrap.loadEnv;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_TracksKeysLoadedBeforeALoadEnvFailure_LoadEnvSpy = MockInstance<typeof Bootstrap.loadEnv>;

/**
 * Tests - CLI - Commands - Worker Config IO - Uses The Env File Beside A Legacy Root Config.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_UsesTheEnvFileBesideALegacyRootConfig_LegacyRootDir = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_UsesTheEnvFileBesideALegacyRootConfig_CwdEnvPath = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_UsesTheEnvFileBesideALegacyRootConfig_LegacyConfigPath = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_UsesTheEnvFileBesideALegacyRootConfig_LegacyDir = string;

/**
 * Tests - CLI - Commands - Worker Config IO - Uses The Env File Beside An Explicit Config Path.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_UsesTheEnvFileBesideAnExplicitConfigPath_CustomDir = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_UsesTheEnvFileBesideAnExplicitConfigPath_SharedEnvPath = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_UsesTheEnvFileBesideAnExplicitConfigPath_ExplicitConfigPath = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_UsesTheEnvFileBesideAnExplicitConfigPath_ExplicitDir = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_UsesTheEnvFileBesideAnExplicitConfigPath_Mode = string;

/**
 * Tests - CLI - Commands - Worker Config IO - Warns About Secrets In The Delete Prompt.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_WarnsAboutSecretsInTheDeletePrompt_IdlePrompt = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_WarnsAboutSecretsInTheDeletePrompt_ActivePrompt = string;

/**
 * Tests - CLI - Commands - Worker Config IO - Warns When Only The Shared Root Env Holds The Token Pepper.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_WarnsWhenOnlyTheSharedRootEnvHoldsTheTokenPepper_WarnAPath = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_WarnsWhenOnlyTheSharedRootEnvHoldsTheTokenPepper_WarnBPath = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_WarnsWhenOnlyTheSharedRootEnvHoldsTheTokenPepper_WarnADir = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_WarnsWhenOnlyTheSharedRootEnvHoldsTheTokenPepper_WarnBDir = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_WarnsWhenOnlyTheSharedRootEnvHoldsTheTokenPepper_RootXdgDir = string;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_WarnsWhenOnlyTheSharedRootEnvHoldsTheTokenPepper_StderrSpy = MockInstance;

export type Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_WarnsWhenOnlyTheSharedRootEnvHoldsTheTokenPepper_Warning = string;
