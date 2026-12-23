import { createHash, createHmac, randomBytes } from 'node:crypto';

import { Runner as CloudflareClient } from '../../lib/cloudflare.js';
import { authUpdateErrorPattern, d1DailyLimitErrorPattern, keyHintPattern } from '../../lib/regex.js';
import { trackerSchema } from '../../lib/schema.js';
import { getCommandHint } from './config-io.js';

import type {
  Cli_Commands_DatabaseRemote_BuildAuthImport_Now,
  Cli_Commands_DatabaseRemote_BuildAuthImport_OperationId,
  Cli_Commands_DatabaseRemote_BuildAuthImport_Returns,
  Cli_Commands_DatabaseRemote_BuildAuthImport_Statements,
  Cli_Commands_DatabaseRemote_BuildAuthImport_Values,
  Cli_Commands_DatabaseRemote_BuildContentImport_Fields,
  Cli_Commands_DatabaseRemote_BuildContentImport_Links,
  Cli_Commands_DatabaseRemote_BuildContentImport_Now,
  Cli_Commands_DatabaseRemote_BuildContentImport_Returns,
  Cli_Commands_DatabaseRemote_BuildContentImport_Statements,
  Cli_Commands_DatabaseRemote_BuildContentImport_Values,
  Cli_Commands_DatabaseRemote_CreatePepper_Returns,
  Cli_Commands_DatabaseRemote_CreateRandomId_Alphabet,
  Cli_Commands_DatabaseRemote_CreateRandomId_Returns,
  Cli_Commands_DatabaseRemote_DatabaseUpdateMessage,
  Cli_Commands_DatabaseRemote_FenceLostWrite_AuthId,
  Cli_Commands_DatabaseRemote_FenceLostWrite_NextOperationId,
  Cli_Commands_DatabaseRemote_FenceLostWrite_OperationId,
  Cli_Commands_DatabaseRemote_FenceLostWrite_Reads,
  Cli_Commands_DatabaseRemote_FenceLostWrite_Remote,
  Cli_Commands_DatabaseRemote_FenceLostWrite_Results,
  Cli_Commands_DatabaseRemote_FenceLostWrite_Returns,
  Cli_Commands_DatabaseRemote_FormatLocalTime_Date,
  Cli_Commands_DatabaseRemote_FormatLocalTime_Returns,
  Cli_Commands_DatabaseRemote_GetChanges_Index,
  Cli_Commands_DatabaseRemote_GetChanges_Result,
  Cli_Commands_DatabaseRemote_GetChanges_Results,
  Cli_Commands_DatabaseRemote_GetChanges_Returns,
  Cli_Commands_DatabaseRemote_GetRows_Index,
  Cli_Commands_DatabaseRemote_GetRows_Result,
  Cli_Commands_DatabaseRemote_GetRows_Results,
  Cli_Commands_DatabaseRemote_GetRows_Returns,
  Cli_Commands_DatabaseRemote_HashWithPepper_Pepper,
  Cli_Commands_DatabaseRemote_HashWithPepper_Returns,
  Cli_Commands_DatabaseRemote_HashWithPepper_Value,
  Cli_Commands_DatabaseRemote_IsDatabaseUpdateError_Error,
  Cli_Commands_DatabaseRemote_IsDatabaseUpdateError_Returns,
  Cli_Commands_DatabaseRemote_IsOwnedDatabase_Meta,
  Cli_Commands_DatabaseRemote_IsOwnedDatabase_Returns,
  Cli_Commands_DatabaseRemote_IsOwnedDatabase_Role,
  Cli_Commands_DatabaseRemote_IsOwnedDatabase_WorkerName,
  Cli_Commands_DatabaseRemote_KeyHintSchemaVersion,
  Cli_Commands_DatabaseRemote_LockFence_Parameter,
  Cli_Commands_DatabaseRemote_LockFence_Returns,
  Cli_Commands_DatabaseRemote_LockSeconds,
  Cli_Commands_DatabaseRemote_PepperCheckLabel,
  Cli_Commands_DatabaseRemote_ReadActiveTokens_AuthId,
  Cli_Commands_DatabaseRemote_ReadActiveTokens_Remote,
  Cli_Commands_DatabaseRemote_ReadActiveTokens_Results,
  Cli_Commands_DatabaseRemote_ReadActiveTokens_Returns,
  Cli_Commands_DatabaseRemote_ReadContentSnapshot_ContentId,
  Cli_Commands_DatabaseRemote_ReadContentSnapshot_FallbackUrlRow,
  Cli_Commands_DatabaseRemote_ReadContentSnapshot_Fields,
  Cli_Commands_DatabaseRemote_ReadContentSnapshot_HttpResponse,
  Cli_Commands_DatabaseRemote_ReadContentSnapshot_Remote,
  Cli_Commands_DatabaseRemote_ReadContentSnapshot_Result,
  Cli_Commands_DatabaseRemote_ReadContentSnapshot_Results,
  Cli_Commands_DatabaseRemote_ReadContentSnapshot_Returns,
  Cli_Commands_DatabaseRemote_ReadContentSnapshot_RootPageRow,
  Cli_Commands_DatabaseRemote_ReadContentSnapshot_SettingRows,
  Cli_Commands_DatabaseRemote_ReadContentSnapshot_Trackers,
  Cli_Commands_DatabaseRemote_ReadDatabaseClock_DatabaseId,
  Cli_Commands_DatabaseRemote_ReadDatabaseClock_Remote,
  Cli_Commands_DatabaseRemote_ReadDatabaseClock_Results,
  Cli_Commands_DatabaseRemote_ReadDatabaseClock_Returns,
  Cli_Commands_DatabaseRemote_ReadDatabaseClock_Row,
  Cli_Commands_DatabaseRemote_ReadDatabaseState_DatabaseId,
  Cli_Commands_DatabaseRemote_ReadDatabaseState_Meta,
  Cli_Commands_DatabaseRemote_ReadDatabaseState_MetaResults,
  Cli_Commands_DatabaseRemote_ReadDatabaseState_Remote,
  Cli_Commands_DatabaseRemote_ReadDatabaseState_Returns,
  Cli_Commands_DatabaseRemote_ReadDatabaseState_TableResults,
  Cli_Commands_DatabaseRemote_ReadDatabaseState_Tables,
  Cli_Commands_DatabaseRemote_ReadTokenList_AuthId,
  Cli_Commands_DatabaseRemote_ReadTokenList_KeyHintsSaved,
  Cli_Commands_DatabaseRemote_ReadTokenList_MetaResults,
  Cli_Commands_DatabaseRemote_ReadTokenList_Remote,
  Cli_Commands_DatabaseRemote_ReadTokenList_Returns,
  Cli_Commands_DatabaseRemote_ReadTokenList_SchemaVersion,
  Cli_Commands_DatabaseRemote_ReadTokenList_SchemaVersionRow,
  Cli_Commands_DatabaseRemote_ReadTokenList_TokenResults,
  Cli_Commands_DatabaseRemote_ReleaseLock_AuthId,
  Cli_Commands_DatabaseRemote_ReleaseLock_OperationId,
  Cli_Commands_DatabaseRemote_ReleaseLock_Remote,
  Cli_Commands_DatabaseRemote_ReleaseLock_Returns,
  Cli_Commands_DatabaseRemote_RenewLock_AuthId,
  Cli_Commands_DatabaseRemote_RenewLock_OperationId,
  Cli_Commands_DatabaseRemote_RenewLock_Remote,
  Cli_Commands_DatabaseRemote_RenewLock_Results,
  Cli_Commands_DatabaseRemote_RenewLock_Returns,
  Cli_Commands_DatabaseRemote_RunStatements_DatabaseId,
  Cli_Commands_DatabaseRemote_RunStatements_Message,
  Cli_Commands_DatabaseRemote_RunStatements_Now,
  Cli_Commands_DatabaseRemote_RunStatements_Remote,
  Cli_Commands_DatabaseRemote_RunStatements_ResetsAt,
  Cli_Commands_DatabaseRemote_RunStatements_Returns,
  Cli_Commands_DatabaseRemote_RunStatements_Statements,
  Cli_Commands_DatabaseRemote_Sha256Hex_Returns,
  Cli_Commands_DatabaseRemote_Sha256Hex_Value,
  Cli_Commands_DatabaseRemote_TakeLock_Acquired,
  Cli_Commands_DatabaseRemote_TakeLock_AuthId,
  Cli_Commands_DatabaseRemote_TakeLock_ExpiresAt,
  Cli_Commands_DatabaseRemote_TakeLock_LockRow,
  Cli_Commands_DatabaseRemote_TakeLock_OperationId,
  Cli_Commands_DatabaseRemote_TakeLock_Remote,
  Cli_Commands_DatabaseRemote_TakeLock_Results,
  Cli_Commands_DatabaseRemote_TakeLock_Returns,
  Cli_Commands_DatabaseRemote_TakenOverMessage,
  Cli_Commands_DatabaseRemote_WriteFencedMeta_AuthId,
  Cli_Commands_DatabaseRemote_WriteFencedMeta_HeldRow,
  Cli_Commands_DatabaseRemote_WriteFencedMeta_Key,
  Cli_Commands_DatabaseRemote_WriteFencedMeta_OperationId,
  Cli_Commands_DatabaseRemote_WriteFencedMeta_Remote,
  Cli_Commands_DatabaseRemote_WriteFencedMeta_Results,
  Cli_Commands_DatabaseRemote_WriteFencedMeta_Returns,
  Cli_Commands_DatabaseRemote_WriteFencedMeta_Statement,
  Cli_Commands_DatabaseRemote_WriteFencedMeta_Value,
  Cli_Commands_DatabaseRemote_WriteMarkers_DatabaseId,
  Cli_Commands_DatabaseRemote_WriteMarkers_Remote,
  Cli_Commands_DatabaseRemote_WriteMarkers_Returns,
  Cli_Commands_DatabaseRemote_WriteMarkers_Role,
  Cli_Commands_DatabaseRemote_WriteMarkers_WorkerName,
} from '../../types/cli/commands/database-remote.d.ts';

