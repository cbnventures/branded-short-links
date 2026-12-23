import { Logger } from '@cbnventures/nova/toolkit';

import { getKeyHint } from '../../lib/key-hint.js';
import { buildAddWorkerUrl, generateAccessKey, normalizeAccessUsername } from './access.js';
import { getCommandHint, restoreConfigBackup } from './config-io.js';
import {
  formatCliAccessLine,
  isCliTokenName,
  pickCliTokenName,
  readCliAccess,
  saveCliAccess,
} from './database-cli-access.js';
import {
  createRandomId,
  fenceLostWrite,
  getChanges,
  getRows,
  hashWithPepper,
  lockFence,
  readActiveTokens,
  readDatabaseState,
  readTokenList,
  releaseLock,
  renewLock,
  runStatements,
  takeLock,
  takenOverMessage,
} from './database-remote.js';
import {
  askToContinue,
  nonInteractiveMessage,
  openDatabaseMode,
  requirePepper,
} from './database.js';
import { requirePublicHost } from './deploy.js';
import { isInteractiveTerminal, printScanBlock } from './key-output.js';

import type {
  Cli_Commands_DatabaseAccess_AddDatabaseToken_ConfigPath,
  Cli_Commands_DatabaseAccess_AddDatabaseToken_Key,
  Cli_Commands_DatabaseAccess_AddDatabaseToken_Lock,
  Cli_Commands_DatabaseAccess_AddDatabaseToken_Name,
  Cli_Commands_DatabaseAccess_AddDatabaseToken_NormalizedName,
  Cli_Commands_DatabaseAccess_AddDatabaseToken_NormalizedRole,
  Cli_Commands_DatabaseAccess_AddDatabaseToken_Results,
  Cli_Commands_DatabaseAccess_AddDatabaseToken_Returns,
  Cli_Commands_DatabaseAccess_AddDatabaseToken_Role,
  Cli_Commands_DatabaseAccess_FindActiveToken_Lock,
  Cli_Commands_DatabaseAccess_FindActiveToken_Name,
  Cli_Commands_DatabaseAccess_FindActiveToken_Returns,
  Cli_Commands_DatabaseAccess_FindActiveToken_Tokens,
  Cli_Commands_DatabaseAccess_IsOwnCliToken_ConfigPath,
  Cli_Commands_DatabaseAccess_IsOwnCliToken_Returns,
  Cli_Commands_DatabaseAccess_IsOwnCliToken_Token,
  Cli_Commands_DatabaseAccess_IssueCliToken_ActiveNames,
  Cli_Commands_DatabaseAccess_IssueCliToken_BackupPath,
  Cli_Commands_DatabaseAccess_IssueCliToken_Changes,
  Cli_Commands_DatabaseAccess_IssueCliToken_CliAccess,
  Cli_Commands_DatabaseAccess_IssueCliToken_ConfigPath,
  Cli_Commands_DatabaseAccess_IssueCliToken_Interactive,
  Cli_Commands_DatabaseAccess_IssueCliToken_KeyHash,
  Cli_Commands_DatabaseAccess_IssueCliToken_Lock,
  Cli_Commands_DatabaseAccess_IssueCliToken_Returns,
  Cli_Commands_DatabaseAccess_IssueCliToken_Stored,
  Cli_Commands_DatabaseAccess_ListDatabaseTokens_CliAccess,
  Cli_Commands_DatabaseAccess_ListDatabaseTokens_ConfigPath,
  Cli_Commands_DatabaseAccess_ListDatabaseTokens_KeyHint,
  Cli_Commands_DatabaseAccess_ListDatabaseTokens_Opened,
  Cli_Commands_DatabaseAccess_ListDatabaseTokens_Own,
  Cli_Commands_DatabaseAccess_ListDatabaseTokens_Owner,
  Cli_Commands_DatabaseAccess_ListDatabaseTokens_Returns,
  Cli_Commands_DatabaseAccess_ListDatabaseTokens_TokenList,
  Cli_Commands_DatabaseAccess_LockTokens_AuthState,
  Cli_Commands_DatabaseAccess_LockTokens_ConfigPath,
  Cli_Commands_DatabaseAccess_LockTokens_Interactive,
  Cli_Commands_DatabaseAccess_LockTokens_Opened,
  Cli_Commands_DatabaseAccess_LockTokens_OperationId,
  Cli_Commands_DatabaseAccess_LockTokens_Returns,
  Cli_Commands_DatabaseAccess_NormalizeRole_Returns,
  Cli_Commands_DatabaseAccess_NormalizeRole_Role,
  Cli_Commands_DatabaseAccess_NormalizeRole_Value,
  Cli_Commands_DatabaseAccess_NotFound_Lock,
  Cli_Commands_DatabaseAccess_NotFound_Name,
  Cli_Commands_DatabaseAccess_NotFound_Returns,
  Cli_Commands_DatabaseAccess_RemoveDatabaseToken_ConfigPath,
  Cli_Commands_DatabaseAccess_RemoveDatabaseToken_Lock,
  Cli_Commands_DatabaseAccess_RemoveDatabaseToken_Name,
  Cli_Commands_DatabaseAccess_RemoveDatabaseToken_NormalizedName,
  Cli_Commands_DatabaseAccess_RemoveDatabaseToken_Removed,
  Cli_Commands_DatabaseAccess_RemoveDatabaseToken_Results,
  Cli_Commands_DatabaseAccess_RemoveDatabaseToken_Returns,
  Cli_Commands_DatabaseAccess_ReplaceCliKey_BackupPath,
  Cli_Commands_DatabaseAccess_ReplaceCliKey_Changes,
  Cli_Commands_DatabaseAccess_ReplaceCliKey_ConfigPath,
  Cli_Commands_DatabaseAccess_ReplaceCliKey_Key,
  Cli_Commands_DatabaseAccess_ReplaceCliKey_KeyHash,
  Cli_Commands_DatabaseAccess_ReplaceCliKey_Lock,
  Cli_Commands_DatabaseAccess_ReplaceCliKey_Name,
  Cli_Commands_DatabaseAccess_ReplaceCliKey_Returns,
  Cli_Commands_DatabaseAccess_ReplaceKey_Changes,
  Cli_Commands_DatabaseAccess_ReplaceKey_Key,
  Cli_Commands_DatabaseAccess_ReplaceKey_KeyHash,
  Cli_Commands_DatabaseAccess_ReplaceKey_Lock,
  Cli_Commands_DatabaseAccess_ReplaceKey_Name,
  Cli_Commands_DatabaseAccess_ReplaceKey_Returns,
  Cli_Commands_DatabaseAccess_ReplaceKey_Url,
  Cli_Commands_DatabaseAccess_RotateDatabaseToken_ConfigPath,
  Cli_Commands_DatabaseAccess_RotateDatabaseToken_Lock,
  Cli_Commands_DatabaseAccess_RotateDatabaseToken_Name,
  Cli_Commands_DatabaseAccess_RotateDatabaseToken_NormalizedName,
  Cli_Commands_DatabaseAccess_RotateDatabaseToken_Returns,
  Cli_Commands_DatabaseAccess_RotateDatabaseToken_Token,
  Cli_Commands_DatabaseAccess_RunKeyChange_Fenced,
  Cli_Commands_DatabaseAccess_RunKeyChange_KeyHash,
  Cli_Commands_DatabaseAccess_RunKeyChange_Lock,
  Cli_Commands_DatabaseAccess_RunKeyChange_Name,
  Cli_Commands_DatabaseAccess_RunKeyChange_Remote,
  Cli_Commands_DatabaseAccess_RunKeyChange_Returns,
  Cli_Commands_DatabaseAccess_RunKeyChange_Rows,
  Cli_Commands_DatabaseAccess_RunKeyChange_Statement,
  Cli_Commands_DatabaseAccess_ShowDatabaseTokenQr_ActiveTokens,
  Cli_Commands_DatabaseAccess_ShowDatabaseTokenQr_ConfigPath,
  Cli_Commands_DatabaseAccess_ShowDatabaseTokenQr_Found,
  Cli_Commands_DatabaseAccess_ShowDatabaseTokenQr_Lock,
  Cli_Commands_DatabaseAccess_ShowDatabaseTokenQr_Name,
  Cli_Commands_DatabaseAccess_ShowDatabaseTokenQr_NormalizedName,
  Cli_Commands_DatabaseAccess_ShowDatabaseTokenQr_Returns,
  Cli_Commands_DatabaseAccess_TokenRoles,
} from '../../types/cli/commands/database-access.d.ts';

