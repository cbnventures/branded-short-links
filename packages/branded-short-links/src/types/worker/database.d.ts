import type { z } from 'zod';

import type {
  Lib_Schema_LinksConfig,
  Lib_Schema_TrackerConfig,
} from '../lib/schema.d.ts';
import type {
  Shared_D1AuthState,
  Shared_D1ClickDayRow,
  Shared_D1ClickEntry,
  Shared_D1ClickTotalRow,
  Shared_D1FencedWriteResult,
  Shared_D1LinkList,
  Shared_D1LinkListRow,
  Shared_D1LinkRow,
  Shared_D1MetaRow,
  Shared_D1RedirectSnapshot,
  Shared_D1SettingRow,
  Shared_D1TokenRow,
  Shared_D1TrackerRow,
  Shared_D1UserSettings,
  Shared_D1V2LinkRow,
  Shared_D1V2TokenRow,
  Shared_D1V2TrackerRow,
  Shared_D1WriteOutcome,
} from '../shared.d.ts';

/**
 * Worker - Database.
 *
 * @since UNRELEASED
 */
export type Worker_Database_ClickRetentionDays = number;

export type Worker_Database_ContentWriteFence = string;

export type Worker_Database_ContentMetaQuery = string;

export type Worker_Database_DayMilliseconds = number;

export type Worker_Database_LiveLockCondition = string;

export type Worker_Database_ReplacementRetentionDays = number;

export type Worker_Database_RequiredSchemaVersion = number;

/**
 * Worker - Database - Classify Missed Write.
 *
 * @since UNRELEASED
 */
export type Worker_Database_ClassifyMissedWrite_Db = D1Database;

export type Worker_Database_ClassifyMissedWrite_Table = 'links' | 'trackers';

export type Worker_Database_ClassifyMissedWrite_Id = string;

export type Worker_Database_ClassifyMissedWrite_UniqueValue = string;

export type Worker_Database_ClassifyMissedWrite_Returns = Promise<Shared_D1WriteOutcome>;

export type Worker_Database_ClassifyMissedWrite_UniqueColumn = 'name' | 'shortcode';

export type Worker_Database_ClassifyMissedWrite_Results = D1Result<Record<string, unknown>>[];

/**
 * Worker - Database - Create Link.
 *
 * @since UNRELEASED
 */
export type Worker_Database_CreateLink_ContentDb = D1Database;

export type Worker_Database_CreateLink_Values_Id = string;

export type Worker_Database_CreateLink_Values_Shortcode = string;

export type Worker_Database_CreateLink_Values_RedirectUrl = string;

export type Worker_Database_CreateLink_Values_HttpResponse = number;

export type Worker_Database_CreateLink_Values_Etag = string;

export type Worker_Database_CreateLink_Values_Now = number;

export type Worker_Database_CreateLink_Values = {
  id: Worker_Database_CreateLink_Values_Id;
  shortcode: Worker_Database_CreateLink_Values_Shortcode;
  redirectUrl: Worker_Database_CreateLink_Values_RedirectUrl;
  httpResponse: Worker_Database_CreateLink_Values_HttpResponse;
  etag: Worker_Database_CreateLink_Values_Etag;
  now: Worker_Database_CreateLink_Values_Now;
};

export type Worker_Database_CreateLink_RestorePending = boolean;

export type Worker_Database_CreateLink_Returns = Promise<Shared_D1WriteOutcome>;

export type Worker_Database_CreateLink_Statement = D1PreparedStatement;

export type Worker_Database_CreateLink_Result = Shared_D1FencedWriteResult;

/**
 * Worker - Database - Create Token.
 *
 * @since UNRELEASED
 */
export type Worker_Database_CreateToken_AuthDb = D1Database;

export type Worker_Database_CreateToken_Values_Id = string;

export type Worker_Database_CreateToken_Values_Name = string;

export type Worker_Database_CreateToken_Values_Role = 'admin' | 'editor' | 'viewer';

export type Worker_Database_CreateToken_Values_KeyHash = string;

export type Worker_Database_CreateToken_Values_KeyHint = string | null;

export type Worker_Database_CreateToken_Values_Now = number;

export type Worker_Database_CreateToken_Values_CallerId = string;

export type Worker_Database_CreateToken_Values_PepperCheck = string;

