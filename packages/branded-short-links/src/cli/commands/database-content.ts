import { Logger } from '@cbnventures/nova/toolkit';
import prompts from 'prompts';

import { databaseConfigSchema } from '../../lib/schema.js';
import { Runner as WorkerApiClient } from '../../lib/worker-api.js';
import { getCommandHint, loadConfig } from './config-io.js';
import { issueCliToken } from './database-access.js';
import { readCliAccess } from './database-cli-access.js';
import { formatLocalTime } from './database-remote.js';
import { resolvePublicHost } from './deploy.js';
import { isDatabaseModeConfig } from './generate.js';
import { isInteractiveTerminal } from './key-output.js';

import type {
  Cli_Commands_DatabaseContent_AddDatabaseLink_ConfigPath,
  Cli_Commands_DatabaseContent_AddDatabaseLink_Link,
  Cli_Commands_DatabaseContent_AddDatabaseLink_Result,
  Cli_Commands_DatabaseContent_AddDatabaseLink_Returns,
  Cli_Commands_DatabaseContent_AddDatabaseTracker_ConfigPath,
  Cli_Commands_DatabaseContent_AddDatabaseTracker_Result,
  Cli_Commands_DatabaseContent_AddDatabaseTracker_Returns,
  Cli_Commands_DatabaseContent_AddDatabaseTracker_Tracker,
  Cli_Commands_DatabaseContent_CallWorker_ConfigPath,
  Cli_Commands_DatabaseContent_CallWorker_PublicHost,
  Cli_Commands_DatabaseContent_CallWorker_Raw,
  Cli_Commands_DatabaseContent_CallWorker_Request,
  Cli_Commands_DatabaseContent_CallWorker_Result,
  Cli_Commands_DatabaseContent_CallWorker_Retried,
  Cli_Commands_DatabaseContent_CallWorker_Returns,
  Cli_Commands_DatabaseContent_CallWorker_Stored,
  Cli_Commands_DatabaseContent_CallWorker_Token,
  Cli_Commands_DatabaseContent_DescribeWorkerError_Body,
  Cli_Commands_DatabaseContent_DescribeWorkerError_Code,
  Cli_Commands_DatabaseContent_DescribeWorkerError_ConfigPath,
  Cli_Commands_DatabaseContent_DescribeWorkerError_Message,
  Cli_Commands_DatabaseContent_DescribeWorkerError_Now,
  Cli_Commands_DatabaseContent_DescribeWorkerError_Reason,
  Cli_Commands_DatabaseContent_DescribeWorkerError_ResetsAt,
  Cli_Commands_DatabaseContent_DescribeWorkerError_ResetTime,
  Cli_Commands_DatabaseContent_DescribeWorkerError_Returns,
  Cli_Commands_DatabaseContent_DescribeWorkerError_Status,
  Cli_Commands_DatabaseContent_EditDatabaseLink_ConfigPath,
  Cli_Commands_DatabaseContent_EditDatabaseLink_Current,
  Cli_Commands_DatabaseContent_EditDatabaseLink_Link,
  Cli_Commands_DatabaseContent_EditDatabaseLink_Result,
  Cli_Commands_DatabaseContent_EditDatabaseLink_Returns,
  Cli_Commands_DatabaseContent_EditDatabaseLink_Updates,
  Cli_Commands_DatabaseContent_EditDatabaseTracker_Body,
  Cli_Commands_DatabaseContent_EditDatabaseTracker_ConfigPath,
  Cli_Commands_DatabaseContent_EditDatabaseTracker_Current,
  Cli_Commands_DatabaseContent_EditDatabaseTracker_Result,
  Cli_Commands_DatabaseContent_EditDatabaseTracker_Returns,
  Cli_Commands_DatabaseContent_EditDatabaseTracker_Tracker,
  Cli_Commands_DatabaseContent_EditDatabaseTracker_Updates,
  Cli_Commands_DatabaseContent_FormatKeptValue_Hint,
  Cli_Commands_DatabaseContent_FormatKeptValue_Returns,
  Cli_Commands_DatabaseContent_GetDatabaseSettings_Body,
  Cli_Commands_DatabaseContent_GetDatabaseSettings_ConfigPath,
  Cli_Commands_DatabaseContent_GetDatabaseSettings_FallbackUrl,
  Cli_Commands_DatabaseContent_GetDatabaseSettings_Result,
  Cli_Commands_DatabaseContent_GetDatabaseSettings_Returns,
  Cli_Commands_DatabaseContent_GetDatabaseSettings_Settings,
  Cli_Commands_DatabaseContent_IsKeptValue_Returns,
  Cli_Commands_DatabaseContent_IsKeptValue_Value,
  Cli_Commands_DatabaseContent_ListDatabaseLinks_Body,
  Cli_Commands_DatabaseContent_ListDatabaseLinks_ConfigPath,
  Cli_Commands_DatabaseContent_ListDatabaseLinks_Result,
  Cli_Commands_DatabaseContent_ListDatabaseLinks_Returns,
  Cli_Commands_DatabaseContent_ListDatabaseLinks_Rows,
  Cli_Commands_DatabaseContent_ListDatabaseTrackers_Body,
  Cli_Commands_DatabaseContent_ListDatabaseTrackers_ConfigPath,
  Cli_Commands_DatabaseContent_ListDatabaseTrackers_Result,
  Cli_Commands_DatabaseContent_ListDatabaseTrackers_Returns,
  Cli_Commands_DatabaseContent_ListDatabaseTrackers_Rows,
  Cli_Commands_DatabaseContent_ReadField_Body,
  Cli_Commands_DatabaseContent_ReadField_Name,
  Cli_Commands_DatabaseContent_ReadField_Returns,
  Cli_Commands_DatabaseContent_ReadField_Value,
  Cli_Commands_DatabaseContent_RecoverCliToken_Answer,
  Cli_Commands_DatabaseContent_RecoverCliToken_ConfigPath,
  Cli_Commands_DatabaseContent_RecoverCliToken_Problem,
  Cli_Commands_DatabaseContent_RecoverCliToken_Returns,
  Cli_Commands_DatabaseContent_RecoveryBudget,
  Cli_Commands_DatabaseContent_RemoveDatabaseLink_ConfigPath,
  Cli_Commands_DatabaseContent_RemoveDatabaseLink_Current,
  Cli_Commands_DatabaseContent_RemoveDatabaseLink_Link,
  Cli_Commands_DatabaseContent_RemoveDatabaseLink_Result,
  Cli_Commands_DatabaseContent_RemoveDatabaseLink_Returns,
  Cli_Commands_DatabaseContent_RemoveDatabaseTracker_ConfigPath,
  Cli_Commands_DatabaseContent_RemoveDatabaseTracker_Current,
  Cli_Commands_DatabaseContent_RemoveDatabaseTracker_Result,
  Cli_Commands_DatabaseContent_RemoveDatabaseTracker_Returns,
  Cli_Commands_DatabaseContent_RemoveDatabaseTracker_Tracker,
  Cli_Commands_DatabaseContent_RequireSuccess_ConfigPath,
  Cli_Commands_DatabaseContent_RequireSuccess_Missing,
  Cli_Commands_DatabaseContent_RequireSuccess_Result,
  Cli_Commands_DatabaseContent_RequireSuccess_Returns,
  Cli_Commands_DatabaseContent_RequireSuccess_Taken,
  Cli_Commands_DatabaseContent_RequireWorkerReached_Result,
  Cli_Commands_DatabaseContent_RequireWorkerReached_Returns,
  Cli_Commands_DatabaseContent_SetDatabaseSettings_ConfigPath,
  Cli_Commands_DatabaseContent_SetDatabaseSettings_Result,
  Cli_Commands_DatabaseContent_SetDatabaseSettings_Returns,
  Cli_Commands_DatabaseContent_SetDatabaseSettings_Updates,
  Cli_Commands_DatabaseContent_ShowCurrentLink_Link,
  Cli_Commands_DatabaseContent_ShowCurrentLink_Returns,
  Cli_Commands_DatabaseContent_ShowCurrentTracker_Returns,
  Cli_Commands_DatabaseContent_ShowCurrentTracker_Tracker,
  Cli_Commands_DatabaseContent_SpendRecovery_ConfigPath,
  Cli_Commands_DatabaseContent_SpendRecovery_Problem,
  Cli_Commands_DatabaseContent_SpendRecovery_Returns,
  Cli_Commands_DatabaseContent_SpendRecovery_Token,
  Cli_Commands_DatabaseContent_StartWorkerCommand_Returns,
  Cli_Commands_DatabaseContent_ToDatabaseLink_Returns,
  Cli_Commands_DatabaseContent_ToDatabaseLink_Row,
  Cli_Commands_DatabaseContent_ToDatabaseTracker_Field,
  Cli_Commands_DatabaseContent_ToDatabaseTracker_Hint,
  Cli_Commands_DatabaseContent_ToDatabaseTracker_Returns,
  Cli_Commands_DatabaseContent_ToDatabaseTracker_Row,
  Cli_Commands_DatabaseContent_ToDatabaseTracker_Tracker,
  Cli_Commands_DatabaseContent_ToDatabaseTracker_Value,
} from '../../types/cli/commands/database-content.d.ts';

