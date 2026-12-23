import { spawn } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import prompts from 'prompts';

import { buildWranglerEnv, readAccountIdBesideConfig, readTokenBesideConfig } from './lib/env-file.mjs';
import { createTailDir, removeTailDir, removeTailDirOnClose } from './lib/tail-dir.mjs';
import {
  chooseAccountId,
  findConfigPaths,
  parseConfigArgs,
  selectConfigPath,
} from './lib/worker-config.mjs';
import { buildWranglerTailSpawn } from './lib/wrangler-spawn.mjs';

/**
 * Tail Logs - Toolkit.
 *
 * Holds the nova toolkit namespace after the guarded import resolves so config
 * discovery and status output run only after Nova has been built.
 *
 * @type {typeof import('@cbnventures/nova/toolkit') | undefined}
 *
 * @since 2.0.0
 */
let toolkit = undefined;

try {
  toolkit = await import('@cbnventures/nova/toolkit');
} catch {
  process.stderr.write('tail-logs.mjs: requires @cbnventures/nova to be built. Run "npm run build" first.\n');

  process.exit(1);
}

/**
 * Tail Logs - Bootstrap.
 *
 * Holds the nova toolkit Bootstrap battery so config discovery can locate the
 * per-project config directory.
 *
 * @since 2.0.0
 */
const bootstrap = toolkit['Bootstrap'];

/**
 * Tail Logs - Logger.
 *
 * Holds the nova toolkit Logger battery so status and error output share the
 * toolkit formatting.
 *
 * @since 2.0.0
 */
const logger = toolkit['Logger'];

/**
 * Tail Logs - App Name.
 *
 * Application slug used to find the shared folder and worker folders, the
 * same one the manage CLI uses.
 *
 * @since UNRELEASED
 */
const APP_NAME = 'branded-short-links';

/**
 * Tail Logs - Output File.
 *
 * Names the newline-delimited JSONL sink each streamed tail entry is appended to
 * so captured worker logs survive across restarts.
 *
 * @since 2.0.0
 */
const OUTPUT_FILE = 'tail-logs.jsonl';

/**
 * Tail Logs - Cloudflare API Base.
 *
 * Base URL for the Cloudflare v4 REST API used to resolve the account and manage
 * tail sessions out of band from wrangler.
 *
 * @since 2.0.0
 */
const CLOUDFLARE_API_BASE = 'https://api.cloudflare.com/client/v4';

/**
 * Tail Logs - Restart Buffer Milliseconds.
 *
 * Lead time before a tail session expires at which wrangler is restarted so the
 * stream never lapses during the handover.
 *
 * @since 2.0.0
 */
const RESTART_BUFFER_MILLISECONDS = 300_000; // Restart 5 min before expiry.

/**
 * Tail Logs - Discovered Config.
 *
 * Describes a config.json candidate found during discovery, carrying the resolved
 * file path and the worker identity fields needed to start a tail session.
 *
 * @typedef {{ path: string, workerName: string, baseDomain: string | undefined }} DiscoveredConfig
 * @typedef {{ id: string, name: string }} CloudflareAccount
 *
 * @since 2.0.0
 */

/**
 * Tail Logs - Tail Session.
 *
 * Represents a single active tail session returned by the Cloudflare API,
 * carrying the session identifier and its ISO-8601 expiry timestamp.
 *
 * @typedef {{ id: string, expires_at: string }} TailSession
 *
 * @since 2.0.0
 */

/**
 * Tail Logs - Load Token.
 *
 * Reads CLOUDFLARE_API_TOKEN from the .env beside the chosen config.json, then
 * the shell, exiting when neither has it so no other folder's token is borrowed.
 *
 * @param {string} configPath - Config path.
 *
 * @returns {string}
 *
 * @since 2.0.0
 */