export type Worker_Database_CreateToken_Values = {
  id: Worker_Database_CreateToken_Values_Id;
  name: Worker_Database_CreateToken_Values_Name;
  role: Worker_Database_CreateToken_Values_Role;
  keyHash: Worker_Database_CreateToken_Values_KeyHash;
  keyHint: Worker_Database_CreateToken_Values_KeyHint;
  now: Worker_Database_CreateToken_Values_Now;
  callerId: Worker_Database_CreateToken_Values_CallerId;
  pepperCheck: Worker_Database_CreateToken_Values_PepperCheck;
};

export type Worker_Database_CreateToken_Returns = Promise<Shared_D1WriteOutcome>;

export type Worker_Database_CreateToken_Results = D1Result<Record<string, unknown>>[];

export type Worker_Database_CreateToken_Changes = number;

/**
 * Worker - Database - Create Tracker.
 *
 * @since UNRELEASED
 */
export type Worker_Database_CreateTracker_ContentDb = D1Database;

export type Worker_Database_CreateTracker_Values_Id = string;

export type Worker_Database_CreateTracker_Values_Name = string;

export type Worker_Database_CreateTracker_Values_Type = string;

export type Worker_Database_CreateTracker_Values_Config = string;

export type Worker_Database_CreateTracker_Values_Etag = string;

export type Worker_Database_CreateTracker_Values_Now = number;

export type Worker_Database_CreateTracker_Values = {
  id: Worker_Database_CreateTracker_Values_Id;
  name: Worker_Database_CreateTracker_Values_Name;
  type: Worker_Database_CreateTracker_Values_Type;
  config: Worker_Database_CreateTracker_Values_Config;
  etag: Worker_Database_CreateTracker_Values_Etag;
  now: Worker_Database_CreateTracker_Values_Now;
};

export type Worker_Database_CreateTracker_RestorePending = boolean;

export type Worker_Database_CreateTracker_Returns = Promise<Shared_D1WriteOutcome>;

export type Worker_Database_CreateTracker_Statement = D1PreparedStatement;

export type Worker_Database_CreateTracker_Result = Shared_D1FencedWriteResult;

/**
 * Worker - Database - Delete Link.
 *
 * @since UNRELEASED
 */
export type Worker_Database_DeleteLink_ContentDb = D1Database;

export type Worker_Database_DeleteLink_Id = string;

export type Worker_Database_DeleteLink_ExpectedEtag = string;

export type Worker_Database_DeleteLink_Generation = string;

export type Worker_Database_DeleteLink_RestorePending = boolean;

export type Worker_Database_DeleteLink_Returns = Promise<Shared_D1WriteOutcome>;

export type Worker_Database_DeleteLink_Condition = string;

export type Worker_Database_DeleteLink_Result = Shared_D1FencedWriteResult;

/**
 * Worker - Database - Delete Tracker.
 *
 * @since UNRELEASED
 */
export type Worker_Database_DeleteTracker_ContentDb = D1Database;

export type Worker_Database_DeleteTracker_Id = string;

export type Worker_Database_DeleteTracker_ExpectedEtag = string;

export type Worker_Database_DeleteTracker_Generation = string;

export type Worker_Database_DeleteTracker_RestorePending = boolean;

export type Worker_Database_DeleteTracker_Returns = Promise<Shared_D1WriteOutcome>;

export type Worker_Database_DeleteTracker_Result = Shared_D1FencedWriteResult;

/**
 * Worker - Database - Describe Database Problem.
 *
 * @since UNRELEASED
 */
export type Worker_Database_DescribeDatabaseProblem_Role = 'auth' | 'content';

export type Worker_Database_DescribeDatabaseProblem_Problem = string;

export type Worker_Database_DescribeDatabaseProblem_Returns = string;

export type Worker_Database_DescribeDatabaseProblem_Label = string;

/**
 * Worker - Database - Fenced Outcome.
 *
 * @since UNRELEASED
 */
export type Worker_Database_FencedOutcome_Result = Shared_D1FencedWriteResult;

export type Worker_Database_FencedOutcome_Classify = () => Promise<Shared_D1WriteOutcome>;

export type Worker_Database_FencedOutcome_Returns = Promise<Shared_D1WriteOutcome>;

/**
 * Worker - Database - Find Link By Shortcode.
 *
 * @since UNRELEASED
 */
export type Worker_Database_FindLinkByShortcode_ContentDb = D1Database;

export type Worker_Database_FindLinkByShortcode_Shortcode = string;

