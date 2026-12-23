import { linksSchema, trackerSchema } from '../lib/schema.js';

import type {
  Worker_Database_ClassifyMissedWrite_Db,
  Worker_Database_ClassifyMissedWrite_Id,
  Worker_Database_ClassifyMissedWrite_Results,
  Worker_Database_ClassifyMissedWrite_Returns,
  Worker_Database_ClassifyMissedWrite_Table,
  Worker_Database_ClassifyMissedWrite_UniqueColumn,
  Worker_Database_ClassifyMissedWrite_UniqueValue,
  Worker_Database_ClickRetentionDays,
  Worker_Database_ContentMetaQuery,
  Worker_Database_ContentWriteFence,
  Worker_Database_CreateLink_ContentDb,
  Worker_Database_CreateLink_RestorePending,
  Worker_Database_CreateLink_Result,
  Worker_Database_CreateLink_Returns,
  Worker_Database_CreateLink_Statement,
  Worker_Database_CreateLink_Values,
  Worker_Database_CreateToken_AuthDb,
  Worker_Database_CreateToken_Changes,
  Worker_Database_CreateToken_Results,
  Worker_Database_CreateToken_Returns,
  Worker_Database_CreateToken_Values,
  Worker_Database_CreateTracker_ContentDb,
  Worker_Database_CreateTracker_RestorePending,
  Worker_Database_CreateTracker_Result,
  Worker_Database_CreateTracker_Returns,
  Worker_Database_CreateTracker_Statement,
  Worker_Database_CreateTracker_Values,
  Worker_Database_DayMilliseconds,
  Worker_Database_DeleteLink_Condition,
  Worker_Database_DeleteLink_ContentDb,
  Worker_Database_DeleteLink_ExpectedEtag,
  Worker_Database_DeleteLink_Generation,
  Worker_Database_DeleteLink_Id,
  Worker_Database_DeleteLink_RestorePending,
  Worker_Database_DeleteLink_Result,
  Worker_Database_DeleteLink_Returns,
  Worker_Database_DeleteTracker_ContentDb,
  Worker_Database_DeleteTracker_ExpectedEtag,
  Worker_Database_DeleteTracker_Generation,
  Worker_Database_DeleteTracker_Id,
  Worker_Database_DeleteTracker_RestorePending,
  Worker_Database_DeleteTracker_Result,
  Worker_Database_DeleteTracker_Returns,
  Worker_Database_DescribeDatabaseProblem_Label,
  Worker_Database_DescribeDatabaseProblem_Problem,
  Worker_Database_DescribeDatabaseProblem_Returns,
  Worker_Database_DescribeDatabaseProblem_Role,
  Worker_Database_FencedOutcome_Classify,
  Worker_Database_FencedOutcome_Result,
  Worker_Database_FencedOutcome_Returns,
  Worker_Database_FindLinkByShortcode_ContentDb,
  Worker_Database_FindLinkByShortcode_LinkRow,
  Worker_Database_FindLinkByShortcode_Returns,
  Worker_Database_FindLinkByShortcode_Shortcode,
  Worker_Database_FlushClickCounts_ContentDb,
  Worker_Database_FlushClickCounts_Entries,
  Worker_Database_FlushClickCounts_Returns,
  Worker_Database_FlushClickCounts_Statements,
  Worker_Database_HasRequiredSchema_MetaRows,
  Worker_Database_HasRequiredSchema_Returns,
  Worker_Database_HasRequiredSchema_SchemaVersion,
  Worker_Database_HasRequiredSchema_SchemaVersionRow,
  Worker_Database_IsOwnedDatabase_MetaRows,
  Worker_Database_IsOwnedDatabase_Returns,
  Worker_Database_IsOwnedDatabase_Role,
  Worker_Database_IsOwnedDatabase_RoleRow,
  Worker_Database_IsOwnedDatabase_WorkerName,
  Worker_Database_IsOwnedDatabase_WorkerRow,
  Worker_Database_ListActiveTokens_AuthDb,
  Worker_Database_ListActiveTokens_Result,
  Worker_Database_ListActiveTokens_Returns,
  Worker_Database_ListActiveTokens_Row,
  Worker_Database_LiveLockCondition,
  Worker_Database_MarkTokenUsed_AuthDb,
  Worker_Database_MarkTokenUsed_Day,
  Worker_Database_MarkTokenUsed_Returns,
  Worker_Database_MarkTokenUsed_TokenId,
  Worker_Database_OwnershipCondition_Returns,
  Worker_Database_OwnershipCondition_Role,
  Worker_Database_OwnershipCondition_WorkerNameParameter,
  Worker_Database_ParseSettingRows_FallbackUrlRow,
  Worker_Database_ParseSettingRows_Result,
  Worker_Database_ParseSettingRows_Returns,
  Worker_Database_ParseSettingRows_RootPage,
  Worker_Database_ParseSettingRows_RootPageRow,
  Worker_Database_ParseSettingRows_Rows,
  Worker_Database_ParseTrackerRows_Fields,
  Worker_Database_ParseTrackerRows_FieldsRecord,
  Worker_Database_ParseTrackerRows_Result,
  Worker_Database_ParseTrackerRows_Returns,
  Worker_Database_ParseTrackerRows_Rows,
  Worker_Database_ParseTrackerRows_Trackers,
  Worker_Database_PrepareSettingWrite_ContentDb,
  Worker_Database_PrepareSettingWrite_Key,
  Worker_Database_PrepareSettingWrite_Returns,
  Worker_Database_PrepareSettingWrite_Value,
  Worker_Database_PruneClickCounts_ContentDb,
  Worker_Database_PruneClickCounts_MetaRows,
  Worker_Database_PruneClickCounts_Now,
  Worker_Database_PruneClickCounts_Results,
  Worker_Database_PruneClickCounts_Returns,
  Worker_Database_PruneClickCounts_WorkerName,
  Worker_Database_PruneReplacementRecords_AuthDb,
  Worker_Database_PruneReplacementRecords_MetaRows,
  Worker_Database_PruneReplacementRecords_Now,
  Worker_Database_PruneReplacementRecords_Results,
  Worker_Database_PruneReplacementRecords_Returns,
  Worker_Database_PruneReplacementRecords_WorkerName,
  Worker_Database_ReadAuthState_AuthDb,
  Worker_Database_ReadAuthState_CountRow,
  Worker_Database_ReadAuthState_CountRows,
  Worker_Database_ReadAuthState_MetaRows,
  Worker_Database_ReadAuthState_Name,
  Worker_Database_ReadAuthState_Now,
  Worker_Database_ReadAuthState_Results,
  Worker_Database_ReadAuthState_Returns,
  Worker_Database_ReadAuthState_TokenRows,
  Worker_Database_ReadContentMeta_ContentDb,
  Worker_Database_ReadContentMeta_Result,
  Worker_Database_ReadContentMeta_Returns,
  Worker_Database_ReadContentMeta_Row,
  Worker_Database_ReadLinkClicks_ContentDb,
  Worker_Database_ReadLinkClicks_DayRows,
  Worker_Database_ReadLinkClicks_Id,
  Worker_Database_ReadLinkClicks_MetaRows,
  Worker_Database_ReadLinkClicks_Results,
  Worker_Database_ReadLinkClicks_Returns,
  Worker_Database_ReadLinkClicks_SinceDay,
  Worker_Database_ReadLinkList_ContentDb,
  Worker_Database_ReadLinkList_LinkRows,
  Worker_Database_ReadLinkList_MetaRows,
  Worker_Database_ReadLinkList_Results,
  Worker_Database_ReadLinkList_Returns,
  Worker_Database_ReadLinkList_SettingRows,
  Worker_Database_ReadRedirectSnapshot_ContentDb,
  Worker_Database_ReadRedirectSnapshot_MetaRows,
  Worker_Database_ReadRedirectSnapshot_Results,
  Worker_Database_ReadRedirectSnapshot_Returns,
  Worker_Database_ReadRedirectSnapshot_SettingRows,
  Worker_Database_ReadRedirectSnapshot_TrackerRows,
  Worker_Database_ReadSettingsState_ContentDb,
  Worker_Database_ReadSettingsState_MetaRows,
  Worker_Database_ReadSettingsState_Results,
  Worker_Database_ReadSettingsState_Returns,
  Worker_Database_ReadSettingsState_SettingRows,
  Worker_Database_ReadV2Link_ContentDb,
  Worker_Database_ReadV2Link_Id,
  Worker_Database_ReadV2Link_LinkRows,
  Worker_Database_ReadV2Link_MetaRows,
  Worker_Database_ReadV2Link_Results,
  Worker_Database_ReadV2Link_Returns,
  Worker_Database_ReadV2LinkList_ClickRows,
  Worker_Database_ReadV2LinkList_ContentDb,
  Worker_Database_ReadV2LinkList_LinkRows,
  Worker_Database_ReadV2LinkList_MetaRows,
  Worker_Database_ReadV2LinkList_Results,
  Worker_Database_ReadV2LinkList_Returns,
  Worker_Database_ReadV2LinkList_SinceDay,
  Worker_Database_ReadV2Tracker_ContentDb,
  Worker_Database_ReadV2Tracker_Id,
  Worker_Database_ReadV2Tracker_MetaRows,
  Worker_Database_ReadV2Tracker_Results,
  Worker_Database_ReadV2Tracker_Returns,
  Worker_Database_ReadV2Tracker_TrackerRows,
  Worker_Database_ReadV2TrackerList_ContentDb,
  Worker_Database_ReadV2TrackerList_MetaRows,
  Worker_Database_ReadV2TrackerList_Results,
  Worker_Database_ReadV2TrackerList_Returns,
  Worker_Database_ReadV2TrackerList_TrackerRows,
  Worker_Database_ReplacementRetentionDays,
  Worker_Database_RequiredSchemaVersion,
  Worker_Database_RestoreGeneration_GenerationRow,
  Worker_Database_RestoreGeneration_MetaRows,
  Worker_Database_RestoreGeneration_Returns,
  Worker_Database_RestoreGenerationCondition_Parameter,
  Worker_Database_RestoreGenerationCondition_Returns,
  Worker_Database_ResultRows_Index,
  Worker_Database_ResultRows_Result,
  Worker_Database_ResultRows_Results,
  Worker_Database_ResultRows_Returns,
  Worker_Database_RevokeToken_AuthDb,
  Worker_Database_RevokeToken_Changes,
  Worker_Database_RevokeToken_FenceOutcome,
  Worker_Database_RevokeToken_Results,
  Worker_Database_RevokeToken_Returns,
  Worker_Database_RevokeToken_Row,
  Worker_Database_RevokeToken_Rows,
  Worker_Database_RevokeToken_Values,
  Worker_Database_RunFencedContentWrite_Changes,
  Worker_Database_RunFencedContentWrite_ContentDb,
  Worker_Database_RunFencedContentWrite_PausedRow,
  Worker_Database_RunFencedContentWrite_PausedRows,
  Worker_Database_RunFencedContentWrite_RestorePending,
  Worker_Database_RunFencedContentWrite_Results,
  Worker_Database_RunFencedContentWrite_Returns,
  Worker_Database_RunFencedContentWrite_Statements,
  Worker_Database_TokenFenceOutcome_Index,
  Worker_Database_TokenFenceOutcome_Results,
  Worker_Database_TokenFenceOutcome_Returns,
  Worker_Database_TokenFenceOutcome_State,
  Worker_Database_TokenFenceOutcome_StateRows,
  Worker_Database_TokenFenceState_AuthDb,
  Worker_Database_TokenFenceState_CallerId,
  Worker_Database_TokenFenceState_PepperCheck,
  Worker_Database_TokenFenceState_Returns,
  Worker_Database_TokenWriteFence_CallerParameter,
  Worker_Database_TokenWriteFence_PepperParameter,
  Worker_Database_TokenWriteFence_Returns,
  Worker_Database_ToUtcDay_Milliseconds,
  Worker_Database_ToUtcDay_Returns,
  Worker_Database_UpdateLink_ContentDb,
  Worker_Database_UpdateLink_RestorePending,
  Worker_Database_UpdateLink_Result,
  Worker_Database_UpdateLink_Returns,
  Worker_Database_UpdateLink_Statement,
  Worker_Database_UpdateLink_Values,
  Worker_Database_UpdateTracker_ContentDb,
  Worker_Database_UpdateTracker_RestorePending,
  Worker_Database_UpdateTracker_Result,
  Worker_Database_UpdateTracker_Returns,
  Worker_Database_UpdateTracker_Statement,
  Worker_Database_UpdateTracker_Values,
  Worker_Database_WriteSettings_ContentDb,
  Worker_Database_WriteSettings_RestorePending,
  Worker_Database_WriteSettings_Result,
  Worker_Database_WriteSettings_Returns,
  Worker_Database_WriteSettings_Statements,
  Worker_Database_WriteSettings_Values,
} from '../types/worker/database.d.ts';

