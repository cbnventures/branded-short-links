import { Logger } from '@cbnventures/nova/toolkit';

import { shortcodePattern } from '../../lib/regex.js';
import { trackerSchema } from '../../lib/schema.js';
import {
  addMenuLink,
  editMenuLink,
  editMenuTracker,
  listMenuLinks,
  listMenuTrackers,
  removedNote,
  removeMenuLink,
  removeMenuTracker,
  saveMenuTracker,
} from '../menu/content-store.js';
import { readLinkStorage } from '../menu/database.js';
import { writeConfigBackup } from './config-io.js';
import { startWorkerCommand } from './database-content.js';

import type {
  Cli_Commands_ContentCommands_BackUpConfig_ConfigPath,
  Cli_Commands_ContentCommands_BackUpConfig_Returns,
  Cli_Commands_ContentCommands_CheckField_Flag,
  Cli_Commands_ContentCommands_CheckField_Returns,
  Cli_Commands_ContentCommands_CheckField_Rule,
  Cli_Commands_ContentCommands_CheckField_Value,
  Cli_Commands_ContentCommands_CheckRedirectUrl_Returns,
  Cli_Commands_ContentCommands_CheckRedirectUrl_Value,
  Cli_Commands_ContentCommands_CheckShortcode_Returns,
  Cli_Commands_ContentCommands_CheckShortcode_Value,
  Cli_Commands_ContentCommands_FindLink_ConfigPath,
  Cli_Commands_ContentCommands_FindLink_Found,
  Cli_Commands_ContentCommands_FindLink_Returns,
  Cli_Commands_ContentCommands_FindLink_Shortcode,
  Cli_Commands_ContentCommands_FindTracker_ConfigPath,
  Cli_Commands_ContentCommands_FindTracker_Found,
  Cli_Commands_ContentCommands_FindTracker_Name,
  Cli_Commands_ContentCommands_FindTracker_Returns,
  Cli_Commands_ContentCommands_HttpResponses,
  Cli_Commands_ContentCommands_IsUrl_Returns,
  Cli_Commands_ContentCommands_IsUrl_Value,
  Cli_Commands_ContentCommands_ParseHttpResponse_Code,
  Cli_Commands_ContentCommands_ParseHttpResponse_Returns,
  Cli_Commands_ContentCommands_ParseHttpResponse_Value,
  Cli_Commands_ContentCommands_ReadTrackerFields_AllFlags,
  Cli_Commands_ContentCommands_ReadTrackerFields_Checked,
  Cli_Commands_ContentCommands_ReadTrackerFields_Fields,
  Cli_Commands_ContentCommands_ReadTrackerFields_Flag,
  Cli_Commands_ContentCommands_ReadTrackerFields_Options,
  Cli_Commands_ContentCommands_ReadTrackerFields_Required,
  Cli_Commands_ContentCommands_ReadTrackerFields_Returns,
  Cli_Commands_ContentCommands_ReadTrackerFields_Rule,
  Cli_Commands_ContentCommands_ReadTrackerFields_Rules,
  Cli_Commands_ContentCommands_ReadTrackerFields_Type,
  Cli_Commands_ContentCommands_ReadTrackerFields_Value,
  Cli_Commands_ContentCommands_ReportSaved_ConfigPath,
  Cli_Commands_ContentCommands_ReportSaved_Message,
  Cli_Commands_ContentCommands_ReportSaved_Returns,
  Cli_Commands_ContentCommands_ReportSaved_Saved,
  Cli_Commands_ContentCommands_RequireTrackerType_Returns,
  Cli_Commands_ContentCommands_RequireTrackerType_Type,
  Cli_Commands_ContentCommands_RequireTrackerType_Value,
  Cli_Commands_ContentCommands_RunLinksAdd_CheckedShortcode,
  Cli_Commands_ContentCommands_RunLinksAdd_ConfigPath,
  Cli_Commands_ContentCommands_RunLinksAdd_HttpResponse,
  Cli_Commands_ContentCommands_RunLinksAdd_Options,
  Cli_Commands_ContentCommands_RunLinksAdd_RedirectUrl,
  Cli_Commands_ContentCommands_RunLinksAdd_Returns,
  Cli_Commands_ContentCommands_RunLinksAdd_Shortcode,
  Cli_Commands_ContentCommands_RunLinksEdit_ConfigPath,
  Cli_Commands_ContentCommands_RunLinksEdit_Current,
  Cli_Commands_ContentCommands_RunLinksEdit_Options,
  Cli_Commands_ContentCommands_RunLinksEdit_Returns,
  Cli_Commands_ContentCommands_RunLinksEdit_Saved,
  Cli_Commands_ContentCommands_RunLinksEdit_Shortcode,
  Cli_Commands_ContentCommands_RunLinksEdit_Updates,
  Cli_Commands_ContentCommands_RunLinksRemove_ConfigPath,
  Cli_Commands_ContentCommands_RunLinksRemove_Current,
  Cli_Commands_ContentCommands_RunLinksRemove_Returns,
  Cli_Commands_ContentCommands_RunLinksRemove_Saved,
  Cli_Commands_ContentCommands_RunLinksRemove_Shortcode,
  Cli_Commands_ContentCommands_RunTrackersAdd_ConfigPath,
  Cli_Commands_ContentCommands_RunTrackersAdd_Fields,
  Cli_Commands_ContentCommands_RunTrackersAdd_Name,
  Cli_Commands_ContentCommands_RunTrackersAdd_Options,
  Cli_Commands_ContentCommands_RunTrackersAdd_Returns,
  Cli_Commands_ContentCommands_RunTrackersAdd_Type,
  Cli_Commands_ContentCommands_RunTrackersEdit_ConfigPath,
  Cli_Commands_ContentCommands_RunTrackersEdit_Current,
  Cli_Commands_ContentCommands_RunTrackersEdit_Fields,
  Cli_Commands_ContentCommands_RunTrackersEdit_Name,
  Cli_Commands_ContentCommands_RunTrackersEdit_NewType,
  Cli_Commands_ContentCommands_RunTrackersEdit_Options,
  Cli_Commands_ContentCommands_RunTrackersEdit_Returns,
  Cli_Commands_ContentCommands_RunTrackersEdit_Saved,
  Cli_Commands_ContentCommands_RunTrackersEdit_Updates,
  Cli_Commands_ContentCommands_RunTrackersRemove_ConfigPath,
  Cli_Commands_ContentCommands_RunTrackersRemove_Current,
  Cli_Commands_ContentCommands_RunTrackersRemove_Name,
  Cli_Commands_ContentCommands_RunTrackersRemove_Returns,
  Cli_Commands_ContentCommands_RunTrackersRemove_Saved,
  Cli_Commands_ContentCommands_TrackerFieldRules,
  Cli_Commands_ContentCommands_TrackerTypes,
} from '../../types/cli/commands/content-commands.d.ts';