/**
 * CLI - Commands - Database Content - Recovery Budget.
 *
 * Whether this command already made a new access token for this computer. One command
 * makes at most one, across every request it sends, the read after a conflict included.
 *
 * @since UNRELEASED
 */
const recoveryBudget: Cli_Commands_DatabaseContent_RecoveryBudget = {
  used: false,
};

/**
 * CLI - Commands - Database Content - Add Database Link.
 *
 * Adds a link through the Worker's v2 API with the terminal's access token. A taken
 * shortcode stops with the Config-mode wording.
 *
 * @param {Cli_Commands_DatabaseContent_AddDatabaseLink_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_DatabaseContent_AddDatabaseLink_Link}       link       - Link.
 *
 * @returns {Cli_Commands_DatabaseContent_AddDatabaseLink_Returns}
 *
 * @since UNRELEASED
 */
async function addDatabaseLink(configPath: Cli_Commands_DatabaseContent_AddDatabaseLink_ConfigPath, link: Cli_Commands_DatabaseContent_AddDatabaseLink_Link): Cli_Commands_DatabaseContent_AddDatabaseLink_Returns {
  const result: Cli_Commands_DatabaseContent_AddDatabaseLink_Result = await callWorker(configPath, {
    method: 'POST',
    path: '/links',
    body: {
      shortcode: link['shortcode'],
      http_response: link['http_response'],
      redirect_url: link['redirect_url'],
    },
  });

  requireSuccess(result, `Link with shortcode "${link['shortcode']}" not found.`, `Link with shortcode "${link['shortcode']}" already exists.`, configPath);

  return;
}

