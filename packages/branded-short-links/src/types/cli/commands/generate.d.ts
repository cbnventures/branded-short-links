import type { Lib_Schema_Config } from '../../lib/schema.d.ts';

/**
 * CLI - Commands - Generate.
 *
 * @since 2.0.0
 */
export type Cli_Commands_Generate_GenerateWranglerToml_ConfigPath = string;

export type Cli_Commands_Generate_GenerateWranglerToml_OutputPath = string | undefined;

export type Cli_Commands_Generate_GenerateWranglerToml_AccountId = string;

export type Cli_Commands_Generate_GenerateWranglerToml_Returns = void;

export type Cli_Commands_Generate_GenerateWranglerToml_Config_Settings = Lib_Schema_Config['settings'];

export type Cli_Commands_Generate_GenerateWranglerToml_Config_Links = Lib_Schema_Config['links'];

export type Cli_Commands_Generate_GenerateWranglerToml_Config_Trackers = Lib_Schema_Config['trackers'];

export type Cli_Commands_Generate_GenerateWranglerToml_Config_Notifiers = NonNullable<Lib_Schema_Config['notifiers']>;

export type Cli_Commands_Generate_GenerateWranglerToml_Config_AppAccess = Lib_Schema_Config['app_access'];

export type Cli_Commands_Generate_GenerateWranglerToml_Config = {
  settings: Cli_Commands_Generate_GenerateWranglerToml_Config_Settings;
  links: Cli_Commands_Generate_GenerateWranglerToml_Config_Links;
  trackers: Cli_Commands_Generate_GenerateWranglerToml_Config_Trackers;
  notifiers: Cli_Commands_Generate_GenerateWranglerToml_Config_Notifiers;
  app_access?: Cli_Commands_Generate_GenerateWranglerToml_Config_AppAccess;
};

export type Cli_Commands_Generate_GenerateWranglerToml_Settings = Lib_Schema_Config['settings'];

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
 * CLI - Commands - Generate - Get Wrangler Toml Path.
 *
 * @since 2.2.0
 */
export type Cli_Commands_Generate_GetWranglerTomlPath_ConfigPath = string;

export type Cli_Commands_Generate_GetWranglerTomlPath_Returns = string;
