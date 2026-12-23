import { createHash } from 'node:crypto';
import { mkdirSync, realpathSync, writeFileSync } from 'node:fs';
import {
  dirname, relative, resolve, sep,
} from 'node:path';

import { getMigrationsDir, getWorkerEntryPath } from '../../lib/package-runtime.js';
import { getCustomDomain } from '../../lib/public-host.js';
import { configSchema, databaseConfigSchema } from '../../lib/schema.js';
import { getCommandHint, loadConfig } from './config-io.js';

import type {
  Cli_Commands_Generate_GenerateWranglerToml_AccountId,
  Cli_Commands_Generate_GenerateWranglerToml_BundleConfig,
  Cli_Commands_Generate_GenerateWranglerToml_BundleConfigPath,
  Cli_Commands_Generate_GenerateWranglerToml_BundleDir,
  Cli_Commands_Generate_GenerateWranglerToml_BundleEntryPath,
  Cli_Commands_Generate_GenerateWranglerToml_CompatibilityDate,
  Cli_Commands_Generate_GenerateWranglerToml_Config,
  Cli_Commands_Generate_GenerateWranglerToml_ConfigPath,
  Cli_Commands_Generate_GenerateWranglerToml_CustomDomain,
  Cli_Commands_Generate_GenerateWranglerToml_DatabaseIds,
  Cli_Commands_Generate_GenerateWranglerToml_DatabaseMode,
  Cli_Commands_Generate_GenerateWranglerToml_DatabaseNames,
  Cli_Commands_Generate_GenerateWranglerToml_EmailDestinations,
  Cli_Commands_Generate_GenerateWranglerToml_EntryLines,
  Cli_Commands_Generate_GenerateWranglerToml_Lines,
  Cli_Commands_Generate_GenerateWranglerToml_OutputDir,
  Cli_Commands_Generate_GenerateWranglerToml_OutputPath,
  Cli_Commands_Generate_GenerateWranglerToml_Raw,
  Cli_Commands_Generate_GenerateWranglerToml_RealBundleDir,
  Cli_Commands_Generate_GenerateWranglerToml_Returns,
  Cli_Commands_Generate_GenerateWranglerToml_Settings,
  Cli_Commands_Generate_GenerateWranglerToml_WorkerEntryImport,
  Cli_Commands_Generate_GenerateWranglerToml_WorkerEntryImportPath,
  Cli_Commands_Generate_GenerateWranglerToml_WorkerEntryPath,
  Cli_Commands_Generate_GenerateWranglerToml_WorkerEntryRelativePath,
  Cli_Commands_Generate_GetCustomDomainHostnames_BaseDomain,
  Cli_Commands_Generate_GetCustomDomainHostnames_Returns,
  Cli_Commands_Generate_GetDatabaseNames_Returns,
  Cli_Commands_Generate_GetDatabaseNames_WorkerName,
  Cli_Commands_Generate_GetRateLimitNamespaceId_Hash,
  Cli_Commands_Generate_GetRateLimitNamespaceId_Returns,
  Cli_Commands_Generate_GetRateLimitNamespaceId_WorkerName,
  Cli_Commands_Generate_GetWranglerTomlPath_ConfigPath,
  Cli_Commands_Generate_GetWranglerTomlPath_Returns,
  Cli_Commands_Generate_IsDatabaseModeConfig_Raw,
  Cli_Commands_Generate_IsDatabaseModeConfig_Returns,
  Cli_Commands_Generate_IsDatabaseModeConfig_Settings,
  Cli_Commands_Generate_SignInRateLimit,
} from '../../types/cli/commands/generate.d.ts';

/**
 * CLI - Commands - Generate - Bundle Directory.
 *
 * Folder beside wrangler.toml that holds the generated Worker entry and config. It sits
 * inside .wrangler, which projects already ignore, so tokens in the config stay out of Git.
 *
 * @since 2.2.0
 */
const BUNDLE_DIRECTORY = '.wrangler/branded-short-links';

/**
 * CLI - Commands - Generate - Prune Cron.
 *
 * When a Database-mode Worker runs its daily cleanup of old click counts and
 * replacement records, in UTC.
 *
 * @since UNRELEASED
 */
const PRUNE_CRON = '0 3 * * *';

