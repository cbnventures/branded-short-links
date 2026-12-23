import type { Shared_D1MigrationTarget } from '../shared.d.ts';

/**
 * Lib - Wrangler - Runner - Apply Migrations.
 *
 * @since UNRELEASED
 */
export type Lib_Wrangler_Runner_ApplyMigrations_AccountId = string;

export type Lib_Wrangler_Runner_ApplyMigrations_Database = Shared_D1MigrationTarget & {};

export type Lib_Wrangler_Runner_ApplyMigrations_Token = string | undefined;

export type Lib_Wrangler_Runner_ApplyMigrations_Returns = void;

export type Lib_Wrangler_Runner_ApplyMigrations_TemporaryDirectory = string;

export type Lib_Wrangler_Runner_ApplyMigrations_TomlPath = string;

export type Lib_Wrangler_Runner_ApplyMigrations_Lines = string[];

export type Lib_Wrangler_Runner_ApplyMigrations_Result_Status = number | null;

export type Lib_Wrangler_Runner_ApplyMigrations_Result = {
  status: Lib_Wrangler_Runner_ApplyMigrations_Result_Status;
};

/**
 * Lib - Wrangler - Runner - Deploy.
 *
 * @since UNRELEASED
 */
export type Lib_Wrangler_Runner_Deploy_TomlPath = string;

export type Lib_Wrangler_Runner_Deploy_Token = string | undefined;

export type Lib_Wrangler_Runner_Deploy_AccountId = string | undefined;

export type Lib_Wrangler_Runner_Deploy_Returns = boolean;

export type Lib_Wrangler_Runner_Deploy_Result_Status = number | null;

export type Lib_Wrangler_Runner_Deploy_Result = {
  status: Lib_Wrangler_Runner_Deploy_Result_Status;
};

/**
 * Lib - Wrangler - Runner - Spawn Env.
 *
 * @since UNRELEASED
 */
export type Lib_Wrangler_Runner_SpawnEnv_Token = string | undefined;

export type Lib_Wrangler_Runner_SpawnEnv_AccountId = string | undefined;

export type Lib_Wrangler_Runner_SpawnEnv_Returns = NodeJS.ProcessEnv;

export type Lib_Wrangler_Runner_SpawnEnv_Env = NodeJS.ProcessEnv;
