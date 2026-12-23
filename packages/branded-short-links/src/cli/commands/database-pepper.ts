import { dirname, resolve } from 'node:path';

import { Logger } from '@cbnventures/nova/toolkit';
import prompts from 'prompts';

import { Runner as CloudflareClient } from '../../lib/cloudflare.js';
import { getKeyHint } from '../../lib/key-hint.js';
import { Runner as WorkerSessionClient } from '../../lib/worker-session.js';
import { buildAddWorkerUrl, generateAccessKey, normalizeAccessUsername } from './access.js';
import { restoreConfigBackup } from './config-io.js';
import {
  formatCliAccessLine,
  pickCliTokenName,
  readCliAccess,
  saveCliAccess,
} from './database-cli-access.js';
import {
  createPepper,
  createRandomId,
  fenceLostWrite,
  getChanges,
  getRows,
  hashWithPepper,
  isDatabaseUpdateError,
  lockFence,
  pepperCheckLabel,
  releaseLock,
  renewLock,
  runStatements,
  takeLock,
} from './database-remote.js';
import {
  askToContinue,
  buildAdminNameQuestion,
  nonInteractiveMessage,
  openDatabaseMode,
  pepperEnvKey,
} from './database.js';
import { requirePublicHost } from './deploy.js';
import { readEnvValue, writeEnvValue } from './env-file.js';
import { isInteractiveTerminal, printFreshStartBlock } from './key-output.js';

import type {
  Cli_Commands_DatabasePepper_BackoffWaits,
  Cli_Commands_DatabasePepper_CheckNewAdmin_Attempt,
  Cli_Commands_DatabasePepper_CheckNewAdmin_Host,
  Cli_Commands_DatabasePepper_CheckNewAdmin_Key,
  Cli_Commands_DatabasePepper_CheckNewAdmin_Name,
  Cli_Commands_DatabasePepper_CheckNewAdmin_Returns,
  Cli_Commands_DatabasePepper_CheckNewAdmin_Wait,
  Cli_Commands_DatabasePepper_RotateDatabasePepper_Admin,
  Cli_Commands_DatabasePepper_RotateDatabasePepper_AdminAnswer,
  Cli_Commands_DatabasePepper_RotateDatabasePepper_BackupPath,
  Cli_Commands_DatabasePepper_RotateDatabasePepper_BatchError,
  Cli_Commands_DatabasePepper_RotateDatabasePepper_Checked,
  Cli_Commands_DatabasePepper_RotateDatabasePepper_CliToken,
  Cli_Commands_DatabasePepper_RotateDatabasePepper_Committed,
  Cli_Commands_DatabasePepper_RotateDatabasePepper_ConfigPath,
  Cli_Commands_DatabasePepper_RotateDatabasePepper_Fenced,
  Cli_Commands_DatabasePepper_RotateDatabasePepper_Now,
  Cli_Commands_DatabasePepper_RotateDatabasePepper_OldPepper,
  Cli_Commands_DatabasePepper_RotateDatabasePepper_Opened,
  Cli_Commands_DatabasePepper_RotateDatabasePepper_OperationId,
  Cli_Commands_DatabasePepper_RotateDatabasePepper_Pepper,
  Cli_Commands_DatabasePepper_RotateDatabasePepper_Remote,
  Cli_Commands_DatabasePepper_RotateDatabasePepper_Results,
  Cli_Commands_DatabasePepper_RotateDatabasePepper_Returns,
  Cli_Commands_DatabasePepper_RotateDatabasePepper_StoredCheck,
  Cli_Commands_DatabasePepper_RotateDatabasePepper_StoredCliAccess,
  Cli_Commands_DatabasePepper_RotateDatabasePepper_Uploaded,
} from '../../types/cli/commands/database-pepper.d.ts';

/**
 * CLI - Commands - Database Pepper - Backoff Waits.
 *
 * Data centers pick up a new Worker secret gradually, so the new Admin token is checked
 * again after each of these waits, about one minute in total.
 *
 * @since UNRELEASED
 */
const backoffWaits: Cli_Commands_DatabasePepper_BackoffWaits = [
  2000,
  4000,
  8000,
  16000,
  30000,
];

/**
 * CLI - Commands - Database Pepper - Rotate Database Pepper.
 *
 * Fresh start: a new pepper in .env and terminal key in config.json, then one fenced batch
 * that deletes every token, adds a new Admin and the terminal's own token by name, and
 * writes pepper_check, then the Worker secret. Links, trackers, settings and clicks stay.
 *
 * @param {Cli_Commands_DatabasePepper_RotateDatabasePepper_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Commands_DatabasePepper_RotateDatabasePepper_Returns}
 *
 * @since UNRELEASED
 */