/**
 * CLI - Commands - Content Commands - HTTP Responses.
 *
 * The redirect codes a link can use, in the order the menu lists them. A new link uses the
 * first one, 301, when --http-response is left out, as the menu preselects it.
 *
 * @since UNRELEASED
 */
const httpResponses: Cli_Commands_ContentCommands_HttpResponses = [
  301,
  302,
  303,
  307,
  308,
];

/**
 * CLI - Commands - Content Commands - Tracker Field Rules.
 *
 * The fields each tracker type takes, with the check and message the menu uses for each.
 * A field's option is its name in kebab case, for example --measurement-id.
 *
 * @since UNRELEASED
 */
const trackerFieldRules: Cli_Commands_ContentCommands_TrackerFieldRules = {
  'ga4': [
    {
      field: 'measurement_id',
      option: 'measurementId',
      flag: '--measurement-id',
      rule: 'required',
      missing: 'Measurement ID is required',
    },
    {
      field: 'api_secret',
      option: 'apiSecret',
      flag: '--api-secret',
      rule: 'required',
      missing: 'API Secret is required',
    },
  ],
  'facebook': [{
    field: 'pixel_id',
    option: 'pixelId',
    flag: '--pixel-id',
    rule: 'required',
    missing: 'Pixel ID is required',
  }],
  'ntfy': [
    {
      field: 'server',
      option: 'server',
      flag: '--server',
      rule: 'https',
      missing: 'Server URL is required',
    },
    {
      field: 'topic',
      option: 'topic',
      flag: '--topic',
      rule: 'required',
      missing: 'Topic is required',
    },
    {
      field: 'token',
      option: 'token',
      flag: '--token',
      rule: 'ntfy-token',
      missing: 'Token must start with tk_',
    },
  ],
  'ntfy-reverse-proxy': [
    {
      field: 'url',
      option: 'url',
      flag: '--url',
      rule: 'https',
      missing: 'URL is required',
    },
    {
      field: 'token',
      option: 'token',
      flag: '--token',
      rule: 'optional',
      missing: '',
    },
  ],
  'plain-text': [
    {
      field: 'url',
      option: 'url',
      flag: '--url',
      rule: 'https',
      missing: 'URL is required',
    },
    {
      field: 'token',
      option: 'token',
      flag: '--token',
      rule: 'optional',
      missing: '',
    },
  ],
  'posthog': [
    {
      field: 'host',
      option: 'host',
      flag: '--host',
      rule: 'https',
      missing: 'Host URL is required',
    },
    {
      field: 'api_key',
      option: 'apiKey',
      flag: '--api-key',
      rule: 'required',
      missing: 'API Key is required',
    },
  ],
};

