import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { Bootstrap, Logger } from '@cbnventures/nova/toolkit';
import chalk from 'chalk';
import prompts from 'prompts';

import { Runner as CloudflareClient } from '../../lib/cloudflare.js';
import { APP_NAME } from '../../lib/item.js';
import { getWranglerCliPath } from '../../lib/package-runtime.js';
import { Runner as PublicDnsUnreachableError } from '../../lib/public-dns-unreachable-error.js';
import { Runner as PublicDnsAdapter } from '../../lib/public-dns.js';
import { configSchema } from '../../lib/schema.js';
import { loadConfig } from './config-io.js';
import { generateWranglerToml, getCustomDomainHostnames, getWranglerTomlPath } from './generate.js';
import { getFallbackUrl, listLinks } from './links.js';
import { getSettings } from './settings.js';
import { listTrackers } from './trackers.js';
import { validateConfig } from './validate.js';

import type {
  Cli_Commands_Deploy_CheckCustomDomains_AttachedHostnames,
  Cli_Commands_Deploy_CheckCustomDomains_BaseDomain,
  Cli_Commands_Deploy_CheckCustomDomains_Domains,
  Cli_Commands_Deploy_CheckCustomDomains_ErrorMessage,
  Cli_Commands_Deploy_CheckCustomDomains_Hostnames,
  Cli_Commands_Deploy_CheckCustomDomains_PendingRecords,
  Cli_Commands_Deploy_CheckCustomDomains_Returns,
  Cli_Commands_Deploy_CheckCustomDomains_Token,
  Cli_Commands_Deploy_CheckCustomDomains_UnattachedHostnames,
  Cli_Commands_Deploy_CheckCustomDomains_WorkerName,
  Cli_Commands_Deploy_CheckCustomDomains_ZoneInfo,
  Cli_Commands_Deploy_ConfigDir,
  Cli_Commands_Deploy_Deploy_ConfigPath,
  Cli_Commands_Deploy_Deploy_Interactive,
  Cli_Commands_Deploy_Deploy_Result,
  Cli_Commands_Deploy_Deploy_Returns,
  Cli_Commands_Deploy_Deploy_Settings,
  Cli_Commands_Deploy_Deploy_Token,
  Cli_Commands_Deploy_Deploy_WranglerTomlPath,
  Cli_Commands_Deploy_Deploy_ZoneInfo,
  Cli_Commands_Deploy_DeployWorker_DeployError,
  Cli_Commands_Deploy_DeployWorker_DeployResult,
  Cli_Commands_Deploy_DeployWorker_Returns,
  Cli_Commands_Deploy_DeployWorker_WranglerCliPath,
  Cli_Commands_Deploy_DeployWorker_WranglerTomlPath,
  Cli_Commands_Deploy_EnvFilePath,
  Cli_Commands_Deploy_EnvTokenKey,
  Cli_Commands_Deploy_GetZoneInfo_BaseDomain,
  Cli_Commands_Deploy_GetZoneInfo_Candidate,
  Cli_Commands_Deploy_GetZoneInfo_I,
  Cli_Commands_Deploy_GetZoneInfo_Parts,
  Cli_Commands_Deploy_GetZoneInfo_Returns,
  Cli_Commands_Deploy_GetZoneInfo_Token,
  Cli_Commands_Deploy_GetZoneInfo_Zone,
  Cli_Commands_Deploy_GetZoneInfo_ZoneError,
  Cli_Commands_Deploy_LoadEnvToken_Content,
  Cli_Commands_Deploy_LoadEnvToken_EnvTokenRegex,
  Cli_Commands_Deploy_LoadEnvToken_EnvValue,
  Cli_Commands_Deploy_LoadEnvToken_Match,
  Cli_Commands_Deploy_LoadEnvToken_Returns,
  Cli_Commands_Deploy_LoadEnvToken_Value,
  Cli_Commands_Deploy_PrintAppAccessHint_Config,
  Cli_Commands_Deploy_PrintAppAccessHint_ConfigPath,
  Cli_Commands_Deploy_PrintAppAccessHint_Returns,
  Cli_Commands_Deploy_PrintAppAccessHint_Usernames,
  Cli_Commands_Deploy_PrintLinksSummary_ConfigPath,
  Cli_Commands_Deploy_PrintLinksSummary_FallbackUrl,
  Cli_Commands_Deploy_PrintLinksSummary_Links,
  Cli_Commands_Deploy_PrintLinksSummary_Returns,
  Cli_Commands_Deploy_PrintLinksSummary_Settings,
  Cli_Commands_Deploy_PrintLinksSummary_Trackers,
  Cli_Commands_Deploy_PromptForApiToken_ApiToken,
  Cli_Commands_Deploy_PromptForApiToken_PromptResult,
  Cli_Commands_Deploy_PromptForApiToken_Returns,
  Cli_Commands_Deploy_PromptForApiToken_Token,
  Cli_Commands_Deploy_PromptForApiToken_VerifyResult,
  Cli_Commands_Deploy_ResolveApiToken_EnvToken,
  Cli_Commands_Deploy_ResolveApiToken_EnvTokenValid,
  Cli_Commands_Deploy_ResolveApiToken_Interactive,
  Cli_Commands_Deploy_ResolveApiToken_Returns,
  Cli_Commands_Deploy_SaveEnvToken_Appended,
  Cli_Commands_Deploy_SaveEnvToken_AppendedLines,
  Cli_Commands_Deploy_SaveEnvToken_Content,
  Cli_Commands_Deploy_SaveEnvToken_NewContent,
  Cli_Commands_Deploy_SaveEnvToken_Regex,
  Cli_Commands_Deploy_SaveEnvToken_Replaced,
  Cli_Commands_Deploy_SaveEnvToken_Returns,
  Cli_Commands_Deploy_SaveEnvToken_Token,
  Cli_Commands_Deploy_VerifyPermissions_BaseDomain,
  Cli_Commands_Deploy_VerifyPermissions_Interactive,
  Cli_Commands_Deploy_VerifyPermissions_Missing,
  Cli_Commands_Deploy_VerifyPermissions_MissingMessage,
  Cli_Commands_Deploy_VerifyPermissions_PermissionsError,
  Cli_Commands_Deploy_VerifyPermissions_PromptResult,
  Cli_Commands_Deploy_VerifyPermissions_Ready,
  Cli_Commands_Deploy_VerifyPermissions_Returns,
  Cli_Commands_Deploy_VerifyPermissions_Token,
  Cli_Commands_Deploy_VerifyPermissions_ZoneInfo,
} from '../../types/cli/commands/deploy.d.ts';

