import type { SpawnSyncReturns } from 'node:child_process';

import type { Lib_Schema_Config } from '../../lib/schema.d.ts';
import type { Shared_CloudflareWorkerDomain, Shared_CloudflareZone } from '../../shared.d.ts';
import type { Cli_Commands_Validate_ValidateConfig_Returns } from './validate.d.ts';

/**
 * CLI - Commands - Deploy.
 *
 * @since 2.0.0
 */
export type Cli_Commands_Deploy_ConfigDir = string;

export type Cli_Commands_Deploy_EnvFilePath = string;

export type Cli_Commands_Deploy_EnvTokenKey = string;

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
 * CLI - Commands - Deploy.
 *
 * @since 2.0.0
 */
export type Cli_Commands_Deploy_Deploy_ConfigPath = string;

export type Cli_Commands_Deploy_Deploy_Interactive = boolean;

export type Cli_Commands_Deploy_Deploy_Returns = Promise<void>;

export type Cli_Commands_Deploy_Deploy_Token = string;

export type Cli_Commands_Deploy_Deploy_Result_Valid = Cli_Commands_Validate_ValidateConfig_Returns['valid'];

export type Cli_Commands_Deploy_Deploy_Result_Errors = Cli_Commands_Validate_ValidateConfig_Returns['errors'];

export type Cli_Commands_Deploy_Deploy_Result = {
  valid: Cli_Commands_Deploy_Deploy_Result_Valid;
  errors: Cli_Commands_Deploy_Deploy_Result_Errors;
};

export type Cli_Commands_Deploy_Deploy_Settings = Lib_Schema_Config['settings'];

export type Cli_Commands_Deploy_Deploy_ZoneInfo = Shared_CloudflareZone;

export type Cli_Commands_Deploy_Deploy_WranglerTomlPath = string;

/**
 * CLI - Commands - Deploy.
 *
 * @since 2.0.0
 */
export type Cli_Commands_Deploy_DeployWorker_WranglerTomlPath = string;

export type Cli_Commands_Deploy_DeployWorker_Returns = void;

export type Cli_Commands_Deploy_DeployWorker_WranglerCliPath = string;

export type Cli_Commands_Deploy_DeployWorker_DeployResult = SpawnSyncReturns<string>;

export type Cli_Commands_Deploy_DeployWorker_DeployError = Error;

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
export type Cli_Commands_Deploy_LoadEnvToken_Returns = string | undefined;

export type Cli_Commands_Deploy_LoadEnvToken_EnvValue = string | undefined;

export type Cli_Commands_Deploy_LoadEnvToken_Content = string;

export type Cli_Commands_Deploy_LoadEnvToken_EnvTokenRegex = RegExp;

export type Cli_Commands_Deploy_LoadEnvToken_Match = RegExpMatchArray | null;

export type Cli_Commands_Deploy_LoadEnvToken_Value = string;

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

export type Cli_Commands_Deploy_PrintLinksSummary_Returns = void;

export type Cli_Commands_Deploy_PrintLinksSummary_Links = Lib_Schema_Config['links']['items'];

export type Cli_Commands_Deploy_PrintLinksSummary_Trackers = Lib_Schema_Config['trackers'];

export type Cli_Commands_Deploy_PrintLinksSummary_Settings = Lib_Schema_Config['settings'];

export type Cli_Commands_Deploy_PrintLinksSummary_FallbackUrl = Lib_Schema_Config['links']['fallback_url'];

/**
 * CLI - Commands - Deploy.
 *
 * @since 2.0.0
 */
export type Cli_Commands_Deploy_PromptForApiToken_Returns = Promise<string>;

export type Cli_Commands_Deploy_PromptForApiToken_PromptResultApiToken = string | undefined;

export type Cli_Commands_Deploy_PromptForApiToken_PromptResult = {
  apiToken: Cli_Commands_Deploy_PromptForApiToken_PromptResultApiToken;
};

export type Cli_Commands_Deploy_PromptForApiToken_ApiToken = string | undefined;

export type Cli_Commands_Deploy_PromptForApiToken_Token = string;

export type Cli_Commands_Deploy_PromptForApiToken_VerifyResult = boolean;

/**
 * CLI - Commands - Deploy.
 *
 * @since 2.0.0
 */
export type Cli_Commands_Deploy_ResolveApiToken_Interactive = boolean;

export type Cli_Commands_Deploy_ResolveApiToken_Returns = Promise<string>;

export type Cli_Commands_Deploy_ResolveApiToken_EnvToken = string | undefined;

export type Cli_Commands_Deploy_ResolveApiToken_EnvTokenValid = boolean;

/**
 * CLI - Commands - Deploy.
 *
 * @since 2.0.0
 */
export type Cli_Commands_Deploy_SaveEnvToken_Token = string;

export type Cli_Commands_Deploy_SaveEnvToken_Returns = void;

export type Cli_Commands_Deploy_SaveEnvToken_Content = string;

export type Cli_Commands_Deploy_SaveEnvToken_Regex = RegExp;

export type Cli_Commands_Deploy_SaveEnvToken_Replaced = string;

export type Cli_Commands_Deploy_SaveEnvToken_AppendedLines = string[];

export type Cli_Commands_Deploy_SaveEnvToken_Appended = string;

export type Cli_Commands_Deploy_SaveEnvToken_NewContent = string;

/**
 * CLI - Commands - Deploy.
 *
 * @since 2.0.0
 */
export type Cli_Commands_Deploy_VerifyPermissions_Token = string;

export type Cli_Commands_Deploy_VerifyPermissions_BaseDomain = string;

export type Cli_Commands_Deploy_VerifyPermissions_Interactive = boolean;

export type Cli_Commands_Deploy_VerifyPermissions_Returns = Promise<Shared_CloudflareZone>;

export type Cli_Commands_Deploy_VerifyPermissions_ZoneInfo = Shared_CloudflareZone;

export type Cli_Commands_Deploy_VerifyPermissions_Missing = string[];

export type Cli_Commands_Deploy_VerifyPermissions_MissingMessage = string;

export type Cli_Commands_Deploy_VerifyPermissions_PermissionsError = Error;

export type Cli_Commands_Deploy_VerifyPermissions_PromptResultReady = boolean | undefined;

export type Cli_Commands_Deploy_VerifyPermissions_PromptResult = {
  ready: Cli_Commands_Deploy_VerifyPermissions_PromptResultReady;
};

export type Cli_Commands_Deploy_VerifyPermissions_Ready = boolean | undefined;