function loadToken(configPath) {
  const token = readTokenBesideConfig(configPath, process.env);

  if (token !== undefined) {
    return token;
  }

  logger.error(`Missing CLOUDFLARE_API_TOKEN in "${join(dirname(configPath), '.env')}" and the shell environment.`);

  process.exit(1);
}

/**
 * Tail Logs - Read Tail Config.
 *
 * Reads one config.json and returns its worker name and base domain, or
 * undefined when the file is malformed or has no worker name. A missing base
 * domain means the Worker runs on workers.dev.
 *
 * @param {string} configPath - Config path.
 *
 * @returns {DiscoveredConfig | undefined}
 *
 * @since UNRELEASED
 */
function readTailConfig(configPath) {
  try {
    const config = JSON.parse(readFileSync(configPath, 'utf-8'));
    const settings = config.settings ?? {};

    if (
      typeof settings.worker_name === 'string'
      && settings.worker_name !== ''
    ) {
      return {
        path: configPath,
        workerName: settings.worker_name,
        baseDomain: (typeof settings.base_domain === 'string' && settings.base_domain !== '') ? settings.base_domain : undefined,
      };
    }
  } catch {
    // Ignore malformed configs.
  }

  return undefined;
}

/**
 * Tail Logs - Discover Configs.
 *
 * Searches the working directory, project root, shared folder, and worker
 * folders for config.json files, in the same order as the manage CLI.
 *
 * @returns {DiscoveredConfig[]}
 *
 * @since 2.0.0
 */
function discoverConfigs() {
  const found = /** @type {DiscoveredConfig[]} */ ([]);

  for (const configPath of findConfigPaths(bootstrap, APP_NAME)) {
    const tailConfig = readTailConfig(configPath);

    if (tailConfig !== undefined) {
      found.push(tailConfig);
    }
  }

  return found;
}

/**
 * Tail Logs - Choose Config.
 *
 * Uses "--config <path>" or "--worker <name>" when given, otherwise discovers
 * candidate configs and asks which one to tail when several match.
 *
 * @returns {Promise<DiscoveredConfig>}
 *
 * @since 2.0.0
 */
async function chooseConfig() {
  try {
    const options = parseConfigArgs(process.argv.slice(2));

    if (options.config !== undefined || options.worker !== undefined) {
      const configPath = selectConfigPath(bootstrap, APP_NAME, options);
      const selected = (configPath === undefined) ? undefined : readTailConfig(configPath);

      if (selected === undefined) {
        logger.error(`No worker_name in settings of "${String(configPath)}".`);

        process.exit(1);
      }

      return selected;
    }
  } catch (error) {
    logger.error((error instanceof Error) ? error['message'] : String(error));

    process.exit(1);
  }

  const configs = discoverConfigs();

  if (configs.length === 0) {
    logger.error('No config.json found with worker_name in settings.');

    process.exit(1);
  }

  if (configs.length === 1) {
    return /** @type {DiscoveredConfig} */ (configs[0]);
  }

  const response = await prompts({
    type: 'select',
    name: 'config',
    message: 'Which worker?',
    choices: configs.map((cfg) => ({
      title: `${cfg['workerName']} (${cfg['path']})`,
      value: cfg,
    })),
  });

  if (response.config === undefined) {
    process.exit(0);
  }

  return response.config;
}

/**
 * Tail Logs - List Account Pages.
 *
 * Reads the accounts the token can reach from the given page onward, stopping at
 * Cloudflare's page count (or a short page) and after 100 pages. A refused list throws.
 *
 * @param {string} token - Token.
 * @param {number} page  - Page.
 *
 * @returns {Promise<CloudflareAccount[]>}
 *
 * @since UNRELEASED
 */