/**
 * CLI - Commands - Deploy - Config Dir.
 *
 * Absolute path to the resolved XDG config directory used
 * as the base for the local environment file.
 *
 * @since 2.0.3
 */
const configDir: Cli_Commands_Deploy_ConfigDir = Bootstrap.getConfigDir(APP_NAME);

/**
 * CLI - Commands - Deploy - Env File Path.
 *
 * Absolute path to the local environment file storing the
 * persisted Cloudflare API token between deploys.
 *
 * @since 2.0.3
 */
const envFilePath: Cli_Commands_Deploy_EnvFilePath = resolve(configDir, '.env');

/**
 * CLI - Commands - Deploy - Env Token Key.
 *
 * Environment variable name under which the Cloudflare API
 * token is read from and written to the environment file.
 *
 * @since 2.0.3
 */
const envTokenKey: Cli_Commands_Deploy_EnvTokenKey = 'CLOUDFLARE_API_TOKEN';

/**
 * CLI - Commands - Deploy - Deploy.
 *
 * Orchestrates the full deployment workflow by validating config,
 * resolving authentication, and pushing the worker to Cloudflare.
 *
 * @param {Cli_Commands_Deploy_Deploy_ConfigPath}  configPath  - Config path.
 * @param {Cli_Commands_Deploy_Deploy_Interactive} interactive - Interactive.
 *
 * @returns {Cli_Commands_Deploy_Deploy_Returns}
 *
 * @since 2.0.0
 */
