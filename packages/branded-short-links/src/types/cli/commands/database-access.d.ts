import type {
  Shared_AccessTokenList,
  Shared_AccessTokenList_Row_Owner,
  Shared_CliAccessToken,
  Shared_CloudflareD1Result,
  Shared_CloudflareD1Result_Results,
  Shared_CloudflareD1Statement,
  Shared_DatabaseRemote,
  Shared_DatabaseState,
  Shared_DatabaseToken,
  Shared_DatabaseTokenLock,
  Shared_FencedRead,
  Shared_OpenedDatabaseMode,
} from '../../shared.d.ts';
import type { Cli_Commands_DatabaseRemote_ReadTokenList_Returns } from './database-remote.d.ts';

/**
 * CLI - Commands - Database Access - Token Roles.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseAccess_TokenRoles = string[];

/**
 * CLI - Commands - Database Access - Add Database Token.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseAccess_AddDatabaseToken_ConfigPath = string;

export type Cli_Commands_DatabaseAccess_AddDatabaseToken_Name = string;

export type Cli_Commands_DatabaseAccess_AddDatabaseToken_Role = string | undefined;

export type Cli_Commands_DatabaseAccess_AddDatabaseToken_Returns = Promise<void>;

export type Cli_Commands_DatabaseAccess_AddDatabaseToken_NormalizedName = string;

export type Cli_Commands_DatabaseAccess_AddDatabaseToken_NormalizedRole = string;

export type Cli_Commands_DatabaseAccess_AddDatabaseToken_Lock = Shared_DatabaseTokenLock & {};

export type Cli_Commands_DatabaseAccess_AddDatabaseToken_Key = string;

export type Cli_Commands_DatabaseAccess_AddDatabaseToken_Results = Shared_CloudflareD1Result[] & {};

/**
 * CLI - Commands - Database Access - Find Active Token.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseAccess_FindActiveToken_Lock = Shared_DatabaseTokenLock & {};

export type Cli_Commands_DatabaseAccess_FindActiveToken_Name = string;

export type Cli_Commands_DatabaseAccess_FindActiveToken_Returns = Promise<Shared_DatabaseToken | undefined>;

export type Cli_Commands_DatabaseAccess_FindActiveToken_Tokens = Shared_DatabaseToken[];

/**
 * CLI - Commands - Database Access - Is Own CLI Token.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseAccess_IsOwnCliToken_ConfigPath = string;

export type Cli_Commands_DatabaseAccess_IsOwnCliToken_Token = Shared_DatabaseToken | undefined;

export type Cli_Commands_DatabaseAccess_IsOwnCliToken_Returns = boolean;

/**
 * CLI - Commands - Database Access - Issue CLI Token.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseAccess_IssueCliToken_ConfigPath = string;

export type Cli_Commands_DatabaseAccess_IssueCliToken_Interactive = boolean;

export type Cli_Commands_DatabaseAccess_IssueCliToken_Returns = Promise<Shared_CliAccessToken>;

export type Cli_Commands_DatabaseAccess_IssueCliToken_Lock = Shared_DatabaseTokenLock & {};

export type Cli_Commands_DatabaseAccess_IssueCliToken_ActiveNames = string[];

export type Cli_Commands_DatabaseAccess_IssueCliToken_Stored = Shared_CliAccessToken | undefined;

export type Cli_Commands_DatabaseAccess_IssueCliToken_CliAccess = Shared_CliAccessToken & {};

export type Cli_Commands_DatabaseAccess_IssueCliToken_KeyHash = string;

export type Cli_Commands_DatabaseAccess_IssueCliToken_BackupPath = string;

export type Cli_Commands_DatabaseAccess_IssueCliToken_Changes = number | undefined;

/**
 * CLI - Commands - Database Access - List Database Tokens.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseAccess_ListDatabaseTokens_ConfigPath = string;

export type Cli_Commands_DatabaseAccess_ListDatabaseTokens_Returns = Promise<Shared_AccessTokenList>;

export type Cli_Commands_DatabaseAccess_ListDatabaseTokens_Opened = Shared_OpenedDatabaseMode & {};

export type Cli_Commands_DatabaseAccess_ListDatabaseTokens_TokenList = Awaited<Cli_Commands_DatabaseRemote_ReadTokenList_Returns>;

export type Cli_Commands_DatabaseAccess_ListDatabaseTokens_CliAccess = Shared_CliAccessToken | undefined;

export type Cli_Commands_DatabaseAccess_ListDatabaseTokens_Own = boolean;

export type Cli_Commands_DatabaseAccess_ListDatabaseTokens_Owner = Shared_AccessTokenList_Row_Owner;

export type Cli_Commands_DatabaseAccess_ListDatabaseTokens_KeyHint = string | undefined;

/**
 * CLI - Commands - Database Access - Lock Tokens.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseAccess_LockTokens_ConfigPath = string;

export type Cli_Commands_DatabaseAccess_LockTokens_Interactive = boolean;

export type Cli_Commands_DatabaseAccess_LockTokens_Returns = Promise<Shared_DatabaseTokenLock>;

export type Cli_Commands_DatabaseAccess_LockTokens_Opened = Shared_OpenedDatabaseMode & {};

export type Cli_Commands_DatabaseAccess_LockTokens_OperationId = string;

export type Cli_Commands_DatabaseAccess_LockTokens_AuthState = Shared_DatabaseState & {};

/**
 * CLI - Commands - Database Access - Normalize Role.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseAccess_NormalizeRole_Value = string | undefined;

export type Cli_Commands_DatabaseAccess_NormalizeRole_Returns = string;

export type Cli_Commands_DatabaseAccess_NormalizeRole_Role = string;

/**
 * CLI - Commands - Database Access - Not Found.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseAccess_NotFound_Lock = Shared_DatabaseTokenLock & {};

export type Cli_Commands_DatabaseAccess_NotFound_Name = string;

export type Cli_Commands_DatabaseAccess_NotFound_Returns = Promise<Error>;

/**
 * CLI - Commands - Database Access - Remove Database Token.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseAccess_RemoveDatabaseToken_ConfigPath = string;

export type Cli_Commands_DatabaseAccess_RemoveDatabaseToken_Name = string;

export type Cli_Commands_DatabaseAccess_RemoveDatabaseToken_Returns = Promise<void>;

export type Cli_Commands_DatabaseAccess_RemoveDatabaseToken_NormalizedName = string;

export type Cli_Commands_DatabaseAccess_RemoveDatabaseToken_Lock = Shared_DatabaseTokenLock & {};

export type Cli_Commands_DatabaseAccess_RemoveDatabaseToken_Removed = Shared_DatabaseToken | undefined;

export type Cli_Commands_DatabaseAccess_RemoveDatabaseToken_Results = Shared_CloudflareD1Result[] & {};

/**
 * CLI - Commands - Database Access - Replace CLI Key.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseAccess_ReplaceCliKey_ConfigPath = string;

export type Cli_Commands_DatabaseAccess_ReplaceCliKey_Lock = Shared_DatabaseTokenLock & {};

export type Cli_Commands_DatabaseAccess_ReplaceCliKey_Name = string;

export type Cli_Commands_DatabaseAccess_ReplaceCliKey_Returns = Promise<void>;

export type Cli_Commands_DatabaseAccess_ReplaceCliKey_Key = string;

export type Cli_Commands_DatabaseAccess_ReplaceCliKey_KeyHash = string;

export type Cli_Commands_DatabaseAccess_ReplaceCliKey_BackupPath = string;

export type Cli_Commands_DatabaseAccess_ReplaceCliKey_Changes = number | undefined;

/**
 * CLI - Commands - Database Access - Replace Key.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseAccess_ReplaceKey_Lock = Shared_DatabaseTokenLock & {};

export type Cli_Commands_DatabaseAccess_ReplaceKey_Name = string;

export type Cli_Commands_DatabaseAccess_ReplaceKey_Returns = Promise<void>;

export type Cli_Commands_DatabaseAccess_ReplaceKey_Key = string;

export type Cli_Commands_DatabaseAccess_ReplaceKey_KeyHash = string;

export type Cli_Commands_DatabaseAccess_ReplaceKey_Url = string;

export type Cli_Commands_DatabaseAccess_ReplaceKey_Changes = number | undefined;

/**
 * CLI - Commands - Database Access - Rotate Database Token.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseAccess_RotateDatabaseToken_ConfigPath = string;

export type Cli_Commands_DatabaseAccess_RotateDatabaseToken_Name = string;

export type Cli_Commands_DatabaseAccess_RotateDatabaseToken_Returns = Promise<void>;

export type Cli_Commands_DatabaseAccess_RotateDatabaseToken_NormalizedName = string;

export type Cli_Commands_DatabaseAccess_RotateDatabaseToken_Lock = Shared_DatabaseTokenLock & {};

export type Cli_Commands_DatabaseAccess_RotateDatabaseToken_Token = Shared_DatabaseToken | undefined;

/**
 * CLI - Commands - Database Access - Run Key Change.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseAccess_RunKeyChange_Lock = Shared_DatabaseTokenLock & {};

export type Cli_Commands_DatabaseAccess_RunKeyChange_Name = string;

export type Cli_Commands_DatabaseAccess_RunKeyChange_KeyHash = string;

export type Cli_Commands_DatabaseAccess_RunKeyChange_Statement = Shared_CloudflareD1Statement & {};

export type Cli_Commands_DatabaseAccess_RunKeyChange_Returns = Promise<number | undefined>;

export type Cli_Commands_DatabaseAccess_RunKeyChange_Remote = Shared_DatabaseRemote & {};

export type Cli_Commands_DatabaseAccess_RunKeyChange_Fenced = Shared_FencedRead | undefined;

export type Cli_Commands_DatabaseAccess_RunKeyChange_Rows = Shared_CloudflareD1Result_Results & {};

/**
 * CLI - Commands - Database Access - Show Database Token QR.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseAccess_ShowDatabaseTokenQr_ConfigPath = string;

export type Cli_Commands_DatabaseAccess_ShowDatabaseTokenQr_Name = string;

export type Cli_Commands_DatabaseAccess_ShowDatabaseTokenQr_Returns = Promise<void>;

export type Cli_Commands_DatabaseAccess_ShowDatabaseTokenQr_NormalizedName = string;

export type Cli_Commands_DatabaseAccess_ShowDatabaseTokenQr_Lock = Shared_DatabaseTokenLock & {};

export type Cli_Commands_DatabaseAccess_ShowDatabaseTokenQr_ActiveTokens = Shared_DatabaseToken[] & {};

export type Cli_Commands_DatabaseAccess_ShowDatabaseTokenQr_Found = Shared_DatabaseToken | undefined;
