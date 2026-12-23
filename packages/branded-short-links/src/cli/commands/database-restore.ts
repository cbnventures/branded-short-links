import { Logger } from '@cbnventures/nova/toolkit';

import { Runner as CloudflareClient } from '../../lib/cloudflare.js';
import { getCommandHint } from './config-io.js';
import {
  createRandomId,
  formatLocalTime,
  readDatabaseClock,
  readDatabaseState,
  releaseLock,
  renewLock,
  runStatements,
  takeLock,
  writeFencedMeta,
} from './database-remote.js';
import {
  askToContinue,
  migrate,
  nonInteractiveMessage,
  openDatabaseMode,
  setContentPause,
} from './database.js';
import { isInteractiveTerminal } from './key-output.js';

import type {
  Cli_Commands_DatabaseRestore_CancelRestore_Attempts,
  Cli_Commands_DatabaseRestore_CancelRestore_Context,
  Cli_Commands_DatabaseRestore_CancelRestore_Pending,
  Cli_Commands_DatabaseRestore_CancelRestore_Returns,
  Cli_Commands_DatabaseRestore_ClearFences_Context,
  Cli_Commands_DatabaseRestore_ClearFences_Returns,
  Cli_Commands_DatabaseRestore_ConfirmLostRewinds_At,
  Cli_Commands_DatabaseRestore_ConfirmLostRewinds_Attempts,
  Cli_Commands_DatabaseRestore_ConfirmLostRewinds_Returns,
  Cli_Commands_DatabaseRestore_DescribeLostRewind_At,
  Cli_Commands_DatabaseRestore_DescribeLostRewind_Lost,
  Cli_Commands_DatabaseRestore_DescribeLostRewind_Returns,
  Cli_Commands_DatabaseRestore_DescribeLostRewind_SentAt,
  Cli_Commands_DatabaseRestore_FinishRestore_At,
  Cli_Commands_DatabaseRestore_FinishRestore_Attempts,
  Cli_Commands_DatabaseRestore_FinishRestore_Context,
  Cli_Commands_DatabaseRestore_FinishRestore_Returns,
  Cli_Commands_DatabaseRestore_GetStillPendingMessage_ConfigPath,
  Cli_Commands_DatabaseRestore_GetStillPendingMessage_Returns,
  Cli_Commands_DatabaseRestore_IsSettled_Attempts,
  Cli_Commands_DatabaseRestore_IsSettled_Returns,
  Cli_Commands_DatabaseRestore_MarkRewound_Context,
  Cli_Commands_DatabaseRestore_MarkRewound_RestoreId,
  Cli_Commands_DatabaseRestore_MarkRewound_Returns,
  Cli_Commands_DatabaseRestore_ParsePending_Parsed,
  Cli_Commands_DatabaseRestore_ParsePending_Returns,
  Cli_Commands_DatabaseRestore_ParsePending_Value,
  Cli_Commands_DatabaseRestore_ParseRestoreTime_Date,
  Cli_Commands_DatabaseRestore_ParseRestoreTime_Returns,
  Cli_Commands_DatabaseRestore_ParseRestoreTime_Value,
  Cli_Commands_DatabaseRestore_ReadLostRewinds_ContentMeta,
  Cli_Commands_DatabaseRestore_ReadLostRewinds_Context,
  Cli_Commands_DatabaseRestore_ReadLostRewinds_Entries,
  Cli_Commands_DatabaseRestore_ReadLostRewinds_Parsed,
  Cli_Commands_DatabaseRestore_ReadLostRewinds_Probe,
  Cli_Commands_DatabaseRestore_ReadLostRewinds_Remote,
  Cli_Commands_DatabaseRestore_ReadLostRewinds_Returns,
  Cli_Commands_DatabaseRestore_ReadLostRewinds_SentValue,
  Cli_Commands_DatabaseRestore_ReApplyMigrations_Context,
  Cli_Commands_DatabaseRestore_ReApplyMigrations_Returns,
  Cli_Commands_DatabaseRestore_RestoreDatabase_At,
  Cli_Commands_DatabaseRestore_RestoreDatabase_AuthState,
  Cli_Commands_DatabaseRestore_RestoreDatabase_ConfigPath,
  Cli_Commands_DatabaseRestore_RestoreDatabase_Context,
  Cli_Commands_DatabaseRestore_RestoreDatabase_Opened,
  Cli_Commands_DatabaseRestore_RestoreDatabase_OperationId,
  Cli_Commands_DatabaseRestore_RestoreDatabase_Options,
  Cli_Commands_DatabaseRestore_RestoreDatabase_Pending,
  Cli_Commands_DatabaseRestore_RestoreDatabase_Restore,
  Cli_Commands_DatabaseRestore_RestoreDatabase_Returns,
  Cli_Commands_DatabaseRestore_ResumeRestore_At,
  Cli_Commands_DatabaseRestore_ResumeRestore_Attempts,
  Cli_Commands_DatabaseRestore_ResumeRestore_ContentState,
  Cli_Commands_DatabaseRestore_ResumeRestore_Context,
  Cli_Commands_DatabaseRestore_ResumeRestore_Pending,
  Cli_Commands_DatabaseRestore_ResumeRestore_Returns,
  Cli_Commands_DatabaseRestore_RewindAndFinish_ContentId,
  Cli_Commands_DatabaseRestore_RewindAndFinish_Context,
  Cli_Commands_DatabaseRestore_RewindAndFinish_Earlier,
  Cli_Commands_DatabaseRestore_RewindAndFinish_Outcome,
  Cli_Commands_DatabaseRestore_RewindAndFinish_Probe,
  Cli_Commands_DatabaseRestore_RewindAndFinish_Remote,
  Cli_Commands_DatabaseRestore_RewindAndFinish_Restore,
  Cli_Commands_DatabaseRestore_RewindAndFinish_Returns,
  Cli_Commands_DatabaseRestore_UncertainMessage,
  Cli_Commands_DatabaseRestore_WriteLostRewinds_Attempts,
  Cli_Commands_DatabaseRestore_WriteLostRewinds_Context,
  Cli_Commands_DatabaseRestore_WriteLostRewinds_Returns,
} from '../../types/cli/commands/database-restore.d.ts';