async function deploy(configPath: Cli_Commands_Deploy_Deploy_ConfigPath, interactive: Cli_Commands_Deploy_Deploy_Interactive = false): Cli_Commands_Deploy_Deploy_Returns {
  /* Step 1: Resolve API token. */
  Logger.info('Checking authentication...');

  const token: Cli_Commands_Deploy_Deploy_Token = await resolveApiToken(interactive);

  Reflect.set(process.env, envTokenKey, token);

  Logger.info('Authenticated.');

  /* Step 2: Validate config. */
  Logger.info('Validating config...');

  const result: Cli_Commands_Deploy_Deploy_Result = validateConfig(configPath);

  if (result['valid'] === false) {
    Logger.error('Config is invalid:');

    for (const error of result['errors']) {
      Logger.error(`  - ${error}`);
    }

    process.exitCode = 1;

    return;
  }

  Logger.info('Config is valid.');

  /* Step 3: Verify permissions. */
  const settings: Cli_Commands_Deploy_Deploy_Settings = getSettings(configPath);

  Logger.info('Verifying API token permissions...');

  const zoneInfo: Cli_Commands_Deploy_Deploy_ZoneInfo = await verifyPermissions(token, settings['base_domain'], interactive);

  Logger.info('Permissions verified.');

  /* Step 4: Generate wrangler.toml. */
  Logger.info('Generating wrangler.toml...');

  const wranglerTomlPath: Cli_Commands_Deploy_Deploy_WranglerTomlPath = getWranglerTomlPath(configPath);

  generateWranglerToml(configPath, wranglerTomlPath, zoneInfo['accountId']);

  Logger.info(`Generated "wrangler.toml" at "${wranglerTomlPath}".`);

  /* Step 5: Deploy worker. */
  Logger.info('Deploying worker...');

  deployWorker(wranglerTomlPath);

  Logger.info('Worker deployed.');

  /* Step 6: Confirm the custom domains are attached and resolve publicly. */
  await checkCustomDomains(token, zoneInfo, settings['worker_name'], settings['base_domain']);

  /* Step 7: Print links summary. */
  printLinksSummary(configPath);

  /* Step 8: Done. */
  Logger.info('Deploy complete.');

  /* Step 9: Point app access users to their Add Worker QR codes. */
  printAppAccessHint(configPath);

  return;
}

/**
 * CLI - Commands - Deploy - Check Custom Domains.
 *
 * Confirms each custom domain is attached to the Worker and resolves on public
 * DNS, waiting a short, bounded time, and warns about any that are not ready.
 * The DNS check is skipped with a warning when public DNS can't be reached.
 *
 * @param {Cli_Commands_Deploy_CheckCustomDomains_Token}      token      - Token.
 * @param {Cli_Commands_Deploy_CheckCustomDomains_ZoneInfo}   zoneInfo   - Zone info.
 * @param {Cli_Commands_Deploy_CheckCustomDomains_WorkerName} workerName - Worker name.
 * @param {Cli_Commands_Deploy_CheckCustomDomains_BaseDomain} baseDomain - Base domain.
 *
 * @returns {Cli_Commands_Deploy_CheckCustomDomains_Returns}
 *
 * @since 2.2.0
 */
async function checkCustomDomains(token: Cli_Commands_Deploy_CheckCustomDomains_Token, zoneInfo: Cli_Commands_Deploy_CheckCustomDomains_ZoneInfo, workerName: Cli_Commands_Deploy_CheckCustomDomains_WorkerName, baseDomain: Cli_Commands_Deploy_CheckCustomDomains_BaseDomain): Cli_Commands_Deploy_CheckCustomDomains_Returns {
  Logger.info('Checking custom domains...');

  const hostnames: Cli_Commands_Deploy_CheckCustomDomains_Hostnames = getCustomDomainHostnames(baseDomain);
  let domains: Cli_Commands_Deploy_CheckCustomDomains_Domains = [];

  try {
    domains = await CloudflareClient.listWorkerDomains(token, zoneInfo['accountId'], zoneInfo['zoneId']);
  } catch (error) {
    const errorMessage: Cli_Commands_Deploy_CheckCustomDomains_ErrorMessage = (error instanceof Error) ? error['message'] : String(error);

    Logger.warn(`Could not read the Worker's custom domains from Cloudflare, so whether they are ready is unknown. (${errorMessage})`);

    return;
  }

  const attachedHostnames: Cli_Commands_Deploy_CheckCustomDomains_AttachedHostnames = hostnames.filter((hostname) => domains.some((domain) => domain['hostname'] === hostname && domain['workerName'] === workerName));
  const unattachedHostnames: Cli_Commands_Deploy_CheckCustomDomains_UnattachedHostnames = hostnames.filter((hostname) => attachedHostnames.includes(hostname) === false);

  for (const unattachedHostname of unattachedHostnames) {
    Logger.warn(`"${unattachedHostname}" is not attached to the "${workerName}" Worker. Check Workers & Pages > ${workerName} > Settings > Domains & Routes in the Cloudflare dashboard.`);
  }

  let pendingRecords: Cli_Commands_Deploy_CheckCustomDomains_PendingRecords = [];

  try {
    pendingRecords = await PublicDnsAdapter.findPendingRecords(attachedHostnames.map((attachedHostname) => ({
      type: 'A',
      name: attachedHostname,
      content: undefined,
    })));
  } catch (error) {
    if (error instanceof PublicDnsUnreachableError) {
      Logger.warn(`${error['message']}, so the custom domain check was skipped.`);

      return;
    }

    throw error;
  }

  if (pendingRecords.length > 0) {
    Logger.warn(`These custom domains don't resolve on public DNS yet: ${pendingRecords.join(', ')}. Short links there start working once they do; deploy again later to check.`);

    return;
  }

  if (unattachedHostnames.length === 0) {
    Logger.info('Custom domains are attached to the Worker and resolve publicly.');
  }

  return;
}

