import type { Lib_Schema_Config, Lib_Schema_DatabaseConfig } from '../../lib/schema.d.ts';
import type { Shared_DatabaseIds, Shared_DatabaseNames } from '../../shared.d.ts';

/**
 * CLI - Commands - Generate - Sign In Rate Limit.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Generate_SignInRateLimit_Limit = number;

export type Cli_Commands_Generate_SignInRateLimit_Period = 10 | 60;

export type Cli_Commands_Generate_SignInRateLimit = {
  limit: Cli_Commands_Generate_SignInRateLimit_Limit;
  period: Cli_Commands_Generate_SignInRateLimit_Period;
};

/**
 * CLI - Commands - Generate.
 *
 * @since 2.0.0
 */
export type Cli_Commands_Generate_GenerateWranglerToml_ConfigPath = string;

export type Cli_Commands_Generate_GenerateWranglerToml_OutputPath = string | undefined;

export type Cli_Commands_Generate_GenerateWranglerToml_AccountId = string;

export type Cli_Commands_Generate_GenerateWranglerToml_DatabaseIds = Shared_DatabaseIds & {};

export type Cli_Commands_Generate_GenerateWranglerToml_Returns = void;

export type Cli_Commands_Generate_GenerateWranglerToml_Raw = unknown;

export type Cli_Commands_Generate_GenerateWranglerToml_DatabaseMode = boolean;

export type Cli_Commands_Generate_GenerateWranglerToml_Config = Lib_Schema_Config | Lib_Schema_DatabaseConfig;

export type Cli_Commands_Generate_GenerateWranglerToml_BundleConfig = Record<string, unknown>;

export type Cli_Commands_Generate_GenerateWranglerToml_DatabaseNames = Shared_DatabaseNames & {};

export type Cli_Commands_Generate_GenerateWranglerToml_Settings = Lib_Schema_Config['settings'];

export type Cli_Commands_Generate_GenerateWranglerToml_CustomDomain = string | undefined;

export type Cli_Commands_Generate_GenerateWranglerToml_CompatibilityDate = string;

export type Cli_Commands_Generate_GenerateWranglerToml_OutputDir = string;

export type Cli_Commands_Generate_GenerateWranglerToml_BundleDir = string;

export type Cli_Commands_Generate_GenerateWranglerToml_BundleConfigPath = string;

export type Cli_Commands_Generate_GenerateWranglerToml_BundleEntryPath = string;

export type Cli_Commands_Generate_GenerateWranglerToml_EmailDestination = string;

export type Cli_Commands_Generate_GenerateWranglerToml_EmailDestinations = Cli_Commands_Generate_GenerateWranglerToml_EmailDestination[];

export type Cli_Commands_Generate_GenerateWranglerToml_RealBundleDir = string;

export type Cli_Commands_Generate_GenerateWranglerToml_WorkerEntryPath = string;

export type Cli_Commands_Generate_GenerateWranglerToml_WorkerEntryRelativePath = string;

export type Cli_Commands_Generate_GenerateWranglerToml_WorkerEntryImportPath = string;

export type Cli_Commands_Generate_GenerateWranglerToml_WorkerEntryImport = string;

export type Cli_Commands_Generate_GenerateWranglerToml_EntryLines = string[];

export type Cli_Commands_Generate_GenerateWranglerToml_Lines = string[];

/**
 * CLI - Commands - Generate - Get Custom Domain Hostnames.
 *
 * @since 2.2.0
 */
export type Cli_Commands_Generate_GetCustomDomainHostnames_BaseDomain = string;

export type Cli_Commands_Generate_GetCustomDomainHostnames_Returns = string[];

/**
 * CLI - Commands - Generate - Get Database Names.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Generate_GetDatabaseNames_WorkerName = string;

export type Cli_Commands_Generate_GetDatabaseNames_Returns = Shared_DatabaseNames & {};

/**
 * CLI - Commands - Generate - Get Rate Limit Namespace ID.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Generate_GetRateLimitNamespaceId_WorkerName = string;

export type Cli_Commands_Generate_GetRateLimitNamespaceId_Returns = string;

export type Cli_Commands_Generate_GetRateLimitNamespaceId_Hash = string;

/**
 * CLI - Commands - Generate - Get Wrangler Toml Path.
 *
 * @since 2.2.0
 */
export type Cli_Commands_Generate_GetWranglerTomlPath_ConfigPath = string;

export type Cli_Commands_Generate_GetWranglerTomlPath_Returns = string;

/**
 * CLI - Commands - Generate - Is Database Mode Config.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Generate_IsDatabaseModeConfig_Raw = unknown;

export type Cli_Commands_Generate_IsDatabaseModeConfig_Returns = boolean;

export type Cli_Commands_Generate_IsDatabaseModeConfig_Settings = unknown;
