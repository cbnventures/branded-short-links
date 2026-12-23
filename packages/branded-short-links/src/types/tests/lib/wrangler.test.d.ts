import type * as NodeChildProcess from 'node:child_process';
import type { spawnSync, SpawnSyncOptions } from 'node:child_process';

import type { Shared_D1MigrationTarget } from '../../shared.d.ts';

/**
 * Tests - Lib - Wrangler.
 *
 * @since UNRELEASED
 */
export type Tests_Lib_Wrangler_Database = Shared_D1MigrationTarget & {};

/**
 * Tests - Lib - Wrangler - Node Child Process.
 *
 * @since UNRELEASED
 */
export type Tests_Lib_Wrangler_NodeChildProcess_Original = typeof NodeChildProcess;

/**
 * Tests - Lib - Wrangler - Runner.
 *
 * @since UNRELEASED
 */
export type Tests_Lib_Wrangler_Runner_OriginalToken = string | undefined;

export type Tests_Lib_Wrangler_Runner_OriginalPepper = string | undefined;

export type Tests_Lib_Wrangler_Runner_EnvBefore = NodeJS.ProcessEnv;

/**
 * Tests - Lib - Wrangler - Runner - Apply Migrations Passes The Token To Wrangler Only And Drops The Pepper.
 *
 * @since UNRELEASED
 */
export type Tests_Lib_Wrangler_Runner_ApplyMigrationsPassesTheTokenToWranglerOnlyAndDropsThePepper_Env = NodeJS.ProcessEnv | undefined;

/**
 * Tests - Lib - Wrangler - Runner - Apply Migrations Runs Wrangler In The Temporary Folder.
 *
 * @since UNRELEASED
 */
export type Tests_Lib_Wrangler_Runner_ApplyMigrationsRunsWranglerInTheTemporaryFolder_EnvFileExisted = boolean;

export type Tests_Lib_Wrangler_Runner_ApplyMigrationsRunsWranglerInTheTemporaryFolder_Cwd = string;

export type Tests_Lib_Wrangler_Runner_ApplyMigrationsRunsWranglerInTheTemporaryFolder_Result = ReturnType<typeof spawnSync>;

export type Tests_Lib_Wrangler_Runner_ApplyMigrationsRunsWranglerInTheTemporaryFolder_LastCall = Parameters<typeof spawnSync> | undefined;

export type Tests_Lib_Wrangler_Runner_ApplyMigrationsRunsWranglerInTheTemporaryFolder_Args = readonly string[];

export type Tests_Lib_Wrangler_Runner_ApplyMigrationsRunsWranglerInTheTemporaryFolder_TomlPath = string;

/**
 * Tests - Lib - Wrangler - Runner - Deploy Drops The Pepper Even Without A Token.
 *
 * @since UNRELEASED
 */
export type Tests_Lib_Wrangler_Runner_DeployDropsThePepperEvenWithoutAToken_Env = NodeJS.ProcessEnv | undefined;

/**
 * Tests - Lib - Wrangler - Runner - Deploy Gives Wrangler The Account ID Without Changing Process Env.
 *
 * @since UNRELEASED
 */
export type Tests_Lib_Wrangler_Runner_DeployGivesWranglerTheAccountIDWithoutChangingProcessEnv_Env = NodeJS.ProcessEnv | undefined;

/**
 * Tests - Lib - Wrangler - Runner - Deploy Passes The Token To Wrangler Only And Drops The Pepper.
 *
 * @since UNRELEASED
 */
export type Tests_Lib_Wrangler_Runner_DeployPassesTheTokenToWranglerOnlyAndDropsThePepper_Env = NodeJS.ProcessEnv | undefined;

/**
 * Tests - Lib - Wrangler - Runner - Deploy Runs Wrangler In The Folder That Holds Wrangler Toml.
 *
 * @since UNRELEASED
 */
export type Tests_Lib_Wrangler_Runner_DeployRunsWranglerInTheFolderThatHoldsWranglerToml_Options = SpawnSyncOptions | undefined;

/**
 * Tests - Lib - Wrangler - Spawn Env.
 *
 * @since UNRELEASED
 */
export type Tests_Lib_Wrangler_SpawnEnv_Returns = NodeJS.ProcessEnv | undefined;

export type Tests_Lib_Wrangler_SpawnEnv_LastCall = Parameters<typeof spawnSync> | undefined;

export type Tests_Lib_Wrangler_SpawnEnv_Options = SpawnSyncOptions | null | undefined;

/**
 * Tests - Lib - Wrangler - Spawn Options.
 *
 * @since UNRELEASED
 */
export type Tests_Lib_Wrangler_SpawnOptions_Returns = SpawnSyncOptions | undefined;

export type Tests_Lib_Wrangler_SpawnOptions_LastCall = Parameters<typeof spawnSync> | undefined;