/**
 * CLI - Commands - Deploy - Worker.
 *
 * Invokes the Wrangler CLI to deploy the built worker script
 * to Cloudflare using the generated configuration file.
 *
 * @param {Cli_Commands_Deploy_DeployWorker_WranglerTomlPath} wranglerTomlPath - Wrangler toml path.
 *
 * @returns {Cli_Commands_Deploy_DeployWorker_Returns}
 *
 * @since 2.0.0
 */
function deployWorker(wranglerTomlPath: Cli_Commands_Deploy_DeployWorker_WranglerTomlPath): Cli_Commands_Deploy_DeployWorker_Returns {
  const wranglerCliPath: Cli_Commands_Deploy_DeployWorker_WranglerCliPath = getWranglerCliPath();
  const deployResult: Cli_Commands_Deploy_DeployWorker_DeployResult = spawnSync(process.execPath, [
    wranglerCliPath,
    'deploy',
    '--config',
    wranglerTomlPath,
  ], {
    encoding: 'utf-8',
    stdio: 'inherit',
  });

  if (deployResult['status'] !== 0) {
    const deployError: Cli_Commands_Deploy_DeployWorker_DeployError = new Error('Worker deployment failed.');

    throw deployError;
  }

  return;
}

/**
 * CLI - Commands - Deploy - Get Zone Info.
 *
 * Queries the Cloudflare API to locate the zone matching
 * the base domain by trying progressively shorter segments.
 *
 * @param {Cli_Commands_Deploy_GetZoneInfo_Token}      token      - Token.
 * @param {Cli_Commands_Deploy_GetZoneInfo_BaseDomain} baseDomain - Base domain.
 *
 * @returns {Cli_Commands_Deploy_GetZoneInfo_Returns}
 *
 * @since 2.0.0
 */
async function getZoneInfo(token: Cli_Commands_Deploy_GetZoneInfo_Token, baseDomain: Cli_Commands_Deploy_GetZoneInfo_BaseDomain): Cli_Commands_Deploy_GetZoneInfo_Returns {
  const parts: Cli_Commands_Deploy_GetZoneInfo_Parts = baseDomain.split('.');
  let i: Cli_Commands_Deploy_GetZoneInfo_I = 0;

  while (i < parts['length'] - 1) {
    const candidate: Cli_Commands_Deploy_GetZoneInfo_Candidate = parts.slice(i).join('.');
    const zone: Cli_Commands_Deploy_GetZoneInfo_Zone = await CloudflareClient.findZone(token, candidate);

    if (zone !== undefined) {
      return zone;
    }

    i += 1;
  }

  const zoneError: Cli_Commands_Deploy_GetZoneInfo_ZoneError = new Error(`Failed to find Cloudflare zone for "${baseDomain}". Is the domain added to your Cloudflare account?`);

  throw zoneError;
}

/**
 * CLI - Commands - Deploy - Load Env Token.
 *
 * Reads the local environment file and extracts the stored
 * Cloudflare API token if one is present.
 *
 * @returns {Cli_Commands_Deploy_LoadEnvToken_Returns}
 *
 * @since 2.0.0
 */