/**
 * CLI - Commands - Database Remote - Database Update Message.
 *
 * Starts the error for an auth database that a later migration hasn't reached yet, so
 * callers that catch a failed batch can still pass the "run deploy" advice on.
 *
 * @since UNRELEASED
 */
const databaseUpdateMessage: Cli_Commands_DatabaseRemote_DatabaseUpdateMessage = 'This Worker\'s database needs an update.';

/**
 * CLI - Commands - Database Remote - Key Hint Schema Version.
 *
 * The auth schema version from which tokens keep the last 4 characters of their key
 * (auth migration 3). An older database has nothing to list there.
 *
 * @since UNRELEASED
 */
const keyHintSchemaVersion: Cli_Commands_DatabaseRemote_KeyHintSchemaVersion = 3;

/**
 * CLI - Commands - Database Remote - Lock Seconds.
 *
 * How long the Worker lock lasts without renewal. A run that stops holding it lets
 * the next run take over after this long.
 *
 * @since UNRELEASED
 */
const lockSeconds: Cli_Commands_DatabaseRemote_LockSeconds = 900;

/**
 * CLI - Commands - Database Remote - Pepper Check Label.
 *
 * Hashed with the pepper into pepper_check, the same label the Worker hashes, so both
 * sides can tell whether they hold the same pepper without storing it.
 *
 * @since UNRELEASED
 */
const pepperCheckLabel: Cli_Commands_DatabaseRemote_PepperCheckLabel = 'bsl-pepper-check';

/**
 * CLI - Commands - Database Remote - Taken Over Message.
 *
 * Shown when this run lost the Worker lock to another run, so it stops before
 * writing anything else.
 *
 * @since UNRELEASED
 */
const takenOverMessage: Cli_Commands_DatabaseRemote_TakenOverMessage = 'Another change took over. Run the command again.';

/**
 * CLI - Commands - Database Remote - Build Auth Import.
 *
 * Statements that make the auth database's active tokens match an import: viewers from
 * config.json, replacement records, a new Admin, and the terminal's own Admin token. Every
 * statement is fenced by the Worker lock, so a run that lost it changes nothing.
 *
 * @param {Cli_Commands_DatabaseRemote_BuildAuthImport_Values} values - Values.
 *
 * @returns {Cli_Commands_DatabaseRemote_BuildAuthImport_Returns}
 *
 * @since UNRELEASED
 */