export type Worker_Database_FindLinkByShortcode_Returns = Promise<Shared_D1LinkRow | null>;

export type Worker_Database_FindLinkByShortcode_LinkRow = Shared_D1LinkRow;

/**
 * Worker - Database - Flush Click Counts.
 *
 * @since UNRELEASED
 */
export type Worker_Database_FlushClickCounts_ContentDb = D1Database;

export type Worker_Database_FlushClickCounts_Entries = Shared_D1ClickEntry[];

export type Worker_Database_FlushClickCounts_Returns = Promise<void>;

export type Worker_Database_FlushClickCounts_Statements = D1PreparedStatement[];

/**
 * Worker - Database - Has Required Schema.
 *
 * @since UNRELEASED
 */
export type Worker_Database_HasRequiredSchema_MetaRows = Shared_D1MetaRow[];

export type Worker_Database_HasRequiredSchema_Returns = boolean;

export type Worker_Database_HasRequiredSchema_SchemaVersionRow = Shared_D1MetaRow | undefined;

export type Worker_Database_HasRequiredSchema_SchemaVersion = number;

/**
 * Worker - Database - Is Owned Database.
 *
 * @since UNRELEASED
 */
export type Worker_Database_IsOwnedDatabase_MetaRows = Shared_D1MetaRow[];

export type Worker_Database_IsOwnedDatabase_Role = 'auth' | 'content';

export type Worker_Database_IsOwnedDatabase_WorkerName = string;

export type Worker_Database_IsOwnedDatabase_Returns = boolean;

export type Worker_Database_IsOwnedDatabase_RoleRow = Shared_D1MetaRow | undefined;

export type Worker_Database_IsOwnedDatabase_WorkerRow = Shared_D1MetaRow | undefined;

/**
 * Worker - Database - List Active Tokens.
 *
 * @since UNRELEASED
 */
export type Worker_Database_ListActiveTokens_AuthDb = D1Database;

export type Worker_Database_ListActiveTokens_Returns = Promise<Shared_D1V2TokenRow[]>;

export type Worker_Database_ListActiveTokens_Row = Shared_D1V2TokenRow;

export type Worker_Database_ListActiveTokens_Result = D1Result<Shared_D1V2TokenRow>;

/**
 * Worker - Database - Mark Token Used.
 *
 * @since UNRELEASED
 */
export type Worker_Database_MarkTokenUsed_AuthDb = D1Database;

export type Worker_Database_MarkTokenUsed_TokenId = string;

export type Worker_Database_MarkTokenUsed_Day = string;

export type Worker_Database_MarkTokenUsed_Returns = Promise<void>;

/**
 * Worker - Database - Ownership Condition.
 *
 * @since UNRELEASED
 */
export type Worker_Database_OwnershipCondition_Role = 'auth' | 'content';

export type Worker_Database_OwnershipCondition_WorkerNameParameter = string;

export type Worker_Database_OwnershipCondition_Returns = string;

/**
 * Worker - Database - Parse Setting Rows.
 *
 * @since UNRELEASED
 */
export type Worker_Database_ParseSettingRows_Rows = Shared_D1SettingRow[];

export type Worker_Database_ParseSettingRows_Returns = Shared_D1UserSettings;

export type Worker_Database_ParseSettingRows_RootPageRow = Shared_D1SettingRow | undefined;

export type Worker_Database_ParseSettingRows_FallbackUrlRow = Shared_D1SettingRow | undefined;

export type Worker_Database_ParseSettingRows_RootPage = string;

export type Worker_Database_ParseSettingRows_Result = z.ZodSafeParseResult<Lib_Schema_LinksConfig>;

/**
 * Worker - Database - Parse Tracker Rows.
 *
 * @since UNRELEASED
 */
export type Worker_Database_ParseTrackerRows_Rows = Shared_D1TrackerRow[];

export type Worker_Database_ParseTrackerRows_Returns = Lib_Schema_TrackerConfig[];

export type Worker_Database_ParseTrackerRows_Trackers = Array<Lib_Schema_TrackerConfig & {}>;

export type Worker_Database_ParseTrackerRows_Fields = unknown;

export type Worker_Database_ParseTrackerRows_FieldsRecord = Record<string, unknown>;

export type Worker_Database_ParseTrackerRows_Result = z.ZodSafeParseResult<Lib_Schema_TrackerConfig>;

/**
 * Worker - Database - Prepare Setting Write.
 *
 * @since UNRELEASED
 */
