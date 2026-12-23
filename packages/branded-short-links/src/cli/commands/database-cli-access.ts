import { hostname } from 'node:os';

import { databaseConfigSchema } from '../../lib/schema.js';
import { loadConfig, saveDatabaseConfig, writeConfigBackup } from './config-io.js';
import { isDatabaseModeConfig } from './generate.js';
import { getHostTokenName } from './key-output.js';

import type {
  Cli_Commands_DatabaseCliAccess_FormatCliAccessLine_Name,
  Cli_Commands_DatabaseCliAccess_FormatCliAccessLine_Returns,
  Cli_Commands_DatabaseCliAccess_IsCliTokenName_ConfigPath,
  Cli_Commands_DatabaseCliAccess_IsCliTokenName_Name,
  Cli_Commands_DatabaseCliAccess_IsCliTokenName_Returns,
  Cli_Commands_DatabaseCliAccess_IsCliTokenName_Stored,
  Cli_Commands_DatabaseCliAccess_PickCliTokenName_Base,
  Cli_Commands_DatabaseCliAccess_PickCliTokenName_HostName,
  Cli_Commands_DatabaseCliAccess_PickCliTokenName_Returns,
  Cli_Commands_DatabaseCliAccess_PickCliTokenName_TakenNames,
  Cli_Commands_DatabaseCliAccess_PickNumberedName_Base,
  Cli_Commands_DatabaseCliAccess_PickNumberedName_Candidate,
  Cli_Commands_DatabaseCliAccess_PickNumberedName_Number,
  Cli_Commands_DatabaseCliAccess_PickNumberedName_Returns,
  Cli_Commands_DatabaseCliAccess_PickNumberedName_Suffix,
  Cli_Commands_DatabaseCliAccess_PickNumberedName_TakenNames,
  Cli_Commands_DatabaseCliAccess_ReadCliAccess_ConfigPath,
  Cli_Commands_DatabaseCliAccess_ReadCliAccess_Raw,
  Cli_Commands_DatabaseCliAccess_ReadCliAccess_Returns,
  Cli_Commands_DatabaseCliAccess_SaveCliAccess_BackupPath,
  Cli_Commands_DatabaseCliAccess_SaveCliAccess_CliAccess,
  Cli_Commands_DatabaseCliAccess_SaveCliAccess_Config,
  Cli_Commands_DatabaseCliAccess_SaveCliAccess_ConfigPath,
  Cli_Commands_DatabaseCliAccess_SaveCliAccess_Returns,
} from '../../types/cli/commands/database-cli-access.d.ts';

/**
 * CLI - Commands - Database CLI Access - Format CLI Access Line.
 *
 * The line that tells which access token this computer uses. The token never gets a QR
 * code, so this line is the only place its name is printed.
 *
 * @param {Cli_Commands_DatabaseCliAccess_FormatCliAccessLine_Name} name - Name.
 *
 * @returns {Cli_Commands_DatabaseCliAccess_FormatCliAccessLine_Returns}
 *
 * @since UNRELEASED
 */
function formatCliAccessLine(name: Cli_Commands_DatabaseCliAccess_FormatCliAccessLine_Name): Cli_Commands_DatabaseCliAccess_FormatCliAccessLine_Returns {
  return `This computer uses the access token ${name} to change links and trackers.`;
}

/**
 * CLI - Commands - Database CLI Access - Is CLI Token Name.
 *
 * Tells whether a token name is the one this computer keeps in config.json as its own
 * access token.
 *
 * @param {Cli_Commands_DatabaseCliAccess_IsCliTokenName_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_DatabaseCliAccess_IsCliTokenName_Name}       name       - Name.
 *
 * @returns {Cli_Commands_DatabaseCliAccess_IsCliTokenName_Returns}
 *
 * @since UNRELEASED
 */
function isCliTokenName(configPath: Cli_Commands_DatabaseCliAccess_IsCliTokenName_ConfigPath, name: Cli_Commands_DatabaseCliAccess_IsCliTokenName_Name): Cli_Commands_DatabaseCliAccess_IsCliTokenName_Returns {
  const stored: Cli_Commands_DatabaseCliAccess_IsCliTokenName_Stored = readCliAccess(configPath);

  return stored !== undefined && stored['name'] === name;
}

/**
 * CLI - Commands - Database CLI Access - Pick CLI Token Name.
 *
 * Names the terminal's access token after this computer. When an active token already
 * has the name, the first free -2, -3, and so on is added, with the host part shortened
 * so the whole name stays within 64 characters.
 *
 * @param {Cli_Commands_DatabaseCliAccess_PickCliTokenName_TakenNames} takenNames - Taken names.
 * @param {Cli_Commands_DatabaseCliAccess_PickCliTokenName_HostName}   [hostName] - Host name.
 *
 * @returns {Cli_Commands_DatabaseCliAccess_PickCliTokenName_Returns}
 *
 * @since UNRELEASED
 */