/**
 * CLI - Commands - Database Content - Add Database Tracker.
 *
 * Adds a tracker through the Worker's v2 API with the terminal's access token. A taken
 * name stops with the Config-mode wording.
 *
 * @param {Cli_Commands_DatabaseContent_AddDatabaseTracker_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_DatabaseContent_AddDatabaseTracker_Tracker}    tracker    - Tracker.
 *
 * @returns {Cli_Commands_DatabaseContent_AddDatabaseTracker_Returns}
 *
 * @since UNRELEASED
 */
async function addDatabaseTracker(configPath: Cli_Commands_DatabaseContent_AddDatabaseTracker_ConfigPath, tracker: Cli_Commands_DatabaseContent_AddDatabaseTracker_Tracker): Cli_Commands_DatabaseContent_AddDatabaseTracker_Returns {
  const result: Cli_Commands_DatabaseContent_AddDatabaseTracker_Result = await callWorker(configPath, {
    method: 'POST',
    path: '/trackers',
    body: {
      ...tracker,
    },
  });

  requireSuccess(result, `Tracker with name "${tracker['name']}" not found.`, `Tracker with name "${tracker['name']}" already exists.`, configPath);

  return;
}

/**
 * CLI - Commands - Database Content - Call Worker.
 *
 * Sends one v2 request with the terminal's access token from config.json. When there is
 * none, or the Worker no longer accepts it, a terminal offers a new one and sends the
 * request once more, at most once per command (see startWorkerCommand).
 *
 * @param {Cli_Commands_DatabaseContent_CallWorker_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_DatabaseContent_CallWorker_Request}    request    - Request.
 *
 * @returns {Cli_Commands_DatabaseContent_CallWorker_Returns}
 *
 * @since UNRELEASED
 */
async function callWorker(configPath: Cli_Commands_DatabaseContent_CallWorker_ConfigPath, request: Cli_Commands_DatabaseContent_CallWorker_Request): Cli_Commands_DatabaseContent_CallWorker_Returns {
  const raw: Cli_Commands_DatabaseContent_CallWorker_Raw = loadConfig(configPath);

  if (isDatabaseModeConfig(raw) === false) {
    throw new Error('Database mode isn\'t on for this Worker.');
  }

  const publicHost: Cli_Commands_DatabaseContent_CallWorker_PublicHost = await resolvePublicHost(configPath, databaseConfigSchema.parse(raw)['settings'], isInteractiveTerminal());
  const stored: Cli_Commands_DatabaseContent_CallWorker_Stored = readCliAccess(configPath);

  // One new token per command: once one was made, another missing or refused token stops the command.
  if (stored === undefined && recoveryBudget['used'] === true) {
    throw new Error('This computer has no access token for changing links and trackers. Try again in a minute.');
  }

  const token: Cli_Commands_DatabaseContent_CallWorker_Token = stored ?? await spendRecovery(configPath, 'This computer has no access token for changing links and trackers.');
  const result: Cli_Commands_DatabaseContent_CallWorker_Result = requireWorkerReached(await WorkerApiClient.send(publicHost, token, request));

  if (result['status'] !== 401) {
    return result;
  }

  if (recoveryBudget['used'] === true) {
    throw new Error(`This computer's new access token "${token['name']}" wasn't accepted. Try again in a minute.`);
  }

  // Revoked in the app, or its key replaced elsewhere: either way it can't sign in any more.
  const retried: Cli_Commands_DatabaseContent_CallWorker_Retried = await spendRecovery(configPath, `This computer's access token "${token['name']}" no longer works.`);

  return requireWorkerReached(await WorkerApiClient.send(publicHost, retried, request));
}

/**
 * CLI - Commands - Database Content - Describe Worker Error.
 *
 * Turns a v2 error into the message the terminal shows, worded like the apps where they
 * have the same error, and like other CLI commands for the daily limit.
 *
 * @param {Cli_Commands_DatabaseContent_DescribeWorkerError_Status}     status       - Status.
 * @param {Cli_Commands_DatabaseContent_DescribeWorkerError_Body}       body         - Body.
 * @param {Cli_Commands_DatabaseContent_DescribeWorkerError_ConfigPath} [configPath] - Config path.
 *
 * @returns {Cli_Commands_DatabaseContent_DescribeWorkerError_Returns}
 *
 * @since UNRELEASED
 */