/**
 * CLI - Commands - Database Restore - Uncertain Message.
 *
 * Shown when the CLI can't tell whether Time Travel ran. Both fences stay up, so app
 * edits stay refused until a re-run finishes or cancels the restore.
 *
 * @since UNRELEASED
 */
const uncertainMessage: Cli_Commands_DatabaseRestore_UncertainMessage = 'Couldn\'t confirm the restore. Run the same command again to finish it.';

/**
 * CLI - Commands - Database Restore - Restore Database.
 *
 * Rewinds the content database to a time with D1 Time Travel, behind the Worker lock and
 * two fences that refuse app edits. The auth database is never rewound, so every access
 * token keeps working. A re-run finishes or cancels an unfinished restore.
 *
 * @param {Cli_Commands_DatabaseRestore_RestoreDatabase_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_DatabaseRestore_RestoreDatabase_Options}    options    - Options.
 *
 * @returns {Cli_Commands_DatabaseRestore_RestoreDatabase_Returns}
 *
 * @since UNRELEASED
 */
async function restoreDatabase(configPath: Cli_Commands_DatabaseRestore_RestoreDatabase_ConfigPath, options: Cli_Commands_DatabaseRestore_RestoreDatabase_Options): Cli_Commands_DatabaseRestore_RestoreDatabase_Returns {
  if (isInteractiveTerminal() === false) {
    throw new Error(nonInteractiveMessage);
  }

  const opened: Cli_Commands_DatabaseRestore_RestoreDatabase_Opened = await openDatabaseMode(configPath, true, false);
  const operationId: Cli_Commands_DatabaseRestore_RestoreDatabase_OperationId = createRandomId();
  const context: Cli_Commands_DatabaseRestore_RestoreDatabase_Context = {
    opened,
    operationId,
  };

  await takeLock(opened['connection']['remote'], opened['auth']['id'], operationId);

  try {
    const authState: Cli_Commands_DatabaseRestore_RestoreDatabase_AuthState = await readDatabaseState(opened['connection']['remote'], opened['auth']['id']);
    const pending: Cli_Commands_DatabaseRestore_RestoreDatabase_Pending = parsePending(authState['meta']['restore_pending']);

    if (options['cancel'] === true) {
      await cancelRestore(context, pending);

      return;
    }

    if (pending !== undefined) {
      await resumeRestore(context, pending);

      return;
    }

    if (options['at'] === undefined) {
      throw new Error('Choose the time to restore to with --at, for example --at 2026-12-06T09:00-05:00.');
    }

    const at: Cli_Commands_DatabaseRestore_RestoreDatabase_At = parseRestoreTime(options['at']);

    process.stdout.write(`\nRestoring brings back links, trackers and settings from ${formatLocalTime(at)}. Changes made after that time, and clicks counted after it, will be lost. App access isn't affected.\n`);

    if (await askToContinue() === false) {
      return;
    }

    const restore: Cli_Commands_DatabaseRestore_RestoreDatabase_Restore = {
      id: createRandomId(),
      at: at.toISOString(),
      startedAt: new Date().toISOString(),
    };

    // Step 1: the barrier lives in the auth database, which Time Travel never touches.
    await writeFencedMeta(opened['connection']['remote'], opened['auth']['id'], operationId, 'restore_pending', JSON.stringify(restore));

    await rewindAndFinish(context, restore);
  } finally {
    await releaseLock(opened['connection']['remote'], opened['auth']['id'], operationId);
  }

  return;
}

