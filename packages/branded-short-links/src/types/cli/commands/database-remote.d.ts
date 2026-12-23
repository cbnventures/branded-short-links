import type { z } from 'zod';

import type { Lib_Schema_LinkItemConfig_HttpResponse, Lib_Schema_LinksConfig, Lib_Schema_TrackerConfig } from '../../lib/schema.d.ts';
import type {
  Shared_CloudflareD1Result,
  Shared_CloudflareD1Result_Results,
  Shared_CloudflareD1Result_Row,
  Shared_CloudflareD1Statement,
  Shared_ContentSnapshot,
  Shared_DatabaseRemote,
  Shared_DatabaseState,
  Shared_DatabaseToken,
  Shared_FencedRead,
} from '../../shared.d.ts';

/**
 * CLI - Commands - Database Remote - Database Update Message.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRemote_DatabaseUpdateMessage = string;

/**
 * CLI - Commands - Database Remote - Key Hint Schema Version.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRemote_KeyHintSchemaVersion = number;

/**
 * CLI - Commands - Database Remote - Lock Seconds.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRemote_LockSeconds = number;

/**
 * CLI - Commands - Database Remote - Pepper Check Label.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRemote_PepperCheckLabel = string;

/**
 * CLI - Commands - Database Remote - Taken Over Message.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRemote_TakenOverMessage = string;

/**
 * CLI - Commands - Database Remote - Build Auth Import.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRemote_BuildAuthImport_Values_OperationId = string;

export type Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Now = number;

export type Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Viewer_Name = string;

export type Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Viewer_KeyHash = string;

export type Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Viewer_KeyHint = string;

export type Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Viewer = {
  name: Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Viewer_Name;
  keyHash: Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Viewer_KeyHash;
  keyHint: Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Viewer_KeyHint;
};

export type Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Viewers = Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Viewer[];

export type Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Replacement_Name = string;

export type Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Replacement_OldKeyHash = string;

export type Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Replacement = {
  name: Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Replacement_Name;
  oldKeyHash: Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Replacement_OldKeyHash;
};

export type Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Replacements = Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Replacement[];

export type Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Admin_Id = string;

export type Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Admin_Name = string;

export type Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Admin_KeyHash = string;

export type Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Admin_KeyHint = string;

export type Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Admin = {
  id: Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Admin_Id;
  name: Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Admin_Name;
  keyHash: Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Admin_KeyHash;
  keyHint: Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Admin_KeyHint;
} | undefined;

export type Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Cli_Id = string;

export type Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Cli_Name = string;

export type Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Cli_KeyHash = string;

export type Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Cli_KeyHint = string;

export type Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Cli = {
  id: Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Cli_Id;
  name: Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Cli_Name;
  keyHash: Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Cli_KeyHash;
  keyHint: Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Cli_KeyHint;
};

export type Cli_Commands_DatabaseRemote_BuildAuthImport_Values_KeepTokenId = string | undefined;

export type Cli_Commands_DatabaseRemote_BuildAuthImport_Values = {
  operationId: Cli_Commands_DatabaseRemote_BuildAuthImport_Values_OperationId;
  now: Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Now;
  viewers: Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Viewers;
  replacements: Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Replacements;
  admin: Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Admin;
  cli: Cli_Commands_DatabaseRemote_BuildAuthImport_Values_Cli;
  keepTokenId: Cli_Commands_DatabaseRemote_BuildAuthImport_Values_KeepTokenId;
};

export type Cli_Commands_DatabaseRemote_BuildAuthImport_Returns = Shared_CloudflareD1Statement[];

export type Cli_Commands_DatabaseRemote_BuildAuthImport_OperationId = string;

export type Cli_Commands_DatabaseRemote_BuildAuthImport_Now = number;

export type Cli_Commands_DatabaseRemote_BuildAuthImport_Statements = Shared_CloudflareD1Statement[];

/**
 * CLI - Commands - Database Remote - Build Content Import.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRemote_BuildContentImport_Values_Now = number;

export type Cli_Commands_DatabaseRemote_BuildContentImport_Values_Links = Lib_Schema_LinksConfig & {};

export type Cli_Commands_DatabaseRemote_BuildContentImport_Values_Trackers = Lib_Schema_TrackerConfig[];

export type Cli_Commands_DatabaseRemote_BuildContentImport_Values = {
  now: Cli_Commands_DatabaseRemote_BuildContentImport_Values_Now;
  links: Cli_Commands_DatabaseRemote_BuildContentImport_Values_Links;
  trackers: Cli_Commands_DatabaseRemote_BuildContentImport_Values_Trackers;
};

export type Cli_Commands_DatabaseRemote_BuildContentImport_Returns = Shared_CloudflareD1Statement[];

export type Cli_Commands_DatabaseRemote_BuildContentImport_Now = number;

export type Cli_Commands_DatabaseRemote_BuildContentImport_Links = Lib_Schema_LinksConfig & {};

export type Cli_Commands_DatabaseRemote_BuildContentImport_Statements = Shared_CloudflareD1Statement[];

export type Cli_Commands_DatabaseRemote_BuildContentImport_Fields = Record<string, unknown>;

/**
 * CLI - Commands - Database Remote - Create Pepper.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRemote_CreatePepper_Returns = string;

/**
 * CLI - Commands - Database Remote - Create Random ID.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRemote_CreateRandomId_Returns = string;

export type Cli_Commands_DatabaseRemote_CreateRandomId_Alphabet = string;

/**
 * CLI - Commands - Database Remote - Fence Lost Write.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRemote_FenceLostWrite_Remote = Shared_DatabaseRemote & {};

export type Cli_Commands_DatabaseRemote_FenceLostWrite_AuthId = string;

export type Cli_Commands_DatabaseRemote_FenceLostWrite_OperationId = string;

export type Cli_Commands_DatabaseRemote_FenceLostWrite_Reads = Shared_CloudflareD1Statement[];

export type Cli_Commands_DatabaseRemote_FenceLostWrite_Returns = Promise<Shared_FencedRead>;

export type Cli_Commands_DatabaseRemote_FenceLostWrite_NextOperationId = string;

export type Cli_Commands_DatabaseRemote_FenceLostWrite_Results = Shared_CloudflareD1Result[];

/**
 * CLI - Commands - Database Remote - Format Local Time.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRemote_FormatLocalTime_Date = Date;

export type Cli_Commands_DatabaseRemote_FormatLocalTime_Returns = string;

/**
 * CLI - Commands - Database Remote - Get Changes.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRemote_GetChanges_Results = Shared_CloudflareD1Result[];

export type Cli_Commands_DatabaseRemote_GetChanges_Index = number;

export type Cli_Commands_DatabaseRemote_GetChanges_Returns = number;

export type Cli_Commands_DatabaseRemote_GetChanges_Result = Shared_CloudflareD1Result | undefined;

/**
 * CLI - Commands - Database Remote - Get Rows.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRemote_GetRows_Results = Shared_CloudflareD1Result[];

export type Cli_Commands_DatabaseRemote_GetRows_Index = number;

export type Cli_Commands_DatabaseRemote_GetRows_Returns = Shared_CloudflareD1Result_Results;

export type Cli_Commands_DatabaseRemote_GetRows_Result = Shared_CloudflareD1Result | undefined;

/**
 * CLI - Commands - Database Remote - Hash With Pepper.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRemote_HashWithPepper_Pepper = string;

export type Cli_Commands_DatabaseRemote_HashWithPepper_Value = string;

export type Cli_Commands_DatabaseRemote_HashWithPepper_Returns = string;

/**
 * CLI - Commands - Database Remote - Is Database Update Error.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRemote_IsDatabaseUpdateError_Error = unknown;

export type Cli_Commands_DatabaseRemote_IsDatabaseUpdateError_Returns = boolean;

/**
 * CLI - Commands - Database Remote - Is Owned Database.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRemote_IsOwnedDatabase_Meta = Record<string, string>;

export type Cli_Commands_DatabaseRemote_IsOwnedDatabase_Role = 'auth' | 'content';

export type Cli_Commands_DatabaseRemote_IsOwnedDatabase_WorkerName = string;

export type Cli_Commands_DatabaseRemote_IsOwnedDatabase_Returns = boolean;

/**
 * CLI - Commands - Database Remote - Lock Fence.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRemote_LockFence_Parameter = number;

export type Cli_Commands_DatabaseRemote_LockFence_Returns = string;

/**
 * CLI - Commands - Database Remote - Read Active Tokens.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRemote_ReadActiveTokens_Remote = Shared_DatabaseRemote & {};

export type Cli_Commands_DatabaseRemote_ReadActiveTokens_AuthId = string;

export type Cli_Commands_DatabaseRemote_ReadActiveTokens_Returns = Promise<Shared_DatabaseToken[]>;

export type Cli_Commands_DatabaseRemote_ReadActiveTokens_Results = Shared_CloudflareD1Result[];

/**
 * CLI - Commands - Database Remote - Read Content Snapshot.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRemote_ReadContentSnapshot_Remote = Shared_DatabaseRemote & {};

export type Cli_Commands_DatabaseRemote_ReadContentSnapshot_ContentId = string;

export type Cli_Commands_DatabaseRemote_ReadContentSnapshot_Returns = Promise<Shared_ContentSnapshot>;

export type Cli_Commands_DatabaseRemote_ReadContentSnapshot_Results = Shared_CloudflareD1Result[];

export type Cli_Commands_DatabaseRemote_ReadContentSnapshot_SettingRows = Record<string, unknown>[];

export type Cli_Commands_DatabaseRemote_ReadContentSnapshot_RootPageRow = Record<string, unknown> | undefined;

export type Cli_Commands_DatabaseRemote_ReadContentSnapshot_FallbackUrlRow = Record<string, unknown> | undefined;

export type Cli_Commands_DatabaseRemote_ReadContentSnapshot_Trackers = Lib_Schema_TrackerConfig[] & {};

export type Cli_Commands_DatabaseRemote_ReadContentSnapshot_Fields = Record<string, unknown>;

export type Cli_Commands_DatabaseRemote_ReadContentSnapshot_Result = z.ZodSafeParseResult<Lib_Schema_TrackerConfig>;

export type Cli_Commands_DatabaseRemote_ReadContentSnapshot_HttpResponse = Lib_Schema_LinkItemConfig_HttpResponse;

/**
 * CLI - Commands - Database Remote - Read Database Clock.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRemote_ReadDatabaseClock_Remote = Shared_DatabaseRemote & {};

export type Cli_Commands_DatabaseRemote_ReadDatabaseClock_DatabaseId = string;

export type Cli_Commands_DatabaseRemote_ReadDatabaseClock_Returns = Promise<number>;

export type Cli_Commands_DatabaseRemote_ReadDatabaseClock_Results = Shared_CloudflareD1Result[];

export type Cli_Commands_DatabaseRemote_ReadDatabaseClock_Row = Record<string, unknown> | undefined;

/**
 * CLI - Commands - Database Remote - Read Database State.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRemote_ReadDatabaseState_Remote = Shared_DatabaseRemote & {};

export type Cli_Commands_DatabaseRemote_ReadDatabaseState_DatabaseId = string;

export type Cli_Commands_DatabaseRemote_ReadDatabaseState_Returns = Promise<Shared_DatabaseState>;

export type Cli_Commands_DatabaseRemote_ReadDatabaseState_TableResults = Shared_CloudflareD1Result[];

export type Cli_Commands_DatabaseRemote_ReadDatabaseState_Tables = string[];

export type Cli_Commands_DatabaseRemote_ReadDatabaseState_Meta = Record<string, string>;

export type Cli_Commands_DatabaseRemote_ReadDatabaseState_MetaResults = Shared_CloudflareD1Result[];

/**
 * CLI - Commands - Database Remote - Read Token List.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRemote_ReadTokenList_Remote = Shared_DatabaseRemote & {};

export type Cli_Commands_DatabaseRemote_ReadTokenList_AuthId = string;

export type Cli_Commands_DatabaseRemote_ReadTokenList_Returns_KeyHintsSaved = boolean;

export type Cli_Commands_DatabaseRemote_ReadTokenList_Returns_Token_Name = string;

export type Cli_Commands_DatabaseRemote_ReadTokenList_Returns_Token_Role = string;

export type Cli_Commands_DatabaseRemote_ReadTokenList_Returns_Token_Kind = 'app' | 'cli';

export type Cli_Commands_DatabaseRemote_ReadTokenList_Returns_Token_KeyHint = string | undefined;

export type Cli_Commands_DatabaseRemote_ReadTokenList_Returns_Token = {
  name: Cli_Commands_DatabaseRemote_ReadTokenList_Returns_Token_Name;
  role: Cli_Commands_DatabaseRemote_ReadTokenList_Returns_Token_Role;
  kind: Cli_Commands_DatabaseRemote_ReadTokenList_Returns_Token_Kind;
  keyHint: Cli_Commands_DatabaseRemote_ReadTokenList_Returns_Token_KeyHint;
};

export type Cli_Commands_DatabaseRemote_ReadTokenList_Returns_Tokens = Cli_Commands_DatabaseRemote_ReadTokenList_Returns_Token[];

export type Cli_Commands_DatabaseRemote_ReadTokenList_Returns = Promise<{
  keyHintsSaved: Cli_Commands_DatabaseRemote_ReadTokenList_Returns_KeyHintsSaved;
  tokens: Cli_Commands_DatabaseRemote_ReadTokenList_Returns_Tokens;
}>;

export type Cli_Commands_DatabaseRemote_ReadTokenList_MetaResults = Shared_CloudflareD1Result[];

export type Cli_Commands_DatabaseRemote_ReadTokenList_SchemaVersionRow = Shared_CloudflareD1Result_Row | undefined;

export type Cli_Commands_DatabaseRemote_ReadTokenList_SchemaVersion = number;

export type Cli_Commands_DatabaseRemote_ReadTokenList_KeyHintsSaved = boolean;

export type Cli_Commands_DatabaseRemote_ReadTokenList_TokenResults = Shared_CloudflareD1Result[];

/**
 * CLI - Commands - Database Remote - Release Lock.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRemote_ReleaseLock_Remote = Shared_DatabaseRemote & {};

export type Cli_Commands_DatabaseRemote_ReleaseLock_AuthId = string;

export type Cli_Commands_DatabaseRemote_ReleaseLock_OperationId = string;

export type Cli_Commands_DatabaseRemote_ReleaseLock_Returns = Promise<void>;

/**
 * CLI - Commands - Database Remote - Renew Lock.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRemote_RenewLock_Remote = Shared_DatabaseRemote & {};

export type Cli_Commands_DatabaseRemote_RenewLock_AuthId = string;

export type Cli_Commands_DatabaseRemote_RenewLock_OperationId = string;

export type Cli_Commands_DatabaseRemote_RenewLock_Returns = Promise<void>;

export type Cli_Commands_DatabaseRemote_RenewLock_Results = Shared_CloudflareD1Result[];

/**
 * CLI - Commands - Database Remote - Run Statements.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRemote_RunStatements_Remote = Shared_DatabaseRemote & {};

export type Cli_Commands_DatabaseRemote_RunStatements_DatabaseId = string;

export type Cli_Commands_DatabaseRemote_RunStatements_Statements = Shared_CloudflareD1Statement[];

export type Cli_Commands_DatabaseRemote_RunStatements_Returns = Promise<Shared_CloudflareD1Result[]>;

export type Cli_Commands_DatabaseRemote_RunStatements_Message = string;

export type Cli_Commands_DatabaseRemote_RunStatements_Now = Date;

export type Cli_Commands_DatabaseRemote_RunStatements_ResetsAt = Date;

/**
 * CLI - Commands - Database Remote - Sha256 Hex.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRemote_Sha256Hex_Value = string;

export type Cli_Commands_DatabaseRemote_Sha256Hex_Returns = string;

/**
 * CLI - Commands - Database Remote - Take Lock.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRemote_TakeLock_Remote = Shared_DatabaseRemote & {};

export type Cli_Commands_DatabaseRemote_TakeLock_AuthId = string;

export type Cli_Commands_DatabaseRemote_TakeLock_OperationId = string;

export type Cli_Commands_DatabaseRemote_TakeLock_Returns = Promise<void>;

export type Cli_Commands_DatabaseRemote_TakeLock_Results = Shared_CloudflareD1Result[];

export type Cli_Commands_DatabaseRemote_TakeLock_LockRow = Record<string, unknown> | undefined;

export type Cli_Commands_DatabaseRemote_TakeLock_Acquired = boolean;

export type Cli_Commands_DatabaseRemote_TakeLock_ExpiresAt = Date;

/**
 * CLI - Commands - Database Remote - Write Fenced Meta.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRemote_WriteFencedMeta_Remote = Shared_DatabaseRemote & {};

export type Cli_Commands_DatabaseRemote_WriteFencedMeta_AuthId = string;

export type Cli_Commands_DatabaseRemote_WriteFencedMeta_OperationId = string;

export type Cli_Commands_DatabaseRemote_WriteFencedMeta_Key = string;

export type Cli_Commands_DatabaseRemote_WriteFencedMeta_Value = string | undefined;

export type Cli_Commands_DatabaseRemote_WriteFencedMeta_Returns = Promise<void>;

export type Cli_Commands_DatabaseRemote_WriteFencedMeta_Statement = Shared_CloudflareD1Statement & {};

export type Cli_Commands_DatabaseRemote_WriteFencedMeta_Results = Shared_CloudflareD1Result[];

export type Cli_Commands_DatabaseRemote_WriteFencedMeta_HeldRow = Record<string, unknown> | undefined;

/**
 * CLI - Commands - Database Remote - Write Markers.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRemote_WriteMarkers_Remote = Shared_DatabaseRemote & {};

export type Cli_Commands_DatabaseRemote_WriteMarkers_DatabaseId = string;

export type Cli_Commands_DatabaseRemote_WriteMarkers_Role = 'auth' | 'content';

export type Cli_Commands_DatabaseRemote_WriteMarkers_WorkerName = string;

export type Cli_Commands_DatabaseRemote_WriteMarkers_Returns = Promise<void>;