/**
 * Worker - Database - Click Retention Days.
 *
 * How long daily click counts are kept, so the graph can always show the last
 * twelve months. The daily cron deletes older rows.
 *
 * @since UNRELEASED
 */
const clickRetentionDays: Worker_Database_ClickRetentionDays = 400;

/**
 * Worker - Database - Content Write Fence.
 *
 * The clause every link, tracker, and settings write carries, so a write that lands
 * after a restore or disable paused edits changes nothing.
 *
 * @since UNRELEASED
 */
const contentWriteFence: Worker_Database_ContentWriteFence = 'NOT EXISTS (SELECT 1 FROM meta WHERE key = \'content_writes_paused\')';

/**
 * Worker - Database - Content Meta Query.
 *
 * Reads only the markers and schema version from the content meta, so no API answer
 * can ever carry the paused flag or any other internal value.
 *
 * @since UNRELEASED
 */
const contentMetaQuery: Worker_Database_ContentMetaQuery = 'SELECT key, value FROM meta WHERE key IN (\'bsl_role\', \'bsl_worker\', \'schema_version\', \'restore_generation\')';

/**
 * Worker - Database - Day Milliseconds.
 *
 * Milliseconds in one day, used for retention cut-offs. Timestamps in both databases
 * are epoch milliseconds, except the lock expiry, which uses D1's own clock.
 *
 * @since UNRELEASED
 */
const dayMilliseconds: Worker_Database_DayMilliseconds = 86400000;

/**
 * Worker - Database - Live Lock Condition.
 *
 * True while a CLI command holds the Worker lock, by D1's clock. An expired lock can
 * be taken over, so it no longer holds app token writes back.
 *
 * @since UNRELEASED
 */
const liveLockCondition: Worker_Database_LiveLockCondition = 'EXISTS (SELECT 1 FROM locks WHERE name = \'worker\' AND expires_at > unixepoch())';

/**
 * Worker - Database - Replacement Retention Days.
 *
 * How long a replacement record still answers key_changed. Older records are
 * ignored at sign-in and deleted by the daily cron.
 *
 * @since UNRELEASED
 */
const replacementRetentionDays: Worker_Database_ReplacementRetentionDays = 90;

/**
 * Worker - Database - Required Schema Version.
 *
 * The oldest schema the app API works with. The redirect path never checks it,
 * because it reads only columns that exist since the first migration.
 *
 * @since UNRELEASED
 */
const requiredSchemaVersion: Worker_Database_RequiredSchemaVersion = 1;

/**
 * Worker - Database - To Utc Day.
 *
 * Formats a timestamp as the YYYY-MM-DD UTC day used by click counts and by the
 * once-a-day last-used date on access tokens.
 *
 * @param {Worker_Database_ToUtcDay_Milliseconds} milliseconds - Milliseconds.
 *
 * @returns {Worker_Database_ToUtcDay_Returns}
 *
 * @since UNRELEASED
 */
function toUtcDay(milliseconds: Worker_Database_ToUtcDay_Milliseconds): Worker_Database_ToUtcDay_Returns {
  return new Date(milliseconds).toISOString().slice(0, 10);
}

/**
 * Worker - Database - Result Rows.
 *
 * Returns the rows of one statement in a batch result, or no rows when the batch
 * returned fewer results than expected.
 *
 * @param {Worker_Database_ResultRows_Results} results - Results.
 * @param {Worker_Database_ResultRows_Index}   index   - Index.
 *
 * @returns {Worker_Database_ResultRows_Returns}
 *
 * @since UNRELEASED
 */
function resultRows(results: Worker_Database_ResultRows_Results, index: Worker_Database_ResultRows_Index): Worker_Database_ResultRows_Returns {
  const result: Worker_Database_ResultRows_Result = results[index];

  if (result === undefined) {
    return [];
  }

  return result['results'];
}

/**
 * Worker - Database - Describe Database Problem.
 *
 * Names the database and its binding in a database-error notification, so the
 * operator knows which one failed.
 *
 * @param {Worker_Database_DescribeDatabaseProblem_Role}    role    - Role.
 * @param {Worker_Database_DescribeDatabaseProblem_Problem} problem - Problem.
 *
 * @returns {Worker_Database_DescribeDatabaseProblem_Returns}
 *
 * @since UNRELEASED
 */
function describeDatabaseProblem(role: Worker_Database_DescribeDatabaseProblem_Role, problem: Worker_Database_DescribeDatabaseProblem_Problem): Worker_Database_DescribeDatabaseProblem_Returns {
  const label: Worker_Database_DescribeDatabaseProblem_Label = (role === 'content') ? 'Content database (BSL_DB)' : 'Auth database (BSL_AUTH_DB)';

  return `${label}: ${problem}`;
}

