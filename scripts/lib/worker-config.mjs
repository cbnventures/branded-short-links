import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { PATTERN_CLOUDFLARE_ACCOUNT_ID } from './regex.mjs';

/**
 * Lib - Worker Config - Config File Name.
 *
 * The file each worker folder, the shared folder, the working directory, or
 * the project root holds when it configures a Worker.
 *
 * @since UNRELEASED
 */
const CONFIG_FILE_NAME = 'config.json';

/**
 * Lib - Worker Config - Worker Folder Name Rule.
 *
 * The same plain-words rule the CLI shows for a bad worker folder name, kept
 * equal to the CLI's text by a test.
 *
 * @since UNRELEASED
 */
export const WORKER_FOLDER_NAME_RULE = 'Use 1 to 64 lowercase letters, digits, hyphens, or underscores, starting with a letter or digit. Windows reserved names such as "con" or "nul" aren\'t allowed.';

/**
 * Lib - Worker Config - Config Args.
 *
 * The config choice read from the command line: a worker folder name, a
 * config.json path, or neither.
 *
 * @typedef {{ worker?: string, config?: string }} ConfigArgs
 *
 * @since UNRELEASED
 */

/**
 * Lib - Worker Config - Bootstrap Like.
 *
 * The Nova Bootstrap helpers the selection needs, passed in so the scripts
 * load Nova behind their own guarded import.
 *
 * @typedef {Pick<typeof import('@cbnventures/nova/toolkit').Bootstrap, 'getConfigSubdirPath' | 'isValidConfigSubdirName' | 'resolveFileDirs'>} BootstrapLike
 *
 * @since UNRELEASED
 */

/**
 * Lib - Worker Config - Parse Config Args.
 *
 * Reads --worker/-w and --config/-c, with the value as the next argument or
 * after "=", and rejects anything else so a typo never runs the wrong Worker.
 *
 * @param {string[]} args - Args.
 *
 * @returns {ConfigArgs}
 *
 * @since UNRELEASED
 */
export function parseConfigArgs(args) {
  const parsed = /** @type {ConfigArgs} */ ({});

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index] ?? '';
    const equalsIndex = arg.indexOf('=');
    const flag = (arg.startsWith('--') === true && equalsIndex !== -1) ? arg.slice(0, equalsIndex) : arg;

    let key = /** @type {'worker' | 'config' | undefined} */ (undefined);

    if (flag === '--worker' || flag === '-w') {
      key = 'worker';
    } else if (flag === '--config' || flag === '-c') {
      key = 'config';
    }

    if (key === undefined) {
      throw new Error(`Unknown option "${arg}". Use "--worker <name>" or "--config <path>".`);
    }

    let value = '';

    if (flag !== arg) {
      value = arg.slice(equalsIndex + 1);
    } else {
      value = args[index + 1] ?? '';
      index += 1;
    }

    if (value.trim() === '' || value.startsWith('-') === true) {
      throw new Error(`"${flag}" needs a value.`);
    }

    Reflect.set(parsed, key, value.trim());
  }

  return parsed;
}

/**
 * Lib - Worker Config - Find Config Paths.
 *
 * Lists every config.json the CLI would consider, in the CLI's order: working
 * directory, project root, shared folder, then worker folders by name.
 *
 * @param {BootstrapLike} bootstrap - Bootstrap.
 * @param {string}        appName   - App name.
 *
 * @returns {string[]}
 *
 * @since UNRELEASED
 */
export function findConfigPaths(bootstrap, appName) {
  return bootstrap.resolveFileDirs(appName, CONFIG_FILE_NAME, [
    'cwd',
    'project-root',
    'config-dir',
    'config-subdirs',
  ]).map((directory) => join(directory, CONFIG_FILE_NAME));
}

