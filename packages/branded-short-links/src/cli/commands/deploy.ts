import { dirname, resolve } from 'node:path';

import { Logger } from '@cbnventures/nova/toolkit';
import chalk from 'chalk';
import prompts from 'prompts';

import { Runner as CloudflareClient } from '../../lib/cloudflare.js';
import { Runner as PublicDnsUnreachableError } from '../../lib/public-dns-unreachable-error.js';
import { Runner as PublicDnsAdapter } from '../../lib/public-dns.js';
import { getCustomDomain, getWorkersDevHost } from '../../lib/public-host.js';
import { cloudflareAccountIdPattern, controlCharacterPattern, randomAccessKeyPattern } from '../../lib/regex.js';
import { configSchema } from '../../lib/schema.js';
import { Runner as WranglerAdapter } from '../../lib/wrangler.js';
import { buildAddWorkerUrl, generateAccessKey } from './access.js';
import {
  getCommandHint,
  loadConfig,
  loadEnvForConfig,
  restoreConfigBackup,
  saveConfig,
  writeConfigBackup,
} from './config-io.js';
import { sha256Hex } from './database-remote.js';
import { getEnvFilePath, readEnvValue, writeEnvValue } from './env-file.js';
import {
  generateWranglerToml,
  getCustomDomainHostnames,
  getWranglerTomlPath,
  isDatabaseModeConfig,
} from './generate.js';
import { getKeyChangeWarningLines, isInteractiveTerminal, printActionNeeded } from './key-output.js';
import { getFallbackUrl, listLinks } from './links.js';
import { getSettings } from './settings.js';
import { listTrackers } from './trackers.js';
import { getShortKeyWarnings, validateConfig } from './validate.js';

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
  Cli_Commands_Deploy_CheckPublicAddress_PublicHost,
  Cli_Commands_Deploy_CheckPublicAddress_Returns,
  Cli_Commands_Deploy_CheckPublicAddress_Target,
  Cli_Commands_Deploy_CheckPublicAddress_Token,
  Cli_Commands_Deploy_CheckPublicAddress_WorkerName,
  Cli_Commands_Deploy_Deploy_ActiveConfigDir,
  Cli_Commands_Deploy_Deploy_Config,
  Cli_Commands_Deploy_Deploy_ConfigPath,
  Cli_Commands_Deploy_Deploy_DatabaseModule,
  Cli_Commands_Deploy_Deploy_Interactive,
  Cli_Commands_Deploy_Deploy_Outcome,
  Cli_Commands_Deploy_Deploy_PublicHost,
  Cli_Commands_Deploy_Deploy_Replaced,
  Cli_Commands_Deploy_Deploy_Result,
  Cli_Commands_Deploy_Deploy_Returns,
  Cli_Commands_Deploy_Deploy_Settings,
  Cli_Commands_Deploy_Deploy_ShortKeyUsers,
  Cli_Commands_Deploy_Deploy_Target,
  Cli_Commands_Deploy_Deploy_Token,
  Cli_Commands_Deploy_Deploy_Users,
  Cli_Commands_Deploy_Deploy_WranglerTomlPath,
  Cli_Commands_Deploy_DeployWorker_AccountId,
  Cli_Commands_Deploy_DeployWorker_DeployError,
  Cli_Commands_Deploy_DeployWorker_Returns,
  Cli_Commands_Deploy_DeployWorker_Token,
  Cli_Commands_Deploy_DeployWorker_WranglerTomlPath,
  Cli_Commands_Deploy_EnvAccountIdKey,
  Cli_Commands_Deploy_EnvTokenKey,
  Cli_Commands_Deploy_GetOnboardingUrl_AccountId,
  Cli_Commands_Deploy_GetOnboardingUrl_Returns,
  Cli_Commands_Deploy_GetWorkersDevUrl_AccountId,
  Cli_Commands_Deploy_GetWorkersDevUrl_Returns,
  Cli_Commands_Deploy_GetWorkersDevUrl_Subdomain,
  Cli_Commands_Deploy_GetWorkersDevUrl_Token,
  Cli_Commands_Deploy_GetWorkersDevUrl_WorkerName,
  Cli_Commands_Deploy_GetZoneInfo_BaseDomain,
  Cli_Commands_Deploy_GetZoneInfo_Candidate,
  Cli_Commands_Deploy_GetZoneInfo_I,
  Cli_Commands_Deploy_GetZoneInfo_Parts,
  Cli_Commands_Deploy_GetZoneInfo_Returns,
  Cli_Commands_Deploy_GetZoneInfo_Token,
  Cli_Commands_Deploy_GetZoneInfo_Zone,
  Cli_Commands_Deploy_GetZoneInfo_ZoneError,
  Cli_Commands_Deploy_LoadEnvToken_ConfigDir,
  Cli_Commands_Deploy_LoadEnvToken_Returns,
  Cli_Commands_Deploy_PrintAppAccessHint_Config,
  Cli_Commands_Deploy_PrintAppAccessHint_ConfigPath,
  Cli_Commands_Deploy_PrintAppAccessHint_Returns,
  Cli_Commands_Deploy_PrintAppAccessHint_Usernames,
  Cli_Commands_Deploy_PrintLinksSummary_ConfigPath,
  Cli_Commands_Deploy_PrintLinksSummary_FallbackUrl,
  Cli_Commands_Deploy_PrintLinksSummary_Links,
  Cli_Commands_Deploy_PrintLinksSummary_LinkUrl,
  Cli_Commands_Deploy_PrintLinksSummary_PublicHost,
  Cli_Commands_Deploy_PrintLinksSummary_Returns,
  Cli_Commands_Deploy_PrintLinksSummary_Trackers,
  Cli_Commands_Deploy_PromptForApiToken_ApiToken,
  Cli_Commands_Deploy_PromptForApiToken_ConfigDir,
  Cli_Commands_Deploy_PromptForApiToken_PromptResult,
  Cli_Commands_Deploy_PromptForApiToken_Returns,
  Cli_Commands_Deploy_PromptForApiToken_Token,
  Cli_Commands_Deploy_PromptForApiToken_VerifyResult,
  Cli_Commands_Deploy_PublicHostCache,
  Cli_Commands_Deploy_PublishWorker_AccountId,
  Cli_Commands_Deploy_PublishWorker_After,
  Cli_Commands_Deploy_PublishWorker_Before,
  Cli_Commands_Deploy_PublishWorker_ExitedCleanly,
  Cli_Commands_Deploy_PublishWorker_Returns,
  Cli_Commands_Deploy_PublishWorker_Token,
  Cli_Commands_Deploy_PublishWorker_WorkerName,
  Cli_Commands_Deploy_PublishWorker_WranglerTomlPath,
  Cli_Commands_Deploy_RemoveControlCharacters_Returns,
  Cli_Commands_Deploy_RemoveControlCharacters_Text,
  Cli_Commands_Deploy_ReplacedKeyDays,
  Cli_Commands_Deploy_ReplaceShortKeys_BackupPath,
  Cli_Commands_Deploy_ReplaceShortKeys_Changed,
  Cli_Commands_Deploy_ReplaceShortKeys_Config,
  Cli_Commands_Deploy_ReplaceShortKeys_ConfigPath,
  Cli_Commands_Deploy_ReplaceShortKeys_NewKey,
  Cli_Commands_Deploy_ReplaceShortKeys_NewKeys,
  Cli_Commands_Deploy_ReplaceShortKeys_Now,
  Cli_Commands_Deploy_ReplaceShortKeys_OldestKept,
  Cli_Commands_Deploy_ReplaceShortKeys_Returns,
  Cli_Commands_Deploy_ReplaceShortKeys_Today,
  Cli_Commands_Deploy_ReplaceShortKeys_Users,
  Cli_Commands_Deploy_RequirePermissions_AccountId,
  Cli_Commands_Deploy_RequirePermissions_IncludeDatabase,
  Cli_Commands_Deploy_RequirePermissions_Interactive,
  Cli_Commands_Deploy_RequirePermissions_Missing,
  Cli_Commands_Deploy_RequirePermissions_MissingMessage,
  Cli_Commands_Deploy_RequirePermissions_PermissionsError,
  Cli_Commands_Deploy_RequirePermissions_PromptResult,
  Cli_Commands_Deploy_RequirePermissions_Ready,
  Cli_Commands_Deploy_RequirePermissions_Returns,
  Cli_Commands_Deploy_RequirePermissions_Token,
  Cli_Commands_Deploy_RequirePermissions_ZoneId,
  Cli_Commands_Deploy_RequirePublicHost_Returns,
  Cli_Commands_Deploy_RequirePublicHost_Target,
  Cli_Commands_Deploy_RequireWorkersDevHost_AccountId,
  Cli_Commands_Deploy_RequireWorkersDevHost_Returns,
  Cli_Commands_Deploy_RequireWorkersDevHost_Token,
  Cli_Commands_Deploy_RequireWorkersDevHost_WorkerName,
  Cli_Commands_Deploy_RequireWorkersDevHost_WorkersDevUrl,
  Cli_Commands_Deploy_ResolveAccountId_AccountId,
  Cli_Commands_Deploy_ResolveAccountId_Accounts,
  Cli_Commands_Deploy_ResolveAccountId_ConfigDir,
  Cli_Commands_Deploy_ResolveAccountId_ConfiguredAccount,
  Cli_Commands_Deploy_ResolveAccountId_ConfiguredId,
  Cli_Commands_Deploy_ResolveAccountId_EnvFilePath,
  Cli_Commands_Deploy_ResolveAccountId_Interactive,
  Cli_Commands_Deploy_ResolveAccountId_OnlyAccount,
  Cli_Commands_Deploy_ResolveAccountId_PromptResult,
  Cli_Commands_Deploy_ResolveAccountId_Returns,
  Cli_Commands_Deploy_ResolveAccountId_Token,
  Cli_Commands_Deploy_ResolveApiToken_ConfigDir,
  Cli_Commands_Deploy_ResolveApiToken_EnvToken,
  Cli_Commands_Deploy_ResolveApiToken_EnvTokenValid,
  Cli_Commands_Deploy_ResolveApiToken_Interactive,
  Cli_Commands_Deploy_ResolveApiToken_Returns,
  Cli_Commands_Deploy_ResolvePublicHost_AccountId,
  Cli_Commands_Deploy_ResolvePublicHost_Cached,
  Cli_Commands_Deploy_ResolvePublicHost_CacheKey,
  Cli_Commands_Deploy_ResolvePublicHost_ConfigDir,
  Cli_Commands_Deploy_ResolvePublicHost_ConfigPath,
  Cli_Commands_Deploy_ResolvePublicHost_CustomDomain,
  Cli_Commands_Deploy_ResolvePublicHost_Interactive,
  Cli_Commands_Deploy_ResolvePublicHost_Lookup,
  Cli_Commands_Deploy_ResolvePublicHost_Returns,
  Cli_Commands_Deploy_ResolvePublicHost_Settings,
  Cli_Commands_Deploy_ResolvePublicHost_Token,
  Cli_Commands_Deploy_SaveEnvToken_Returns,
  Cli_Commands_Deploy_SaveEnvToken_TargetDir,
  Cli_Commands_Deploy_SaveEnvToken_Token,
  Cli_Commands_Deploy_VerifyPermissions_AccountId,
  Cli_Commands_Deploy_VerifyPermissions_ConfigDir,
  Cli_Commands_Deploy_VerifyPermissions_CustomDomain,
  Cli_Commands_Deploy_VerifyPermissions_IncludeDatabase,
  Cli_Commands_Deploy_VerifyPermissions_Interactive,
  Cli_Commands_Deploy_VerifyPermissions_NeedsHost,
  Cli_Commands_Deploy_VerifyPermissions_Returns,
  Cli_Commands_Deploy_VerifyPermissions_Settings,
  Cli_Commands_Deploy_VerifyPermissions_Token,
  Cli_Commands_Deploy_VerifyPermissions_Zone,
} from '../../types/cli/commands/deploy.d.ts';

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
 * CLI - Commands - Deploy - Env Account ID Key.
 *
 * Environment variable that picks the Cloudflare account for a workers.dev Worker
 * when the API token can reach more than one account.
 *
 * @since UNRELEASED
 */