/**
 * CLI - Commands - Database Access - Token Roles.
 *
 * The roles an access token can have in Database mode, the same list the Worker
 * accepts.
 *
 * @since UNRELEASED
 */
const tokenRoles: Cli_Commands_DatabaseAccess_TokenRoles = [
  'admin',
  'editor',
  'viewer',
];

/**
 * CLI - Commands - Database Access - Add Database Token.
 *
 * Adds an access token with a role to the auth database, under the Worker lock, and
 * prints its QR code. The key exists only in this run's memory.
 *
 * @param {Cli_Commands_DatabaseAccess_AddDatabaseToken_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_DatabaseAccess_AddDatabaseToken_Name}       name       - Name.
 * @param {Cli_Commands_DatabaseAccess_AddDatabaseToken_Role}       role       - Role.
 *
 * @returns {Cli_Commands_DatabaseAccess_AddDatabaseToken_Returns}
 *
 * @since UNRELEASED
 */
async function addDatabaseToken(configPath: Cli_Commands_DatabaseAccess_AddDatabaseToken_ConfigPath, name: Cli_Commands_DatabaseAccess_AddDatabaseToken_Name, role: Cli_Commands_DatabaseAccess_AddDatabaseToken_Role): Cli_Commands_DatabaseAccess_AddDatabaseToken_Returns {
  const normalizedName: Cli_Commands_DatabaseAccess_AddDatabaseToken_NormalizedName = normalizeAccessUsername(name);
  const normalizedRole: Cli_Commands_DatabaseAccess_AddDatabaseToken_NormalizedRole = normalizeRole(role);
  const lock: Cli_Commands_DatabaseAccess_AddDatabaseToken_Lock = await lockTokens(configPath, isInteractiveTerminal());

  try {
    const key: Cli_Commands_DatabaseAccess_AddDatabaseToken_Key = generateAccessKey();
    const results: Cli_Commands_DatabaseAccess_AddDatabaseToken_Results = await runStatements(lock['opened']['connection']['remote'], lock['opened']['auth']['id'], [{
      sql: `INSERT INTO tokens (id, name, role, key_hash, created_at, key_hint) SELECT ?2, ?3, ?4, ?5, ?6, NULLIF(?7, '') WHERE ${lockFence(1)} AND NOT EXISTS (SELECT 1 FROM tokens WHERE name = ?3 AND revoked_at IS NULL)`,
      params: [
        lock['operationId'],
        createRandomId(),
        normalizedName,
        normalizedRole,
        hashWithPepper(lock['pepper'], key),
        new Date().toISOString(),
        getKeyHint(key) ?? '',
      ],
    }]);

    if (getChanges(results, 0) === 0) {
      // Either the name is taken or the lock was lost; renewing tells them apart.
      await renewLock(lock['opened']['connection']['remote'], lock['opened']['auth']['id'], lock['operationId']);

      throw new Error(`Access token "${normalizedName}" already exists.`);
    }

    Logger.info(`Access token "${normalizedName}" (${normalizedRole}) added.`);

    process.stdout.write('\n');

    printScanBlock(normalizedName, buildAddWorkerUrl(requirePublicHost(lock['opened']['connection']['target']), normalizedName, key));
  } finally {
    await releaseLock(lock['opened']['connection']['remote'], lock['opened']['auth']['id'], lock['operationId']);
  }

  return;
}