/**
 * Worker - Database - Find Link By Shortcode.
 *
 * Reads one link through the unique shortcode index. This is the only query a
 * redirect waits for, and it never touches the auth database.
 *
 * @param {Worker_Database_FindLinkByShortcode_ContentDb} contentDb - Content db.
 * @param {Worker_Database_FindLinkByShortcode_Shortcode} shortcode - Shortcode.
 *
 * @returns {Worker_Database_FindLinkByShortcode_Returns}
 *
 * @since UNRELEASED
 */
async function findLinkByShortcode(contentDb: Worker_Database_FindLinkByShortcode_ContentDb, shortcode: Worker_Database_FindLinkByShortcode_Shortcode): Worker_Database_FindLinkByShortcode_Returns {
  return contentDb.prepare('SELECT id, redirect_url, http_response FROM links WHERE shortcode = ?1').bind(shortcode).first<Worker_Database_FindLinkByShortcode_LinkRow>();
}

/**
 * Worker - Database - Flush Click Counts.
 *
 * Adds buffered clicks to each link's UTC day in one batch. The guarded upsert skips
 * links deleted since the click, so no orphan counts appear.
 *
 * @param {Worker_Database_FlushClickCounts_ContentDb} contentDb - Content db.
 * @param {Worker_Database_FlushClickCounts_Entries}   entries   - Entries.
 *
 * @returns {Worker_Database_FlushClickCounts_Returns}
 *
 * @since UNRELEASED
 */
async function flushClickCounts(contentDb: Worker_Database_FlushClickCounts_ContentDb, entries: Worker_Database_FlushClickCounts_Entries): Worker_Database_FlushClickCounts_Returns {
  if (entries['length'] === 0) {
    return;
  }

  const statements: Worker_Database_FlushClickCounts_Statements = entries.map((entry) => contentDb.prepare([
    'INSERT INTO click_counts (link_id, day, clicks)',
    'SELECT ?1, ?2, ?3 WHERE EXISTS (SELECT 1 FROM links WHERE id = ?1)',
    'ON CONFLICT (link_id, day) DO UPDATE SET clicks = clicks + excluded.clicks',
  ].join(' ')).bind(entry['linkId'], entry['day'], entry['clicks']));

  await contentDb.batch(statements);

  return;
}

/**
 * Worker - Database - Has Required Schema.
 *
 * Checks that the schema version is at least the one the app API needs. Redirects
 * skip this check, because they read only columns from the first migration.
 *
 * @param {Worker_Database_HasRequiredSchema_MetaRows} metaRows - Meta rows.
 *
 * @returns {Worker_Database_HasRequiredSchema_Returns}
 *
 * @since UNRELEASED
 */
function hasRequiredSchema(metaRows: Worker_Database_HasRequiredSchema_MetaRows): Worker_Database_HasRequiredSchema_Returns {
  const schemaVersionRow: Worker_Database_HasRequiredSchema_SchemaVersionRow = metaRows.find((row) => row['key'] === 'schema_version');
  const schemaVersion: Worker_Database_HasRequiredSchema_SchemaVersion = (schemaVersionRow === undefined) ? 0 : Number(schemaVersionRow['value']);

  return Number.isInteger(schemaVersion) === true && schemaVersion >= requiredSchemaVersion;
}

/**
 * Worker - Database - Is Owned Database.
 *
 * Checks the role and Worker markers the CLI writes, so a binding that points at
 * another Worker's or the wrong role's database is never trusted for any data.
 *
 * @param {Worker_Database_IsOwnedDatabase_MetaRows}   metaRows   - Meta rows.
 * @param {Worker_Database_IsOwnedDatabase_Role}       role       - Role.
 * @param {Worker_Database_IsOwnedDatabase_WorkerName} workerName - Worker name.
 *
 * @returns {Worker_Database_IsOwnedDatabase_Returns}
 *
 * @since UNRELEASED
 */
function isOwnedDatabase(metaRows: Worker_Database_IsOwnedDatabase_MetaRows, role: Worker_Database_IsOwnedDatabase_Role, workerName: Worker_Database_IsOwnedDatabase_WorkerName): Worker_Database_IsOwnedDatabase_Returns {
  const roleRow: Worker_Database_IsOwnedDatabase_RoleRow = metaRows.find((row) => row['key'] === 'bsl_role');
  const workerRow: Worker_Database_IsOwnedDatabase_WorkerRow = metaRows.find((row) => row['key'] === 'bsl_worker');

  return (
    roleRow !== undefined
    && roleRow['value'] === role
    && workerRow !== undefined
    && workerRow['value'] === workerName
  );
}

/**
 * Worker - Database - Mark Token Used.
 *
 * Records the UTC day an access token was last used. The condition makes it a
 * no-op after the first sign-in of the day, so it writes at most once a day.
 *
 * @param {Worker_Database_MarkTokenUsed_AuthDb}  authDb  - Auth db.
 * @param {Worker_Database_MarkTokenUsed_TokenId} tokenId - Token id.
 * @param {Worker_Database_MarkTokenUsed_Day}     day     - Day.
 *
 * @returns {Worker_Database_MarkTokenUsed_Returns}
 *
 * @since UNRELEASED
 */
async function markTokenUsed(authDb: Worker_Database_MarkTokenUsed_AuthDb, tokenId: Worker_Database_MarkTokenUsed_TokenId, day: Worker_Database_MarkTokenUsed_Day): Worker_Database_MarkTokenUsed_Returns {
  await authDb.prepare('UPDATE tokens SET last_used_on = ?2 WHERE id = ?1 AND revoked_at IS NULL AND (last_used_on IS NULL OR last_used_on <> ?2)').bind(tokenId, day).run();

  return;
}

/**
 * Worker - Database - Parse Setting Rows.
 *
 * Turns the settings rows into the fallback URL and root page, validated like the
 * config file. An invalid value is logged and treated as not set.
 *
 * @param {Worker_Database_ParseSettingRows_Rows} rows - Rows.
 *
 * @returns {Worker_Database_ParseSettingRows_Returns}
 *
 * @since UNRELEASED
 */
function parseSettingRows(rows: Worker_Database_ParseSettingRows_Rows): Worker_Database_ParseSettingRows_Returns {
  const rootPageRow: Worker_Database_ParseSettingRows_RootPageRow = rows.find((row) => row['key'] === 'root_page');
  const fallbackUrlRow: Worker_Database_ParseSettingRows_FallbackUrlRow = rows.find((row) => row['key'] === 'fallback_url');
  const rootPage: Worker_Database_ParseSettingRows_RootPage = (rootPageRow === undefined) ? 'true' : rootPageRow['value'];
  const result: Worker_Database_ParseSettingRows_Result = linksSchema.safeParse({
    root_page: rootPage !== 'false',
    fallback_url: (fallbackUrlRow === undefined) ? undefined : fallbackUrlRow['value'],
    items: [],
  });

  if (rootPage !== 'true' && rootPage !== 'false') {
    console.info(JSON.stringify({
      event: 'database-setting-invalid',
      key: 'root_page',
    }));
  }

  if (result['success'] === false) {
    console.info(JSON.stringify({
      event: 'database-setting-invalid',
      key: 'fallback_url',
    }));

    return {
      root_page: rootPage !== 'false',
      fallback_url: undefined,
    };
  }

  return {
    root_page: result['data']['root_page'] ?? true,
    fallback_url: result['data']['fallback_url'],
  };
}

/**
 * Worker - Database - Parse Tracker Rows.
 *
 * Turns tracker rows into tracker configs validated by the config file's schema.
 * Rows that fail are logged and skipped, so one bad row never stops a redirect.
 *
 * @param {Worker_Database_ParseTrackerRows_Rows} rows - Rows.
 *
 * @returns {Worker_Database_ParseTrackerRows_Returns}
 *
 * @since UNRELEASED
 */
function parseTrackerRows(rows: Worker_Database_ParseTrackerRows_Rows): Worker_Database_ParseTrackerRows_Returns {
  const trackers: Worker_Database_ParseTrackerRows_Trackers = [];

  for (const row of rows) {
    let fields: Worker_Database_ParseTrackerRows_Fields = undefined;

    try {
      fields = JSON.parse(row['config']);
    } catch {
      fields = undefined;
    }

    const fieldsRecord: Worker_Database_ParseTrackerRows_FieldsRecord = (
      typeof fields === 'object'
      && fields !== null
      && Array.isArray(fields) === false
    ) ? fields as Worker_Database_ParseTrackerRows_FieldsRecord : {};

    // The name and type columns win over any copy inside the JSON, so the row stays consistent.
    const result: Worker_Database_ParseTrackerRows_Result = trackerSchema.safeParse({
      ...fieldsRecord,
      name: row['name'],
      type: row['type'],
    });

    if (result['success'] === false) {
      console.info(JSON.stringify({
        event: 'database-tracker-invalid',
        tracker: row['name'],
      }));

      continue;
    }

    trackers.push(result['data']);
  }

  return trackers;
}