export type Worker_Database_PrepareSettingWrite_ContentDb = D1Database;

export type Worker_Database_PrepareSettingWrite_Key = 'fallback_url' | 'root_page';

export type Worker_Database_PrepareSettingWrite_Value = string;

export type Worker_Database_PrepareSettingWrite_Returns = D1PreparedStatement;

/**
 * Worker - Database - Prune Click Counts.
 *
 * @since UNRELEASED
 */
export type Worker_Database_PruneClickCounts_ContentDb = D1Database;

export type Worker_Database_PruneClickCounts_WorkerName = string;

export type Worker_Database_PruneClickCounts_Now = number;

export type Worker_Database_PruneClickCounts_Returns = Promise<boolean>;

export type Worker_Database_PruneClickCounts_Results = D1Result<Record<string, unknown>>[];

export type Worker_Database_PruneClickCounts_MetaRows = Shared_D1MetaRow[];

/**
 * Worker - Database - Prune Replacement Records.
 *
 * @since UNRELEASED
 */
export type Worker_Database_PruneReplacementRecords_AuthDb = D1Database;

export type Worker_Database_PruneReplacementRecords_WorkerName = string;

export type Worker_Database_PruneReplacementRecords_Now = number;

export type Worker_Database_PruneReplacementRecords_Returns = Promise<boolean>;

export type Worker_Database_PruneReplacementRecords_Results = D1Result<Record<string, unknown>>[];

export type Worker_Database_PruneReplacementRecords_MetaRows = Shared_D1MetaRow[];

/**
 * Worker - Database - Read Auth State.
 *
 * @since UNRELEASED
 */
export type Worker_Database_ReadAuthState_AuthDb = D1Database;

export type Worker_Database_ReadAuthState_Name = string;

export type Worker_Database_ReadAuthState_Now = number;

export type Worker_Database_ReadAuthState_Returns = Promise<Shared_D1AuthState>;

export type Worker_Database_ReadAuthState_Results = D1Result<Record<string, unknown>>[];

export type Worker_Database_ReadAuthState_CountRows_Item_Count = number;

export type Worker_Database_ReadAuthState_CountRows_Item = {
  count: Worker_Database_ReadAuthState_CountRows_Item_Count;
};

export type Worker_Database_ReadAuthState_CountRows = Worker_Database_ReadAuthState_CountRows_Item[];

export type Worker_Database_ReadAuthState_CountRow = Worker_Database_ReadAuthState_CountRows_Item | undefined;

export type Worker_Database_ReadAuthState_TokenRows = Shared_D1TokenRow[];

export type Worker_Database_ReadAuthState_MetaRows = Shared_D1MetaRow[];

/**
 * Worker - Database - Read Content Meta.
 *
 * @since UNRELEASED
 */
export type Worker_Database_ReadContentMeta_ContentDb = D1Database;

export type Worker_Database_ReadContentMeta_Returns = Promise<Shared_D1MetaRow[]>;

export type Worker_Database_ReadContentMeta_Result = D1Result<Shared_D1MetaRow>;

export type Worker_Database_ReadContentMeta_Row = Shared_D1MetaRow;

/**
 * Worker - Database - Read Link Clicks.
 *
 * @since UNRELEASED
 */
export type Worker_Database_ReadLinkClicks_ContentDb = D1Database;

export type Worker_Database_ReadLinkClicks_Id = string;

export type Worker_Database_ReadLinkClicks_SinceDay = string;

export type Worker_Database_ReadLinkClicks_Returns_Value_Exists = boolean;

export type Worker_Database_ReadLinkClicks_Returns_Value_Days = Shared_D1ClickDayRow[];

export type Worker_Database_ReadLinkClicks_Returns_Value_Meta = Shared_D1MetaRow[];

export type Worker_Database_ReadLinkClicks_Returns_Value = {
  exists: Worker_Database_ReadLinkClicks_Returns_Value_Exists;
  days: Worker_Database_ReadLinkClicks_Returns_Value_Days;
  meta: Worker_Database_ReadLinkClicks_Returns_Value_Meta;
};

export type Worker_Database_ReadLinkClicks_Returns = Promise<Worker_Database_ReadLinkClicks_Returns_Value>;

export type Worker_Database_ReadLinkClicks_Results = D1Result<Record<string, unknown>>[];

export type Worker_Database_ReadLinkClicks_DayRows = Shared_D1ClickDayRow[];