/**
 * CLI - Commands - Database Restore - Get Still Pending Message.
 *
 * Shown when the person doesn't rewind again after an unfinished restore. App edits
 * stay refused until the restore is finished or cancelled.
 *
 * @param {Cli_Commands_DatabaseRestore_GetStillPendingMessage_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Commands_DatabaseRestore_GetStillPendingMessage_Returns}
 *
 * @since UNRELEASED
 */
function getStillPendingMessage(configPath: Cli_Commands_DatabaseRestore_GetStillPendingMessage_ConfigPath): Cli_Commands_DatabaseRestore_GetStillPendingMessage_Returns {
  return `The restore is still pending, so changes can't be saved in the app. Run the same command again to finish it, or run "${getCommandHint(configPath, 'database restore --cancel')}" to keep links, trackers and settings as they are now.`;
}

/**
 * CLI - Commands - Database Restore - Cancel Restore.
 *
 * Ends a pending restore without rewinding. Any unanswered rewind that may still land needs
 * a deliberate Yes first. A new restore generation goes in before the fences come down.
 *
 * @param {Cli_Commands_DatabaseRestore_CancelRestore_Context} context - Context.
 * @param {Cli_Commands_DatabaseRestore_CancelRestore_Pending} pending - Pending.
 *
 * @returns {Cli_Commands_DatabaseRestore_CancelRestore_Returns}
 *
 * @since UNRELEASED
 */
async function cancelRestore(context: Cli_Commands_DatabaseRestore_CancelRestore_Context, pending: Cli_Commands_DatabaseRestore_CancelRestore_Pending): Cli_Commands_DatabaseRestore_CancelRestore_Returns {
  if (pending === undefined) {
    Logger.info('There is no restore to cancel.');

    return;
  }

  const attempts: Cli_Commands_DatabaseRestore_CancelRestore_Attempts = await readLostRewinds(context);

  // Only when no unanswered rewind can still land is it safe to cancel without asking.
  if (
    isSettled(attempts) === false
    && await confirmLostRewinds(attempts, pending['at']) === false
  ) {
    process.stdout.write(`${getStillPendingMessage(context['opened']['connection']['remote']['configPath'])}\n`);

    return;
  }

  await reApplyMigrations(context);

  // A rewind may have landed without its next batch, so a new generation goes in before the fences come down.
  await runStatements(context['opened']['connection']['remote'], context['opened']['content']['id'], [
    {
      sql: 'INSERT INTO meta (key, value) VALUES (\'content_writes_paused\', \'restore\') ON CONFLICT (key) DO UPDATE SET value = excluded.value',
      params: [],
    },
    {
      sql: 'INSERT INTO meta (key, value) VALUES (\'restore_generation\', ?1) ON CONFLICT (key) DO UPDATE SET value = excluded.value',
      params: [createRandomId()],
    },
  ]);

  await clearFences(context);

  process.stdout.write('The restore was cancelled. Links, trackers and settings stay as they are now.\n');

  return;
}