const envAccountIdKey: Cli_Commands_Deploy_EnvAccountIdKey = 'CLOUDFLARE_ACCOUNT_ID';

/**
 * CLI - Commands - Deploy - Replaced Key Days.
 *
 * How long a replaced key's hash stays in config.json, so a device still using the old
 * key hears that its key changed.
 *
 * @since UNRELEASED
 */
const replacedKeyDays: Cli_Commands_Deploy_ReplacedKeyDays = 90;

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
  const activeConfigDir: Cli_Commands_Deploy_Deploy_ActiveConfigDir = dirname(resolve(configPath));

  loadEnvForConfig(activeConfigDir);

  /* Step 1: Resolve API token. */
  Logger.info('Checking authentication...');

  const token: Cli_Commands_Deploy_Deploy_Token = await resolveApiToken(interactive, activeConfigDir);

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

  const databaseModule: Cli_Commands_Deploy_Deploy_DatabaseModule = await import('./database.js');

  // Database mode keeps its data in D1, so its deploy also checks the databases, the lock, and the pepper.
  if (isDatabaseModeConfig(loadConfig(configPath)) === true) {
    await databaseModule.deployDatabaseMode(configPath, token, interactive);

    return;
  }

  const config: Cli_Commands_Deploy_Deploy_Config = configSchema.parse(loadConfig(configPath));
  const users: Cli_Commands_Deploy_Deploy_Users = (config['app_access'] === undefined) ? [] : config['app_access']['users'];
  const shortKeyUsers: Cli_Commands_Deploy_Deploy_ShortKeyUsers = users.filter((user) => randomAccessKeyPattern.test(user['access_key']) === false);

  // A run without a terminal never replaces keys: CI rebuilds config.json, and the QR codes would land in its log.
  if (shortKeyUsers['length'] > 0 && isInteractiveTerminal() === false) {
    for (const warning of getShortKeyWarnings(configPath)) {
      Logger.warn(warning);
    }

    Logger.error(`Run "${getCommandHint(configPath, 'deploy')}" once on your computer to replace old access keys, then update the config your CI uses.`);

    process.exitCode = 1;

    return;
  }

  if (shortKeyUsers['length'] > 0) {
    process.stdout.write(`${getKeyChangeWarningLines(shortKeyUsers.map((user) => user['username'])).join('\n')}\n`);

    if (await databaseModule.askToContinue() === false) {
      return;
    }
  }

  /* Step 3: Verify permissions. */
  const settings: Cli_Commands_Deploy_Deploy_Settings = getSettings(configPath);

  Logger.info('Verifying API token permissions...');

  const target: Cli_Commands_Deploy_Deploy_Target = await verifyPermissions(token, settings, activeConfigDir, interactive);

  Logger.info('Permissions verified.');

  /* Step 4: Replace short keys (backup first, then the new keys, before anything is uploaded) and drop old replacement records. */
  const replaced: Cli_Commands_Deploy_Deploy_Replaced = replaceShortKeys(configPath, config, Date.now());

  /* Step 5: Generate wrangler.toml. */
  Logger.info('Generating wrangler.toml...');

  const wranglerTomlPath: Cli_Commands_Deploy_Deploy_WranglerTomlPath = getWranglerTomlPath(configPath);

  generateWranglerToml(configPath, wranglerTomlPath, target['accountId']);

  Logger.info(`Generated "wrangler.toml" at "${wranglerTomlPath}".`);

  /* Step 6: Deploy worker. */
  Logger.info('Deploying worker...');

  const publicHost: Cli_Commands_Deploy_Deploy_PublicHost = requirePublicHost(target);

  if (replaced['backupPath'] === undefined) {
    deployWorker(wranglerTomlPath, token, target['accountId']);

    Logger.info('Worker deployed.');

    await checkPublicAddress(token, target, settings['worker_name'], publicHost);
  } else {
    const outcome: Cli_Commands_Deploy_Deploy_Outcome = await publishWorker(token, target['accountId'], settings['worker_name'], wranglerTomlPath);

    // Only a deploy that failed for certain puts the old keys back; an unknown result keeps the new ones.
    if (outcome === 'failed') {
      restoreConfigBackup(configPath, replaced['backupPath']);

      Logger.error(databaseModule['deployFailedMessage']);

      process.exitCode = 1;

      return;
    }

    if (outcome === 'published') {
      Logger.info('Worker deployed.');

      await checkPublicAddress(token, target, settings['worker_name'], publicHost);
    } else {
      Logger.warn(databaseModule.getDeployUnknownMessage(configPath));
    }
  }

  /* Step 7: Print links summary. */
  printLinksSummary(configPath, publicHost);

  /* Step 8: Done. */
  Logger.info('Deploy complete.');

  /* Step 9: Point app access users to their Add Worker QR codes. */
  printAppAccessHint(configPath);

  // The warning block comes last, so it can't scroll away.
  if (replaced['newKeys']['size'] > 0) {
    printActionNeeded([...replaced['newKeys'].entries()].map((entry) => ({
      name: entry[0],
      addWorkerUrl: buildAddWorkerUrl(publicHost, entry[0], entry[1]),
    })), configPath);
  }

  return;
}