async function listAccountPages(token, page) {
  if (page > 100) {
    throw new Error('Stopped listing Cloudflare accounts after 100 pages because the list did not end.');
  }

  const response = await fetch(`${CLOUDFLARE_API_BASE}/accounts?page=${String(page)}&per_page=50`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = /** @type {{ success: boolean, result: CloudflareAccount[] | null, result_info?: { total_pages?: number } | null, errors?: { code: number, message: string }[] }} */ (await response.json());

  if (data['success'] !== true || data['result'] === null) {
    const reasons = [
      `HTTP ${String(response['status'])}`,
      ...(data['errors'] ?? []).map((error) => `${String(error['code'])}: ${error['message']}`),
    ].join(', ');

    throw new Error(`Couldn't read the Cloudflare accounts this API token can reach (${reasons}).`);
  }

  const totalPages = (data['result_info'] === undefined || data['result_info'] === null) ? undefined : data['result_info']['total_pages'];
  const hasMore = (totalPages !== undefined) ? page < totalPages : data['result'].length >= 50;

  if (hasMore === false) {
    return data['result'];
  }

  return [
    ...data['result'],
    ...(await listAccountPages(token, page + 1)),
  ];
}

/**
 * Tail Logs - Get Account ID.
 *
 * Resolves the Cloudflare account id so tail-session calls can be scoped correctly:
 * from the base domain's zone, or without one from CLOUDFLARE_ACCOUNT_ID beside
 * config.json (then the shell), else the only account the token reaches.
 *
 * @param {string}             token      - Token.
 * @param {string | undefined} baseDomain - Base domain.
 * @param {string}             configPath - Config path.
 *
 * @returns {Promise<string>}
 *
 * @since 2.0.0
 */
async function getAccountId(token, baseDomain, configPath) {
  if (baseDomain === undefined) {
    const envAccountId = readAccountIdBesideConfig(configPath, process.env);
    const accounts = await listAccountPages(token, 1);

    return chooseAccountId(accounts, envAccountId);
  }

  const parts = baseDomain.split('.');
  const domain = parts.slice(-2).join('.');
  const response = await fetch(`${CLOUDFLARE_API_BASE}/zones?name=${domain}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = /** @type {{ success: boolean, result: { account: { id: string } }[] }} */ (await response.json());

  if (data['success'] === true && data['result'].length > 0) {
    const zone = data['result'][0];

    if (zone !== undefined) {
      return zone['account']['id'];
    }
  }

  throw new Error(`Failed to find account for ${domain}`);
}

/**
 * Tail Logs - Get Tail Sessions.
 *
 * Lists the worker's active tail sessions through the Cloudflare API so the
 * caller can inspect expiry times or clean up leftovers.
 *
 * @param {string} token      - Token.
 * @param {string} accountId  - Account id.
 * @param {string} scriptName - Script name.
 *
 * @returns {Promise<TailSession[]>}
 *
 * @since 2.0.0
 */
async function getTailSessions(token, accountId, scriptName) {
  const response = await fetch(`${CLOUDFLARE_API_BASE}/accounts/${accountId}/workers/scripts/${scriptName}/tails`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = /** @type {{ success: boolean, result: { id: string, expires_at: string }[] }} */ (await response.json());

  if (data['success'] === true) {
    return data['result'];
  }

  return [];
}

/**
 * Tail Logs - Delete Tail Session.
 *
 * Deletes a single tail session by id through the Cloudflare API so stale
 * sessions do not accumulate against the worker's limit.
 *
 * @param {string} token      - Token.
 * @param {string} accountId  - Account id.
 * @param {string} id         - Id.
 * @param {string} scriptName - Script name.
 *
 * @returns {Promise<void>}
 *
 * @since 2.0.0
 */
async function deleteTailSession(token, accountId, id, scriptName) {
  await fetch(`${CLOUDFLARE_API_BASE}/accounts/${accountId}/workers/scripts/${scriptName}/tails/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });

  return;
}

/**
 * Tail Logs - ANSI Colors.
 *
 * Wraps strings in ANSI escape codes for colored terminal output so the log
 * stream stays readable without a formatting dependency.
 *
 * @since 2.0.0
 */