/**
 * CLI - Commands - Database Restore - Clear Fences.
 *
 * Opens app edits again: clears the attempt markers and the content flag, then the list of
 * unanswered rewinds, and last restore_pending, each only while this run holds the lock.
 *
 * @param {Cli_Commands_DatabaseRestore_ClearFences_Context} context - Context.
 *
 * @returns {Cli_Commands_DatabaseRestore_ClearFences_Returns}
 *
 * @since UNRELEASED
 */
async function clearFences(context: Cli_Commands_DatabaseRestore_ClearFences_Context): Cli_Commands_DatabaseRestore_ClearFences_Returns {
  await renewLock(context['opened']['connection']['remote'], context['opened']['auth']['id'], context['operationId']);

  await runStatements(context['opened']['connection']['remote'], context['opened']['content']['id'], [{
    sql: 'DELETE FROM meta WHERE key LIKE \'rewind_probe:%\'',
    params: [],
  }]);

  await setContentPause(context['opened']['connection']['remote'], context['opened']['content']['id'], undefined);

  await writeFencedMeta(context['opened']['connection']['remote'], context['opened']['auth']['id'], context['operationId'], 'restore_rewind_sent', undefined);

  await writeFencedMeta(context['opened']['connection']['remote'], context['opened']['auth']['id'], context['operationId'], 'restore_pending', undefined);

  return;
}

/**
 * CLI - Commands - Database Restore - Confirm Lost Rewinds.
 *
 * Cloudflare documents no way to tell whether an unanswered Time Travel request can still
 * finish, so going on is the person's call. Names each such request and what it would
 * undo, then asks; No is the default.
 *
 * @param {Cli_Commands_DatabaseRestore_ConfirmLostRewinds_Attempts} attempts - Attempts.
 * @param {Cli_Commands_DatabaseRestore_ConfirmLostRewinds_At}       at       - At.
 *
 * @returns {Cli_Commands_DatabaseRestore_ConfirmLostRewinds_Returns}
 *
 * @since UNRELEASED
 */
async function confirmLostRewinds(attempts: Cli_Commands_DatabaseRestore_ConfirmLostRewinds_Attempts, at: Cli_Commands_DatabaseRestore_ConfirmLostRewinds_At): Cli_Commands_DatabaseRestore_ConfirmLostRewinds_Returns {
  process.stdout.write('\n');

  for (const attempt of attempts) {
    process.stdout.write(`${describeLostRewind(attempt, at)}\n`);
  }

  return askToContinue();
}

/**
 * CLI - Commands - Database Restore - Describe Lost Rewind.
 *
 * The line that names the risk of an unanswered Time Travel request: when it was sent, and
 * what it would undo if it still finished.
 *
 * @param {Cli_Commands_DatabaseRestore_DescribeLostRewind_Lost} lost - Lost.
 * @param {Cli_Commands_DatabaseRestore_DescribeLostRewind_At}   at   - At.
 *
 * @returns {Cli_Commands_DatabaseRestore_DescribeLostRewind_Returns}
 *
 * @since UNRELEASED
 */
function describeLostRewind(lost: Cli_Commands_DatabaseRestore_DescribeLostRewind_Lost, at: Cli_Commands_DatabaseRestore_DescribeLostRewind_At): Cli_Commands_DatabaseRestore_DescribeLostRewind_Returns {
  const sentAt: Cli_Commands_DatabaseRestore_DescribeLostRewind_SentAt = (Number.isFinite(lost['sentAt']) === true) ? formatLocalTime(new Date(lost['sentAt'] * 1000)) : 'an earlier time';

  return `A restore request sent at ${sentAt} got no answer, and Cloudflare can't tell whether it will still finish. If it finishes later, it rewinds links, trackers and settings to ${formatLocalTime(new Date(at))} again and undoes every change saved after that.`;
}

