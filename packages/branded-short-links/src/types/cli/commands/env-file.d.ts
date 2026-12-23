/**
 * CLI - Commands - Env File.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_EnvFile_WarnedSharedRootKeys = Set<string>;

/**
 * CLI - Commands - Env File - Get Env File Path.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_EnvFile_GetEnvFilePath_ConfigDir = string;

export type Cli_Commands_EnvFile_GetEnvFilePath_Returns = string;

/**
 * CLI - Commands - Env File - Read Env File Value.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_EnvFile_ReadEnvFileValue_EnvFilePath = string;

export type Cli_Commands_EnvFile_ReadEnvFileValue_Key = string;

export type Cli_Commands_EnvFile_ReadEnvFileValue_Returns = string | undefined;

export type Cli_Commands_EnvFile_ReadEnvFileValue_Entry_Key = string;

export type Cli_Commands_EnvFile_ReadEnvFileValue_Entry_Value = string;

export type Cli_Commands_EnvFile_ReadEnvFileValue_Entry = {
  key: Cli_Commands_EnvFile_ReadEnvFileValue_Entry_Key;
  value: Cli_Commands_EnvFile_ReadEnvFileValue_Entry_Value;
} | undefined;

/**
 * CLI - Commands - Env File - Read Env Value.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_EnvFile_ReadEnvValue_Key = string;

export type Cli_Commands_EnvFile_ReadEnvValue_ConfigDir = string;

export type Cli_Commands_EnvFile_ReadEnvValue_Returns = string | undefined;

export type Cli_Commands_EnvFile_ReadEnvValue_EnvFilePath = string;

export type Cli_Commands_EnvFile_ReadEnvValue_FileValue = string | undefined;

export type Cli_Commands_EnvFile_ReadEnvValue_FallbackEnvironmentValue = string | undefined;

/**
 * CLI - Commands - Env File - Warn About Shared Root Key.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_EnvFile_WarnAboutSharedRootKey_EnvFilePath = string;

export type Cli_Commands_EnvFile_WarnAboutSharedRootKey_Key = string;

export type Cli_Commands_EnvFile_WarnAboutSharedRootKey_Returns = void;

export type Cli_Commands_EnvFile_WarnAboutSharedRootKey_SharedEnvPath = string;

export type Cli_Commands_EnvFile_WarnAboutSharedRootKey_WarningKey = string;

/**
 * CLI - Commands - Env File - Write Env Value.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_EnvFile_WriteEnvValue_Key = string;

export type Cli_Commands_EnvFile_WriteEnvValue_Value = string;

export type Cli_Commands_EnvFile_WriteEnvValue_ConfigDir = string;

export type Cli_Commands_EnvFile_WriteEnvValue_Returns = void;

export type Cli_Commands_EnvFile_WriteEnvValue_EnvFilePath = string;

export type Cli_Commands_EnvFile_WriteEnvValue_ExistingLines = string[];

export type Cli_Commands_EnvFile_WriteEnvValue_KeptLines = string[];

export type Cli_Commands_EnvFile_WriteEnvValue_Content = string;

export type Cli_Commands_EnvFile_WriteEnvValue_TemporaryPath = string;
