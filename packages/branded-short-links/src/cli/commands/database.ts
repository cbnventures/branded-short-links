import { mkdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

import { Logger } from '@cbnventures/nova/toolkit';
import prompts from 'prompts';

import { Runner as CloudflareClient } from '../../lib/cloudflare.js';
import { getKeyHint } from '../../lib/key-hint.js';
import { getMigrationsDir } from '../../lib/package-runtime.js';
import { randomAccessKeyPattern } from '../../lib/regex.js';
import { configSchema, databaseConfigSchema } from '../../lib/schema.js';
import { Runner as WranglerAdapter } from '../../lib/wrangler.js';
import {
  buildAddWorkerUrl,
  generateAccessKey,
  normalizeAccessUsername,
} from './access.js';
import {
  getCommandHint,
  loadConfig,
  normalizeConfig,
  restoreConfigBackup,
  saveConfig,
  saveDatabaseConfig,
  writeConfigBackup,
} from './config-io.js';
import { formatCliAccessLine, pickCliTokenName } from './database-cli-access.js';
import {
  buildAuthImport,
  buildContentImport,
  createPepper,
  createRandomId,
  getChanges,
  getRows,
  hashWithPepper,
  isOwnedDatabase,
  lockFence,
  pepperCheckLabel,
  readActiveTokens,
  readContentSnapshot,
  readDatabaseState,
  releaseLock,
  renewLock,
  runStatements,
  sha256Hex,
  takeLock,
  writeFencedMeta,
  writeMarkers,
} from './database-remote.js';
import {
  checkPublicAddress,
  publishWorker,
  requirePublicHost,
  resolveApiToken,
  verifyPermissions,
} from './deploy.js';
import { getEnvFilePath, readEnvValue, writeEnvValue } from './env-file.js';
import {
  generateWranglerToml,
  getDatabaseNames,
  getWranglerTomlPath,
  isDatabaseModeConfig,
} from './generate.js';
import {
  formatAccessTokenCount,
  getKeyChangeWarningLines,
  isInteractiveTerminal,
  printActionNeeded,
  printPurchaseNote,
  printScanBlock,
} from './key-output.js';
import { validateConfig } from './validate.js';

import type {
  Cli_Commands_Database_AskToContinue_Answer,
  Cli_Commands_Database_AskToContinue_Returns,
  Cli_Commands_Database_BuildAdminNameQuestion_Returns,
  Cli_Commands_Database_BuildAdminNameQuestion_TakenNames,
  Cli_Commands_Database_CheckAdminName_NormalizedName,
  Cli_Commands_Database_CheckAdminName_Returns,
  Cli_Commands_Database_CheckAdminName_TakenNames,
  Cli_Commands_Database_CheckAdminName_Value,
  Cli_Commands_Database_Connect_ConfigPath,
  Cli_Commands_Database_Connect_Interactive,
  Cli_Commands_Database_Connect_NeedsHost,
  Cli_Commands_Database_Connect_Returns,
  Cli_Commands_Database_Connect_Settings,
  Cli_Commands_Database_Connect_Target,
  Cli_Commands_Database_Connect_Token,
  Cli_Commands_Database_CountTokenRows_AuthId,
  Cli_Commands_Database_CountTokenRows_Remote,
  Cli_Commands_Database_CountTokenRows_Results,
  Cli_Commands_Database_CountTokenRows_Returns,
  Cli_Commands_Database_CountTokenRows_Row,
  Cli_Commands_Database_DatabaseLimitMessage,
  Cli_Commands_Database_DeleteDatabase_Database,
  Cli_Commands_Database_DeleteDatabase_Outcome,
  Cli_Commands_Database_DeleteDatabase_Remote,
  Cli_Commands_Database_DeleteDatabase_Returns,
  Cli_Commands_Database_DeleteDatabases_Answer,
  Cli_Commands_Database_DeleteDatabases_BoundIds,
  Cli_Commands_Database_DeleteDatabases_ConfigPath,
  Cli_Commands_Database_DeleteDatabases_Connection,
  Cli_Commands_Database_DeleteDatabases_Databases,
  Cli_Commands_Database_DeleteDatabases_Found,
  Cli_Commands_Database_DeleteDatabases_OperationId,
  Cli_Commands_Database_DeleteDatabases_Returns,
  Cli_Commands_Database_DeleteDatabases_Settings,
  Cli_Commands_Database_DeleteDatabases_WorkerName,
  Cli_Commands_Database_DeployDatabaseMode_Auth,
  Cli_Commands_Database_DeployDatabaseMode_Config,
  Cli_Commands_Database_DeployDatabaseMode_ConfigPath,
  Cli_Commands_Database_DeployDatabaseMode_Content,
  Cli_Commands_Database_DeployDatabaseMode_Databases,
  Cli_Commands_Database_DeployDatabaseMode_Interactive,
  Cli_Commands_Database_DeployDatabaseMode_OperationId,
  Cli_Commands_Database_DeployDatabaseMode_Outcome,
  Cli_Commands_Database_DeployDatabaseMode_Pepper,
  Cli_Commands_Database_DeployDatabaseMode_PepperCheck,
  Cli_Commands_Database_DeployDatabaseMode_PublicHost,
  Cli_Commands_Database_DeployDatabaseMode_Remote,
  Cli_Commands_Database_DeployDatabaseMode_Returns,
  Cli_Commands_Database_DeployDatabaseMode_SecretDeferred,
  Cli_Commands_Database_DeployDatabaseMode_SecretNames,
  Cli_Commands_Database_DeployDatabaseMode_Settings,
  Cli_Commands_Database_DeployDatabaseMode_Target,
  Cli_Commands_Database_DeployDatabaseMode_Token,
  Cli_Commands_Database_DeployDatabaseMode_WranglerTomlPath,
  Cli_Commands_Database_DeployFailedMessage,
  Cli_Commands_Database_DisableDatabase_Auth,
  Cli_Commands_Database_DisableDatabase_BackupPath,
  Cli_Commands_Database_DisableDatabase_ConfigModeConfig,
  Cli_Commands_Database_DisableDatabase_ConfigPath,
  Cli_Commands_Database_DisableDatabase_Connection,
  Cli_Commands_Database_DisableDatabase_Content,
  Cli_Commands_Database_DisableDatabase_DatabaseConfig,
  Cli_Commands_Database_DisableDatabase_Databases,
  Cli_Commands_Database_DisableDatabase_ListedTokens,
  Cli_Commands_Database_DisableDatabase_OperationId,
  Cli_Commands_Database_DisableDatabase_Outcome,
  Cli_Commands_Database_DisableDatabase_Paused,
  Cli_Commands_Database_DisableDatabase_PublishAttempted,
  Cli_Commands_Database_DisableDatabase_Raw,
  Cli_Commands_Database_DisableDatabase_Remote,
  Cli_Commands_Database_DisableDatabase_Returns,
  Cli_Commands_Database_DisableDatabase_Settings,
  Cli_Commands_Database_DisableDatabase_Snapshot,
  Cli_Commands_Database_DisableDatabase_Today,
  Cli_Commands_Database_DisableDatabase_Tokens,
  Cli_Commands_Database_DisableDatabase_Users,
  Cli_Commands_Database_DisableDatabase_WranglerTomlPath,
  Cli_Commands_Database_EnableDatabase_Admin,
  Cli_Commands_Database_EnableDatabase_AdminAnswer,
  Cli_Commands_Database_EnableDatabase_AdminName,
  Cli_Commands_Database_EnableDatabase_Auth,
  Cli_Commands_Database_EnableDatabase_BackupPath,
  Cli_Commands_Database_EnableDatabase_ChangingNames,
  Cli_Commands_Database_EnableDatabase_CliToken,
  Cli_Commands_Database_EnableDatabase_Config,
  Cli_Commands_Database_EnableDatabase_ConfigPath,
  Cli_Commands_Database_EnableDatabase_Connection,
  Cli_Commands_Database_EnableDatabase_Content,
  Cli_Commands_Database_EnableDatabase_EnableDone,
  Cli_Commands_Database_EnableDatabase_Existing,
  Cli_Commands_Database_EnableDatabase_ImportedUsers,
  Cli_Commands_Database_EnableDatabase_KeepTokenId,
  Cli_Commands_Database_EnableDatabase_KeptNames,
  Cli_Commands_Database_EnableDatabase_NewKeys,
  Cli_Commands_Database_EnableDatabase_Now,
  Cli_Commands_Database_EnableDatabase_OperationId,
  Cli_Commands_Database_EnableDatabase_Outcome,
  Cli_Commands_Database_EnableDatabase_PendingQrNames,
  Cli_Commands_Database_EnableDatabase_Pepper,
  Cli_Commands_Database_EnableDatabase_PublishAttempted,
  Cli_Commands_Database_EnableDatabase_ReissuedKey,
  Cli_Commands_Database_EnableDatabase_ReissuedUsers,
  Cli_Commands_Database_EnableDatabase_Remote,
  Cli_Commands_Database_EnableDatabase_ReplacedUser,
  Cli_Commands_Database_EnableDatabase_ReplacedUsers,
  Cli_Commands_Database_EnableDatabase_Returns,
  Cli_Commands_Database_EnableDatabase_SecretDeferred,
  Cli_Commands_Database_EnableDatabase_Settings,
  Cli_Commands_Database_EnableDatabase_ShortKeyUsers,
  Cli_Commands_Database_EnableDatabase_Today,
  Cli_Commands_Database_EnableDatabase_UsedBefore,
  Cli_Commands_Database_EnableDatabase_Users,
  Cli_Commands_Database_EnableDatabase_Validation,
  Cli_Commands_Database_EnableDatabase_WranglerTomlPath,
  Cli_Commands_Database_ExportDatabase_ConfigPath,
  Cli_Commands_Database_ExportDatabase_Connection,
  Cli_Commands_Database_ExportDatabase_Current,
  Cli_Commands_Database_ExportDatabase_Databases,
  Cli_Commands_Database_ExportDatabase_Exported,
  Cli_Commands_Database_ExportDatabase_ExportPath,
  Cli_Commands_Database_ExportDatabase_File,
  Cli_Commands_Database_ExportDatabase_Raw,
  Cli_Commands_Database_ExportDatabase_Returns,
  Cli_Commands_Database_ExportDatabase_Settings,
  Cli_Commands_Database_ExportDatabase_Snapshot,
  Cli_Commands_Database_ExportDatabase_Timestamp,
  Cli_Commands_Database_FindDatabases_Adoptable,
  Cli_Commands_Database_FindDatabases_AdoptEmpty,
  Cli_Commands_Database_FindDatabases_Found,
  Cli_Commands_Database_FindDatabases_Located,
  Cli_Commands_Database_FindDatabases_Names,
  Cli_Commands_Database_FindDatabases_Remote,
  Cli_Commands_Database_FindDatabases_Returns,
  Cli_Commands_Database_FindDatabases_Role,
  Cli_Commands_Database_FindDatabases_Roles,
  Cli_Commands_Database_FindDatabases_State,
  Cli_Commands_Database_FindDatabases_States,
  Cli_Commands_Database_FindDatabases_WorkerName,
  Cli_Commands_Database_GenerateDatabaseMode_ConfigPath,
  Cli_Commands_Database_GenerateDatabaseMode_Connection,
  Cli_Commands_Database_GenerateDatabaseMode_Databases,
  Cli_Commands_Database_GenerateDatabaseMode_Returns,
  Cli_Commands_Database_GenerateDatabaseMode_Settings,
  Cli_Commands_Database_GetDeployUnknownMessage_ConfigPath,
  Cli_Commands_Database_GetDeployUnknownMessage_Returns,
  Cli_Commands_Database_GetMissingDatabasesMessage_ConfigPath,
  Cli_Commands_Database_GetMissingDatabasesMessage_Returns,
  Cli_Commands_Database_GetPepperMismatchMessage_ConfigPath,
  Cli_Commands_Database_GetPepperMismatchMessage_Returns,
  Cli_Commands_Database_Migrate_AccountId,
  Cli_Commands_Database_Migrate_DatabaseId,
  Cli_Commands_Database_Migrate_Name,
  Cli_Commands_Database_Migrate_Returns,
  Cli_Commands_Database_Migrate_Role,
  Cli_Commands_Database_Migrate_Token,
  Cli_Commands_Database_NonInteractiveMessage,
  Cli_Commands_Database_OpenDatabaseMode_ConfigPath,
  Cli_Commands_Database_OpenDatabaseMode_Connection,
  Cli_Commands_Database_OpenDatabaseMode_Databases,
  Cli_Commands_Database_OpenDatabaseMode_Interactive,
  Cli_Commands_Database_OpenDatabaseMode_NeedsHost,
  Cli_Commands_Database_OpenDatabaseMode_Raw,
  Cli_Commands_Database_OpenDatabaseMode_Returns,
  Cli_Commands_Database_OpenDatabaseMode_Settings,
  Cli_Commands_Database_ParsePendingQrNames_Parsed,
  Cli_Commands_Database_ParsePendingQrNames_Returns,
  Cli_Commands_Database_ParsePendingQrNames_Value,
  Cli_Commands_Database_PepperEnvKey,
  Cli_Commands_Database_PrepareDatabase_Created,
  Cli_Commands_Database_PrepareDatabase_Existing,
  Cli_Commands_Database_PrepareDatabase_Name,
  Cli_Commands_Database_PrepareDatabase_Remote,
  Cli_Commands_Database_PrepareDatabase_Returns,
  Cli_Commands_Database_PrepareDatabase_Role,
  Cli_Commands_Database_PrepareDatabase_WorkerName,
  Cli_Commands_Database_ReadSettings_ConfigPath,
  Cli_Commands_Database_ReadSettings_Raw,
  Cli_Commands_Database_ReadSettings_Returns,
  Cli_Commands_Database_ReissuePendingQrCodes_Auth,
  Cli_Commands_Database_ReissuePendingQrCodes_ConfigPath,
  Cli_Commands_Database_ReissuePendingQrCodes_Meta,
  Cli_Commands_Database_ReissuePendingQrCodes_Needs,
  Cli_Commands_Database_ReissuePendingQrCodes_NewKeys,
  Cli_Commands_Database_ReissuePendingQrCodes_OperationId,
  Cli_Commands_Database_ReissuePendingQrCodes_PendingNames,
  Cli_Commands_Database_ReissuePendingQrCodes_PendingQrNames,
  Cli_Commands_Database_ReissuePendingQrCodes_Pepper,
  Cli_Commands_Database_ReissuePendingQrCodes_Pronoun,
  Cli_Commands_Database_ReissuePendingQrCodes_PublicHost,
  Cli_Commands_Database_ReissuePendingQrCodes_Remote,
  Cli_Commands_Database_ReissuePendingQrCodes_Results,
  Cli_Commands_Database_ReissuePendingQrCodes_Returns,
  Cli_Commands_Database_RequirePepper_ConfigPath,
  Cli_Commands_Database_RequirePepper_Pepper,
  Cli_Commands_Database_RequirePepper_PepperCheck,
  Cli_Commands_Database_RequirePepper_Returns,
  Cli_Commands_Database_ResolvePepper_AuthId,
  Cli_Commands_Database_ResolvePepper_ConfigDir,
  Cli_Commands_Database_ResolvePepper_ConfigPath,
  Cli_Commands_Database_ResolvePepper_EnvPepper,
  Cli_Commands_Database_ResolvePepper_OperationId,
  Cli_Commands_Database_ResolvePepper_Pepper,
  Cli_Commands_Database_ResolvePepper_PepperCheck,
  Cli_Commands_Database_ResolvePepper_Remote,
  Cli_Commands_Database_ResolvePepper_Returns,
  Cli_Commands_Database_ResolvePepper_State,
  Cli_Commands_Database_SetContentPause_ContentId,
  Cli_Commands_Database_SetContentPause_Reason,
  Cli_Commands_Database_SetContentPause_Remote,
  Cli_Commands_Database_SetContentPause_Returns,
  Cli_Commands_Database_UploadPepper_Outcome,
  Cli_Commands_Database_UploadPepper_Pepper,
  Cli_Commands_Database_UploadPepper_Remote,
  Cli_Commands_Database_UploadPepper_Returns,
  Cli_Commands_Database_UploadPepper_WorkerName,
} from '../../types/cli/commands/database.d.ts';

/**
 * CLI - Commands - Database - Limit Message.
 *
 * Shown when Cloudflare won't create a database because the account has reached
 * its D1 database limit.
 *
 * @since UNRELEASED
 */
const databaseLimitMessage: Cli_Commands_Database_DatabaseLimitMessage = 'Database mode needs two D1 databases, and your Cloudflare account has reached its database limit. Delete databases you don\'t use, or upgrade your Cloudflare plan.';

/**
 * CLI - Commands - Database - Deploy Failed Message.
 *
 * Shown when a key-changing deploy failed before publishing, after config.json went
 * back to its backup.
 *
 * @since UNRELEASED
 */
const deployFailedMessage: Cli_Commands_Database_DeployFailedMessage = 'The deploy failed, so nothing changed. Your devices keep their current access keys.';

/**
 * CLI - Commands - Database - Non Interactive Message.
 *
 * Shown when a Database-mode command runs without a terminal, where keys would end
 * up in logs.
 *
 * @since UNRELEASED
 */
const nonInteractiveMessage: Cli_Commands_Database_NonInteractiveMessage = 'Run this command on your computer.';

/**
 * CLI - Commands - Database - Pepper Env Key.
 *
 * Name of the token pepper in the .env file and of the Worker secret. Both use the
 * same name.
 *
 * @since UNRELEASED
 */
const pepperEnvKey: Cli_Commands_Database_PepperEnvKey = 'BSL_TOKEN_PEPPER';

/**
 * CLI - Commands - Database - Ask To Continue.
 *
 * Asks "Continue? (y/N)" with No as the default. A cancelled prompt counts as No, so
 * nothing changes.
 *
 * @returns {Cli_Commands_Database_AskToContinue_Returns}
 *
 * @since UNRELEASED
 */
async function askToContinue(): Cli_Commands_Database_AskToContinue_Returns {
  const answer: Cli_Commands_Database_AskToContinue_Answer = await prompts({
    type: 'confirm',
    name: 'proceed',
    message: 'Continue?',
    initial: false,
  });

  return answer['proceed'] === true;
}

/**
 * CLI - Commands - Database - Build Admin Name Question.
 *
 * The prompt for a new Admin token's name. It has no suggested name, so the name is
 * always typed, and it asks again for an invalid name or one an active token has.
 *
 * @param {Cli_Commands_Database_BuildAdminNameQuestion_TakenNames} takenNames - Taken names.
 *
 * @returns {Cli_Commands_Database_BuildAdminNameQuestion_Returns}
 *
 * @since UNRELEASED
 */
function buildAdminNameQuestion(takenNames: Cli_Commands_Database_BuildAdminNameQuestion_TakenNames): Cli_Commands_Database_BuildAdminNameQuestion_Returns {
  return {
    type: 'text',
    name: 'adminName',
    message: 'Name for the new Admin token:',
    validate: (value) => checkAdminName(value, takenNames),
  };
}

/**
 * CLI - Commands - Database - Check Admin Name.
 *
 * Checks the name typed for the new Admin token: it must be a valid token name and
 * not one an active token already has. Returns true or the reason it can't be used.
 *
 * @param {Cli_Commands_Database_CheckAdminName_Value}      value      - Value.
 * @param {Cli_Commands_Database_CheckAdminName_TakenNames} takenNames - Taken names.
 *
 * @returns {Cli_Commands_Database_CheckAdminName_Returns}
 *
 * @since UNRELEASED
 */
function checkAdminName(value: Cli_Commands_Database_CheckAdminName_Value, takenNames: Cli_Commands_Database_CheckAdminName_TakenNames): Cli_Commands_Database_CheckAdminName_Returns {
  try {
    const normalizedName: Cli_Commands_Database_CheckAdminName_NormalizedName = normalizeAccessUsername(String(value));

    return (takenNames.includes(normalizedName) === true) ? `Access token "${normalizedName}" already exists.` : true;
  } catch (error) {
    return (error instanceof Error) ? error['message'] : String(error);
  }
}

/**
 * CLI - Commands - Database - Connect.
 *
 * Resolves and checks the Cloudflare API token, including the D1 permission, and
 * finds the account the Worker deploys to, plus the host it answers on when the
 * command needs one (a workers.dev Worker needs its subdomain for that).
 *
 * @param {Cli_Commands_Database_Connect_Settings}    settings    - Settings.
 * @param {Cli_Commands_Database_Connect_Interactive} interactive - Interactive.
 * @param {Cli_Commands_Database_Connect_ConfigPath}  configPath  - Config path.
 * @param {Cli_Commands_Database_Connect_NeedsHost}   [needsHost] - Needs host.
 *
 * @returns {Cli_Commands_Database_Connect_Returns}
 *
 * @since UNRELEASED
 */
async function connect(settings: Cli_Commands_Database_Connect_Settings, interactive: Cli_Commands_Database_Connect_Interactive, configPath: Cli_Commands_Database_Connect_ConfigPath, needsHost: Cli_Commands_Database_Connect_NeedsHost = true): Cli_Commands_Database_Connect_Returns {
  const token: Cli_Commands_Database_Connect_Token = await resolveApiToken(interactive, dirname(resolve(configPath)));
  const target: Cli_Commands_Database_Connect_Target = await verifyPermissions(token, settings, dirname(resolve(configPath)), interactive, true, needsHost);

  return {
    token,
    target,
    remote: {
      token,
      accountId: target['accountId'],
      configPath,
    },
  };
}

/**
 * CLI - Commands - Database - Delete Databases.
 *
 * Deletes the Worker's two databases after the person types the Worker name. Only
 * databases marked as this Worker's are deleted, never while the deployed Worker
 * still binds one, content first and auth last.
 *
 * @param {Cli_Commands_Database_DeleteDatabases_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Commands_Database_DeleteDatabases_Returns}
 *
 * @since UNRELEASED
 */
async function deleteDatabases(configPath: Cli_Commands_Database_DeleteDatabases_ConfigPath): Cli_Commands_Database_DeleteDatabases_Returns {
  if (isInteractiveTerminal() === false) {
    throw new Error(nonInteractiveMessage);
  }

  const settings: Cli_Commands_Database_DeleteDatabases_Settings = readSettings(configPath);
  const workerName: Cli_Commands_Database_DeleteDatabases_WorkerName = settings['worker_name'];
  const connection: Cli_Commands_Database_DeleteDatabases_Connection = await connect(settings, true, configPath, false);
  const databases: Cli_Commands_Database_DeleteDatabases_Databases = await findDatabases(connection['remote'], workerName);
  const found: Cli_Commands_Database_DeleteDatabases_Found = [
    databases['content'],
    databases['auth'],
  ].filter((database) => database !== undefined);

  if (found['length'] === 0) {
    Logger.info('There are no databases to delete.');

    return;
  }

  const boundIds: Cli_Commands_Database_DeleteDatabases_BoundIds = await CloudflareClient.getWorkerDatabaseIds(connection['token'], connection['remote']['accountId'], workerName) ?? [];

  if (found.some((database) => boundIds.includes(database['id'])) === true) {
    throw new Error(`This Worker still uses its databases. Run "${getCommandHint(configPath, 'database disable')}" first, or run "${getCommandHint(configPath, 'deploy')}" if disable didn't finish.`);
  }

  const answer: Cli_Commands_Database_DeleteDatabases_Answer = await prompts({
    type: 'text',
    name: 'workerName',
    message: `Type the Worker name (${workerName}) to delete its databases:`,
  });

  if (answer['workerName'] !== workerName) {
    Logger.info('The name didn\'t match, so nothing was deleted.');

    return;
  }

  const operationId: Cli_Commands_Database_DeleteDatabases_OperationId = createRandomId();

  if (databases['auth'] !== undefined) {
    await takeLock(connection['remote'], databases['auth']['id'], operationId);
  }

  // The content database goes first, so the auth database, which holds the lock, is deleted last.
  if (databases['content'] !== undefined) {
    await deleteDatabase(connection['remote'], databases['content']);
  }

  if (databases['auth'] !== undefined) {
    await deleteDatabase(connection['remote'], databases['auth']);
  }

  return;
}

/**
 * CLI - Commands - Database - Delete Database.
 *
 * Deletes one database and says so. A database that is already gone counts as
 * deleted, so a delete that stopped halfway can run again.
 *
 * @param {Cli_Commands_Database_DeleteDatabase_Remote}   remote   - Remote.
 * @param {Cli_Commands_Database_DeleteDatabase_Database} database - Database.
 *
 * @returns {Cli_Commands_Database_DeleteDatabase_Returns}
 *
 * @since UNRELEASED
 */
async function deleteDatabase(remote: Cli_Commands_Database_DeleteDatabase_Remote, database: Cli_Commands_Database_DeleteDatabase_Database): Cli_Commands_Database_DeleteDatabase_Returns {
  const outcome: Cli_Commands_Database_DeleteDatabase_Outcome = await CloudflareClient.deleteD1Database(remote['token'], remote['accountId'], database['id']);

  Logger.info((outcome === 'deleted') ? `Deleted ${database['name']}.` : `${database['name']} was already deleted.`);

  return;
}

/**
 * CLI - Commands - Database - Deploy Database Mode.
 *
 * Deploys a Database-mode Worker under the Worker lock: applies the shipped migrations
 * to both databases, checks the token pepper, uploads it when the Worker lacks it, and
 * publishes the Worker with both database bindings.
 *
 * @param {Cli_Commands_Database_DeployDatabaseMode_ConfigPath}  configPath  - Config path.
 * @param {Cli_Commands_Database_DeployDatabaseMode_Token}       token       - Token.
 * @param {Cli_Commands_Database_DeployDatabaseMode_Interactive} interactive - Interactive.
 *
 * @returns {Cli_Commands_Database_DeployDatabaseMode_Returns}
 *
 * @since UNRELEASED
 */
async function deployDatabaseMode(configPath: Cli_Commands_Database_DeployDatabaseMode_ConfigPath, token: Cli_Commands_Database_DeployDatabaseMode_Token, interactive: Cli_Commands_Database_DeployDatabaseMode_Interactive): Cli_Commands_Database_DeployDatabaseMode_Returns {
  const config: Cli_Commands_Database_DeployDatabaseMode_Config = databaseConfigSchema.parse(loadConfig(configPath));
  const settings: Cli_Commands_Database_DeployDatabaseMode_Settings = config['settings'];

  Logger.info('Verifying API token permissions...');

  const target: Cli_Commands_Database_DeployDatabaseMode_Target = await verifyPermissions(token, settings, dirname(resolve(configPath)), interactive, true);
  const remote: Cli_Commands_Database_DeployDatabaseMode_Remote = {
    token,
    accountId: target['accountId'],
    configPath,
  };

  Logger.info('Permissions verified.');

  const databases: Cli_Commands_Database_DeployDatabaseMode_Databases = await findDatabases(remote, settings['worker_name']);
  const content: Cli_Commands_Database_DeployDatabaseMode_Content = databases['content'];
  const auth: Cli_Commands_Database_DeployDatabaseMode_Auth = databases['auth'];

  if (content === undefined || auth === undefined) {
    throw new Error(getMissingDatabasesMessage(configPath));
  }

  const operationId: Cli_Commands_Database_DeployDatabaseMode_OperationId = createRandomId();

  await takeLock(remote, auth['id'], operationId);

  try {
    migrate(remote['accountId'], 'content', content['name'], content['id'], remote['token']);

    await renewLock(remote, auth['id'], operationId);

    migrate(remote['accountId'], 'auth', auth['name'], auth['id'], remote['token']);

    await renewLock(remote, auth['id'], operationId);

    const pepper: Cli_Commands_Database_DeployDatabaseMode_Pepper = readEnvValue(pepperEnvKey, dirname(resolve(configPath)));
    const pepperCheck: Cli_Commands_Database_DeployDatabaseMode_PepperCheck = auth['state']['meta']['pepper_check'];

    // A deploy never uploads a pepper that differs from the one the auth database was set up with.
    if (
      pepper === undefined
      || pepperCheck === undefined
      || hashWithPepper(pepper, pepperCheckLabel) !== pepperCheck
    ) {
      throw new Error(getPepperMismatchMessage(configPath));
    }

    const secretNames: Cli_Commands_Database_DeployDatabaseMode_SecretNames = await CloudflareClient.listWorkerSecretNames(token, remote['accountId'], settings['worker_name']);
    let secretDeferred: Cli_Commands_Database_DeployDatabaseMode_SecretDeferred = false;

    if (secretNames.includes(pepperEnvKey) === false) {
      secretDeferred = (await CloudflareClient.putWorkerSecret(token, remote['accountId'], settings['worker_name'], pepperEnvKey, pepper)) === 'missing_worker';
    }

    Logger.info('Generating wrangler.toml...');

    const wranglerTomlPath: Cli_Commands_Database_DeployDatabaseMode_WranglerTomlPath = getWranglerTomlPath(configPath);

    generateWranglerToml(configPath, wranglerTomlPath, remote['accountId'], {
      contentId: content['id'],
      authId: auth['id'],
    });

    Logger.info('Deploying worker...');

    const outcome: Cli_Commands_Database_DeployDatabaseMode_Outcome = await publishWorker(token, remote['accountId'], settings['worker_name'], wranglerTomlPath);

    if (outcome === 'failed') {
      throw new Error('Worker deployment failed.');
    }

    if (secretDeferred === true) {
      await CloudflareClient.putWorkerSecret(token, remote['accountId'], settings['worker_name'], pepperEnvKey, pepper);
    }

    if (outcome === 'unknown') {
      Logger.warn(`Couldn't confirm the deploy. Run "${getCommandHint(configPath, 'deploy')}" again.`);
    } else {
      Logger.info('Worker deployed.');
    }

    const publicHost: Cli_Commands_Database_DeployDatabaseMode_PublicHost = requirePublicHost(target);

    await checkPublicAddress(token, target, settings['worker_name'], publicHost);

    Logger.info('Deploy complete.');

    await reissuePendingQrCodes(configPath, remote, auth, operationId, pepper, publicHost);
  } finally {
    await releaseLock(remote, auth['id'], operationId);
  }

  return;
}

/**
 * CLI - Commands - Database - Disable Database.
 *
 * Switches a Worker back to Config mode: pauses app edits, writes the database's links,
 * trackers, and settings into config.json with a new viewer key per access token,
 * deploys, and prints the QR codes last. The databases are left as they are.
 *
 * @param {Cli_Commands_Database_DisableDatabase_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Commands_Database_DisableDatabase_Returns}
 *
 * @since UNRELEASED
 */
async function disableDatabase(configPath: Cli_Commands_Database_DisableDatabase_ConfigPath): Cli_Commands_Database_DisableDatabase_Returns {
  if (isInteractiveTerminal() === false) {
    throw new Error(nonInteractiveMessage);
  }

  const raw: Cli_Commands_Database_DisableDatabase_Raw = loadConfig(configPath);

  if (isDatabaseModeConfig(raw) === false) {
    throw new Error('Database mode isn\'t on for this Worker.');
  }

  const databaseConfig: Cli_Commands_Database_DisableDatabase_DatabaseConfig = databaseConfigSchema.parse(raw);
  const settings: Cli_Commands_Database_DisableDatabase_Settings = databaseConfig['settings'];
  const connection: Cli_Commands_Database_DisableDatabase_Connection = await connect(settings, true, configPath);
  const remote: Cli_Commands_Database_DisableDatabase_Remote = connection['remote'];
  const databases: Cli_Commands_Database_DisableDatabase_Databases = await findDatabases(remote, settings['worker_name']);
  const content: Cli_Commands_Database_DisableDatabase_Content = databases['content'];
  const auth: Cli_Commands_Database_DisableDatabase_Auth = databases['auth'];

  if (content === undefined || auth === undefined) {
    throw new Error(getMissingDatabasesMessage(configPath));
  }

  // Every computer's terminal token stays out of config.json: Config mode edits links in the file.
  const listedTokens: Cli_Commands_Database_DisableDatabase_ListedTokens = (await readActiveTokens(remote, auth['id'])).filter((token) => token['kind'] !== 'cli');

  process.stdout.write('\nSwitching to Config mode removes roles. Every device will need to scan a new QR code.\n');

  if (listedTokens['length'] > 0) {
    process.stdout.write(`${getKeyChangeWarningLines(listedTokens.map((token) => token['name'])).join('\n')}\n`);
  }

  if (await askToContinue() === false) {
    return;
  }

  const operationId: Cli_Commands_Database_DisableDatabase_OperationId = createRandomId();
  let backupPath: Cli_Commands_Database_DisableDatabase_BackupPath = undefined;
  let paused: Cli_Commands_Database_DisableDatabase_Paused = false;
  let publishAttempted: Cli_Commands_Database_DisableDatabase_PublishAttempted = false;

  await takeLock(remote, auth['id'], operationId);

  try {
    // From here every app edit gets 409, so nothing is saved after the snapshot below is read.
    await setContentPause(remote, content['id'], 'disable');

    paused = true;

    await renewLock(remote, auth['id'], operationId);

    const snapshot: Cli_Commands_Database_DisableDatabase_Snapshot = await readContentSnapshot(remote, content['id']);
    const tokens: Cli_Commands_Database_DisableDatabase_Tokens = await readActiveTokens(remote, auth['id']);
    const today: Cli_Commands_Database_DisableDatabase_Today = new Date().toISOString().slice(0, 10);
    const users: Cli_Commands_Database_DisableDatabase_Users = tokens.filter((token) => token['kind'] !== 'cli').map((token) => ({
      username: token['name'],
      access_key: generateAccessKey(),
      replaced_key_hash: `hmac:${token['keyHash']}`,
      replaced_at: today,
    }));
    const configModeConfig: Cli_Commands_Database_DisableDatabase_ConfigModeConfig = configSchema.parse({
      links: snapshot['links'],
      trackers: snapshot['trackers'],
      notifiers: databaseConfig['notifiers'],
      settings: {
        ...settings,
        mode: 'config',
      },
      ...((users['length'] === 0) ? {} : { app_access: { users } }),
    });

    backupPath = writeConfigBackup(configPath);

    saveConfig(configPath, configModeConfig);

    const wranglerTomlPath: Cli_Commands_Database_DisableDatabase_WranglerTomlPath = getWranglerTomlPath(configPath);

    generateWranglerToml(configPath, wranglerTomlPath, remote['accountId']);

    Logger.info('Deploying worker...');

    publishAttempted = true;

    const outcome: Cli_Commands_Database_DisableDatabase_Outcome = await publishWorker(connection['token'], remote['accountId'], settings['worker_name'], wranglerTomlPath);

    if (outcome === 'failed') {
      restoreConfigBackup(configPath, backupPath);

      await setContentPause(remote, content['id'], undefined);

      Logger.error(deployFailedMessage);

      process.exitCode = 1;

      return;
    }

    if (outcome === 'published') {
      // A later enable must issue a new Admin token instead of trusting this one.
      await writeFencedMeta(remote, auth['id'], operationId, 'enable_done', undefined);

      Logger.info('Worker deployed.');

      await checkPublicAddress(connection['token'], connection['target'], settings['worker_name'], requirePublicHost(connection['target']));

      Logger.info('Deploy complete.');
    } else {
      Logger.warn(getDeployUnknownMessage(configPath));
    }

    if (users['length'] > 0) {
      printActionNeeded(users.map((user) => ({
        name: user['username'],
        addWorkerUrl: buildAddWorkerUrl(requirePublicHost(connection['target']), user['username'], user['access_key']),
      })), configPath);
    }
  } catch (error) {
    if (publishAttempted === false) {
      if (backupPath !== undefined) {
        restoreConfigBackup(configPath, backupPath);
      }

      if (paused === true) {
        await setContentPause(remote, content['id'], undefined);
      }
    }

    throw error;
  } finally {
    await releaseLock(remote, auth['id'], operationId);
  }

  return;
}

/**
 * CLI - Commands - Database - Enable Database.
 *
 * Moves a Config-mode Worker's links, trackers, settings, and access to its two D1
 * databases and deploys it in Database mode. Every step checks what is already done,
 * so the command can run again after any failure.
 *
 * @param {Cli_Commands_Database_EnableDatabase_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Commands_Database_EnableDatabase_Returns}
 *
 * @since UNRELEASED
 */
async function enableDatabase(configPath: Cli_Commands_Database_EnableDatabase_ConfigPath): Cli_Commands_Database_EnableDatabase_Returns {
  if (isInteractiveTerminal() === false) {
    throw new Error(nonInteractiveMessage);
  }

  if (isDatabaseModeConfig(loadConfig(configPath)) === true) {
    throw new Error(`Database mode is already on. Run "${getCommandHint(configPath, 'deploy')}" to publish it again.`);
  }

  const validation: Cli_Commands_Database_EnableDatabase_Validation = validateConfig(configPath);

  if (validation['valid'] === false) {
    throw new Error([
      'Config is invalid:',
      ...validation['errors'].map((error) => `  - ${error}`),
    ].join('\n'));
  }

  const config: Cli_Commands_Database_EnableDatabase_Config = configSchema.parse(loadConfig(configPath));
  const settings: Cli_Commands_Database_EnableDatabase_Settings = config['settings'];
  const users: Cli_Commands_Database_EnableDatabase_Users = (config['app_access'] === undefined) ? [] : config['app_access']['users'];
  const shortKeyUsers: Cli_Commands_Database_EnableDatabase_ShortKeyUsers = users.filter((user) => randomAccessKeyPattern.test(user['access_key']) === false);
  const connection: Cli_Commands_Database_EnableDatabase_Connection = await connect(settings, true, configPath);
  const remote: Cli_Commands_Database_EnableDatabase_Remote = connection['remote'];
  const existing: Cli_Commands_Database_EnableDatabase_Existing = await findDatabases(remote, settings['worker_name'], true);
  const enableDone: Cli_Commands_Database_EnableDatabase_EnableDone = existing['auth'] !== undefined && existing['auth']['state']['meta']['enable_done'] !== undefined;
  const usedBefore: Cli_Commands_Database_EnableDatabase_UsedBefore = existing['auth'] !== undefined && await countTokenRows(remote, existing['auth']['id']) > 0;
  const pendingQrNames: Cli_Commands_Database_EnableDatabase_PendingQrNames = (enableDone === true || existing['auth'] === undefined) ? [] : parsePendingQrNames(existing['auth']['state']['meta']['enable_pending_qr']);

  // A key an earlier run made but never confirmed printing may sit unseen in config.json, so it is issued again.
  const reissuedUsers: Cli_Commands_Database_EnableDatabase_ReissuedUsers = users.filter((user) => pendingQrNames.includes(user['username']) === true && randomAccessKeyPattern.test(user['access_key']) === true);
  const changingNames: Cli_Commands_Database_EnableDatabase_ChangingNames = [
    ...shortKeyUsers,
    ...reissuedUsers,
  ].map((user) => user['username']);

  /* One confirmation before anything changes: the purchase note, then every key that will change. */
  printPurchaseNote();

  if (usedBefore === true) {
    process.stdout.write('Database mode was used before. Links, trackers and settings in the database will be replaced with the ones in config.json.\n');
  }

  if (changingNames['length'] > 0) {
    process.stdout.write(`${getKeyChangeWarningLines(changingNames).join('\n')}\n`);
  }

  if (await askToContinue() === false) {
    return;
  }

  let adminName: Cli_Commands_Database_EnableDatabase_AdminName = undefined;

  if (enableDone === false) {
    const adminAnswer: Cli_Commands_Database_EnableDatabase_AdminAnswer = await prompts(buildAdminNameQuestion(users.map((user) => user['username'])));

    if (typeof adminAnswer['adminName'] !== 'string') {
      return;
    }

    adminName = normalizeAccessUsername(adminAnswer['adminName']);
  }

  /* Find or create both databases, apply their migrations, and mark them as this Worker's. */
  const content: Cli_Commands_Database_EnableDatabase_Content = await prepareDatabase(remote, 'content', settings['worker_name'], existing['content']);
  const auth: Cli_Commands_Database_EnableDatabase_Auth = await prepareDatabase(remote, 'auth', settings['worker_name'], existing['auth']);
  const operationId: Cli_Commands_Database_EnableDatabase_OperationId = createRandomId();
  let backupPath: Cli_Commands_Database_EnableDatabase_BackupPath = undefined;
  let publishAttempted: Cli_Commands_Database_EnableDatabase_PublishAttempted = false;

  await takeLock(remote, auth['id'], operationId);

  try {
    const pepper: Cli_Commands_Database_EnableDatabase_Pepper = await resolvePepper(remote, auth['id'], operationId, configPath);
    const secretDeferred: Cli_Commands_Database_EnableDatabase_SecretDeferred = await uploadPepper(remote, settings['worker_name'], pepper);

    /* The backup first, then the new keys, so the keys the Worker gets are always on disk. */
    backupPath = writeConfigBackup(configPath);

    const now: Cli_Commands_Database_EnableDatabase_Now = Date.now();
    const today: Cli_Commands_Database_EnableDatabase_Today = new Date(now).toISOString().slice(0, 10);
    const replacedUsers: Cli_Commands_Database_EnableDatabase_ReplacedUsers = shortKeyUsers.map((user) => ({
      username: user['username'],
      oldKey: user['access_key'],
      newKey: generateAccessKey(),
    }));
    const newKeys: Cli_Commands_Database_EnableDatabase_NewKeys = new Map();

    for (const user of replacedUsers) {
      newKeys.set(user['username'], user['newKey']);
    }

    for (const user of reissuedUsers) {
      newKeys.set(user['username'], generateAccessKey());
    }

    const importedUsers: Cli_Commands_Database_EnableDatabase_ImportedUsers = users.map((user) => {
      const replacedUser: Cli_Commands_Database_EnableDatabase_ReplacedUser = replacedUsers.find((candidate) => candidate['username'] === user['username']);
      const reissuedKey: Cli_Commands_Database_EnableDatabase_ReissuedKey = newKeys.get(user['username']);

      if (replacedUser === undefined && reissuedKey !== undefined) {
        return {
          ...user,
          access_key: reissuedKey,
        };
      }

      if (replacedUser === undefined) {
        return user;
      }

      return {
        username: user['username'],
        access_key: replacedUser['newKey'],
        replaced_key_hash: `sha256:${sha256Hex(replacedUser['oldKey'])}`,
        replaced_at: today,
      };
    });

    if (newKeys['size'] > 0) {
      saveConfig(configPath, {
        ...config,
        app_access: { users: importedUsers },
      });
    }

    const admin: Cli_Commands_Database_EnableDatabase_Admin = (adminName === undefined) ? undefined : {
      id: createRandomId(),
      name: adminName,
      key: generateAccessKey(),
    };
    const keepTokenId: Cli_Commands_Database_EnableDatabase_KeepTokenId = (enableDone === true) ? auth['state']['meta']['enable_admin'] : undefined;
    const keptNames: Cli_Commands_Database_EnableDatabase_KeptNames = (keepTokenId === undefined) ? [] : (await readActiveTokens(remote, auth['id'])).filter((token) => token['id'] === keepTokenId).map((token) => token['name']);

    // The terminal's own Admin token: new on every run, never a QR code, and kept only in config.json.
    const cliToken: Cli_Commands_Database_EnableDatabase_CliToken = {
      id: createRandomId(),
      name: pickCliTokenName([
        ...importedUsers.map((user) => user['username']),
        ...((admin === undefined) ? [] : [admin['name']]),
        ...keptNames,
      ]),
      key: generateAccessKey(),
    };

    /* Auth first, then content, each in one batch. */
    await renewLock(remote, auth['id'], operationId);

    await runStatements(remote, auth['id'], [
      ...buildAuthImport({
        operationId,
        now,
        viewers: importedUsers.map((user) => ({
          name: user['username'],
          keyHash: hashWithPepper(pepper, user['access_key']),
          keyHint: getKeyHint(user['access_key']) ?? '',
        })),
        replacements: replacedUsers.map((user) => ({
          name: user['username'],
          oldKeyHash: hashWithPepper(pepper, user['oldKey']),
        })),
        admin: (admin === undefined) ? undefined : {
          id: admin['id'],
          name: admin['name'],
          keyHash: hashWithPepper(pepper, admin['key']),
          keyHint: getKeyHint(admin['key']) ?? '',
        },
        cli: {
          id: cliToken['id'],
          name: cliToken['name'],
          keyHash: hashWithPepper(pepper, cliToken['key']),
          keyHint: getKeyHint(cliToken['key']) ?? '',
        },
        keepTokenId,
      }),
      {
        // Every token whose new key exists only in this run; cleared once its QR code is printed.
        sql: `INSERT INTO meta (key, value) SELECT 'enable_pending_qr', ?2 WHERE ${lockFence(1)} ON CONFLICT (key) DO UPDATE SET value = excluded.value`,
        params: [
          operationId,
          JSON.stringify([
            ...((admin === undefined) ? [] : [admin['name']]),
            ...newKeys.keys(),
          ]),
        ],
      },
    ]);

    await renewLock(remote, auth['id'], operationId);

    await runStatements(remote, content['id'], buildContentImport({
      now,
      links: config['links'],
      trackers: config['trackers'],
    }));

    await renewLock(remote, auth['id'], operationId);

    /* Switch config.json to Database mode and deploy. */
    saveDatabaseConfig(configPath, {
      notifiers: config['notifiers'] ?? [],
      settings: {
        ...settings,
        mode: 'database',
      },
      cli_access: {
        name: cliToken['name'],
        key: cliToken['key'],
      },
    });

    const wranglerTomlPath: Cli_Commands_Database_EnableDatabase_WranglerTomlPath = getWranglerTomlPath(configPath);

    generateWranglerToml(configPath, wranglerTomlPath, remote['accountId'], {
      contentId: content['id'],
      authId: auth['id'],
    });

    Logger.info('Deploying worker...');

    publishAttempted = true;

    const outcome: Cli_Commands_Database_EnableDatabase_Outcome = await publishWorker(connection['token'], remote['accountId'], settings['worker_name'], wranglerTomlPath);

    if (outcome === 'failed') {
      restoreConfigBackup(configPath, backupPath);

      Logger.error(deployFailedMessage);

      process.exitCode = 1;

      return;
    }

    if (secretDeferred === true) {
      await CloudflareClient.putWorkerSecret(connection['token'], remote['accountId'], settings['worker_name'], pepperEnvKey, pepper);
    }

    if (outcome === 'published') {
      Logger.info('Worker deployed.');

      await checkPublicAddress(connection['token'], connection['target'], settings['worker_name'], requirePublicHost(connection['target']));

      Logger.info('Deploy complete.');
    } else {
      Logger.warn(getDeployUnknownMessage(configPath));
    }

    if (admin !== undefined) {
      process.stdout.write('\n');

      printScanBlock(admin['name'], buildAddWorkerUrl(requirePublicHost(connection['target']), admin['name'], admin['key']));
    }

    Logger.info(formatCliAccessLine(cliToken['name']));

    // The warning block comes last, so it can't scroll away.
    if (newKeys['size'] > 0) {
      printActionNeeded([...newKeys.entries()].map((entry) => ({
        name: entry[0],
        addWorkerUrl: buildAddWorkerUrl(requirePublicHost(connection['target']), entry[0], entry[1]),
      })), configPath);
    }

    await writeFencedMeta(remote, auth['id'], operationId, 'enable_done', String(now));

    await writeFencedMeta(remote, auth['id'], operationId, 'enable_pending_qr', undefined);
  } catch (error) {
    if (publishAttempted === false && backupPath !== undefined) {
      restoreConfigBackup(configPath, backupPath);
    }

    throw error;
  } finally {
    await releaseLock(remote, auth['id'], operationId);
  }

  return;
}

/**
 * CLI - Commands - Database - Export Database.
 *
 * Writes a Config-mode config.json from the content database. Tokens and click counts
 * are left out. The file is created readable only by its owner, outside the project
 * by default, because it holds tracker secrets.
 *
 * @param {Cli_Commands_Database_ExportDatabase_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_Database_ExportDatabase_File}       [file]     - File.
 *
 * @returns {Cli_Commands_Database_ExportDatabase_Returns}
 *
 * @since UNRELEASED
 */
async function exportDatabase(configPath: Cli_Commands_Database_ExportDatabase_ConfigPath, file?: Cli_Commands_Database_ExportDatabase_File): Cli_Commands_Database_ExportDatabase_Returns {
  const raw: Cli_Commands_Database_ExportDatabase_Raw = loadConfig(configPath);
  const current: Cli_Commands_Database_ExportDatabase_Current = (isDatabaseModeConfig(raw) === true) ? databaseConfigSchema.parse(raw) : configSchema.parse(raw);
  const settings: Cli_Commands_Database_ExportDatabase_Settings = current['settings'];
  const connection: Cli_Commands_Database_ExportDatabase_Connection = await connect(settings, isInteractiveTerminal(), configPath, false);
  const databases: Cli_Commands_Database_ExportDatabase_Databases = await findDatabases(connection['remote'], settings['worker_name']);

  if (databases['content'] === undefined) {
    throw new Error(getMissingDatabasesMessage(configPath));
  }

  const snapshot: Cli_Commands_Database_ExportDatabase_Snapshot = await readContentSnapshot(connection['remote'], databases['content']['id']);
  const exported: Cli_Commands_Database_ExportDatabase_Exported = configSchema.parse({
    links: snapshot['links'],
    trackers: snapshot['trackers'],
    notifiers: current['notifiers'] ?? [],
    settings: {
      worker_name: settings['worker_name'],
      base_domain: settings['base_domain'],
      show_response_output: settings['show_response_output'],
    },
  });
  const timestamp: Cli_Commands_Database_ExportDatabase_Timestamp = `${new Date().toISOString().slice(0, 19).replaceAll(':', '-')}Z`;
  const exportPath: Cli_Commands_Database_ExportDatabase_ExportPath = (file === undefined) ? join(homedir(), '.bsl', 'exports', `${settings['worker_name']}-${timestamp}.json`) : resolve(file);

  mkdirSync(dirname(exportPath), {
    recursive: true,
    mode: parseInt('700', 8),
  });

  try {
    // Created with owner-only permissions from the start; an existing file is never overwritten.
    writeFileSync(exportPath, `${JSON.stringify(normalizeConfig(exported), null, 2)}\n`, {
      mode: parseInt('600', 8),
      flag: 'wx',
    });
  } catch (error) {
    if (error instanceof Error && Reflect.get(error, 'code') === 'EEXIST') {
      throw new Error(`"${exportPath}" already exists. Choose another file.`);
    }

    throw error;
  }

  Logger.info(`Exported the database to "${exportPath}".`);

  return exportPath;
}

/**
 * CLI - Commands - Database - Generate Database Mode.
 *
 * Generates wrangler.toml for a Database-mode Worker, which needs both database IDs
 * from Cloudflare because config.json never holds them.
 *
 * @param {Cli_Commands_Database_GenerateDatabaseMode_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Commands_Database_GenerateDatabaseMode_Returns}
 *
 * @since UNRELEASED
 */
async function generateDatabaseMode(configPath: Cli_Commands_Database_GenerateDatabaseMode_ConfigPath): Cli_Commands_Database_GenerateDatabaseMode_Returns {
  const settings: Cli_Commands_Database_GenerateDatabaseMode_Settings = readSettings(configPath);
  const connection: Cli_Commands_Database_GenerateDatabaseMode_Connection = await connect(settings, false, configPath, false);
  const databases: Cli_Commands_Database_GenerateDatabaseMode_Databases = await findDatabases(connection['remote'], settings['worker_name']);

  if (databases['content'] === undefined || databases['auth'] === undefined) {
    throw new Error(getMissingDatabasesMessage(configPath));
  }

  generateWranglerToml(configPath, getWranglerTomlPath(configPath), connection['remote']['accountId'], {
    contentId: databases['content']['id'],
    authId: databases['auth']['id'],
  });

  return;
}

/**
 * CLI - Commands - Database - Get Deploy Unknown Message.
 *
 * Shown when a key-changing deploy may or may not have been published. The new keys
 * are already saved, so running the deploy again is safe.
 *
 * @param {Cli_Commands_Database_GetDeployUnknownMessage_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Commands_Database_GetDeployUnknownMessage_Returns}
 *
 * @since UNRELEASED
 */
function getDeployUnknownMessage(configPath: Cli_Commands_Database_GetDeployUnknownMessage_ConfigPath): Cli_Commands_Database_GetDeployUnknownMessage_Returns {
  return `Couldn't confirm the deploy. Run "${getCommandHint(configPath, 'deploy')}" again; the new keys are already saved.`;
}

/**
 * CLI - Commands - Database - Get Missing Databases Message.
 *
 * Shown when a Database-mode command finds that one of the Worker's two databases
 * doesn't exist.
 *
 * @param {Cli_Commands_Database_GetMissingDatabasesMessage_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Commands_Database_GetMissingDatabasesMessage_Returns}
 *
 * @since UNRELEASED
 */
function getMissingDatabasesMessage(configPath: Cli_Commands_Database_GetMissingDatabasesMessage_ConfigPath): Cli_Commands_Database_GetMissingDatabasesMessage_Returns {
  return `Database mode needs its two databases. Run "${getCommandHint(configPath, 'database enable')}" or "${getCommandHint(configPath, 'deploy')}".`;
}

/**
 * CLI - Commands - Database - Count Token Rows.
 *
 * Counts every row in the auth database's tokens table, revoked ones included, to
 * tell whether Database mode was used before.
 *
 * @param {Cli_Commands_Database_CountTokenRows_Remote} remote - Remote.
 * @param {Cli_Commands_Database_CountTokenRows_AuthId} authId - Auth id.
 *
 * @returns {Cli_Commands_Database_CountTokenRows_Returns}
 *
 * @since UNRELEASED
 */
async function countTokenRows(remote: Cli_Commands_Database_CountTokenRows_Remote, authId: Cli_Commands_Database_CountTokenRows_AuthId): Cli_Commands_Database_CountTokenRows_Returns {
  const results: Cli_Commands_Database_CountTokenRows_Results = await runStatements(remote, authId, [{
    sql: 'SELECT COUNT(*) AS count FROM tokens',
    params: [],
  }]);

  const row: Cli_Commands_Database_CountTokenRows_Row = getRows(results, 0)[0];

  return (row === undefined) ? 0 : Number(row['count']);
}

/**
 * CLI - Commands - Database - Find Databases.
 *
 * Looks both databases up by name in this account. An unmarked database stops the
 * command, except that with adoptEmpty, enable takes over an empty one with exactly
 * the expected name, as a run that stopped before marking it leaves behind.
 *
 * @param {Cli_Commands_Database_FindDatabases_Remote}     remote     - Remote.
 * @param {Cli_Commands_Database_FindDatabases_WorkerName} workerName - Worker name.
 * @param {Cli_Commands_Database_FindDatabases_AdoptEmpty} adoptEmpty - Adopt empty.
 *
 * @returns {Cli_Commands_Database_FindDatabases_Returns}
 *
 * @since UNRELEASED
 */
async function findDatabases(remote: Cli_Commands_Database_FindDatabases_Remote, workerName: Cli_Commands_Database_FindDatabases_WorkerName, adoptEmpty: Cli_Commands_Database_FindDatabases_AdoptEmpty = false): Cli_Commands_Database_FindDatabases_Returns {
  const names: Cli_Commands_Database_FindDatabases_Names = getDatabaseNames(workerName);
  const found: Cli_Commands_Database_FindDatabases_Found = await Promise.all([
    CloudflareClient.findD1Database(remote['token'], remote['accountId'], names['content']),
    CloudflareClient.findD1Database(remote['token'], remote['accountId'], names['auth']),
  ]);
  const states: Cli_Commands_Database_FindDatabases_States = await Promise.all(found.map(async (database) => ((database === undefined) ? undefined : readDatabaseState(remote, database['id']))));
  const roles: Cli_Commands_Database_FindDatabases_Roles = [
    'content',
    'auth',
  ];
  const located: Cli_Commands_Database_FindDatabases_Located = found.map((database, index) => {
    const state: Cli_Commands_Database_FindDatabases_State = states[index];
    const role: Cli_Commands_Database_FindDatabases_Role = roles[index] ?? 'content';

    if (database === undefined || state === undefined) {
      return undefined;
    }

    // An empty, unmarked database with exactly this name is one an earlier enable created before it could mark it.
    const adoptable: Cli_Commands_Database_FindDatabases_Adoptable = (
      adoptEmpty === true
      && state['tables']['length'] === 0
      && database['name'] === names[role]
    );

    if (isOwnedDatabase(state['meta'], role, workerName) === false && adoptable === false) {
      throw new Error(`A D1 database named ${database['name']} already exists and doesn't belong to this Worker. Rename or delete it in the Cloudflare dashboard, then run the command again.`);
    }

    return {
      id: database['id'],
      name: database['name'],
      state,
    };
  });

  return {
    content: located[0],
    auth: located[1],
  };
}

/**
 * CLI - Commands - Database - Migrate.
 *
 * Applies the shipped migrations for one role to one database through Wrangler.
 * Migrations already applied are skipped.
 *
 * @param {Cli_Commands_Database_Migrate_AccountId}  accountId  - Account id.
 * @param {Cli_Commands_Database_Migrate_Role}       role       - Role.
 * @param {Cli_Commands_Database_Migrate_Name}       name       - Name.
 * @param {Cli_Commands_Database_Migrate_DatabaseId} databaseId - Database id.
 * @param {Cli_Commands_Database_Migrate_Token}      [token]    - Token.
 *
 * @returns {Cli_Commands_Database_Migrate_Returns}
 *
 * @since UNRELEASED
 */
function migrate(
  accountId: Cli_Commands_Database_Migrate_AccountId,
  role: Cli_Commands_Database_Migrate_Role,
  name: Cli_Commands_Database_Migrate_Name,
  databaseId: Cli_Commands_Database_Migrate_DatabaseId,
  token?: Cli_Commands_Database_Migrate_Token,
): Cli_Commands_Database_Migrate_Returns {
  WranglerAdapter.applyMigrations(accountId, {
    binding: (role === 'content') ? 'BSL_DB' : 'BSL_AUTH_DB',
    name,
    id: databaseId,
    migrationsDir: getMigrationsDir(role),
  }, token);

  return;
}

/**
 * CLI - Commands - Database - Parse Pending Qr Names.
 *
 * Reads enable_pending_qr: the tokens an earlier enable gave new keys without
 * confirming their QR codes were printed. A value that can't be read lists nobody.
 *
 * @param {Cli_Commands_Database_ParsePendingQrNames_Value} value - Value.
 *
 * @returns {Cli_Commands_Database_ParsePendingQrNames_Returns}
 *
 * @since UNRELEASED
 */
function parsePendingQrNames(value: Cli_Commands_Database_ParsePendingQrNames_Value): Cli_Commands_Database_ParsePendingQrNames_Returns {
  if (value === undefined) {
    return [];
  }

  try {
    const parsed: Cli_Commands_Database_ParsePendingQrNames_Parsed = JSON.parse(value);

    return (Array.isArray(parsed) === true) ? parsed.map((name) => String(name)) : [];
  } catch {
    return [];
  }
}

/**
 * CLI - Commands - Database - Prepare Database.
 *
 * Creates a database when it doesn't exist yet, applies the shipped migrations, and
 * writes its ownership marker. An existing database is used only when it is already
 * this Worker's, which findDatabases checked.
 *
 * @param {Cli_Commands_Database_PrepareDatabase_Remote}     remote     - Remote.
 * @param {Cli_Commands_Database_PrepareDatabase_Role}       role       - Role.
 * @param {Cli_Commands_Database_PrepareDatabase_WorkerName} workerName - Worker name.
 * @param {Cli_Commands_Database_PrepareDatabase_Existing}   existing   - Existing.
 *
 * @returns {Cli_Commands_Database_PrepareDatabase_Returns}
 *
 * @since UNRELEASED
 */
async function prepareDatabase(remote: Cli_Commands_Database_PrepareDatabase_Remote, role: Cli_Commands_Database_PrepareDatabase_Role, workerName: Cli_Commands_Database_PrepareDatabase_WorkerName, existing: Cli_Commands_Database_PrepareDatabase_Existing): Cli_Commands_Database_PrepareDatabase_Returns {
  const name: Cli_Commands_Database_PrepareDatabase_Name = getDatabaseNames(workerName)[role];

  if (existing !== undefined) {
    migrate(remote['accountId'], role, name, existing['id'], remote['token']);

    // An adopted empty database gets its marker right after its migrations, as a new one does.
    if (isOwnedDatabase(existing['state']['meta'], role, workerName) === false) {
      await writeMarkers(remote, existing['id'], role, workerName);
    }

    return {
      id: existing['id'],
      name,
      state: await readDatabaseState(remote, existing['id']),
    };
  }

  const created: Cli_Commands_Database_PrepareDatabase_Created = await CloudflareClient.createD1Database(remote['token'], remote['accountId'], name);

  if (created['status'] === 'limit') {
    throw new Error(databaseLimitMessage);
  }

  migrate(remote['accountId'], role, name, created['id'], remote['token']);

  await writeMarkers(remote, created['id'], role, workerName);

  return {
    id: created['id'],
    name,
    state: await readDatabaseState(remote, created['id']),
  };
}

/**
 * CLI - Commands - Database - Open Database Mode.
 *
 * Loads a Database-mode config, connects to Cloudflare, and finds both databases. Stops
 * when the config isn't in Database mode or a database is missing.
 *
 * @param {Cli_Commands_Database_OpenDatabaseMode_ConfigPath}  configPath  - Config path.
 * @param {Cli_Commands_Database_OpenDatabaseMode_Interactive} interactive - Interactive.
 * @param {Cli_Commands_Database_OpenDatabaseMode_NeedsHost}   [needsHost] - Needs host.
 *
 * @returns {Cli_Commands_Database_OpenDatabaseMode_Returns}
 *
 * @since UNRELEASED
 */
async function openDatabaseMode(configPath: Cli_Commands_Database_OpenDatabaseMode_ConfigPath, interactive: Cli_Commands_Database_OpenDatabaseMode_Interactive, needsHost: Cli_Commands_Database_OpenDatabaseMode_NeedsHost = true): Cli_Commands_Database_OpenDatabaseMode_Returns {
  const raw: Cli_Commands_Database_OpenDatabaseMode_Raw = loadConfig(configPath);

  if (isDatabaseModeConfig(raw) === false) {
    throw new Error('Database mode isn\'t on for this Worker.');
  }

  const settings: Cli_Commands_Database_OpenDatabaseMode_Settings = databaseConfigSchema.parse(raw)['settings'];
  const connection: Cli_Commands_Database_OpenDatabaseMode_Connection = await connect(settings, interactive, configPath, needsHost);
  const databases: Cli_Commands_Database_OpenDatabaseMode_Databases = await findDatabases(connection['remote'], settings['worker_name']);

  if (databases['content'] === undefined || databases['auth'] === undefined) {
    throw new Error(getMissingDatabasesMessage(configPath));
  }

  return {
    settings,
    connection,
    content: databases['content'],
    auth: databases['auth'],
  };
}

/**
 * CLI - Commands - Database - Read Settings.
 *
 * Reads the settings from config.json in either mode, with the schema that fits
 * the mode.
 *
 * @param {Cli_Commands_Database_ReadSettings_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Commands_Database_ReadSettings_Returns}
 *
 * @since UNRELEASED
 */
function readSettings(configPath: Cli_Commands_Database_ReadSettings_ConfigPath): Cli_Commands_Database_ReadSettings_Returns {
  const raw: Cli_Commands_Database_ReadSettings_Raw = loadConfig(configPath);

  return (isDatabaseModeConfig(raw) === true) ? databaseConfigSchema.parse(raw)['settings'] : configSchema.parse(raw)['settings'];
}

/**
 * CLI - Commands - Database - Reissue Pending Qr Codes.
 *
 * An enable that stopped midway can leave tokens whose keys never reached a screen.
 * Gives each a fresh key, prints the QR codes last, then marks the enable done. With
 * no terminal, it only names the tokens.
 *
 * @param {Cli_Commands_Database_ReissuePendingQrCodes_ConfigPath}  configPath  - Config path.
 * @param {Cli_Commands_Database_ReissuePendingQrCodes_Remote}      remote      - Remote.
 * @param {Cli_Commands_Database_ReissuePendingQrCodes_Auth}        auth        - Auth.
 * @param {Cli_Commands_Database_ReissuePendingQrCodes_OperationId} operationId - Operation id.
 * @param {Cli_Commands_Database_ReissuePendingQrCodes_Pepper}      pepper      - Pepper.
 * @param {Cli_Commands_Database_ReissuePendingQrCodes_PublicHost}  publicHost  - Public host.
 *
 * @returns {Cli_Commands_Database_ReissuePendingQrCodes_Returns}
 *
 * @since UNRELEASED
 */
async function reissuePendingQrCodes(configPath: Cli_Commands_Database_ReissuePendingQrCodes_ConfigPath, remote: Cli_Commands_Database_ReissuePendingQrCodes_Remote, auth: Cli_Commands_Database_ReissuePendingQrCodes_Auth, operationId: Cli_Commands_Database_ReissuePendingQrCodes_OperationId, pepper: Cli_Commands_Database_ReissuePendingQrCodes_Pepper, publicHost: Cli_Commands_Database_ReissuePendingQrCodes_PublicHost): Cli_Commands_Database_ReissuePendingQrCodes_Returns {
  const meta: Cli_Commands_Database_ReissuePendingQrCodes_Meta = auth['state']['meta'];
  const pendingQrNames: Cli_Commands_Database_ReissuePendingQrCodes_PendingQrNames = (meta['enable_done'] !== undefined) ? [] : parsePendingQrNames(meta['enable_pending_qr']);

  if (pendingQrNames['length'] === 0) {
    return;
  }

  // A run without a terminal never replaces keys: the QR codes would land in a CI log.
  if (isInteractiveTerminal() === false) {
    const needs: Cli_Commands_Database_ReissuePendingQrCodes_Needs = (pendingQrNames['length'] === 1) ? 'still needs its QR code' : 'still need their QR codes';
    const pronoun: Cli_Commands_Database_ReissuePendingQrCodes_Pronoun = (pendingQrNames['length'] === 1) ? 'it' : 'them';

    Logger.warn(`${formatAccessTokenCount(pendingQrNames['length'])} ${needs}: ${pendingQrNames.join(', ')}. Run "${getCommandHint(configPath, 'deploy')}" once on your computer to print ${pronoun}.`);

    return;
  }

  const newKeys: Cli_Commands_Database_ReissuePendingQrCodes_NewKeys = new Map();

  for (const name of pendingQrNames) {
    newKeys.set(name, generateAccessKey());
  }

  await renewLock(remote, auth['id'], operationId);

  const pendingNames: Cli_Commands_Database_ReissuePendingQrCodes_PendingNames = [...newKeys.keys()];
  const results: Cli_Commands_Database_ReissuePendingQrCodes_Results = await runStatements(remote, auth['id'], pendingNames.map((name) => ({
    sql: `UPDATE tokens SET key_hash = ?2, key_hint = NULLIF(?4, '') WHERE name = ?3 AND revoked_at IS NULL AND ${lockFence(1)}`,
    params: [
      operationId,
      hashWithPepper(pepper, newKeys.get(name) ?? ''),
      name,
      getKeyHint(newKeys.get(name) ?? '') ?? '',
    ],
  })));

  // A token removed since then has nothing to scan.
  pendingNames.forEach((name, index) => {
    if (getChanges(results, index) === 0) {
      newKeys.delete(name);
    }

    return;
  });

  if (newKeys['size'] > 0) {
    printActionNeeded([...newKeys.entries()].map((entry) => ({
      name: entry[0],
      addWorkerUrl: buildAddWorkerUrl(publicHost, entry[0], entry[1]),
    })), configPath);
  }

  await writeFencedMeta(remote, auth['id'], operationId, 'enable_done', String(Date.now()));

  await writeFencedMeta(remote, auth['id'], operationId, 'enable_pending_qr', undefined);

  return;
}

/**
 * CLI - Commands - Database - Get Pepper Mismatch Message.
 *
 * Shown when the pepper in the .env beside config.json isn't the one the auth database
 * was set up with, so no token is hashed with the wrong pepper. Names that .env file.
 *
 * @param {Cli_Commands_Database_GetPepperMismatchMessage_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Commands_Database_GetPepperMismatchMessage_Returns}
 *
 * @since UNRELEASED
 */
function getPepperMismatchMessage(configPath: Cli_Commands_Database_GetPepperMismatchMessage_ConfigPath): Cli_Commands_Database_GetPepperMismatchMessage_Returns {
  return `This Worker already has a token pepper, and it isn't the one in "${getEnvFilePath(dirname(resolve(configPath)))}". Copy BSL_TOKEN_PEPPER from the computer that set up Database mode, or run "${getCommandHint(configPath, 'database rotate-pepper')}" (every access token gets a new key).`;
}

/**
 * CLI - Commands - Database - Require Pepper.
 *
 * Returns the pepper from .env when it matches the auth database's pepper_check, so a
 * key the CLI hashes always works. Otherwise stops with the mismatch message.
 *
 * @param {Cli_Commands_Database_RequirePepper_PepperCheck} pepperCheck - Pepper check.
 * @param {Cli_Commands_Database_RequirePepper_ConfigPath}  configPath  - Config path.
 *
 * @returns {Cli_Commands_Database_RequirePepper_Returns}
 *
 * @since UNRELEASED
 */
function requirePepper(pepperCheck: Cli_Commands_Database_RequirePepper_PepperCheck, configPath: Cli_Commands_Database_RequirePepper_ConfigPath): Cli_Commands_Database_RequirePepper_Returns {
  const pepper: Cli_Commands_Database_RequirePepper_Pepper = readEnvValue(pepperEnvKey, dirname(resolve(configPath)));

  if (
    pepper === undefined
    || pepperCheck === undefined
    || hashWithPepper(pepper, pepperCheckLabel) !== pepperCheck
  ) {
    throw new Error(getPepperMismatchMessage(configPath));
  }

  return pepper;
}

/**
 * CLI - Commands - Database - Resolve Pepper.
 *
 * Decides which token pepper to use, so there are never two: the one in .env when it
 * matches pepper_check, or a new one when nothing depends on an old one. A new pepper is
 * written to .env first and to pepper_check second, before it is uploaded.
 *
 * @param {Cli_Commands_Database_ResolvePepper_Remote}      remote      - Remote.
 * @param {Cli_Commands_Database_ResolvePepper_AuthId}      authId      - Auth id.
 * @param {Cli_Commands_Database_ResolvePepper_OperationId} operationId - Operation id.
 * @param {Cli_Commands_Database_ResolvePepper_ConfigPath}  configPath  - Config path.
 *
 * @returns {Cli_Commands_Database_ResolvePepper_Returns}
 *
 * @since UNRELEASED
 */
async function resolvePepper(remote: Cli_Commands_Database_ResolvePepper_Remote, authId: Cli_Commands_Database_ResolvePepper_AuthId, operationId: Cli_Commands_Database_ResolvePepper_OperationId, configPath: Cli_Commands_Database_ResolvePepper_ConfigPath): Cli_Commands_Database_ResolvePepper_Returns {
  const configDir: Cli_Commands_Database_ResolvePepper_ConfigDir = dirname(resolve(configPath));
  const state: Cli_Commands_Database_ResolvePepper_State = await readDatabaseState(remote, authId);
  const pepperCheck: Cli_Commands_Database_ResolvePepper_PepperCheck = state['meta']['pepper_check'];
  const envPepper: Cli_Commands_Database_ResolvePepper_EnvPepper = readEnvValue(pepperEnvKey, configDir);

  if (pepperCheck !== undefined) {
    if (envPepper !== undefined && hashWithPepper(envPepper, pepperCheckLabel) === pepperCheck) {
      return envPepper;
    }

    throw new Error(getPepperMismatchMessage(configPath));
  }

  // Without pepper_check, active tokens were hashed with a pepper this computer can't verify.
  if ((await readActiveTokens(remote, authId))['length'] > 0) {
    throw new Error(getPepperMismatchMessage(configPath));
  }

  const pepper: Cli_Commands_Database_ResolvePepper_Pepper = envPepper ?? createPepper();

  if (envPepper === undefined) {
    writeEnvValue(pepperEnvKey, pepper, configDir);
  }

  await writeFencedMeta(remote, authId, operationId, 'pepper_check', hashWithPepper(pepper, pepperCheckLabel));

  return pepper;
}

/**
 * CLI - Commands - Database - Set Content Pause.
 *
 * Sets or clears content_writes_paused in the content database, which makes the
 * Worker refuse app edits with 409 while it is set.
 *
 * @param {Cli_Commands_Database_SetContentPause_Remote}    remote    - Remote.
 * @param {Cli_Commands_Database_SetContentPause_ContentId} contentId - Content id.
 * @param {Cli_Commands_Database_SetContentPause_Reason}    reason    - Reason.
 *
 * @returns {Cli_Commands_Database_SetContentPause_Returns}
 *
 * @since UNRELEASED
 */
async function setContentPause(remote: Cli_Commands_Database_SetContentPause_Remote, contentId: Cli_Commands_Database_SetContentPause_ContentId, reason: Cli_Commands_Database_SetContentPause_Reason): Cli_Commands_Database_SetContentPause_Returns {
  await runStatements(remote, contentId, [(reason === undefined) ? {
    sql: 'DELETE FROM meta WHERE key = \'content_writes_paused\'',
    params: [],
  } : {
    sql: 'INSERT INTO meta (key, value) VALUES (\'content_writes_paused\', ?1) ON CONFLICT (key) DO UPDATE SET value = excluded.value',
    params: [reason],
  }]);

  return;
}

/**
 * CLI - Commands - Database - Upload Pepper.
 *
 * Uploads the pepper as the Worker secret when the Worker doesn't have it yet. Returns
 * true when the Worker doesn't exist yet, so the upload runs again after the deploy.
 *
 * @param {Cli_Commands_Database_UploadPepper_Remote}     remote     - Remote.
 * @param {Cli_Commands_Database_UploadPepper_WorkerName} workerName - Worker name.
 * @param {Cli_Commands_Database_UploadPepper_Pepper}     pepper     - Pepper.
 *
 * @returns {Cli_Commands_Database_UploadPepper_Returns}
 *
 * @since UNRELEASED
 */
async function uploadPepper(remote: Cli_Commands_Database_UploadPepper_Remote, workerName: Cli_Commands_Database_UploadPepper_WorkerName, pepper: Cli_Commands_Database_UploadPepper_Pepper): Cli_Commands_Database_UploadPepper_Returns {
  const outcome: Cli_Commands_Database_UploadPepper_Outcome = await CloudflareClient.putWorkerSecret(remote['token'], remote['accountId'], workerName, pepperEnvKey, pepper);

  return outcome === 'missing_worker';
}

export {
  askToContinue,
  buildAdminNameQuestion,
  checkAdminName,
  connect,
  deleteDatabases,
  deployDatabaseMode,
  deployFailedMessage,
  disableDatabase,
  enableDatabase,
  exportDatabase,
  generateDatabaseMode,
  getDeployUnknownMessage,
  getMissingDatabasesMessage,
  migrate,
  nonInteractiveMessage,
  openDatabaseMode,
  pepperEnvKey,
  requirePepper,
  setContentPause,
};
