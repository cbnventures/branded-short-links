import type {
  askToContinue,
  deployDatabaseMode,
  deployFailedMessage,
  getDeployUnknownMessage,
} from '../../../cli/commands/database.js';
import type { Lib_Schema_AppAccessUserConfig, Lib_Schema_Config } from '../../lib/schema.d.ts';
import type {
  Shared_CloudflareAccount,
  Shared_CloudflareTarget,
  Shared_CloudflareWorkerDomain,
  Shared_CloudflareZone,
  Shared_ReplacedShortKeys,
} from '../../shared.d.ts';
import type { Cli_Commands_Validate_ValidateConfig_Returns } from './validate.d.ts';

/**
 * CLI - Commands - Deploy.
 *
 * @since 2.0.0
 */
export type Cli_Commands_Deploy_EnvTokenKey = string;

export type Cli_Commands_Deploy_EnvAccountIdKey = string;

export type Cli_Commands_Deploy_ReplacedKeyDays = number;

/**
 * CLI - Commands - Deploy - Public Host Cache.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Deploy_PublicHostCache = Map<string, Promise<string>>;

/**
 * CLI - Commands - Deploy - Check Custom Domains.
 *
 * @since 2.2.0
 */
export type Cli_Commands_Deploy_CheckCustomDomains_Token = string;

export type Cli_Commands_Deploy_CheckCustomDomains_ZoneInfo = Shared_CloudflareZone;

export type Cli_Commands_Deploy_CheckCustomDomains_WorkerName = string;

export type Cli_Commands_Deploy_CheckCustomDomains_BaseDomain = string;

export type Cli_Commands_Deploy_CheckCustomDomains_Returns = Promise<void>;

export type Cli_Commands_Deploy_CheckCustomDomains_Hostname = string;

export type Cli_Commands_Deploy_CheckCustomDomains_Hostnames = Cli_Commands_Deploy_CheckCustomDomains_Hostname[];

export type Cli_Commands_Deploy_CheckCustomDomains_Domains = Shared_CloudflareWorkerDomain[];

export type Cli_Commands_Deploy_CheckCustomDomains_ErrorMessage = string;

export type Cli_Commands_Deploy_CheckCustomDomains_AttachedHostnames = Cli_Commands_Deploy_CheckCustomDomains_Hostname[];

export type Cli_Commands_Deploy_CheckCustomDomains_UnattachedHostnames = Cli_Commands_Deploy_CheckCustomDomains_Hostname[];

export type Cli_Commands_Deploy_CheckCustomDomains_PendingRecord = string;

export type Cli_Commands_Deploy_CheckCustomDomains_PendingRecords = Cli_Commands_Deploy_CheckCustomDomains_PendingRecord[];

/**
 * CLI - Commands - Deploy - Check Public Address.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Deploy_CheckPublicAddress_Token = string;

export type Cli_Commands_Deploy_CheckPublicAddress_Target = Shared_CloudflareTarget;

export type Cli_Commands_Deploy_CheckPublicAddress_WorkerName = string;

export type Cli_Commands_Deploy_CheckPublicAddress_PublicHost = string;

export type Cli_Commands_Deploy_CheckPublicAddress_Returns = Promise<void>;

/**
 * CLI - Commands - Deploy.
 *
 * @since 2.0.0
 */
export type Cli_Commands_Deploy_Deploy_ConfigPath = string;

export type Cli_Commands_Deploy_Deploy_Interactive = boolean;

export type Cli_Commands_Deploy_Deploy_Returns = Promise<void>;

export type Cli_Commands_Deploy_Deploy_ActiveConfigDir = string;

export type Cli_Commands_Deploy_Deploy_Token = string;

export type Cli_Commands_Deploy_Deploy_Result_Valid = Cli_Commands_Validate_ValidateConfig_Returns['valid'];

export type Cli_Commands_Deploy_Deploy_Result_Errors = Cli_Commands_Validate_ValidateConfig_Returns['errors'];

export type Cli_Commands_Deploy_Deploy_Result = {
  valid: Cli_Commands_Deploy_Deploy_Result_Valid;
  errors: Cli_Commands_Deploy_Deploy_Result_Errors;
};

export type Cli_Commands_Deploy_Deploy_DatabaseModule_AskToContinue = typeof askToContinue;

export type Cli_Commands_Deploy_Deploy_DatabaseModule_DeployDatabaseMode = typeof deployDatabaseMode;

export type Cli_Commands_Deploy_Deploy_DatabaseModule_DeployFailedMessage = typeof deployFailedMessage;

export type Cli_Commands_Deploy_Deploy_DatabaseModule_GetDeployUnknownMessage = typeof getDeployUnknownMessage;