async function rotateDatabasePepper(configPath: Cli_Commands_DatabasePepper_RotateDatabasePepper_ConfigPath): Cli_Commands_DatabasePepper_RotateDatabasePepper_Returns {
  if (isInteractiveTerminal() === false) {
    throw new Error(nonInteractiveMessage);
  }

  const opened: Cli_Commands_DatabasePepper_RotateDatabasePepper_Opened = await openDatabaseMode(configPath, true);
  const remote: Cli_Commands_DatabasePepper_RotateDatabasePepper_Remote = opened['connection']['remote'];

  process.stdout.write('\nEvery app signed in to this Worker will lose access, including this one\'s other devices. You\'ll get one new Admin QR code; re-create other access tokens in the app.\n');

  if (await askToContinue() === false) {
    return;
  }

  // Every token is deleted, so only the terminal's own token, which keeps its name, takes one.
  const storedCliAccess: Cli_Commands_DatabasePepper_RotateDatabasePepper_StoredCliAccess = readCliAccess(configPath);
  const adminAnswer: Cli_Commands_DatabasePepper_RotateDatabasePepper_AdminAnswer = await prompts(buildAdminNameQuestion((storedCliAccess === undefined) ? [] : [storedCliAccess['name']]));

  if (typeof adminAnswer['adminName'] !== 'string') {
    return;
  }

  const admin: Cli_Commands_DatabasePepper_RotateDatabasePepper_Admin = {
    id: createRandomId(),
    name: normalizeAccessUsername(adminAnswer['adminName']),
    key: generateAccessKey(),
  };
  const cliToken: Cli_Commands_DatabasePepper_RotateDatabasePepper_CliToken = {
    id: createRandomId(),
    name: (storedCliAccess === undefined) ? pickCliTokenName([admin['name']]) : storedCliAccess['name'],
    key: generateAccessKey(),
  };
  let operationId: Cli_Commands_DatabasePepper_RotateDatabasePepper_OperationId = createRandomId();

  /* Step 1: the Worker lock. */
  await takeLock(remote, opened['auth']['id'], operationId);

  try {
    /* Step 2: a fresh pepper, written to .env atomically before anything else uses it. */
    const pepper: Cli_Commands_DatabasePepper_RotateDatabasePepper_Pepper = createPepper();
    const oldPepper: Cli_Commands_DatabasePepper_RotateDatabasePepper_OldPepper = readEnvValue(pepperEnvKey, dirname(resolve(configPath)));
    const now: Cli_Commands_DatabasePepper_RotateDatabasePepper_Now = new Date().toISOString();

    writeEnvValue(pepperEnvKey, pepper, dirname(resolve(configPath)));

    // The terminal's new key is on disk, after a backup, before the Worker can accept it.
    const backupPath: Cli_Commands_DatabasePepper_RotateDatabasePepper_BackupPath = saveCliAccess(configPath, {
      name: cliToken['name'],
      key: cliToken['key'],
    });

    /* Step 3: one fenced batch, so a run that lost the lock changes nothing. */
    process.stdout.write('Replacing access tokens… ');

    let batchError: Cli_Commands_DatabasePepper_RotateDatabasePepper_BatchError = undefined;
    let committed: Cli_Commands_DatabasePepper_RotateDatabasePepper_Committed = false;

    try {
      const results: Cli_Commands_DatabasePepper_RotateDatabasePepper_Results = await runStatements(remote, opened['auth']['id'], [
        {
          sql: `DELETE FROM tokens WHERE ${lockFence(1)}`,
          params: [operationId],
        },
        {
          sql: `INSERT INTO tokens (id, name, role, key_hash, created_at, key_hint) SELECT ?2, ?3, 'admin', ?4, ?5, NULLIF(?6, '') WHERE ${lockFence(1)}`,
          params: [
            operationId,
            admin['id'],
            admin['name'],
            hashWithPepper(pepper, admin['key']),
            now,
            getKeyHint(admin['key']) ?? '',
          ],
        },
        {
          sql: `INSERT INTO tokens (id, name, role, key_hash, created_at, kind, key_hint) SELECT ?2, ?3, 'admin', ?4, ?5, 'cli', NULLIF(?6, '') WHERE ${lockFence(1)}`,
          params: [
            operationId,
            cliToken['id'],
            cliToken['name'],
            hashWithPepper(pepper, cliToken['key']),
            now,
            getKeyHint(cliToken['key']) ?? '',
          ],
        },
        {
          sql: `INSERT INTO meta (key, value) SELECT 'pepper_check', ?2 WHERE ${lockFence(1)} ON CONFLICT (key) DO UPDATE SET value = excluded.value`,
          params: [
            operationId,
            hashWithPepper(pepper, pepperCheckLabel),
          ],
        },
      ]);

      // The pepper_check write is fenced like the rest of the batch, so its row count says whether it all ran.
      committed = getChanges(results, 3) > 0;
    } catch (error) {
      batchError = error;
    }

    // An answer that never arrived is settled by fencing the batch out and reading pepper_check back.
    if (batchError !== undefined) {
      let fenced: Cli_Commands_DatabasePepper_RotateDatabasePepper_Fenced = undefined;

      try {
        fenced = await fenceLostWrite(remote, opened['auth']['id'], operationId, [{
          sql: 'SELECT value FROM meta WHERE key = \'pepper_check\'',
          params: [],
        }]);
      } catch {
        process.stdout.write('\n');

        throw new Error('Couldn\'t confirm whether the access tokens were replaced, so old access keys may no longer work. Run the same command again to finish.');
      }

      if (fenced['held'] === true) {
        operationId = fenced['operationId'];
      }

      const storedCheck: Cli_Commands_DatabasePepper_RotateDatabasePepper_StoredCheck = getRows(fenced['results'], 0)[0];

      committed = storedCheck !== undefined && String(storedCheck['value']) === hashWithPepper(pepper, pepperCheckLabel);
    }

    if (committed === false) {
      process.stdout.write('\n');

      restoreConfigBackup(configPath, backupPath);

      if (oldPepper !== undefined) {
        writeEnvValue(pepperEnvKey, oldPepper, dirname(resolve(configPath)));
      }

      if (batchError === undefined) {
        // Nothing ran because the fence failed: the lock was lost to another run.
        throw new Error('Another change took over. Run the command again.');
      }

      // A database that bsl deploy hasn't updated refuses the batch every time, so say so.
      if (batchError instanceof Error && isDatabaseUpdateError(batchError) === true) {
        throw batchError;
      }

      throw new Error('The pepper change didn\'t finish, and nothing changed on the Worker. Old access keys still work.');
    }

    await renewLock(remote, opened['auth']['id'], operationId);

    process.stdout.write('done.\n');

    /* Step 4: the Worker secret. The upload can't be fenced, so the lock is checked right after it. */
    process.stdout.write('Uploading a new key secret… ');

    let uploaded: Cli_Commands_DatabasePepper_RotateDatabasePepper_Uploaded = false;

    try {
      uploaded = (await CloudflareClient.putWorkerSecret(remote['token'], remote['accountId'], opened['settings']['worker_name'], pepperEnvKey, pepper)) !== 'missing_worker';
    } catch {
      uploaded = false;
    }

    if (uploaded === false) {
      process.stdout.write('\n');

      throw new Error('The new pepper couldn\'t be uploaded, so no access key works right now. Run the same command again.');
    }

    try {
      await renewLock(remote, opened['auth']['id'], operationId);
    } catch {
      process.stdout.write('\n');

      throw new Error('Another change took over. Run the command again.');
    }

    process.stdout.write('done.\n');

    /* Step 5: an auth-only session probe, retried while data centers pick up the secret. */
    process.stdout.write('Checking the new Admin token… ');

    const checked: Cli_Commands_DatabasePepper_RotateDatabasePepper_Checked = await checkNewAdmin(requirePublicHost(opened['connection']['target']), admin['name'], admin['key'], 0);

    process.stdout.write((checked === true) ? 'done.\n' : '\n');

    Logger.info(formatCliAccessLine(cliToken['name']));

    /* Step 6: the one QR code. */
    process.stdout.write('\n');

    printFreshStartBlock(admin['name'], buildAddWorkerUrl(requirePublicHost(opened['connection']['target']), admin['name'], admin['key']), checked, configPath);
  } finally {
    await releaseLock(remote, opened['auth']['id'], operationId);
  }

  return;
}

