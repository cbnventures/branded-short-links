import { randomBytes } from 'node:crypto';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';

import { Bootstrap } from '@cbnventures/nova/toolkit';

import { parseEnvLine } from '../../lib/env-line.js';
import { APP_NAME, DEFAULT_WORKER_FOLDER } from '../../lib/item.js';
import { envFileLineBreakPattern } from '../../lib/regex.js';
import { setTrackedEnvValue, sweepStaleTempFiles } from './config-io.js';

import type {
  Cli_Commands_EnvFile_GetEnvFilePath_ConfigDir,
  Cli_Commands_EnvFile_GetEnvFilePath_Returns,
  Cli_Commands_EnvFile_ReadEnvFileValue_Entry,
  Cli_Commands_EnvFile_ReadEnvFileValue_EnvFilePath,
  Cli_Commands_EnvFile_ReadEnvFileValue_Key,
  Cli_Commands_EnvFile_ReadEnvFileValue_Returns,
  Cli_Commands_EnvFile_ReadEnvValue_ConfigDir,
  Cli_Commands_EnvFile_ReadEnvValue_EnvFilePath,
  Cli_Commands_EnvFile_ReadEnvValue_FallbackEnvironmentValue,
  Cli_Commands_EnvFile_ReadEnvValue_FileValue,
  Cli_Commands_EnvFile_ReadEnvValue_Key,
  Cli_Commands_EnvFile_ReadEnvValue_Returns,
  Cli_Commands_EnvFile_WarnAboutSharedRootKey_EnvFilePath,
  Cli_Commands_EnvFile_WarnAboutSharedRootKey_Key,
  Cli_Commands_EnvFile_WarnAboutSharedRootKey_Returns,
  Cli_Commands_EnvFile_WarnAboutSharedRootKey_SharedEnvPath,
  Cli_Commands_EnvFile_WarnAboutSharedRootKey_WarningKey,
  Cli_Commands_EnvFile_WarnedSharedRootKeys,
  Cli_Commands_EnvFile_WriteEnvValue_ConfigDir,
  Cli_Commands_EnvFile_WriteEnvValue_Content,
  Cli_Commands_EnvFile_WriteEnvValue_EnvFilePath,
  Cli_Commands_EnvFile_WriteEnvValue_ExistingLines,
  Cli_Commands_EnvFile_WriteEnvValue_KeptLines,
  Cli_Commands_EnvFile_WriteEnvValue_Key,
  Cli_Commands_EnvFile_WriteEnvValue_Returns,
  Cli_Commands_EnvFile_WriteEnvValue_TemporaryPath,
  Cli_Commands_EnvFile_WriteEnvValue_Value,
} from '../../types/cli/commands/env-file.d.ts';

/**
 * CLI - Commands - Env File - Get Env File Path.
 *
 * The .env file in the folder of the active config.json. Every caller passes that
 * folder, so no .env is ever read from or written to a folder the user didn't pick.
 *
 * @param {Cli_Commands_EnvFile_GetEnvFilePath_ConfigDir} configDir - Config dir.
 *
 * @returns {Cli_Commands_EnvFile_GetEnvFilePath_Returns}
 *
 * @since UNRELEASED
 */
function getEnvFilePath(configDir: Cli_Commands_EnvFile_GetEnvFilePath_ConfigDir): Cli_Commands_EnvFile_GetEnvFilePath_Returns {
  return resolve(configDir, '.env');
}

/**
 * CLI - Commands - Env File - Read Env File Value.
 *
 * Reads one value from a single .env file, parsed the same way Nova's Bootstrap.loadEnv
 * parses it, or undefined when the file or the key is missing or the value is empty.
 * The first valid line with the key wins.
 *
 * @param {Cli_Commands_EnvFile_ReadEnvFileValue_EnvFilePath} envFilePath - Env file path.
 * @param {Cli_Commands_EnvFile_ReadEnvFileValue_Key}         key         - Key.
 *
 * @returns {Cli_Commands_EnvFile_ReadEnvFileValue_Returns}
 *
 * @since UNRELEASED
 */
function readEnvFileValue(
  envFilePath: Cli_Commands_EnvFile_ReadEnvFileValue_EnvFilePath,
  key: Cli_Commands_EnvFile_ReadEnvFileValue_Key,
): Cli_Commands_EnvFile_ReadEnvFileValue_Returns {
  if (existsSync(envFilePath) === false) {
    return undefined;
  }

  // The first valid line with the key wins, so this reads the value Bootstrap.loadEnv sets.
  for (const line of readFileSync(envFilePath, 'utf-8').split(envFileLineBreakPattern)) {
    const entry: Cli_Commands_EnvFile_ReadEnvFileValue_Entry = parseEnvLine(line);

    if (entry === undefined || entry['key'] !== key) {
      continue;
    }

    // A value of only spaces is kept, as Bootstrap.loadEnv keeps it.
    return (entry['value'] !== '') ? entry['value'] : undefined;
  }

  return undefined;
}

/**
 * CLI - Commands - Env File - Warned Shared Root Keys.
 *
 * Keys already reported by warnAboutSharedRootKey in this process, so a command
 * that reads the same key several times warns once.
 *
 * @since UNRELEASED
 */
const warnedSharedRootKeys: Cli_Commands_EnvFile_WarnedSharedRootKeys = new Set();

/**
 * CLI - Commands - Env File - Warn About Shared Root Key.
 *
 * Writes one line to stderr when a key missing from the active .env is still in the
 * shared root .env, which is no longer read for a worker, so the user can move it.
 *
 * @param {Cli_Commands_EnvFile_WarnAboutSharedRootKey_EnvFilePath} envFilePath - Env file path.
 * @param {Cli_Commands_EnvFile_WarnAboutSharedRootKey_Key}         key         - Key.
 *
 * @returns {Cli_Commands_EnvFile_WarnAboutSharedRootKey_Returns}
 *
 * @since UNRELEASED
 */