function buildAuthImport(values: Cli_Commands_DatabaseRemote_BuildAuthImport_Values): Cli_Commands_DatabaseRemote_BuildAuthImport_Returns {
  const operationId: Cli_Commands_DatabaseRemote_BuildAuthImport_OperationId = values['operationId'];
  const now: Cli_Commands_DatabaseRemote_BuildAuthImport_Now = values['now'];
  const statements: Cli_Commands_DatabaseRemote_BuildAuthImport_Statements = [{
    sql: `UPDATE tokens SET revoked_at = CAST(?2 AS INTEGER) WHERE revoked_at IS NULL AND name NOT IN (SELECT value FROM json_each(?3)) AND id <> ?4 AND ${lockFence(1)}`,
    params: [
      operationId,
      String(now),
      JSON.stringify(values['viewers'].map((viewer) => viewer['name'])),
      values['keepTokenId'] ?? '',
    ],
  }];

  for (const viewer of values['viewers']) {
    statements.push({
      sql: `INSERT INTO tokens (id, name, role, key_hash, created_at, key_hint) SELECT ?2, ?3, 'viewer', ?4, CAST(?5 AS INTEGER), NULLIF(?6, '') WHERE ${lockFence(1)} ON CONFLICT (name) WHERE revoked_at IS NULL DO UPDATE SET key_hash = excluded.key_hash, key_hint = excluded.key_hint, role = excluded.role`,
      params: [
        operationId,
        createRandomId(),
        viewer['name'],
        viewer['keyHash'],
        String(now),
        viewer['keyHint'],
      ],
    });
  }

  for (const replacement of values['replacements']) {
    statements.push({
      sql: `INSERT INTO tokens (id, name, role, key_hash, created_at, revoked_at, replaced_by) SELECT ?2, ?3, 'viewer', ?4, CAST(?5 AS INTEGER), CAST(?5 AS INTEGER), (SELECT id FROM tokens WHERE name = ?3 AND revoked_at IS NULL) WHERE ${lockFence(1)}`,
      params: [
        operationId,
        createRandomId(),
        replacement['name'],
        replacement['oldKeyHash'],
        String(now),
      ],
    });
  }

  if (values['admin'] !== undefined) {
    statements.push({
      sql: `INSERT INTO tokens (id, name, role, key_hash, created_at, key_hint) SELECT ?2, ?3, 'admin', ?4, CAST(?5 AS INTEGER), NULLIF(?6, '') WHERE ${lockFence(1)}`,
      params: [
        operationId,
        values['admin']['id'],
        values['admin']['name'],
        values['admin']['keyHash'],
        String(now),
        values['admin']['keyHint'],
      ],
    }, {
      sql: `INSERT INTO meta (key, value) SELECT 'enable_admin', ?2 WHERE ${lockFence(1)} ON CONFLICT (key) DO UPDATE SET value = excluded.value`,
      params: [
        operationId,
        values['admin']['id'],
      ],
    });
  }

  // The terminal's own Admin token, marked as one. The revoke above already took any earlier one.
  statements.push({
    sql: `INSERT INTO tokens (id, name, role, key_hash, created_at, kind, key_hint) SELECT ?2, ?3, 'admin', ?4, CAST(?5 AS INTEGER), 'cli', NULLIF(?6, '') WHERE ${lockFence(1)}`,
    params: [
      operationId,
      values['cli']['id'],
      values['cli']['name'],
      values['cli']['keyHash'],
      String(now),
      values['cli']['keyHint'],
    ],
  });

  return statements;
}

/**
 * CLI - Commands - Database Remote - Build Content Import.
 *
 * Statements that make the content database hold exactly the given links, trackers,
 * and settings. Rows are matched by shortcode and tracker name, so a link keeps its
 * ID and click counts; clicks of removed links go, and the paused-writes flag is cleared.
 *
 * @param {Cli_Commands_DatabaseRemote_BuildContentImport_Values} values - Values.
 *
 * @returns {Cli_Commands_DatabaseRemote_BuildContentImport_Returns}
 *
 * @since UNRELEASED
 */
function buildContentImport(values: Cli_Commands_DatabaseRemote_BuildContentImport_Values): Cli_Commands_DatabaseRemote_BuildContentImport_Returns {
  const now: Cli_Commands_DatabaseRemote_BuildContentImport_Now = values['now'];
  const links: Cli_Commands_DatabaseRemote_BuildContentImport_Links = values['links'];
  const statements: Cli_Commands_DatabaseRemote_BuildContentImport_Statements = [
    {
      sql: 'DELETE FROM links WHERE shortcode NOT IN (SELECT value FROM json_each(?1))',
      params: [JSON.stringify(links['items'].map((item) => item['shortcode']))],
    },
    {
      sql: 'DELETE FROM click_counts WHERE link_id NOT IN (SELECT id FROM links)',
      params: [],
    },
  ];

  for (const item of links['items']) {
    statements.push({
      sql: 'INSERT INTO links (id, shortcode, redirect_url, http_response, created_at, updated_at, etag) VALUES (?1, ?2, ?3, CAST(?4 AS INTEGER), CAST(?5 AS INTEGER), CAST(?5 AS INTEGER), ?6) ON CONFLICT (shortcode) DO UPDATE SET redirect_url = excluded.redirect_url, http_response = excluded.http_response, updated_at = excluded.updated_at, etag = excluded.etag',
      params: [
        createRandomId(),
        item['shortcode'],
        item['redirect_url'],
        String(item['http_response']),
        String(now),
        createRandomId(),
      ],
    });
  }

  statements.push({
    sql: 'DELETE FROM trackers WHERE name NOT IN (SELECT value FROM json_each(?1))',
    params: [JSON.stringify(values['trackers'].map((tracker) => tracker['name']))],
  });

  for (const tracker of values['trackers']) {
    const fields: Cli_Commands_DatabaseRemote_BuildContentImport_Fields = Object.fromEntries(Object.entries(tracker).filter((entry) => entry[0] !== 'name' && entry[0] !== 'type'));

    statements.push({
      sql: 'INSERT INTO trackers (id, name, type, config, position, created_at, updated_at, etag) VALUES (?1, ?2, ?3, ?4, CAST(?5 AS INTEGER), CAST(?6 AS INTEGER), CAST(?6 AS INTEGER), ?7) ON CONFLICT (name) DO UPDATE SET type = excluded.type, config = excluded.config, position = excluded.position, updated_at = excluded.updated_at, etag = excluded.etag',
      params: [
        createRandomId(),
        tracker['name'],
        tracker['type'],
        JSON.stringify(fields),
        String(values['trackers'].indexOf(tracker)),
        String(now),
        createRandomId(),
      ],
    });
  }

  statements.push({
    sql: 'INSERT INTO settings (key, value) VALUES (\'root_page\', ?1) ON CONFLICT (key) DO UPDATE SET value = excluded.value',
    params: [String(links['root_page'])],
  });

  if (links['fallback_url'] === undefined) {
    statements.push({
      sql: 'DELETE FROM settings WHERE key = \'fallback_url\'',
      params: [],
    });
  } else {
    statements.push({
      sql: 'INSERT INTO settings (key, value) VALUES (\'fallback_url\', ?1) ON CONFLICT (key) DO UPDATE SET value = excluded.value',
      params: [links['fallback_url']],
    });
  }

  statements.push({
    sql: 'DELETE FROM meta WHERE key = \'content_writes_paused\'',
    params: [],
  });

  return statements;
}