/**
 * Worker - Database - Prepare Setting Write.
 *
 * Builds a fenced upsert for one user setting. It changes nothing while content
 * writes are paused, which the caller detects from the changed-row count.
 *
 * @param {Worker_Database_PrepareSettingWrite_ContentDb} contentDb - Content db.
 * @param {Worker_Database_PrepareSettingWrite_Key}       key       - Key.
 * @param {Worker_Database_PrepareSettingWrite_Value}     value     - Value.
 *
 * @returns {Worker_Database_PrepareSettingWrite_Returns}
 *
 * @since UNRELEASED
 */
function prepareSettingWrite(contentDb: Worker_Database_PrepareSettingWrite_ContentDb, key: Worker_Database_PrepareSettingWrite_Key, value: Worker_Database_PrepareSettingWrite_Value): Worker_Database_PrepareSettingWrite_Returns {
  return contentDb.prepare([
    'INSERT INTO settings (key, value)',
    `SELECT ?1, ?2 WHERE ${contentWriteFence}`,
    'ON CONFLICT (key) DO UPDATE SET value = excluded.value',
  ].join(' ')).bind(key, value);
}

/**
 * Worker - Database - Ownership Condition.
 *
 * Builds the SQL condition that a database's role and Worker markers match, so a
 * delete carries its own ownership check and changes nothing in a foreign database.
 *
 * @param {Worker_Database_OwnershipCondition_Role}                role                - Role.
 * @param {Worker_Database_OwnershipCondition_WorkerNameParameter} workerNameParameter - Worker name parameter.
 *
 * @returns {Worker_Database_OwnershipCondition_Returns}
 *
 * @since UNRELEASED
 */
function ownershipCondition(role: Worker_Database_OwnershipCondition_Role, workerNameParameter: Worker_Database_OwnershipCondition_WorkerNameParameter): Worker_Database_OwnershipCondition_Returns {
  return [
    `EXISTS (SELECT 1 FROM meta WHERE key = 'bsl_role' AND value = '${role}')`,
    `EXISTS (SELECT 1 FROM meta WHERE key = 'bsl_worker' AND value = ${workerNameParameter})`,
  ].join(' AND ');
}

/**
 * Worker - Database - Restore Generation.
 *
 * The content database's restore generation, written by the batch right after a Time
 * Travel restore. Empty until the first restore.
 *
 * @param {Worker_Database_RestoreGeneration_MetaRows} metaRows - Meta rows.
 *
 * @returns {Worker_Database_RestoreGeneration_Returns}
 *
 * @since UNRELEASED
 */
function restoreGeneration(metaRows: Worker_Database_RestoreGeneration_MetaRows): Worker_Database_RestoreGeneration_Returns {
  const generationRow: Worker_Database_RestoreGeneration_GenerationRow = metaRows.find((row) => row['key'] === 'restore_generation');

  return (generationRow === undefined) ? '' : generationRow['value'];
}

/**
 * Worker - Database - Restore Generation Condition.
 *
 * Matches only while the restore generation is still the one the caller read, so an
 * ETag issued before a restore can never pass a write after it.
 *
 * @param {Worker_Database_RestoreGenerationCondition_Parameter} parameter - Parameter.
 *
 * @returns {Worker_Database_RestoreGenerationCondition_Returns}
 *
 * @since UNRELEASED
 */
function restoreGenerationCondition(parameter: Worker_Database_RestoreGenerationCondition_Parameter): Worker_Database_RestoreGenerationCondition_Returns {
  return `COALESCE((SELECT value FROM meta WHERE key = 'restore_generation'), '') = ?${String(parameter)}`;
}

/**
 * Worker - Database - Token Write Fence.
 *
 * Lets an app token write through only while no CLI command holds the lock, the caller
 * is still an active Admin, and the Worker's pepper matches pepper_check.
 *
 * @param {Worker_Database_TokenWriteFence_CallerParameter} callerParameter - Caller parameter.
 * @param {Worker_Database_TokenWriteFence_PepperParameter} pepperParameter - Pepper parameter.
 *
 * @returns {Worker_Database_TokenWriteFence_Returns}
 *
 * @since UNRELEASED
 */
function tokenWriteFence(callerParameter: Worker_Database_TokenWriteFence_CallerParameter, pepperParameter: Worker_Database_TokenWriteFence_PepperParameter): Worker_Database_TokenWriteFence_Returns {
  return [
    `NOT ${liveLockCondition}`,
    `AND EXISTS (SELECT 1 FROM tokens AS caller WHERE caller.id = ?${String(callerParameter)} AND caller.role = 'admin' AND caller.revoked_at IS NULL)`,
    `AND EXISTS (SELECT 1 FROM meta WHERE key = 'pepper_check' AND value = ?${String(pepperParameter)})`,
  ].join(' ');
}

/**
 * Worker - Database - Token Fence State.
 *
 * Reads, in the same batch as a token write, why the fence would refuse it, so an
 * unchanged write can be told apart from a taken name or the last Admin.
 *
 * @param {Worker_Database_TokenFenceState_AuthDb}      authDb      - Auth db.
 * @param {Worker_Database_TokenFenceState_CallerId}    callerId    - Caller id.
 * @param {Worker_Database_TokenFenceState_PepperCheck} pepperCheck - Pepper check.
 *
 * @returns {Worker_Database_TokenFenceState_Returns}
 *
 * @since UNRELEASED
 */
function tokenFenceState(authDb: Worker_Database_TokenFenceState_AuthDb, callerId: Worker_Database_TokenFenceState_CallerId, pepperCheck: Worker_Database_TokenFenceState_PepperCheck): Worker_Database_TokenFenceState_Returns {
  return authDb.prepare([
    `SELECT ${liveLockCondition} AS locked,`,
    'EXISTS (SELECT 1 FROM tokens WHERE id = ?1 AND role = \'admin\' AND revoked_at IS NULL) AS caller_admin,',
    'EXISTS (SELECT 1 FROM meta WHERE key = \'pepper_check\' AND value = ?2) AS pepper_matches',
  ].join(' ')).bind(callerId, pepperCheck);
}

/**
 * Worker - Database - Token Fence Outcome.
 *
 * Turns the fence state read with a token write into an outcome: a live lock or another
 * pepper is retryable, and a caller who is no longer an Admin is refused.
 *
 * @param {Worker_Database_TokenFenceOutcome_Results} results - Results.
 * @param {Worker_Database_TokenFenceOutcome_Index}   index   - Index.
 *
 * @returns {Worker_Database_TokenFenceOutcome_Returns}
 *
 * @since UNRELEASED
 */
function tokenFenceOutcome(results: Worker_Database_TokenFenceOutcome_Results, index: Worker_Database_TokenFenceOutcome_Index): Worker_Database_TokenFenceOutcome_Returns {
  const stateRows: Worker_Database_TokenFenceOutcome_StateRows = resultRows(results, index) as Worker_Database_TokenFenceOutcome_StateRows;
  const state: Worker_Database_TokenFenceOutcome_State = stateRows[0];

  if (state === undefined) {
    return undefined;
  }

  if (Number(state['locked']) === 1 || Number(state['pepper_matches']) !== 1) {
    return {
      status: 'locked',
      reason: null,
    };
  }

  if (Number(state['caller_admin']) !== 1) {
    return {
      status: 'forbidden',
      reason: null,
    };
  }

  return undefined;
}

/**
 * Worker - Database - Prune Click Counts.
 *
 * Runs from the daily cron. Deletes click counts older than 400 days, only when the
 * content markers match this Worker, and reports whether they matched.
 *
 * @param {Worker_Database_PruneClickCounts_ContentDb}  contentDb  - Content db.
 * @param {Worker_Database_PruneClickCounts_WorkerName} workerName - Worker name.
 * @param {Worker_Database_PruneClickCounts_Now}        now        - Now.
 *
 * @returns {Worker_Database_PruneClickCounts_Returns}
 *
 * @since UNRELEASED
 */
async function pruneClickCounts(contentDb: Worker_Database_PruneClickCounts_ContentDb, workerName: Worker_Database_PruneClickCounts_WorkerName, now: Worker_Database_PruneClickCounts_Now): Worker_Database_PruneClickCounts_Returns {
  const results: Worker_Database_PruneClickCounts_Results = await contentDb.batch([
    contentDb.prepare(`DELETE FROM click_counts WHERE day < ?1 AND ${ownershipCondition('content', '?2')}`).bind(toUtcDay(now - (clickRetentionDays * dayMilliseconds)), workerName),
    contentDb.prepare('SELECT key, value FROM meta WHERE key IN (\'bsl_role\', \'bsl_worker\')'),
  ]);

  return isOwnedDatabase(resultRows(results, 1) as Worker_Database_PruneClickCounts_MetaRows, 'content', workerName);
}