function describeWorkerError(status: Cli_Commands_DatabaseContent_DescribeWorkerError_Status, body: Cli_Commands_DatabaseContent_DescribeWorkerError_Body, configPath?: Cli_Commands_DatabaseContent_DescribeWorkerError_ConfigPath): Cli_Commands_DatabaseContent_DescribeWorkerError_Returns {
  const code: Cli_Commands_DatabaseContent_DescribeWorkerError_Code = readField(body, 'error');
  const reason: Cli_Commands_DatabaseContent_DescribeWorkerError_Reason = readField(body, 'reason');
  const resetsAt: Cli_Commands_DatabaseContent_DescribeWorkerError_ResetsAt = readField(body, 'resets_at');
  const message: Cli_Commands_DatabaseContent_DescribeWorkerError_Message = readField(body, 'message');

  switch (code) {
    case 'locked': {
      return 'This Worker is being changed from the terminal. Try again in a minute.';
    }

    case 'content_writes_paused': {
      return (reason === 'disable') ? 'This Worker is switching to Config mode, so changes can\'t be saved.' : 'This Worker is being restored. Try again in a minute.';
    }

    case 'config_mode': {
      return `The deployed Worker still uses Config mode. Run "${getCommandHint(configPath, 'deploy')}" to publish Database mode.`;
    }

    case 'forbidden_role': {
      return 'Your access token can view this Worker but not change it.';
    }

    case 'daily_limit': {
      const now: Cli_Commands_DatabaseContent_DescribeWorkerError_Now = new Date();
      const resetTime: Cli_Commands_DatabaseContent_DescribeWorkerError_ResetTime = (resetsAt !== undefined) ? new Date(resetsAt) : new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));

      return `Cloudflare's daily database limit was reached. Try again after ${formatLocalTime(resetTime)}, or upgrade your Cloudflare plan.`;
    }

    case 'schema_outdated': {
      return `This Worker's database needs an update. Run "${getCommandHint(configPath, 'deploy')}".`;
    }

    default: {
      return (status < 500 && message !== undefined) ? message : `The Worker answered ${String(status)}. Try again in a minute.`;
    }
  }
}

/**
 * CLI - Commands - Database Content - Edit Database Link.
 *
 * Changes a link with If-Match set to the ETag it was loaded with. When it changed since,
 * nothing is saved: the current values are shown and false is returned, with no retry.
 *
 * @param {Cli_Commands_DatabaseContent_EditDatabaseLink_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_DatabaseContent_EditDatabaseLink_Link}       link       - Link.
 * @param {Cli_Commands_DatabaseContent_EditDatabaseLink_Updates}    updates    - Updates.
 *
 * @returns {Cli_Commands_DatabaseContent_EditDatabaseLink_Returns}
 *
 * @since UNRELEASED
 */
async function editDatabaseLink(configPath: Cli_Commands_DatabaseContent_EditDatabaseLink_ConfigPath, link: Cli_Commands_DatabaseContent_EditDatabaseLink_Link, updates: Cli_Commands_DatabaseContent_EditDatabaseLink_Updates): Cli_Commands_DatabaseContent_EditDatabaseLink_Returns {
  const result: Cli_Commands_DatabaseContent_EditDatabaseLink_Result = await callWorker(configPath, {
    method: 'PATCH',
    path: `/links/${encodeURIComponent(link['id'])}`,
    body: {
      ...updates,
    },
    ifMatch: `"${link['etag']}"`,
  });

  if (result['status'] === 412) {
    const current: Cli_Commands_DatabaseContent_EditDatabaseLink_Current = (await listDatabaseLinks(configPath)).find((candidate) => candidate['id'] === link['id']);

    showCurrentLink(current);

    return false;
  }

  requireSuccess(result, `Link with shortcode "${link['shortcode']}" not found.`, `Link with shortcode "${link['shortcode']}" already exists.`, configPath);

  return true;
}

/**
 * CLI - Commands - Database Content - Edit Database Tracker.
 *
 * Changes a tracker with If-Match. Fields still holding the kept-value placeholder are
 * left out, so the Worker keeps the stored secret or URL. When the tracker changed since
 * it was loaded, the current values are shown and false is returned, with no retry.
 *
 * @param {Cli_Commands_DatabaseContent_EditDatabaseTracker_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_DatabaseContent_EditDatabaseTracker_Tracker}    tracker    - Tracker.
 * @param {Cli_Commands_DatabaseContent_EditDatabaseTracker_Updates}    updates    - Updates.
 *
 * @returns {Cli_Commands_DatabaseContent_EditDatabaseTracker_Returns}
 *
 * @since UNRELEASED
 */
async function editDatabaseTracker(configPath: Cli_Commands_DatabaseContent_EditDatabaseTracker_ConfigPath, tracker: Cli_Commands_DatabaseContent_EditDatabaseTracker_Tracker, updates: Cli_Commands_DatabaseContent_EditDatabaseTracker_Updates): Cli_Commands_DatabaseContent_EditDatabaseTracker_Returns {
  const body: Cli_Commands_DatabaseContent_EditDatabaseTracker_Body = Object.fromEntries(Object.entries(updates).filter((entry) => typeof entry[1] !== 'string' || isKeptValue(entry[1]) === false));
  const result: Cli_Commands_DatabaseContent_EditDatabaseTracker_Result = await callWorker(configPath, {
    method: 'PATCH',
    path: `/trackers/${encodeURIComponent(tracker['id'])}`,
    body,
    ifMatch: `"${tracker['etag']}"`,
  });

  if (result['status'] === 412) {
    const current: Cli_Commands_DatabaseContent_EditDatabaseTracker_Current = (await listDatabaseTrackers(configPath)).find((candidate) => candidate['id'] === tracker['id']);

    showCurrentTracker(current);

    return false;
  }

  requireSuccess(result, `Tracker with name "${tracker['name']}" not found.`, `Tracker with name "${String(body['name'] ?? tracker['name'])}" already exists.`, configPath);

  return true;
}