/**
 * CLI - Commands - Content Commands - Tracker Types.
 *
 * Every tracker type, in the order the menu lists them. --type takes one of these, and
 * its error lists them all.
 *
 * @since UNRELEASED
 */
const trackerTypes: Cli_Commands_ContentCommands_TrackerTypes = [
  'ga4',
  'facebook',
  'ntfy',
  'ntfy-reverse-proxy',
  'plain-text',
  'posthog',
];

/**
 * CLI - Commands - Content Commands - Back Up Config.
 *
 * In Config mode, copies config.json to a backup readable only by its owner before a
 * change. Database mode changes the Worker, so config.json stays as it is.
 *
 * @param {Cli_Commands_ContentCommands_BackUpConfig_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Commands_ContentCommands_BackUpConfig_Returns}
 *
 * @since UNRELEASED
 */
function backUpConfig(configPath: Cli_Commands_ContentCommands_BackUpConfig_ConfigPath): Cli_Commands_ContentCommands_BackUpConfig_Returns {
  if (readLinkStorage(configPath) !== 'database') {
    writeConfigBackup(configPath);
  }

  return;
}

/**
 * CLI - Commands - Content Commands - Check Field.
 *
 * Checks one tracker value the way the menu does, and stops with the menu's message and
 * the option to fix. An empty optional value is left out.
 *
 * @param {Cli_Commands_ContentCommands_CheckField_Value} value - Value.
 * @param {Cli_Commands_ContentCommands_CheckField_Rule}  rule  - Rule.
 * @param {Cli_Commands_ContentCommands_CheckField_Flag}  flag  - Flag.
 *
 * @returns {Cli_Commands_ContentCommands_CheckField_Returns}
 *
 * @since UNRELEASED
 */
function checkField(value: Cli_Commands_ContentCommands_CheckField_Value, rule: Cli_Commands_ContentCommands_CheckField_Rule, flag: Cli_Commands_ContentCommands_CheckField_Flag): Cli_Commands_ContentCommands_CheckField_Returns {
  if (rule['rule'] === 'optional') {
    return (value.trim() === '') ? undefined : value;
  }

  if (rule['rule'] === 'required' && value.trim() === '') {
    throw new Error(`${rule['missing']} (${flag}).`);
  }

  if (rule['rule'] === 'ntfy-token' && value.startsWith('tk_') === false) {
    throw new Error(`Token must start with tk_ (${flag}).`);
  }

  if (rule['rule'] === 'https') {
    if (value.startsWith('https://') === false) {
      throw new Error(`URL must start with https:// (${flag}).`);
    }

    if (isUrl(value) === false) {
      throw new Error(`Invalid URL (${flag}).`);
    }
  }

  return value;
}

