import type * as NodeCryptoModule from 'node:crypto';
import type { Stats } from 'node:fs';

import type { MockInstance } from 'vitest';

import type { Shared_WorkerFolderMigration } from '../../../shared.d.ts';

/**
 * Tests - CLI - Commands - Worker Env Safety.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerEnvSafety_FixedRandomHex = string;

export type Tests_Cli_Commands_WorkerEnvSafety_SavedKeys = string[];

export type Tests_Cli_Commands_WorkerEnvSafety_TempRoot = string;

export type Tests_Cli_Commands_WorkerEnvSafety_OriginalCwd = string;

export type Tests_Cli_Commands_WorkerEnvSafety_OriginalEnv = Map<string, string | undefined>;

export type Tests_Cli_Commands_WorkerEnvSafety_XdgDir = string;

/**
 * Tests - CLI - Commands - Worker Env Safety - Entry Exists.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerEnvSafety_EntryExists_Path = string;

export type Tests_Cli_Commands_WorkerEnvSafety_EntryExists_Returns = boolean;

/**
 * Tests - CLI - Commands - Worker Env Safety - Folder Mode.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerEnvSafety_FolderMode_Path = string;

export type Tests_Cli_Commands_WorkerEnvSafety_FolderMode_Returns = string;

export type Tests_Cli_Commands_WorkerEnvSafety_FolderMode_Stats = Stats;

/**
 * Tests - CLI - Commands - Worker Env Safety - Make Old.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerEnvSafety_MakeOld_Path = string;

export type Tests_Cli_Commands_WorkerEnvSafety_MakeOld_Returns = void;

export type Tests_Cli_Commands_WorkerEnvSafety_MakeOld_OldTime = Date;

/**
 * Tests - CLI - Commands - Worker Env Safety - Node Crypto.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerEnvSafety_NodeCrypto_Actual = typeof NodeCryptoModule;

/**
 * Tests - CLI - Commands - Worker Env Safety - Pin Random Bytes.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerEnvSafety_PinRandomBytes_Returns = void;

/**
 * Tests - CLI - Commands - Worker Env Safety - Counts A Dangling Symlink As A Taken Migrate Target Entry.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_CountsADanglingSymlinkAsATakenMigrateTargetEntry_RootDir = string;

export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_CountsADanglingSymlinkAsATakenMigrateTargetEntry_TargetDir = string;

export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_CountsADanglingSymlinkAsATakenMigrateTargetEntry_Migration = Shared_WorkerFolderMigration;

/**
 * Tests - CLI - Commands - Worker Env Safety - Creates New Worker Folders Private.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_CreatesNewWorkerFoldersPrivate_ConfigPath = string;

/**
 * Tests - CLI - Commands - Worker Env Safety - Creates The First Run Default Folder Private.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_CreatesTheFirstRunDefaultFolderPrivate_ConfigPath = string;

/**
 * Tests - CLI - Commands - Worker Env Safety - Creates The Migrate Target Private.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_CreatesTheMigrateTargetPrivate_RootDir = string;

/**
 * Tests - CLI - Commands - Worker Env Safety - Keeps Old Look Alike Temp Names.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_KeepsOldLookAlikeTempNames_ConfigPath = string;

export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_KeepsOldLookAlikeTempNames_Dir = string;

export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_KeepsOldLookAlikeTempNames_LookAlikes = string[];

/**
 * Tests - CLI - Commands - Worker Env Safety - Leaves An Existing Config Root Mode Alone On A Cwd Config Search.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_LeavesAnExistingConfigRootModeAloneOnACwdConfigSearch_RootDir = string;

/**
 * Tests - CLI - Commands - Worker Env Safety - Makes A Config Root Created By A Cwd Config Search Private.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_MakesAConfigRootCreatedByACwdConfigSearchPrivate_RootDir = string;

/**
 * Tests - CLI - Commands - Worker Env Safety - Never Follows Or Removes A Symlink Named Like A Temp File.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_NeverFollowsOrRemovesASymlinkNamedLikeATempFile_Dir = string;

export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_NeverFollowsOrRemovesASymlinkNamedLikeATempFile_TargetPath = string;

export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_NeverFollowsOrRemovesASymlinkNamedLikeATempFile_LinkNames = string[];

/**
 * Tests - CLI - Commands - Worker Env Safety - Never Writes An Env Temp File Through A Planted Link.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_NeverWritesAnEnvTempFileThroughAPlantedLink_Dir = string;

export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_NeverWritesAnEnvTempFileThroughAPlantedLink_OutsidePath = string;

/**
 * Tests - CLI - Commands - Worker Env Safety - Reads A Value The Way Bootstrap Load Env Does.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_ReadsAValueTheWayBootstrapLoadEnvDoes_Dir = string;

export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_ReadsAValueTheWayBootstrapLoadEnvDoes_Cases = [string, string | undefined][];

export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_ReadsAValueTheWayBootstrapLoadEnvDoes_Loaded = string | undefined;

/**
 * Tests - CLI - Commands - Worker Env Safety - Reports A Node Key Whose Value Matches The Shell.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_ReportsANodeKeyWhoseValueMatchesTheShell_Dir = string;

export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_ReportsANodeKeyWhoseValueMatchesTheShell_EnvPath = string;

export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_ReportsANodeKeyWhoseValueMatchesTheShell_StderrSpy = MockInstance;

/**
 * Tests - CLI - Commands - Worker Env Safety - Skips Node Keys In A Profile Env.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SkipsNodeKeysInAProfileEnv_Dir = string;

export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SkipsNodeKeysInAProfileEnv_EnvPath = string;

export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SkipsNodeKeysInAProfileEnv_StderrSpy = MockInstance;

export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SkipsNodeKeysInAProfileEnv_Lines = string[];

/**
 * Tests - CLI - Commands - Worker Env Safety - Skips Node Keys In A Worker Env.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SkipsNodeKeysInAWorkerEnv_Dir = string;

export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SkipsNodeKeysInAWorkerEnv_EnvPath = string;

export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SkipsNodeKeysInAWorkerEnv_StderrSpy = MockInstance;

export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SkipsNodeKeysInAWorkerEnv_Lines = string[];

/**
 * Tests - CLI - Commands - Worker Env Safety - Sweeps Stale Temp Files.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SweepsStaleTempFiles_ConfigPath = string;

export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SweepsStaleTempFiles_Dir = string;

export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SweepsStaleTempFiles_Stale = string[];

export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SweepsStaleTempFiles_Kept = string[];

/**
 * Tests - CLI - Commands - Worker Env Safety - Writes Config Json Temp Files Under The Canonical Name.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_WritesConfigJsonTempFilesUnderTheCanonicalName_ConfigPath = string;

export type Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_WritesConfigJsonTempFilesUnderTheCanonicalName_OutsidePath = string;
