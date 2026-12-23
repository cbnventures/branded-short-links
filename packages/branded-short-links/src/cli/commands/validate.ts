import { randomAccessKeyPattern, reservedAppPathPattern } from '../../lib/regex.js';
import { configSchema, databaseConfigSchema } from '../../lib/schema.js';
import { loadConfig } from './config-io.js';
import { isDatabaseModeConfig } from './generate.js';

import type {
  Cli_Commands_Validate_GetShortKeyWarnings_ConfigPath,
  Cli_Commands_Validate_GetShortKeyWarnings_ParseResult,
  Cli_Commands_Validate_GetShortKeyWarnings_Returns,
  Cli_Commands_Validate_ReservedAppPathRegex,
  Cli_Commands_Validate_ValidateConfig_AppAccess,
  Cli_Commands_Validate_ValidateConfig_Config,
  Cli_Commands_Validate_ValidateConfig_ConfigPath,
  Cli_Commands_Validate_ValidateConfig_DatabaseNotifierNames,
  Cli_Commands_Validate_ValidateConfig_DatabaseParseResult,
  Cli_Commands_Validate_ValidateConfig_Entry,
  Cli_Commands_Validate_ValidateConfig_Errors,
  Cli_Commands_Validate_ValidateConfig_ExistingNotifierCount,
  Cli_Commands_Validate_ValidateConfig_ExistingShortcodeCount,
  Cli_Commands_Validate_ValidateConfig_ExistingTrackerCount,
  Cli_Commands_Validate_ValidateConfig_ExistingUsernameCount,
  Cli_Commands_Validate_ValidateConfig_Items,
  Cli_Commands_Validate_ValidateConfig_Links,
  Cli_Commands_Validate_ValidateConfig_NewNotifierCount,
  Cli_Commands_Validate_ValidateConfig_NewShortcodeCount,
  Cli_Commands_Validate_ValidateConfig_NewTrackerCount,
  Cli_Commands_Validate_ValidateConfig_NewUsernameCount,
  Cli_Commands_Validate_ValidateConfig_NotifierEntry,
  Cli_Commands_Validate_ValidateConfig_NotifierNameCounts,
  Cli_Commands_Validate_ValidateConfig_Notifiers,
  Cli_Commands_Validate_ValidateConfig_ParseResult,
  Cli_Commands_Validate_ValidateConfig_Raw,
  Cli_Commands_Validate_ValidateConfig_Returns,
  Cli_Commands_Validate_ValidateConfig_Shortcode,
  Cli_Commands_Validate_ValidateConfig_ShortcodeCounts,
  Cli_Commands_Validate_ValidateConfig_TrackerNameCounts,
  Cli_Commands_Validate_ValidateConfig_Trackers,
  Cli_Commands_Validate_ValidateConfig_UsernameCounts,
  Cli_Commands_Validate_ValidateConfig_UsernameEntryValue,
} from '../../types/cli/commands/validate.d.ts';

/**
 * CLI - Commands - Validate - Reserved App Path Regex.
 *
 * Matches /__bsl and every path below it in any letter case, as the Worker does, so
 * a shortcode that the app API would shadow is caught before deploying.
 *
 * @since UNRELEASED
 */
const reservedAppPathRegex: Cli_Commands_Validate_ReservedAppPathRegex = new RegExp(reservedAppPathPattern, 'i');

/**
 * CLI - Commands - Validate - Get Short Key Warnings.
 *
 * One line for each Config-mode access token that still uses a memorable or compact
 * key. Short keys still load; only deploy replaces them, so this never fails a check.
 *
 * @param {Cli_Commands_Validate_GetShortKeyWarnings_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Commands_Validate_GetShortKeyWarnings_Returns}
 *
 * @since UNRELEASED
 */
function getShortKeyWarnings(configPath: Cli_Commands_Validate_GetShortKeyWarnings_ConfigPath): Cli_Commands_Validate_GetShortKeyWarnings_Returns {
  const parseResult: Cli_Commands_Validate_GetShortKeyWarnings_ParseResult = configSchema.safeParse(loadConfig(configPath));

  if (parseResult['success'] === false || parseResult['data']['app_access'] === undefined) {
    return [];
  }

  return parseResult['data']['app_access']['users']
    .filter((user) => randomAccessKeyPattern.test(user['access_key']) === false)
    .map((user) => `Access token ${user['username']} uses an old short key. It will be replaced on the next deploy.`);
}

/**
 * CLI - Commands - Validate - Config.
 *
 * Parses and validates a configuration file against the schema,
 * then checks for duplicate shortcodes, tracker names, and notifier names.
 *
 * @param {Cli_Commands_Validate_ValidateConfig_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Commands_Validate_ValidateConfig_Returns}
 *
 * @since 2.0.0
 */