const ansiColors = {
  dim: (/** @type {string} */ text) => `\x1b[2m${text}\x1b[0m`,
  bold: (/** @type {string} */ text) => `\x1b[1m${text}\x1b[0m`,
  green: (/** @type {string} */ text) => `\x1b[32m${text}\x1b[0m`,
  red: (/** @type {string} */ text) => `\x1b[31m${text}\x1b[0m`,
  yellow: (/** @type {string} */ text) => `\x1b[33m${text}\x1b[0m`,
  cyan: (/** @type {string} */ text) => `\x1b[36m${text}\x1b[0m`,
  magenta: (/** @type {string} */ text) => `\x1b[35m${text}\x1b[0m`,
  blue: (/** @type {string} */ text) => `\x1b[34m${text}\x1b[0m`,
};

/**
 * Tail Logs - Last Section.
 *
 * Tracks the section of the previously written line so the logger can insert a
 * blank separator only when the section changes.
 *
 * @type {string | null}
 *
 * @since 2.0.0
 */
let lastSection = null;

/**
 * Tail Logs - Log Section.
 *
 * Writes a line to stdout, inserting a blank separator whenever the section
 * changes or repeats for traffic so grouped output stays scannable.
 *
 * @param {string} section - Section.
 * @param {string} message - Message.
 *
 * @returns {void}
 *
 * @since 2.0.0
 */
function logSection(section, message) {
  if (
    lastSection !== null
    && (
      lastSection !== section
      || section === 'traffic'
    )
  ) {
    process.stdout.write('\n');
  }

  process.stdout.write(`${message}\n`);

  lastSection = section;

  return;
}

/**
 * Tail Logs - Cleanup Stale Sessions.
 *
 * Removes every leftover tail session for the worker before a new run so the
 * account's concurrent-session cap is never exhausted.
 *
 * @param {string} token      - Token.
 * @param {string} accountId  - Account id.
 * @param {string} scriptName - Script name.
 *
 * @returns {Promise<void>}
 *
 * @since 2.0.0
 */
async function cleanupStaleSessions(token, accountId, scriptName) {
  const sessions = await getTailSessions(token, accountId, scriptName);

  if (sessions.length > 0) {
    logSection('startup', ansiColors.dim(`Cleaning up ${sessions.length} stale session(s)...`));

    for (const session of sessions) {
      await deleteTailSession(token, accountId, session['id'], scriptName);
    }
  }

  return;
}

/**
 * Tail Logs - Format Timestamp.
 *
 * Renders an epoch-millisecond value as a locale time string for the compact
 * per-request log header.
 *
 * @param {number} ms - Ms.
 *
 * @returns {string}
 *
 * @since 2.0.0
 */
function formatTimestamp(ms) {
  return new Date(ms).toLocaleTimeString();
}

/**
 * Tail Logs - Format Method.
 *
 * Colors an HTTP method name by kind so request lines are easy to scan, falling
 * back to dim for uncommon verbs.
 *
 * @param {string} method - Method.
 *
 * @returns {string}
 *
 * @since 2.0.0
 */
function formatMethod(method) {
  switch (method) {
    case 'GET': {
      return ansiColors.cyan(method);
    }

    case 'POST': {
      return ansiColors.green(method);
    }

    case 'HEAD': {
      return ansiColors.yellow(method);
    }

    default: {
      return ansiColors.dim(method);
    }
  }
}

/**
 * Tail Logs - Format Status.
 *
 * Colors an HTTP status for the log line, showing red for errors or 4xx and
 * green otherwise so failures stand out.
 *
 * @param {number | string} status   - Status.
 * @param {boolean}         hasError - Has error.
 *
 * @returns {string}
 *
 * @since 2.0.0
 */
function formatStatus(status, hasError) {
  if (hasError === true) {
    return ansiColors.red('ERR');
  }

  if (typeof status === 'number' && status >= 400) {
    return ansiColors.red(`${status}`);
  }

  return ansiColors.green(`${status}`);
}

