import { configSchema, databaseConfigSchema } from '../../lib/schema.js';
import { loadConfig, saveConfig, saveDatabaseConfig } from './config-io.js';
import { isDatabaseModeConfig } from './generate.js';

import type {
  Cli_Commands_Settings_GetSettings_Config,
  Cli_Commands_Settings_GetSettings_ConfigPath,
  Cli_Commands_Settings_GetSettings_Raw,
  Cli_Commands_Settings_GetSettings_Returns,
  Cli_Commands_Settings_UpdateSettings_Config,
  Cli_Commands_Settings_UpdateSettings_ConfigPath,
  Cli_Commands_Settings_UpdateSettings_DatabaseConfig,
  Cli_Commands_Settings_UpdateSettings_Raw,
  Cli_Commands_Settings_UpdateSettings_Returns,
  Cli_Commands_Settings_UpdateSettings_UpdatedConfig,
  Cli_Commands_Settings_UpdateSettings_Updates,
} from '../../types/cli/commands/settings.d.ts';

/**
 * CLI - Commands - Settings - Get Settings.
 *
 * Reads the current settings object from the configuration file
 * so callers can inspect or display the active preferences.
 *
 * @param {Cli_Commands_Settings_GetSettings_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Commands_Settings_GetSettings_Returns}
 *
 * @since 2.0.0
 */
function getSettings(configPath: Cli_Commands_Settings_GetSettings_ConfigPath): Cli_Commands_Settings_GetSettings_Returns {
  const raw: Cli_Commands_Settings_GetSettings_Raw = loadConfig(configPath);

  // A Database-mode config has no links or trackers, so it is read with its own schema.
  if (isDatabaseModeConfig(raw) === true) {
    return databaseConfigSchema.parse(raw)['settings'];
  }

  const config: Cli_Commands_Settings_GetSettings_Config = configSchema.parse(raw);

  return config['settings'];
}

/**
 * CLI - Commands - Settings - Update Settings.
 *
 * Merges partial setting updates into the existing settings object
 * and persists the result back to the configuration file.
 *
 * @param {Cli_Commands_Settings_UpdateSettings_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_Settings_UpdateSettings_Updates}    updates    - Updates.
 *
 * @returns {Cli_Commands_Settings_UpdateSettings_Returns}
 *
 * @since 2.0.0
 */
function updateSettings(configPath: Cli_Commands_Settings_UpdateSettings_ConfigPath, updates: Cli_Commands_Settings_UpdateSettings_Updates): Cli_Commands_Settings_UpdateSettings_Returns {
  const raw: Cli_Commands_Settings_UpdateSettings_Raw = loadConfig(configPath);

  // Only bsl database enable and disable change the mode, so a Database-mode config keeps it.
  if (isDatabaseModeConfig(raw) === true) {
    const databaseConfig: Cli_Commands_Settings_UpdateSettings_DatabaseConfig = databaseConfigSchema.parse(raw);

    saveDatabaseConfig(configPath, databaseConfigSchema.parse({
      ...databaseConfig,
      settings: {
        ...databaseConfig['settings'],
        ...updates,
        mode: 'database',
      },
    }));

    return;
  }

  const config: Cli_Commands_Settings_UpdateSettings_Config = configSchema.parse(raw);
  const updatedConfig: Cli_Commands_Settings_UpdateSettings_UpdatedConfig = configSchema.parse({
    ...config,
    settings: {
      ...config['settings'],
      ...updates,
    },
  });

  saveConfig(configPath, updatedConfig);

  return;
}

export {
  getSettings,
  updateSettings,
};