function validateConfig(configPath: Cli_Commands_Validate_ValidateConfig_ConfigPath): Cli_Commands_Validate_ValidateConfig_Returns {
  const errors: Cli_Commands_Validate_ValidateConfig_Errors = [];
  const raw: Cli_Commands_Validate_ValidateConfig_Raw = loadConfig(configPath);

  // A Database-mode config holds only settings and notifiers; links, trackers, and app access live in D1.
  if (isDatabaseModeConfig(raw) === true) {
    const databaseParseResult: Cli_Commands_Validate_ValidateConfig_DatabaseParseResult = databaseConfigSchema.safeParse(raw);

    if (databaseParseResult['success'] === false) {
      return {
        valid: false,
        errors: databaseParseResult['error']['issues'].map((issue) => issue['message']),
      };
    }

    const databaseNotifierNames: Cli_Commands_Validate_ValidateConfig_DatabaseNotifierNames = databaseParseResult['data']['notifiers'].map((notifier) => notifier['name']);

    for (const notifierName of new Set(databaseNotifierNames)) {
      if (databaseNotifierNames.indexOf(notifierName) !== databaseNotifierNames.lastIndexOf(notifierName)) {
        errors.push(`Duplicate notifier name "${notifierName}" found in notifiers.`);
      }
    }

    return {
      valid: errors['length'] === 0,
      errors,
    };
  }

  const parseResult: Cli_Commands_Validate_ValidateConfig_ParseResult = configSchema.safeParse(raw);

  if (parseResult['success'] === false) {
    for (const issue of parseResult['error']['issues']) {
      errors.push(issue['message']);
    }

    return {
      valid: false,
      errors,
    };
  }

  const config: Cli_Commands_Validate_ValidateConfig_Config = parseResult['data'];
  const shortcodeCounts: Cli_Commands_Validate_ValidateConfig_ShortcodeCounts = new Map<string, number>();

  const links: Cli_Commands_Validate_ValidateConfig_Links = config['links'];
  const items: Cli_Commands_Validate_ValidateConfig_Items = links['items'];

  for (const item of items) {
    const existingShortcodeCount: Cli_Commands_Validate_ValidateConfig_ExistingShortcodeCount = shortcodeCounts.get(item['shortcode']);
    const newShortcodeCount: Cli_Commands_Validate_ValidateConfig_NewShortcodeCount = (existingShortcodeCount ?? 0) + 1;

    shortcodeCounts.set(item['shortcode'], newShortcodeCount);

    if (reservedAppPathRegex.test(item['shortcode']) === true) {
      errors.push(`Shortcodes can't start with /__bsl/. That path is reserved for the app. Rename "${item['shortcode']}".`);
    }
  }

  for (const shortcodeEntry of shortcodeCounts) {
    const shortcode: Cli_Commands_Validate_ValidateConfig_Shortcode = shortcodeEntry as Cli_Commands_Validate_ValidateConfig_Shortcode;

    if (shortcode[1] > 1) {
      errors.push(`Duplicate shortcode "${shortcode[0]}" found in links.`);
    }
  }

  const trackerNameCounts: Cli_Commands_Validate_ValidateConfig_TrackerNameCounts = new Map<string, number>();

  const trackers: Cli_Commands_Validate_ValidateConfig_Trackers = config['trackers'];

  for (const tracker of trackers) {
    const existingTrackerCount: Cli_Commands_Validate_ValidateConfig_ExistingTrackerCount = trackerNameCounts.get(tracker['name']);
    const newTrackerCount: Cli_Commands_Validate_ValidateConfig_NewTrackerCount = (existingTrackerCount ?? 0) + 1;

    trackerNameCounts.set(tracker['name'], newTrackerCount);
  }

  for (const trackerEntry of trackerNameCounts) {
    const entry: Cli_Commands_Validate_ValidateConfig_Entry = trackerEntry as Cli_Commands_Validate_ValidateConfig_Entry;

    if (entry[1] > 1) {
      errors.push(`Duplicate tracker name "${entry[0]}" found in trackers.`);
    }
  }

  const notifierNameCounts: Cli_Commands_Validate_ValidateConfig_NotifierNameCounts = new Map<string, number>();
  const notifiers: Cli_Commands_Validate_ValidateConfig_Notifiers = config['notifiers'] ?? [];

  for (const notifier of notifiers) {
    const existingNotifierCount: Cli_Commands_Validate_ValidateConfig_ExistingNotifierCount = notifierNameCounts.get(notifier['name']);
    const newNotifierCount: Cli_Commands_Validate_ValidateConfig_NewNotifierCount = (existingNotifierCount ?? 0) + 1;

    notifierNameCounts.set(notifier['name'], newNotifierCount);
  }

  for (const notifierEntryValue of notifierNameCounts) {
    const notifierEntry: Cli_Commands_Validate_ValidateConfig_NotifierEntry = notifierEntryValue as Cli_Commands_Validate_ValidateConfig_NotifierEntry;

    if (notifierEntry[1] > 1) {
      errors.push(`Duplicate notifier name "${notifierEntry[0]}" found in notifiers.`);
    }
  }

  const appAccess: Cli_Commands_Validate_ValidateConfig_AppAccess = config['app_access'];
  const usernameCounts: Cli_Commands_Validate_ValidateConfig_UsernameCounts = new Map<string, number>();

  if (appAccess !== undefined) {
    for (const user of appAccess['users']) {
      const existingUsernameCount: Cli_Commands_Validate_ValidateConfig_ExistingUsernameCount = usernameCounts.get(user['username']);
      const newUsernameCount: Cli_Commands_Validate_ValidateConfig_NewUsernameCount = (existingUsernameCount ?? 0) + 1;

      usernameCounts.set(user['username'], newUsernameCount);
    }
  }

  for (const usernameEntry of usernameCounts) {
    const usernameEntryValue: Cli_Commands_Validate_ValidateConfig_UsernameEntryValue = usernameEntry as Cli_Commands_Validate_ValidateConfig_UsernameEntryValue;

    if (usernameEntryValue[1] > 1) {
      errors.push(`Duplicate app access username "${usernameEntryValue[0]}" found.`);
    }
  }

  return {
    valid: errors['length'] === 0,
    errors,
  };
}

export {
  getShortKeyWarnings,
  validateConfig,
};
