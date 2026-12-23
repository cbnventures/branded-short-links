import { Buffer } from 'node:buffer';
import { randomBytes } from 'node:crypto';

import chalk from 'chalk';
import { encode, renderUnicode } from 'uqr';

import { getKeyHint } from '../../lib/key-hint.js';
import { appAccessUsernamePattern } from '../../lib/regex.js';
import { configSchema } from '../../lib/schema.js';
import { loadConfig, saveConfig } from './config-io.js';

import type {
  Cli_Commands_Access_AddAccessUser_AccessKey,
  Cli_Commands_Access_AddAccessUser_Config,
  Cli_Commands_Access_AddAccessUser_ConfigPath,
  Cli_Commands_Access_AddAccessUser_NormalizedUsername,
  Cli_Commands_Access_AddAccessUser_Returns,
  Cli_Commands_Access_AddAccessUser_User,
  Cli_Commands_Access_AddAccessUser_Username,
  Cli_Commands_Access_AddAccessUser_Users,
  Cli_Commands_Access_BuildAddWorkerUrl_AccessKey,
  Cli_Commands_Access_BuildAddWorkerUrl_EncodedAccessKey,
  Cli_Commands_Access_BuildAddWorkerUrl_EncodedHost,
  Cli_Commands_Access_BuildAddWorkerUrl_EncodedUsername,
  Cli_Commands_Access_BuildAddWorkerUrl_Host,
  Cli_Commands_Access_BuildAddWorkerUrl_Returns,
  Cli_Commands_Access_BuildAddWorkerUrl_Username,
  Cli_Commands_Access_CheckAccessKeyFormat_Format,
  Cli_Commands_Access_CheckAccessKeyFormat_Returns,
  Cli_Commands_Access_GenerateAccessKey_RandomValue,
  Cli_Commands_Access_GenerateAccessKey_Returns,
  Cli_Commands_Access_GetAddWorkerHost_Config,
  Cli_Commands_Access_GetAddWorkerHost_ConfigPath,
  Cli_Commands_Access_GetAddWorkerHost_DeployModule,
  Cli_Commands_Access_GetAddWorkerHost_Interactive,
  Cli_Commands_Access_GetAddWorkerHost_Returns,
  Cli_Commands_Access_GetAddWorkerUrl_Config,
  Cli_Commands_Access_GetAddWorkerUrl_ConfigPath,
  Cli_Commands_Access_GetAddWorkerUrl_Interactive,
  Cli_Commands_Access_GetAddWorkerUrl_NormalizedUsername,
  Cli_Commands_Access_GetAddWorkerUrl_PublicHost,
  Cli_Commands_Access_GetAddWorkerUrl_Returns,
  Cli_Commands_Access_GetAddWorkerUrl_User,
  Cli_Commands_Access_GetAddWorkerUrl_Username,
  Cli_Commands_Access_GetAddWorkerUrl_Users,
  Cli_Commands_Access_ListAccessUsers_Config,
  Cli_Commands_Access_ListAccessUsers_ConfigPath,
  Cli_Commands_Access_ListAccessUsers_KeyHint,
  Cli_Commands_Access_ListAccessUsers_Returns,
  Cli_Commands_Access_ListAccessUsers_Users,
  Cli_Commands_Access_NormalizeAccessUsername_NormalizedUsername,
  Cli_Commands_Access_NormalizeAccessUsername_Returns,
  Cli_Commands_Access_NormalizeAccessUsername_Username,
  Cli_Commands_Access_PrintAddWorkerQrCode_AddWorkerUrl,
  Cli_Commands_Access_PrintAddWorkerQrCode_Lines,
  Cli_Commands_Access_PrintAddWorkerQrCode_Output,
  Cli_Commands_Access_PrintAddWorkerQrCode_QrCode,
  Cli_Commands_Access_PrintAddWorkerQrCode_Returns,
  Cli_Commands_Access_RemoveAccessUser_AppAccess,
  Cli_Commands_Access_RemoveAccessUser_Config,
  Cli_Commands_Access_RemoveAccessUser_ConfigPath,
  Cli_Commands_Access_RemoveAccessUser_Filtered,
  Cli_Commands_Access_RemoveAccessUser_NormalizedUsername,
  Cli_Commands_Access_RemoveAccessUser_Returns,
  Cli_Commands_Access_RemoveAccessUser_Username,
  Cli_Commands_Access_RenderAddWorkerQrCode_AddWorkerUrl,
  Cli_Commands_Access_RenderAddWorkerQrCode_Cells,
  Cli_Commands_Access_RenderAddWorkerQrCode_Lines,
  Cli_Commands_Access_RenderAddWorkerQrCode_QrCode,
  Cli_Commands_Access_RenderAddWorkerQrCode_Returns,
  Cli_Commands_Access_RotateAccessKey_AccessKey,
  Cli_Commands_Access_RotateAccessKey_AppAccess,
  Cli_Commands_Access_RotateAccessKey_Config,
  Cli_Commands_Access_RotateAccessKey_ConfigPath,
  Cli_Commands_Access_RotateAccessKey_NormalizedUsername,
  Cli_Commands_Access_RotateAccessKey_Returns,
  Cli_Commands_Access_RotateAccessKey_User,
  Cli_Commands_Access_RotateAccessKey_UserIndex,
  Cli_Commands_Access_RotateAccessKey_Username,
} from '../../types/cli/commands/access.d.ts';