/**
 * CLI - Commands - Content Commands - Check Redirect URL.
 *
 * Checks --redirect-url the way the menu checks the Redirect URL answer, and stops with
 * its message when it is missing or not a URL.
 *
 * @param {Cli_Commands_ContentCommands_CheckRedirectUrl_Value} value - Value.
 *
 * @returns {Cli_Commands_ContentCommands_CheckRedirectUrl_Returns}
 *
 * @since UNRELEASED
 */
function checkRedirectUrl(value: Cli_Commands_ContentCommands_CheckRedirectUrl_Value): Cli_Commands_ContentCommands_CheckRedirectUrl_Returns {
  if (value === undefined || value.trim() === '') {
    throw new Error('Redirect URL is required (--redirect-url).');
  }

  if (isUrl(value) === false) {
    throw new Error('Invalid URL (--redirect-url).');
  }

  return value;
}

/**
 * CLI - Commands - Content Commands - Check Shortcode.
 *
 * Checks a shortcode the way the menu does, and stops with its message when it is empty
 * or isn't a URL path.
 *
 * @param {Cli_Commands_ContentCommands_CheckShortcode_Value} value - Value.
 *
 * @returns {Cli_Commands_ContentCommands_CheckShortcode_Returns}
 *
 * @since UNRELEASED
 */
function checkShortcode(value: Cli_Commands_ContentCommands_CheckShortcode_Value): Cli_Commands_ContentCommands_CheckShortcode_Returns {
  if (value.trim() === '') {
    throw new Error('Shortcode is required');
  }

  if (shortcodePattern.test(value) === false) {
    throw new Error('Use a URL path with letters, numbers, hyphens, underscores, periods, tildes, and single slash separators');
  }

  return value;
}

/**
 * CLI - Commands - Content Commands - Find Link.
 *
 * Reads the link with a shortcode from config.json or the live Worker, with its ID and
 * ETag in Database mode, and stops with the Config-mode wording when there is none.
 *
 * @param {Cli_Commands_ContentCommands_FindLink_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_ContentCommands_FindLink_Shortcode}  shortcode  - Shortcode.
 *
 * @returns {Cli_Commands_ContentCommands_FindLink_Returns}
 *
 * @since UNRELEASED
 */
async function findLink(configPath: Cli_Commands_ContentCommands_FindLink_ConfigPath, shortcode: Cli_Commands_ContentCommands_FindLink_Shortcode): Cli_Commands_ContentCommands_FindLink_Returns {
  const found: Cli_Commands_ContentCommands_FindLink_Found = (await listMenuLinks(configPath)).find((link) => link['shortcode'] === shortcode);

  if (found === undefined) {
    throw new Error(`Link with shortcode "${shortcode}" not found.`);
  }

  return found;
}

/**
 * CLI - Commands - Content Commands - Find Tracker.
 *
 * Reads the tracker with a name from config.json or the live Worker, with its ID and ETag
 * in Database mode, and stops with the Config-mode wording when there is none.
 *
 * @param {Cli_Commands_ContentCommands_FindTracker_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_ContentCommands_FindTracker_Name}       name       - Name.
 *
 * @returns {Cli_Commands_ContentCommands_FindTracker_Returns}
 *
 * @since UNRELEASED
 */
async function findTracker(configPath: Cli_Commands_ContentCommands_FindTracker_ConfigPath, name: Cli_Commands_ContentCommands_FindTracker_Name): Cli_Commands_ContentCommands_FindTracker_Returns {
  const found: Cli_Commands_ContentCommands_FindTracker_Found = (await listMenuTrackers(configPath)).find((tracker) => tracker['name'] === name);

  if (found === undefined) {
    throw new Error(`Tracker with name "${name}" not found.`);
  }

  return found;
}