/**
 * CLI - Commands - Database Remote - Create Pepper.
 *
 * Creates a new token pepper: 32 random bytes as base64url, the same length the
 * Worker expects.
 *
 * @returns {Cli_Commands_DatabaseRemote_CreatePepper_Returns}
 *
 * @since UNRELEASED
 */
function createPepper(): Cli_Commands_DatabaseRemote_CreatePepper_Returns {
  return randomBytes(32).toString('base64url');
}

/**
 * CLI - Commands - Database Remote - Create Random ID.
 *
 * 130 random bits as lowercase base32, the same form the Worker uses for row IDs
 * and ETags.
 *
 * @returns {Cli_Commands_DatabaseRemote_CreateRandomId_Returns}
 *
 * @since UNRELEASED
 */
function createRandomId(): Cli_Commands_DatabaseRemote_CreateRandomId_Returns {
  const alphabet: Cli_Commands_DatabaseRemote_CreateRandomId_Alphabet = 'abcdefghijklmnopqrstuvwxyz234567';

  return Array.from(randomBytes(26), (byte) => alphabet.charAt(byte % 32)).join('');
}

/**
 * CLI - Commands - Database Remote - Fence Lost Write.
 *
 * After a fenced write whose answer was lost, moves the Worker lock to a new operation ID
 * and runs the reads in the same batch. The lost write is fenced on the old ID, so it can
 * no longer commit, and what the reads see is final.
 *
 * @param {Cli_Commands_DatabaseRemote_FenceLostWrite_Remote}      remote      - Remote.
 * @param {Cli_Commands_DatabaseRemote_FenceLostWrite_AuthId}      authId      - Auth id.
 * @param {Cli_Commands_DatabaseRemote_FenceLostWrite_OperationId} operationId - Operation id.
 * @param {Cli_Commands_DatabaseRemote_FenceLostWrite_Reads}       reads       - Reads.
 *
 * @returns {Cli_Commands_DatabaseRemote_FenceLostWrite_Returns}
 *
 * @since UNRELEASED
 */
async function fenceLostWrite(remote: Cli_Commands_DatabaseRemote_FenceLostWrite_Remote, authId: Cli_Commands_DatabaseRemote_FenceLostWrite_AuthId, operationId: Cli_Commands_DatabaseRemote_FenceLostWrite_OperationId, reads: Cli_Commands_DatabaseRemote_FenceLostWrite_Reads): Cli_Commands_DatabaseRemote_FenceLostWrite_Returns {
  const nextOperationId: Cli_Commands_DatabaseRemote_FenceLostWrite_NextOperationId = createRandomId();
  const results: Cli_Commands_DatabaseRemote_FenceLostWrite_Results = await runStatements(remote, authId, [
    {
      sql: 'UPDATE locks SET operation_id = ?2 WHERE name = \'worker\' AND operation_id = ?1 AND expires_at > unixepoch()',
      params: [
        operationId,
        nextOperationId,
      ],
    },
    ...reads,
  ]);

  // An expired or taken lock fences the lost write too, but this run no longer holds it.
  return {
    held: getChanges(results, 0) > 0,
    operationId: nextOperationId,
    results: results.slice(1),
  };
}

/**
 * CLI - Commands - Database Remote - Format Local Time.
 *
 * Writes a moment in this computer's time zone and clock format, as messages that
 * say when to try again show it.
 *
 * @param {Cli_Commands_DatabaseRemote_FormatLocalTime_Date} date - Date.
 *
 * @returns {Cli_Commands_DatabaseRemote_FormatLocalTime_Returns}
 *
 * @since UNRELEASED
 */