/**
 * CLI - Commands - Access - Normalize Access Username.
 *
 * Trims and lowercases an app-access username before validating its portable
 * ASCII representation.
 *
 * @param {Cli_Commands_Access_NormalizeAccessUsername_Username} username - Username.
 *
 * @returns {Cli_Commands_Access_NormalizeAccessUsername_Returns}
 *
 * @since 2.1.0
 */
function normalizeAccessUsername(username: Cli_Commands_Access_NormalizeAccessUsername_Username): Cli_Commands_Access_NormalizeAccessUsername_Returns {
  const normalizedUsername: Cli_Commands_Access_NormalizeAccessUsername_NormalizedUsername = username.trim().toLowerCase();

  if (appAccessUsernamePattern.test(normalizedUsername) === false) {
    throw new Error('Username must be 1-64 lowercase letters, digits, periods, underscores, or hyphens.');
  }

  return normalizedUsername;
}

/**
 * CLI - Commands - Access - Check Access Key Format.
 *
 * Short access-key formats were removed. A script that still passes --format random
 * keeps working; memorable, compact or any other value stops before anything changes.
 *
 * @param {Cli_Commands_Access_CheckAccessKeyFormat_Format} format - Format.
 *
 * @returns {Cli_Commands_Access_CheckAccessKeyFormat_Returns}
 *
 * @since UNRELEASED
 */
function checkAccessKeyFormat(format: Cli_Commands_Access_CheckAccessKeyFormat_Format): Cli_Commands_Access_CheckAccessKeyFormat_Returns {
  if (format !== undefined && format !== 'random') {
    throw new Error('Short access-key formats were removed. New keys always use the bsl_ format.');
  }

  return;
}

/**
 * CLI - Commands - Access - Generate Access Key.
 *
 * Generates a new access key: bsl_ and 32 random bytes in base64url, 47 characters.
 * It is the only format new keys use.
 *
 * @returns {Cli_Commands_Access_GenerateAccessKey_Returns}
 *
 * @since 2.1.0
 */
function generateAccessKey(): Cli_Commands_Access_GenerateAccessKey_Returns {
  const randomValue: Cli_Commands_Access_GenerateAccessKey_RandomValue = Buffer.from(randomBytes(32)).toString('base64url');

  return `bsl_${randomValue}`;
}

/**
 * CLI - Commands - Access - Add Access User.
 *
 * Adds a normalized username with a newly generated access key to the config
 * and returns the generated credential for display.
 *
 * @param {Cli_Commands_Access_AddAccessUser_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_Access_AddAccessUser_Username}   username   - Username.
 *
 * @returns {Cli_Commands_Access_AddAccessUser_Returns}
 *
 * @since 2.1.0
 */
function addAccessUser(configPath: Cli_Commands_Access_AddAccessUser_ConfigPath, username: Cli_Commands_Access_AddAccessUser_Username): Cli_Commands_Access_AddAccessUser_Returns {
  const config: Cli_Commands_Access_AddAccessUser_Config = configSchema.parse(loadConfig(configPath));
  const normalizedUsername: Cli_Commands_Access_AddAccessUser_NormalizedUsername = normalizeAccessUsername(username);
  const users: Cli_Commands_Access_AddAccessUser_Users = (config['app_access'] === undefined) ? [] : config['app_access']['users'];

  if (users.some((user) => user['username'] === normalizedUsername) === true) {
    throw new Error(`App access user "${normalizedUsername}" already exists.`);
  }

  const accessKey: Cli_Commands_Access_AddAccessUser_AccessKey = generateAccessKey();
  const user: Cli_Commands_Access_AddAccessUser_User = {
    username: normalizedUsername,
    access_key: accessKey,
  };

  Reflect.set(config, 'app_access', {
    users: [
      ...users,
      user,
    ],
  });

  saveConfig(configPath, config);

  return user;
}