export type Cli_Commands_Deploy_Deploy_DatabaseModule = {
  askToContinue: Cli_Commands_Deploy_Deploy_DatabaseModule_AskToContinue;
  deployDatabaseMode: Cli_Commands_Deploy_Deploy_DatabaseModule_DeployDatabaseMode;
  deployFailedMessage: Cli_Commands_Deploy_Deploy_DatabaseModule_DeployFailedMessage;
  getDeployUnknownMessage: Cli_Commands_Deploy_Deploy_DatabaseModule_GetDeployUnknownMessage;
};

export type Cli_Commands_Deploy_Deploy_Config = Lib_Schema_Config & {};

export type Cli_Commands_Deploy_Deploy_Users = Lib_Schema_AppAccessUserConfig[] & {};

export type Cli_Commands_Deploy_Deploy_ShortKeyUsers = Lib_Schema_AppAccessUserConfig[] & {};

export type Cli_Commands_Deploy_Deploy_Settings = Lib_Schema_Config['settings'];

export type Cli_Commands_Deploy_Deploy_Target = Shared_CloudflareTarget;

export type Cli_Commands_Deploy_Deploy_Replaced = Shared_ReplacedShortKeys & {};

export type Cli_Commands_Deploy_Deploy_WranglerTomlPath = string;

export type Cli_Commands_Deploy_Deploy_PublicHost = string;

export type Cli_Commands_Deploy_Deploy_Outcome = 'failed' | 'published' | 'unknown';

/**
 * CLI - Commands - Deploy.
 *
 * @since 2.0.0
 */
export type Cli_Commands_Deploy_DeployWorker_WranglerTomlPath = string;

export type Cli_Commands_Deploy_DeployWorker_Token = string | undefined;

export type Cli_Commands_Deploy_DeployWorker_AccountId = string;

export type Cli_Commands_Deploy_DeployWorker_Returns = void;

export type Cli_Commands_Deploy_DeployWorker_DeployError = Error;

/**
 * CLI - Commands - Deploy - Get Onboarding URL.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Deploy_GetOnboardingUrl_AccountId = string;

export type Cli_Commands_Deploy_GetOnboardingUrl_Returns = string;

/**
 * CLI - Commands - Deploy - Get Workers Dev Url.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Deploy_GetWorkersDevUrl_Token = string;

export type Cli_Commands_Deploy_GetWorkersDevUrl_AccountId = string;

export type Cli_Commands_Deploy_GetWorkersDevUrl_WorkerName = string;

export type Cli_Commands_Deploy_GetWorkersDevUrl_Returns = Promise<string | undefined>;

export type Cli_Commands_Deploy_GetWorkersDevUrl_Subdomain = string | undefined;

/**
 * CLI - Commands - Deploy.
 *
 * @since 2.0.0
 */
export type Cli_Commands_Deploy_GetZoneInfo_Token = string;

export type Cli_Commands_Deploy_GetZoneInfo_BaseDomain = string;

export type Cli_Commands_Deploy_GetZoneInfo_Returns = Promise<Shared_CloudflareZone>;

export type Cli_Commands_Deploy_GetZoneInfo_Parts = string[];

export type Cli_Commands_Deploy_GetZoneInfo_I = number;

export type Cli_Commands_Deploy_GetZoneInfo_Candidate = string;

export type Cli_Commands_Deploy_GetZoneInfo_Zone = Shared_CloudflareZone | undefined;

export type Cli_Commands_Deploy_GetZoneInfo_ZoneError = Error;

/**
 * CLI - Commands - Deploy.
 *
 * @since 2.0.0
 */
export type Cli_Commands_Deploy_LoadEnvToken_ConfigDir = string;

export type Cli_Commands_Deploy_LoadEnvToken_Returns = string | undefined;

/**
 * CLI - Commands - Deploy.
 *
 * @since 2.2.2
 */
export type Cli_Commands_Deploy_PrintAppAccessHint_ConfigPath = string;

export type Cli_Commands_Deploy_PrintAppAccessHint_Returns = void;

export type Cli_Commands_Deploy_PrintAppAccessHint_Config = Lib_Schema_Config & {};

export type Cli_Commands_Deploy_PrintAppAccessHint_Usernames = string[];

/**
 * CLI - Commands - Deploy.
 *
 * @since 2.0.0
 */
export type Cli_Commands_Deploy_PrintLinksSummary_ConfigPath = string;

export type Cli_Commands_Deploy_PrintLinksSummary_PublicHost = string;

export type Cli_Commands_Deploy_PrintLinksSummary_Returns = void;

export type Cli_Commands_Deploy_PrintLinksSummary_Links = Lib_Schema_Config['links']['items'];

export type Cli_Commands_Deploy_PrintLinksSummary_Trackers = Lib_Schema_Config['trackers'];

export type Cli_Commands_Deploy_PrintLinksSummary_FallbackUrl = Lib_Schema_Config['links']['fallback_url'];