/**
 * CLI - Commands - Content Commands - Is URL.
 *
 * Tells whether a value parses as a URL, the same test the menu's URL prompts use before
 * they accept an answer.
 *
 * @param {Cli_Commands_ContentCommands_IsUrl_Value} value - Value.
 *
 * @returns {Cli_Commands_ContentCommands_IsUrl_Returns}
 *
 * @since UNRELEASED
 */
function isUrl(value: Cli_Commands_ContentCommands_IsUrl_Value): Cli_Commands_ContentCommands_IsUrl_Returns {
  return URL.canParse(value);
}

/**
 * CLI - Commands - Content Commands - Parse HTTP Response.
 *
 * Reads --http-response as one of the menu's redirect codes, and stops with the list when
 * it is anything else.
 *
 * @param {Cli_Commands_ContentCommands_ParseHttpResponse_Value} value - Value.
 *
 * @returns {Cli_Commands_ContentCommands_ParseHttpResponse_Returns}
 *
 * @since UNRELEASED
 */
function parseHttpResponse(value: Cli_Commands_ContentCommands_ParseHttpResponse_Value): Cli_Commands_ContentCommands_ParseHttpResponse_Returns {
  const code: Cli_Commands_ContentCommands_ParseHttpResponse_Code = httpResponses.find((candidate) => String(candidate) === value.trim());

  if (code === undefined) {
    throw new Error('HTTP response code must be 301, 302, 303, 307, or 308 (--http-response).');
  }

  return code;
}

/**
 * CLI - Commands - Content Commands - Read Tracker Fields.
 *
 * Reads a tracker type's fields from their options, checked the way the menu checks them.
 * With required set, every field the type needs must be given; an option for another type
 * stops the command.
 *
 * @param {Cli_Commands_ContentCommands_ReadTrackerFields_Type}     type     - Type.
 * @param {Cli_Commands_ContentCommands_ReadTrackerFields_Options}  options  - Options.
 * @param {Cli_Commands_ContentCommands_ReadTrackerFields_Required} required - Required.
 *
 * @returns {Cli_Commands_ContentCommands_ReadTrackerFields_Returns}
 *
 * @since UNRELEASED
 */
function readTrackerFields(type: Cli_Commands_ContentCommands_ReadTrackerFields_Type, options: Cli_Commands_ContentCommands_ReadTrackerFields_Options, required: Cli_Commands_ContentCommands_ReadTrackerFields_Required): Cli_Commands_ContentCommands_ReadTrackerFields_Returns {
  const rules: Cli_Commands_ContentCommands_ReadTrackerFields_Rules = trackerFieldRules[type];
  const fields: Cli_Commands_ContentCommands_ReadTrackerFields_Fields = {};
  const allFlags: Cli_Commands_ContentCommands_ReadTrackerFields_AllFlags = Object.fromEntries(Object.values(trackerFieldRules).flat().map((candidate) => [
    candidate['option'],
    candidate['flag'],
  ]));

  for (const option of Object.keys(options)) {
    if (option === 'type' || options[option] === undefined) {
      continue;
    }

    const rule: Cli_Commands_ContentCommands_ReadTrackerFields_Rule = rules.find((candidate) => candidate['option'] === option);

    if (rule === undefined) {
      const flag: Cli_Commands_ContentCommands_ReadTrackerFields_Flag = allFlags[option] ?? `--${option}`;

      throw new Error(`${flag} doesn't apply to ${type} trackers.`);
    }
  }

  for (const rule of rules) {
    const value: Cli_Commands_ContentCommands_ReadTrackerFields_Value = options[rule['option']];

    if (value === undefined) {
      if (required === true && rule['rule'] !== 'optional') {
        throw new Error(`${rule['missing']} (${rule['flag']}).`);
      }

      continue;
    }

    const checked: Cli_Commands_ContentCommands_ReadTrackerFields_Checked = checkField(value, rule, rule['flag']);

    if (checked !== undefined) {
      Reflect.set(fields, rule['field'], checked);
    }
  }

  return fields;
}