/**
 * Worker - Database - Prune Replacement Records.
 *
 * Runs from the daily cron. Deletes replacement records revoked over 90 days ago, only
 * when the auth markers match this Worker, and reports whether they matched.
 *
 * @param {Worker_Database_PruneReplacementRecords_AuthDb}     authDb     - Auth db.
 * @param {Worker_Database_PruneReplacementRecords_WorkerName} workerName - Worker name.
 * @param {Worker_Database_PruneReplacementRecords_Now}        now        - Now.
 *
 * @returns {Worker_Database_PruneReplacementRecords_Returns}
 *
 * @since UNRELEASED
 */
async function pruneReplacementRecords(authDb: Worker_Database_PruneReplacementRecords_AuthDb, workerName: Worker_Database_PruneReplacementRecords_WorkerName, now: Worker_Database_PruneReplacementRecords_Now): Worker_Database_PruneReplacementRecords_Returns {
  const results: Worker_Database_PruneReplacementRecords_Results = await authDb.batch([
    authDb.prepare(`DELETE FROM tokens WHERE replaced_by IS NOT NULL AND revoked_at IS NOT NULL AND revoked_at < ?1 AND ${ownershipCondition('auth', '?2')}`).bind(now - (replacementRetentionDays * dayMilliseconds), workerName),
    authDb.prepare('SELECT key, value FROM meta WHERE key IN (\'bsl_role\', \'bsl_worker\')'),
  ]);

  return isOwnedDatabase(resultRows(results, 1) as Worker_Database_PruneReplacementRecords_MetaRows, 'auth', workerName);
}

/**
 * Worker - Database - Read Auth State.
 *
 * Reads everything a sign-in needs from the auth database in one batch: the active
 * token count, the rows for this name, and the meta markers and restore barrier.
 *
 * @param {Worker_Database_ReadAuthState_AuthDb} authDb - Auth db.
 * @param {Worker_Database_ReadAuthState_Name}   name   - Name.
 * @param {Worker_Database_ReadAuthState_Now}    now    - Now.
 *
 * @returns {Worker_Database_ReadAuthState_Returns}
 *
 * @since UNRELEASED
 */
async function readAuthState(authDb: Worker_Database_ReadAuthState_AuthDb, name: Worker_Database_ReadAuthState_Name, now: Worker_Database_ReadAuthState_Now): Worker_Database_ReadAuthState_Returns {
  const results: Worker_Database_ReadAuthState_Results = await authDb.batch([
    authDb.prepare('SELECT COUNT(*) AS count FROM tokens WHERE revoked_at IS NULL'),
    authDb.prepare([
      'SELECT id, name, role, key_hash, last_used_on, revoked_at, replaced_by FROM tokens',
      'WHERE name = ?1 AND (revoked_at IS NULL OR (replaced_by IS NOT NULL AND revoked_at >= ?2))',
    ].join(' ')).bind(name, now - (replacementRetentionDays * dayMilliseconds)),
    authDb.prepare('SELECT key, value FROM meta WHERE key IN (\'bsl_role\', \'bsl_worker\', \'schema_version\', \'restore_pending\')'),
  ]);

  const countRows: Worker_Database_ReadAuthState_CountRows = resultRows(results, 0) as Worker_Database_ReadAuthState_CountRows;
  const countRow: Worker_Database_ReadAuthState_CountRow = countRows[0];

  return {
    activeTokens: (countRow === undefined) ? 0 : Number(countRow['count']),
    tokens: resultRows(results, 1) as Worker_Database_ReadAuthState_TokenRows,
    meta: resultRows(results, 2) as Worker_Database_ReadAuthState_MetaRows,
  };
}

/**
 * Worker - Database - Read Link List.
 *
 * Reads the links, user settings, and meta markers the v1 links API answers with,
 * in one content-database batch, ordered by shortcode.
 *
 * @param {Worker_Database_ReadLinkList_ContentDb} contentDb - Content db.
 *
 * @returns {Worker_Database_ReadLinkList_Returns}
 *
 * @since UNRELEASED
 */
async function readLinkList(contentDb: Worker_Database_ReadLinkList_ContentDb): Worker_Database_ReadLinkList_Returns {
  const results: Worker_Database_ReadLinkList_Results = await contentDb.batch([
    contentDb.prepare('SELECT shortcode, http_response, redirect_url FROM links ORDER BY shortcode'),
    contentDb.prepare('SELECT key, value FROM settings'),
    contentDb.prepare('SELECT key, value FROM meta WHERE key IN (\'bsl_role\', \'bsl_worker\', \'schema_version\')'),
  ]);

  return {
    links: resultRows(results, 0) as Worker_Database_ReadLinkList_LinkRows,
    settings: resultRows(results, 1) as Worker_Database_ReadLinkList_SettingRows,
    meta: resultRows(results, 2) as Worker_Database_ReadLinkList_MetaRows,
  };
}

/**
 * Worker - Database - Read Redirect Snapshot.
 *
 * Reads the settings, trackers, and meta markers a redirect needs besides the link,
 * in one batch. Callers keep the answer in memory for up to a minute.
 *
 * @param {Worker_Database_ReadRedirectSnapshot_ContentDb} contentDb - Content db.
 *
 * @returns {Worker_Database_ReadRedirectSnapshot_Returns}
 *
 * @since UNRELEASED
 */
async function readRedirectSnapshot(contentDb: Worker_Database_ReadRedirectSnapshot_ContentDb): Worker_Database_ReadRedirectSnapshot_Returns {
  const results: Worker_Database_ReadRedirectSnapshot_Results = await contentDb.batch([
    contentDb.prepare('SELECT key, value FROM settings'),
    contentDb.prepare('SELECT name, type, config FROM trackers ORDER BY position, name'),
    contentDb.prepare('SELECT key, value FROM meta WHERE key IN (\'bsl_role\', \'bsl_worker\', \'schema_version\')'),
  ]);

  return {
    settings: resultRows(results, 0) as Worker_Database_ReadRedirectSnapshot_SettingRows,
    trackers: resultRows(results, 1) as Worker_Database_ReadRedirectSnapshot_TrackerRows,
    meta: resultRows(results, 2) as Worker_Database_ReadRedirectSnapshot_MetaRows,
  };
}

/**
 * Worker - Database - Run Fenced Content Write.
 *
 * Runs fenced content statements unless a restore is pending. When nothing changed,
 * the paused flag read in the same batch tells a paused write from a missing row.
 *
 * @param {Worker_Database_RunFencedContentWrite_ContentDb}      contentDb      - Content db.
 * @param {Worker_Database_RunFencedContentWrite_Statements}     statements     - Statements.
 * @param {Worker_Database_RunFencedContentWrite_RestorePending} restorePending - Restore pending.
 *
 * @returns {Worker_Database_RunFencedContentWrite_Returns}
 *
 * @since UNRELEASED
 */
async function runFencedContentWrite(contentDb: Worker_Database_RunFencedContentWrite_ContentDb, statements: Worker_Database_RunFencedContentWrite_Statements, restorePending: Worker_Database_RunFencedContentWrite_RestorePending): Worker_Database_RunFencedContentWrite_Returns {
  // The auth-database barrier is checked first: Time Travel can rewind the content flag away.
  if (restorePending === true) {
    return {
      status: 'paused',
      reason: 'restore',
    };
  }

  // The flag is read in the same batch, so a pause that lands after it cannot change the answer.
  const results: Worker_Database_RunFencedContentWrite_Results = await contentDb.batch([
    ...statements,
    contentDb.prepare('SELECT value FROM meta WHERE key = \'content_writes_paused\''),
  ]);
  const changes: Worker_Database_RunFencedContentWrite_Changes = results.slice(0, statements['length']).reduce((total, result) => total + result['meta']['changes'], 0);

  if (changes > 0) {
    return {
      status: 'applied',
      reason: null,
    };
  }

  const pausedRows: Worker_Database_RunFencedContentWrite_PausedRows = resultRows(results, statements['length']) as Worker_Database_RunFencedContentWrite_PausedRows;
  const pausedRow: Worker_Database_RunFencedContentWrite_PausedRow = pausedRows[0];

  if (pausedRow !== undefined) {
    return {
      status: 'paused',
      reason: pausedRow['value'],
    };
  }

  return {
    status: 'unchanged',
    reason: null,
  };
}

/**
 * Worker - Database - Classify Missed Write.
 *
 * Explains why a guarded link or tracker write changed nothing once the paused flag
 * is ruled out: the row is gone, its ETag moved on, or the unique value is taken.
 *
 * @param {Worker_Database_ClassifyMissedWrite_Db}           db           - Db.
 * @param {Worker_Database_ClassifyMissedWrite_Table}        table        - Table.
 * @param {Worker_Database_ClassifyMissedWrite_Id}           id           - Id.
 * @param {Worker_Database_ClassifyMissedWrite_UniqueValue}  uniqueValue  - Unique value.
 *
 * @returns {Worker_Database_ClassifyMissedWrite_Returns}
 *
 * @since UNRELEASED
 */