/**
 * CLI - Commands - Access - Rotate Access Key.
 *
 * Replaces an existing app-access user's key with a newly generated value and
 * returns the replacement credential for display.
 *
 * @param {Cli_Commands_Access_RotateAccessKey_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_Access_RotateAccessKey_Username}   username   - Username.
 *
 * @returns {Cli_Commands_Access_RotateAccessKey_Returns}
 *
 * @since 2.1.0
 */
function rotateAccessKey(configPath: Cli_Commands_Access_RotateAccessKey_ConfigPath, username: Cli_Commands_Access_RotateAccessKey_Username): Cli_Commands_Access_RotateAccessKey_Returns {
  const config: Cli_Commands_Access_RotateAccessKey_Config = configSchema.parse(loadConfig(configPath));
  const normalizedUsername: Cli_Commands_Access_RotateAccessKey_NormalizedUsername = normalizeAccessUsername(username);
  const appAccess: Cli_Commands_Access_RotateAccessKey_AppAccess = config['app_access'];
  const userIndex: Cli_Commands_Access_RotateAccessKey_UserIndex = (appAccess === undefined) ? -1 : appAccess['users'].findIndex((user) => user['username'] === normalizedUsername);

  if (appAccess === undefined || userIndex === -1) {
    throw new Error(`App access user "${normalizedUsername}" not found.`);
  }

  const accessKey: Cli_Commands_Access_RotateAccessKey_AccessKey = generateAccessKey();
  const user: Cli_Commands_Access_RotateAccessKey_User = {
    username: normalizedUsername,
    access_key: accessKey,
  };

  Reflect.set(appAccess['users'], userIndex, user);

  saveConfig(configPath, config);

  return user;
}

/**
 * CLI - Commands - Access - Remove Access User.
 *
 * Removes an app-access user and deletes the optional config section when no
 * users remain.
 *
 * @param {Cli_Commands_Access_RemoveAccessUser_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_Access_RemoveAccessUser_Username}   username   - Username.
 *
 * @returns {Cli_Commands_Access_RemoveAccessUser_Returns}
 *
 * @since 2.1.0
 */
function removeAccessUser(configPath: Cli_Commands_Access_RemoveAccessUser_ConfigPath, username: Cli_Commands_Access_RemoveAccessUser_Username): Cli_Commands_Access_RemoveAccessUser_Returns {
  const config: Cli_Commands_Access_RemoveAccessUser_Config = configSchema.parse(loadConfig(configPath));
  const normalizedUsername: Cli_Commands_Access_RemoveAccessUser_NormalizedUsername = normalizeAccessUsername(username);
  const appAccess: Cli_Commands_Access_RemoveAccessUser_AppAccess = config['app_access'];
  const filtered: Cli_Commands_Access_RemoveAccessUser_Filtered = (appAccess === undefined) ? [] : appAccess['users'].filter((user) => user['username'] !== normalizedUsername);

  if (appAccess === undefined || filtered['length'] === appAccess['users']['length']) {
    throw new Error(`App access user "${normalizedUsername}" not found.`);
  }

  if (filtered['length'] === 0) {
    delete config['app_access'];
  } else {
    Reflect.set(config, 'app_access', { users: filtered });
  }

  saveConfig(configPath, config);

  return;
}

/**
 * CLI - Commands - Access - List Access Users.
 *
 * Reads the Config-mode users from config.json, sorted by username, with the last 4
 * characters of each bsl_ key. Old short keys get no ending; deploy replaces them.
 *
 * @param {Cli_Commands_Access_ListAccessUsers_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Commands_Access_ListAccessUsers_Returns}
 *
 * @since UNRELEASED
 */