/**
 * CLI - Commands - Content Commands - Report Saved.
 *
 * Logs what changed, with the deploy reminder in Config mode. A change the Worker refused
 * because the item changed since it was read was already explained, so it only exits 1.
 *
 * @param {Cli_Commands_ContentCommands_ReportSaved_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_ContentCommands_ReportSaved_Saved}      saved      - Saved.
 * @param {Cli_Commands_ContentCommands_ReportSaved_Message}    message    - Message.
 *
 * @returns {Cli_Commands_ContentCommands_ReportSaved_Returns}
 *
 * @since UNRELEASED
 */
function reportSaved(configPath: Cli_Commands_ContentCommands_ReportSaved_ConfigPath, saved: Cli_Commands_ContentCommands_ReportSaved_Saved, message: Cli_Commands_ContentCommands_ReportSaved_Message): Cli_Commands_ContentCommands_ReportSaved_Returns {
  if (saved === false) {
    process.exitCode = 1;

    return;
  }

  Logger.info(`${message}${removedNote(configPath)}`);

  return;
}

/**
 * CLI - Commands - Content Commands - Require Tracker Type.
 *
 * Reads --type as one of the tracker types, and stops with the list when it is missing or
 * anything else.
 *
 * @param {Cli_Commands_ContentCommands_RequireTrackerType_Value} value - Value.
 *
 * @returns {Cli_Commands_ContentCommands_RequireTrackerType_Returns}
 *
 * @since UNRELEASED
 */
function requireTrackerType(value: Cli_Commands_ContentCommands_RequireTrackerType_Value): Cli_Commands_ContentCommands_RequireTrackerType_Returns {
  const type: Cli_Commands_ContentCommands_RequireTrackerType_Type = trackerTypes.find((candidate) => candidate === value);

  if (type === undefined) {
    throw new Error(`Tracker type must be one of: ${trackerTypes.join(', ')} (--type).`);
  }

  return type;
}

/**
 * CLI - Commands - Content Commands - Run Links Add.
 *
 * bsl links add: adds a link to config.json, after a backup, or to the live Worker in
 * Database mode. Every value comes from options, so it never asks anything.
 *
 * @param {Cli_Commands_ContentCommands_RunLinksAdd_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_ContentCommands_RunLinksAdd_Shortcode}  shortcode  - Shortcode.
 * @param {Cli_Commands_ContentCommands_RunLinksAdd_Options}    options    - Options.
 *
 * @returns {Cli_Commands_ContentCommands_RunLinksAdd_Returns}
 *
 * @since UNRELEASED
 */
async function runLinksAdd(configPath: Cli_Commands_ContentCommands_RunLinksAdd_ConfigPath, shortcode: Cli_Commands_ContentCommands_RunLinksAdd_Shortcode, options: Cli_Commands_ContentCommands_RunLinksAdd_Options): Cli_Commands_ContentCommands_RunLinksAdd_Returns {
  startWorkerCommand();

  const checkedShortcode: Cli_Commands_ContentCommands_RunLinksAdd_CheckedShortcode = checkShortcode(shortcode);
  const redirectUrl: Cli_Commands_ContentCommands_RunLinksAdd_RedirectUrl = checkRedirectUrl(options['redirectUrl']);
  const httpResponse: Cli_Commands_ContentCommands_RunLinksAdd_HttpResponse = (options['httpResponse'] === undefined) ? 301 : parseHttpResponse(options['httpResponse']);

  backUpConfig(configPath);

  await addMenuLink(configPath, {
    shortcode: checkedShortcode,
    http_response: httpResponse,
    redirect_url: redirectUrl,
  });

  reportSaved(configPath, true, `Link "${checkedShortcode}" added.`);

  return;
}

/**
 * CLI - Commands - Content Commands - Run Links Edit.
 *
 * bsl links edit: changes a link's redirect URL or HTTP response code. In Database mode the
 * change carries the link's ETag, so a link changed elsewhere since it was read is kept.
 *
 * @param {Cli_Commands_ContentCommands_RunLinksEdit_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_ContentCommands_RunLinksEdit_Shortcode}  shortcode  - Shortcode.
 * @param {Cli_Commands_ContentCommands_RunLinksEdit_Options}    options    - Options.
 *
 * @returns {Cli_Commands_ContentCommands_RunLinksEdit_Returns}
 *
 * @since UNRELEASED
 */