/**
 * CLI - Commands - Database Restore - Finish Restore.
 *
 * Steps 5 and 6: re-applies the content migrations, then opens app edits again. While an
 * unanswered rewind could still land, that needs a deliberate Yes first.
 *
 * @param {Cli_Commands_DatabaseRestore_FinishRestore_Context} context - Context.
 * @param {Cli_Commands_DatabaseRestore_FinishRestore_At}      at      - At.
 *
 * @returns {Cli_Commands_DatabaseRestore_FinishRestore_Returns}
 *
 * @since UNRELEASED
 */
async function finishRestore(context: Cli_Commands_DatabaseRestore_FinishRestore_Context, at: Cli_Commands_DatabaseRestore_FinishRestore_At): Cli_Commands_DatabaseRestore_FinishRestore_Returns {
  await reApplyMigrations(context);

  const attempts: Cli_Commands_DatabaseRestore_FinishRestore_Attempts = await readLostRewinds(context);

  // Another rewind that got no answer could still land on top of edits made from here on.
  if (
    isSettled(attempts) === false
    && await confirmLostRewinds(attempts, at) === false
  ) {
    process.stdout.write(`${getStillPendingMessage(context['opened']['connection']['remote']['configPath'])}\n`);

    return;
  }

  await clearFences(context);

  process.stdout.write(`Links, trackers and settings are back to ${formatLocalTime(new Date(at))}.\n`);

  return;
}

/**
 * CLI - Commands - Database Restore - Is Settled.
 *
 * Tells whether no unanswered rewind can still land: there is none, or there is exactly one
 * and its own marker is gone. With two or more, a rewind that landed erases the markers of
 * the others too, so none of them can be proven.
 *
 * @param {Cli_Commands_DatabaseRestore_IsSettled_Attempts} attempts - Attempts.
 *
 * @returns {Cli_Commands_DatabaseRestore_IsSettled_Returns}
 *
 * @since UNRELEASED
 */
function isSettled(attempts: Cli_Commands_DatabaseRestore_IsSettled_Attempts): Cli_Commands_DatabaseRestore_IsSettled_Returns {
  return (
    attempts.length === 0
    || (
      attempts.length === 1
      && attempts[0] !== undefined
      && attempts[0]['landed'] === true
    )
  );
}

/**
 * CLI - Commands - Database Restore - Mark Rewound.
 *
 * Step 4, the first batch after a rewind: sets the content flag again, marks the restore,
 * and writes a new restore generation, so older ETags stop matching. False means it failed.
 *
 * @param {Cli_Commands_DatabaseRestore_MarkRewound_Context}   context   - Context.
 * @param {Cli_Commands_DatabaseRestore_MarkRewound_RestoreId} restoreId - Restore id.
 *
 * @returns {Cli_Commands_DatabaseRestore_MarkRewound_Returns}
 *
 * @since UNRELEASED
 */
async function markRewound(context: Cli_Commands_DatabaseRestore_MarkRewound_Context, restoreId: Cli_Commands_DatabaseRestore_MarkRewound_RestoreId): Cli_Commands_DatabaseRestore_MarkRewound_Returns {
  try {
    await runStatements(context['opened']['connection']['remote'], context['opened']['content']['id'], [
      {
        sql: 'INSERT INTO meta (key, value) VALUES (\'content_writes_paused\', \'restore\') ON CONFLICT (key) DO UPDATE SET value = excluded.value',
        params: [],
      },
      {
        sql: 'INSERT INTO meta (key, value) VALUES (\'restored_for\', ?1) ON CONFLICT (key) DO UPDATE SET value = excluded.value',
        params: [restoreId],
      },
      {
        sql: 'INSERT INTO meta (key, value) VALUES (\'restore_generation\', ?1) ON CONFLICT (key) DO UPDATE SET value = excluded.value',
        params: [createRandomId()],
      },
    ]);
  } catch {
    Logger.warn(uncertainMessage);

    process.exitCode = 1;

    return false;
  }

  return true;
}

/**
 * CLI - Commands - Database Restore - Parse Pending.
 *
 * Reads the restore_pending record: the restore ID, the time to restore to, and when the
 * restore started. A record that can't be read still counts as pending.
 *
 * @param {Cli_Commands_DatabaseRestore_ParsePending_Value} value - Value.
 *
 * @returns {Cli_Commands_DatabaseRestore_ParsePending_Returns}
 *
 * @since UNRELEASED
 */