function listAccessUsers(configPath: Cli_Commands_Access_ListAccessUsers_ConfigPath): Cli_Commands_Access_ListAccessUsers_Returns {
  const config: Cli_Commands_Access_ListAccessUsers_Config = configSchema.parse(loadConfig(configPath));
  const users: Cli_Commands_Access_ListAccessUsers_Users = (config['app_access'] === undefined) ? [] : [...config['app_access']['users']];

  // Code-point order, the same order Database mode's ORDER BY name gives.
  users.sort((left, right) => ((left['username'] < right['username']) ? -1 : 1));

  return {
    mode: 'config',
    keyHintsSaved: true,
    rows: users.map((user) => {
      const keyHint: Cli_Commands_Access_ListAccessUsers_KeyHint = getKeyHint(user['access_key']);

      return {
        username: user['username'],
        role: undefined,
        owner: undefined,
        keyHint,
        shortKey: keyHint === undefined,
      };
    }),
  };
}

/**
 * CLI - Commands - Access - Build Add Worker URL.
 *
 * Builds the bsl://add-worker link the native apps open to fill in Add Worker
 * with the Worker domain, username, and access key, each percent-encoded.
 *
 * @param {Cli_Commands_Access_BuildAddWorkerUrl_Host}      host      - Host.
 * @param {Cli_Commands_Access_BuildAddWorkerUrl_Username}  username  - Username.
 * @param {Cli_Commands_Access_BuildAddWorkerUrl_AccessKey} accessKey - Access key.
 *
 * @returns {Cli_Commands_Access_BuildAddWorkerUrl_Returns}
 *
 * @since 2.2.0
 */
function buildAddWorkerUrl(host: Cli_Commands_Access_BuildAddWorkerUrl_Host, username: Cli_Commands_Access_BuildAddWorkerUrl_Username, accessKey: Cli_Commands_Access_BuildAddWorkerUrl_AccessKey): Cli_Commands_Access_BuildAddWorkerUrl_Returns {
  const encodedHost: Cli_Commands_Access_BuildAddWorkerUrl_EncodedHost = encodeURIComponent(host);
  const encodedUsername: Cli_Commands_Access_BuildAddWorkerUrl_EncodedUsername = encodeURIComponent(username);
  const encodedAccessKey: Cli_Commands_Access_BuildAddWorkerUrl_EncodedAccessKey = encodeURIComponent(accessKey);

  return `bsl://add-worker?url=${encodedHost}&username=${encodedUsername}&key=${encodedAccessKey}`;
}

/**
 * CLI - Commands - Access - Get Add Worker URL.
 *
 * Reads a user's current access key from the config and the host the Worker answers
 * on (the base domain, or its workers.dev host) so the add, rotate, and qr commands
 * all share one Add Worker link.
 *
 * @param {Cli_Commands_Access_GetAddWorkerUrl_ConfigPath}  configPath  - Config path.
 * @param {Cli_Commands_Access_GetAddWorkerUrl_Username}    username    - Username.
 * @param {Cli_Commands_Access_GetAddWorkerUrl_Interactive} interactive - Interactive.
 *
 * @returns {Cli_Commands_Access_GetAddWorkerUrl_Returns}
 *
 * @since 2.2.0
 */
async function getAddWorkerUrl(configPath: Cli_Commands_Access_GetAddWorkerUrl_ConfigPath, username: Cli_Commands_Access_GetAddWorkerUrl_Username, interactive: Cli_Commands_Access_GetAddWorkerUrl_Interactive): Cli_Commands_Access_GetAddWorkerUrl_Returns {
  const config: Cli_Commands_Access_GetAddWorkerUrl_Config = configSchema.parse(loadConfig(configPath));
  const normalizedUsername: Cli_Commands_Access_GetAddWorkerUrl_NormalizedUsername = normalizeAccessUsername(username);
  const users: Cli_Commands_Access_GetAddWorkerUrl_Users = (config['app_access'] === undefined) ? [] : config['app_access']['users'];
  const user: Cli_Commands_Access_GetAddWorkerUrl_User = users.find((configUser) => configUser['username'] === normalizedUsername);

  if (user === undefined) {
    throw new Error(`App access user "${normalizedUsername}" not found.`);
  }

  const publicHost: Cli_Commands_Access_GetAddWorkerUrl_PublicHost = await getAddWorkerHost(configPath, interactive);

  return buildAddWorkerUrl(publicHost, user['username'], user['access_key']);
}