/**
 * Lib - Worker Config - Select Config Path.
 *
 * Picks config.json the way the CLI does: --config wins, then --worker, then
 * the first one found. Returns undefined when nothing exists.
 *
 * @param {BootstrapLike} bootstrap - Bootstrap.
 * @param {string}        appName   - App name.
 * @param {ConfigArgs}    options   - Options.
 *
 * @returns {string | undefined}
 *
 * @since UNRELEASED
 */
export function selectConfigPath(bootstrap, appName, options) {
  if (options.config !== undefined && options.config.trim() !== '') {
    const configPath = resolve(options.config);

    if (existsSync(configPath) === false) {
      throw new Error(`No config.json at "${configPath}".`);
    }

    return configPath;
  }

  if (options.worker !== undefined && options.worker.trim() !== '') {
    if (bootstrap.isValidConfigSubdirName(options.worker) === false) {
      throw new Error(`Invalid worker folder name "${options.worker}". ${WORKER_FOLDER_NAME_RULE}`);
    }

    const configPath = join(bootstrap.getConfigSubdirPath(appName, options.worker), CONFIG_FILE_NAME);

    if (existsSync(configPath) === false) {
      throw new Error(`Worker folder "${options.worker}" does not exist. Run "npx ${appName} worker list".`);
    }

    return configPath;
  }

  return findConfigPaths(bootstrap, appName)[0];
}

/**
 * Lib - Worker Config - Get Route Lines.
 *
 * The wrangler.toml lines that say where the Worker answers: custom domain routes
 * for the base domain (plus www for an apex) with workers.dev turned off, or its
 * workers.dev address without one.
 *
 * @param {string | undefined} baseDomain - Base domain.
 *
 * @returns {string[]}
 *
 * @since UNRELEASED
 */
export function getRouteLines(baseDomain) {
  if (baseDomain === undefined || baseDomain === '') {
    return ['workers_dev = true'];
  }

  return [
    'workers_dev = false',
    'routes = [',
    `  { pattern = "${baseDomain}", custom_domain = true },`,
    ...((baseDomain.split('.').length === 2) ? [`  { pattern = "www.${baseDomain}", custom_domain = true },`] : []),
    ']',
  ];
}

/**
 * Lib - Worker Config - Choose Account ID.
 *
 * Picks the Cloudflare account for a Worker without a base domain the way the CLI
 * does: CLOUDFLARE_ACCOUNT_ID wins, else the only account the token reaches.
 *
 * @param {{ id: string, name: string }[]} accounts     - Accounts.
 * @param {string | undefined}             envAccountId - Env account id.
 *
 * @returns {string}
 *
 * @since UNRELEASED
 */
export function chooseAccountId(accounts, envAccountId) {
  if (accounts.length === 0) {
    throw new Error('This API token can\'t reach any Cloudflare account. Give it access to the account that should run the Worker at https://dash.cloudflare.com/profile/api-tokens, or create an account API token under Manage account > Account API tokens.');
  }

  if (envAccountId !== undefined) {
    if (PATTERN_CLOUDFLARE_ACCOUNT_ID.test(envAccountId) === false) {
      throw new Error('CLOUDFLARE_ACCOUNT_ID in the .env beside config.json or the environment is not a valid account ID. An account ID is 32 characters long and uses only 0-9 and a-f.');
    }

    const configuredAccount = accounts.find((account) => account.id.toLowerCase() === envAccountId.toLowerCase());

    if (configuredAccount === undefined) {
      throw new Error(`CLOUDFLARE_ACCOUNT_ID ending in "${envAccountId.slice(-4)}" is not an account this API token can reach. Check the account ID in the .env beside config.json or the environment.`);
    }

    return configuredAccount.id;
  }

  const onlyAccount = (accounts.length === 1) ? accounts[0] : undefined;

  if (onlyAccount !== undefined) {
    return onlyAccount.id;
  }

  throw new Error('This API token can reach more than one Cloudflare account. Set CLOUDFLARE_ACCOUNT_ID in the .env beside config.json or the environment.');
}
