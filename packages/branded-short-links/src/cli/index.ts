#!/usr/bin/env node
import { copyFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

import { Bootstrap, Logger } from '@cbnventures/nova/toolkit';
import { Command } from 'commander';

import { APP_NAME } from '../lib/item.js';
import { getConfigSamplePath, getPackageVersion } from '../lib/package-runtime.js';
import {
  addAccessUser,
  getAddWorkerUrl,
  printAddWorkerQrCode,
  removeAccessUser,
  resolveAccessKeyFormat,
  rotateAccessKey,
} from './commands/access.js';
import { deploy } from './commands/deploy.js';
import { generateWranglerToml, getWranglerTomlPath } from './commands/generate.js';
import { removeLink } from './commands/links.js';
import { createNotifierCommand } from './commands/notifier-command.js';
import { removeTracker } from './commands/trackers.js';
import { validateConfig } from './commands/validate.js';
import { interactiveMenu } from './menu/interactive.js';

import type {
  Cli_Index_EnvDir,
  Cli_Index_GetConfigFilePath_ConfigDir,
  Cli_Index_GetConfigFilePath_ConfigPath,
  Cli_Index_GetConfigFilePath_DefaultDir,
  Cli_Index_GetConfigFilePath_Returns,
  Cli_Index_GetConfigFilePath_SamplePath,
  Cli_Index_Main_AccessCommand,
  Cli_Index_Main_AddedUser,
  Cli_Index_Main_AddFormat,
  Cli_Index_Main_AddOptions,
  Cli_Index_Main_AddUsername,
  Cli_Index_Main_AddWorkerUrl,
  Cli_Index_Main_ConfigDirs,
  Cli_Index_Main_ConfigPath,
  Cli_Index_Main_LinksCommand,
  Cli_Index_Main_NotifierCommand,
  Cli_Index_Main_QrAddWorkerUrl,
  Cli_Index_Main_QrUsername,
  Cli_Index_Main_RemoveUsername,
  Cli_Index_Main_Result,
  Cli_Index_Main_Returns,
  Cli_Index_Main_RotatedAddWorkerUrl,
  Cli_Index_Main_RotatedUser,
  Cli_Index_Main_RotateFormat,
  Cli_Index_Main_RotateOptions,
  Cli_Index_Main_RotateUsername,
  Cli_Index_Main_TrackersCommand,
  Cli_Index_Main_TypedName,
  Cli_Index_Main_TypedShortcode,
  Cli_Index_Program,
} from '../types/cli/index.d.ts';

/**
 * CLI - Env Dir.
 *
 * Directory containing the environment file, resolved by searching
 * the working directory, project root, and config directory.
 *
 * @since 2.0.3
 */
const envDir: Cli_Index_EnvDir = Bootstrap.resolveFileDir(APP_NAME, '.env', [
  'cwd',
  'project-root',
  'config-dir',
]);

if (envDir !== undefined) {
  Bootstrap.loadEnv(envDir);
}

/**
 * CLI - Get Config File Path.
 *
 * Resolves the configuration file path and copies the sample
 * config into place when no config file exists yet.
 *
 * @returns {Cli_Index_GetConfigFilePath_Returns}
 *
 * @since 2.0.0
 */
function getConfigFilePath(): Cli_Index_GetConfigFilePath_Returns {
  const configDir: Cli_Index_GetConfigFilePath_ConfigDir = Bootstrap.resolveFileDir(APP_NAME, 'config.json', [
    'cwd',
    'project-root',
    'config-dir',
  ]);

  if (configDir !== undefined) {
    return join(configDir, 'config.json');
  }

  const defaultDir: Cli_Index_GetConfigFilePath_DefaultDir = Bootstrap.getConfigDir(APP_NAME);
  const configPath: Cli_Index_GetConfigFilePath_ConfigPath = join(defaultDir, 'config.json');
  const samplePath: Cli_Index_GetConfigFilePath_SamplePath = getConfigSamplePath();

  if (existsSync(configPath) === false) {
    copyFileSync(samplePath, configPath);
  }

  return configPath;
}

/**
 * CLI - Program.
 *
 * Creates and configures the top-level Commander program instance.
 * Registers the CLI name, alias, description, and version metadata.
 *
 * @since 2.0.0
 */
const program: Cli_Index_Program = new Command();

program.name('branded-short-links').alias('bsl').description('CLI management tool for Branded Short Links').version(getPackageVersion());

/**
 * CLI - Main.
 *
 * Entry point that registers all subcommands and parses arguments.
 * Falls back to the interactive menu when no arguments are provided.
 *
 * @returns {Cli_Index_Main_Returns}
 *
 * @since 2.0.0
 */
async function main(): Cli_Index_Main_Returns {
  if (process.argv['length'] <= 2) {
    getConfigFilePath();

    const configDirs: Cli_Index_Main_ConfigDirs = Bootstrap.resolveFileDirs(APP_NAME, 'config.json', [
      'cwd',
      'project-root',
      'config-dir',
    ]);

    await interactiveMenu(configDirs);

    return;
  }

  const configPath: Cli_Index_Main_ConfigPath = getConfigFilePath();

  const accessCommand: Cli_Index_Main_AccessCommand = new Command('access').description('Manage private app access');

  accessCommand
    .command('add <username>')
    .description('Add an app access user and generate a key')
    .option('--format <format>', 'Access-key format: memorable, compact, or random', 'memorable')
    .action((username, options) => {
      const addUsername: Cli_Index_Main_AddUsername = username;
      const addOptions: Cli_Index_Main_AddOptions = options;
      const addFormat: Cli_Index_Main_AddFormat = resolveAccessKeyFormat(addOptions['format']);
      const addedUser: Cli_Index_Main_AddedUser = addAccessUser(configPath, addUsername, addFormat);

      Logger.info(`App access user "${addedUser['username']}" added. Access key: ${addedUser['access_key']}`);

      const addWorkerUrl: Cli_Index_Main_AddWorkerUrl = getAddWorkerUrl(configPath, addedUser['username']);

      printAddWorkerQrCode(addWorkerUrl);

      return;
    });

  accessCommand
    .command('rotate <username>')
    .description('Rotate an app access user key')
    .option('--format <format>', 'Access-key format: memorable, compact, or random', 'memorable')
    .action((username, options) => {
      const rotateUsername: Cli_Index_Main_RotateUsername = username;
      const rotateOptions: Cli_Index_Main_RotateOptions = options;
      const rotateFormat: Cli_Index_Main_RotateFormat = resolveAccessKeyFormat(rotateOptions['format']);
      const rotatedUser: Cli_Index_Main_RotatedUser = rotateAccessKey(configPath, rotateUsername, rotateFormat);

      Logger.info(`Access key for "${rotatedUser['username']}" rotated. New access key: ${rotatedUser['access_key']}`);

      const rotatedAddWorkerUrl: Cli_Index_Main_RotatedAddWorkerUrl = getAddWorkerUrl(configPath, rotatedUser['username']);

      printAddWorkerQrCode(rotatedAddWorkerUrl);

      return;
    });

  accessCommand
    .command('qr <username>')
    .description('Show the QR code that adds this Worker in the app')
    .action((username) => {
      const qrUsername: Cli_Index_Main_QrUsername = username;
      const qrAddWorkerUrl: Cli_Index_Main_QrAddWorkerUrl = getAddWorkerUrl(configPath, qrUsername);

      printAddWorkerQrCode(qrAddWorkerUrl);

      return;
    });

  accessCommand
    .command('remove <username>')
    .description('Remove an app access user')
    .action((username) => {
      const removeUsername: Cli_Index_Main_RemoveUsername = username;

      removeAccessUser(configPath, removeUsername);

      Logger.info(`App access user "${removeUsername}" removed. Run "bsl deploy" to apply.`);

      return;
    });

  const linksCommand: Cli_Index_Main_LinksCommand = new Command('links').description('Manage links');

  linksCommand
    .command('remove <shortcode>')
    .description('Remove a link by shortcode')
    .action((shortcode) => {
      const typedShortcode: Cli_Index_Main_TypedShortcode = shortcode;

      removeLink(configPath, typedShortcode);

      Logger.info(`Link "${typedShortcode}" removed. Run "bsl deploy" to apply.`);

      return;
    });

  const trackersCommand: Cli_Index_Main_TrackersCommand = new Command('trackers').description('Manage trackers');
  const notifierCommand: Cli_Index_Main_NotifierCommand = createNotifierCommand(configPath);

  trackersCommand
    .command('remove <name>')
    .description('Remove a tracker by name')
    .action((name) => {
      const typedName: Cli_Index_Main_TypedName = name;

      removeTracker(configPath, typedName);

      Logger.info(`Tracker "${typedName}" removed. Run "bsl deploy" to apply.`);

      return;
    });

  program.addCommand(accessCommand);
  program.addCommand(linksCommand);
  program.addCommand(notifierCommand);
  program.addCommand(trackersCommand);

  program
    .command('validate')
    .description('Validate config')
    .action(() => {
      const result: Cli_Index_Main_Result = validateConfig(configPath);

      if (result['valid'] === true) {
        Logger.info('Config is valid.');
      } else {
        Logger.error('Config is invalid:');

        for (const error of result['errors']) {
          Logger.error(`  - ${error}`);
        }

        process.exitCode = 1;
      }

      return;
    });

  program
    .command('generate')
    .description('Generate wrangler.toml')
    .action(() => {
      generateWranglerToml(configPath);

      Logger.info(`Generated "wrangler.toml" at "${getWranglerTomlPath(configPath)}".`);

      return;
    });

  program
    .command('deploy')
    .description('Deploy to Cloudflare Workers')
    .action(async () => {
      try {
        await deploy(configPath, false);
      } catch (error) {
        Logger.error((error instanceof Error) ? error['message'] : String(error));

        process.exitCode = 1;
      }

      return;
    });

  await program.parseAsync(process.argv);

  return;
}

main().catch((error) => {
  Logger.error((error instanceof Error) ? error['message'] : String(error));

  process.exitCode = 1;

  return;
});

export {
  program,
};