/**
 * CLI - Commands - Database Access - Issue CLI Token.
 *
 * A new Admin token for this computer, when the stored one is missing or no longer works.
 * It keeps the stored name while it is free, else gets the next free one, and its key is
 * saved to config.json, after a backup, before the token exists. No QR code is printed.
 *
 * @param {Cli_Commands_DatabaseAccess_IssueCliToken_ConfigPath}  configPath  - Config path.
 * @param {Cli_Commands_DatabaseAccess_IssueCliToken_Interactive} interactive - Interactive.
 *
 * @returns {Cli_Commands_DatabaseAccess_IssueCliToken_Returns}
 *
 * @since UNRELEASED
 */
async function issueCliToken(configPath: Cli_Commands_DatabaseAccess_IssueCliToken_ConfigPath, interactive: Cli_Commands_DatabaseAccess_IssueCliToken_Interactive): Cli_Commands_DatabaseAccess_IssueCliToken_Returns {
  const lock: Cli_Commands_DatabaseAccess_IssueCliToken_Lock = await lockTokens(configPath, interactive);

  try {
    const activeNames: Cli_Commands_DatabaseAccess_IssueCliToken_ActiveNames = (await readActiveTokens(lock['opened']['connection']['remote'], lock['opened']['auth']['id'])).map((token) => token['name']);
    const stored: Cli_Commands_DatabaseAccess_IssueCliToken_Stored = readCliAccess(configPath);
    const cliAccess: Cli_Commands_DatabaseAccess_IssueCliToken_CliAccess = {
      name: (stored !== undefined && activeNames.includes(stored['name']) === false) ? stored['name'] : pickCliTokenName(activeNames),
      key: generateAccessKey(),
    };
    const keyHash: Cli_Commands_DatabaseAccess_IssueCliToken_KeyHash = hashWithPepper(lock['pepper'], cliAccess['key']);
    const backupPath: Cli_Commands_DatabaseAccess_IssueCliToken_BackupPath = saveCliAccess(configPath, cliAccess);
    let changes: Cli_Commands_DatabaseAccess_IssueCliToken_Changes = undefined;

    try {
      changes = await runKeyChange(lock, cliAccess['name'], keyHash, {
        sql: `INSERT INTO tokens (id, name, role, key_hash, created_at, kind, key_hint) SELECT ?2, ?3, 'admin', ?4, ?5, 'cli', NULLIF(?6, '') WHERE ${lockFence(1)} AND NOT EXISTS (SELECT 1 FROM tokens WHERE name = ?3 AND revoked_at IS NULL)`,
        params: [
          lock['operationId'],
          createRandomId(),
          cliAccess['name'],
          keyHash,
          new Date().toISOString(),
          getKeyHint(cliAccess['key']) ?? '',
        ],
      });
    } catch (error) {
      restoreConfigBackup(configPath, backupPath);

      throw error;
    }

    if (changes === undefined) {
      throw new Error(`Couldn't confirm that this computer's access token "${cliAccess['name']}" was created. config.json keeps its key, so run the same command again.`);
    }

    if (changes === 0) {
      restoreConfigBackup(configPath, backupPath);

      // Either the name was just taken or the lock was lost; renewing tells them apart.
      await renewLock(lock['opened']['connection']['remote'], lock['opened']['auth']['id'], lock['operationId']);

      throw new Error(`Access token "${cliAccess['name']}" already exists.`);
    }

    Logger.info(formatCliAccessLine(cliAccess['name']));

    return cliAccess;
  } finally {
    await releaseLock(lock['opened']['connection']['remote'], lock['opened']['auth']['id'], lock['operationId']);
  }
}