export type Worker_Database_ReadLinkClicks_MetaRows = Shared_D1MetaRow[];

/**
 * Worker - Database - Read Link List.
 *
 * @since UNRELEASED
 */
export type Worker_Database_ReadLinkList_ContentDb = D1Database;

export type Worker_Database_ReadLinkList_Returns = Promise<Shared_D1LinkList>;

export type Worker_Database_ReadLinkList_Results = D1Result<Record<string, unknown>>[];

export type Worker_Database_ReadLinkList_LinkRows = Shared_D1LinkListRow[];

export type Worker_Database_ReadLinkList_SettingRows = Shared_D1SettingRow[];

export type Worker_Database_ReadLinkList_MetaRows = Shared_D1MetaRow[];

/**
 * Worker - Database - Read Redirect Snapshot.
 *
 * @since UNRELEASED
 */
export type Worker_Database_ReadRedirectSnapshot_ContentDb = D1Database;

export type Worker_Database_ReadRedirectSnapshot_Returns = Promise<Shared_D1RedirectSnapshot>;

export type Worker_Database_ReadRedirectSnapshot_Results = D1Result<Record<string, unknown>>[];

export type Worker_Database_ReadRedirectSnapshot_SettingRows = Shared_D1SettingRow[];

export type Worker_Database_ReadRedirectSnapshot_TrackerRows = Shared_D1TrackerRow[];

export type Worker_Database_ReadRedirectSnapshot_MetaRows = Shared_D1MetaRow[];

/**
 * Worker - Database - Read Settings State.
 *
 * @since UNRELEASED
 */
export type Worker_Database_ReadSettingsState_ContentDb = D1Database;

export type Worker_Database_ReadSettingsState_Returns_Value_Settings = Shared_D1SettingRow[];

export type Worker_Database_ReadSettingsState_Returns_Value_Meta = Shared_D1MetaRow[];

export type Worker_Database_ReadSettingsState_Returns_Value = {
  settings: Worker_Database_ReadSettingsState_Returns_Value_Settings;
  meta: Worker_Database_ReadSettingsState_Returns_Value_Meta;
};

export type Worker_Database_ReadSettingsState_Returns = Promise<Worker_Database_ReadSettingsState_Returns_Value>;

export type Worker_Database_ReadSettingsState_Results = D1Result<Record<string, unknown>>[];

export type Worker_Database_ReadSettingsState_SettingRows = Shared_D1SettingRow[];

export type Worker_Database_ReadSettingsState_MetaRows = Shared_D1MetaRow[];

/**
 * Worker - Database - Read V2 Link.
 *
 * @since UNRELEASED
 */
export type Worker_Database_ReadV2Link_ContentDb = D1Database;

export type Worker_Database_ReadV2Link_Id = string;

export type Worker_Database_ReadV2Link_Returns_Value_Link = Shared_D1V2LinkRow | undefined;

export type Worker_Database_ReadV2Link_Returns_Value_Meta = Shared_D1MetaRow[];

export type Worker_Database_ReadV2Link_Returns_Value = {
  link: Worker_Database_ReadV2Link_Returns_Value_Link;
  meta: Worker_Database_ReadV2Link_Returns_Value_Meta;
};

export type Worker_Database_ReadV2Link_Returns = Promise<Worker_Database_ReadV2Link_Returns_Value>;

export type Worker_Database_ReadV2Link_Results = D1Result<Record<string, unknown>>[];

export type Worker_Database_ReadV2Link_LinkRows = Shared_D1V2LinkRow[];

export type Worker_Database_ReadV2Link_MetaRows = Shared_D1MetaRow[];

/**
 * Worker - Database - Read V2 Link List.
 *
 * @since UNRELEASED
 */
export type Worker_Database_ReadV2LinkList_ContentDb = D1Database;

export type Worker_Database_ReadV2LinkList_SinceDay = string;

export type Worker_Database_ReadV2LinkList_Returns_Value_Links = Shared_D1V2LinkRow[];

export type Worker_Database_ReadV2LinkList_Returns_Value_Clicks = Shared_D1ClickTotalRow[];

export type Worker_Database_ReadV2LinkList_Returns_Value_Meta = Shared_D1MetaRow[];

export type Worker_Database_ReadV2LinkList_Returns_Value = {
  links: Worker_Database_ReadV2LinkList_Returns_Value_Links;
  clicks: Worker_Database_ReadV2LinkList_Returns_Value_Clicks;
  meta: Worker_Database_ReadV2LinkList_Returns_Value_Meta;
};