async function classifyMissedWrite(db: Worker_Database_ClassifyMissedWrite_Db, table: Worker_Database_ClassifyMissedWrite_Table, id: Worker_Database_ClassifyMissedWrite_Id, uniqueValue: Worker_Database_ClassifyMissedWrite_UniqueValue): Worker_Database_ClassifyMissedWrite_Returns {
  const uniqueColumn: Worker_Database_ClassifyMissedWrite_UniqueColumn = (table === 'links') ? 'shortcode' : 'name';
  const results: Worker_Database_ClassifyMissedWrite_Results = await db.batch([
    db.prepare(`SELECT id FROM ${table} WHERE id = ?1`).bind(id),
    db.prepare(`SELECT id FROM ${table} WHERE ${uniqueColumn} = ?1 AND id <> ?2`).bind(uniqueValue, id),
  ]);

  if (resultRows(results, 1)['length'] > 0) {
    return {
      status: 'conflict',
      reason: null,
    };
  }

  if (resultRows(results, 0)['length'] === 0) {
    return {
      status: 'not_found',
      reason: null,
    };
  }

  return {
    status: 'precondition_failed',
    reason: null,
  };
}

/**
 * Worker - Database - Fenced Outcome.
 *
 * Turns a fenced write result into a write outcome. A write that changed nothing
 * while not paused is handed to the caller's classifier.
 *
 * @param {Worker_Database_FencedOutcome_Result}   result   - Result.
 * @param {Worker_Database_FencedOutcome_Classify} classify - Classify.
 *
 * @returns {Worker_Database_FencedOutcome_Returns}
 *
 * @since UNRELEASED
 */
async function fencedOutcome(result: Worker_Database_FencedOutcome_Result, classify: Worker_Database_FencedOutcome_Classify): Worker_Database_FencedOutcome_Returns {
  if (result['status'] === 'applied') {
    return {
      status: 'applied',
      reason: null,
    };
  }

  if (result['status'] === 'paused') {
    return {
      status: 'paused',
      reason: result['reason'],
    };
  }

  return classify();
}

/**
 * Worker - Database - Create Link.
 *
 * Inserts a link through the content-write fence. A taken shortcode changes nothing
 * and comes back as a conflict.
 *
 * @param {Worker_Database_CreateLink_ContentDb}      contentDb      - Content db.
 * @param {Worker_Database_CreateLink_Values}         values         - Values.
 * @param {Worker_Database_CreateLink_RestorePending} restorePending - Restore pending.
 *
 * @returns {Worker_Database_CreateLink_Returns}
 *
 * @since UNRELEASED
 */
async function createLink(contentDb: Worker_Database_CreateLink_ContentDb, values: Worker_Database_CreateLink_Values, restorePending: Worker_Database_CreateLink_RestorePending): Worker_Database_CreateLink_Returns {
  const statement: Worker_Database_CreateLink_Statement = contentDb.prepare([
    'INSERT INTO links (id, shortcode, redirect_url, http_response, created_at, updated_at, etag)',
    `SELECT ?1, ?2, ?3, ?4, ?5, ?5, ?6 WHERE ${contentWriteFence}`,
    'ON CONFLICT DO NOTHING',
  ].join(' ')).bind(values['id'], values['shortcode'], values['redirectUrl'], values['httpResponse'], values['now'], values['etag']);
  const result: Worker_Database_CreateLink_Result = await runFencedContentWrite(contentDb, [statement], restorePending);

  return fencedOutcome(result, async () => ({
    status: 'conflict',
    reason: null,
  }));
}

/**
 * Worker - Database - Update Link.
 *
 * Replaces a link's fields only while its ETag and the restore generation still match,
 * through the fence, and gives it a new ETag. A taken shortcode changes nothing.
 *
 * @param {Worker_Database_UpdateLink_ContentDb}      contentDb      - Content db.
 * @param {Worker_Database_UpdateLink_Values}         values         - Values.
 * @param {Worker_Database_UpdateLink_RestorePending} restorePending - Restore pending.
 *
 * @returns {Worker_Database_UpdateLink_Returns}
 *
 * @since UNRELEASED
 */
async function updateLink(contentDb: Worker_Database_UpdateLink_ContentDb, values: Worker_Database_UpdateLink_Values, restorePending: Worker_Database_UpdateLink_RestorePending): Worker_Database_UpdateLink_Returns {
  const statement: Worker_Database_UpdateLink_Statement = contentDb.prepare([
    'UPDATE OR IGNORE links SET shortcode = ?3, redirect_url = ?4, http_response = ?5, updated_at = ?6, etag = ?7',
    `WHERE id = ?1 AND etag = ?2 AND ${restoreGenerationCondition(8)} AND ${contentWriteFence}`,
  ].join(' ')).bind(values['id'], values['expectedEtag'], values['shortcode'], values['redirectUrl'], values['httpResponse'], values['now'], values['etag'], values['generation']);
  const result: Worker_Database_UpdateLink_Result = await runFencedContentWrite(contentDb, [statement], restorePending);

  return fencedOutcome(result, async () => classifyMissedWrite(contentDb, 'links', values['id'], values['shortcode']));
}

/**
 * Worker - Database - Delete Link.
 *
 * Deletes a link and its click counts in one fenced batch, only while its ETag and the
 * restore generation match, so a form opened before a restore can't delete it.
 *
 * @param {Worker_Database_DeleteLink_ContentDb}      contentDb      - Content db.
 * @param {Worker_Database_DeleteLink_Id}             id             - Id.
 * @param {Worker_Database_DeleteLink_ExpectedEtag}   expectedEtag   - Expected etag.
 * @param {Worker_Database_DeleteLink_Generation}     generation     - Generation.
 * @param {Worker_Database_DeleteLink_RestorePending} restorePending - Restore pending.
 *
 * @returns {Worker_Database_DeleteLink_Returns}
 *
 * @since UNRELEASED
 */
async function deleteLink(contentDb: Worker_Database_DeleteLink_ContentDb, id: Worker_Database_DeleteLink_Id, expectedEtag: Worker_Database_DeleteLink_ExpectedEtag, generation: Worker_Database_DeleteLink_Generation, restorePending: Worker_Database_DeleteLink_RestorePending): Worker_Database_DeleteLink_Returns {
  const condition: Worker_Database_DeleteLink_Condition = `etag = ?2 AND ${restoreGenerationCondition(3)}`;
  const result: Worker_Database_DeleteLink_Result = await runFencedContentWrite(contentDb, [
    contentDb.prepare(`DELETE FROM click_counts WHERE link_id = ?1 AND EXISTS (SELECT 1 FROM links WHERE id = ?1 AND ${condition}) AND ${contentWriteFence}`).bind(id, expectedEtag, generation),
    contentDb.prepare(`DELETE FROM links WHERE id = ?1 AND ${condition} AND ${contentWriteFence}`).bind(id, expectedEtag, generation),
  ], restorePending);

  return fencedOutcome(result, async () => classifyMissedWrite(contentDb, 'links', id, ''));
}

/**
 * Worker - Database - Read V2 Link List.
 *
 * Reads every link with its ID and ETag, each link's clicks since a UTC day, and the
 * content markers, in one batch.
 *
 * @param {Worker_Database_ReadV2LinkList_ContentDb} contentDb - Content db.
 * @param {Worker_Database_ReadV2LinkList_SinceDay}  sinceDay  - Since day.
 *
 * @returns {Worker_Database_ReadV2LinkList_Returns}
 *
 * @since UNRELEASED
 */
async function readV2LinkList(contentDb: Worker_Database_ReadV2LinkList_ContentDb, sinceDay: Worker_Database_ReadV2LinkList_SinceDay): Worker_Database_ReadV2LinkList_Returns {
  const results: Worker_Database_ReadV2LinkList_Results = await contentDb.batch([
    contentDb.prepare('SELECT id, shortcode, redirect_url, http_response, etag FROM links ORDER BY shortcode'),
    contentDb.prepare('SELECT link_id, SUM(clicks) AS clicks FROM click_counts WHERE day >= ?1 GROUP BY link_id').bind(sinceDay),
    contentDb.prepare(contentMetaQuery),
  ]);

  return {
    links: resultRows(results, 0) as Worker_Database_ReadV2LinkList_LinkRows,
    clicks: resultRows(results, 1) as Worker_Database_ReadV2LinkList_ClickRows,
    meta: resultRows(results, 2) as Worker_Database_ReadV2LinkList_MetaRows,
  };
}

/**
 * Worker - Database - Read V2 Link.
 *
 * Reads one link by ID and the
 * content markers in one batch.
 *
 * @param {Worker_Database_ReadV2Link_ContentDb} contentDb - Content db.
 * @param {Worker_Database_ReadV2Link_Id}        id        - Id.
 *
 * @returns {Worker_Database_ReadV2Link_Returns}
 *
 * @since UNRELEASED
 */