export type Cli_Commands_Deploy_PrintLinksSummary_LinkUrl = string;

/**
 * CLI - Commands - Deploy.
 *
 * @since 2.0.0
 */
export type Cli_Commands_Deploy_PromptForApiToken_ConfigDir = string;

export type Cli_Commands_Deploy_PromptForApiToken_Returns = Promise<string>;

export type Cli_Commands_Deploy_PromptForApiToken_PromptResultApiToken = string | undefined;

export type Cli_Commands_Deploy_PromptForApiToken_PromptResult = {
  apiToken: Cli_Commands_Deploy_PromptForApiToken_PromptResultApiToken;
};

export type Cli_Commands_Deploy_PromptForApiToken_ApiToken = string | undefined;

export type Cli_Commands_Deploy_PromptForApiToken_Token = string;

export type Cli_Commands_Deploy_PromptForApiToken_VerifyResult = boolean;

/**
 * CLI - Commands - Deploy - Publish Worker.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Deploy_PublishWorker_Token = string;

export type Cli_Commands_Deploy_PublishWorker_AccountId = string;

export type Cli_Commands_Deploy_PublishWorker_WorkerName = string;

export type Cli_Commands_Deploy_PublishWorker_WranglerTomlPath = string;

export type Cli_Commands_Deploy_PublishWorker_Returns = Promise<'failed' | 'published' | 'unknown'>;

export type Cli_Commands_Deploy_PublishWorker_Before_Id = string | undefined;

export type Cli_Commands_Deploy_PublishWorker_Before = {
  id: Cli_Commands_Deploy_PublishWorker_Before_Id;
} | undefined;

export type Cli_Commands_Deploy_PublishWorker_After_Id = string | undefined;

export type Cli_Commands_Deploy_PublishWorker_After = {
  id: Cli_Commands_Deploy_PublishWorker_After_Id;
} | undefined;

export type Cli_Commands_Deploy_PublishWorker_ExitedCleanly = boolean;

/**
 * CLI - Commands - Deploy - Remove Control Characters.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Deploy_RemoveControlCharacters_Text = string;

export type Cli_Commands_Deploy_RemoveControlCharacters_Returns = string;

/**
 * CLI - Commands - Deploy - Replace Short Keys.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Deploy_ReplaceShortKeys_ConfigPath = string;

export type Cli_Commands_Deploy_ReplaceShortKeys_Config = Lib_Schema_Config & {};

export type Cli_Commands_Deploy_ReplaceShortKeys_Now = number;

export type Cli_Commands_Deploy_ReplaceShortKeys_Returns = Shared_ReplacedShortKeys & {};

export type Cli_Commands_Deploy_ReplaceShortKeys_NewKeys = Map<string, string>;

export type Cli_Commands_Deploy_ReplaceShortKeys_Today = string;

export type Cli_Commands_Deploy_ReplaceShortKeys_OldestKept = number;

export type Cli_Commands_Deploy_ReplaceShortKeys_Changed = boolean;

export type Cli_Commands_Deploy_ReplaceShortKeys_Users = Lib_Schema_AppAccessUserConfig[] & {};

export type Cli_Commands_Deploy_ReplaceShortKeys_NewKey = string;

export type Cli_Commands_Deploy_ReplaceShortKeys_BackupPath = string | undefined;

/**
 * CLI - Commands - Deploy - Require Permissions.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Deploy_RequirePermissions_Token = string;

export type Cli_Commands_Deploy_RequirePermissions_ZoneId = string | undefined;

export type Cli_Commands_Deploy_RequirePermissions_AccountId = string;

export type Cli_Commands_Deploy_RequirePermissions_Interactive = boolean;

export type Cli_Commands_Deploy_RequirePermissions_IncludeDatabase = boolean;

export type Cli_Commands_Deploy_RequirePermissions_Returns = Promise<void>;

export type Cli_Commands_Deploy_RequirePermissions_Missing = string[];

export type Cli_Commands_Deploy_RequirePermissions_MissingMessage = string;

export type Cli_Commands_Deploy_RequirePermissions_PermissionsError = Error;

export type Cli_Commands_Deploy_RequirePermissions_PromptResultReady = boolean | undefined;

export type Cli_Commands_Deploy_RequirePermissions_PromptResult = {
  ready: Cli_Commands_Deploy_RequirePermissions_PromptResultReady;
};

export type Cli_Commands_Deploy_RequirePermissions_Ready = boolean | undefined;

/**
 * CLI - Commands - Deploy - Require Public Host.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Deploy_RequirePublicHost_Target = Shared_CloudflareTarget;

export type Cli_Commands_Deploy_RequirePublicHost_Returns = string;

/**
 * CLI - Commands - Deploy - Require Workers Dev Host.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Deploy_RequireWorkersDevHost_Token = string;

export type Cli_Commands_Deploy_RequireWorkersDevHost_AccountId = string;

export type Cli_Commands_Deploy_RequireWorkersDevHost_WorkerName = string;

export type Cli_Commands_Deploy_RequireWorkersDevHost_Returns = Promise<string>;

export type Cli_Commands_Deploy_RequireWorkersDevHost_WorkersDevUrl = string | undefined;

/**
 * CLI - Commands - Deploy - Resolve Account Id.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Deploy_ResolveAccountId_Token = string;

export type Cli_Commands_Deploy_ResolveAccountId_ConfigDir = string;

export type Cli_Commands_Deploy_ResolveAccountId_Interactive = boolean;

export type Cli_Commands_Deploy_ResolveAccountId_Returns = Promise<string | undefined>;

export type Cli_Commands_Deploy_ResolveAccountId_Accounts = Shared_CloudflareAccount[];

export type Cli_Commands_Deploy_ResolveAccountId_EnvFilePath = string;

export type Cli_Commands_Deploy_ResolveAccountId_ConfiguredId = string | undefined;

export type Cli_Commands_Deploy_ResolveAccountId_ConfiguredAccount = Shared_CloudflareAccount | undefined;

export type Cli_Commands_Deploy_ResolveAccountId_OnlyAccount = Shared_CloudflareAccount | undefined;

export type Cli_Commands_Deploy_ResolveAccountId_PromptResultAccountId = string | undefined;

export type Cli_Commands_Deploy_ResolveAccountId_PromptResult = {
  accountId: Cli_Commands_Deploy_ResolveAccountId_PromptResultAccountId;
};

export type Cli_Commands_Deploy_ResolveAccountId_AccountId = string | undefined;

/**
 * CLI - Commands - Deploy.
 *
 * @since 2.0.0
 */