/**
 * CLI - Commands - Database Content - Format Kept Value.
 *
 * The placeholder shown for a stored secret or URL the Worker never returns. Saving it
 * unchanged keeps the stored value.
 *
 * @param {Cli_Commands_DatabaseContent_FormatKeptValue_Hint} hint - Hint.
 *
 * @returns {Cli_Commands_DatabaseContent_FormatKeptValue_Returns}
 *
 * @since UNRELEASED
 */
function formatKeptValue(hint: Cli_Commands_DatabaseContent_FormatKeptValue_Hint): Cli_Commands_DatabaseContent_FormatKeptValue_Returns {
  return (hint === undefined) ? '(unchanged)' : `(unchanged ${hint})`;
}

/**
 * CLI - Commands - Database Content - Get Database Settings.
 *
 * Reads the fallback URL and root page through the Worker's v2 API with the terminal's
 * access token.
 *
 * @param {Cli_Commands_DatabaseContent_GetDatabaseSettings_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Commands_DatabaseContent_GetDatabaseSettings_Returns}
 *
 * @since UNRELEASED
 */
async function getDatabaseSettings(configPath: Cli_Commands_DatabaseContent_GetDatabaseSettings_ConfigPath): Cli_Commands_DatabaseContent_GetDatabaseSettings_Returns {
  const result: Cli_Commands_DatabaseContent_GetDatabaseSettings_Result = await callWorker(configPath, {
    method: 'GET',
    path: '/settings',
  });

  requireSuccess(result, 'The settings were not found.', 'The settings could not be saved.', configPath);

  const body: Cli_Commands_DatabaseContent_GetDatabaseSettings_Body = result['body'];
  const settings: Cli_Commands_DatabaseContent_GetDatabaseSettings_Settings = Reflect.get(Object(body), 'settings');
  const fallbackUrl: Cli_Commands_DatabaseContent_GetDatabaseSettings_FallbackUrl = readField(settings, 'fallback_url');

  return {
    fallback_url: fallbackUrl,
    root_page: Reflect.get(Object(settings), 'root_page') !== false,
  };
}

/**
 * CLI - Commands - Database Content - Is Kept Value.
 *
 * Tells whether a typed value is still the placeholder for a stored secret or URL, so the
 * edit keeps the stored value.
 *
 * @param {Cli_Commands_DatabaseContent_IsKeptValue_Value} value - Value.
 *
 * @returns {Cli_Commands_DatabaseContent_IsKeptValue_Returns}
 *
 * @since UNRELEASED
 */
function isKeptValue(value: Cli_Commands_DatabaseContent_IsKeptValue_Value): Cli_Commands_DatabaseContent_IsKeptValue_Returns {
  return value.startsWith('(unchanged') === true && value.endsWith(')') === true;
}

/**
 * CLI - Commands - Database Content - List Database Links.
 *
 * Reads every link, with its ID and ETag, through the Worker's v2 API. The ETag is sent
 * back as If-Match when the link is changed.
 *
 * @param {Cli_Commands_DatabaseContent_ListDatabaseLinks_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Commands_DatabaseContent_ListDatabaseLinks_Returns}
 *
 * @since UNRELEASED
 */
async function listDatabaseLinks(configPath: Cli_Commands_DatabaseContent_ListDatabaseLinks_ConfigPath): Cli_Commands_DatabaseContent_ListDatabaseLinks_Returns {
  const result: Cli_Commands_DatabaseContent_ListDatabaseLinks_Result = await callWorker(configPath, {
    method: 'GET',
    path: '/links',
  });

  requireSuccess(result, 'The links were not found.', 'The links could not be read.', configPath);

  const body: Cli_Commands_DatabaseContent_ListDatabaseLinks_Body = result['body'];
  const rows: Cli_Commands_DatabaseContent_ListDatabaseLinks_Rows = Reflect.get(Object(body), 'links');

  return (Array.isArray(rows) === true) ? rows.map((row) => toDatabaseLink(row)) : [];
}

/**
 * CLI - Commands - Database Content - List Database Trackers.
 *
 * Reads every tracker, with its ID and ETag, through the Worker's v2 API. Secrets and
 * URLs the Worker keeps to itself come back as the kept-value placeholder.
 *
 * @param {Cli_Commands_DatabaseContent_ListDatabaseTrackers_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Commands_DatabaseContent_ListDatabaseTrackers_Returns}
 *
 * @since UNRELEASED
 */
async function listDatabaseTrackers(configPath: Cli_Commands_DatabaseContent_ListDatabaseTrackers_ConfigPath): Cli_Commands_DatabaseContent_ListDatabaseTrackers_Returns {
  const result: Cli_Commands_DatabaseContent_ListDatabaseTrackers_Result = await callWorker(configPath, {
    method: 'GET',
    path: '/trackers',
  });

  requireSuccess(result, 'The trackers were not found.', 'The trackers could not be read.', configPath);

  const body: Cli_Commands_DatabaseContent_ListDatabaseTrackers_Body = result['body'];
  const rows: Cli_Commands_DatabaseContent_ListDatabaseTrackers_Rows = Reflect.get(Object(body), 'trackers');

  return (Array.isArray(rows) === true) ? rows.map((row) => toDatabaseTracker(row)) : [];
}

