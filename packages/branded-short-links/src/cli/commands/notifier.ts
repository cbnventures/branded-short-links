import { buildTestNotification, NOTIFICATION_TIMEOUT_MILLISECONDS } from '../../lib/notification.js';
import { Runner as NotifierRegistry } from '../../lib/notifiers/registry.js';
import {
  configSchema,
  databaseConfigSchema,
  notifierSchema,
} from '../../lib/schema.js';
import {
  loadConfig,
  saveConfig,
  saveDatabaseConfig,
} from './config-io.js';
import { isDatabaseModeConfig } from './generate.js';

import type {
  Cli_Commands_Notifier_AddNotifier_Config,
  Cli_Commands_Notifier_AddNotifier_ConfigPath,
  Cli_Commands_Notifier_AddNotifier_Notifier,
  Cli_Commands_Notifier_AddNotifier_Notifiers,
  Cli_Commands_Notifier_AddNotifier_Parsed,
  Cli_Commands_Notifier_AddNotifier_Returns,
  Cli_Commands_Notifier_ListNotifiers_Config,
  Cli_Commands_Notifier_ListNotifiers_ConfigPath,
  Cli_Commands_Notifier_ListNotifiers_Returns,
  Cli_Commands_Notifier_LoadNotifierConfig_ConfigPath,
  Cli_Commands_Notifier_LoadNotifierConfig_Raw,
  Cli_Commands_Notifier_LoadNotifierConfig_Returns,
  Cli_Commands_Notifier_RemoveNotifier_Config,
  Cli_Commands_Notifier_RemoveNotifier_ConfigPath,
  Cli_Commands_Notifier_RemoveNotifier_Filtered,
  Cli_Commands_Notifier_RemoveNotifier_Name,
  Cli_Commands_Notifier_RemoveNotifier_Notifiers,
  Cli_Commands_Notifier_RemoveNotifier_Returns,
  Cli_Commands_Notifier_ReplaceNotifier_Config,
  Cli_Commands_Notifier_ReplaceNotifier_ConfigPath,
  Cli_Commands_Notifier_ReplaceNotifier_Duplicate,
  Cli_Commands_Notifier_ReplaceNotifier_Index,
  Cli_Commands_Notifier_ReplaceNotifier_Name,
  Cli_Commands_Notifier_ReplaceNotifier_Notifier,
  Cli_Commands_Notifier_ReplaceNotifier_Notifiers,
  Cli_Commands_Notifier_ReplaceNotifier_Parsed,
  Cli_Commands_Notifier_ReplaceNotifier_Returns,
  Cli_Commands_Notifier_SaveNotifierConfig_Config,
  Cli_Commands_Notifier_SaveNotifierConfig_ConfigPath,
  Cli_Commands_Notifier_SaveNotifierConfig_Notifiers,
  Cli_Commands_Notifier_SaveNotifierConfig_Returns,
  Cli_Commands_Notifier_TestNotifier_Config,
  Cli_Commands_Notifier_TestNotifier_ConfigPath,
  Cli_Commands_Notifier_TestNotifier_Controller,
  Cli_Commands_Notifier_TestNotifier_ErrorMessage,
  Cli_Commands_Notifier_TestNotifier_Name,
  Cli_Commands_Notifier_TestNotifier_Notifier,
  Cli_Commands_Notifier_TestNotifier_Returns,
  Cli_Commands_Notifier_TestNotifier_TimeoutId,
} from '../../types/cli/commands/notifier.d.ts';

/**
 * CLI - Commands - Notifier - Load Notifier Config.
 *
 * Reads the active configuration file using the Database-mode schema when
 * Database mode is enabled and the Config-mode schema otherwise.
 *
 * @param {Cli_Commands_Notifier_LoadNotifierConfig_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Commands_Notifier_LoadNotifierConfig_Returns}
 *
 * @since 2.3.3
 */
function loadNotifierConfig(configPath: Cli_Commands_Notifier_LoadNotifierConfig_ConfigPath): Cli_Commands_Notifier_LoadNotifierConfig_Returns {
  const raw: Cli_Commands_Notifier_LoadNotifierConfig_Raw = loadConfig(configPath);

  // A Database-mode config omits links and trackers, so it is parsed with its own schema.
  if (isDatabaseModeConfig(raw) === true) {
    return databaseConfigSchema.parse(raw);
  }

  return configSchema.parse(raw);
}