export type Worker_Database_ReadV2LinkList_Returns = Promise<Worker_Database_ReadV2LinkList_Returns_Value>;

export type Worker_Database_ReadV2LinkList_Results = D1Result<Record<string, unknown>>[];

export type Worker_Database_ReadV2LinkList_LinkRows = Shared_D1V2LinkRow[];

export type Worker_Database_ReadV2LinkList_ClickRows = Shared_D1ClickTotalRow[];

export type Worker_Database_ReadV2LinkList_MetaRows = Shared_D1MetaRow[];

/**
 * Worker - Database - Read V2 Tracker.
 *
 * @since UNRELEASED
 */
export type Worker_Database_ReadV2Tracker_ContentDb = D1Database;

export type Worker_Database_ReadV2Tracker_Id = string;

export type Worker_Database_ReadV2Tracker_Returns_Value_Tracker = Shared_D1V2TrackerRow | undefined;

export type Worker_Database_ReadV2Tracker_Returns_Value_Meta = Shared_D1MetaRow[];

export type Worker_Database_ReadV2Tracker_Returns_Value = {
  tracker: Worker_Database_ReadV2Tracker_Returns_Value_Tracker;
  meta: Worker_Database_ReadV2Tracker_Returns_Value_Meta;
};

export type Worker_Database_ReadV2Tracker_Returns = Promise<Worker_Database_ReadV2Tracker_Returns_Value>;

export type Worker_Database_ReadV2Tracker_Results = D1Result<Record<string, unknown>>[];

export type Worker_Database_ReadV2Tracker_TrackerRows = Shared_D1V2TrackerRow[];

export type Worker_Database_ReadV2Tracker_MetaRows = Shared_D1MetaRow[];

/**
 * Worker - Database - Read V2 Tracker List.
 *
 * @since UNRELEASED
 */
export type Worker_Database_ReadV2TrackerList_ContentDb = D1Database;

export type Worker_Database_ReadV2TrackerList_Returns_Value_Trackers = Shared_D1V2TrackerRow[];

export type Worker_Database_ReadV2TrackerList_Returns_Value_Meta = Shared_D1MetaRow[];

export type Worker_Database_ReadV2TrackerList_Returns_Value = {
  trackers: Worker_Database_ReadV2TrackerList_Returns_Value_Trackers;
  meta: Worker_Database_ReadV2TrackerList_Returns_Value_Meta;
};

export type Worker_Database_ReadV2TrackerList_Returns = Promise<Worker_Database_ReadV2TrackerList_Returns_Value>;

export type Worker_Database_ReadV2TrackerList_Results = D1Result<Record<string, unknown>>[];

export type Worker_Database_ReadV2TrackerList_TrackerRows = Shared_D1V2TrackerRow[];

export type Worker_Database_ReadV2TrackerList_MetaRows = Shared_D1MetaRow[];

/**
 * Worker - Database - Restore Generation.
 *
 * @since UNRELEASED
 */
export type Worker_Database_RestoreGeneration_MetaRows = Shared_D1MetaRow[];

export type Worker_Database_RestoreGeneration_Returns = string;

export type Worker_Database_RestoreGeneration_GenerationRow = Shared_D1MetaRow | undefined;

/**
 * Worker - Database - Restore Generation Condition.
 *
 * @since UNRELEASED
 */
export type Worker_Database_RestoreGenerationCondition_Parameter = number;

export type Worker_Database_RestoreGenerationCondition_Returns = string;

/**
 * Worker - Database - Result Rows.
 *
 * @since UNRELEASED
 */
export type Worker_Database_ResultRows_Results = D1Result<Record<string, unknown>>[];

export type Worker_Database_ResultRows_Index = number;

export type Worker_Database_ResultRows_Returns = Record<string, unknown>[];

export type Worker_Database_ResultRows_Result = D1Result<Record<string, unknown>> | undefined;

/**
 * Worker - Database - Revoke Token.
 *
 * @since UNRELEASED
 */
export type Worker_Database_RevokeToken_AuthDb = D1Database;

export type Worker_Database_RevokeToken_Values_Id = string;

export type Worker_Database_RevokeToken_Values_Now = number;

export type Worker_Database_RevokeToken_Values_CallerId = string;

export type Worker_Database_RevokeToken_Values_PepperCheck = string;

