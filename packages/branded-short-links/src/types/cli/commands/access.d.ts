import type { QrCodeGenerateResult } from 'uqr';

import type { resolvePublicHost } from '../../../cli/commands/deploy.js';
import type {
  Lib_Schema_AppAccessConfig,
  Lib_Schema_AppAccessUserConfig,
  Lib_Schema_Config,
} from '../../lib/schema.d.ts';
import type { Shared_AccessTokenList } from '../../shared.d.ts';

/**
 * CLI - Commands - Access - Add Access User.
 *
 * @since 2.1.0
 */
export type Cli_Commands_Access_AddAccessUser_ConfigPath = string;

export type Cli_Commands_Access_AddAccessUser_Username = string;

export type Cli_Commands_Access_AddAccessUser_Returns = Lib_Schema_AppAccessUserConfig;

export type Cli_Commands_Access_AddAccessUser_Config = Lib_Schema_Config & {};

export type Cli_Commands_Access_AddAccessUser_NormalizedUsername = string;

export type Cli_Commands_Access_AddAccessUser_Users = Lib_Schema_AppAccessUserConfig[] & {};

export type Cli_Commands_Access_AddAccessUser_AccessKey = string;

export type Cli_Commands_Access_AddAccessUser_User = Lib_Schema_AppAccessUserConfig & {};

/**
 * CLI - Commands - Access - Build Add Worker URL.
 *
 * @since 2.2.0
 */
export type Cli_Commands_Access_BuildAddWorkerUrl_Host = string;

export type Cli_Commands_Access_BuildAddWorkerUrl_Username = string;

export type Cli_Commands_Access_BuildAddWorkerUrl_AccessKey = string;

export type Cli_Commands_Access_BuildAddWorkerUrl_Returns = string;

export type Cli_Commands_Access_BuildAddWorkerUrl_EncodedHost = string;

export type Cli_Commands_Access_BuildAddWorkerUrl_EncodedUsername = string;

export type Cli_Commands_Access_BuildAddWorkerUrl_EncodedAccessKey = string;

/**
 * CLI - Commands - Access - Check Access Key Format.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Access_CheckAccessKeyFormat_Format = string | undefined;

export type Cli_Commands_Access_CheckAccessKeyFormat_Returns = void;

/**
 * CLI - Commands - Access - Generate Access Key.
 *
 * @since 2.1.0
 */
export type Cli_Commands_Access_GenerateAccessKey_Returns = string;

export type Cli_Commands_Access_GenerateAccessKey_RandomValue = string;

/**
 * CLI - Commands - Access - Get Add Worker Host.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Access_GetAddWorkerHost_ConfigPath = string;

export type Cli_Commands_Access_GetAddWorkerHost_Interactive = boolean;

export type Cli_Commands_Access_GetAddWorkerHost_Returns = Promise<string>;

export type Cli_Commands_Access_GetAddWorkerHost_Config = Lib_Schema_Config & {};

export type Cli_Commands_Access_GetAddWorkerHost_DeployModule_ResolvePublicHost = typeof resolvePublicHost;

export type Cli_Commands_Access_GetAddWorkerHost_DeployModule = {
  resolvePublicHost: Cli_Commands_Access_GetAddWorkerHost_DeployModule_ResolvePublicHost;
};

/**
 * CLI - Commands - Access - Get Add Worker URL.
 *
 * @since 2.2.0
 */
export type Cli_Commands_Access_GetAddWorkerUrl_ConfigPath = string;

export type Cli_Commands_Access_GetAddWorkerUrl_Username = string;

export type Cli_Commands_Access_GetAddWorkerUrl_Interactive = boolean;

export type Cli_Commands_Access_GetAddWorkerUrl_Returns = Promise<string>;

export type Cli_Commands_Access_GetAddWorkerUrl_Config = Lib_Schema_Config & {};

export type Cli_Commands_Access_GetAddWorkerUrl_NormalizedUsername = string;

export type Cli_Commands_Access_GetAddWorkerUrl_Users = Lib_Schema_AppAccessUserConfig[] & {};

export type Cli_Commands_Access_GetAddWorkerUrl_User = Lib_Schema_AppAccessUserConfig | undefined;