function warnAboutSharedRootKey(
  envFilePath: Cli_Commands_EnvFile_WarnAboutSharedRootKey_EnvFilePath,
  key: Cli_Commands_EnvFile_WarnAboutSharedRootKey_Key,
): Cli_Commands_EnvFile_WarnAboutSharedRootKey_Returns {
  let sharedEnvPath: Cli_Commands_EnvFile_WarnAboutSharedRootKey_SharedEnvPath = '';

  try {
    sharedEnvPath = join(dirname(Bootstrap.getConfigSubdirPath(APP_NAME, DEFAULT_WORKER_FOLDER)), '.env');
  } catch {
    return;
  }

  const warningKey: Cli_Commands_EnvFile_WarnAboutSharedRootKey_WarningKey = `${envFilePath}\0${key}`;

  if (
    resolve(sharedEnvPath) === resolve(envFilePath)
    || warnedSharedRootKeys.has(warningKey) === true
    || readEnvFileValue(sharedEnvPath, key) === undefined
  ) {
    return;
  }

  warnedSharedRootKeys.add(warningKey);

  // stderr keeps command output (such as notifier list) clean for scripts.
  process.stderr.write(`${key} is in "${sharedEnvPath}", which isn't read for this Worker anymore. Move it into "${envFilePath}".\n`);

  return;
}

/**
 * CLI - Commands - Env File - Read Env Value.
 *
 * Reads one value from the .env beside the active config.json, and only then from
 * the shell environment, or undefined when absent. No other .env file is read.
 *
 * @param {Cli_Commands_EnvFile_ReadEnvValue_Key}       key       - Key.
 * @param {Cli_Commands_EnvFile_ReadEnvValue_ConfigDir} configDir - Config dir.
 *
 * @returns {Cli_Commands_EnvFile_ReadEnvValue_Returns}
 *
 * @since UNRELEASED
 */
function readEnvValue(
  key: Cli_Commands_EnvFile_ReadEnvValue_Key,
  configDir: Cli_Commands_EnvFile_ReadEnvValue_ConfigDir,
): Cli_Commands_EnvFile_ReadEnvValue_Returns {
  const envFilePath: Cli_Commands_EnvFile_ReadEnvValue_EnvFilePath = getEnvFilePath(configDir);
  const fileValue: Cli_Commands_EnvFile_ReadEnvValue_FileValue = readEnvFileValue(envFilePath, key);

  if (fileValue !== undefined) {
    return fileValue;
  }

  warnAboutSharedRootKey(envFilePath, key);

  const fallbackEnvironmentValue: Cli_Commands_EnvFile_ReadEnvValue_FallbackEnvironmentValue = process.env[key];

  return (fallbackEnvironmentValue !== undefined && fallbackEnvironmentValue !== '') ? fallbackEnvironmentValue : undefined;
}

/**
 * CLI - Commands - Env File - Write Env Value.
 *
 * Sets one value in the .env beside the active config.json, replacing its line or
 * adding one. The file is written to a temporary file beside it with 0600 mode
 * and renamed into place, so it is never half-written.
 *
 * @param {Cli_Commands_EnvFile_WriteEnvValue_Key}       key       - Key.
 * @param {Cli_Commands_EnvFile_WriteEnvValue_Value}     value     - Value.
 * @param {Cli_Commands_EnvFile_WriteEnvValue_ConfigDir} configDir - Config dir.
 *
 * @returns {Cli_Commands_EnvFile_WriteEnvValue_Returns}
 *
 * @since UNRELEASED
 */
function writeEnvValue(
  key: Cli_Commands_EnvFile_WriteEnvValue_Key,
  value: Cli_Commands_EnvFile_WriteEnvValue_Value,
  configDir: Cli_Commands_EnvFile_WriteEnvValue_ConfigDir,
): Cli_Commands_EnvFile_WriteEnvValue_Returns {
  const envFilePath: Cli_Commands_EnvFile_WriteEnvValue_EnvFilePath = getEnvFilePath(configDir);

  mkdirSync(dirname(envFilePath), { recursive: true });

  sweepStaleTempFiles(dirname(envFilePath));

  const existingLines: Cli_Commands_EnvFile_WriteEnvValue_ExistingLines = (existsSync(envFilePath) === true) ? readFileSync(envFilePath, 'utf-8').split('\n') : [];
  const keptLines: Cli_Commands_EnvFile_WriteEnvValue_KeptLines = existingLines.filter((line) => line.trim().startsWith(`${key}=`) === false);

  while (keptLines['length'] > 0 && (keptLines[keptLines['length'] - 1] ?? '').trim() === '') {
    keptLines.pop();
  }

  const content: Cli_Commands_EnvFile_WriteEnvValue_Content = [
    ...keptLines,
    `${key}=${value}`,
    '',
  ].join('\n');
  const temporaryPath: Cli_Commands_EnvFile_WriteEnvValue_TemporaryPath = join(dirname(envFilePath), `.env.${randomBytes(6).toString('hex')}.tmp`);

  try {
    writeFileSync(temporaryPath, content, {
      mode: parseInt('600', 8),
      flag: 'wx',
    });

    chmodSync(temporaryPath, parseInt('600', 8));

    renameSync(temporaryPath, envFilePath);
  } catch (error) {
    rmSync(temporaryPath, { force: true });

    throw error;
  }

  setTrackedEnvValue(key, value);

  return;
}

export {
  getEnvFilePath,
  readEnvValue,
  writeEnvValue,
};