async function readV2Link(contentDb: Worker_Database_ReadV2Link_ContentDb, id: Worker_Database_ReadV2Link_Id): Worker_Database_ReadV2Link_Returns {
  const results: Worker_Database_ReadV2Link_Results = await contentDb.batch([
    contentDb.prepare('SELECT id, shortcode, redirect_url, http_response, etag FROM links WHERE id = ?1').bind(id),
    contentDb.prepare(contentMetaQuery),
  ]);
  const linkRows: Worker_Database_ReadV2Link_LinkRows = resultRows(results, 0) as Worker_Database_ReadV2Link_LinkRows;

  return {
    link: linkRows[0],
    meta: resultRows(results, 1) as Worker_Database_ReadV2Link_MetaRows,
  };
}

/**
 * Worker - Database - Read Link Clicks.
 *
 * Reads one link's daily click counts since a UTC day, whether the link exists, and
 * the content markers, in one batch. Days without clicks have no row.
 *
 * @param {Worker_Database_ReadLinkClicks_ContentDb} contentDb - Content db.
 * @param {Worker_Database_ReadLinkClicks_Id}        id        - Id.
 * @param {Worker_Database_ReadLinkClicks_SinceDay}  sinceDay  - Since day.
 *
 * @returns {Worker_Database_ReadLinkClicks_Returns}
 *
 * @since UNRELEASED
 */
async function readLinkClicks(contentDb: Worker_Database_ReadLinkClicks_ContentDb, id: Worker_Database_ReadLinkClicks_Id, sinceDay: Worker_Database_ReadLinkClicks_SinceDay): Worker_Database_ReadLinkClicks_Returns {
  const results: Worker_Database_ReadLinkClicks_Results = await contentDb.batch([
    contentDb.prepare('SELECT id FROM links WHERE id = ?1').bind(id),
    contentDb.prepare('SELECT day, clicks FROM click_counts WHERE link_id = ?1 AND day >= ?2 ORDER BY day').bind(id, sinceDay),
    contentDb.prepare(contentMetaQuery),
  ]);

  return {
    exists: resultRows(results, 0)['length'] > 0,
    days: resultRows(results, 1) as Worker_Database_ReadLinkClicks_DayRows,
    meta: resultRows(results, 2) as Worker_Database_ReadLinkClicks_MetaRows,
  };
}

/**
 * Worker - Database - Read Content Meta.
 *
 * Reads only the content markers and schema version, so a write that has nothing
 * else to read first still checks that the database belongs to this Worker.
 *
 * @param {Worker_Database_ReadContentMeta_ContentDb} contentDb - Content db.
 *
 * @returns {Worker_Database_ReadContentMeta_Returns}
 *
 * @since UNRELEASED
 */
async function readContentMeta(contentDb: Worker_Database_ReadContentMeta_ContentDb): Worker_Database_ReadContentMeta_Returns {
  const result: Worker_Database_ReadContentMeta_Result = await contentDb.prepare(contentMetaQuery).all<Worker_Database_ReadContentMeta_Row>();

  return result['results'];
}

/**
 * Worker - Database - Read Settings State.
 *
 * Reads the two user settings and the content markers in one batch. Nothing from
 * meta besides the markers is read, so the API can never return it.
 *
 * @param {Worker_Database_ReadSettingsState_ContentDb} contentDb - Content db.
 *
 * @returns {Worker_Database_ReadSettingsState_Returns}
 *
 * @since UNRELEASED
 */
async function readSettingsState(contentDb: Worker_Database_ReadSettingsState_ContentDb): Worker_Database_ReadSettingsState_Returns {
  const results: Worker_Database_ReadSettingsState_Results = await contentDb.batch([
    contentDb.prepare('SELECT key, value FROM settings'),
    contentDb.prepare(contentMetaQuery),
  ]);

  return {
    settings: resultRows(results, 0) as Worker_Database_ReadSettingsState_SettingRows,
    meta: resultRows(results, 1) as Worker_Database_ReadSettingsState_MetaRows,
  };
}

/**
 * Worker - Database - Write Settings.
 *
 * Writes the given user settings in one fenced batch. A null fallback URL removes it.
 * Removing a value that was not set is still a successful write.
 *
 * @param {Worker_Database_WriteSettings_ContentDb}      contentDb      - Content db.
 * @param {Worker_Database_WriteSettings_Values}         values         - Values.
 * @param {Worker_Database_WriteSettings_RestorePending} restorePending - Restore pending.
 *
 * @returns {Worker_Database_WriteSettings_Returns}
 *
 * @since UNRELEASED
 */
async function writeSettings(contentDb: Worker_Database_WriteSettings_ContentDb, values: Worker_Database_WriteSettings_Values, restorePending: Worker_Database_WriteSettings_RestorePending): Worker_Database_WriteSettings_Returns {
  const statements: Worker_Database_WriteSettings_Statements = [];

  if (values['fallbackUrl'] === null) {
    statements.push(contentDb.prepare(`DELETE FROM settings WHERE key = 'fallback_url' AND ${contentWriteFence}`));
  }

  if (typeof values['fallbackUrl'] === 'string') {
    statements.push(prepareSettingWrite(contentDb, 'fallback_url', values['fallbackUrl']));
  }

  if (values['rootPage'] !== undefined) {
    statements.push(prepareSettingWrite(contentDb, 'root_page', String(values['rootPage'])));
  }

  const result: Worker_Database_WriteSettings_Result = await runFencedContentWrite(contentDb, statements, restorePending);

  return fencedOutcome(result, async () => ({
    status: 'applied',
    reason: null,
  }));
}

/**
 * Worker - Database - Read V2 Tracker List.
 *
 * Reads every tracker row with its ID, ETag and position, and the content markers,
 * in one batch, in the order trackers fire.
 *
 * @param {Worker_Database_ReadV2TrackerList_ContentDb} contentDb - Content db.
 *
 * @returns {Worker_Database_ReadV2TrackerList_Returns}
 *
 * @since UNRELEASED
 */
async function readV2TrackerList(contentDb: Worker_Database_ReadV2TrackerList_ContentDb): Worker_Database_ReadV2TrackerList_Returns {
  const results: Worker_Database_ReadV2TrackerList_Results = await contentDb.batch([
    contentDb.prepare('SELECT id, name, type, config, position, etag FROM trackers ORDER BY position, name'),
    contentDb.prepare(contentMetaQuery),
  ]);

  return {
    trackers: resultRows(results, 0) as Worker_Database_ReadV2TrackerList_TrackerRows,
    meta: resultRows(results, 1) as Worker_Database_ReadV2TrackerList_MetaRows,
  };
}

/**
 * Worker - Database - Read V2 Tracker.
 *
 * Reads one tracker row by ID and
 * the content markers in one batch.
 *
 * @param {Worker_Database_ReadV2Tracker_ContentDb} contentDb - Content db.
 * @param {Worker_Database_ReadV2Tracker_Id}        id        - Id.
 *
 * @returns {Worker_Database_ReadV2Tracker_Returns}
 *
 * @since UNRELEASED
 */
async function readV2Tracker(contentDb: Worker_Database_ReadV2Tracker_ContentDb, id: Worker_Database_ReadV2Tracker_Id): Worker_Database_ReadV2Tracker_Returns {
  const results: Worker_Database_ReadV2Tracker_Results = await contentDb.batch([
    contentDb.prepare('SELECT id, name, type, config, position, etag FROM trackers WHERE id = ?1').bind(id),
    contentDb.prepare(contentMetaQuery),
  ]);
  const trackerRows: Worker_Database_ReadV2Tracker_TrackerRows = resultRows(results, 0) as Worker_Database_ReadV2Tracker_TrackerRows;

  return {
    tracker: trackerRows[0],
    meta: resultRows(results, 1) as Worker_Database_ReadV2Tracker_MetaRows,
  };
}

/**
 * Worker - Database - Create Tracker.
 *
 * Inserts a tracker after the last one through the content-write fence. A taken name
 * changes nothing and comes back as a conflict.
 *
 * @param {Worker_Database_CreateTracker_ContentDb}      contentDb      - Content db.
 * @param {Worker_Database_CreateTracker_Values}         values         - Values.
 * @param {Worker_Database_CreateTracker_RestorePending} restorePending - Restore pending.
 *
 * @returns {Worker_Database_CreateTracker_Returns}
 *
 * @since UNRELEASED
 */
async function createTracker(contentDb: Worker_Database_CreateTracker_ContentDb, values: Worker_Database_CreateTracker_Values, restorePending: Worker_Database_CreateTracker_RestorePending): Worker_Database_CreateTracker_Returns {
  const statement: Worker_Database_CreateTracker_Statement = contentDb.prepare([
    'INSERT INTO trackers (id, name, type, config, position, created_at, updated_at, etag)',
    `SELECT ?1, ?2, ?3, ?4, COALESCE((SELECT MAX(position) + 1 FROM trackers), 0), ?5, ?5, ?6 WHERE ${contentWriteFence}`,
    'ON CONFLICT DO NOTHING',
  ].join(' ')).bind(values['id'], values['name'], values['type'], values['config'], values['now'], values['etag']);
  const result: Worker_Database_CreateTracker_Result = await runFencedContentWrite(contentDb, [statement], restorePending);

  return fencedOutcome(result, async () => ({
    status: 'conflict',
    reason: null,
  }));
}