function pickCliTokenName(takenNames: Cli_Commands_DatabaseCliAccess_PickCliTokenName_TakenNames, hostName: Cli_Commands_DatabaseCliAccess_PickCliTokenName_HostName = hostname()): Cli_Commands_DatabaseCliAccess_PickCliTokenName_Returns {
  const base: Cli_Commands_DatabaseCliAccess_PickCliTokenName_Base = getHostTokenName(hostName);

  if (takenNames.includes(base) === false) {
    return base;
  }

  return pickNumberedName(base, takenNames, 2);
}

/**
 * CLI - Commands - Database CLI Access - Pick Numbered Name.
 *
 * Tries the base name with -number added, and the next number while that one is
 * taken.
 *
 * @param {Cli_Commands_DatabaseCliAccess_PickNumberedName_Base}       base       - Base.
 * @param {Cli_Commands_DatabaseCliAccess_PickNumberedName_TakenNames} takenNames - Taken names.
 * @param {Cli_Commands_DatabaseCliAccess_PickNumberedName_Number}     number     - Number.
 *
 * @returns {Cli_Commands_DatabaseCliAccess_PickNumberedName_Returns}
 *
 * @since UNRELEASED
 */
function pickNumberedName(base: Cli_Commands_DatabaseCliAccess_PickNumberedName_Base, takenNames: Cli_Commands_DatabaseCliAccess_PickNumberedName_TakenNames, number: Cli_Commands_DatabaseCliAccess_PickNumberedName_Number): Cli_Commands_DatabaseCliAccess_PickNumberedName_Returns {
  const suffix: Cli_Commands_DatabaseCliAccess_PickNumberedName_Suffix = `-${String(number)}`;
  const candidate: Cli_Commands_DatabaseCliAccess_PickNumberedName_Candidate = `${base.slice(0, 64 - suffix['length'])}${suffix}`;

  if (takenNames.includes(candidate) === false) {
    return candidate;
  }

  return pickNumberedName(base, takenNames, number + 1);
}

/**
 * CLI - Commands - Database CLI Access - Read CLI Access.
 *
 * Reads the terminal's access token from a Database-mode config.json. A Config-mode
 * config has none.
 *
 * @param {Cli_Commands_DatabaseCliAccess_ReadCliAccess_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Commands_DatabaseCliAccess_ReadCliAccess_Returns}
 *
 * @since UNRELEASED
 */
function readCliAccess(configPath: Cli_Commands_DatabaseCliAccess_ReadCliAccess_ConfigPath): Cli_Commands_DatabaseCliAccess_ReadCliAccess_Returns {
  const raw: Cli_Commands_DatabaseCliAccess_ReadCliAccess_Raw = loadConfig(configPath);

  if (isDatabaseModeConfig(raw) === false) {
    return undefined;
  }

  return databaseConfigSchema.parse(raw)['cli_access'];
}

/**
 * CLI - Commands - Database CLI Access - Save CLI Access.
 *
 * Backs config.json up, then writes the terminal's access token into it, or removes it
 * when none is given. Returns the backup path, so a failed change can put the file back.
 *
 * @param {Cli_Commands_DatabaseCliAccess_SaveCliAccess_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_DatabaseCliAccess_SaveCliAccess_CliAccess}  cliAccess  - Cli access.
 *
 * @returns {Cli_Commands_DatabaseCliAccess_SaveCliAccess_Returns}
 *
 * @since UNRELEASED
 */
function saveCliAccess(configPath: Cli_Commands_DatabaseCliAccess_SaveCliAccess_ConfigPath, cliAccess: Cli_Commands_DatabaseCliAccess_SaveCliAccess_CliAccess): Cli_Commands_DatabaseCliAccess_SaveCliAccess_Returns {
  const config: Cli_Commands_DatabaseCliAccess_SaveCliAccess_Config = databaseConfigSchema.parse(loadConfig(configPath));
  const backupPath: Cli_Commands_DatabaseCliAccess_SaveCliAccess_BackupPath = writeConfigBackup(configPath);

  saveDatabaseConfig(configPath, {
    notifiers: config['notifiers'],
    settings: config['settings'],
    ...((cliAccess !== undefined) ? { cli_access: cliAccess } : {}),
  });

  return backupPath;
}

export {
  formatCliAccessLine,
  isCliTokenName,
  pickCliTokenName,
  readCliAccess,
  saveCliAccess,
};