function formatLocalTime(date: Cli_Commands_DatabaseRemote_FormatLocalTime_Date): Cli_Commands_DatabaseRemote_FormatLocalTime_Returns {
  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

/**
 * CLI - Commands - Database Remote - Get Changes.
 *
 * Reads how many rows one statement of a batch changed, or 0 when the batch has no
 * result at that position.
 *
 * @param {Cli_Commands_DatabaseRemote_GetChanges_Results} results - Results.
 * @param {Cli_Commands_DatabaseRemote_GetChanges_Index}   index   - Index.
 *
 * @returns {Cli_Commands_DatabaseRemote_GetChanges_Returns}
 *
 * @since UNRELEASED
 */
function getChanges(results: Cli_Commands_DatabaseRemote_GetChanges_Results, index: Cli_Commands_DatabaseRemote_GetChanges_Index): Cli_Commands_DatabaseRemote_GetChanges_Returns {
  const result: Cli_Commands_DatabaseRemote_GetChanges_Result = results[index];

  return (result === undefined) ? 0 : result['changes'];
}

/**
 * CLI - Commands - Database Remote - Get Rows.
 *
 * Reads the rows one statement of a batch returned, or no rows when the batch has no
 * result at that position.
 *
 * @param {Cli_Commands_DatabaseRemote_GetRows_Results} results - Results.
 * @param {Cli_Commands_DatabaseRemote_GetRows_Index}   index   - Index.
 *
 * @returns {Cli_Commands_DatabaseRemote_GetRows_Returns}
 *
 * @since UNRELEASED
 */
function getRows(results: Cli_Commands_DatabaseRemote_GetRows_Results, index: Cli_Commands_DatabaseRemote_GetRows_Index): Cli_Commands_DatabaseRemote_GetRows_Returns {
  const result: Cli_Commands_DatabaseRemote_GetRows_Result = results[index];

  return (result === undefined) ? [] : result['results'];
}

/**
 * CLI - Commands - Database Remote - Hash With Pepper.
 *
 * HMAC-SHA-256 of a value keyed with the token pepper, as lowercase hex: how access
 * keys and pepper_check are stored, matching the Worker.
 *
 * @param {Cli_Commands_DatabaseRemote_HashWithPepper_Pepper} pepper - Pepper.
 * @param {Cli_Commands_DatabaseRemote_HashWithPepper_Value}  value  - Value.
 *
 * @returns {Cli_Commands_DatabaseRemote_HashWithPepper_Returns}
 *
 * @since UNRELEASED
 */
function hashWithPepper(pepper: Cli_Commands_DatabaseRemote_HashWithPepper_Pepper, value: Cli_Commands_DatabaseRemote_HashWithPepper_Value): Cli_Commands_DatabaseRemote_HashWithPepper_Returns {
  return createHmac('sha256', pepper).update(value).digest('hex');
}

/**
 * CLI - Commands - Database Remote - Is Database Update Error.
 *
 * Tells whether an error is the one runStatements throws for an auth database that bsl
 * deploy hasn't updated yet, which retrying can never fix.
 *
 * @param {Cli_Commands_DatabaseRemote_IsDatabaseUpdateError_Error} error - Error.
 *
 * @returns {Cli_Commands_DatabaseRemote_IsDatabaseUpdateError_Returns}
 *
 * @since UNRELEASED
 */
function isDatabaseUpdateError(error: Cli_Commands_DatabaseRemote_IsDatabaseUpdateError_Error): Cli_Commands_DatabaseRemote_IsDatabaseUpdateError_Returns {
  return error instanceof Error && error['message'].startsWith(databaseUpdateMessage) === true;
}

/**
 * CLI - Commands - Database Remote - Is Owned Database.
 *
 * Tells whether a database's ownership marker names this Worker and role, so a
 * database that belongs to something else is never changed.
 *
 * @param {Cli_Commands_DatabaseRemote_IsOwnedDatabase_Meta}       meta       - Meta.
 * @param {Cli_Commands_DatabaseRemote_IsOwnedDatabase_Role}       role       - Role.
 * @param {Cli_Commands_DatabaseRemote_IsOwnedDatabase_WorkerName} workerName - Worker name.
 *
 * @returns {Cli_Commands_DatabaseRemote_IsOwnedDatabase_Returns}
 *
 * @since UNRELEASED
 */
function isOwnedDatabase(meta: Cli_Commands_DatabaseRemote_IsOwnedDatabase_Meta, role: Cli_Commands_DatabaseRemote_IsOwnedDatabase_Role, workerName: Cli_Commands_DatabaseRemote_IsOwnedDatabase_WorkerName): Cli_Commands_DatabaseRemote_IsOwnedDatabase_Returns {
  return meta['bsl_role'] === role && meta['bsl_worker'] === workerName;
}

/**
 * CLI - Commands - Database Remote - Lock Fence.
 *
 * The SQL condition that holds only while this run owns a live Worker lock, with the
 * operation ID at the given parameter number.
 *
 * @param {Cli_Commands_DatabaseRemote_LockFence_Parameter} parameter - Parameter.
 *
 * @returns {Cli_Commands_DatabaseRemote_LockFence_Returns}
 *
 * @since UNRELEASED
 */
function lockFence(parameter: Cli_Commands_DatabaseRemote_LockFence_Parameter): Cli_Commands_DatabaseRemote_LockFence_Returns {
  return `EXISTS (SELECT 1 FROM locks WHERE name = 'worker' AND operation_id = ?${String(parameter)} AND expires_at > unixepoch())`;
}

/**
 * CLI - Commands - Database Remote - Read Active Tokens.
 *
 * Reads every active token's ID, name, role, key hash, and kind (a terminal's own token or
 * an app's), sorted by name. Revoked tokens and replacement records are left out.
 *
 * @param {Cli_Commands_DatabaseRemote_ReadActiveTokens_Remote} remote - Remote.
 * @param {Cli_Commands_DatabaseRemote_ReadActiveTokens_AuthId} authId - Auth id.
 *
 * @returns {Cli_Commands_DatabaseRemote_ReadActiveTokens_Returns}
 *
 * @since UNRELEASED
 */
async function readActiveTokens(remote: Cli_Commands_DatabaseRemote_ReadActiveTokens_Remote, authId: Cli_Commands_DatabaseRemote_ReadActiveTokens_AuthId): Cli_Commands_DatabaseRemote_ReadActiveTokens_Returns {
  const results: Cli_Commands_DatabaseRemote_ReadActiveTokens_Results = await runStatements(remote, authId, [{
    sql: 'SELECT id, name, role, key_hash, kind FROM tokens WHERE revoked_at IS NULL ORDER BY name',
    params: [],
  }]);

  return getRows(results, 0).map((row) => ({
    id: String(row['id']),
    name: String(row['name']),
    role: String(row['role']),
    keyHash: String(row['key_hash']),
    kind: (row['kind'] === 'cli') ? 'cli' : 'app',
  }));
}

/**
 * CLI - Commands - Database Remote - Read Token List.
 *
 * Reads the active tokens' names, roles, kinds and key endings, ordered by name, for
 * access list. It never reads key hashes and takes no lock. Before auth migration 3
 * there are no key endings to read, which keyHintsSaved reports.
 *
 * @param {Cli_Commands_DatabaseRemote_ReadTokenList_Remote} remote - Remote.
 * @param {Cli_Commands_DatabaseRemote_ReadTokenList_AuthId} authId - Auth id.
 *
 * @returns {Cli_Commands_DatabaseRemote_ReadTokenList_Returns}
 *
 * @since UNRELEASED
 */
async function readTokenList(remote: Cli_Commands_DatabaseRemote_ReadTokenList_Remote, authId: Cli_Commands_DatabaseRemote_ReadTokenList_AuthId): Cli_Commands_DatabaseRemote_ReadTokenList_Returns {
  const metaResults: Cli_Commands_DatabaseRemote_ReadTokenList_MetaResults = await runStatements(remote, authId, [{
    sql: 'SELECT value FROM meta WHERE key = \'schema_version\'',
    params: [],
  }]);
  const schemaVersionRow: Cli_Commands_DatabaseRemote_ReadTokenList_SchemaVersionRow = getRows(metaResults, 0)[0];
  const schemaVersion: Cli_Commands_DatabaseRemote_ReadTokenList_SchemaVersion = (schemaVersionRow === undefined) ? 0 : Number(schemaVersionRow['value']);
  const keyHintsSaved: Cli_Commands_DatabaseRemote_ReadTokenList_KeyHintsSaved = Number.isInteger(schemaVersion) === true && schemaVersion >= keyHintSchemaVersion;
  const tokenResults: Cli_Commands_DatabaseRemote_ReadTokenList_TokenResults = await runStatements(remote, authId, [{
    sql: (keyHintsSaved === true) ? 'SELECT name, role, kind, key_hint FROM tokens WHERE revoked_at IS NULL ORDER BY name' : 'SELECT name, role, kind FROM tokens WHERE revoked_at IS NULL ORDER BY name',
    params: [],
  }]);

  return {
    keyHintsSaved,
    tokens: getRows(tokenResults, 0).map((row) => ({
      name: String(row['name']),
      role: String(row['role']),
      kind: (row['kind'] === 'cli') ? 'cli' : 'app',
      keyHint: (typeof row['key_hint'] === 'string' && keyHintPattern.test(row['key_hint']) === true) ? row['key_hint'] : undefined,
    })),
  };
}

/**
 * CLI - Commands - Database Remote - Read Content Snapshot.
 *
 * Reads the links, trackers, fallback URL, and root page from the content database
 * in the shape config.json uses. A tracker row that fails validation stops the read.
 *
 * @param {Cli_Commands_DatabaseRemote_ReadContentSnapshot_Remote}    remote    - Remote.
 * @param {Cli_Commands_DatabaseRemote_ReadContentSnapshot_ContentId} contentId - Content id.
 *
 * @returns {Cli_Commands_DatabaseRemote_ReadContentSnapshot_Returns}
 *
 * @since UNRELEASED
 */
async function readContentSnapshot(remote: Cli_Commands_DatabaseRemote_ReadContentSnapshot_Remote, contentId: Cli_Commands_DatabaseRemote_ReadContentSnapshot_ContentId): Cli_Commands_DatabaseRemote_ReadContentSnapshot_Returns {
  const results: Cli_Commands_DatabaseRemote_ReadContentSnapshot_Results = await runStatements(remote, contentId, [
    {
      sql: 'SELECT shortcode, redirect_url, http_response FROM links ORDER BY shortcode',
      params: [],
    },
    {
      sql: 'SELECT name, type, config FROM trackers ORDER BY position, name',
      params: [],
    },
    {
      sql: 'SELECT key, value FROM settings',
      params: [],
    },
  ]);
  const settingRows: Cli_Commands_DatabaseRemote_ReadContentSnapshot_SettingRows = getRows(results, 2);
  const rootPageRow: Cli_Commands_DatabaseRemote_ReadContentSnapshot_RootPageRow = settingRows.find((row) => row['key'] === 'root_page');
  const fallbackUrlRow: Cli_Commands_DatabaseRemote_ReadContentSnapshot_FallbackUrlRow = settingRows.find((row) => row['key'] === 'fallback_url');
  const trackers: Cli_Commands_DatabaseRemote_ReadContentSnapshot_Trackers = getRows(results, 1).map((row) => {
    const fields: Cli_Commands_DatabaseRemote_ReadContentSnapshot_Fields = JSON.parse(String(row['config']));
    const result: Cli_Commands_DatabaseRemote_ReadContentSnapshot_Result = trackerSchema.safeParse({
      ...fields,
      name: row['name'],
      type: row['type'],
    });

    if (result['success'] === false) {
      throw new Error(`Tracker "${String(row['name'])}" in the database is invalid, so it can't be written to config.json.`);
    }

    return result['data'];
  });

  return {
    links: {
      root_page: rootPageRow === undefined || rootPageRow['value'] !== 'false',
      ...((fallbackUrlRow === undefined) ? {} : { fallback_url: String(fallbackUrlRow['value']) }),
      items: getRows(results, 0).map((row) => ({
        shortcode: String(row['shortcode']),
        http_response: Number(row['http_response']) as Cli_Commands_DatabaseRemote_ReadContentSnapshot_HttpResponse,
        redirect_url: String(row['redirect_url']),
      })),
    },
    trackers,
  };
}

/**
 * CLI - Commands - Database Remote - Read Database Clock.
 *
 * Reads a database's clock in Unix seconds, so times kept in its meta never depend on
 * this computer's clock.
 *
 * @param {Cli_Commands_DatabaseRemote_ReadDatabaseClock_Remote}     remote     - Remote.
 * @param {Cli_Commands_DatabaseRemote_ReadDatabaseClock_DatabaseId} databaseId - Database id.
 *
 * @returns {Cli_Commands_DatabaseRemote_ReadDatabaseClock_Returns}
 *
 * @since UNRELEASED
 */
async function readDatabaseClock(remote: Cli_Commands_DatabaseRemote_ReadDatabaseClock_Remote, databaseId: Cli_Commands_DatabaseRemote_ReadDatabaseClock_DatabaseId): Cli_Commands_DatabaseRemote_ReadDatabaseClock_Returns {
  const results: Cli_Commands_DatabaseRemote_ReadDatabaseClock_Results = await runStatements(remote, databaseId, [{
    sql: 'SELECT unixepoch() AS now',
    params: [],
  }]);
  const row: Cli_Commands_DatabaseRemote_ReadDatabaseClock_Row = getRows(results, 0)[0];

  return Number((row === undefined) ? 0 : row['now']);
}

/**
 * CLI - Commands - Database Remote - Read Database State.
 *
 * Reads a database's table names (without SQLite's and Cloudflare's own) and, when it
 * has a meta table, its meta values, to decide whether this Worker owns it.
 *
 * @param {Cli_Commands_DatabaseRemote_ReadDatabaseState_Remote}     remote     - Remote.
 * @param {Cli_Commands_DatabaseRemote_ReadDatabaseState_DatabaseId} databaseId - Database id.
 *
 * @returns {Cli_Commands_DatabaseRemote_ReadDatabaseState_Returns}
 *
 * @since UNRELEASED
 */
async function readDatabaseState(remote: Cli_Commands_DatabaseRemote_ReadDatabaseState_Remote, databaseId: Cli_Commands_DatabaseRemote_ReadDatabaseState_DatabaseId): Cli_Commands_DatabaseRemote_ReadDatabaseState_Returns {
  const tableResults: Cli_Commands_DatabaseRemote_ReadDatabaseState_TableResults = await runStatements(remote, databaseId, [{
    sql: 'SELECT name FROM sqlite_master WHERE type = \'table\' AND substr(name, 1, 7) <> \'sqlite_\' AND substr(name, 1, 4) <> \'_cf_\' ORDER BY name',
    params: [],
  }]);
  const tables: Cli_Commands_DatabaseRemote_ReadDatabaseState_Tables = getRows(tableResults, 0).map((row) => String(row['name']));
  const meta: Cli_Commands_DatabaseRemote_ReadDatabaseState_Meta = {};

  if (tables.includes('meta') === false) {
    return {
      tables,
      meta,
    };
  }

  const metaResults: Cli_Commands_DatabaseRemote_ReadDatabaseState_MetaResults = await runStatements(remote, databaseId, [{
    sql: 'SELECT key, value FROM meta',
    params: [],
  }]);

  for (const row of getRows(metaResults, 0)) {
    Reflect.set(meta, String(row['key']), String(row['value']));
  }

  return {
    tables,
    meta,
  };
}

/**
 * CLI - Commands - Database Remote - Release Lock.
 *
 * Deletes the Worker lock if this run still holds it. A failure is ignored, because
 * the lock expires on its own.
 *
 * @param {Cli_Commands_DatabaseRemote_ReleaseLock_Remote}      remote      - Remote.
 * @param {Cli_Commands_DatabaseRemote_ReleaseLock_AuthId}      authId      - Auth id.
 * @param {Cli_Commands_DatabaseRemote_ReleaseLock_OperationId} operationId - Operation id.
 *
 * @returns {Cli_Commands_DatabaseRemote_ReleaseLock_Returns}
 *
 * @since UNRELEASED
 */
async function releaseLock(remote: Cli_Commands_DatabaseRemote_ReleaseLock_Remote, authId: Cli_Commands_DatabaseRemote_ReleaseLock_AuthId, operationId: Cli_Commands_DatabaseRemote_ReleaseLock_OperationId): Cli_Commands_DatabaseRemote_ReleaseLock_Returns {
  try {
    await runStatements(remote, authId, [{
      sql: 'DELETE FROM locks WHERE name = \'worker\' AND operation_id = ?1',
      params: [operationId],
    }]);
  } catch {
    // The lock expires by itself, so a failed release only delays the next run.
  }

  return;
}

/**
 * CLI - Commands - Database Remote - Renew Lock.
 *
 * Extends the Worker lock before the next step, and stops the command when another run
 * took it over or the lock already expired, because another run may have taken it since.
 *
 * @param {Cli_Commands_DatabaseRemote_RenewLock_Remote}      remote      - Remote.
 * @param {Cli_Commands_DatabaseRemote_RenewLock_AuthId}      authId      - Auth id.
 * @param {Cli_Commands_DatabaseRemote_RenewLock_OperationId} operationId - Operation id.
 *
 * @returns {Cli_Commands_DatabaseRemote_RenewLock_Returns}
 *
 * @since UNRELEASED
 */
async function renewLock(remote: Cli_Commands_DatabaseRemote_RenewLock_Remote, authId: Cli_Commands_DatabaseRemote_RenewLock_AuthId, operationId: Cli_Commands_DatabaseRemote_RenewLock_OperationId): Cli_Commands_DatabaseRemote_RenewLock_Returns {
  const results: Cli_Commands_DatabaseRemote_RenewLock_Results = await runStatements(remote, authId, [{
    sql: `UPDATE locks SET expires_at = unixepoch() + ${String(lockSeconds)} WHERE name = 'worker' AND operation_id = ?1 AND expires_at > unixepoch()`,
    params: [operationId],
  }]);

  if (getChanges(results, 0) === 0) {
    throw new Error(takenOverMessage);
  }

  return;
}

/**
 * CLI - Commands - Database Remote - Run Statements.
 *
 * Runs statements as one batch on a D1 database. Cloudflare's daily limit becomes a
 * message saying when to try again, in this computer's local time.
 *
 * @param {Cli_Commands_DatabaseRemote_RunStatements_Remote}     remote     - Remote.
 * @param {Cli_Commands_DatabaseRemote_RunStatements_DatabaseId} databaseId - Database id.
 * @param {Cli_Commands_DatabaseRemote_RunStatements_Statements} statements - Statements.
 *
 * @returns {Cli_Commands_DatabaseRemote_RunStatements_Returns}
 *
 * @since UNRELEASED
 */
async function runStatements(remote: Cli_Commands_DatabaseRemote_RunStatements_Remote, databaseId: Cli_Commands_DatabaseRemote_RunStatements_DatabaseId, statements: Cli_Commands_DatabaseRemote_RunStatements_Statements): Cli_Commands_DatabaseRemote_RunStatements_Returns {
  try {
    return await CloudflareClient.runD1Batch(remote['token'], remote['accountId'], databaseId, statements);
  } catch (error) {
    const message: Cli_Commands_DatabaseRemote_RunStatements_Message = (error instanceof Error) ? error['message'] : String(error);

    // Auth migrations 2 and 3 add tokens.kind and tokens.key_hint; until bsl deploy applies them, the columns are missing.
    if (authUpdateErrorPattern.test(message.toLowerCase()) === true) {
      throw new Error(`${databaseUpdateMessage} Run "${getCommandHint(remote['configPath'], 'deploy')}".`);
    }

    if (d1DailyLimitErrorPattern.test(message.toLowerCase()) === true) {
      const now: Cli_Commands_DatabaseRemote_RunStatements_Now = new Date();
      const resetsAt: Cli_Commands_DatabaseRemote_RunStatements_ResetsAt = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));

      throw new Error(`Cloudflare's daily database limit was reached. Try again after ${formatLocalTime(resetsAt)}, or upgrade your Cloudflare plan.`);
    }

    throw error;
  }
}