/**
 * CLI - Commands - Database Content - Read Field.
 *
 * Reads one string field from a JSON object. Anything that is not an object, or a field
 * that is not a string, gives undefined.
 *
 * @param {Cli_Commands_DatabaseContent_ReadField_Body} body - Body.
 * @param {Cli_Commands_DatabaseContent_ReadField_Name} name - Name.
 *
 * @returns {Cli_Commands_DatabaseContent_ReadField_Returns}
 *
 * @since UNRELEASED
 */
function readField(body: Cli_Commands_DatabaseContent_ReadField_Body, name: Cli_Commands_DatabaseContent_ReadField_Name): Cli_Commands_DatabaseContent_ReadField_Returns {
  const value: Cli_Commands_DatabaseContent_ReadField_Value = (typeof body === 'object' && body !== null) ? Reflect.get(body, name) : undefined;

  return (typeof value === 'string') ? value : undefined;
}

/**
 * CLI - Commands - Database Content - Recover CLI Token.
 *
 * Says why the terminal's access token can't be used. In a terminal it offers a new one;
 * without a terminal, or when the answer is No, the command stops.
 *
 * @param {Cli_Commands_DatabaseContent_RecoverCliToken_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_DatabaseContent_RecoverCliToken_Problem}    problem    - Problem.
 *
 * @returns {Cli_Commands_DatabaseContent_RecoverCliToken_Returns}
 *
 * @since UNRELEASED
 */
async function recoverCliToken(configPath: Cli_Commands_DatabaseContent_RecoverCliToken_ConfigPath, problem: Cli_Commands_DatabaseContent_RecoverCliToken_Problem): Cli_Commands_DatabaseContent_RecoverCliToken_Returns {
  if (isInteractiveTerminal() === false) {
    throw new Error(`${problem} Run the same command in a terminal to create a new one.`);
  }

  Logger.warn(problem);

  const answer: Cli_Commands_DatabaseContent_RecoverCliToken_Answer = await prompts({
    type: 'confirm',
    name: 'create',
    message: 'Create a new access token for this computer?',
    initial: true,
  });

  if (answer['create'] !== true) {
    throw new Error(problem);
  }

  return issueCliToken(configPath, true);
}

/**
 * CLI - Commands - Database Content - Remove Database Link.
 *
 * Removes a link with If-Match. When it changed since it was loaded, nothing is removed:
 * the current values are shown and false is returned.
 *
 * @param {Cli_Commands_DatabaseContent_RemoveDatabaseLink_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_DatabaseContent_RemoveDatabaseLink_Link}       link       - Link.
 *
 * @returns {Cli_Commands_DatabaseContent_RemoveDatabaseLink_Returns}
 *
 * @since UNRELEASED
 */
async function removeDatabaseLink(configPath: Cli_Commands_DatabaseContent_RemoveDatabaseLink_ConfigPath, link: Cli_Commands_DatabaseContent_RemoveDatabaseLink_Link): Cli_Commands_DatabaseContent_RemoveDatabaseLink_Returns {
  const result: Cli_Commands_DatabaseContent_RemoveDatabaseLink_Result = await callWorker(configPath, {
    method: 'DELETE',
    path: `/links/${encodeURIComponent(link['id'])}`,
    ifMatch: `"${link['etag']}"`,
  });

  if (result['status'] === 412) {
    const current: Cli_Commands_DatabaseContent_RemoveDatabaseLink_Current = (await listDatabaseLinks(configPath)).find((candidate) => candidate['id'] === link['id']);

    showCurrentLink(current);

    return false;
  }

  requireSuccess(result, `Link with shortcode "${link['shortcode']}" not found.`, `Link with shortcode "${link['shortcode']}" already exists.`, configPath);

  return true;
}

/**
 * CLI - Commands - Database Content - Remove Database Tracker.
 *
 * Removes a tracker with If-Match. When it changed since it was loaded, nothing is
 * removed: the current values are shown and false is returned.
 *
 * @param {Cli_Commands_DatabaseContent_RemoveDatabaseTracker_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_DatabaseContent_RemoveDatabaseTracker_Tracker}    tracker    - Tracker.
 *
 * @returns {Cli_Commands_DatabaseContent_RemoveDatabaseTracker_Returns}
 *
 * @since UNRELEASED
 */
async function removeDatabaseTracker(configPath: Cli_Commands_DatabaseContent_RemoveDatabaseTracker_ConfigPath, tracker: Cli_Commands_DatabaseContent_RemoveDatabaseTracker_Tracker): Cli_Commands_DatabaseContent_RemoveDatabaseTracker_Returns {
  const result: Cli_Commands_DatabaseContent_RemoveDatabaseTracker_Result = await callWorker(configPath, {
    method: 'DELETE',
    path: `/trackers/${encodeURIComponent(tracker['id'])}`,
    ifMatch: `"${tracker['etag']}"`,
  });

  if (result['status'] === 412) {
    const current: Cli_Commands_DatabaseContent_RemoveDatabaseTracker_Current = (await listDatabaseTrackers(configPath)).find((candidate) => candidate['id'] === tracker['id']);

    showCurrentTracker(current);

    return false;
  }

  requireSuccess(result, `Tracker with name "${tracker['name']}" not found.`, `Tracker with name "${tracker['name']}" already exists.`, configPath);

  return true;
}