/**
 * Tail Logs - Summarize HTTP.
 *
 * Builds the multi-line colored summary for one worker tail entry, folding in
 * request metadata, parsed BSL logs, and exceptions.
 *
 * @param {{ event?: { request?: { method?: string, url?: string, cf?: { asn?: number, asOrganization?: string, httpProtocol?: string, country?: string }, headers?: Partial<Record<string, string>> }, response?: { status?: number } }, logs?: { message?: unknown, level?: string }[], exceptions?: { message?: unknown }[], eventTimestamp?: number, outcome?: string }} entry - Entry.
 *
 * @returns {string}
 *
 * @since 2.0.0
 */
function summarizeHttp(entry) {
  const event = entry['event'] ?? {};
  const request = event['request'] ?? {};
  const response = event['response'] ?? {};
  const cf = request['cf'] ?? {};
  const headers = request['headers'] ?? {};
  const logs = entry['logs'] ?? [];

  const method = request['method'] ?? '?';
  const status = response['status'] ?? '?';
  const url = request['url'] ?? '?';
  const asn = cf['asn'] ?? '?';
  const org = cf['asOrganization'] ?? '?';
  const http = cf['httpProtocol'] ?? '?';
  const country = cf['country'] ?? '?';
  const userAgent = headers['user-agent'] ?? '-';
  const timestamp = formatTimestamp(entry['eventTimestamp'] ?? Date.now());
  const outcome = entry['outcome'] ?? '?';

  const exceptions = entry['exceptions'] ?? [];
  const hasError = exceptions.length > 0 || outcome !== 'ok';

  const lines = [];

  lines.push(`${ansiColors.dim(timestamp)} ${formatMethod(method)} ${formatStatus(status, hasError)} ${ansiColors.bold(url)} ${ansiColors.dim(`${http} | ${country} | ${org} (ASN:${asn})`)}`);

  if (userAgent !== '-') {
    lines.push(`  ${ansiColors.dim(userAgent.substring(0, 80))}`);
  }

  // Parse BSL log entries from logs.
  for (const log of logs) {
    const msg = (Array.isArray(log['message']) === true) ? log['message'][0] : log['message'];

    if (typeof msg !== 'string') {
      continue;
    }

    try {
      const parsed = JSON.parse(msg);

      if (parsed.shortcode !== undefined) {
        const trackerList = (parsed.trackers ?? []).join(', ');
        const trackerSuffix = (trackerList !== '') ? ` ${ansiColors.dim(`(${trackerList})`)}` : '';

        lines.push(`  ${ansiColors.dim(`→ ${parsed.shortcode} → ${parsed.redirect_url}`)}${trackerSuffix}`);
      }
    } catch {
      // Not JSON - show as-is.
      if (log['level'] === 'error') {
        lines.push(`  ${ansiColors.red('ERR:')} ${msg.substring(0, 150)}`);
      }
    }
  }

  for (const ex of exceptions) {
    const msg = (typeof ex['message'] === 'string') ? ex['message'] : JSON.stringify(ex);

    lines.push(`  ${ansiColors.red('EXC:')} ${msg.substring(0, 150)}`);
  }

  return lines.join('\n');
}

/**
 * Tail Logs - Summarize.
 *
 * Routes a tail entry to the HTTP summarizer, isolating the call site so other
 * entry shapes can be dispatched here later.
 *
 * @param {Parameters<typeof summarizeHttp>[0]} entry - Entry.
 *
 * @returns {string}
 *
 * @since 2.0.0
 */
function summarize(entry) {
  return summarizeHttp(entry);
}

/**
 * Tail Logs - Shutting Down.
 *
 * Guards the shutdown path so a second interrupt exits immediately and the
 * auto-restart handler stays quiet once teardown begins.
 *
 * @since 2.0.0
 */
let shuttingDown = false;