/**
 * CLI - Commands - Notifier - Save Notifier Config.
 *
 * Persists an updated notifier list through the writer matching the active
 * configuration mode so Database-mode files keep their schema intact.
 *
 * @param {Cli_Commands_Notifier_SaveNotifierConfig_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_Notifier_SaveNotifierConfig_Config}     config     - Config.
 * @param {Cli_Commands_Notifier_SaveNotifierConfig_Notifiers}  notifiers  - Notifiers.
 *
 * @returns {Cli_Commands_Notifier_SaveNotifierConfig_Returns}
 *
 * @since 2.3.3
 */
function saveNotifierConfig(configPath: Cli_Commands_Notifier_SaveNotifierConfig_ConfigPath, config: Cli_Commands_Notifier_SaveNotifierConfig_Config, notifiers: Cli_Commands_Notifier_SaveNotifierConfig_Notifiers): Cli_Commands_Notifier_SaveNotifierConfig_Returns {
  if (isDatabaseModeConfig(config) === true) {
    saveDatabaseConfig(configPath, databaseConfigSchema.parse({
      ...config,
      notifiers,
    }));

    return;
  }

  saveConfig(configPath, configSchema.parse({
    ...config,
    notifiers,
  }));

  return;
}

/**
 * CLI - Commands - Notifier - Add Notifier.
 *
 * Validates and saves one supported notifier after checking that its name is
 * not already used by another notifier.
 *
 * @param {Cli_Commands_Notifier_AddNotifier_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_Notifier_AddNotifier_Notifier}   notifier   - Notifier.
 *
 * @returns {Cli_Commands_Notifier_AddNotifier_Returns}
 *
 * @since 2.2.0
 */
function addNotifier(configPath: Cli_Commands_Notifier_AddNotifier_ConfigPath, notifier: Cli_Commands_Notifier_AddNotifier_Notifier): Cli_Commands_Notifier_AddNotifier_Returns {
  const config: Cli_Commands_Notifier_AddNotifier_Config = loadNotifierConfig(configPath);
  const notifiers: Cli_Commands_Notifier_AddNotifier_Notifiers = [...(config['notifiers'] ?? [])];
  const parsed: Cli_Commands_Notifier_AddNotifier_Parsed = notifierSchema.parse(notifier);

  if (notifiers.some((existingNotifier) => existingNotifier['name'] === parsed['name']) === true) {
    throw new Error(`Notifier "${parsed['name']}" already exists.`);
  }

  notifiers.push(parsed);

  saveNotifierConfig(configPath, config, notifiers);

  return;
}

/**
 * CLI - Commands - Notifier - List Notifiers.
 *
 * Returns every configured notifier, including its provider-specific fields,
 * for trusted CLI callers.
 *
 * @param {Cli_Commands_Notifier_ListNotifiers_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Commands_Notifier_ListNotifiers_Returns}
 *
 * @since 2.2.0
 */
function listNotifiers(configPath: Cli_Commands_Notifier_ListNotifiers_ConfigPath): Cli_Commands_Notifier_ListNotifiers_Returns {
  const config: Cli_Commands_Notifier_ListNotifiers_Config = loadNotifierConfig(configPath);

  return config['notifiers'] ?? [];
}

/**
 * CLI - Commands - Notifier - Remove Notifier.
 *
 * Removes one notifier by name and reports when the requested name does not
 * exist.
 *
 * @param {Cli_Commands_Notifier_RemoveNotifier_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_Notifier_RemoveNotifier_Name}       name       - Name.
 *
 * @returns {Cli_Commands_Notifier_RemoveNotifier_Returns}
 *
 * @since 2.2.0
 */
function removeNotifier(configPath: Cli_Commands_Notifier_RemoveNotifier_ConfigPath, name: Cli_Commands_Notifier_RemoveNotifier_Name): Cli_Commands_Notifier_RemoveNotifier_Returns {
  const config: Cli_Commands_Notifier_RemoveNotifier_Config = loadNotifierConfig(configPath);
  const notifiers: Cli_Commands_Notifier_RemoveNotifier_Notifiers = config['notifiers'] ?? [];
  const filtered: Cli_Commands_Notifier_RemoveNotifier_Filtered = notifiers.filter((notifier) => notifier['name'] !== name);

  if (filtered.length === notifiers.length) {
    throw new Error(`Notifier "${name}" does not exist.`);
  }

  saveNotifierConfig(configPath, config, filtered);

  return;
}