/**
 * CLI - Commands - Generate - Sign In Rate Limit.
 *
 * Failed sign-ins one address may make per period before the Worker blocks its next
 * failures for 60 seconds. Cloudflare accepts only 10 or 60 seconds as the period.
 *
 * @since UNRELEASED
 */
const signInRateLimit: Cli_Commands_Generate_SignInRateLimit = {
  limit: 10,
  period: 60,
};

/**
 * CLI - Commands - Generate - Is Database Mode Config.
 *
 * Tells a Database-mode config from a Config-mode one by its settings, before either
 * schema runs, so each is validated by its own schema.
 *
 * @param {Cli_Commands_Generate_IsDatabaseModeConfig_Raw} raw - Raw.
 *
 * @returns {Cli_Commands_Generate_IsDatabaseModeConfig_Returns}
 *
 * @since UNRELEASED
 */
function isDatabaseModeConfig(raw: Cli_Commands_Generate_IsDatabaseModeConfig_Raw): Cli_Commands_Generate_IsDatabaseModeConfig_Returns {
  if (typeof raw !== 'object' || raw === null) {
    return false;
  }

  const settings: Cli_Commands_Generate_IsDatabaseModeConfig_Settings = Reflect.get(raw, 'settings');

  return (
    typeof settings === 'object'
    && settings !== null
    && Reflect.get(settings, 'mode') === 'database'
  );
}

/**
 * CLI - Commands - Generate - Get Database Names.
 *
 * The two D1 database names a Worker uses in Database mode, derived from its name,
 * so config.json never holds a Cloudflare ID.
 *
 * @param {Cli_Commands_Generate_GetDatabaseNames_WorkerName} workerName - Worker name.
 *
 * @returns {Cli_Commands_Generate_GetDatabaseNames_Returns}
 *
 * @since UNRELEASED
 */
function getDatabaseNames(workerName: Cli_Commands_Generate_GetDatabaseNames_WorkerName): Cli_Commands_Generate_GetDatabaseNames_Returns {
  return {
    content: `${workerName}-db`,
    auth: `${workerName}-auth`,
  };
}

/**
 * CLI - Commands - Generate - Get Rate Limit Namespace ID.
 *
 * Cloudflare rate-limit namespaces are positive whole numbers shared across an
 * account, so each Worker gets its own, derived from its name, and two Workers never
 * share failed sign-in counts.
 *
 * @param {Cli_Commands_Generate_GetRateLimitNamespaceId_WorkerName} workerName - Worker name.
 *
 * @returns {Cli_Commands_Generate_GetRateLimitNamespaceId_Returns}
 *
 * @since UNRELEASED
 */
function getRateLimitNamespaceId(workerName: Cli_Commands_Generate_GetRateLimitNamespaceId_WorkerName): Cli_Commands_Generate_GetRateLimitNamespaceId_Returns {
  const hash: Cli_Commands_Generate_GetRateLimitNamespaceId_Hash = createHash('sha256').update(`bsl-sign-in:${workerName}`).digest('hex');

  return String(parseInt(hash.slice(0, 8), 16) + 1);
}

/**
 * CLI - Commands - Generate - Get Wrangler Toml Path.
 *
 * Places wrangler.toml beside the config file it is built from, so a config in the
 * repository and one in the user config directory each keep their own Worker files.
 *
 * @param {Cli_Commands_Generate_GetWranglerTomlPath_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Commands_Generate_GetWranglerTomlPath_Returns}
 *
 * @since 2.2.0
 */
function getWranglerTomlPath(configPath: Cli_Commands_Generate_GetWranglerTomlPath_ConfigPath): Cli_Commands_Generate_GetWranglerTomlPath_Returns {
  return resolve(dirname(configPath), 'wrangler.toml');
}

/**
 * CLI - Commands - Generate - Get Custom Domain Hostnames.
 *
 * The hosts the Worker serves as custom domains: the base domain, plus its www host
 * when the base domain is an apex. Deploy checks the same list after publishing.
 *
 * @param {Cli_Commands_Generate_GetCustomDomainHostnames_BaseDomain} baseDomain - Base domain.
 *
 * @returns {Cli_Commands_Generate_GetCustomDomainHostnames_Returns}
 *
 * @since 2.2.0
 */