/**
 * CLI - Commands - Database Access - Find Active Token.
 *
 * Reads one active token by name, with its kind, under the Worker lock, or undefined when
 * no active token has that name.
 *
 * @param {Cli_Commands_DatabaseAccess_FindActiveToken_Lock} lock - Lock.
 * @param {Cli_Commands_DatabaseAccess_FindActiveToken_Name} name - Name.
 *
 * @returns {Cli_Commands_DatabaseAccess_FindActiveToken_Returns}
 *
 * @since UNRELEASED
 */
async function findActiveToken(lock: Cli_Commands_DatabaseAccess_FindActiveToken_Lock, name: Cli_Commands_DatabaseAccess_FindActiveToken_Name): Cli_Commands_DatabaseAccess_FindActiveToken_Returns {
  const tokens: Cli_Commands_DatabaseAccess_FindActiveToken_Tokens = await readActiveTokens(lock['opened']['connection']['remote'], lock['opened']['auth']['id']);

  return tokens.find((token) => token['name'] === name);
}

/**
 * CLI - Commands - Database Access - Is Own CLI Token.
 *
 * Tells whether an active token is this computer's own: marked as a terminal token in the
 * auth database and named in this computer's config.json. A name alone is never enough.
 *
 * @param {Cli_Commands_DatabaseAccess_IsOwnCliToken_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_DatabaseAccess_IsOwnCliToken_Token}      token      - Token.
 *
 * @returns {Cli_Commands_DatabaseAccess_IsOwnCliToken_Returns}
 *
 * @since UNRELEASED
 */
function isOwnCliToken(configPath: Cli_Commands_DatabaseAccess_IsOwnCliToken_ConfigPath, token: Cli_Commands_DatabaseAccess_IsOwnCliToken_Token): Cli_Commands_DatabaseAccess_IsOwnCliToken_Returns {
  return (
    token !== undefined
    && token['kind'] === 'cli'
    && isCliTokenName(configPath, token['name']) === true
  );
}

/**
 * CLI - Commands - Database Access - List Database Tokens.
 *
 * Reads the active access tokens from the auth database with their roles and the last 4
 * characters of each key. It only reads, so it takes no Worker lock and needs no pepper.
 * This computer's own token gets its ending from config.json when the database has none.
 *
 * @param {Cli_Commands_DatabaseAccess_ListDatabaseTokens_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Commands_DatabaseAccess_ListDatabaseTokens_Returns}
 *
 * @since UNRELEASED
 */