/**
 * Worker - Database - Update Tracker.
 *
 * Replaces a tracker's name, type and fields only while its ETag and the restore
 * generation still match, through the fence, and gives it a new ETag.
 *
 * @param {Worker_Database_UpdateTracker_ContentDb}      contentDb      - Content db.
 * @param {Worker_Database_UpdateTracker_Values}         values         - Values.
 * @param {Worker_Database_UpdateTracker_RestorePending} restorePending - Restore pending.
 *
 * @returns {Worker_Database_UpdateTracker_Returns}
 *
 * @since UNRELEASED
 */
async function updateTracker(contentDb: Worker_Database_UpdateTracker_ContentDb, values: Worker_Database_UpdateTracker_Values, restorePending: Worker_Database_UpdateTracker_RestorePending): Worker_Database_UpdateTracker_Returns {
  const statement: Worker_Database_UpdateTracker_Statement = contentDb.prepare([
    'UPDATE OR IGNORE trackers SET name = ?3, type = ?4, config = ?5, updated_at = ?6, etag = ?7',
    `WHERE id = ?1 AND etag = ?2 AND ${restoreGenerationCondition(8)} AND ${contentWriteFence}`,
  ].join(' ')).bind(values['id'], values['expectedEtag'], values['name'], values['type'], values['config'], values['now'], values['etag'], values['generation']);
  const result: Worker_Database_UpdateTracker_Result = await runFencedContentWrite(contentDb, [statement], restorePending);

  return fencedOutcome(result, async () => classifyMissedWrite(contentDb, 'trackers', values['id'], values['name']));
}

/**
 * Worker - Database - Delete Tracker.
 *
 * Deletes a tracker through the fence, only while
 * its ETag and the restore generation match.
 *
 * @param {Worker_Database_DeleteTracker_ContentDb}      contentDb      - Content db.
 * @param {Worker_Database_DeleteTracker_Id}             id             - Id.
 * @param {Worker_Database_DeleteTracker_ExpectedEtag}   expectedEtag   - Expected etag.
 * @param {Worker_Database_DeleteTracker_Generation}     generation     - Generation.
 * @param {Worker_Database_DeleteTracker_RestorePending} restorePending - Restore pending.
 *
 * @returns {Worker_Database_DeleteTracker_Returns}
 *
 * @since UNRELEASED
 */
async function deleteTracker(contentDb: Worker_Database_DeleteTracker_ContentDb, id: Worker_Database_DeleteTracker_Id, expectedEtag: Worker_Database_DeleteTracker_ExpectedEtag, generation: Worker_Database_DeleteTracker_Generation, restorePending: Worker_Database_DeleteTracker_RestorePending): Worker_Database_DeleteTracker_Returns {
  const result: Worker_Database_DeleteTracker_Result = await runFencedContentWrite(contentDb, [contentDb.prepare(`DELETE FROM trackers WHERE id = ?1 AND etag = ?2 AND ${restoreGenerationCondition(3)} AND ${contentWriteFence}`).bind(id, expectedEtag, generation)], restorePending);

  return fencedOutcome(result, async () => classifyMissedWrite(contentDb, 'trackers', id, ''));
}

/**
 * Worker - Database - List Active Tokens.
 *
 * Reads the active access tokens without their key hashes, ordered by name. Revoked
 * tokens and replacement records are left out.
 *
 * @param {Worker_Database_ListActiveTokens_AuthDb} authDb - Auth db.
 *
 * @returns {Worker_Database_ListActiveTokens_Returns}
 *
 * @since UNRELEASED
 */
async function listActiveTokens(authDb: Worker_Database_ListActiveTokens_AuthDb): Worker_Database_ListActiveTokens_Returns {
  const result: Worker_Database_ListActiveTokens_Result = await authDb.prepare('SELECT id, name, role, created_at, last_used_on FROM tokens WHERE revoked_at IS NULL ORDER BY name').all<Worker_Database_ListActiveTokens_Row>();

  return result['results'];
}

/**
 * Worker - Database - Create Token.
 *
 * Inserts an access token with its hashed key and the last 4 characters of the key,
 * behind the token write fence. A name already used by an active token changes nothing
 * and comes back as a conflict.
 *
 * @param {Worker_Database_CreateToken_AuthDb} authDb - Auth db.
 * @param {Worker_Database_CreateToken_Values} values - Values.
 *
 * @returns {Worker_Database_CreateToken_Returns}
 *
 * @since UNRELEASED
 */
async function createToken(authDb: Worker_Database_CreateToken_AuthDb, values: Worker_Database_CreateToken_Values): Worker_Database_CreateToken_Returns {
  const results: Worker_Database_CreateToken_Results = await authDb.batch([
    authDb.prepare([
      'INSERT INTO tokens (id, name, role, key_hash, created_at, key_hint)',
      `SELECT ?1, ?2, ?3, ?4, ?5, ?8 WHERE ${tokenWriteFence(6, 7)}`,
      'ON CONFLICT DO NOTHING',
    ].join(' ')).bind(values['id'], values['name'], values['role'], values['keyHash'], values['now'], values['callerId'], values['pepperCheck'], values['keyHint']),
    tokenFenceState(authDb, values['callerId'], values['pepperCheck']),
  ]);
  const changes: Worker_Database_CreateToken_Changes = (results[0] === undefined) ? 0 : results[0]['meta']['changes'];

  if (changes > 0) {
    return {
      status: 'applied',
      reason: null,
    };
  }

  return tokenFenceOutcome(results, 1) ?? {
    status: 'conflict',
    reason: null,
  };
}

/**
 * Worker - Database - Revoke Token.
 *
 * Revokes an active token behind the token write fence, never the last active Admin,
 * then reads the row and the fence state in the same batch to explain no change.
 *
 * @param {Worker_Database_RevokeToken_AuthDb} authDb - Auth db.
 * @param {Worker_Database_RevokeToken_Values} values - Values.
 *
 * @returns {Worker_Database_RevokeToken_Returns}
 *
 * @since UNRELEASED
 */
async function revokeToken(authDb: Worker_Database_RevokeToken_AuthDb, values: Worker_Database_RevokeToken_Values): Worker_Database_RevokeToken_Returns {
  const results: Worker_Database_RevokeToken_Results = await authDb.batch([
    authDb.prepare([
      'UPDATE tokens SET revoked_at = ?2 WHERE id = ?1 AND revoked_at IS NULL',
      'AND (role <> \'admin\' OR (SELECT COUNT(*) FROM tokens WHERE role = \'admin\' AND revoked_at IS NULL) > 1)',
      `AND ${tokenWriteFence(3, 4)}`,
    ].join(' ')).bind(values['id'], values['now'], values['callerId'], values['pepperCheck']),
    authDb.prepare('SELECT revoked_at FROM tokens WHERE id = ?1').bind(values['id']),
    tokenFenceState(authDb, values['callerId'], values['pepperCheck']),
  ]);
  const changes: Worker_Database_RevokeToken_Changes = (results[0] === undefined) ? 0 : results[0]['meta']['changes'];
  const rows: Worker_Database_RevokeToken_Rows = resultRows(results, 1) as Worker_Database_RevokeToken_Rows;
  const row: Worker_Database_RevokeToken_Row = rows[0];

  if (changes > 0) {
    return {
      status: 'applied',
      reason: null,
    };
  }

  const fenceOutcome: Worker_Database_RevokeToken_FenceOutcome = tokenFenceOutcome(results, 2);

  if (fenceOutcome !== undefined) {
    return fenceOutcome;
  }

  // Still active after the guarded update: it is the last Admin.
  if (row !== undefined && row['revoked_at'] === null) {
    return {
      status: 'last_admin',
      reason: null,
    };
  }

  return {
    status: 'not_found',
    reason: null,
  };
}

export {
  contentWriteFence,
  createLink,
  createToken,
  createTracker,
  deleteLink,
  deleteTracker,
  describeDatabaseProblem,
  findLinkByShortcode,
  flushClickCounts,
  hasRequiredSchema,
  isOwnedDatabase,
  listActiveTokens,
  markTokenUsed,
  parseSettingRows,
  parseTrackerRows,
  prepareSettingWrite,
  pruneClickCounts,
  pruneReplacementRecords,
  readAuthState,
  readContentMeta,
  readLinkClicks,
  readLinkList,
  readRedirectSnapshot,
  readSettingsState,
  readV2Link,
  readV2LinkList,
  readV2Tracker,
  readV2TrackerList,
  restoreGeneration,
  revokeToken,
  runFencedContentWrite,
  toUtcDay,
  updateLink,
  updateTracker,
  writeSettings,
};