function getCustomDomainHostnames(baseDomain: Cli_Commands_Generate_GetCustomDomainHostnames_BaseDomain): Cli_Commands_Generate_GetCustomDomainHostnames_Returns {
  return [
    baseDomain,
    ...((baseDomain.split('.').length === 2) ? [`www.${baseDomain}`] : []),
  ];
}

/**
 * CLI - Commands - Generate - Wrangler Toml.
 *
 * Builds a wrangler.toml plus a Worker entry and config file for Wrangler to bundle
 * together. The config ships inside the Worker instead of vars, which are capped at 5 KB.
 *
 * @param {Cli_Commands_Generate_GenerateWranglerToml_ConfigPath}  configPath    - Config path.
 * @param {Cli_Commands_Generate_GenerateWranglerToml_OutputPath}  outputPath    - Output path.
 * @param {Cli_Commands_Generate_GenerateWranglerToml_AccountId}   [accountId]   - Account id.
 * @param {Cli_Commands_Generate_GenerateWranglerToml_DatabaseIds} [databaseIds] - Database ids.
 *
 * @returns {Cli_Commands_Generate_GenerateWranglerToml_Returns}
 *
 * @since 2.0.0
 */
function generateWranglerToml(configPath: Cli_Commands_Generate_GenerateWranglerToml_ConfigPath, outputPath: Cli_Commands_Generate_GenerateWranglerToml_OutputPath = getWranglerTomlPath(configPath), accountId?: Cli_Commands_Generate_GenerateWranglerToml_AccountId, databaseIds?: Cli_Commands_Generate_GenerateWranglerToml_DatabaseIds): Cli_Commands_Generate_GenerateWranglerToml_Returns {
  const raw: Cli_Commands_Generate_GenerateWranglerToml_Raw = loadConfig(configPath);
  const databaseMode: Cli_Commands_Generate_GenerateWranglerToml_DatabaseMode = isDatabaseModeConfig(raw);

  if (databaseMode === true && databaseIds === undefined) {
    throw new Error(`Database mode needs its two databases. Run "${getCommandHint(configPath, 'database enable')}" or "${getCommandHint(configPath, 'deploy')}".`);
  }

  const config: Cli_Commands_Generate_GenerateWranglerToml_Config = (databaseMode === true) ? databaseConfigSchema.parse(raw) : configSchema.parse(raw);

  // The terminal's own access key stays on this computer, so the Worker bundle never carries it.
  const bundleConfig: Cli_Commands_Generate_GenerateWranglerToml_BundleConfig = Object.fromEntries(Object.entries(config).filter((entry) => entry[0] !== 'cli_access'));
  const databaseNames: Cli_Commands_Generate_GenerateWranglerToml_DatabaseNames = getDatabaseNames(config['settings']['worker_name']);
  const settings: Cli_Commands_Generate_GenerateWranglerToml_Settings = config['settings'];
  const customDomain: Cli_Commands_Generate_GenerateWranglerToml_CustomDomain = getCustomDomain(settings);
  const compatibilityDate: Cli_Commands_Generate_GenerateWranglerToml_CompatibilityDate = new Date().toISOString().slice(0, 10);
  const outputDir: Cli_Commands_Generate_GenerateWranglerToml_OutputDir = dirname(outputPath);
  const bundleDir: Cli_Commands_Generate_GenerateWranglerToml_BundleDir = resolve(outputDir, BUNDLE_DIRECTORY);
  const bundleConfigPath: Cli_Commands_Generate_GenerateWranglerToml_BundleConfigPath = resolve(bundleDir, 'config.json');
  const bundleEntryPath: Cli_Commands_Generate_GenerateWranglerToml_BundleEntryPath = resolve(bundleDir, 'worker.js');
  const emailDestinations: Cli_Commands_Generate_GenerateWranglerToml_EmailDestinations = [...new Set((config['notifiers'] ?? []).filter((notifier) => notifier['type'] === 'email').map((notifier) => notifier['to']))];

  mkdirSync(bundleDir, { recursive: true });

  // Wrangler bundles from real paths, so measure the import from the real folder in case of symlinks.
  const realBundleDir: Cli_Commands_Generate_GenerateWranglerToml_RealBundleDir = realpathSync(bundleDir);
  const workerEntryPath: Cli_Commands_Generate_GenerateWranglerToml_WorkerEntryPath = realpathSync(getWorkerEntryPath());
  const workerEntryRelativePath: Cli_Commands_Generate_GenerateWranglerToml_WorkerEntryRelativePath = relative(realBundleDir, workerEntryPath);
  const workerEntryImportPath: Cli_Commands_Generate_GenerateWranglerToml_WorkerEntryImportPath = workerEntryRelativePath.split(sep).join('/');
  const workerEntryImport: Cli_Commands_Generate_GenerateWranglerToml_WorkerEntryImport = JSON.stringify((workerEntryImportPath.startsWith('.') === true) ? workerEntryImportPath : `./${workerEntryImportPath}`);

  const entryLines: Cli_Commands_Generate_GenerateWranglerToml_EntryLines = [
    '// Generated by Branded Short Links. "npx branded-short-links generate" and "npx branded-short-links deploy" rewrite this file.',
    `import { createWorker } from ${workerEntryImport};`,
    '',
    'import config from "./config.json";',
    '',
    'export default createWorker(config);',
  ];

  const lines: Cli_Commands_Generate_GenerateWranglerToml_Lines = [
    `name = "${settings['worker_name']}"`,
    `main = "${BUNDLE_DIRECTORY}/worker.js"`,
    `compatibility_date = "${compatibilityDate}"`,
    ...((accountId !== undefined) ? [`account_id = ${JSON.stringify(accountId)}`] : []),
    '',
    '################',
    '#### Routes ####',
    '################',

    // Without a custom domain the Worker answers on its workers.dev address; with one, only on the domain.
    ...((customDomain === undefined) ? ['workers_dev = true'] : [
      'workers_dev = false',
      'routes = [',
      ...getCustomDomainHostnames(customDomain).map((hostname) => `  { pattern = "${hostname}", custom_domain = true },`),
      ']',
    ]),
    ...((emailDestinations.length === 0) ? [] : [
      '',
      '###################',
      '#### Email Send ####',
      '###################',
      '[[send_email]]',
      'name = "BRANDED_SHORT_LINKS_EMAIL"',
      `allowed_destination_addresses = ${JSON.stringify(emailDestinations)}`,
    ]),
    ...((databaseMode === false || databaseIds === undefined) ? [] : [
      '',
      '###################',
      '#### Databases ####',
      '###################',
      '[[d1_databases]]',
      'binding = "BSL_DB"',
      `database_name = ${JSON.stringify(databaseNames['content'])}`,
      `database_id = ${JSON.stringify(databaseIds['contentId'])}`,
      `migrations_dir = ${JSON.stringify(getMigrationsDir('content'))}`,
      '',
      '[[d1_databases]]',
      'binding = "BSL_AUTH_DB"',
      `database_name = ${JSON.stringify(databaseNames['auth'])}`,
      `database_id = ${JSON.stringify(databaseIds['authId'])}`,
      `migrations_dir = ${JSON.stringify(getMigrationsDir('auth'))}`,
      '',
      '##################',
      '#### Triggers ####',
      '##################',
      '[triggers]',
      `crons = ${JSON.stringify([PRUNE_CRON])}`,
      '',
      '####################',
      '#### Rate Limit ####',
      '####################',
      '[[ratelimits]]',
      'name = "BSL_SIGN_IN_RATE_LIMIT"',
      `namespace_id = "${getRateLimitNamespaceId(settings['worker_name'])}"`,
      `simple = { limit = ${String(signInRateLimit['limit'])}, period = ${String(signInRateLimit['period'])} }`,
    ]),
    '',
    '################',
    '#### Config ####',
    '################',
    `# The config ships inside the Worker from ${BUNDLE_DIRECTORY}/config.json, not as vars.`,
  ];

  writeFileSync(bundleConfigPath, `${JSON.stringify(bundleConfig, null, 2)}\n`);

  writeFileSync(bundleEntryPath, `${entryLines.join('\n')}\n`);

  writeFileSync(outputPath, `${lines.join('\n')}\n`);

  return;
}

export {
  generateWranglerToml,
  getCustomDomainHostnames,
  getDatabaseNames,
  getRateLimitNamespaceId,
  getWranglerTomlPath,
  isDatabaseModeConfig,
};