async function listDatabaseTokens(configPath: Cli_Commands_DatabaseAccess_ListDatabaseTokens_ConfigPath): Cli_Commands_DatabaseAccess_ListDatabaseTokens_Returns {
  const opened: Cli_Commands_DatabaseAccess_ListDatabaseTokens_Opened = await openDatabaseMode(configPath, isInteractiveTerminal(), false);
  const tokenList: Cli_Commands_DatabaseAccess_ListDatabaseTokens_TokenList = await readTokenList(opened['connection']['remote'], opened['auth']['id']);
  const cliAccess: Cli_Commands_DatabaseAccess_ListDatabaseTokens_CliAccess = readCliAccess(configPath);

  return {
    mode: 'database',
    keyHintsSaved: tokenList['keyHintsSaved'],
    rows: tokenList['tokens'].map((token) => {
      const own: Cli_Commands_DatabaseAccess_ListDatabaseTokens_Own = (
        token['kind'] === 'cli'
        && cliAccess !== undefined
        && cliAccess['name'] === token['name']
      );
      let owner: Cli_Commands_DatabaseAccess_ListDatabaseTokens_Owner = undefined;
      let keyHint: Cli_Commands_DatabaseAccess_ListDatabaseTokens_KeyHint = token['keyHint'];

      if (own === true) {
        owner = 'this-computer';
      } else if (token['kind'] === 'cli') {
        owner = 'another-computer';
      }

      if (
        keyHint === undefined
        && own === true
        && cliAccess !== undefined
      ) {
        keyHint = getKeyHint(cliAccess['key']);
      }

      return {
        username: token['name'],
        role: token['role'],
        owner,
        keyHint,
        shortKey: false,
      };
    }),
  };
}

/**
 * CLI - Commands - Database Access - Lock Tokens.
 *
 * Opens Database mode, takes the Worker lock, and checks the pepper in .env against
 * pepper_check, so a key the CLI hashes always works. Releases the lock when the
 * pepper doesn't match.
 *
 * @param {Cli_Commands_DatabaseAccess_LockTokens_ConfigPath}  configPath  - Config path.
 * @param {Cli_Commands_DatabaseAccess_LockTokens_Interactive} interactive - Interactive.
 *
 * @returns {Cli_Commands_DatabaseAccess_LockTokens_Returns}
 *
 * @since UNRELEASED
 */
async function lockTokens(configPath: Cli_Commands_DatabaseAccess_LockTokens_ConfigPath, interactive: Cli_Commands_DatabaseAccess_LockTokens_Interactive): Cli_Commands_DatabaseAccess_LockTokens_Returns {
  const opened: Cli_Commands_DatabaseAccess_LockTokens_Opened = await openDatabaseMode(configPath, interactive);
  const operationId: Cli_Commands_DatabaseAccess_LockTokens_OperationId = createRandomId();

  await takeLock(opened['connection']['remote'], opened['auth']['id'], operationId);

  try {
    const authState: Cli_Commands_DatabaseAccess_LockTokens_AuthState = await readDatabaseState(opened['connection']['remote'], opened['auth']['id']);

    return {
      opened,
      operationId,
      pepper: requirePepper(authState['meta']['pepper_check'], configPath),
    };
  } catch (error) {
    await releaseLock(opened['connection']['remote'], opened['auth']['id'], operationId);

    throw error;
  }
}

/**
 * CLI - Commands - Database Access - Normalize Role.
 *
 * Reads the --role value. Without one, the token is a viewer; an unknown role stops
 * the command before anything changes.
 *
 * @param {Cli_Commands_DatabaseAccess_NormalizeRole_Value} value - Value.
 *
 * @returns {Cli_Commands_DatabaseAccess_NormalizeRole_Returns}
 *
 * @since UNRELEASED
 */
function normalizeRole(value: Cli_Commands_DatabaseAccess_NormalizeRole_Value): Cli_Commands_DatabaseAccess_NormalizeRole_Returns {
  const role: Cli_Commands_DatabaseAccess_NormalizeRole_Role = (value ?? 'viewer').trim().toLowerCase();

  if (tokenRoles.includes(role) === false) {
    throw new Error('Role must be admin, editor, or viewer.');
  }

  return role;
}

/**
 * CLI - Commands - Database Access - Not Found.
 *
 * A fenced change touched no row: either the token doesn't exist or the lock was lost.
 * Renewing the lock tells them apart; the not-found error is returned for the caller
 * to throw.
 *
 * @param {Cli_Commands_DatabaseAccess_NotFound_Lock} lock - Lock.
 * @param {Cli_Commands_DatabaseAccess_NotFound_Name} name - Name.
 *
 * @returns {Cli_Commands_DatabaseAccess_NotFound_Returns}
 *
 * @since UNRELEASED
 */
async function notFound(lock: Cli_Commands_DatabaseAccess_NotFound_Lock, name: Cli_Commands_DatabaseAccess_NotFound_Name): Cli_Commands_DatabaseAccess_NotFound_Returns {
  await renewLock(lock['opened']['connection']['remote'], lock['opened']['auth']['id'], lock['operationId']);

  return new Error(`Access token "${name}" not found.`);
}

/**
 * CLI - Commands - Database Access - Remove Database Token.
 *
 * Revokes an access token in the auth database, under the Worker lock. Its key then
 * gets the generic sign-in error.
 *
 * @param {Cli_Commands_DatabaseAccess_RemoveDatabaseToken_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_DatabaseAccess_RemoveDatabaseToken_Name}       name       - Name.
 *
 * @returns {Cli_Commands_DatabaseAccess_RemoveDatabaseToken_Returns}
 *
 * @since UNRELEASED
 */