function parsePending(value: Cli_Commands_DatabaseRestore_ParsePending_Value): Cli_Commands_DatabaseRestore_ParsePending_Returns {
  if (value === undefined) {
    return undefined;
  }

  try {
    const parsed: Cli_Commands_DatabaseRestore_ParsePending_Parsed = JSON.parse(value);

    return {
      id: String(Reflect.get(Object(parsed), 'id') ?? ''),
      at: String(Reflect.get(Object(parsed), 'at') ?? ''),
      startedAt: String(Reflect.get(Object(parsed), 'startedAt') ?? ''),
    };
  } catch {
    return {
      id: '',
      at: '',
      startedAt: '',
    };
  }
}

/**
 * CLI - Commands - Database Restore - Parse Restore Time.
 *
 * Reads the --at time. ISO 8601 with an offset is used as written; a time without an
 * offset is read in the computer's local time zone.
 *
 * @param {Cli_Commands_DatabaseRestore_ParseRestoreTime_Value} value - Value.
 *
 * @returns {Cli_Commands_DatabaseRestore_ParseRestoreTime_Returns}
 *
 * @since UNRELEASED
 */
function parseRestoreTime(value: Cli_Commands_DatabaseRestore_ParseRestoreTime_Value): Cli_Commands_DatabaseRestore_ParseRestoreTime_Returns {
  const date: Cli_Commands_DatabaseRestore_ParseRestoreTime_Date = new Date(value);

  if (Number.isNaN(date.getTime()) === true) {
    throw new Error(`"${value}" isn't a time. Use a time like 2026-12-06T09:00-05:00.`);
  }

  return date;
}

/**
 * CLI - Commands - Database Restore - Read Lost Rewinds.
 *
 * Reads every Time Travel request of this restore that got no answer, oldest first. Each
 * wrote its own marker to the content database just before it was sent; a missing marker
 * means some rewind landed after it. An empty probe can no longer be proven either way.
 *
 * @param {Cli_Commands_DatabaseRestore_ReadLostRewinds_Context} context - Context.
 *
 * @returns {Cli_Commands_DatabaseRestore_ReadLostRewinds_Returns}
 *
 * @since UNRELEASED
 */
async function readLostRewinds(context: Cli_Commands_DatabaseRestore_ReadLostRewinds_Context): Cli_Commands_DatabaseRestore_ReadLostRewinds_Returns {
  const remote: Cli_Commands_DatabaseRestore_ReadLostRewinds_Remote = context['opened']['connection']['remote'];
  const sentValue: Cli_Commands_DatabaseRestore_ReadLostRewinds_SentValue = (await readDatabaseState(remote, context['opened']['auth']['id']))['meta']['restore_rewind_sent'];

  if (sentValue === undefined) {
    return [];
  }

  const contentMeta: Cli_Commands_DatabaseRestore_ReadLostRewinds_ContentMeta = (await readDatabaseState(remote, context['opened']['content']['id']))['meta'];
  let entries: Cli_Commands_DatabaseRestore_ReadLostRewinds_Entries = [];

  try {
    const parsed: Cli_Commands_DatabaseRestore_ReadLostRewinds_Parsed = JSON.parse(sentValue);

    entries = (Array.isArray(parsed) === true) ? parsed : [parsed];
  } catch {
    // An unreadable record proves nothing, so it counts as one request that may still land.
    entries = [{}];
  }

  return entries.map((entry) => {
    const probe: Cli_Commands_DatabaseRestore_ReadLostRewinds_Probe = String(Reflect.get(Object(entry), 'probe') ?? '');

    return {
      probe,
      sentAt: Number(Reflect.get(Object(entry), 'sentAt')),
      landed: probe !== '' && contentMeta[`rewind_probe:${probe}`] === undefined,
    };
  });
}

/**
 * CLI - Commands - Database Restore - Re Apply Migrations.
 *
 * Applies this CLI's content migrations again, because Time Travel rewinds the list of
 * applied migrations together with the schema.
 *
 * @param {Cli_Commands_DatabaseRestore_ReApplyMigrations_Context} context - Context.
 *
 * @returns {Cli_Commands_DatabaseRestore_ReApplyMigrations_Returns}
 *
 * @since UNRELEASED
 */