function loadEnvToken(): Cli_Commands_Deploy_LoadEnvToken_Returns {
  const envValue: Cli_Commands_Deploy_LoadEnvToken_EnvValue = process.env[envTokenKey];

  if (envValue !== undefined && envValue !== '') {
    return envValue;
  }

  if (existsSync(envFilePath) === false) {
    return undefined;
  }

  const content: Cli_Commands_Deploy_LoadEnvToken_Content = readFileSync(envFilePath, 'utf-8');
  const envTokenRegex: Cli_Commands_Deploy_LoadEnvToken_EnvTokenRegex = new RegExp(`${envTokenKey}=["']?([^\\s"']+)["']?`);
  const match: Cli_Commands_Deploy_LoadEnvToken_Match = content.match(envTokenRegex);

  if (
    match === null
    || match[1] === undefined
  ) {
    return undefined;
  }

  const value: Cli_Commands_Deploy_LoadEnvToken_Value = match[1].trim();

  return (value !== '') ? value : undefined;
}

/**
 * CLI - Commands - Deploy - Print App Access Hint.
 *
 * Names the app access users and the command that shows each one's Add Worker
 * QR code, without printing access keys, so the app can be set up after deploy.
 *
 * @param {Cli_Commands_Deploy_PrintAppAccessHint_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Commands_Deploy_PrintAppAccessHint_Returns}
 *
 * @since 2.2.2
 */
function printAppAccessHint(configPath: Cli_Commands_Deploy_PrintAppAccessHint_ConfigPath): Cli_Commands_Deploy_PrintAppAccessHint_Returns {
  const config: Cli_Commands_Deploy_PrintAppAccessHint_Config = configSchema.parse(loadConfig(configPath));
  const usernames: Cli_Commands_Deploy_PrintAppAccessHint_Usernames = (config['app_access'] === undefined) ? [] : config['app_access']['users'].map((user) => user['username']);

  if (usernames['length'] === 0) {
    return;
  }

  process.stdout.write('\n');

  process.stdout.write(`To set up the BSL app, run "bsl access qr <username>" for: ${usernames.join(', ')}\n`);

  return;
}

/**
 * CLI - Commands - Deploy - Print Links Summary.
 *
 * Displays a formatted overview of all configured shortcodes,
 * their redirect targets, and active trackers.
 *
 * @param {Cli_Commands_Deploy_PrintLinksSummary_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Commands_Deploy_PrintLinksSummary_Returns}
 *
 * @since 2.0.3
 */