async function removeDatabaseToken(configPath: Cli_Commands_DatabaseAccess_RemoveDatabaseToken_ConfigPath, name: Cli_Commands_DatabaseAccess_RemoveDatabaseToken_Name): Cli_Commands_DatabaseAccess_RemoveDatabaseToken_Returns {
  const normalizedName: Cli_Commands_DatabaseAccess_RemoveDatabaseToken_NormalizedName = normalizeAccessUsername(name);
  const lock: Cli_Commands_DatabaseAccess_RemoveDatabaseToken_Lock = await lockTokens(configPath, isInteractiveTerminal());

  try {
    const removed: Cli_Commands_DatabaseAccess_RemoveDatabaseToken_Removed = await findActiveToken(lock, normalizedName);
    const results: Cli_Commands_DatabaseAccess_RemoveDatabaseToken_Results = await runStatements(lock['opened']['connection']['remote'], lock['opened']['auth']['id'], [{
      sql: `UPDATE tokens SET revoked_at = ?2 WHERE name = ?3 AND revoked_at IS NULL AND ${lockFence(1)}`,
      params: [
        lock['operationId'],
        new Date().toISOString(),
        normalizedName,
      ],
    }]);

    if (getChanges(results, 0) === 0) {
      throw await notFound(lock, normalizedName);
    }

    // This computer's own token is gone, so its key goes from config.json too.
    if (isOwnCliToken(configPath, removed) === true) {
      saveCliAccess(configPath, undefined);
    }

    Logger.info(`Access token "${normalizedName}" removed.`);
  } finally {
    await releaseLock(lock['opened']['connection']['remote'], lock['opened']['auth']['id'], lock['operationId']);
  }

  return;
}

/**
 * CLI - Commands - Database Access - Replace CLI Key.
 *
 * Gives the terminal's own token a new key, fenced by the Worker lock. The key is saved
 * to config.json, after a backup, before the Worker accepts it, and no QR code is printed.
 *
 * @param {Cli_Commands_DatabaseAccess_ReplaceCliKey_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_DatabaseAccess_ReplaceCliKey_Lock}       lock       - Lock.
 * @param {Cli_Commands_DatabaseAccess_ReplaceCliKey_Name}       name       - Name.
 *
 * @returns {Cli_Commands_DatabaseAccess_ReplaceCliKey_Returns}
 *
 * @since UNRELEASED
 */
async function replaceCliKey(configPath: Cli_Commands_DatabaseAccess_ReplaceCliKey_ConfigPath, lock: Cli_Commands_DatabaseAccess_ReplaceCliKey_Lock, name: Cli_Commands_DatabaseAccess_ReplaceCliKey_Name): Cli_Commands_DatabaseAccess_ReplaceCliKey_Returns {
  const key: Cli_Commands_DatabaseAccess_ReplaceCliKey_Key = generateAccessKey();
  const keyHash: Cli_Commands_DatabaseAccess_ReplaceCliKey_KeyHash = hashWithPepper(lock['pepper'], key);
  const backupPath: Cli_Commands_DatabaseAccess_ReplaceCliKey_BackupPath = saveCliAccess(configPath, {
    name,
    key,
  });
  let changes: Cli_Commands_DatabaseAccess_ReplaceCliKey_Changes = undefined;

  try {
    changes = await runKeyChange(lock, name, keyHash, {
      sql: `UPDATE tokens SET key_hash = ?2, key_hint = NULLIF(?4, '') WHERE name = ?3 AND revoked_at IS NULL AND ${lockFence(1)}`,
      params: [
        lock['operationId'],
        keyHash,
        name,
        getKeyHint(key) ?? '',
      ],
    });
  } catch (error) {
    restoreConfigBackup(configPath, backupPath);

    throw error;
  }

  if (changes === undefined) {
    throw new Error(`Couldn't confirm that "${name}" got its new key. config.json keeps the new key, so run "${getCommandHint(configPath, `access rotate ${name}`)}" again if this computer can't change links and trackers.`);
  }

  if (changes === 0) {
    restoreConfigBackup(configPath, backupPath);

    throw await notFound(lock, name);
  }

  Logger.info(`Access key for "${name}" rotated.`);

  Logger.info(formatCliAccessLine(name));

  return;
}

/**
 * CLI - Commands - Database Access - Replace Key.
 *
 * Gives an active token a new key, fenced by the Worker lock, and prints its QR code.
 * The old key keeps no replacement record, so it gets the generic sign-in error.
 *
 * @param {Cli_Commands_DatabaseAccess_ReplaceKey_Lock} lock - Lock.
 * @param {Cli_Commands_DatabaseAccess_ReplaceKey_Name} name - Name.
 *
 * @returns {Cli_Commands_DatabaseAccess_ReplaceKey_Returns}
 *
 * @since UNRELEASED
 */
