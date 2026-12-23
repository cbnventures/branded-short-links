import type { Lib_Schema_Config, Lib_Schema_DatabaseConfig } from '../../../lib/schema.d.ts';

/**
 * Tests - CLI - Commands - Generate - Generate Wrangler Toml.
 *
 * @since 2.0.0
 */
export type Tests_Cli_Commands_Generate_GenerateWranglerToml_TempDir = string | undefined;

export type Tests_Cli_Commands_Generate_GenerateWranglerToml_ConfigPath = string | undefined;

export type Tests_Cli_Commands_Generate_GenerateWranglerToml_OutputPath = string | undefined;

export type Tests_Cli_Commands_Generate_GenerateWranglerToml_ValidConfig = Lib_Schema_Config & {};

export type Tests_Cli_Commands_Generate_GenerateWranglerToml_OsTmpDir = string;

export type Tests_Cli_Commands_Generate_GenerateWranglerToml_TempDirPath = string;

export type Tests_Cli_Commands_Generate_GenerateWranglerToml_ConfigContent = string;

/**
 * Tests - CLI - Commands - Generate - Generate Wrangler Toml - File Ends With Newline.
 *
 * @since 2.0.0
 */
export type Tests_Cli_Commands_Generate_GenerateWranglerToml_FileEndsWithNewline_Output = string;

export type Tests_Cli_Commands_Generate_GenerateWranglerToml_FileEndsWithNewline_EndsWithNewline = boolean;

/**
 * Tests - CLI - Commands - Generate - Generate Wrangler Toml - Keeps Workers Dev Off When A Base Domain Is Set.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Generate_GenerateWranglerToml_KeepsWorkersDevOffWhenABaseDomainIsSet_Output = string;

/**
 * Tests - CLI - Commands - Generate - Generate Wrangler Toml - Output Contains Name Branded Short Links.
 *
 * @since 2.0.0
 */
export type Tests_Cli_Commands_Generate_GenerateWranglerToml_OutputContainsNameBrandedShortLinks_Output = string;

/**
 * Tests - CLI - Commands - Generate - Generate Wrangler Toml - Output Is Written To Specified Path.
 *
 * @since 2.0.0
 */
export type Tests_Cli_Commands_Generate_GenerateWranglerToml_OutputIsWrittenToSpecifiedPath_CustomPath = string;

export type Tests_Cli_Commands_Generate_GenerateWranglerToml_OutputIsWrittenToSpecifiedPath_CustomPathExists = boolean;

export type Tests_Cli_Commands_Generate_GenerateWranglerToml_OutputIsWrittenToSpecifiedPath_Output = string;

/**
 * Tests - CLI - Commands - Generate - Generate Wrangler Toml - Points Main At The Bundled Entry And Writes No Vars.
 *
 * @since 2.2.0
 */
export type Tests_Cli_Commands_Generate_GenerateWranglerToml_PointsMainAtTheBundledEntryAndWritesNoVars_Output = string;

export type Tests_Cli_Commands_Generate_GenerateWranglerToml_PointsMainAtTheBundledEntryAndWritesNoVars_BundleEntryPath = string;

/**
 * Tests - CLI - Commands - Generate - Generate Wrangler Toml - Resolves The Worker Import From A Symlinked Config Folder.
 *
 * @since 2.2.0
 */
export type Tests_Cli_Commands_Generate_GenerateWranglerToml_ResolvesTheWorkerImportFromASymlinkedConfigFolder_RealDir = string;

export type Tests_Cli_Commands_Generate_GenerateWranglerToml_ResolvesTheWorkerImportFromASymlinkedConfigFolder_LinkedDir = string;

export type Tests_Cli_Commands_Generate_GenerateWranglerToml_ResolvesTheWorkerImportFromASymlinkedConfigFolder_BundleDir = string;

export type Tests_Cli_Commands_Generate_GenerateWranglerToml_ResolvesTheWorkerImportFromASymlinkedConfigFolder_EntryLines = string[];

export type Tests_Cli_Commands_Generate_GenerateWranglerToml_ResolvesTheWorkerImportFromASymlinkedConfigFolder_ImportPath = string;

/**
 * Tests - CLI - Commands - Generate - Generate Wrangler Toml - Routes Include Base Domain But Not Www Base Domain For Subdomain.
 *
 * @since 2.0.0
 */
export type Tests_Cli_Commands_Generate_GenerateWranglerToml_RoutesIncludeBaseDomainButNotWwwBaseDomainForSubdomain_Output = string;

/**
 * Tests - CLI - Commands - Generate - Generate Wrangler Toml - Routes Include Www Base Domain For Root Domain.
 *
 * @since 2.0.0
 */
export type Tests_Cli_Commands_Generate_GenerateWranglerToml_RoutesIncludeWwwBaseDomainForRootDomain_RootDomainConfig = Lib_Schema_Config & {};

export type Tests_Cli_Commands_Generate_GenerateWranglerToml_RoutesIncludeWwwBaseDomainForRootDomain_RootConfigContent = string;