/**
 * Tail Logs - Current Tail Dir.
 *
 * The throwaway folder of the running wrangler tail, so Ctrl+C can remove it even
 * when the script exits before the tail process closes.
 *
 * @since UNRELEASED
 */
let currentTailDir = /** @type {string | undefined} */ (undefined);

/**
 * Tail Logs - Start Tail.
 *
 * Spawns wrangler tail from an isolated temp directory, streams entries to the
 * sink, and restarts the session before it expires.
 *
 * @param {string} token      - Token.
 * @param {string} accountId  - Account id.
 * @param {string} scriptName - Script name.
 *
 * @returns {Promise<void>}
 *
 * @since 2.0.0
 */
async function startTail(token, accountId, scriptName) {
  try {
    await cleanupStaleSessions(token, accountId, scriptName);
  } catch {
    logSection('startup', ansiColors.yellow('Could not clean up stale sessions (API unreachable). Continuing...'));
  }

  logSection('connection', ansiColors.green('Connecting...'));

  // Spawn the local wrangler from a temp directory so it doesn't read the project's .env file.
  // Pass the token read beside config.json so an exported shell token is not used instead, and the
  // account ID so Wrangler skips its /memberships lookup, which the documented token can't read.
  const tailEnv = buildWranglerEnv(process.env, token, accountId);
  const tailDir = createTailDir(scriptName);

  currentTailDir = tailDir;

  const tailSpawn = buildWranglerTailSpawn(tailDir, tailEnv);
  const tail = spawn(tailSpawn['command'], tailSpawn['args'], tailSpawn['options']);

  // Each restart gets a new folder, so this one goes when its tail ends.
  removeTailDirOnClose(tail, tailDir);

  let restartTimer = /** @type {NodeJS.Timeout | undefined} */ (undefined);

  /**
   * Tail Logs - Start Tail - Schedule Restart.
   *
   * Fetches the real session expiry from the Cloudflare API
   * and sets a timer to restart before it expires.
   *
   * @returns {Promise<Date | null>}
   *
   * @since 2.0.0
   */
  async function scheduleRestart() {
    try {
      const sessions = await getTailSessions(token, accountId, scriptName);

      if (sessions.length > 0) {
        const latest = sessions.sort((a, b) => new Date(b['expires_at']).getTime() - new Date(a['expires_at']).getTime())[0];

        if (latest !== undefined) {
          const expiresAt = new Date(latest['expires_at']);
          const restartAt = new Date(expiresAt.getTime() - RESTART_BUFFER_MILLISECONDS);
          const restartMs = restartAt.getTime() - Date.now();

          if (restartMs > 0) {
            clearTimeout(restartTimer);

            restartTimer = setTimeout(() => {
              logSection('restart', ansiColors.yellow('Session expiring. Restarting...'));

              tail.kill();

              return;
            }, restartMs);

            return expiresAt;
          }
        }
      }
    } catch {
      // API call failed.
    }

    return null;
  }

  // Initial check after wrangler creates the session.
  setTimeout(async () => {
    const expiresAt = await scheduleRestart();

    if (expiresAt !== null) {
      const restartAt = new Date(expiresAt.getTime() - RESTART_BUFFER_MILLISECONDS);

      logSection('connection', ansiColors.green(`Connected. Session expires at ${formatTimestamp(expiresAt.getTime())}, restart at ${formatTimestamp(restartAt.getTime())}`));
    } else {
      logSection('connection', ansiColors.green('Connected (could not fetch session expiry).'));
    }

    return;
  }, 5_000);

  // Periodic check every 30 minutes to keep the restart timer accurate.
  const checkInterval = setInterval(async () => {
    const expiresAt = await scheduleRestart();

    if (expiresAt !== null) {
      const restartAt = new Date(expiresAt.getTime() - RESTART_BUFFER_MILLISECONDS);

      logSection('session', ansiColors.dim(`Session check: expires at ${formatTimestamp(expiresAt.getTime())}, restart at ${formatTimestamp(restartAt.getTime())}`));
    }

    return;
  }, 1_800_000);

  let jsonBuffer = '';
  let jsonDepth = 0;
  let inObject = false;

  /**
   * Tail Logs - Start Tail - Process Chunk.
   *
   * Scans a raw wrangler chunk character by character, reassembling balanced
   * JSON objects so each complete entry is persisted and summarized.
   *
   * @param {Buffer | string} chunk - Chunk.
   *
   * @returns {void}
   *
   * @since 2.0.0
   */
  function processChunk(chunk) {
    const text = chunk.toString();

    for (const char of text) {
      if (char === '{') {
        if (inObject === false) {
          inObject = true;
          jsonBuffer = '';
        }

        jsonDepth += 1;
      }

      if (inObject === true) {
        jsonBuffer += char;
      }

      if (char === '}') {
        jsonDepth -= 1;

        if (inObject === true && jsonDepth === 0) {
          inObject = false;

          try {
            const entry = JSON.parse(jsonBuffer);
            const compact = JSON.stringify(entry);

            appendFileSync(OUTPUT_FILE, `${compact}\n`);
            logSection('traffic', summarize(entry));
          } catch {
            // Malformed JSON - skip.
          }

          jsonBuffer = '';
        }
      }
    }

    return;
  }

  tail.stdout.on('data', (chunk) => {
    processChunk(chunk);

    return;
  });

  tail.stderr.on('data', (chunk) => {
    processChunk(chunk);

    return;
  });

  tail.on('error', (err) => {
    logger.error(`Spawn error: ${err.message}`);

    return;
  });

  tail.on('close', () => {
    clearTimeout(restartTimer);
    clearInterval(checkInterval);

    if (shuttingDown === true) {
      return;
    }

    logSection('restart', ansiColors.yellow('Tail ended. Restarting in 5 seconds...'));
    setTimeout(() => startTail(token, accountId, scriptName), 5_000);

    return;
  });

  return;
}