async function replaceKey(lock: Cli_Commands_DatabaseAccess_ReplaceKey_Lock, name: Cli_Commands_DatabaseAccess_ReplaceKey_Name): Cli_Commands_DatabaseAccess_ReplaceKey_Returns {
  const key: Cli_Commands_DatabaseAccess_ReplaceKey_Key = generateAccessKey();
  const keyHash: Cli_Commands_DatabaseAccess_ReplaceKey_KeyHash = hashWithPepper(lock['pepper'], key);
  const url: Cli_Commands_DatabaseAccess_ReplaceKey_Url = buildAddWorkerUrl(requirePublicHost(lock['opened']['connection']['target']), name, key);
  const changes: Cli_Commands_DatabaseAccess_ReplaceKey_Changes = await runKeyChange(lock, name, keyHash, {
    sql: `UPDATE tokens SET key_hash = ?2, key_hint = NULLIF(?4, '') WHERE name = ?3 AND revoked_at IS NULL AND ${lockFence(1)}`,
    params: [
      lock['operationId'],
      keyHash,
      name,
      getKeyHint(key) ?? '',
    ],
  });

  // The new key may already be the only one that works, so its QR code is shown either way.
  if (changes === undefined) {
    Logger.warn(`Couldn't confirm that "${name}" got its new key. Scan this QR code on devices that can't sign in. If it doesn't work either, run "${getCommandHint(lock['opened']['connection']['remote']['configPath'], `access rotate ${name}`)}" again.`);

    process.stdout.write('\n');

    printScanBlock(name, url);

    throw new Error(`The key change for "${name}" is unconfirmed.`);
  }

  if (changes === 0) {
    throw await notFound(lock, name);
  }

  Logger.info(`Access key for "${name}" rotated.`);

  process.stdout.write('\n');

  printScanBlock(name, url);

  return;
}

/**
 * CLI - Commands - Database Access - Rotate Database Token.
 *
 * Gives an access token a new key under the Worker lock and prints its QR code.
 * Devices using the old key lose access until they scan it.
 *
 * @param {Cli_Commands_DatabaseAccess_RotateDatabaseToken_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_DatabaseAccess_RotateDatabaseToken_Name}       name       - Name.
 *
 * @returns {Cli_Commands_DatabaseAccess_RotateDatabaseToken_Returns}
 *
 * @since UNRELEASED
 */
async function rotateDatabaseToken(configPath: Cli_Commands_DatabaseAccess_RotateDatabaseToken_ConfigPath, name: Cli_Commands_DatabaseAccess_RotateDatabaseToken_Name): Cli_Commands_DatabaseAccess_RotateDatabaseToken_Returns {
  const normalizedName: Cli_Commands_DatabaseAccess_RotateDatabaseToken_NormalizedName = normalizeAccessUsername(name);
  const lock: Cli_Commands_DatabaseAccess_RotateDatabaseToken_Lock = await lockTokens(configPath, isInteractiveTerminal());

  try {
    const token: Cli_Commands_DatabaseAccess_RotateDatabaseToken_Token = await findActiveToken(lock, normalizedName);

    if (isOwnCliToken(configPath, token) === true) {
      await replaceCliKey(configPath, lock, normalizedName);
    } else if (token !== undefined && token['kind'] === 'cli') {
      // Only the computer that holds this key in its config.json can give it a new one.
      throw new Error(`${normalizedName} is a terminal access token for another computer. Run "${getCommandHint(configPath, `access rotate ${normalizedName}`)}" on that computer.`);
    } else {
      await replaceKey(lock, normalizedName);
    }
  } finally {
    await releaseLock(lock['opened']['connection']['remote'], lock['opened']['auth']['id'], lock['operationId']);
  }

  return;
}

/**
 * CLI - Commands - Database Access - Run Key Change.
 *
 * Runs one fenced statement storing a key hash, and returns its changed rows. A lost
 * answer is settled by fencing the write out and reading the hash back in one batch, so a
 * miss is final; undefined means even that read failed and the outcome is unknown.
 *
 * @param {Cli_Commands_DatabaseAccess_RunKeyChange_Lock}      lock      - Lock.
 * @param {Cli_Commands_DatabaseAccess_RunKeyChange_Name}      name      - Name.
 * @param {Cli_Commands_DatabaseAccess_RunKeyChange_KeyHash}   keyHash   - Key hash.
 * @param {Cli_Commands_DatabaseAccess_RunKeyChange_Statement} statement - Statement.
 *
 * @returns {Cli_Commands_DatabaseAccess_RunKeyChange_Returns}
 *
 * @since UNRELEASED
 */