export type Tests_Cli_Commands_Generate_GenerateWranglerToml_RoutesIncludeWwwBaseDomainForRootDomain_Output = string;

/**
 * Tests - CLI - Commands - Generate - Generate Wrangler Toml - Turns On Workers Dev And Writes No Routes Without A Base Domain.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Generate_GenerateWranglerToml_TurnsOnWorkersDevAndWritesNoRoutesWithoutABaseDomain_WorkersDevConfig = Lib_Schema_Config & {};

export type Tests_Cli_Commands_Generate_GenerateWranglerToml_TurnsOnWorkersDevAndWritesNoRoutesWithoutABaseDomain_Output = string;

/**
 * Tests - CLI - Commands - Generate - Generate Wrangler Toml - Writes Email Binding For Email Notifiers.
 *
 * @since 2.2.0
 */
export type Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesEmailBindingForEmailNotifiers_EmailConfig = Lib_Schema_Config & {};

export type Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesEmailBindingForEmailNotifiers_EmailConfigContent = string;

export type Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesEmailBindingForEmailNotifiers_Output = string;

/**
 * Tests - CLI - Commands - Generate - Generate Wrangler Toml - Writes Next To The Config File By Default.
 *
 * @since 2.2.0
 */
export type Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesNextToTheConfigFileByDefault_WranglerTomlPath = string;

export type Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesNextToTheConfigFileByDefault_BundleEntryPath = string;

/**
 * Tests - CLI - Commands - Generate - Generate Wrangler Toml - Writes The Config And An Entry That Imports The Worker.
 *
 * @since 2.2.0
 */
export type Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesTheConfigAndAnEntryThatImportsTheWorker_BundleDir = string;

export type Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesTheConfigAndAnEntryThatImportsTheWorker_BundleConfigPath = string;

export type Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesTheConfigAndAnEntryThatImportsTheWorker_BundleEntryPath = string;

export type Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesTheConfigAndAnEntryThatImportsTheWorker_BundledConfig = unknown;

export type Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesTheConfigAndAnEntryThatImportsTheWorker_ExpectedConfig = Lib_Schema_Config & {};

export type Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesTheConfigAndAnEntryThatImportsTheWorker_Entry = string;

export type Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesTheConfigAndAnEntryThatImportsTheWorker_WorkerEntryPath = string;

export type Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesTheConfigAndAnEntryThatImportsTheWorker_ExpectedImport = string;

/**
 * Tests - CLI - Commands - Generate - Generate Wrangler Toml In Database Mode.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Generate_GenerateWranglerTomlInDatabaseMode_TempDir = string | undefined;

export type Tests_Cli_Commands_Generate_GenerateWranglerTomlInDatabaseMode_ConfigPath = string | undefined;

export type Tests_Cli_Commands_Generate_GenerateWranglerTomlInDatabaseMode_DatabaseConfig = Lib_Schema_DatabaseConfig & {};

/**
 * Tests - CLI - Commands - Generate - Generate Wrangler Toml In Database Mode - Adds The Failed Sign In Rate Limit With A Namespace For This Worker.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Generate_GenerateWranglerTomlInDatabaseMode_AddsTheFailedSignInRateLimitWithANamespaceForThisWorker_Output = string;

export type Tests_Cli_Commands_Generate_GenerateWranglerTomlInDatabaseMode_AddsTheFailedSignInRateLimitWithANamespaceForThisWorker_NamespaceId = string;

/**
 * Tests - CLI - Commands - Generate - Generate Wrangler Toml In Database Mode - Binds Both Databases With Their Migrations And Adds A Daily Cron.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Generate_GenerateWranglerTomlInDatabaseMode_BindsBothDatabasesWithTheirMigrationsAndAddsADailyCron_Output = string;

/**
 * Tests - CLI - Commands - Generate - Generate Wrangler Toml In Database Mode - Bundles Only The Settings And Notifiers.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Generate_GenerateWranglerTomlInDatabaseMode_BundlesOnlyTheSettingsAndNotifiers_BundledConfig = Record<string, unknown>;

/**
 * Tests - CLI - Commands - Generate - Generate Wrangler Toml In Database Mode - Never Bundles The Terminal Access Key.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Generate_GenerateWranglerTomlInDatabaseMode_NeverBundlesTheTerminalAccessKey_ConfigWithCliAccess = Record<string, unknown>;

export type Tests_Cli_Commands_Generate_GenerateWranglerTomlInDatabaseMode_NeverBundlesTheTerminalAccessKey_BundledText = string;

export type Tests_Cli_Commands_Generate_GenerateWranglerTomlInDatabaseMode_NeverBundlesTheTerminalAccessKey_TomlText = string;

/**
 * Tests - CLI - Commands - Generate - Generate Wrangler Toml In Database Mode - Refuses Database Mode Without The Database Ids.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Generate_GenerateWranglerTomlInDatabaseMode_RefusesDatabaseModeWithoutTheDatabaseIds_TomlPath = string;