async function runLinksEdit(configPath: Cli_Commands_ContentCommands_RunLinksEdit_ConfigPath, shortcode: Cli_Commands_ContentCommands_RunLinksEdit_Shortcode, options: Cli_Commands_ContentCommands_RunLinksEdit_Options): Cli_Commands_ContentCommands_RunLinksEdit_Returns {
  startWorkerCommand();

  if (options['redirectUrl'] === undefined && options['httpResponse'] === undefined) {
    throw new Error('Nothing to change. Add --redirect-url or --http-response.');
  }

  const updates: Cli_Commands_ContentCommands_RunLinksEdit_Updates = {
    ...((options['redirectUrl'] === undefined) ? {} : { redirect_url: checkRedirectUrl(options['redirectUrl']) }),
    ...((options['httpResponse'] === undefined) ? {} : { http_response: parseHttpResponse(options['httpResponse']) }),
  };
  const current: Cli_Commands_ContentCommands_RunLinksEdit_Current = await findLink(configPath, shortcode);

  backUpConfig(configPath);

  const saved: Cli_Commands_ContentCommands_RunLinksEdit_Saved = await editMenuLink(configPath, current, updates);

  reportSaved(configPath, saved, `Link "${shortcode}" updated.`);

  return;
}

/**
 * CLI - Commands - Content Commands - Run Links Remove.
 *
 * bsl links remove: removes a link from config.json, after a backup, or from the live
 * Worker. A link changed elsewhere since it was read is kept, and the command exits 1.
 *
 * @param {Cli_Commands_ContentCommands_RunLinksRemove_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_ContentCommands_RunLinksRemove_Shortcode}  shortcode  - Shortcode.
 *
 * @returns {Cli_Commands_ContentCommands_RunLinksRemove_Returns}
 *
 * @since UNRELEASED
 */
async function runLinksRemove(configPath: Cli_Commands_ContentCommands_RunLinksRemove_ConfigPath, shortcode: Cli_Commands_ContentCommands_RunLinksRemove_Shortcode): Cli_Commands_ContentCommands_RunLinksRemove_Returns {
  startWorkerCommand();

  const current: Cli_Commands_ContentCommands_RunLinksRemove_Current = await findLink(configPath, shortcode);

  backUpConfig(configPath);

  const saved: Cli_Commands_ContentCommands_RunLinksRemove_Saved = await removeMenuLink(configPath, current);

  reportSaved(configPath, saved, `Link "${shortcode}" removed.`);

  return;
}

/**
 * CLI - Commands - Content Commands - Run Trackers Add.
 *
 * bsl trackers add: adds a tracker of --type with every field it needs from options, to
 * config.json after a backup, or to the live Worker in Database mode.
 *
 * @param {Cli_Commands_ContentCommands_RunTrackersAdd_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_ContentCommands_RunTrackersAdd_Name}       name       - Name.
 * @param {Cli_Commands_ContentCommands_RunTrackersAdd_Options}    options    - Options.
 *
 * @returns {Cli_Commands_ContentCommands_RunTrackersAdd_Returns}
 *
 * @since UNRELEASED
 */
async function runTrackersAdd(configPath: Cli_Commands_ContentCommands_RunTrackersAdd_ConfigPath, name: Cli_Commands_ContentCommands_RunTrackersAdd_Name, options: Cli_Commands_ContentCommands_RunTrackersAdd_Options): Cli_Commands_ContentCommands_RunTrackersAdd_Returns {
  startWorkerCommand();

  if (name.trim() === '') {
    throw new Error('Name is required');
  }

  const type: Cli_Commands_ContentCommands_RunTrackersAdd_Type = requireTrackerType(options['type']);
  const fields: Cli_Commands_ContentCommands_RunTrackersAdd_Fields = readTrackerFields(type, options, true);

  backUpConfig(configPath);

  await saveMenuTracker(configPath, trackerSchema.parse({
    type,
    name,
    ...fields,
  }));

  reportSaved(configPath, true, `Tracker "${name}" added.`);

  return;
}