export type Cli_Commands_Deploy_ResolveApiToken_Interactive = boolean;

export type Cli_Commands_Deploy_ResolveApiToken_ConfigDir = string;

export type Cli_Commands_Deploy_ResolveApiToken_Returns = Promise<string>;

export type Cli_Commands_Deploy_ResolveApiToken_EnvToken = string | undefined;

export type Cli_Commands_Deploy_ResolveApiToken_EnvTokenValid = boolean;

/**
 * CLI - Commands - Deploy - Resolve Public Host.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Deploy_ResolvePublicHost_ConfigPath = string;

export type Cli_Commands_Deploy_ResolvePublicHost_Settings = Lib_Schema_Config['settings'];

export type Cli_Commands_Deploy_ResolvePublicHost_Interactive = boolean;

export type Cli_Commands_Deploy_ResolvePublicHost_Returns = Promise<string>;

export type Cli_Commands_Deploy_ResolvePublicHost_CustomDomain = string | undefined;

export type Cli_Commands_Deploy_ResolvePublicHost_ConfigDir = string;

export type Cli_Commands_Deploy_ResolvePublicHost_CacheKey = string;

export type Cli_Commands_Deploy_ResolvePublicHost_Cached = Promise<string> | undefined;

export type Cli_Commands_Deploy_ResolvePublicHost_Lookup = Promise<string>;

export type Cli_Commands_Deploy_ResolvePublicHost_Token = string;

export type Cli_Commands_Deploy_ResolvePublicHost_AccountId = string | undefined;

/**
 * CLI - Commands - Deploy.
 *
 * @since 2.0.0
 */
export type Cli_Commands_Deploy_SaveEnvToken_Token = string;

export type Cli_Commands_Deploy_SaveEnvToken_TargetDir = string;

export type Cli_Commands_Deploy_SaveEnvToken_Returns = void;

/**
 * CLI - Commands - Deploy - Verify Permissions.
 *
 * @since 2.0.0
 */
export type Cli_Commands_Deploy_VerifyPermissions_Token = string;

export type Cli_Commands_Deploy_VerifyPermissions_Settings = Lib_Schema_Config['settings'];

export type Cli_Commands_Deploy_VerifyPermissions_ConfigDir = string;

export type Cli_Commands_Deploy_VerifyPermissions_Interactive = boolean;

export type Cli_Commands_Deploy_VerifyPermissions_IncludeDatabase = boolean;

export type Cli_Commands_Deploy_VerifyPermissions_NeedsHost = boolean;

export type Cli_Commands_Deploy_VerifyPermissions_Returns = Promise<Shared_CloudflareTarget>;

export type Cli_Commands_Deploy_VerifyPermissions_CustomDomain = string | undefined;

export type Cli_Commands_Deploy_VerifyPermissions_Zone = Shared_CloudflareZone;

export type Cli_Commands_Deploy_VerifyPermissions_AccountId = string | undefined;