/**
 * CLI - Commands - Database Remote - Sha256 Hex.
 *
 * SHA-256 of a value as lowercase hex, how a replaced short key is remembered in
 * config.json.
 *
 * @param {Cli_Commands_DatabaseRemote_Sha256Hex_Value} value - Value.
 *
 * @returns {Cli_Commands_DatabaseRemote_Sha256Hex_Returns}
 *
 * @since UNRELEASED
 */
function sha256Hex(value: Cli_Commands_DatabaseRemote_Sha256Hex_Value): Cli_Commands_DatabaseRemote_Sha256Hex_Returns {
  return createHash('sha256').update(value).digest('hex');
}

/**
 * CLI - Commands - Database Remote - Take Lock.
 *
 * Takes the Worker lock in the auth database, using D1's clock. It succeeds when the
 * lock is free, expired, or already this run's; otherwise it says when to try again.
 *
 * @param {Cli_Commands_DatabaseRemote_TakeLock_Remote}      remote      - Remote.
 * @param {Cli_Commands_DatabaseRemote_TakeLock_AuthId}      authId      - Auth id.
 * @param {Cli_Commands_DatabaseRemote_TakeLock_OperationId} operationId - Operation id.
 *
 * @returns {Cli_Commands_DatabaseRemote_TakeLock_Returns}
 *
 * @since UNRELEASED
 */