export type Cli_Commands_Access_GetAddWorkerUrl_PublicHost = string;

/**
 * CLI - Commands - Access - List Access Users.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_Access_ListAccessUsers_ConfigPath = string;

export type Cli_Commands_Access_ListAccessUsers_Returns = Shared_AccessTokenList;

export type Cli_Commands_Access_ListAccessUsers_Config = Lib_Schema_Config & {};

export type Cli_Commands_Access_ListAccessUsers_Users = Lib_Schema_AppAccessUserConfig[] & {};

export type Cli_Commands_Access_ListAccessUsers_KeyHint = string | undefined;

/**
 * CLI - Commands - Access - Normalize Access Username.
 *
 * @since 2.1.0
 */
export type Cli_Commands_Access_NormalizeAccessUsername_Username = string;

export type Cli_Commands_Access_NormalizeAccessUsername_Returns = string;

export type Cli_Commands_Access_NormalizeAccessUsername_NormalizedUsername = string;

/**
 * CLI - Commands - Access - Print Add Worker Qr Code.
 *
 * @since 2.2.0
 */
export type Cli_Commands_Access_PrintAddWorkerQrCode_AddWorkerUrl = string;

export type Cli_Commands_Access_PrintAddWorkerQrCode_Returns = void;

export type Cli_Commands_Access_PrintAddWorkerQrCode_QrCode = string;

export type Cli_Commands_Access_PrintAddWorkerQrCode_Lines = string[];

export type Cli_Commands_Access_PrintAddWorkerQrCode_Output = string;

/**
 * CLI - Commands - Access - Remove Access User.
 *
 * @since 2.1.0
 */
export type Cli_Commands_Access_RemoveAccessUser_ConfigPath = string;

export type Cli_Commands_Access_RemoveAccessUser_Username = string;

export type Cli_Commands_Access_RemoveAccessUser_Returns = void;

export type Cli_Commands_Access_RemoveAccessUser_Config = Lib_Schema_Config & {};

export type Cli_Commands_Access_RemoveAccessUser_NormalizedUsername = string;

export type Cli_Commands_Access_RemoveAccessUser_AppAccess = Lib_Schema_AppAccessConfig | undefined;

export type Cli_Commands_Access_RemoveAccessUser_Filtered = Lib_Schema_AppAccessUserConfig[] & {};

/**
 * CLI - Commands - Access - Render Add Worker Qr Code.
 *
 * @since 2.2.0
 */
export type Cli_Commands_Access_RenderAddWorkerQrCode_AddWorkerUrl = string;

export type Cli_Commands_Access_RenderAddWorkerQrCode_Returns = string;

export type Cli_Commands_Access_RenderAddWorkerQrCode_QrCode = QrCodeGenerateResult;

export type Cli_Commands_Access_RenderAddWorkerQrCode_Line = string;

export type Cli_Commands_Access_RenderAddWorkerQrCode_Lines = Cli_Commands_Access_RenderAddWorkerQrCode_Line[];

export type Cli_Commands_Access_RenderAddWorkerQrCode_Cell = string;

export type Cli_Commands_Access_RenderAddWorkerQrCode_Cells = Cli_Commands_Access_RenderAddWorkerQrCode_Cell[];

/**
 * CLI - Commands - Access - Rotate Access Key.
 *
 * @since 2.1.0
 */
export type Cli_Commands_Access_RotateAccessKey_ConfigPath = string;

export type Cli_Commands_Access_RotateAccessKey_Username = string;

export type Cli_Commands_Access_RotateAccessKey_Returns = Lib_Schema_AppAccessUserConfig;

export type Cli_Commands_Access_RotateAccessKey_Config = Lib_Schema_Config & {};

export type Cli_Commands_Access_RotateAccessKey_NormalizedUsername = string;

export type Cli_Commands_Access_RotateAccessKey_AppAccess = Lib_Schema_AppAccessConfig | undefined;

export type Cli_Commands_Access_RotateAccessKey_UserIndex = number;

export type Cli_Commands_Access_RotateAccessKey_AccessKey = string;

export type Cli_Commands_Access_RotateAccessKey_User = Lib_Schema_AppAccessUserConfig & {};