/**
 * CLI - Commands - Deploy - Check Public Address.
 *
 * After a deploy, checks the custom domains, or names the workers.dev address when
 * the Worker has no custom domain and notes the checks that only apply to one.
 *
 * @param {Cli_Commands_Deploy_CheckPublicAddress_Token}      token      - Token.
 * @param {Cli_Commands_Deploy_CheckPublicAddress_Target}     target     - Target.
 * @param {Cli_Commands_Deploy_CheckPublicAddress_WorkerName} workerName - Worker name.
 * @param {Cli_Commands_Deploy_CheckPublicAddress_PublicHost} publicHost - Public host.
 *
 * @returns {Cli_Commands_Deploy_CheckPublicAddress_Returns}
 *
 * @since UNRELEASED
 */
async function checkPublicAddress(token: Cli_Commands_Deploy_CheckPublicAddress_Token, target: Cli_Commands_Deploy_CheckPublicAddress_Target, workerName: Cli_Commands_Deploy_CheckPublicAddress_WorkerName, publicHost: Cli_Commands_Deploy_CheckPublicAddress_PublicHost): Cli_Commands_Deploy_CheckPublicAddress_Returns {
  if (target['zone'] === undefined) {
    Logger.info(`Worker URL: https://${publicHost}`);

    Logger.info('No base domain is set, so the custom domain checks were skipped.');

    return;
  }

  await checkCustomDomains(token, target['zone'], workerName, publicHost);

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
 * @param {Cli_Commands_Deploy_DeployWorker_Token}            [token]          - Token.
 * @param {Cli_Commands_Deploy_DeployWorker_AccountId}        [accountId]      - Account id.
 *
 * @returns {Cli_Commands_Deploy_DeployWorker_Returns}
 *
 * @since 2.0.0
 */
function deployWorker(
  wranglerTomlPath: Cli_Commands_Deploy_DeployWorker_WranglerTomlPath,
  token?: Cli_Commands_Deploy_DeployWorker_Token,
  accountId?: Cli_Commands_Deploy_DeployWorker_AccountId,
): Cli_Commands_Deploy_DeployWorker_Returns {
  if (WranglerAdapter.deploy(wranglerTomlPath, token, accountId) === false) {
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
 * Reads the stored Cloudflare API token from the .env beside the active
 * config.json, and only then from the shell environment.
 *
 * @param {Cli_Commands_Deploy_LoadEnvToken_ConfigDir} configDir - Config dir.
 *
 * @returns {Cli_Commands_Deploy_LoadEnvToken_Returns}
 *
 * @since 2.0.0
 */
function loadEnvToken(configDir: Cli_Commands_Deploy_LoadEnvToken_ConfigDir): Cli_Commands_Deploy_LoadEnvToken_Returns {
  return readEnvValue(envTokenKey, configDir);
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

  process.stdout.write(`To set up the BSL app, run "${getCommandHint(configPath, 'access qr <username>')}" for: ${usernames.join(', ')}\n`);

  return;
}

/**
 * CLI - Commands - Deploy - Print Links Summary.
 *
 * Displays a formatted overview of all configured shortcodes,
 * their redirect targets, and active trackers.
 *
 * @param {Cli_Commands_Deploy_PrintLinksSummary_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_Deploy_PrintLinksSummary_PublicHost} publicHost - Public host.
 *
 * @returns {Cli_Commands_Deploy_PrintLinksSummary_Returns}
 *
 * @since 2.0.3
 */
function printLinksSummary(configPath: Cli_Commands_Deploy_PrintLinksSummary_ConfigPath, publicHost: Cli_Commands_Deploy_PrintLinksSummary_PublicHost): Cli_Commands_Deploy_PrintLinksSummary_Returns {
  const links: Cli_Commands_Deploy_PrintLinksSummary_Links = listLinks(configPath);
  const trackers: Cli_Commands_Deploy_PrintLinksSummary_Trackers = listTrackers(configPath);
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

      const linkUrl: Cli_Commands_Deploy_PrintLinksSummary_LinkUrl = chalk.green(`https://${publicHost}${link['shortcode']}`);

      process.stdout.write(`    URL:      ${linkUrl}\n`);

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
 * and validates it before saving to the active worker's .env file.
 *
 * @param {Cli_Commands_Deploy_PromptForApiToken_ConfigDir} configDir - Config dir.
 *
 * @returns {Cli_Commands_Deploy_PromptForApiToken_Returns}
 *
 * @since 2.0.0
 */
async function promptForApiToken(configDir: Cli_Commands_Deploy_PromptForApiToken_ConfigDir): Cli_Commands_Deploy_PromptForApiToken_Returns {
  Logger.info('');

  Logger.info('You need a Cloudflare API token to deploy.');

  Logger.info('');

  Logger.info('  1. Go to https://dash.cloudflare.com/profile/api-tokens');

  Logger.info('     (An account API token also works: create it under Manage account > Account API tokens.)');

  Logger.info('  2. Click "Create Token"');

  Logger.info('  3. Under "Custom token", click "Get started"');

  Logger.info('  4. Name the token (e.g. "Branded Short Links")');

  Logger.info('  5. Under Permissions, add the following (use "+ Add more" for each):');

  Logger.info('     - Account | Workers Scripts | Edit');

  Logger.info('     - Account | D1 | Edit');

  Logger.info('     - Zone | Workers Routes | Edit (only if you use a base domain)');

  Logger.info('     - Zone | Email Routing Rules | Edit (only if you use a base domain)');

  Logger.info('  6. Under Account Resources, select your account (user tokens only)');

  Logger.info('  7. Under Zone Resources, select Specific zone → your base domain (skip this if you don\'t use a base domain)');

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

  saveEnvToken(token, configDir);

  Logger.info(`API token saved to "${getEnvFilePath(configDir)}".`);

  return token;
}

/**
 * CLI - Commands - Deploy - Publish Worker.
 *
 * Deploys the generated Worker and decides from Cloudflare's latest deployment, read
 * before and after, whether it was published, failed for certain, or is unknown.
 * Only a deploy that left the latest deployment unchanged counts as failed.
 *
 * @param {Cli_Commands_Deploy_PublishWorker_Token}            token            - Token.
 * @param {Cli_Commands_Deploy_PublishWorker_AccountId}        accountId        - Account id.
 * @param {Cli_Commands_Deploy_PublishWorker_WorkerName}       workerName       - Worker name.
 * @param {Cli_Commands_Deploy_PublishWorker_WranglerTomlPath} wranglerTomlPath - Wrangler toml path.
 *
 * @returns {Cli_Commands_Deploy_PublishWorker_Returns}
 *
 * @since UNRELEASED
 */
async function publishWorker(token: Cli_Commands_Deploy_PublishWorker_Token, accountId: Cli_Commands_Deploy_PublishWorker_AccountId, workerName: Cli_Commands_Deploy_PublishWorker_WorkerName, wranglerTomlPath: Cli_Commands_Deploy_PublishWorker_WranglerTomlPath): Cli_Commands_Deploy_PublishWorker_Returns {
  let before: Cli_Commands_Deploy_PublishWorker_Before = undefined;
  let after: Cli_Commands_Deploy_PublishWorker_After = undefined;

  try {
    before = {
      id: await CloudflareClient.getLatestDeploymentId(token, accountId, workerName),
    };
  } catch {
    before = undefined;
  }

  const exitedCleanly: Cli_Commands_Deploy_PublishWorker_ExitedCleanly = WranglerAdapter.deploy(wranglerTomlPath, token, accountId);

  try {
    after = {
      id: await CloudflareClient.getLatestDeploymentId(token, accountId, workerName),
    };
  } catch {
    after = undefined;
  }

  if (before === undefined || after === undefined) {
    return 'unknown';
  }

  if (after['id'] !== undefined && after['id'] !== before['id']) {
    return 'published';
  }

  return (exitedCleanly === true) ? 'unknown' : 'failed';
}

/**
 * CLI - Commands - Deploy - Replace Short Keys.
 *
 * Gives every memorable or compact key a new bsl_ key, remembering the old one's hash for
 * 90 days, after a backup of config.json. Replacement records older than 90 days go.
 *
 * @param {Cli_Commands_Deploy_ReplaceShortKeys_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_Deploy_ReplaceShortKeys_Config}     config     - Config.
 * @param {Cli_Commands_Deploy_ReplaceShortKeys_Now}        now        - Now.
 *
 * @returns {Cli_Commands_Deploy_ReplaceShortKeys_Returns}
 *
 * @since UNRELEASED
 */
function replaceShortKeys(configPath: Cli_Commands_Deploy_ReplaceShortKeys_ConfigPath, config: Cli_Commands_Deploy_ReplaceShortKeys_Config, now: Cli_Commands_Deploy_ReplaceShortKeys_Now): Cli_Commands_Deploy_ReplaceShortKeys_Returns {
  const newKeys: Cli_Commands_Deploy_ReplaceShortKeys_NewKeys = new Map();

  if (config['app_access'] === undefined) {
    return {
      backupPath: undefined,
      newKeys,
    };
  }

  const today: Cli_Commands_Deploy_ReplaceShortKeys_Today = new Date(now).toISOString().slice(0, 10);
  const oldestKept: Cli_Commands_Deploy_ReplaceShortKeys_OldestKept = now - (replacedKeyDays * 86400000);
  let changed: Cli_Commands_Deploy_ReplaceShortKeys_Changed = false;
  const users: Cli_Commands_Deploy_ReplaceShortKeys_Users = config['app_access']['users'].map((user) => {
    if (randomAccessKeyPattern.test(user['access_key']) === false) {
      const newKey: Cli_Commands_Deploy_ReplaceShortKeys_NewKey = generateAccessKey();

      newKeys.set(user['username'], newKey);

      changed = true;

      return {
        username: user['username'],
        access_key: newKey,
        replaced_key_hash: `sha256:${sha256Hex(user['access_key'])}`,
        replaced_at: today,
      };
    }

    if (user['replaced_at'] !== undefined && Date.parse(user['replaced_at']) < oldestKept) {
      changed = true;

      return {
        username: user['username'],
        access_key: user['access_key'],
      };
    }

    return user;
  });

  if (changed === false) {
    return {
      backupPath: undefined,
      newKeys,
    };
  }

  const backupPath: Cli_Commands_Deploy_ReplaceShortKeys_BackupPath = (newKeys['size'] > 0) ? writeConfigBackup(configPath) : undefined;

  saveConfig(configPath, {
    ...config,
    app_access: { users },
  });

  return {
    backupPath,
    newKeys,
  };
}

/**
 * CLI - Commands - Deploy - Remove Control Characters.
 *
 * Drops control characters from text Cloudflare returns, such as account names, before
 * the terminal shows it.
 *
 * @param {Cli_Commands_Deploy_RemoveControlCharacters_Text} text - Text.
 *
 * @returns {Cli_Commands_Deploy_RemoveControlCharacters_Returns}
 *
 * @since UNRELEASED
 */
function removeControlCharacters(text: Cli_Commands_Deploy_RemoveControlCharacters_Text): Cli_Commands_Deploy_RemoveControlCharacters_Returns {
  return Array.from(text).filter((character) => controlCharacterPattern.test(character) === false).join('');
}

/**
 * CLI - Commands - Deploy - Resolve Account ID.
 *
 * Picks the account for a Worker without a custom domain: CLOUDFLARE_ACCOUNT_ID (.env
 * beside config.json, then shell) wins, else the only account the token reaches, else
 * a choice in a terminal. Returns undefined when the person cancels that choice.
 *
 * @param {Cli_Commands_Deploy_ResolveAccountId_Token}       token       - Token.
 * @param {Cli_Commands_Deploy_ResolveAccountId_ConfigDir}   configDir   - Config dir.
 * @param {Cli_Commands_Deploy_ResolveAccountId_Interactive} interactive - Interactive.
 *
 * @returns {Cli_Commands_Deploy_ResolveAccountId_Returns}
 *
 * @since UNRELEASED
 */
async function resolveAccountId(token: Cli_Commands_Deploy_ResolveAccountId_Token, configDir: Cli_Commands_Deploy_ResolveAccountId_ConfigDir, interactive: Cli_Commands_Deploy_ResolveAccountId_Interactive): Cli_Commands_Deploy_ResolveAccountId_Returns {
  const accounts: Cli_Commands_Deploy_ResolveAccountId_Accounts = await CloudflareClient.listAccounts(token);
  const envFilePath: Cli_Commands_Deploy_ResolveAccountId_EnvFilePath = getEnvFilePath(configDir);

  if (accounts['length'] === 0) {
    throw new Error('This API token can\'t reach any Cloudflare account. Give it access to the account that should run the Worker at https://dash.cloudflare.com/profile/api-tokens, or create an account API token under Manage account > Account API tokens.');
  }

  const configuredId: Cli_Commands_Deploy_ResolveAccountId_ConfiguredId = readEnvValue(envAccountIdKey, configDir);

  // A configured account wins even when the token reaches only one; its value is never echoed whole.
  if (configuredId !== undefined) {
    if (cloudflareAccountIdPattern.test(configuredId) === false) {
      throw new Error(`CLOUDFLARE_ACCOUNT_ID in "${envFilePath}" or the environment is not a valid account ID. An account ID is 32 characters long and uses only 0-9 and a-f.`);
    }

    const configuredAccount: Cli_Commands_Deploy_ResolveAccountId_ConfiguredAccount = accounts.find((account) => account['id'].toLowerCase() === configuredId.toLowerCase());

    if (configuredAccount === undefined) {
      throw new Error(`CLOUDFLARE_ACCOUNT_ID ending in "${configuredId.slice(-4)}" is not an account this API token can reach. Check the account ID in "${envFilePath}" or the environment.`);
    }

    return configuredAccount['id'];
  }

  const onlyAccount: Cli_Commands_Deploy_ResolveAccountId_OnlyAccount = (accounts['length'] === 1) ? accounts[0] : undefined;

  if (onlyAccount !== undefined) {
    return onlyAccount['id'];
  }

  if (interactive === false) {
    throw new Error(`This API token can reach more than one Cloudflare account. Set CLOUDFLARE_ACCOUNT_ID in "${envFilePath}" or the environment, or run interactive mode.`);
  }

  const promptResult: Cli_Commands_Deploy_ResolveAccountId_PromptResult = await prompts({
    type: 'select',
    name: 'accountId',
    message: 'Which Cloudflare account should run this Worker?',
    choices: accounts.map((account) => ({
      title: `${removeControlCharacters(account['name'])} (${account['id']})`,
      value: account['id'],
    })),
  });
  const accountId: Cli_Commands_Deploy_ResolveAccountId_AccountId = promptResult['accountId'];

  if (accountId === undefined) {
    return undefined;
  }

  Logger.info(`Set CLOUDFLARE_ACCOUNT_ID=${accountId} in "${envFilePath}" to skip this question next time.`);

  return accountId;
}

/**
 * CLI - Commands - Deploy - Get Onboarding URL.
 *
 * The dashboard page where an account sets up its workers.dev subdomain, linked
 * whenever the CLI finds none.
 *
 * @param {Cli_Commands_Deploy_GetOnboardingUrl_AccountId} accountId - Account id.
 *
 * @returns {Cli_Commands_Deploy_GetOnboardingUrl_Returns}
 *
 * @since UNRELEASED
 */
function getOnboardingUrl(accountId: Cli_Commands_Deploy_GetOnboardingUrl_AccountId): Cli_Commands_Deploy_GetOnboardingUrl_Returns {
  return `https://dash.cloudflare.com/${encodeURIComponent(accountId)}/workers/onboarding`;
}

/**
 * CLI - Commands - Deploy - Get Workers Dev URL.
 *
 * The Worker's https address on workers.dev, or undefined when the account has no
 * workers.dev subdomain yet. A failed lookup throws.
 *
 * @param {Cli_Commands_Deploy_GetWorkersDevUrl_Token}      token      - Token.
 * @param {Cli_Commands_Deploy_GetWorkersDevUrl_AccountId}  accountId  - Account id.
 * @param {Cli_Commands_Deploy_GetWorkersDevUrl_WorkerName} workerName - Worker name.
 *
 * @returns {Cli_Commands_Deploy_GetWorkersDevUrl_Returns}
 *
 * @since UNRELEASED
 */
async function getWorkersDevUrl(token: Cli_Commands_Deploy_GetWorkersDevUrl_Token, accountId: Cli_Commands_Deploy_GetWorkersDevUrl_AccountId, workerName: Cli_Commands_Deploy_GetWorkersDevUrl_WorkerName): Cli_Commands_Deploy_GetWorkersDevUrl_Returns {
  const subdomain: Cli_Commands_Deploy_GetWorkersDevUrl_Subdomain = await CloudflareClient.getWorkersSubdomain(token, accountId);

  return (subdomain === undefined) ? undefined : `https://${getWorkersDevHost(workerName, subdomain)}`;
}

/**
 * CLI - Commands - Deploy - Public Host Cache.
 *
 * Remembers each Worker's resolved host for this run, so commands that call the
 * Worker repeatedly look up the account and subdomain (and ask for an account) once.
 *
 * @since UNRELEASED
 */
const publicHostCache: Cli_Commands_Deploy_PublicHostCache = new Map();

/**
 * CLI - Commands - Deploy - Resolve Public Host.
 *
 * The host short links and Add Worker links use: the base domain, or without one
 * the Worker's workers.dev host, read with the API token from the .env beside the
 * active config.json. Stops with what to do when there is no workers.dev address.
 *
 * @param {Cli_Commands_Deploy_ResolvePublicHost_ConfigPath}  configPath  - Config path.
 * @param {Cli_Commands_Deploy_ResolvePublicHost_Settings}    settings    - Settings.
 * @param {Cli_Commands_Deploy_ResolvePublicHost_Interactive} interactive - Interactive.
 *
 * @returns {Cli_Commands_Deploy_ResolvePublicHost_Returns}
 *
 * @since UNRELEASED
 */
async function resolvePublicHost(configPath: Cli_Commands_Deploy_ResolvePublicHost_ConfigPath, settings: Cli_Commands_Deploy_ResolvePublicHost_Settings, interactive: Cli_Commands_Deploy_ResolvePublicHost_Interactive): Cli_Commands_Deploy_ResolvePublicHost_Returns {
  const customDomain: Cli_Commands_Deploy_ResolvePublicHost_CustomDomain = getCustomDomain(settings);

  if (customDomain !== undefined) {
    return customDomain;
  }

  const configDir: Cli_Commands_Deploy_ResolvePublicHost_ConfigDir = dirname(resolve(configPath));
  const cacheKey: Cli_Commands_Deploy_ResolvePublicHost_CacheKey = JSON.stringify([
    configDir,
    settings['worker_name'],
  ]);
  const cached: Cli_Commands_Deploy_ResolvePublicHost_Cached = publicHostCache.get(cacheKey);

  if (cached !== undefined) {
    return cached;
  }

  const lookup: Cli_Commands_Deploy_ResolvePublicHost_Lookup = (async () => {
    const token: Cli_Commands_Deploy_ResolvePublicHost_Token = await resolveApiToken(interactive, configDir);
    const accountId: Cli_Commands_Deploy_ResolvePublicHost_AccountId = await resolveAccountId(token, configDir, interactive);

    if (accountId === undefined) {
      throw new Error('Cancelled: no Cloudflare account was chosen.');
    }

    return requireWorkersDevHost(token, accountId, settings['worker_name']);
  })();

  publicHostCache.set(cacheKey, lookup);

  // A failed lookup isn't kept, so the next try asks Cloudflare again.
  lookup.catch(() => {
    publicHostCache.delete(cacheKey);

    return;
  });

  return lookup;
}

/**
 * CLI - Commands - Deploy - Require Public Host.
 *
 * The host from a target verified for a command that needs one. verifyPermissions fills
 * it in for those commands, so a missing host means the caller asked for none.
 *
 * @param {Cli_Commands_Deploy_RequirePublicHost_Target} target - Target.
 *
 * @returns {Cli_Commands_Deploy_RequirePublicHost_Returns}
 *
 * @since UNRELEASED
 */
function requirePublicHost(target: Cli_Commands_Deploy_RequirePublicHost_Target): Cli_Commands_Deploy_RequirePublicHost_Returns {
  if (target['publicHost'] === undefined) {
    throw new Error('This command opened the Worker without its address.');
  }

  return target['publicHost'];
}

/**
 * CLI - Commands - Deploy - Require Workers Dev Host.
 *
 * The Worker's workers.dev host, read before anything is uploaded. An account without a
 * workers.dev subdomain stops with a link to register one; a failed lookup also stops.
 *
 * @param {Cli_Commands_Deploy_RequireWorkersDevHost_Token}      token      - Token.
 * @param {Cli_Commands_Deploy_RequireWorkersDevHost_AccountId}  accountId  - Account id.
 * @param {Cli_Commands_Deploy_RequireWorkersDevHost_WorkerName} workerName - Worker name.
 *
 * @returns {Cli_Commands_Deploy_RequireWorkersDevHost_Returns}
 *
 * @since UNRELEASED
 */
async function requireWorkersDevHost(token: Cli_Commands_Deploy_RequireWorkersDevHost_Token, accountId: Cli_Commands_Deploy_RequireWorkersDevHost_AccountId, workerName: Cli_Commands_Deploy_RequireWorkersDevHost_WorkerName): Cli_Commands_Deploy_RequireWorkersDevHost_Returns {
  const workersDevUrl: Cli_Commands_Deploy_RequireWorkersDevHost_WorkersDevUrl = await getWorkersDevUrl(token, accountId, workerName);

  if (workersDevUrl === undefined) {
    throw new Error(`This Cloudflare account has no workers.dev subdomain yet, so the Worker would have no public address. Register one at ${getOnboardingUrl(accountId)}, then run deploy again.`);
  }

  return new URL(workersDevUrl)['host'];
}

/**
 * CLI - Commands - Deploy - Resolve API Token.
 *
 * Checks for an existing token in the active worker's environment file and
 * falls back to interactive prompting when necessary.
 *
 * @param {Cli_Commands_Deploy_ResolveApiToken_Interactive} interactive - Interactive.
 * @param {Cli_Commands_Deploy_ResolveApiToken_ConfigDir}   configDir   - Config dir.
 *
 * @returns {Cli_Commands_Deploy_ResolveApiToken_Returns}
 *
 * @since 2.0.0
 */
async function resolveApiToken(
  interactive: Cli_Commands_Deploy_ResolveApiToken_Interactive,
  configDir: Cli_Commands_Deploy_ResolveApiToken_ConfigDir,
): Cli_Commands_Deploy_ResolveApiToken_Returns {
  const envToken: Cli_Commands_Deploy_ResolveApiToken_EnvToken = loadEnvToken(configDir);

  if (envToken !== undefined) {
    const envTokenValid: Cli_Commands_Deploy_ResolveApiToken_EnvTokenValid = await CloudflareClient.verifyToken(envToken);

    if (envTokenValid === true) {
      return envToken;
    }

    if (interactive === false) {
      throw new Error(`API token is invalid or expired. Update CLOUDFLARE_API_TOKEN in "${getEnvFilePath(configDir)}".`);
    }

    Logger.warn(`Saved API token in "${getEnvFilePath(configDir)}" is invalid or expired.`);
  } else {
    if (interactive === false) {
      throw new Error(`No API token found. Add CLOUDFLARE_API_TOKEN=<your-token> to "${getEnvFilePath(configDir)}" or run the CLI without a command for guided setup.`);
    }

    Logger.warn('No API token found. Let\'s set one up.');
  }

  return promptForApiToken(configDir);
}

/**
 * CLI - Commands - Deploy - Save Env Token.
 *
 * Persists the Cloudflare API token to the active worker's .env file through a
 * 0600 temporary file renamed into place, updating or adding the entry.
 *
 * @param {Cli_Commands_Deploy_SaveEnvToken_Token}     token     - Token.
 * @param {Cli_Commands_Deploy_SaveEnvToken_TargetDir} targetDir - Target dir.
 *
 * @returns {Cli_Commands_Deploy_SaveEnvToken_Returns}
 *
 * @since 2.0.0
 */
function saveEnvToken(
  token: Cli_Commands_Deploy_SaveEnvToken_Token,
  targetDir: Cli_Commands_Deploy_SaveEnvToken_TargetDir,
): Cli_Commands_Deploy_SaveEnvToken_Returns {
  writeEnvValue(envTokenKey, token, targetDir);

  return;
}

/**
 * CLI - Commands - Deploy - Require Permissions.
 *
 * Checks that the API token has every permission group the deploy needs, and in
 * a terminal waits while the person adds the missing ones.
 *
 * @param {Cli_Commands_Deploy_RequirePermissions_Token}           token           - Token.
 * @param {Cli_Commands_Deploy_RequirePermissions_ZoneId}          zoneId          - Zone id.
 * @param {Cli_Commands_Deploy_RequirePermissions_AccountId}       accountId       - Account id.
 * @param {Cli_Commands_Deploy_RequirePermissions_Interactive}     interactive     - Interactive.
 * @param {Cli_Commands_Deploy_RequirePermissions_IncludeDatabase} includeDatabase - Include database.
 *
 * @returns {Cli_Commands_Deploy_RequirePermissions_Returns}
 *
 * @since UNRELEASED
 */
async function requirePermissions(token: Cli_Commands_Deploy_RequirePermissions_Token, zoneId: Cli_Commands_Deploy_RequirePermissions_ZoneId, accountId: Cli_Commands_Deploy_RequirePermissions_AccountId, interactive: Cli_Commands_Deploy_RequirePermissions_Interactive, includeDatabase: Cli_Commands_Deploy_RequirePermissions_IncludeDatabase): Cli_Commands_Deploy_RequirePermissions_Returns {
  const missing: Cli_Commands_Deploy_RequirePermissions_Missing = await CloudflareClient.findMissingPermissions(token, zoneId, accountId, includeDatabase);

  if (missing['length'] === 0) {
    return;
  }

  if (interactive === false) {
    const missingMessage: Cli_Commands_Deploy_RequirePermissions_MissingMessage = [
      'Cloudflare API token needs these permissions:',
      ...missing.map((permission) => `  - ${permission}`),
      '',
      'Update your token at https://dash.cloudflare.com/profile/api-tokens, or under Manage account > Account API tokens for an account API token.',
    ].join('\n');

    const permissionsError: Cli_Commands_Deploy_RequirePermissions_PermissionsError = new Error(missingMessage);

    throw permissionsError;
  }

  Logger.warn('Cloudflare API token needs these permissions:');

  Logger.warn('');

  for (const permission of missing) {
    Logger.warn(`  - ${permission}`);
  }

  Logger.warn('');

  Logger.info('  1. Go to https://dash.cloudflare.com/profile/api-tokens');

  Logger.info('     (For an account API token, go to Manage account > Account API tokens.)');

  Logger.info('  2. Find your token → ... → Edit');

  Logger.info('  3. Add the missing permissions listed above');

  Logger.info('  4. Click "Continue to summary" then "Update Token"');

  Logger.info('');

  const promptResult: Cli_Commands_Deploy_RequirePermissions_PromptResult = await prompts({
    type: 'confirm',
    name: 'ready',
    message: 'Done? Press enter to retry.',
    initial: true,
  });

  const ready: Cli_Commands_Deploy_RequirePermissions_Ready = promptResult['ready'];

  if (ready !== true) {
    throw new Error('Deploy cancelled. Please update your API token permissions and try again.');
  }

  return requirePermissions(token, zoneId, accountId, interactive, includeDatabase);
}

/**
 * CLI - Commands - Deploy - Verify Permissions.
 *
 * Finds where the Worker deploys and checks the API token can deploy there: the base
 * domain's zone names the account, or without one the account is picked, only its
 * permissions are checked, and the workers.dev host is read before any upload.
 *
 * @param {Cli_Commands_Deploy_VerifyPermissions_Token}           token             - Token.
 * @param {Cli_Commands_Deploy_VerifyPermissions_Settings}        settings          - Settings.
 * @param {Cli_Commands_Deploy_VerifyPermissions_ConfigDir}       configDir         - Config dir.
 * @param {Cli_Commands_Deploy_VerifyPermissions_Interactive}     interactive       - Interactive.
 * @param {Cli_Commands_Deploy_VerifyPermissions_IncludeDatabase} [includeDatabase] - Include database.
 * @param {Cli_Commands_Deploy_VerifyPermissions_NeedsHost}       [needsHost]       - Needs host.
 *
 * @returns {Cli_Commands_Deploy_VerifyPermissions_Returns}
 *
 * @since 2.0.0
 */
async function verifyPermissions(token: Cli_Commands_Deploy_VerifyPermissions_Token, settings: Cli_Commands_Deploy_VerifyPermissions_Settings, configDir: Cli_Commands_Deploy_VerifyPermissions_ConfigDir, interactive: Cli_Commands_Deploy_VerifyPermissions_Interactive, includeDatabase: Cli_Commands_Deploy_VerifyPermissions_IncludeDatabase = false, needsHost: Cli_Commands_Deploy_VerifyPermissions_NeedsHost = true): Cli_Commands_Deploy_VerifyPermissions_Returns {
  const customDomain: Cli_Commands_Deploy_VerifyPermissions_CustomDomain = getCustomDomain(settings);

  if (customDomain !== undefined) {
    const zone: Cli_Commands_Deploy_VerifyPermissions_Zone = await getZoneInfo(token, customDomain);

    await requirePermissions(token, zone['zoneId'], zone['accountId'], interactive, includeDatabase);

    return {
      accountId: zone['accountId'],
      zone,
      publicHost: customDomain,
    };
  }

  const accountId: Cli_Commands_Deploy_VerifyPermissions_AccountId = await resolveAccountId(token, configDir, interactive);

  if (accountId === undefined) {
    throw new Error('Cancelled: no Cloudflare account was chosen.');
  }

  await requirePermissions(token, undefined, accountId, interactive, includeDatabase);

  // Wrangler only checks the subdomain after uploading, so a deploy stops here first when there is none.
  return {
    accountId,
    zone: undefined,
    publicHost: (needsHost === true) ? await requireWorkersDevHost(token, accountId, settings['worker_name']) : undefined,
  };
}

export {
  checkCustomDomains,
  checkPublicAddress,
  deploy,
  getOnboardingUrl,
  getWorkersDevUrl,
  loadEnvToken,
  printAppAccessHint,
  printLinksSummary,
  publishWorker,
  resolveAccountId,
  resolveApiToken,
  requirePublicHost,
  requireWorkersDevHost,
  resolvePublicHost,
  saveEnvToken,
  verifyPermissions,
};