async function reApplyMigrations(context: Cli_Commands_DatabaseRestore_ReApplyMigrations_Context): Cli_Commands_DatabaseRestore_ReApplyMigrations_Returns {
  await renewLock(context['opened']['connection']['remote'], context['opened']['auth']['id'], context['operationId']);

  process.stdout.write('Applying migrations… ');

  try {
    migrate(context['opened']['connection']['remote']['accountId'], 'content', context['opened']['content']['name'], context['opened']['content']['id'], context['opened']['connection']['remote']['token']);
  } catch (error) {
    process.stdout.write('\n');

    throw error;
  }

  process.stdout.write('done.\n');

  await renewLock(context['opened']['connection']['remote'], context['opened']['auth']['id'], context['operationId']);

  return;
}

/**
 * CLI - Commands - Database Restore - Resume Restore.
 *
 * Picks up an unfinished restore. It finishes when the one unanswered rewind is shown to
 * have landed; otherwise it asks before rewinding again, naming every rewind still open.
 *
 * @param {Cli_Commands_DatabaseRestore_ResumeRestore_Context} context - Context.
 * @param {Cli_Commands_DatabaseRestore_ResumeRestore_Pending} pending - Pending.
 *
 * @returns {Cli_Commands_DatabaseRestore_ResumeRestore_Returns}
 *
 * @since UNRELEASED
 */
async function resumeRestore(context: Cli_Commands_DatabaseRestore_ResumeRestore_Context, pending: Cli_Commands_DatabaseRestore_ResumeRestore_Pending): Cli_Commands_DatabaseRestore_ResumeRestore_Returns {
  const contentState: Cli_Commands_DatabaseRestore_ResumeRestore_ContentState = await readDatabaseState(context['opened']['connection']['remote'], context['opened']['content']['id']);

  if (pending['id'] !== '' && contentState['meta']['restored_for'] === pending['id']) {
    await finishRestore(context, pending['at']);

    return;
  }

  const attempts: Cli_Commands_DatabaseRestore_ResumeRestore_Attempts = await readLostRewinds(context);

  // The only request that got no answer already rewound the data, so only its next batch is missing.
  if (attempts.length > 0 && isSettled(attempts) === true) {
    if (await markRewound(context, pending['id']) === true) {
      await finishRestore(context, pending['at']);
    }

    return;
  }

  const at: Cli_Commands_DatabaseRestore_ResumeRestore_At = formatLocalTime(new Date(pending['at']));

  for (const attempt of attempts) {
    process.stdout.write(`\n${describeLostRewind(attempt, pending['at'])}\n`);
  }

  process.stdout.write(`\nA restore to ${at} started at ${formatLocalTime(new Date(pending['startedAt']))} but didn't finish. Restoring again rewinds links, trackers and settings to ${at} again.\n`);

  if (await askToContinue() === false) {
    process.stdout.write(`${getStillPendingMessage(context['opened']['connection']['remote']['configPath'])}\n`);

    return;
  }

  await rewindAndFinish(context, pending);

  return;
}

/**
 * CLI - Commands - Database Restore - Rewind And Finish.
 *
 * Steps 2 to 6: pauses app edits, runs Time Travel, writes a new restore generation and the
 * restore marker in the first batch after the rewind, then finishes. An unknown outcome
 * leaves both fences up and says so.
 *
 * @param {Cli_Commands_DatabaseRestore_RewindAndFinish_Context} context - Context.
 * @param {Cli_Commands_DatabaseRestore_RewindAndFinish_Restore} restore - Restore.
 *
 * @returns {Cli_Commands_DatabaseRestore_RewindAndFinish_Returns}
 *
 * @since UNRELEASED
 */