/**
 * CLI - Commands - Access - Get Add Worker Host.
 *
 * The host Add Worker links point at. The add and rotate commands read it before they
 * save a key, so a workers.dev lookup that fails never leaves a key without its QR code.
 *
 * @param {Cli_Commands_Access_GetAddWorkerHost_ConfigPath}  configPath  - Config path.
 * @param {Cli_Commands_Access_GetAddWorkerHost_Interactive} interactive - Interactive.
 *
 * @returns {Cli_Commands_Access_GetAddWorkerHost_Returns}
 *
 * @since UNRELEASED
 */
async function getAddWorkerHost(configPath: Cli_Commands_Access_GetAddWorkerHost_ConfigPath, interactive: Cli_Commands_Access_GetAddWorkerHost_Interactive): Cli_Commands_Access_GetAddWorkerHost_Returns {
  const config: Cli_Commands_Access_GetAddWorkerHost_Config = configSchema.parse(loadConfig(configPath));

  // Deploy imports this module, so it is loaded only when the host is needed.
  const deployModule: Cli_Commands_Access_GetAddWorkerHost_DeployModule = await import('./deploy.js');

  return deployModule.resolvePublicHost(configPath, config['settings'], interactive);
}

/**
 * CLI - Commands - Access - Render Add Worker Qr Code.
 *
 * Draws the Add Worker link with one line per module row and two background
 * colored spaces per module, since backgrounds fill the full line height and
 * keep modules square where half-block drawings break up with line spacing.
 *
 * @param {Cli_Commands_Access_RenderAddWorkerQrCode_AddWorkerUrl} addWorkerUrl - Add worker url.
 *
 * @returns {Cli_Commands_Access_RenderAddWorkerQrCode_Returns}
 *
 * @since 2.2.0
 */
function renderAddWorkerQrCode(addWorkerUrl: Cli_Commands_Access_RenderAddWorkerQrCode_AddWorkerUrl): Cli_Commands_Access_RenderAddWorkerQrCode_Returns {
  // Without color support, fall back to full blocks that read as light modules.
  if (chalk.level === 0) {
    return renderUnicode(addWorkerUrl, {
      ecc: 'M',
      border: 2,
    });
  }

  const qrCode: Cli_Commands_Access_RenderAddWorkerQrCode_QrCode = encode(addWorkerUrl, {
    ecc: 'M',
    border: 2,
  });
  const lines: Cli_Commands_Access_RenderAddWorkerQrCode_Lines = qrCode['data'].map((modules) => {
    const cells: Cli_Commands_Access_RenderAddWorkerQrCode_Cells = modules.map((module) => ((module === true) ? chalk.bgBlack('  ') : chalk.bgWhiteBright('  ')));

    return cells.join('');
  });

  return lines.join('\n');
}

/**
 * CLI - Commands - Access - Print Add Worker Qr Code.
 *
 * Writes the QR code, a scanning hint, and the link for Paste Link on a Mac
 * straight to the terminal, never to a logger, because both carry the key.
 *
 * @param {Cli_Commands_Access_PrintAddWorkerQrCode_AddWorkerUrl} addWorkerUrl - Add worker url.
 *
 * @returns {Cli_Commands_Access_PrintAddWorkerQrCode_Returns}
 *
 * @since 2.2.0
 */
function printAddWorkerQrCode(addWorkerUrl: Cli_Commands_Access_PrintAddWorkerQrCode_AddWorkerUrl): Cli_Commands_Access_PrintAddWorkerQrCode_Returns {
  const qrCode: Cli_Commands_Access_PrintAddWorkerQrCode_QrCode = renderAddWorkerQrCode(addWorkerUrl);
  const lines: Cli_Commands_Access_PrintAddWorkerQrCode_Lines = [
    '',
    qrCode,
    '',
    'Scan with the Branded Short Links app, or the Camera app.',
    'On a Mac, copy this link and choose Paste Link in Add Worker:',
    addWorkerUrl,
    '',
  ];
  const output: Cli_Commands_Access_PrintAddWorkerQrCode_Output = lines.join('\n');

  process.stdout.write(`${output}\n`);

  return;
}

export {
  addAccessUser,
  buildAddWorkerUrl,
  checkAccessKeyFormat,
  generateAccessKey,
  getAddWorkerHost,
  getAddWorkerUrl,
  listAccessUsers,
  normalizeAccessUsername,
  printAddWorkerQrCode,
  removeAccessUser,
  renderAddWorkerQrCode,
  rotateAccessKey,
};
