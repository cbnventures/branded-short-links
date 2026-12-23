#!/usr/bin/env node
import { existsSync, realpathSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { Bootstrap, Logger } from '@cbnventures/nova/toolkit';
import { Command, Option } from 'commander';
import prompts from 'prompts';

import { APP_NAME, DEFAULT_WORKER_FOLDER } from '../lib/item.js';
import { getPackageVersion } from '../lib/package-runtime.js';
import {
  addAccessUser,
  checkAccessKeyFormat,
  getAddWorkerHost,
  getAddWorkerUrl,
  listAccessUsers,
  printAddWorkerQrCode,
  removeAccessUser,
  rotateAccessKey,
} from './commands/access.js';
import {
  createWorkerFolder,
  deleteWorkerFolder,
  discoverConfigDirs,
  findActiveConfigDir,
  getCreatedWorkerFolderMessage,
  getDeleteWorkerFolderPrompt,
  getDeployHint,
  getMigrateSkippedMessage,
  getWorkerFolderName,
  listWorkerFolders,
  loadConfig,
  loadEnvForConfig,
  migrateLegacyRootConfig,
  renameWorkerFolder,
  resolveActiveConfigPath,
} from './commands/config-io.js';
import {
  runLinksAdd,
  runLinksEdit,
  runLinksRemove,
  runTrackersAdd,
  runTrackersEdit,
  runTrackersRemove,
} from './commands/content-commands.js';
import {
  addDatabaseToken,
  listDatabaseTokens,
  removeDatabaseToken,
  rotateDatabaseToken,
  showDatabaseTokenQr,
} from './commands/database-access.js';
import { rotateDatabasePepper } from './commands/database-pepper.js';
import { restoreDatabase } from './commands/database-restore.js';
import {
  deleteDatabases,
  disableDatabase,
  enableDatabase,
  exportDatabase,
  generateDatabaseMode,
} from './commands/database.js';
import { deploy } from './commands/deploy.js';
import { generateWranglerToml, getWranglerTomlPath, isDatabaseModeConfig } from './commands/generate.js';
import { isInteractiveTerminal, printAccessTokenList, printScanBlock } from './commands/key-output.js';
import { createNotifierCommand } from './commands/notifier-command.js';
import { getShortKeyWarnings, validateConfig } from './commands/validate.js';
import { interactiveMenu } from './menu/interactive.js';

import type {
  Cli_Index_CreateProgram_AccessCommand,
  Cli_Index_CreateProgram_AddConfigPath,
  Cli_Index_CreateProgram_AddedUser,
  Cli_Index_CreateProgram_AddLinkOptions,
  Cli_Index_CreateProgram_AddOptions,
  Cli_Index_CreateProgram_AddShortcode,
  Cli_Index_CreateProgram_AddUsername,
  Cli_Index_CreateProgram_AddWorkerUrl,
  Cli_Index_CreateProgram_Answer,
  Cli_Index_CreateProgram_CancelState,
  Cli_Index_CreateProgram_CliProgram,
  Cli_Index_CreateProgram_Confirmed,
  Cli_Index_CreateProgram_CreatedConfigPath,
  Cli_Index_CreateProgram_CreateName,
  Cli_Index_CreateProgram_Current,
  Cli_Index_CreateProgram_CurrentNote,
  Cli_Index_CreateProgram_DatabaseCommand,
  Cli_Index_CreateProgram_DeleteActiveDir,
  Cli_Index_CreateProgram_DeleteName,
  Cli_Index_CreateProgram_DeleteOptions,
  Cli_Index_CreateProgram_DeployConfigPath,
  Cli_Index_CreateProgram_DeployOptions,
  Cli_Index_CreateProgram_EditLinkOptions,
  Cli_Index_CreateProgram_EditShortcode,
  Cli_Index_CreateProgram_ExportOptions,
  Cli_Index_CreateProgram_Folders,
  Cli_Index_CreateProgram_GenerateConfigPath,
  Cli_Index_CreateProgram_GenerateOptions,
  Cli_Index_CreateProgram_InUse,
  Cli_Index_CreateProgram_LinksCommand,
  Cli_Index_CreateProgram_ListActiveDir,
  Cli_Index_CreateProgram_ListConfigPath,
  Cli_Index_CreateProgram_MigrateResult,
  Cli_Index_CreateProgram_MigrateTarget,
  Cli_Index_CreateProgram_NewDir,
  Cli_Index_CreateProgram_NewName,
  Cli_Index_CreateProgram_NotifierCommand,
  Cli_Index_CreateProgram_OldName,
  Cli_Index_CreateProgram_QrAddWorkerUrl,
  Cli_Index_CreateProgram_QrConfigPath,
  Cli_Index_CreateProgram_QrUsername,
  Cli_Index_CreateProgram_RemoveConfigPath,
  Cli_Index_CreateProgram_RemoveUsername,
  Cli_Index_CreateProgram_RestoreOptions,
  Cli_Index_CreateProgram_Result,
  Cli_Index_CreateProgram_Returns,
  Cli_Index_CreateProgram_RotateConfigPath,
  Cli_Index_CreateProgram_RotatedAddWorkerUrl,
  Cli_Index_CreateProgram_RotatedUser,
  Cli_Index_CreateProgram_RotateOptions,
  Cli_Index_CreateProgram_RotateUsername,
  Cli_Index_CreateProgram_TargetDir,
  Cli_Index_CreateProgram_TargetFolder,
  Cli_Index_CreateProgram_TrackerConfigPath,
  Cli_Index_CreateProgram_TrackerName,
  Cli_Index_CreateProgram_TrackerOptions,
  Cli_Index_CreateProgram_TrackersCommand,
  Cli_Index_CreateProgram_TypedName,
  Cli_Index_CreateProgram_TypedShortcode,
  Cli_Index_CreateProgram_ValidateConfigPath,
  Cli_Index_CreateProgram_ValidateOptions,
  Cli_Index_CreateProgram_WorkerCommand,
  Cli_Index_IsDatabaseMode_ConfigPath,
  Cli_Index_IsDatabaseMode_Returns,
  Cli_Index_IsDirectExecution_EntryRealPath,
  Cli_Index_IsDirectExecution_ModuleRealPath,
  Cli_Index_IsDirectExecution_Returns,
  Cli_Index_Main_Argv,
  Cli_Index_Main_CliProgram,
  Cli_Index_Main_ConfigDirs,
  Cli_Index_Main_Returns,
  Cli_Index_Program,
  Cli_Index_ResolveCommandConfig_ConfigDirCount,
  Cli_Index_ResolveCommandConfig_ConfigPath,
  Cli_Index_ResolveCommandConfig_ExplicitConfig,
  Cli_Index_ResolveCommandConfig_FolderName,
  Cli_Index_ResolveCommandConfig_Options,
  Cli_Index_ResolveCommandConfig_Returns,
  Cli_Index_ResolveCommandConfig_WorkerFolder,
  Cli_Index_RunAction_Action,
  Cli_Index_RunAction_Returns,
} from '../types/cli/index.d.ts';

/**
 * CLI - Resolve Command Config.
 *
 * Resolves the active config.json path from --config, --worker, or Bootstrap
 * discovery and loads the .env in the same folder as that config.json. When several
 * configs exist and no flag picks one, it notes on stderr which one is used.
 *
 * @param {Cli_Index_ResolveCommandConfig_Options} options - Options.
 *
 * @returns {Cli_Index_ResolveCommandConfig_Returns}
 *
 * @since UNRELEASED
 */
function resolveCommandConfig(options: Cli_Index_ResolveCommandConfig_Options): Cli_Index_ResolveCommandConfig_Returns {
  const explicitConfig: Cli_Index_ResolveCommandConfig_ExplicitConfig = (typeof options['config'] === 'string') ? options['config'] : undefined;
  const workerFolder: Cli_Index_ResolveCommandConfig_WorkerFolder = (typeof options['worker'] === 'string') ? options['worker'] : undefined;
  const configPath: Cli_Index_ResolveCommandConfig_ConfigPath = resolveActiveConfigPath(explicitConfig, workerFolder);

  if (
    (
      explicitConfig === undefined
      || explicitConfig.trim() === ''
    )
    && (
      workerFolder === undefined
      || workerFolder.trim() === ''
    )
  ) {
    const configDirCount: Cli_Index_ResolveCommandConfig_ConfigDirCount = discoverConfigDirs()['length'];
    const folderName: Cli_Index_ResolveCommandConfig_FolderName = getWorkerFolderName(configPath);

    // stderr keeps command output (such as notifier list) clean for scripts.
    if (configDirCount > 1 && folderName !== undefined) {
      process.stderr.write(`Using worker folder "${folderName}" at "${dirname(configPath)}". ${String(configDirCount)} worker folders exist; add "--worker <name>" to pick one.\n`);
    } else if (configDirCount > 1) {
      process.stderr.write(`Using "${configPath}". ${String(configDirCount)} config files exist; add "--worker <name>" or "--config <path>" to pick one.\n`);
    }
  }

  loadEnvForConfig(dirname(resolve(configPath)));

  return configPath;
}

/**
 * CLI - Is Database Mode.
 *
 * Tells whether config.json is in Database mode, where access commands change the auth
 * database instead of config.json. A config that can't be read counts as Config mode,
 * so the Config-mode command reports the problem.
 *
 * @param {Cli_Index_IsDatabaseMode_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Index_IsDatabaseMode_Returns}
 *
 * @since UNRELEASED
 */
function isDatabaseMode(configPath: Cli_Index_IsDatabaseMode_ConfigPath): Cli_Index_IsDatabaseMode_Returns {
  try {
    return isDatabaseModeConfig(loadConfig(configPath));
  } catch {
    return false;
  }
}

/**
 * CLI - Run Action.
 *
 * Runs a command's work and turns a thrown error into one logged line and exit
 * code 1, as deploy does.
 *
 * @param {Cli_Index_RunAction_Action} action - Action.
 *
 * @returns {Cli_Index_RunAction_Returns}
 *
 * @since UNRELEASED
 */
async function runAction(action: Cli_Index_RunAction_Action): Cli_Index_RunAction_Returns {
  try {
    await action();
  } catch (error) {
    Logger.error((error instanceof Error) ? error['message'] : String(error));

    process.exitCode = 1;
  }

  return;
}

/**
 * CLI - Create Program.
 *
 * Builds the top-level Commander program with worker folder management,
 * links, trackers, notifiers, access, database, validate, generate, and deploy.
 *
 * @returns {Cli_Index_CreateProgram_Returns}
 *
 * @since UNRELEASED
 */
function createProgram(): Cli_Index_CreateProgram_Returns {
  const cliProgram: Cli_Index_CreateProgram_CliProgram = new Command();

  cliProgram
    .name('branded-short-links')
    .alias('bsl')
    .description('CLI management tool for Branded Short Links')
    .version(getPackageVersion());

  const workerCommand: Cli_Index_CreateProgram_WorkerCommand = cliProgram
    .command('worker')
    .description('Manage worker folders (one folder of settings per Worker)');

  workerCommand
    .command('list')
    .description('List worker folders and mark the one commands use by default')
    .action(() => {
      const folders: Cli_Index_CreateProgram_Folders = listWorkerFolders();

      if (folders['length'] === 0) {
        Logger.info(`No worker folders found. Run "npx ${APP_NAME} worker create <name>" to create one.`);

        return;
      }

      const listActiveDir: Cli_Index_CreateProgram_ListActiveDir = findActiveConfigDir();

      for (const folder of folders) {
        const current: Cli_Index_CreateProgram_Current = listActiveDir !== undefined && resolve(listActiveDir) === resolve(folder);

        const currentNote: Cli_Index_CreateProgram_CurrentNote = (current === true) ? '  (current)' : '';

        process.stdout.write(`${basename(folder)}  ${folder}${currentNote}\n`);
      }

      return;
    });

  workerCommand
    .command('create <name>')
    .description('Create a worker folder with a starter config.json')
    .action((name) => {
      const createName: Cli_Index_CreateProgram_CreateName = name;

      try {
        const createdConfigPath: Cli_Index_CreateProgram_CreatedConfigPath = createWorkerFolder(createName);

        Logger.info(getCreatedWorkerFolderMessage(createName, createdConfigPath));
      } catch (error) {
        Logger.error((error instanceof Error) ? error['message'] : String(error));
        process.exitCode = 1;
      }

      return;
    });

  workerCommand
    .command('migrate [target]')
    .description(`Move old config files into a worker folder (default: "${DEFAULT_WORKER_FOLDER}")`)
    .action((target) => {
      const migrateTarget: Cli_Index_CreateProgram_MigrateTarget = target;

      try {
        const targetFolder: Cli_Index_CreateProgram_TargetFolder = (migrateTarget !== undefined && migrateTarget.trim() !== '') ? migrateTarget.trim() : DEFAULT_WORKER_FOLDER;
        const migrateResult: Cli_Index_CreateProgram_MigrateResult = migrateLegacyRootConfig(targetFolder);

        if (migrateResult['moved']['length'] > 0) {
          Logger.info(`Moved ${migrateResult['moved'].join(', ')} into "${migrateResult['targetPath']}".`);
        }

        if (migrateResult['skipped']['length'] > 0) {
          Logger.warn(getMigrateSkippedMessage(migrateResult));
        }

        if (migrateResult['moved']['length'] === 0 && migrateResult['skipped']['length'] === 0) {
          Logger.info('No old config files found to move.');
        }
      } catch (error) {
        Logger.error((error instanceof Error) ? error['message'] : String(error));
        process.exitCode = 1;
      }

      return;
    });

  workerCommand
    .command('rename <old> <new>')
    .description('Rename a worker folder')
    .action((oldArg, newArg) => {
      const oldName: Cli_Index_CreateProgram_OldName = oldArg;
      const newName: Cli_Index_CreateProgram_NewName = newArg;

      try {
        const newDir: Cli_Index_CreateProgram_NewDir = renameWorkerFolder(oldName, newName);

        Logger.info(`Renamed worker folder "${oldName}" to "${newName}" at "${newDir}".`);
      } catch (error) {
        Logger.error((error instanceof Error) ? error['message'] : String(error));
        process.exitCode = 1;
      }

      return;
    });

  workerCommand
    .command('delete <name>')
    .description('Delete a worker folder and its files, including its .env')
    .option('-y, --yes', 'Skip confirmation prompt')
    .action(async (name, options) => {
      const deleteName: Cli_Index_CreateProgram_DeleteName = name;
      const deleteOptions: Cli_Index_CreateProgram_DeleteOptions = options;

      try {
        const targetDir: Cli_Index_CreateProgram_TargetDir = Bootstrap.getConfigSubdirPath(APP_NAME, deleteName);

        if (existsSync(targetDir) === false) {
          throw new Error(`Worker folder "${deleteName}" does not exist.`);
        }

        const confirmed: Cli_Index_CreateProgram_Confirmed = deleteOptions['yes'] === true;

        if (confirmed === false) {
          if (process.stdin.isTTY !== true) {
            throw new Error(`Refusing to delete worker folder "${deleteName}" without "--yes" in non-interactive mode.`);
          }

          const deleteActiveDir: Cli_Index_CreateProgram_DeleteActiveDir = findActiveConfigDir();
          const inUse: Cli_Index_CreateProgram_InUse = deleteActiveDir !== undefined && resolve(deleteActiveDir) === resolve(targetDir);
          const cancelState: Cli_Index_CreateProgram_CancelState = { cancelled: false };
          const answer: Cli_Index_CreateProgram_Answer = await prompts({
            type: 'confirm',
            name: 'confirmed',
            message: getDeleteWorkerFolderPrompt(deleteName, inUse),
            initial: false,
          }, {
            onCancel: () => {
              Reflect.set(cancelState, 'cancelled', true);

              return false;
            },
          });

          if (cancelState['cancelled'] === true || answer['confirmed'] !== true) {
            Logger.warn('Deletion cancelled.');

            return;
          }
        }

        deleteWorkerFolder(deleteName);

        Logger.info(`Deleted worker folder "${deleteName}".`);
      } catch (error) {
        Logger.error((error instanceof Error) ? error['message'] : String(error));
        process.exitCode = 1;
      }

      return;
    });

  const accessCommand: Cli_Index_CreateProgram_AccessCommand = new Command('access').description('Manage private app access');

  accessCommand
    .command('add <username>')
    .description('Add an app access user and generate a key')
    .option('-c, --config <path>', 'Path to config.json')
    .option('-w, --worker <name>', 'Worker folder to use')
    .addOption(new Option('--format <format>', 'Removed: new keys always use the bsl_ format').hideHelp())
    .option('--role <role>', 'Database mode only: admin, editor, or viewer (default viewer)')
    .action(async (username, options) => {
      const addUsername: Cli_Index_CreateProgram_AddUsername = username;
      const addOptions: Cli_Index_CreateProgram_AddOptions = options;
      const addConfigPath: Cli_Index_CreateProgram_AddConfigPath = resolveCommandConfig(addOptions);

      checkAccessKeyFormat(addOptions['format']);

      if (isDatabaseMode(addConfigPath) === true) {
        await runAction(async () => addDatabaseToken(addConfigPath, addUsername, addOptions['role']));

        return;
      }

      if (addOptions['role'] !== undefined) {
        Logger.error('Roles are only available in Database mode. Every Config-mode user is a viewer.');

        process.exitCode = 1;

        return;
      }

      // Read the Worker's address first, so a key is never saved without its QR code.
      await getAddWorkerHost(addConfigPath, isInteractiveTerminal());

      const addedUser: Cli_Index_CreateProgram_AddedUser = addAccessUser(addConfigPath, addUsername);

      Logger.info(`App access user "${addedUser['username']}" added.`);

      const addWorkerUrl: Cli_Index_CreateProgram_AddWorkerUrl = await getAddWorkerUrl(addConfigPath, addedUser['username'], isInteractiveTerminal());

      printScanBlock(addedUser['username'], addWorkerUrl);

      return;
    });

  accessCommand
    .command('list')
    .description('List app access users and the last 4 characters of each key')
    .option('-c, --config <path>', 'Path to config.json')
    .option('-w, --worker <name>', 'Worker folder to use')
    .action(async (options) => {
      const listConfigPath: Cli_Index_CreateProgram_ListConfigPath = resolveCommandConfig(options);

      if (isDatabaseMode(listConfigPath) === true) {
        await runAction(async () => printAccessTokenList(listConfigPath, await listDatabaseTokens(listConfigPath)));

        return;
      }

      printAccessTokenList(listConfigPath, listAccessUsers(listConfigPath));

      return;
    });

  accessCommand
    .command('rotate <username>')
    .description('Rotate an app access user key')
    .option('-c, --config <path>', 'Path to config.json')
    .option('-w, --worker <name>', 'Worker folder to use')
    .addOption(new Option('--format <format>', 'Removed: new keys always use the bsl_ format').hideHelp())
    .action(async (username, options) => {
      const rotateUsername: Cli_Index_CreateProgram_RotateUsername = username;
      const rotateOptions: Cli_Index_CreateProgram_RotateOptions = options;
      const rotateConfigPath: Cli_Index_CreateProgram_RotateConfigPath = resolveCommandConfig(rotateOptions);

      checkAccessKeyFormat(rotateOptions['format']);

      if (isDatabaseMode(rotateConfigPath) === true) {
        await runAction(async () => rotateDatabaseToken(rotateConfigPath, rotateUsername));

        return;
      }

      // Read the Worker's address first, so a key is never saved without its QR code.
      await getAddWorkerHost(rotateConfigPath, isInteractiveTerminal());

      const rotatedUser: Cli_Index_CreateProgram_RotatedUser = rotateAccessKey(rotateConfigPath, rotateUsername);

      Logger.info(`Access key for "${rotatedUser['username']}" rotated.`);

      const rotatedAddWorkerUrl: Cli_Index_CreateProgram_RotatedAddWorkerUrl = await getAddWorkerUrl(rotateConfigPath, rotatedUser['username'], isInteractiveTerminal());

      printScanBlock(rotatedUser['username'], rotatedAddWorkerUrl);

      return;
    });

  accessCommand
    .command('qr <username>')
    .description('Show the QR code that adds this Worker in the app')
    .option('-c, --config <path>', 'Path to config.json')
    .option('-w, --worker <name>', 'Worker folder to use')
    .action(async (username, options) => {
      const qrUsername: Cli_Index_CreateProgram_QrUsername = username;
      const qrConfigPath: Cli_Index_CreateProgram_QrConfigPath = resolveCommandConfig(options);

      if (isDatabaseMode(qrConfigPath) === true) {
        await runAction(async () => showDatabaseTokenQr(qrConfigPath, qrUsername));

        return;
      }

      const qrAddWorkerUrl: Cli_Index_CreateProgram_QrAddWorkerUrl = await getAddWorkerUrl(qrConfigPath, qrUsername, isInteractiveTerminal());

      printAddWorkerQrCode(qrAddWorkerUrl);

      return;
    });

  accessCommand
    .command('remove <username>')
    .description('Remove an app access user')
    .option('-c, --config <path>', 'Path to config.json')
    .option('-w, --worker <name>', 'Worker folder to use')
    .action(async (username, options) => {
      const removeUsername: Cli_Index_CreateProgram_RemoveUsername = username;
      const removeConfigPath: Cli_Index_CreateProgram_RemoveConfigPath = resolveCommandConfig(options);

      if (isDatabaseMode(removeConfigPath) === true) {
        await runAction(async () => removeDatabaseToken(removeConfigPath, removeUsername));

        return;
      }

      removeAccessUser(removeConfigPath, removeUsername);

      Logger.info(`App access user "${removeUsername}" removed. ${getDeployHint(removeConfigPath)}`);

      return;
    });

  const databaseCommand: Cli_Index_CreateProgram_DatabaseCommand = new Command('database').description('Keep links, trackers, and app access in Cloudflare D1');

  databaseCommand
    .command('enable')
    .description('Move this Worker to Database mode')
    .option('-c, --config <path>', 'Path to config.json')
    .option('-w, --worker <name>', 'Worker folder to use')
    .action(async (options) => {
      await runAction(async () => enableDatabase(resolveCommandConfig(options)));

      return;
    });

  databaseCommand
    .command('export')
    .description('Write a Config-mode config.json from the database')
    .option('-c, --config <path>', 'Path to config.json')
    .option('-w, --worker <name>', 'Worker folder to use')
    .option('--file <path>', 'Where to write the file')
    .action(async (options) => {
      const exportOptions: Cli_Index_CreateProgram_ExportOptions = options;

      await runAction(async () => {
        await exportDatabase(resolveCommandConfig(exportOptions), exportOptions['file']);

        return;
      });

      return;
    });

  databaseCommand
    .command('disable')
    .description('Move this Worker back to Config mode')
    .option('-c, --config <path>', 'Path to config.json')
    .option('-w, --worker <name>', 'Worker folder to use')
    .action(async (options) => {
      await runAction(async () => disableDatabase(resolveCommandConfig(options)));

      return;
    });

  databaseCommand
    .command('delete')
    .description('Delete this Worker\'s two databases')
    .option('-c, --config <path>', 'Path to config.json')
    .option('-w, --worker <name>', 'Worker folder to use')
    .action(async (options) => {
      await runAction(async () => deleteDatabases(resolveCommandConfig(options)));

      return;
    });

  databaseCommand
    .command('restore')
    .description('Rewind links, trackers, and settings to an earlier time')
    .option('-c, --config <path>', 'Path to config.json')
    .option('-w, --worker <name>', 'Worker folder to use')
    .option('--at <time>', 'The time to restore to, for example 2026-12-06T09:00-05:00')
    .option('--cancel', 'End an unfinished restore without rewinding')
    .action(async (options) => {
      const restoreOptions: Cli_Index_CreateProgram_RestoreOptions = options;

      await runAction(async () => restoreDatabase(resolveCommandConfig(restoreOptions), {
        at: restoreOptions['at'],
        cancel: restoreOptions['cancel'] === true,
      }));

      return;
    });

  databaseCommand
    .command('rotate-pepper')
    .description('Replace the token pepper: every access token stops working, and you get one new Admin')
    .option('-c, --config <path>', 'Path to config.json')
    .option('-w, --worker <name>', 'Worker folder to use')
    .action(async (options) => {
      await runAction(async () => rotateDatabasePepper(resolveCommandConfig(options)));

      return;
    });

  const linksCommand: Cli_Index_CreateProgram_LinksCommand = new Command('links').description('Manage links');

  linksCommand
    .command('add <shortcode>')
    .description('Add a link')
    .option('-c, --config <path>', 'Path to config.json')
    .option('-w, --worker <name>', 'Worker folder to use')
    .option('--redirect-url <url>', 'Where the link goes')
    .option('--http-response <code>', 'Redirect code: 301, 302, 303, 307, or 308 (default 301)')
    .action(async (shortcode, options) => {
      const addShortcode: Cli_Index_CreateProgram_AddShortcode = shortcode;
      const addLinkOptions: Cli_Index_CreateProgram_AddLinkOptions = options;

      await runAction(async () => runLinksAdd(resolveCommandConfig(addLinkOptions), addShortcode, addLinkOptions));

      return;
    });

  linksCommand
    .command('edit <shortcode>')
    .description('Change the redirect URL or redirect code of a link')
    .option('-c, --config <path>', 'Path to config.json')
    .option('-w, --worker <name>', 'Worker folder to use')
    .option('--redirect-url <url>', 'Where the link goes')
    .option('--http-response <code>', 'Redirect code: 301, 302, 303, 307, or 308')
    .action(async (shortcode, options) => {
      const editShortcode: Cli_Index_CreateProgram_EditShortcode = shortcode;
      const editLinkOptions: Cli_Index_CreateProgram_EditLinkOptions = options;

      await runAction(async () => runLinksEdit(resolveCommandConfig(editLinkOptions), editShortcode, editLinkOptions));

      return;
    });

  linksCommand
    .command('remove <shortcode>')
    .description('Remove a link by shortcode')
    .option('-c, --config <path>', 'Path to config.json')
    .option('-w, --worker <name>', 'Worker folder to use')
    .action(async (shortcode, options) => {
      const typedShortcode: Cli_Index_CreateProgram_TypedShortcode = shortcode;

      await runAction(async () => runLinksRemove(resolveCommandConfig(options), typedShortcode));

      return;
    });

  const trackersCommand: Cli_Index_CreateProgram_TrackersCommand = new Command('trackers').description('Manage trackers');
  const notifierCommand: Cli_Index_CreateProgram_NotifierCommand = createNotifierCommand(resolveCommandConfig);

  for (const action of [
    'add',
    'edit',
  ] as const) {
    trackersCommand
      .command(`${action} <name>`)
      .description((action === 'add') ? 'Add a tracker' : 'Change a tracker, keeping every field you leave out')
      .option('-c, --config <path>', 'Path to config.json')
      .option('-w, --worker <name>', 'Worker folder to use')
      .option('--type <type>', 'ga4, facebook, ntfy, ntfy-reverse-proxy, plain-text, or posthog')
      .option('--measurement-id <id>', 'ga4: Measurement ID')
      .option('--api-secret <secret>', 'ga4: API Secret')
      .option('--pixel-id <id>', 'facebook: Pixel ID')
      .option('--server <url>', 'ntfy: Server URL')
      .option('--topic <topic>', 'ntfy: Topic')
      .option('--token <token>', 'ntfy: Token; ntfy-reverse-proxy and plain-text: Auth token (optional)')
      .option('--url <url>', 'ntfy-reverse-proxy and plain-text: URL')
      .option('--host <url>', 'posthog: Host URL')
      .option('--api-key <key>', 'posthog: API Key')
      .action(async (name, options) => {
        const trackerName: Cli_Index_CreateProgram_TrackerName = name;
        const trackerOptions: Cli_Index_CreateProgram_TrackerOptions = options;

        await runAction(async () => {
          const trackerConfigPath: Cli_Index_CreateProgram_TrackerConfigPath = resolveCommandConfig(trackerOptions);

          if (action === 'add') {
            await runTrackersAdd(trackerConfigPath, trackerName, trackerOptions);
          } else {
            await runTrackersEdit(trackerConfigPath, trackerName, trackerOptions);
          }

          return;
        });

        return;
      });
  }

  trackersCommand
    .command('remove <name>')
    .description('Remove a tracker by name')
    .option('-c, --config <path>', 'Path to config.json')
    .option('-w, --worker <name>', 'Worker folder to use')
    .action(async (name, options) => {
      const typedName: Cli_Index_CreateProgram_TypedName = name;

      await runAction(async () => runTrackersRemove(resolveCommandConfig(options), typedName));

      return;
    });

  cliProgram.addCommand(accessCommand);
  cliProgram.addCommand(databaseCommand);
  cliProgram.addCommand(linksCommand);
  cliProgram.addCommand(notifierCommand);
  cliProgram.addCommand(trackersCommand);

  cliProgram
    .command('validate')
    .description('Validate config')
    .option('-c, --config <path>', 'Path to config.json')
    .option('-w, --worker <name>', 'Worker folder to use')
    .action((options) => {
      const validateOptions: Cli_Index_CreateProgram_ValidateOptions = options;

      try {
        const validateConfigPath: Cli_Index_CreateProgram_ValidateConfigPath = resolveCommandConfig(validateOptions);
        const result: Cli_Index_CreateProgram_Result = validateConfig(validateConfigPath);

        for (const warning of getShortKeyWarnings(validateConfigPath)) {
          Logger.warn(warning);
        }

        if (result['valid'] === true) {
          Logger.info('Config is valid.');
        } else {
          Logger.error('Config is invalid:');

          for (const error of result['errors']) {
            Logger.error(`  - ${error}`);
          }

          process.exitCode = 1;
        }
      } catch (error) {
        Logger.error((error instanceof Error) ? error['message'] : String(error));
        process.exitCode = 1;
      }

      return;
    });

  cliProgram
    .command('generate')
    .description('Generate wrangler.toml')
    .option('-c, --config <path>', 'Path to config.json')
    .option('-w, --worker <name>', 'Worker folder to use')
    .action(async (options) => {
      const generateOptions: Cli_Index_CreateProgram_GenerateOptions = options;

      await runAction(async () => {
        const generateConfigPath: Cli_Index_CreateProgram_GenerateConfigPath = resolveCommandConfig(generateOptions);

        if (isDatabaseModeConfig(loadConfig(generateConfigPath)) === true) {
          await generateDatabaseMode(generateConfigPath);
        } else {
          for (const warning of getShortKeyWarnings(generateConfigPath)) {
            Logger.warn(warning);
          }

          generateWranglerToml(generateConfigPath);
        }

        Logger.info(`Generated "wrangler.toml" at "${getWranglerTomlPath(generateConfigPath)}".`);

        return;
      });

      return;
    });

  cliProgram
    .command('deploy')
    .description('Deploy to Cloudflare Workers')
    .option('-c, --config <path>', 'Path to config.json')
    .option('-w, --worker <name>', 'Worker folder to use')
    .action(async (options) => {
      const deployOptions: Cli_Index_CreateProgram_DeployOptions = options;

      try {
        const deployConfigPath: Cli_Index_CreateProgram_DeployConfigPath = resolveCommandConfig(deployOptions);

        await deploy(deployConfigPath, false);
      } catch (error) {
        Logger.error((error instanceof Error) ? error['message'] : String(error));

        process.exitCode = 1;
      }

      return;
    });

  return cliProgram;
}

/**
 * CLI - Program.
 *
 * Pre-built Commander program instance exported for direct inspection.
 * Mirrors the command hierarchy created by createProgram().
 *
 * @since 2.0.0
 */
const program: Cli_Index_Program = createProgram();

/**
 * CLI - Main.
 *
 * Entry point that registers all subcommands and parses arguments.
 * Falls back to the interactive menu when no arguments are provided.
 *
 * @param {Cli_Index_Main_Argv} [argv] - Argv.
 *
 * @returns {Cli_Index_Main_Returns}
 *
 * @since 2.0.0
 */
async function main(argv: Cli_Index_Main_Argv = process.argv): Cli_Index_Main_Returns {
  if (argv['length'] <= 2) {
    resolveActiveConfigPath();

    const configDirs: Cli_Index_Main_ConfigDirs = discoverConfigDirs();

    await interactiveMenu(configDirs);

    return;
  }

  const cliProgram: Cli_Index_Main_CliProgram = createProgram();

  await cliProgram.parseAsync(argv);

  return;
}

/**
 * CLI - Is Direct Execution.
 *
 * Compares symlink-resolved real paths for import.meta.url and process.argv[1]
 * so main() runs reliably when invoked through npm bin symlinks.
 *
 * @returns {Cli_Index_IsDirectExecution_Returns}
 *
 * @since UNRELEASED
 */
function isDirectExecution(): Cli_Index_IsDirectExecution_Returns {
  if (process.argv[1] === undefined) {
    return false;
  }

  try {
    const moduleRealPath: Cli_Index_IsDirectExecution_ModuleRealPath = realpathSync(fileURLToPath(import.meta.url));
    const entryRealPath: Cli_Index_IsDirectExecution_EntryRealPath = realpathSync(resolve(process.argv[1]));

    return moduleRealPath === entryRealPath;
  } catch {
    return fileURLToPath(import.meta.url) === resolve(process.argv[1]);
  }
}

if (isDirectExecution() === true) {
  main().catch((error) => {
    Logger.error((error instanceof Error) ? error['message'] : String(error));

    process.exitCode = 1;

    return;
  });
}

export {
  createProgram,
  main,
  program,
};