async function rewindAndFinish(context: Cli_Commands_DatabaseRestore_RewindAndFinish_Context, restore: Cli_Commands_DatabaseRestore_RewindAndFinish_Restore): Cli_Commands_DatabaseRestore_RewindAndFinish_Returns {
  const remote: Cli_Commands_DatabaseRestore_RewindAndFinish_Remote = context['opened']['connection']['remote'];
  const contentId: Cli_Commands_DatabaseRestore_RewindAndFinish_ContentId = context['opened']['content']['id'];
  let outcome: Cli_Commands_DatabaseRestore_RewindAndFinish_Outcome = undefined;

  const probe: Cli_Commands_DatabaseRestore_RewindAndFinish_Probe = createRandomId();

  /* Step 2: the content flag refuses app edits with "This Worker is being restored." This attempt's own marker is written after the target time, so a rewind that lands erases it. */
  await runStatements(remote, contentId, [
    {
      sql: 'INSERT INTO meta (key, value) VALUES (\'content_writes_paused\', \'restore\') ON CONFLICT (key) DO UPDATE SET value = excluded.value',
      params: [],
    },
    {
      sql: 'INSERT INTO meta (key, value) VALUES (?1, \'1\') ON CONFLICT (key) DO UPDATE SET value = excluded.value',
      params: [`rewind_probe:${probe}`],
    },
  ]);

  await renewLock(remote, context['opened']['auth']['id'], context['operationId']);

  // Appended, never overwritten: an earlier request that got no answer may still land.
  const earlier: Cli_Commands_DatabaseRestore_RewindAndFinish_Earlier = await readLostRewinds(context);

  await writeLostRewinds(context, [
    ...earlier,
    {
      probe,
      sentAt: await readDatabaseClock(remote, context['opened']['auth']['id']),
      landed: false,
    },
  ]);

  /* Step 3: Time Travel. */
  process.stdout.write('Restoring… ');

  try {
    outcome = await CloudflareClient.restoreD1Database(remote['token'], remote['accountId'], contentId, restore['at']);
  } catch {
    process.stdout.write('\n');

    Logger.warn(uncertainMessage);

    process.exitCode = 1;

    return;
  }

  // A definite answer settles this request only, so it leaves the list; earlier ones stay.
  await writeLostRewinds(context, (outcome['status'] === 'rejected') ? earlier : earlier.map((attempt) => ({
    ...attempt,

    // This rewind erased their markers, so they can no longer be proven either way.
    probe: '',
  })));

  if (outcome['status'] === 'rejected') {
    process.stdout.write('\n');

    // Nothing was rewound, so the fences come down only when no earlier request can still land.
    if (earlier.length === 0) {
      await clearFences(context);
    } else {
      process.stdout.write(`${getStillPendingMessage(context['opened']['connection']['remote']['configPath'])}\n`);
    }

    throw new Error(`Cloudflare couldn't restore the database: ${outcome['details'] ?? 'no details'}`);
  }

  process.stdout.write('done.\n');

  /* Step 4: the first batch after the rewind. */
  if (await markRewound(context, restore['id']) === false) {
    return;
  }

  await finishRestore(context, restore['at']);

  return;
}

/**
 * CLI - Commands - Database Restore - Write Lost Rewinds.
 *
 * Saves the list of Time Travel requests that got no answer in the auth database, which
 * Time Travel never touches, under the Worker lock. An empty list removes the record.
 *
 * @param {Cli_Commands_DatabaseRestore_WriteLostRewinds_Context}  context  - Context.
 * @param {Cli_Commands_DatabaseRestore_WriteLostRewinds_Attempts} attempts - Attempts.
 *
 * @returns {Cli_Commands_DatabaseRestore_WriteLostRewinds_Returns}
 *
 * @since UNRELEASED
 */
async function writeLostRewinds(context: Cli_Commands_DatabaseRestore_WriteLostRewinds_Context, attempts: Cli_Commands_DatabaseRestore_WriteLostRewinds_Attempts): Cli_Commands_DatabaseRestore_WriteLostRewinds_Returns {
  await writeFencedMeta(context['opened']['connection']['remote'], context['opened']['auth']['id'], context['operationId'], 'restore_rewind_sent', (attempts.length === 0) ? undefined : JSON.stringify(attempts.map((attempt) => ({
    probe: attempt['probe'],
    sentAt: attempt['sentAt'],
  }))));

  return;
}

export {
  restoreDatabase,
};