async function takeLock(remote: Cli_Commands_DatabaseRemote_TakeLock_Remote, authId: Cli_Commands_DatabaseRemote_TakeLock_AuthId, operationId: Cli_Commands_DatabaseRemote_TakeLock_OperationId): Cli_Commands_DatabaseRemote_TakeLock_Returns {
  const results: Cli_Commands_DatabaseRemote_TakeLock_Results = await runStatements(remote, authId, [
    {
      sql: `INSERT INTO locks (name, operation_id, expires_at) VALUES ('worker', ?1, unixepoch() + ${String(lockSeconds)}) ON CONFLICT (name) DO UPDATE SET operation_id = excluded.operation_id, expires_at = excluded.expires_at WHERE locks.expires_at <= unixepoch() OR locks.operation_id = excluded.operation_id`,
      params: [operationId],
    },
    {
      sql: 'SELECT operation_id, expires_at FROM locks WHERE name = \'worker\'',
      params: [],
    },
  ]);
  const lockRow: Cli_Commands_DatabaseRemote_TakeLock_LockRow = getRows(results, 1)[0];
  const acquired: Cli_Commands_DatabaseRemote_TakeLock_Acquired = (
    getChanges(results, 0) > 0
    || (
      lockRow !== undefined
      && lockRow['operation_id'] === operationId
    )
  );

  if (acquired === false) {
    const expiresAt: Cli_Commands_DatabaseRemote_TakeLock_ExpiresAt = new Date(Number((lockRow === undefined) ? 0 : lockRow['expires_at']) * 1000);

    throw new Error(`Another branded-short-links command is changing this Worker. Try again after ${formatLocalTime(expiresAt)}.`);
  }

  return;
}