/**
 * CLI - Commands - Database Content - Require Success.
 *
 * Throws the terminal's message for a v2 answer that isn't a success. A missing item and
 * a taken shortcode or name use the same wording as Config mode.
 *
 * @param {Cli_Commands_DatabaseContent_RequireSuccess_Result}     result     - Result.
 * @param {Cli_Commands_DatabaseContent_RequireSuccess_Missing}    missing    - Missing.
 * @param {Cli_Commands_DatabaseContent_RequireSuccess_Taken}      taken      - Taken.
 * @param {Cli_Commands_DatabaseContent_RequireSuccess_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Commands_DatabaseContent_RequireSuccess_Returns}
 *
 * @since UNRELEASED
 */
function requireSuccess(result: Cli_Commands_DatabaseContent_RequireSuccess_Result, missing: Cli_Commands_DatabaseContent_RequireSuccess_Missing, taken: Cli_Commands_DatabaseContent_RequireSuccess_Taken, configPath: Cli_Commands_DatabaseContent_RequireSuccess_ConfigPath): Cli_Commands_DatabaseContent_RequireSuccess_Returns {
  if (result['status'] === 404) {
    throw new Error(missing);
  }

  if (
    readField(result['body'], 'error') === 'shortcode_taken'
    || readField(result['body'], 'error') === 'name_taken'
  ) {
    throw new Error(taken);
  }

  if (result['status'] < 200 || result['status'] >= 300) {
    throw new Error(describeWorkerError(result['status'], result['body'], configPath));
  }

  return;
}

/**
 * CLI - Commands - Database Content - Require Worker Reached.
 *
 * Throws when Cloudflare's security rules answered before the Worker, so the request
 * changed nothing, and returns every other answer as it is.
 *
 * @param {Cli_Commands_DatabaseContent_RequireWorkerReached_Result} result - Result.
 *
 * @returns {Cli_Commands_DatabaseContent_RequireWorkerReached_Returns}
 *
 * @since UNRELEASED
 */
function requireWorkerReached(result: Cli_Commands_DatabaseContent_RequireWorkerReached_Result): Cli_Commands_DatabaseContent_RequireWorkerReached_Returns {
  if (result['blocked'] === true) {
    throw new Error('Cloudflare\'s security rules blocked this request before it reached the Worker. If you use a WAF or allow-list rule, allow every path that starts with /__bsl/.');
  }

  return result;
}

/**
 * CLI - Commands - Database Content - Set Database Settings.
 *
 * Changes the fallback URL or root page through the Worker's v2 API. A null fallback URL
 * removes it.
 *
 * @param {Cli_Commands_DatabaseContent_SetDatabaseSettings_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_DatabaseContent_SetDatabaseSettings_Updates}    updates    - Updates.
 *
 * @returns {Cli_Commands_DatabaseContent_SetDatabaseSettings_Returns}
 *
 * @since UNRELEASED
 */
async function setDatabaseSettings(configPath: Cli_Commands_DatabaseContent_SetDatabaseSettings_ConfigPath, updates: Cli_Commands_DatabaseContent_SetDatabaseSettings_Updates): Cli_Commands_DatabaseContent_SetDatabaseSettings_Returns {
  const result: Cli_Commands_DatabaseContent_SetDatabaseSettings_Result = await callWorker(configPath, {
    method: 'PATCH',
    path: '/settings',
    body: {
      ...updates,
    },
  });

  requireSuccess(result, 'The settings were not found.', 'The settings could not be saved.', configPath);

  return;
}

/**
 * CLI - Commands - Database Content - Show Current Link.
 *
 * Says that a link changed since it was opened and prints its current values, or that
 * it was removed.
 *
 * @param {Cli_Commands_DatabaseContent_ShowCurrentLink_Link} link - Link.
 *
 * @returns {Cli_Commands_DatabaseContent_ShowCurrentLink_Returns}
 *
 * @since UNRELEASED
 */
function showCurrentLink(link: Cli_Commands_DatabaseContent_ShowCurrentLink_Link): Cli_Commands_DatabaseContent_ShowCurrentLink_Returns {
  if (link === undefined) {
    Logger.warn('This link was removed since you opened it.');

    return;
  }

  Logger.warn('This link changed since you opened it. Review the latest version below, then save again.');

  process.stdout.write([
    `  Shortcode: ${link['shortcode']}`,
    `  HTTP response code: ${String(link['http_response'])}`,
    `  Redirect URL: ${link['redirect_url']}`,
    '',
  ].join('\n'));

  return;
}

/**
 * CLI - Commands - Database Content - Show Current Tracker.
 *
 * Says that a tracker changed since it was opened and prints its current values, with
 * stored secrets and URLs as placeholders, or that it was removed.
 *
 * @param {Cli_Commands_DatabaseContent_ShowCurrentTracker_Tracker} tracker - Tracker.
 *
 * @returns {Cli_Commands_DatabaseContent_ShowCurrentTracker_Returns}
 *
 * @since UNRELEASED
 */