/**
 * CLI - Commands - Content Commands - Run Trackers Edit.
 *
 * bsl trackers edit: changes the fields given as options and keeps the rest, secrets
 * included. A new --type starts from empty fields, so every field it needs must be given.
 *
 * @param {Cli_Commands_ContentCommands_RunTrackersEdit_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_ContentCommands_RunTrackersEdit_Name}       name       - Name.
 * @param {Cli_Commands_ContentCommands_RunTrackersEdit_Options}    options    - Options.
 *
 * @returns {Cli_Commands_ContentCommands_RunTrackersEdit_Returns}
 *
 * @since UNRELEASED
 */
async function runTrackersEdit(configPath: Cli_Commands_ContentCommands_RunTrackersEdit_ConfigPath, name: Cli_Commands_ContentCommands_RunTrackersEdit_Name, options: Cli_Commands_ContentCommands_RunTrackersEdit_Options): Cli_Commands_ContentCommands_RunTrackersEdit_Returns {
  startWorkerCommand();

  if (Object.values(options).every((value) => value === undefined) === true) {
    throw new Error('Nothing to change. Add --type or an option for each field to change.');
  }

  const current: Cli_Commands_ContentCommands_RunTrackersEdit_Current = await findTracker(configPath, name);
  const newType: Cli_Commands_ContentCommands_RunTrackersEdit_NewType = (options['type'] === undefined) ? current['type'] : requireTrackerType(options['type']);
  let saved: Cli_Commands_ContentCommands_RunTrackersEdit_Saved = false;

  if (newType !== current['type']) {
    const fields: Cli_Commands_ContentCommands_RunTrackersEdit_Fields = readTrackerFields(newType, options, true);

    backUpConfig(configPath);

    saved = await saveMenuTracker(configPath, trackerSchema.parse({
      type: newType,
      name,
      ...fields,
    }), current);
  } else {
    const updates: Cli_Commands_ContentCommands_RunTrackersEdit_Updates = readTrackerFields(newType, options, false);

    // Config mode holds every value, so the whole tracker is checked before it is saved.
    if (readLinkStorage(configPath) !== 'database') {
      trackerSchema.parse({
        ...current,
        ...updates,
      });
    }

    backUpConfig(configPath);

    saved = await editMenuTracker(configPath, current, updates);
  }

  reportSaved(configPath, saved, `Tracker "${name}" updated.`);

  return;
}

/**
 * CLI - Commands - Content Commands - Run Trackers Remove.
 *
 * bsl trackers remove: removes a tracker from config.json, after a backup, or from the
 * live Worker. One changed elsewhere since it was read is kept, and the command exits 1.
 *
 * @param {Cli_Commands_ContentCommands_RunTrackersRemove_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_ContentCommands_RunTrackersRemove_Name}       name       - Name.
 *
 * @returns {Cli_Commands_ContentCommands_RunTrackersRemove_Returns}
 *
 * @since UNRELEASED
 */
async function runTrackersRemove(configPath: Cli_Commands_ContentCommands_RunTrackersRemove_ConfigPath, name: Cli_Commands_ContentCommands_RunTrackersRemove_Name): Cli_Commands_ContentCommands_RunTrackersRemove_Returns {
  startWorkerCommand();

  const current: Cli_Commands_ContentCommands_RunTrackersRemove_Current = await findTracker(configPath, name);

  backUpConfig(configPath);

  const saved: Cli_Commands_ContentCommands_RunTrackersRemove_Saved = await removeMenuTracker(configPath, current);

  reportSaved(configPath, saved, `Tracker "${name}" removed.`);

  return;
}

export {
  runLinksAdd,
  runLinksEdit,
  runLinksRemove,
  runTrackersAdd,
  runTrackersEdit,
  runTrackersRemove,
};
