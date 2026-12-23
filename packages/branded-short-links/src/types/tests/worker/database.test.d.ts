import type {
  Shared_D1FencedWriteResult,
  Shared_D1MetaRow,
  Shared_D1UserSettings,
} from '../../shared.d.ts';
import type { Tests_Worker_LocalD1_CreateLocalD1_Returns } from './local-d1.d.ts';

/**
 * Tests - Worker - Database - Flush Click Counts - Adds Clicks Only For Links That Still Exist.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_Database_FlushClickCounts_AddsClicksOnlyForLinksThatStillExist_Content = Tests_Worker_LocalD1_CreateLocalD1_Returns & {};

export type Tests_Worker_Database_FlushClickCounts_AddsClicksOnlyForLinksThatStillExist_Rows = Record<string, unknown>[];

/**
 * Tests - Worker - Database - Has Required Schema - Needs Schema Version 1 Or Later.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_Database_HasRequiredSchema_NeedsSchemaVersion1OrLater_Results = boolean[];

/**
 * Tests - Worker - Database - Is Owned Database - Checks Only The Role And Worker Markers.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_Database_IsOwnedDatabase_ChecksOnlyTheRoleAndWorkerMarkers_Meta = Shared_D1MetaRow[];

/**
 * Tests - Worker - Database - Migrations - Create Separate Content And Auth Schemas.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_Database_Migrations_CreateSeparateContentAndAuthSchemas_Content = Tests_Worker_LocalD1_CreateLocalD1_Returns & {};

export type Tests_Worker_Database_Migrations_CreateSeparateContentAndAuthSchemas_Auth = Tests_Worker_LocalD1_CreateLocalD1_Returns & {};

export type Tests_Worker_Database_Migrations_CreateSeparateContentAndAuthSchemas_ContentTables = Record<string, unknown>[];

export type Tests_Worker_Database_Migrations_CreateSeparateContentAndAuthSchemas_AuthTables = Record<string, unknown>[];

/**
 * Tests - Worker - Database - Migrations - Keep A Key Hint Only While The Key It Came From Is Stored.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_Database_Migrations_KeepAKeyHintOnlyWhileTheKeyItCameFromIsStored_Auth = Tests_Worker_LocalD1_CreateLocalD1_Returns & {};

export type Tests_Worker_Database_Migrations_KeepAKeyHintOnlyWhileTheKeyItCameFromIsStored_ReadHintSql = string;

/**
 * Tests - Worker - Database - Migrations - Keep Token Names Unique Among Active Tokens Only.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_Database_Migrations_KeepTokenNamesUniqueAmongActiveTokensOnly_Auth = Tests_Worker_LocalD1_CreateLocalD1_Returns & {};

export type Tests_Worker_Database_Migrations_KeepTokenNamesUniqueAmongActiveTokensOnly_InsertToken = ReturnType<Tests_Worker_LocalD1_CreateLocalD1_Returns['sqlite']['prepare']>;

/**
 * Tests - Worker - Database - Migrations - Reject Unknown Setting Keys.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_Database_Migrations_RejectUnknownSettingKeys_Content = Tests_Worker_LocalD1_CreateLocalD1_Returns & {};

/**
 * Tests - Worker - Database - Parse Setting Rows - Reads Validated Settings With Defaults.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_Database_ParseSettingRows_ReadsValidatedSettingsWithDefaults_Results = Shared_D1UserSettings[];

/**
 * Tests - Worker - Database - Parse Tracker Rows - Skips Rows That Fail The Tracker Schema.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_Database_ParseTrackerRows_SkipsRowsThatFailTheTrackerSchema_Trackers = Array<Record<string, unknown>>;

/**
 * Tests - Worker - Database - Run Fenced Content Write - Applies Writes When Nothing Is Paused.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_Database_RunFencedContentWrite_AppliesWritesWhenNothingIsPaused_Content = Tests_Worker_LocalD1_CreateLocalD1_Returns & {};

export type Tests_Worker_Database_RunFencedContentWrite_AppliesWritesWhenNothingIsPaused_Result = Shared_D1FencedWriteResult & {};

/**
 * Tests - Worker - Database - Run Fenced Content Write - Classifies A No Op From The Paused Flag Read In The Same Batch.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_Database_RunFencedContentWrite_ClassifiesANoOpFromThePausedFlagReadInTheSameBatch_Content = Tests_Worker_LocalD1_CreateLocalD1_Returns & {};

export type Tests_Worker_Database_RunFencedContentWrite_ClassifiesANoOpFromThePausedFlagReadInTheSameBatch_PausingBinding_Prepare = (sql: string) => D1PreparedStatement;

export type Tests_Worker_Database_RunFencedContentWrite_ClassifiesANoOpFromThePausedFlagReadInTheSameBatch_PausingBinding_Batch = (statements: D1PreparedStatement[]) => Promise<D1Result<unknown>[]>;

export type Tests_Worker_Database_RunFencedContentWrite_ClassifiesANoOpFromThePausedFlagReadInTheSameBatch_PausingBinding = {
  prepare: Tests_Worker_Database_RunFencedContentWrite_ClassifiesANoOpFromThePausedFlagReadInTheSameBatch_PausingBinding_Prepare;
  batch: Tests_Worker_Database_RunFencedContentWrite_ClassifiesANoOpFromThePausedFlagReadInTheSameBatch_PausingBinding_Batch;
};

export type Tests_Worker_Database_RunFencedContentWrite_ClassifiesANoOpFromThePausedFlagReadInTheSameBatch_Results = D1Result<unknown>[];

export type Tests_Worker_Database_RunFencedContentWrite_ClassifiesANoOpFromThePausedFlagReadInTheSameBatch_Result = Shared_D1FencedWriteResult & {};

export type Tests_Worker_Database_RunFencedContentWrite_ClassifiesANoOpFromThePausedFlagReadInTheSameBatch_Opaque = unknown;

/**
 * Tests - Worker - Database - Run Fenced Content Write - Refuses Writes While A Restore Is Pending In The Auth Database.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_Database_RunFencedContentWrite_RefusesWritesWhileARestoreIsPendingInTheAuthDatabase_Content = Tests_Worker_LocalD1_CreateLocalD1_Returns & {};

export type Tests_Worker_Database_RunFencedContentWrite_RefusesWritesWhileARestoreIsPendingInTheAuthDatabase_Result = Shared_D1FencedWriteResult & {};

/**
 * Tests - Worker - Database - Run Fenced Content Write - Reports Paused With The Flag Reason When The Fence Blocks A Write.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_Database_RunFencedContentWrite_ReportsPausedWithTheFlagReasonWhenTheFenceBlocksAWrite_Content = Tests_Worker_LocalD1_CreateLocalD1_Returns & {};

export type Tests_Worker_Database_RunFencedContentWrite_ReportsPausedWithTheFlagReasonWhenTheFenceBlocksAWrite_Result = Shared_D1FencedWriteResult & {};

export type Tests_Worker_Database_RunFencedContentWrite_ReportsPausedWithTheFlagReasonWhenTheFenceBlocksAWrite_Rows = Record<string, unknown>[];

/**
 * Tests - Worker - Database - Run Fenced Content Write - Reports Unchanged When A Fenced Write Matches No Row.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_Database_RunFencedContentWrite_ReportsUnchangedWhenAFencedWriteMatchesNoRow_Content = Tests_Worker_LocalD1_CreateLocalD1_Returns & {};

export type Tests_Worker_Database_RunFencedContentWrite_ReportsUnchangedWhenAFencedWriteMatchesNoRow_Result = Shared_D1FencedWriteResult & {};
