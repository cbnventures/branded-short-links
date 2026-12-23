import type {
  Shared_CloudflareD1RestoreOutcome,
  Shared_DatabaseOperation,
  Shared_DatabaseRemote,
  Shared_DatabaseRestoreRecord,
  Shared_DatabaseState,
  Shared_LostRewind,
  Shared_OpenedDatabaseMode,
} from '../../shared.d.ts';

/**
 * CLI - Commands - Database Restore - Uncertain Message.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRestore_UncertainMessage = string;

/**
 * CLI - Commands - Database Restore - Cancel Restore.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRestore_CancelRestore_Context = Shared_DatabaseOperation & {};

export type Cli_Commands_DatabaseRestore_CancelRestore_Pending = Shared_DatabaseRestoreRecord | undefined;

export type Cli_Commands_DatabaseRestore_CancelRestore_Returns = Promise<void>;

export type Cli_Commands_DatabaseRestore_CancelRestore_Attempts = Shared_LostRewind[];

/**
 * CLI - Commands - Database Restore - Clear Fences.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRestore_ClearFences_Context = Shared_DatabaseOperation & {};

export type Cli_Commands_DatabaseRestore_ClearFences_Returns = Promise<void>;

/**
 * CLI - Commands - Database Restore - Confirm Lost Rewinds.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRestore_ConfirmLostRewinds_Attempts = Shared_LostRewind[];

export type Cli_Commands_DatabaseRestore_ConfirmLostRewinds_At = string;

export type Cli_Commands_DatabaseRestore_ConfirmLostRewinds_Returns = Promise<boolean>;

/**
 * CLI - Commands - Database Restore - Describe Lost Rewind.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRestore_DescribeLostRewind_Lost = Shared_LostRewind & {};

export type Cli_Commands_DatabaseRestore_DescribeLostRewind_At = string;

export type Cli_Commands_DatabaseRestore_DescribeLostRewind_Returns = string;

export type Cli_Commands_DatabaseRestore_DescribeLostRewind_SentAt = string;

/**
 * CLI - Commands - Database Restore - Finish Restore.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRestore_FinishRestore_Context = Shared_DatabaseOperation & {};

export type Cli_Commands_DatabaseRestore_FinishRestore_At = string;

export type Cli_Commands_DatabaseRestore_FinishRestore_Returns = Promise<void>;

export type Cli_Commands_DatabaseRestore_FinishRestore_Attempts = Shared_LostRewind[];

/**
 * CLI - Commands - Database Restore - Get Still Pending Message.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRestore_GetStillPendingMessage_ConfigPath = string | undefined;

export type Cli_Commands_DatabaseRestore_GetStillPendingMessage_Returns = string;

/**
 * CLI - Commands - Database Restore - Is Settled.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRestore_IsSettled_Attempts = Shared_LostRewind[];

export type Cli_Commands_DatabaseRestore_IsSettled_Returns = boolean;

/**
 * CLI - Commands - Database Restore - Mark Rewound.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRestore_MarkRewound_Context = Shared_DatabaseOperation & {};

export type Cli_Commands_DatabaseRestore_MarkRewound_RestoreId = string;

export type Cli_Commands_DatabaseRestore_MarkRewound_Returns = Promise<boolean>;

/**
 * CLI - Commands - Database Restore - Parse Pending.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRestore_ParsePending_Value = string | undefined;

export type Cli_Commands_DatabaseRestore_ParsePending_Returns = Shared_DatabaseRestoreRecord | undefined;

export type Cli_Commands_DatabaseRestore_ParsePending_Parsed = unknown;

/**
 * CLI - Commands - Database Restore - Parse Restore Time.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRestore_ParseRestoreTime_Value = string;

export type Cli_Commands_DatabaseRestore_ParseRestoreTime_Returns = Date;

export type Cli_Commands_DatabaseRestore_ParseRestoreTime_Date = Date;

/**
 * CLI - Commands - Database Restore - Read Lost Rewinds.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRestore_ReadLostRewinds_Context = Shared_DatabaseOperation & {};

export type Cli_Commands_DatabaseRestore_ReadLostRewinds_Returns = Promise<Shared_LostRewind[]>;

export type Cli_Commands_DatabaseRestore_ReadLostRewinds_Remote = Shared_DatabaseRemote & {};

export type Cli_Commands_DatabaseRestore_ReadLostRewinds_SentValue = string | undefined;

export type Cli_Commands_DatabaseRestore_ReadLostRewinds_ContentMeta = Shared_DatabaseState['meta'];

export type Cli_Commands_DatabaseRestore_ReadLostRewinds_Entries = unknown[];

export type Cli_Commands_DatabaseRestore_ReadLostRewinds_Parsed = unknown;

export type Cli_Commands_DatabaseRestore_ReadLostRewinds_Probe = string;

/**
 * CLI - Commands - Database Restore - Re Apply Migrations.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRestore_ReApplyMigrations_Context = Shared_DatabaseOperation & {};

export type Cli_Commands_DatabaseRestore_ReApplyMigrations_Returns = Promise<void>;

/**
 * CLI - Commands - Database Restore - Restore Database.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRestore_RestoreDatabase_ConfigPath = string;

export type Cli_Commands_DatabaseRestore_RestoreDatabase_Options_At = string | undefined;

export type Cli_Commands_DatabaseRestore_RestoreDatabase_Options_Cancel = boolean;

export type Cli_Commands_DatabaseRestore_RestoreDatabase_Options = {
  at: Cli_Commands_DatabaseRestore_RestoreDatabase_Options_At;
  cancel: Cli_Commands_DatabaseRestore_RestoreDatabase_Options_Cancel;
};

export type Cli_Commands_DatabaseRestore_RestoreDatabase_Returns = Promise<void>;

export type Cli_Commands_DatabaseRestore_RestoreDatabase_Opened = Shared_OpenedDatabaseMode & {};

export type Cli_Commands_DatabaseRestore_RestoreDatabase_OperationId = string;

export type Cli_Commands_DatabaseRestore_RestoreDatabase_Context = Shared_DatabaseOperation & {};

export type Cli_Commands_DatabaseRestore_RestoreDatabase_AuthState = Shared_DatabaseState & {};

export type Cli_Commands_DatabaseRestore_RestoreDatabase_Pending = Shared_DatabaseRestoreRecord | undefined;

export type Cli_Commands_DatabaseRestore_RestoreDatabase_At = Date;

export type Cli_Commands_DatabaseRestore_RestoreDatabase_Restore = Shared_DatabaseRestoreRecord & {};

/**
 * CLI - Commands - Database Restore - Resume Restore.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRestore_ResumeRestore_Context = Shared_DatabaseOperation & {};

export type Cli_Commands_DatabaseRestore_ResumeRestore_Pending = Shared_DatabaseRestoreRecord & {};

export type Cli_Commands_DatabaseRestore_ResumeRestore_Returns = Promise<void>;

export type Cli_Commands_DatabaseRestore_ResumeRestore_ContentState = Shared_DatabaseState & {};

export type Cli_Commands_DatabaseRestore_ResumeRestore_Attempts = Shared_LostRewind[];

export type Cli_Commands_DatabaseRestore_ResumeRestore_At = string;

/**
 * CLI - Commands - Database Restore - Rewind And Finish.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRestore_RewindAndFinish_Context = Shared_DatabaseOperation & {};

export type Cli_Commands_DatabaseRestore_RewindAndFinish_Restore = Shared_DatabaseRestoreRecord & {};

export type Cli_Commands_DatabaseRestore_RewindAndFinish_Returns = Promise<void>;

export type Cli_Commands_DatabaseRestore_RewindAndFinish_Remote = Shared_DatabaseRemote & {};

export type Cli_Commands_DatabaseRestore_RewindAndFinish_ContentId = string;

export type Cli_Commands_DatabaseRestore_RewindAndFinish_Outcome = Shared_CloudflareD1RestoreOutcome | undefined;

export type Cli_Commands_DatabaseRestore_RewindAndFinish_Probe = string;

export type Cli_Commands_DatabaseRestore_RewindAndFinish_Earlier = Shared_LostRewind[];

/**
 * CLI - Commands - Database Restore - Write Lost Rewinds.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabaseRestore_WriteLostRewinds_Context = Shared_DatabaseOperation & {};

export type Cli_Commands_DatabaseRestore_WriteLostRewinds_Attempts = Shared_LostRewind[];

export type Cli_Commands_DatabaseRestore_WriteLostRewinds_Returns = Promise<void>;