export type Worker_Database_RevokeToken_Values = {
  id: Worker_Database_RevokeToken_Values_Id;
  now: Worker_Database_RevokeToken_Values_Now;
  callerId: Worker_Database_RevokeToken_Values_CallerId;
  pepperCheck: Worker_Database_RevokeToken_Values_PepperCheck;
};

export type Worker_Database_RevokeToken_Returns = Promise<Shared_D1WriteOutcome>;

export type Worker_Database_RevokeToken_Results = D1Result<Record<string, unknown>>[];

export type Worker_Database_RevokeToken_Changes = number;

export type Worker_Database_RevokeToken_Rows_Item_RevokedAt = number | null;

export type Worker_Database_RevokeToken_Rows_Item = {
  revoked_at: Worker_Database_RevokeToken_Rows_Item_RevokedAt;
};

export type Worker_Database_RevokeToken_Rows = Worker_Database_RevokeToken_Rows_Item[];

export type Worker_Database_RevokeToken_Row = Worker_Database_RevokeToken_Rows_Item | undefined;

export type Worker_Database_RevokeToken_FenceOutcome = Shared_D1WriteOutcome | undefined;

/**
 * Worker - Database - Run Fenced Content Write.
 *
 * @since UNRELEASED
 */
export type Worker_Database_RunFencedContentWrite_ContentDb = D1Database;

export type Worker_Database_RunFencedContentWrite_Statements = D1PreparedStatement[];

export type Worker_Database_RunFencedContentWrite_RestorePending = boolean;

export type Worker_Database_RunFencedContentWrite_Returns = Promise<Shared_D1FencedWriteResult>;

export type Worker_Database_RunFencedContentWrite_Results = D1Result<Record<string, unknown>>[];

export type Worker_Database_RunFencedContentWrite_Changes = number;

export type Worker_Database_RunFencedContentWrite_PausedRows_Item_Value = string;

export type Worker_Database_RunFencedContentWrite_PausedRows_Item = {
  value: Worker_Database_RunFencedContentWrite_PausedRows_Item_Value;
};

export type Worker_Database_RunFencedContentWrite_PausedRows = Worker_Database_RunFencedContentWrite_PausedRows_Item[];

export type Worker_Database_RunFencedContentWrite_PausedRow = Worker_Database_RunFencedContentWrite_PausedRows_Item | undefined;

/**
 * Worker - Database - Token Fence Outcome.
 *
 * @since UNRELEASED
 */
export type Worker_Database_TokenFenceOutcome_Results = D1Result<Record<string, unknown>>[];

export type Worker_Database_TokenFenceOutcome_Index = number;

export type Worker_Database_TokenFenceOutcome_Returns = Shared_D1WriteOutcome | undefined;

export type Worker_Database_TokenFenceOutcome_StateRows_Item_Locked = number;

export type Worker_Database_TokenFenceOutcome_StateRows_Item_CallerAdmin = number;

export type Worker_Database_TokenFenceOutcome_StateRows_Item_PepperMatches = number;

export type Worker_Database_TokenFenceOutcome_StateRows_Item = {
  locked: Worker_Database_TokenFenceOutcome_StateRows_Item_Locked;
  caller_admin: Worker_Database_TokenFenceOutcome_StateRows_Item_CallerAdmin;
  pepper_matches: Worker_Database_TokenFenceOutcome_StateRows_Item_PepperMatches;
};

export type Worker_Database_TokenFenceOutcome_StateRows = Worker_Database_TokenFenceOutcome_StateRows_Item[];

export type Worker_Database_TokenFenceOutcome_State = Worker_Database_TokenFenceOutcome_StateRows_Item | undefined;

/**
 * Worker - Database - Token Fence State.
 *
 * @since UNRELEASED
 */
export type Worker_Database_TokenFenceState_AuthDb = D1Database;

export type Worker_Database_TokenFenceState_CallerId = string;

export type Worker_Database_TokenFenceState_PepperCheck = string;

export type Worker_Database_TokenFenceState_Returns = D1PreparedStatement;

/**
 * Worker - Database - Token Write Fence.
 *
 * @since UNRELEASED
 */
export type Worker_Database_TokenWriteFence_CallerParameter = number;

export type Worker_Database_TokenWriteFence_PepperParameter = number;

export type Worker_Database_TokenWriteFence_Returns = string;

/**
 * Worker - Database - To Utc Day.
 *
 * @since UNRELEASED
 */