function printLinksSummary(configPath: Cli_Commands_Deploy_PrintLinksSummary_ConfigPath): Cli_Commands_Deploy_PrintLinksSummary_Returns {
  const links: Cli_Commands_Deploy_PrintLinksSummary_Links = listLinks(configPath);
  const trackers: Cli_Commands_Deploy_PrintLinksSummary_Trackers = listTrackers(configPath);
  const settings: Cli_Commands_Deploy_PrintLinksSummary_Settings = getSettings(configPath);
  const fallbackUrl: Cli_Commands_Deploy_PrintLinksSummary_FallbackUrl = getFallbackUrl(configPath);

  process.stdout.write('\n');

  process.stdout.write(`${chalk.bold('Links summary:')}\n`);

  process.stdout.write('\n');

  process.stdout.write(`  Fallback URL: ${chalk.green(fallbackUrl ?? 'Not configured')}\n`);

  process.stdout.write('\n');

  if (links['length'] === 0) {
    process.stdout.write(`  ${chalk.gray('No shortcodes configured.')}\n`);
  } else {
    for (const link of links) {
      process.stdout.write(`  ${chalk.cyan(link['shortcode'])}\n`);

      process.stdout.write(`    URL:      ${chalk.green(`https://${settings['base_domain']}${link['shortcode']}`)}\n`);

      process.stdout.write(`    Redirect: ${link['redirect_url']} ${chalk.gray(`(${String(link['http_response'])})`)}\n`);
    }
  }

  process.stdout.write('\n');

  if (trackers['length'] === 0) {
    process.stdout.write(`  ${chalk.gray('No trackers configured.')}\n`);
  } else {
    process.stdout.write(`  ${chalk.bold('Trackers:')}\n`);

    for (const tracker of trackers) {
      process.stdout.write(`    - ${chalk.cyan(tracker['name'])} ${chalk.gray(`(${tracker['type']})`)}\n`);
    }
  }

  process.stdout.write('\n');

  return;
}

/**
 * CLI - Commands - Deploy - Prompt For API Token.
 *
 * Guides the user through creating a Cloudflare API token
 * and validates it before saving to the environment file.
 *
 * @returns {Cli_Commands_Deploy_PromptForApiToken_Returns}
 *
 * @since 2.0.0
 */
async function promptForApiToken(): Cli_Commands_Deploy_PromptForApiToken_Returns {
  Logger.info('');

  Logger.info('You need a Cloudflare API token to deploy.');

  Logger.info('');

  Logger.info('  1. Go to https://dash.cloudflare.com/profile/api-tokens');

  Logger.info('  2. Click "Create Token"');

  Logger.info('  3. Under "Custom token", click "Get started"');

  Logger.info('  4. Name the token (e.g. "Branded Short Links")');

  Logger.info('  5. Under Permissions, add the following (use "+ Add more" for each):');

  Logger.info('     - Account | Workers Scripts | Edit');

  Logger.info('     - Zone | Workers Routes | Edit');

  Logger.info('     - Zone | Email Routing Rules | Edit');

  Logger.info('  6. Under Account Resources, select your account');

  Logger.info('  7. Under Zone Resources, select Specific zone → your base domain');

  Logger.info('  8. Click "Continue to summary" then "Create Token"');

  Logger.info('  9. Copy the generated token');

  Logger.info('');

  const promptResult: Cli_Commands_Deploy_PromptForApiToken_PromptResult = await prompts({
    type: 'password',
    name: 'apiToken',
    message: 'Paste your API token:',
    validate: (value) => {
      return value.trim()['length'] > 0 || 'Token is required';
    },
  });

  const apiToken: Cli_Commands_Deploy_PromptForApiToken_ApiToken = promptResult['apiToken'];

  if (apiToken === undefined) {
    throw new Error('API token is required to deploy.');
  }

  const token: Cli_Commands_Deploy_PromptForApiToken_Token = apiToken.trim();

  const verifyResult: Cli_Commands_Deploy_PromptForApiToken_VerifyResult = await CloudflareClient.verifyToken(token);

  if (verifyResult === false) {
    throw new Error('API token is invalid. Please check the token and try again.');
  }

  saveEnvToken(token);

  Logger.info('API token saved to .env file.');

  return token;
}

/**
 * CLI - Commands - Deploy - Resolve API Token.
 *
 * Checks for an existing token in the environment file and
 * falls back to interactive prompting when necessary.
 *
 * @param {Cli_Commands_Deploy_ResolveApiToken_Interactive} interactive - Interactive.
 *
 * @returns {Cli_Commands_Deploy_ResolveApiToken_Returns}
 *
 * @since 2.0.0
 */
async function resolveApiToken(interactive: Cli_Commands_Deploy_ResolveApiToken_Interactive): Cli_Commands_Deploy_ResolveApiToken_Returns {
  const envToken: Cli_Commands_Deploy_ResolveApiToken_EnvToken = loadEnvToken();

  if (envToken !== undefined) {
    const envTokenValid: Cli_Commands_Deploy_ResolveApiToken_EnvTokenValid = await CloudflareClient.verifyToken(envToken);

    if (envTokenValid === true) {
      return envToken;
    }

    if (interactive === false) {
      throw new Error('API token in .env is invalid or expired. Update the CLOUDFLARE_API_TOKEN value in your .env file.');
    }

    Logger.warn('Saved API token in .env is invalid or expired.');
  } else {
    if (interactive === false) {
      throw new Error('No API token found. Create a .env file with CLOUDFLARE_API_TOKEN=<your-token> or run the CLI without a command for guided setup.');
    }

    Logger.warn('No API token found. Let\'s set one up.');
  }

  return promptForApiToken();
}

/**
 * CLI - Commands - Deploy - Save Env Token.
 *
 * Persists the Cloudflare API token to the local environment
 * file, updating an existing entry or appending a new one.
 *
 * @param {Cli_Commands_Deploy_SaveEnvToken_Token} token - Token.
 *
 * @returns {Cli_Commands_Deploy_SaveEnvToken_Returns}
 *
 * @since 2.0.0
 */
function saveEnvToken(token: Cli_Commands_Deploy_SaveEnvToken_Token): Cli_Commands_Deploy_SaveEnvToken_Returns {
  if (existsSync(envFilePath) === true) {
    const content: Cli_Commands_Deploy_SaveEnvToken_Content = readFileSync(envFilePath, 'utf-8');
    const regex: Cli_Commands_Deploy_SaveEnvToken_Regex = new RegExp(`^${envTokenKey}=.*$`, 'm');

    if (regex.test(content) === true) {
      const replaced: Cli_Commands_Deploy_SaveEnvToken_Replaced = content.replace(regex, () => `${envTokenKey}=${token}`);

      writeFileSync(envFilePath, replaced);
    } else {
      const appendedLines: Cli_Commands_Deploy_SaveEnvToken_AppendedLines = [
        content.trimEnd(),
        `${envTokenKey}=${token}`,
        '',
      ];

      const appended: Cli_Commands_Deploy_SaveEnvToken_Appended = appendedLines.join('\n');

      writeFileSync(envFilePath, appended);
    }
  } else {
    const newContent: Cli_Commands_Deploy_SaveEnvToken_NewContent = `${envTokenKey}=${token}\n`;

    writeFileSync(envFilePath, newContent);
  }

  return;
}

/**
 * CLI - Commands - Deploy - Verify Permissions.
 *
 * Checks that the API token has the required Cloudflare
 * permissions for Workers, Routes, and Email Routing.
 *
 * @param {Cli_Commands_Deploy_VerifyPermissions_Token}       token       - Token.
 * @param {Cli_Commands_Deploy_VerifyPermissions_BaseDomain}  baseDomain  - Base domain.
 * @param {Cli_Commands_Deploy_VerifyPermissions_Interactive} interactive - Interactive.
 *
 * @returns {Cli_Commands_Deploy_VerifyPermissions_Returns}
 *
 * @since 2.0.0
 */
async function verifyPermissions(token: Cli_Commands_Deploy_VerifyPermissions_Token, baseDomain: Cli_Commands_Deploy_VerifyPermissions_BaseDomain, interactive: Cli_Commands_Deploy_VerifyPermissions_Interactive): Cli_Commands_Deploy_VerifyPermissions_Returns {
  const zoneInfo: Cli_Commands_Deploy_VerifyPermissions_ZoneInfo = await getZoneInfo(token, baseDomain);
  const missing: Cli_Commands_Deploy_VerifyPermissions_Missing = await CloudflareClient.findMissingPermissions(token, zoneInfo['zoneId'], zoneInfo['accountId']);

  if (missing['length'] === 0) {
    return zoneInfo;
  }

  if (interactive === false) {
    const missingMessage: Cli_Commands_Deploy_VerifyPermissions_MissingMessage = [
      'API token is missing permissions:',
      ...missing.map((permission) => `  - ${permission}`),
      '',
      'Update your token at https://dash.cloudflare.com/profile/api-tokens',
    ].join('\n');

    const permissionsError: Cli_Commands_Deploy_VerifyPermissions_PermissionsError = new Error(missingMessage);

    throw permissionsError;
  }

  Logger.warn('API token is missing the following permissions:');

  Logger.warn('');

  for (const permission of missing) {
    Logger.warn(`  - ${permission}`);
  }

  Logger.warn('');

  Logger.info('  1. Go to https://dash.cloudflare.com/profile/api-tokens');

  Logger.info('  2. Find your token → ... → Edit');

  Logger.info('  3. Add the missing permissions listed above');

  Logger.info('  4. Click "Continue to summary" then "Update Token"');

  Logger.info('');

  const promptResult: Cli_Commands_Deploy_VerifyPermissions_PromptResult = await prompts({
    type: 'confirm',
    name: 'ready',
    message: 'Done? Press enter to retry.',
    initial: true,
  });

  const ready: Cli_Commands_Deploy_VerifyPermissions_Ready = promptResult['ready'];

  if (ready !== true) {
    throw new Error('Deploy cancelled. Please update your API token permissions and try again.');
  }

  return verifyPermissions(token, baseDomain, interactive);
}

export {
  checkCustomDomains,
  deploy,
  loadEnvToken,
  printAppAccessHint,
  printLinksSummary,
  saveEnvToken,
};