/**
 * Tail Logs - Config.
 *
 * Holds the worker config chosen for this run so the main flow can read its
 * worker name and base domain.
 *
 * @since 2.0.0
 */
const config = await chooseConfig();

/**
 * Tail Logs - Token.
 *
 * Holds the Cloudflare API token from the .env beside the chosen config.json
 * (then the shell) so account and session calls can authenticate.
 *
 * @since 2.0.0
 */
const token = loadToken(config['path']);

logSection('startup', ansiColors.dim(`Tailing ${ansiColors.bold(config['workerName'])} to ${OUTPUT_FILE} (Ctrl+C to stop)...`));

/**
 * Tail Logs - Account ID.
 *
 * Holds the resolved Cloudflare account id so tail-session calls are scoped to
 * the right account for the run.
 *
 * @since 2.0.0
 */
const accountId = await getAccountId(token, config['baseDomain'], config['path']).catch((error) => {
  logger.error((error instanceof Error) ? error['message'] : String(error));

  return process.exit(1);
});

/**
 * Tail Logs - Shutdown.
 *
 * Cleans up stale tail sessions on interrupt and exits, forcing an immediate
 * exit if a second interrupt arrives mid-cleanup.
 *
 * @returns {Promise<void>}
 *
 * @since 2.0.0
 */
async function shutdown() {
  if (shuttingDown === true) {
    process.exit(1);
  }

  shuttingDown = true;

  logSection('shutdown', ansiColors.dim('Cleaning up...'));

  // process.exit below can come before the tail process closes, so the folder goes here too.
  removeTailDir(currentTailDir);

  await cleanupStaleSessions(token, accountId, config['workerName']);

  logSection('shutdown', ansiColors.dim('Stopped.'));

  return process.exit(0);
}

process.on('SIGINT', () => shutdown());
process.on('SIGTERM', () => shutdown());

startTail(token, accountId, config['workerName']);