/**
 * CLI - Commands - Database Pepper - Check New Admin.
 *
 * Asks the Worker's session route whether the new key signs in as this Admin. A failed
 * check waits for the next backoff step and tries again, until the steps run out.
 *
 * @param {Cli_Commands_DatabasePepper_CheckNewAdmin_Host}       host       - Host.
 * @param {Cli_Commands_DatabasePepper_CheckNewAdmin_Name}       name       - Name.
 * @param {Cli_Commands_DatabasePepper_CheckNewAdmin_Key}        key        - Key.
 * @param {Cli_Commands_DatabasePepper_CheckNewAdmin_Attempt}    attempt    - Attempt.
 *
 * @returns {Cli_Commands_DatabasePepper_CheckNewAdmin_Returns}
 *
 * @since UNRELEASED
 */
async function checkNewAdmin(host: Cli_Commands_DatabasePepper_CheckNewAdmin_Host, name: Cli_Commands_DatabasePepper_CheckNewAdmin_Name, key: Cli_Commands_DatabasePepper_CheckNewAdmin_Key, attempt: Cli_Commands_DatabasePepper_CheckNewAdmin_Attempt): Cli_Commands_DatabasePepper_CheckNewAdmin_Returns {
  if (await WorkerSessionClient.checkAdminSession(host, name, key) === true) {
    return true;
  }

  const wait: Cli_Commands_DatabasePepper_CheckNewAdmin_Wait = backoffWaits[attempt];

  if (wait === undefined) {
    return false;
  }

  await WorkerSessionClient.wait(wait);

  return checkNewAdmin(host, name, key, attempt + 1);
}

export {
  rotateDatabasePepper,
};