async function runKeyChange(lock: Cli_Commands_DatabaseAccess_RunKeyChange_Lock, name: Cli_Commands_DatabaseAccess_RunKeyChange_Name, keyHash: Cli_Commands_DatabaseAccess_RunKeyChange_KeyHash, statement: Cli_Commands_DatabaseAccess_RunKeyChange_Statement): Cli_Commands_DatabaseAccess_RunKeyChange_Returns {
  const remote: Cli_Commands_DatabaseAccess_RunKeyChange_Remote = lock['opened']['connection']['remote'];

  try {
    return getChanges(await runStatements(remote, lock['opened']['auth']['id'], [statement]), 0);
  } catch (error) {
    let fenced: Cli_Commands_DatabaseAccess_RunKeyChange_Fenced = undefined;

    try {
      fenced = await fenceLostWrite(remote, lock['opened']['auth']['id'], lock['operationId'], [{
        sql: 'SELECT key_hash FROM tokens WHERE name = ?1 AND revoked_at IS NULL',
        params: [name],
      }]);
    } catch {
      return undefined;
    }

    if (fenced['held'] === true) {
      Reflect.set(lock, 'operationId', fenced['operationId']);
    }

    const rows: Cli_Commands_DatabaseAccess_RunKeyChange_Rows = getRows(fenced['results'], 0);

    if (rows[0] !== undefined && String(rows[0]['key_hash']) === keyHash) {
      return 1;
    }

    // The write was fenced out, so it never happened; without the lock, another run has started.
    throw (fenced['held'] === true) ? error : new Error(takenOverMessage);
  }
}

/**
 * CLI - Commands - Database Access - Show Database Token Qr.
 *
 * Keys aren't stored in Database mode, so showing a QR code means issuing a new key.
 * Asks first, then rotates the key and prints its QR code.
 *
 * @param {Cli_Commands_DatabaseAccess_ShowDatabaseTokenQr_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_DatabaseAccess_ShowDatabaseTokenQr_Name}       name       - Name.
 *
 * @returns {Cli_Commands_DatabaseAccess_ShowDatabaseTokenQr_Returns}
 *
 * @since UNRELEASED
 */
async function showDatabaseTokenQr(configPath: Cli_Commands_DatabaseAccess_ShowDatabaseTokenQr_ConfigPath, name: Cli_Commands_DatabaseAccess_ShowDatabaseTokenQr_Name): Cli_Commands_DatabaseAccess_ShowDatabaseTokenQr_Returns {
  if (isInteractiveTerminal() === false) {
    throw new Error(nonInteractiveMessage);
  }

  const normalizedName: Cli_Commands_DatabaseAccess_ShowDatabaseTokenQr_NormalizedName = normalizeAccessUsername(name);

  // The terminal's own token is never scanned, so it never gets a QR code.
  if (isCliTokenName(configPath, normalizedName) === true) {
    throw new Error(`${normalizedName} is this computer's access token, so it has no QR code. To give it a new key, run "${getCommandHint(configPath, `access rotate ${normalizedName}`)}".`);
  }

  const lock: Cli_Commands_DatabaseAccess_ShowDatabaseTokenQr_Lock = await lockTokens(configPath, true);

  try {
    const activeTokens: Cli_Commands_DatabaseAccess_ShowDatabaseTokenQr_ActiveTokens = await readActiveTokens(lock['opened']['connection']['remote'], lock['opened']['auth']['id']);

    const found: Cli_Commands_DatabaseAccess_ShowDatabaseTokenQr_Found = activeTokens.find((token) => token['name'] === normalizedName);

    if (found === undefined) {
      throw new Error(`Access token "${normalizedName}" not found.`);
    }

    // No terminal token is ever scanned, whichever computer it belongs to.
    if (found['kind'] === 'cli') {
      throw new Error(`${normalizedName} is a terminal access token for another computer, so it has no QR code. Remove it with "${getCommandHint(configPath, `access remove ${normalizedName}`)}" if that computer no longer needs it.`);
    }

    process.stdout.write(`\nAccess keys aren't stored in Database mode, so showing ${normalizedName}'s QR code gives it a new key. Devices using the old key lose access until they scan it.\n`);

    if (await askToContinue() === false) {
      return;
    }

    await replaceKey(lock, normalizedName);
  } finally {
    await releaseLock(lock['opened']['connection']['remote'], lock['opened']['auth']['id'], lock['operationId']);
  }

  return;
}

export {
  addDatabaseToken,
  issueCliToken,
  listDatabaseTokens,
  removeDatabaseToken,
  rotateDatabaseToken,
  showDatabaseTokenQr,
};