/**
 * CLI - Commands - Database Remote - Write Fenced Meta.
 *
 * Sets one auth-database meta value while this run holds the Worker lock, and stops the
 * command when it no longer does, so a later step never runs on a write that didn't land.
 *
 * @param {Cli_Commands_DatabaseRemote_WriteFencedMeta_Remote}      remote      - Remote.
 * @param {Cli_Commands_DatabaseRemote_WriteFencedMeta_AuthId}      authId      - Auth id.
 * @param {Cli_Commands_DatabaseRemote_WriteFencedMeta_OperationId} operationId - Operation id.
 * @param {Cli_Commands_DatabaseRemote_WriteFencedMeta_Key}         key         - Key.
 * @param {Cli_Commands_DatabaseRemote_WriteFencedMeta_Value}       value       - Value.
 *
 * @returns {Cli_Commands_DatabaseRemote_WriteFencedMeta_Returns}
 *
 * @since UNRELEASED
 */
async function writeFencedMeta(remote: Cli_Commands_DatabaseRemote_WriteFencedMeta_Remote, authId: Cli_Commands_DatabaseRemote_WriteFencedMeta_AuthId, operationId: Cli_Commands_DatabaseRemote_WriteFencedMeta_OperationId, key: Cli_Commands_DatabaseRemote_WriteFencedMeta_Key, value: Cli_Commands_DatabaseRemote_WriteFencedMeta_Value): Cli_Commands_DatabaseRemote_WriteFencedMeta_Returns {
  const statement: Cli_Commands_DatabaseRemote_WriteFencedMeta_Statement = (value === undefined) ? {
    sql: `DELETE FROM meta WHERE key = ?2 AND ${lockFence(1)}`,
    params: [
      operationId,
      key,
    ],
  } : {
    sql: `INSERT INTO meta (key, value) SELECT ?2, ?3 WHERE ${lockFence(1)} ON CONFLICT (key) DO UPDATE SET value = excluded.value`,
    params: [
      operationId,
      key,
      value,
    ],
  };

  const results: Cli_Commands_DatabaseRemote_WriteFencedMeta_Results = await runStatements(remote, authId, [
    statement,
    {
      sql: `SELECT CASE WHEN ${lockFence(1)} THEN 1 ELSE 0 END AS held`,
      params: [operationId],
    },
  ]);
  const heldRow: Cli_Commands_DatabaseRemote_WriteFencedMeta_HeldRow = getRows(results, 1)[0];

  // The write and this check ran in one batch, so a held lock here means the write happened.
  if (heldRow === undefined || Number(heldRow['held']) !== 1) {
    throw new Error(takenOverMessage);
  }

  await renewLock(remote, authId, operationId);

  return;
}

/**
 * CLI - Commands - Database Remote - Write Markers.
 *
 * Writes the ownership marker, bsl_role and bsl_worker, into a database's meta, so
 * later runs know the database is this Worker's.
 *
 * @param {Cli_Commands_DatabaseRemote_WriteMarkers_Remote}     remote     - Remote.
 * @param {Cli_Commands_DatabaseRemote_WriteMarkers_DatabaseId} databaseId - Database id.
 * @param {Cli_Commands_DatabaseRemote_WriteMarkers_Role}       role       - Role.
 * @param {Cli_Commands_DatabaseRemote_WriteMarkers_WorkerName} workerName - Worker name.
 *
 * @returns {Cli_Commands_DatabaseRemote_WriteMarkers_Returns}
 *
 * @since UNRELEASED
 */
async function writeMarkers(remote: Cli_Commands_DatabaseRemote_WriteMarkers_Remote, databaseId: Cli_Commands_DatabaseRemote_WriteMarkers_DatabaseId, role: Cli_Commands_DatabaseRemote_WriteMarkers_Role, workerName: Cli_Commands_DatabaseRemote_WriteMarkers_WorkerName): Cli_Commands_DatabaseRemote_WriteMarkers_Returns {
  await runStatements(remote, databaseId, [{
    sql: 'INSERT INTO meta (key, value) VALUES (\'bsl_role\', ?1), (\'bsl_worker\', ?2) ON CONFLICT (key) DO UPDATE SET value = excluded.value',
    params: [
      role,
      workerName,
    ],
  }]);

  return;
}

export {
  getChanges,
  getRows,
  buildAuthImport,
  buildContentImport,
  createPepper,
  createRandomId,
  fenceLostWrite,
  formatLocalTime,
  hashWithPepper,
  isDatabaseUpdateError,
  isOwnedDatabase,
  lockFence,
  pepperCheckLabel,
  readActiveTokens,
  readContentSnapshot,
  readDatabaseClock,
  readDatabaseState,
  readTokenList,
  releaseLock,
  renewLock,
  runStatements,
  sha256Hex,
  takeLock,
  takenOverMessage,
  writeFencedMeta,
  writeMarkers,
};