export type Worker_Database_ToUtcDay_Milliseconds = number;

export type Worker_Database_ToUtcDay_Returns = string;

/**
 * Worker - Database - Update Link.
 *
 * @since UNRELEASED
 */
export type Worker_Database_UpdateLink_ContentDb = D1Database;

export type Worker_Database_UpdateLink_Values_Id = string;

export type Worker_Database_UpdateLink_Values_ExpectedEtag = string;

export type Worker_Database_UpdateLink_Values_Shortcode = string;

export type Worker_Database_UpdateLink_Values_RedirectUrl = string;

export type Worker_Database_UpdateLink_Values_HttpResponse = number;

export type Worker_Database_UpdateLink_Values_Etag = string;

export type Worker_Database_UpdateLink_Values_Now = number;

export type Worker_Database_UpdateLink_Values_Generation = string;

export type Worker_Database_UpdateLink_Values = {
  id: Worker_Database_UpdateLink_Values_Id;
  expectedEtag: Worker_Database_UpdateLink_Values_ExpectedEtag;
  shortcode: Worker_Database_UpdateLink_Values_Shortcode;
  redirectUrl: Worker_Database_UpdateLink_Values_RedirectUrl;
  httpResponse: Worker_Database_UpdateLink_Values_HttpResponse;
  etag: Worker_Database_UpdateLink_Values_Etag;
  now: Worker_Database_UpdateLink_Values_Now;
  generation: Worker_Database_UpdateLink_Values_Generation;
};

export type Worker_Database_UpdateLink_RestorePending = boolean;

export type Worker_Database_UpdateLink_Returns = Promise<Shared_D1WriteOutcome>;

export type Worker_Database_UpdateLink_Statement = D1PreparedStatement;

export type Worker_Database_UpdateLink_Result = Shared_D1FencedWriteResult;

/**
 * Worker - Database - Update Tracker.
 *
 * @since UNRELEASED
 */
export type Worker_Database_UpdateTracker_ContentDb = D1Database;

export type Worker_Database_UpdateTracker_Values_Id = string;

export type Worker_Database_UpdateTracker_Values_ExpectedEtag = string;

export type Worker_Database_UpdateTracker_Values_Name = string;

export type Worker_Database_UpdateTracker_Values_Type = string;

export type Worker_Database_UpdateTracker_Values_Config = string;

export type Worker_Database_UpdateTracker_Values_Etag = string;

export type Worker_Database_UpdateTracker_Values_Now = number;

export type Worker_Database_UpdateTracker_Values_Generation = string;

export type Worker_Database_UpdateTracker_Values = {
  id: Worker_Database_UpdateTracker_Values_Id;
  expectedEtag: Worker_Database_UpdateTracker_Values_ExpectedEtag;
  name: Worker_Database_UpdateTracker_Values_Name;
  type: Worker_Database_UpdateTracker_Values_Type;
  config: Worker_Database_UpdateTracker_Values_Config;
  etag: Worker_Database_UpdateTracker_Values_Etag;
  now: Worker_Database_UpdateTracker_Values_Now;
  generation: Worker_Database_UpdateTracker_Values_Generation;
};

export type Worker_Database_UpdateTracker_RestorePending = boolean;

export type Worker_Database_UpdateTracker_Returns = Promise<Shared_D1WriteOutcome>;

export type Worker_Database_UpdateTracker_Statement = D1PreparedStatement;

export type Worker_Database_UpdateTracker_Result = Shared_D1FencedWriteResult;

/**
 * Worker - Database - Write Settings.
 *
 * @since UNRELEASED
 */
export type Worker_Database_WriteSettings_ContentDb = D1Database;

export type Worker_Database_WriteSettings_Values_FallbackUrl = string | null | undefined;

export type Worker_Database_WriteSettings_Values_RootPage = boolean | undefined;

export type Worker_Database_WriteSettings_Values = {
  fallbackUrl?: Worker_Database_WriteSettings_Values_FallbackUrl;
  rootPage?: Worker_Database_WriteSettings_Values_RootPage;
};

export type Worker_Database_WriteSettings_RestorePending = boolean;

export type Worker_Database_WriteSettings_Returns = Promise<Shared_D1WriteOutcome>;

export type Worker_Database_WriteSettings_Statements = D1PreparedStatement[];

export type Worker_Database_WriteSettings_Result = Shared_D1FencedWriteResult;