/**
 * CLI - Commands - Notifier - Replace Notifier.
 *
 * Validates a complete edited notifier before atomically replacing the named
 * entry, preserving the original when validation or duplicate checks fail.
 *
 * @param {Cli_Commands_Notifier_ReplaceNotifier_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_Notifier_ReplaceNotifier_Name}       name       - Name.
 * @param {Cli_Commands_Notifier_ReplaceNotifier_Notifier}   notifier   - Notifier.
 *
 * @returns {Cli_Commands_Notifier_ReplaceNotifier_Returns}
 *
 * @since 2.2.0
 */
function replaceNotifier(configPath: Cli_Commands_Notifier_ReplaceNotifier_ConfigPath, name: Cli_Commands_Notifier_ReplaceNotifier_Name, notifier: Cli_Commands_Notifier_ReplaceNotifier_Notifier): Cli_Commands_Notifier_ReplaceNotifier_Returns {
  const config: Cli_Commands_Notifier_ReplaceNotifier_Config = loadNotifierConfig(configPath);
  const notifiers: Cli_Commands_Notifier_ReplaceNotifier_Notifiers = [...(config['notifiers'] ?? [])];
  const index: Cli_Commands_Notifier_ReplaceNotifier_Index = notifiers.findIndex((existingNotifier) => existingNotifier['name'] === name);

  if (index === -1) {
    throw new Error(`Notifier "${name}" does not exist.`);
  }

  const parsed: Cli_Commands_Notifier_ReplaceNotifier_Parsed = notifierSchema.parse(notifier);
  const duplicate: Cli_Commands_Notifier_ReplaceNotifier_Duplicate = notifiers.some((existingNotifier, notifierIndex) => notifierIndex !== index && existingNotifier['name'] === parsed['name']);

  if (duplicate === true) {
    throw new Error(`Notifier "${parsed['name']}" already exists.`);
  }

  Reflect.set(notifiers, index, parsed);

  saveNotifierConfig(configPath, config, notifiers);

  return;
}

/**
 * CLI - Commands - Notifier - Test Notifier.
 *
 * Sends the standard test payload to one HTTP notifier. Email notifications
 * require a deployed Worker's send_email binding and cannot be sent by Node.
 *
 * @param {Cli_Commands_Notifier_TestNotifier_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_Notifier_TestNotifier_Name}       name       - Name.
 *
 * @returns {Cli_Commands_Notifier_TestNotifier_Returns}
 *
 * @since 2.2.0
 */
async function testNotifier(configPath: Cli_Commands_Notifier_TestNotifier_ConfigPath, name: Cli_Commands_Notifier_TestNotifier_Name): Cli_Commands_Notifier_TestNotifier_Returns {
  const config: Cli_Commands_Notifier_TestNotifier_Config = loadNotifierConfig(configPath);
  const notifier: Cli_Commands_Notifier_TestNotifier_Notifier = (config['notifiers'] ?? []).find((configNotifier) => configNotifier['name'] === name);

  if (notifier === undefined) {
    throw new Error(`Notifier "${name}" does not exist.`);
  }

  if (notifier['type'] === 'email') {
    throw new Error('Email notifier tests must run inside the deployed Worker because only a Cloudflare send_email binding can send them.');
  }

  const controller: Cli_Commands_Notifier_TestNotifier_Controller = new AbortController();
  const timeoutId: Cli_Commands_Notifier_TestNotifier_TimeoutId = setTimeout(() => {
    controller.abort();

    return;
  }, NOTIFICATION_TIMEOUT_MILLISECONDS);

  try {
    await NotifierRegistry.create(notifier).send(buildTestNotification(), {
      signal: controller.signal,
      emailSender: undefined,
    });
  } catch (error) {
    const errorMessage: Cli_Commands_Notifier_TestNotifier_ErrorMessage = (error instanceof Error) ? error['message'] : String(error);

    throw new Error(`Notifier "${name}" ${errorMessage}`);
  } finally {
    clearTimeout(timeoutId);
  }

  if (controller.signal.aborted === true) {
    throw new Error(`Notifier "${name}" timed out after ${String(NOTIFICATION_TIMEOUT_MILLISECONDS)} milliseconds.`);
  }

  return;
}

export {
  addNotifier,
  listNotifiers,
  removeNotifier,
  replaceNotifier,
  testNotifier,
};
