import type { Lib_Schema_DatabaseConfig } from '../../lib/schema.d.ts';
import type { Shared_CliAccessToken } from '../../shared.d.ts';

/**
 * CLI - Commands - Database CLI Access - Format CLI Access Line.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseCliAccess_FormatCliAccessLine_Name = string;

export type Cli_Commands_DatabaseCliAccess_FormatCliAccessLine_Returns = string;

/**
 * CLI - Commands - Database CLI Access - Is CLI Token Name.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseCliAccess_IsCliTokenName_ConfigPath = string;

export type Cli_Commands_DatabaseCliAccess_IsCliTokenName_Name = string;

export type Cli_Commands_DatabaseCliAccess_IsCliTokenName_Returns = boolean;

export type Cli_Commands_DatabaseCliAccess_IsCliTokenName_Stored = Shared_CliAccessToken | undefined;

/**
 * CLI - Commands - Database CLI Access - Pick CLI Token Name.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseCliAccess_PickCliTokenName_TakenNames = string[];

export type Cli_Commands_DatabaseCliAccess_PickCliTokenName_HostName = string;

export type Cli_Commands_DatabaseCliAccess_PickCliTokenName_Returns = string;

export type Cli_Commands_DatabaseCliAccess_PickCliTokenName_Base = string;

/**
 * CLI - Commands - Database CLI Access - Pick Numbered Name.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseCliAccess_PickNumberedName_Base = string;

export type Cli_Commands_DatabaseCliAccess_PickNumberedName_TakenNames = string[];

export type Cli_Commands_DatabaseCliAccess_PickNumberedName_Number = number;

export type Cli_Commands_DatabaseCliAccess_PickNumberedName_Returns = string;

export type Cli_Commands_DatabaseCliAccess_PickNumberedName_Suffix = string;

export type Cli_Commands_DatabaseCliAccess_PickNumberedName_Candidate = string;

/**
 * CLI - Commands - Database CLI Access - Read CLI Access.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseCliAccess_ReadCliAccess_ConfigPath = string;

export type Cli_Commands_DatabaseCliAccess_ReadCliAccess_Returns = Shared_CliAccessToken | undefined;

export type Cli_Commands_DatabaseCliAccess_ReadCliAccess_Raw = unknown;

/**
 * CLI - Commands - Database CLI Access - Save CLI Access.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseCliAccess_SaveCliAccess_ConfigPath = string;

export type Cli_Commands_DatabaseCliAccess_SaveCliAccess_CliAccess = Shared_CliAccessToken | undefined;

export type Cli_Commands_DatabaseCliAccess_SaveCliAccess_Returns = string;

export type Cli_Commands_DatabaseCliAccess_SaveCliAccess_Config = Lib_Schema_DatabaseConfig & {};

export type Cli_Commands_DatabaseCliAccess_SaveCliAccess_BackupPath = string;