function showCurrentTracker(tracker: Cli_Commands_DatabaseContent_ShowCurrentTracker_Tracker): Cli_Commands_DatabaseContent_ShowCurrentTracker_Returns {
  if (tracker === undefined) {
    Logger.warn('This tracker was removed since you opened it.');

    return;
  }

  Logger.warn('This tracker changed since you opened it. Review the latest version below, then save again.');

  process.stdout.write(`${Object.entries(tracker)
    .filter((entry) => entry[0] !== 'id' && entry[0] !== 'etag')
    .map((entry) => `  ${entry[0]}: ${String(entry[1])}`)
    .join('\n')}\n`);

  return;
}

/**
 * CLI - Commands - Database Content - Spend Recovery.
 *
 * Uses this command's one chance to make a new access token for this computer. Only a
 * token actually made spends it; one that wasn't made (no terminal, or No) stops anyway.
 *
 * @param {Cli_Commands_DatabaseContent_SpendRecovery_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_DatabaseContent_SpendRecovery_Problem}    problem    - Problem.
 *
 * @returns {Cli_Commands_DatabaseContent_SpendRecovery_Returns}
 *
 * @since UNRELEASED
 */
async function spendRecovery(configPath: Cli_Commands_DatabaseContent_SpendRecovery_ConfigPath, problem: Cli_Commands_DatabaseContent_SpendRecovery_Problem): Cli_Commands_DatabaseContent_SpendRecovery_Returns {
  const token: Cli_Commands_DatabaseContent_SpendRecovery_Token = await recoverCliToken(configPath, problem);

  Reflect.set(recoveryBudget, 'used', true);

  return token;
}

/**
 * CLI - Commands - Database Content - Start Worker Command.
 *
 * Starts a new command for the one-new-token rule: each bsl links or trackers command, and
 * each menu action, may make one new access token for this computer.
 *
 * @returns {Cli_Commands_DatabaseContent_StartWorkerCommand_Returns}
 *
 * @since UNRELEASED
 */
function startWorkerCommand(): Cli_Commands_DatabaseContent_StartWorkerCommand_Returns {
  Reflect.set(recoveryBudget, 'used', false);

  return;
}

/**
 * CLI - Commands - Database Content - To Database Link.
 *
 * Keeps the fields the terminal uses from one v2 link, with its ID and the ETag for the
 * next change.
 *
 * @param {Cli_Commands_DatabaseContent_ToDatabaseLink_Row} row - Row.
 *
 * @returns {Cli_Commands_DatabaseContent_ToDatabaseLink_Returns}
 *
 * @since UNRELEASED
 */
function toDatabaseLink(row: Cli_Commands_DatabaseContent_ToDatabaseLink_Row): Cli_Commands_DatabaseContent_ToDatabaseLink_Returns {
  return {
    id: String(Reflect.get(Object(row), 'id')),
    etag: String(Reflect.get(Object(row), 'etag')),
    shortcode: String(Reflect.get(Object(row), 'shortcode')),
    http_response: Reflect.get(Object(row), 'http_response'),
    redirect_url: String(Reflect.get(Object(row), 'redirect_url')),
  };
}

/**
 * CLI - Commands - Database Content - To Database Tracker.
 *
 * Turns one v2 tracker into the shape the terminal edits. A masked secret or URL that is
 * set becomes the kept-value placeholder; one that isn't set is left out.
 *
 * @param {Cli_Commands_DatabaseContent_ToDatabaseTracker_Row} row - Row.
 *
 * @returns {Cli_Commands_DatabaseContent_ToDatabaseTracker_Returns}
 *
 * @since UNRELEASED
 */
function toDatabaseTracker(row: Cli_Commands_DatabaseContent_ToDatabaseTracker_Row): Cli_Commands_DatabaseContent_ToDatabaseTracker_Returns {
  const tracker: Cli_Commands_DatabaseContent_ToDatabaseTracker_Tracker = {};

  for (const entry of Object.entries(Object(row))) {
    const field: Cli_Commands_DatabaseContent_ToDatabaseTracker_Field = entry[0];
    const value: Cli_Commands_DatabaseContent_ToDatabaseTracker_Value = entry[1];

    if (field === 'position') {
      continue;
    }

    if (typeof value !== 'object' || value === null) {
      Reflect.set(tracker, field, value);

      continue;
    }

    if (Reflect.get(value, 'set') === true) {
      const hint: Cli_Commands_DatabaseContent_ToDatabaseTracker_Hint = readField(value, 'hint');

      Reflect.set(tracker, field, formatKeptValue(hint));
    }
  }

  return tracker as Cli_Commands_DatabaseContent_ToDatabaseTracker_Returns;
}

export {
  addDatabaseLink,
  addDatabaseTracker,
  describeWorkerError,
  editDatabaseLink,
  editDatabaseTracker,
  getDatabaseSettings,
  isKeptValue,
  listDatabaseLinks,
  listDatabaseTrackers,
  removeDatabaseLink,
  removeDatabaseTracker,
  setDatabaseSettings,
  startWorkerCommand,
};
