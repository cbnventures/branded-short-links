import { randomBytes } from 'node:crypto';
import {
  chmodSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import {
  basename,
  dirname,
  join,
  resolve,
} from 'node:path';

import { Bootstrap } from '@cbnventures/nova/toolkit';

import { parseEnvLine } from '../../lib/env-line.js';
import {
  APP_NAME,
  CONFIG_FILE_NAME,
  DEFAULT_WORKER_FOLDER,
  legacyRootConfigEntries,
  workerFolderNameRule,
} from '../../lib/item.js';
import { getConfigSamplePath } from '../../lib/package-runtime.js';
import { atomicWriteTempFilePattern, envFileLineBreakPattern, nodeEnvKeyPattern } from '../../lib/regex.js';
import { configSchema } from '../../lib/schema.js';

import type {
  Cli_Commands_ConfigIo_CreateWorkerFolder_ConfigPath,
  Cli_Commands_ConfigIo_CreateWorkerFolder_FolderDir,
  Cli_Commands_ConfigIo_CreateWorkerFolder_FolderExisted,
  Cli_Commands_ConfigIo_CreateWorkerFolder_FolderName,
  Cli_Commands_ConfigIo_CreateWorkerFolder_PlannedDir,
  Cli_Commands_ConfigIo_CreateWorkerFolder_Returns,
  Cli_Commands_ConfigIo_CreateWorkerFolder_RootExisted,
  Cli_Commands_ConfigIo_CreateWorkerFolder_SampleConfig,
  Cli_Commands_ConfigIo_CreateWorkerFolder_SamplePath,
  Cli_Commands_ConfigIo_DeleteWorkerFolder_FolderName,
  Cli_Commands_ConfigIo_DeleteWorkerFolder_Returns,
  Cli_Commands_ConfigIo_DiscoverConfigDirs_Returns,
  Cli_Commands_ConfigIo_FindActiveConfigDir_Returns,
  Cli_Commands_ConfigIo_FindNodeEnvKeys_Entry,
  Cli_Commands_ConfigIo_FindNodeEnvKeys_EnvFilePath,
  Cli_Commands_ConfigIo_FindNodeEnvKeys_NodeKeys,
  Cli_Commands_ConfigIo_FindNodeEnvKeys_Returns,
  Cli_Commands_ConfigIo_GetCommandHint_Command,
  Cli_Commands_ConfigIo_GetCommandHint_ConfigPath,
  Cli_Commands_ConfigIo_GetCommandHint_FolderName,
  Cli_Commands_ConfigIo_GetCommandHint_Returns,
  Cli_Commands_ConfigIo_GetCreatedWorkerFolderMessage_ConfigPath,
  Cli_Commands_ConfigIo_GetCreatedWorkerFolderMessage_FolderName,
  Cli_Commands_ConfigIo_GetCreatedWorkerFolderMessage_Returns,
  Cli_Commands_ConfigIo_GetDeleteWorkerFolderPrompt_FolderName,
  Cli_Commands_ConfigIo_GetDeleteWorkerFolderPrompt_InUse,
  Cli_Commands_ConfigIo_GetDeleteWorkerFolderPrompt_InUseNote,
  Cli_Commands_ConfigIo_GetDeleteWorkerFolderPrompt_Returns,
  Cli_Commands_ConfigIo_GetDeployHint_ConfigPath,
  Cli_Commands_ConfigIo_GetDeployHint_Returns,
  Cli_Commands_ConfigIo_GetLoadedEnvFilePath_ConfigDir,
  Cli_Commands_ConfigIo_GetLoadedEnvFilePath_Returns,
  Cli_Commands_ConfigIo_GetMigrateSkippedMessage_LeftNames,
  Cli_Commands_ConfigIo_GetMigrateSkippedMessage_Result,
  Cli_Commands_ConfigIo_GetMigrateSkippedMessage_Returns,
  Cli_Commands_ConfigIo_GetWorkerFolderName_ConfigPath,
  Cli_Commands_ConfigIo_GetWorkerFolderName_ConfigRoot,
  Cli_Commands_ConfigIo_GetWorkerFolderName_FolderDir,
  Cli_Commands_ConfigIo_GetWorkerFolderName_FolderName,
  Cli_Commands_ConfigIo_GetWorkerFolderName_Returns,
  Cli_Commands_ConfigIo_HasLegacyRootConfig_ConfigDir,
  Cli_Commands_ConfigIo_HasLegacyRootConfig_Returns,
  Cli_Commands_ConfigIo_IsEntryTaken_EntryPath,
  Cli_Commands_ConfigIo_IsEntryTaken_Returns,
  Cli_Commands_ConfigIo_ListWorkerFolders_Returns,
  Cli_Commands_ConfigIo_LoadConfig_ConfigPath,
  Cli_Commands_ConfigIo_LoadConfig_RawContent,
  Cli_Commands_ConfigIo_LoadConfig_Returns,
  Cli_Commands_ConfigIo_LoadEnvForConfig_ConfigDir,
  Cli_Commands_ConfigIo_LoadEnvForConfig_CurrentValue,
  Cli_Commands_ConfigIo_LoadEnvForConfig_EnvFilePath,
  Cli_Commands_ConfigIo_LoadEnvForConfig_Key,
  Cli_Commands_ConfigIo_LoadEnvForConfig_PreviousEnv,
  Cli_Commands_ConfigIo_LoadEnvForConfig_PreviousValue,
  Cli_Commands_ConfigIo_LoadEnvForConfig_Returns,
  Cli_Commands_ConfigIo_LoadEnvForConfig_SkippedKeys,
  Cli_Commands_ConfigIo_MakeNewFolderPrivate_ExistedBefore,
  Cli_Commands_ConfigIo_MakeNewFolderPrivate_FolderPath,
  Cli_Commands_ConfigIo_MakeNewFolderPrivate_Returns,
  Cli_Commands_ConfigIo_MigrateLegacyRootConfig_Migration,
  Cli_Commands_ConfigIo_MigrateLegacyRootConfig_Returns,
  Cli_Commands_ConfigIo_MigrateLegacyRootConfig_RootDir,
  Cli_Commands_ConfigIo_MigrateLegacyRootConfig_TakenEntries,
  Cli_Commands_ConfigIo_MigrateLegacyRootConfig_TargetExisted,
  Cli_Commands_ConfigIo_MigrateLegacyRootConfig_TargetFolder,
  Cli_Commands_ConfigIo_MigrateLegacyRootConfig_TargetPath,
  Cli_Commands_ConfigIo_NormalizeConfig_AppAccess,
  Cli_Commands_ConfigIo_NormalizeConfig_Config,
  Cli_Commands_ConfigIo_NormalizeConfig_Links,
  Cli_Commands_ConfigIo_NormalizeConfig_NormalizedAppAccess,
  Cli_Commands_ConfigIo_NormalizeConfig_NormalizedLinks,
  Cli_Commands_ConfigIo_NormalizeConfig_NormalizedNotifiers,
  Cli_Commands_ConfigIo_NormalizeConfig_NormalizedTrackers,
  Cli_Commands_ConfigIo_NormalizeConfig_Notifiers,
  Cli_Commands_ConfigIo_NormalizeConfig_Returns,
  Cli_Commands_ConfigIo_NormalizeConfig_Settings,
  Cli_Commands_ConfigIo_NormalizeConfig_SortedItems,
  Cli_Commands_ConfigIo_NormalizeConfig_SortedUsers,
  Cli_Commands_ConfigIo_NormalizeConfig_Trackers,
  Cli_Commands_ConfigIo_PairedConfigEntries,
  Cli_Commands_ConfigIo_RenameWorkerFolder_NewName,
  Cli_Commands_ConfigIo_RenameWorkerFolder_OldName,
  Cli_Commands_ConfigIo_RenameWorkerFolder_Returns,
  Cli_Commands_ConfigIo_ResetTrackedWorkerEnv_Entry,
  Cli_Commands_ConfigIo_ResetTrackedWorkerEnv_Key,
  Cli_Commands_ConfigIo_ResetTrackedWorkerEnv_Returns,
  Cli_Commands_ConfigIo_ResolveActiveConfigPath_ConfigPath,
  Cli_Commands_ConfigIo_ResolveActiveConfigPath_DefaultDir,
  Cli_Commands_ConfigIo_ResolveActiveConfigPath_DefaultExisted,
  Cli_Commands_ConfigIo_ResolveActiveConfigPath_DiscoveredDir,
  Cli_Commands_ConfigIo_ResolveActiveConfigPath_ExplicitPath,
  Cli_Commands_ConfigIo_ResolveActiveConfigPath_FolderConfigPath,
  Cli_Commands_ConfigIo_ResolveActiveConfigPath_FolderDir,
  Cli_Commands_ConfigIo_ResolveActiveConfigPath_PlannedDefaultDir,
  Cli_Commands_ConfigIo_ResolveActiveConfigPath_Returns,
  Cli_Commands_ConfigIo_ResolveActiveConfigPath_RootExisted,
  Cli_Commands_ConfigIo_ResolveActiveConfigPath_SamplePath,
  Cli_Commands_ConfigIo_ResolveActiveConfigPath_WorkerFolder,
  Cli_Commands_ConfigIo_RestoreConfigBackup_BackupPath,
  Cli_Commands_ConfigIo_RestoreConfigBackup_ConfigPath,
  Cli_Commands_ConfigIo_RestoreConfigBackup_Returns,
  Cli_Commands_ConfigIo_SaveConfig_Config,
  Cli_Commands_ConfigIo_SaveConfig_ConfigPath,
  Cli_Commands_ConfigIo_SaveConfig_NormalizedConfig,
  Cli_Commands_ConfigIo_SaveConfig_Returns,
  Cli_Commands_ConfigIo_SaveDatabaseConfig_Config,
  Cli_Commands_ConfigIo_SaveDatabaseConfig_ConfigPath,
  Cli_Commands_ConfigIo_SaveDatabaseConfig_Notifiers,
  Cli_Commands_ConfigIo_SaveDatabaseConfig_Returns,
  Cli_Commands_ConfigIo_SetTrackedEnvValue_Existing,
  Cli_Commands_ConfigIo_SetTrackedEnvValue_Key,
  Cli_Commands_ConfigIo_SetTrackedEnvValue_OriginalValue,
  Cli_Commands_ConfigIo_SetTrackedEnvValue_Returns,
  Cli_Commands_ConfigIo_SetTrackedEnvValue_Value,
  Cli_Commands_ConfigIo_StaleTempFileAge,
  Cli_Commands_ConfigIo_SweepStaleTempFiles_Cutoff,
  Cli_Commands_ConfigIo_SweepStaleTempFiles_EntryPath,
  Cli_Commands_ConfigIo_SweepStaleTempFiles_FolderPath,
  Cli_Commands_ConfigIo_SweepStaleTempFiles_Returns,
  Cli_Commands_ConfigIo_SweepStaleTempFiles_Stats,
  Cli_Commands_ConfigIo_TrackedWorkerEnvValues,
  Cli_Commands_ConfigIo_WriteConfigBackup_Attempt,
  Cli_Commands_ConfigIo_WriteConfigBackup_BackupPath,
  Cli_Commands_ConfigIo_WriteConfigBackup_ConfigPath,
  Cli_Commands_ConfigIo_WriteConfigBackup_Content,
  Cli_Commands_ConfigIo_WriteConfigBackup_Returns,
  Cli_Commands_ConfigIo_WriteConfigBackup_Suffix,
  Cli_Commands_ConfigIo_WriteConfigBackup_Timestamp,
  Cli_Commands_ConfigIo_WriteConfigFile_ConfigPath,
  Cli_Commands_ConfigIo_WriteConfigFile_Content,
  Cli_Commands_ConfigIo_WriteConfigFile_Returns,
  Cli_Commands_ConfigIo_WriteConfigFile_TemporaryPath,
} from '../../types/cli/commands/config-io.d.ts';

/**
 * CLI - Commands - Config IO - Load Config.
 *
 * Reads and parses the JSON configuration file from disk. Returns unknown
 * because the parsed JSON has not been schema-validated; callers must run
 * configSchema.parse() or configSchema.safeParse() before operating on the result.
 *
 * @returns {Cli_Commands_ConfigIo_LoadConfig_Returns}
 *
 * @since 2.0.0
 */
function loadConfig(configPath: Cli_Commands_ConfigIo_LoadConfig_ConfigPath): Cli_Commands_ConfigIo_LoadConfig_Returns {
  const rawContent: Cli_Commands_ConfigIo_LoadConfig_RawContent = readFileSync(configPath, 'utf-8');

  return JSON.parse(rawContent);
}

/**
 * CLI - Commands - Config IO - Normalize Config.
 *
 * Reorders top-level keys to links, trackers, notifiers, app_access, and
 * settings; sorts managed lists alphabetically; and places each integration's
 * type key before its name to match the UI prompt sequence.
 *
 * @param {Cli_Commands_ConfigIo_NormalizeConfig_Config} config - Config.
 *
 * @returns {Cli_Commands_ConfigIo_NormalizeConfig_Returns}
 *
 * @since 2.0.0
 */
function normalizeConfig(config: Cli_Commands_ConfigIo_NormalizeConfig_Config): Cli_Commands_ConfigIo_NormalizeConfig_Returns {
  const links: Cli_Commands_ConfigIo_NormalizeConfig_Links = config['links'];
  const trackers: Cli_Commands_ConfigIo_NormalizeConfig_Trackers = config['trackers'];
  const notifiers: Cli_Commands_ConfigIo_NormalizeConfig_Notifiers = config['notifiers'] ?? [];
  const settings: Cli_Commands_ConfigIo_NormalizeConfig_Settings = config['settings'];
  const appAccess: Cli_Commands_ConfigIo_NormalizeConfig_AppAccess = config['app_access'];

  const sortedItems: Cli_Commands_ConfigIo_NormalizeConfig_SortedItems = [...links['items']].sort(
    (a, b) => a['shortcode'].localeCompare(b['shortcode']),
  );

  const normalizedLinks: Cli_Commands_ConfigIo_NormalizeConfig_NormalizedLinks = {
    ...links,
    items: sortedItems,
  };

  const normalizedTrackers: Cli_Commands_ConfigIo_NormalizeConfig_NormalizedTrackers = [...trackers]
    .sort((a, b) => a['name'].localeCompare(b['name']))
    .map((tracker) => {
      return {
        ...{
          type: tracker['type'],
          name: tracker['name'],
        },
        ...tracker,
      };
    });

  const normalizedNotifiers: Cli_Commands_ConfigIo_NormalizeConfig_NormalizedNotifiers = [...notifiers]
    .sort((a, b) => a['name'].localeCompare(b['name']))
    .map((notifier) => {
      return {
        ...{
          type: notifier['type'],
          name: notifier['name'],
        },
        ...notifier,
      };
    });

  const sortedUsers: Cli_Commands_ConfigIo_NormalizeConfig_SortedUsers = (appAccess === undefined) ? undefined : appAccess['users'].toSorted((a, b) => a['username'].localeCompare(b['username']));
  const normalizedAppAccess: Cli_Commands_ConfigIo_NormalizeConfig_NormalizedAppAccess = (sortedUsers === undefined) ? undefined : { users: sortedUsers };

  return {
    links: normalizedLinks,
    trackers: normalizedTrackers,
    notifiers: normalizedNotifiers,
    ...((normalizedAppAccess === undefined) ? {} : { app_access: normalizedAppAccess }),
    settings,
  };
}

/**
 * CLI - Commands - Config IO - Save Config.
 *
 * Serializes the configuration object to JSON and writes it to disk, readable only by
 * its owner, so changes persist between CLI sessions.
 *
 * @param {Cli_Commands_ConfigIo_SaveConfig_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_ConfigIo_SaveConfig_Config}     config     - Config.
 *
 * @returns {Cli_Commands_ConfigIo_SaveConfig_Returns}
 *
 * @since 2.0.0
 */
function saveConfig(configPath: Cli_Commands_ConfigIo_SaveConfig_ConfigPath, config: Cli_Commands_ConfigIo_SaveConfig_Config): Cli_Commands_ConfigIo_SaveConfig_Returns {
  const normalizedConfig: Cli_Commands_ConfigIo_SaveConfig_NormalizedConfig = normalizeConfig(config);

  writeConfigFile(configPath, `${JSON.stringify(normalizedConfig, null, 2)}\n`);

  return;
}

/**
 * CLI - Commands - Config IO - Restore Config Backup.
 *
 * Puts a backup written by writeConfigBackup back in place of config.json, after a
 * deploy that failed for certain, so nothing changed.
 *
 * @param {Cli_Commands_ConfigIo_RestoreConfigBackup_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_ConfigIo_RestoreConfigBackup_BackupPath} backupPath - Backup path.
 *
 * @returns {Cli_Commands_ConfigIo_RestoreConfigBackup_Returns}
 *
 * @since UNRELEASED
 */
function restoreConfigBackup(configPath: Cli_Commands_ConfigIo_RestoreConfigBackup_ConfigPath, backupPath: Cli_Commands_ConfigIo_RestoreConfigBackup_BackupPath): Cli_Commands_ConfigIo_RestoreConfigBackup_Returns {
  writeConfigFile(configPath, readFileSync(backupPath, 'utf-8'));

  return;
}

/**
 * CLI - Commands - Config IO - Save Database Config.
 *
 * Writes a Database-mode config, which keeps only notifiers and settings, with the
 * notifiers sorted and each one's type before its name, as saveConfig does.
 *
 * @param {Cli_Commands_ConfigIo_SaveDatabaseConfig_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_ConfigIo_SaveDatabaseConfig_Config}     config     - Config.
 *
 * @returns {Cli_Commands_ConfigIo_SaveDatabaseConfig_Returns}
 *
 * @since UNRELEASED
 */
function saveDatabaseConfig(configPath: Cli_Commands_ConfigIo_SaveDatabaseConfig_ConfigPath, config: Cli_Commands_ConfigIo_SaveDatabaseConfig_Config): Cli_Commands_ConfigIo_SaveDatabaseConfig_Returns {
  const notifiers: Cli_Commands_ConfigIo_SaveDatabaseConfig_Notifiers = [...config['notifiers']]
    .sort((a, b) => a['name'].localeCompare(b['name']))
    .map((notifier) => ({
      ...{
        type: notifier['type'],
        name: notifier['name'],
      },
      ...notifier,
    }));

  writeConfigFile(configPath, `${JSON.stringify({
    notifiers,
    settings: config['settings'],
    ...((config['cli_access'] !== undefined) ? {
      cli_access: {
        name: config['cli_access']['name'],
        key: config['cli_access']['key'],
      },
    } : {}),
  }, null, 2)}\n`);

  return;
}

/**
 * CLI - Commands - Config IO - Stale Temp File Age.
 *
 * How old, in milliseconds, a temp file from a config.json or .env write must be before
 * it counts as left over from an interrupted write rather than one still running.
 *
 * @since UNRELEASED
 */
const staleTempFileAge: Cli_Commands_ConfigIo_StaleTempFileAge = 60 * 1000;

/**
 * CLI - Commands - Config IO - Sweep Stale Temp Files.
 *
 * Removes temp files that an interrupted config.json or .env write left in a folder.
 * Only files named like our own temp files and older than a minute are removed.
 *
 * @param {Cli_Commands_ConfigIo_SweepStaleTempFiles_FolderPath} folderPath - Folder path.
 *
 * @returns {Cli_Commands_ConfigIo_SweepStaleTempFiles_Returns}
 *
 * @since UNRELEASED
 */
function sweepStaleTempFiles(folderPath: Cli_Commands_ConfigIo_SweepStaleTempFiles_FolderPath): Cli_Commands_ConfigIo_SweepStaleTempFiles_Returns {
  if (existsSync(folderPath) === false) {
    return;
  }

  const cutoff: Cli_Commands_ConfigIo_SweepStaleTempFiles_Cutoff = Date.now() - staleTempFileAge;

  for (const entry of readdirSync(folderPath)) {
    if (atomicWriteTempFilePattern.test(entry) === false) {
      continue;
    }

    const entryPath: Cli_Commands_ConfigIo_SweepStaleTempFiles_EntryPath = join(folderPath, entry);

    try {
      const stats: Cli_Commands_ConfigIo_SweepStaleTempFiles_Stats = lstatSync(entryPath);

      if (stats.isFile() === true && stats.mtimeMs < cutoff) {
        rmSync(entryPath, { force: true });
      }
    } catch {
      // Another write may have renamed or removed the file since it was listed.
      continue;
    }
  }

  return;
}

/**
 * CLI - Commands - Config IO - Make New Folder Private.
 *
 * Limits a folder this command just created to its owner (0700), since it holds
 * config.json and .env. A folder that already existed keeps its mode. Windows has no
 * such mode, so nothing changes there.
 *
 * @param {Cli_Commands_ConfigIo_MakeNewFolderPrivate_FolderPath}    folderPath    - Folder path.
 * @param {Cli_Commands_ConfigIo_MakeNewFolderPrivate_ExistedBefore} existedBefore - Existed before.
 *
 * @returns {Cli_Commands_ConfigIo_MakeNewFolderPrivate_Returns}
 *
 * @since UNRELEASED
 */
function makeNewFolderPrivate(
  folderPath: Cli_Commands_ConfigIo_MakeNewFolderPrivate_FolderPath,
  existedBefore: Cli_Commands_ConfigIo_MakeNewFolderPrivate_ExistedBefore,
): Cli_Commands_ConfigIo_MakeNewFolderPrivate_Returns {
  if (
    existedBefore === true
    || process.platform === 'win32'
    || existsSync(folderPath) === false
  ) {
    return;
  }

  chmodSync(folderPath, parseInt('700', 8));

  return;
}

/**
 * CLI - Commands - Config IO - Write Config File.
 *
 * Replaces config.json in one step: the new content goes to a temporary file readable only
 * by its owner, which is then renamed over it, so the file is never half written or left
 * readable by others once it holds access keys.
 *
 * @param {Cli_Commands_ConfigIo_WriteConfigFile_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_ConfigIo_WriteConfigFile_Content}    content    - Content.
 *
 * @returns {Cli_Commands_ConfigIo_WriteConfigFile_Returns}
 *
 * @since UNRELEASED
 */
function writeConfigFile(configPath: Cli_Commands_ConfigIo_WriteConfigFile_ConfigPath, content: Cli_Commands_ConfigIo_WriteConfigFile_Content): Cli_Commands_ConfigIo_WriteConfigFile_Returns {
  const temporaryPath: Cli_Commands_ConfigIo_WriteConfigFile_TemporaryPath = join(dirname(configPath), `.config.json.${randomBytes(6).toString('hex')}.tmp`);

  sweepStaleTempFiles(dirname(configPath));

  try {
    writeFileSync(temporaryPath, content, {
      mode: parseInt('600', 8),
      flag: 'wx',
    });

    // The mode above is narrowed by the umask only, never widened, but chmod makes it exact.
    chmodSync(temporaryPath, parseInt('600', 8));

    renameSync(temporaryPath, configPath);
  } catch (error) {
    rmSync(temporaryPath, { force: true });

    throw error;
  }

  return;
}

/**
 * CLI - Commands - Config IO - Write Config Backup.
 *
 * Copies config.json to config.backup-<UTC timestamp>.json, readable only by its owner,
 * before a change that can replace access keys. A backup is never overwritten: a second
 * one in the same second gets -2, -3, and so on before .json.
 *
 * @param {Cli_Commands_ConfigIo_WriteConfigBackup_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Commands_ConfigIo_WriteConfigBackup_Returns}
 *
 * @since UNRELEASED
 */
function writeConfigBackup(configPath: Cli_Commands_ConfigIo_WriteConfigBackup_ConfigPath): Cli_Commands_ConfigIo_WriteConfigBackup_Returns {
  const timestamp: Cli_Commands_ConfigIo_WriteConfigBackup_Timestamp = `${new Date().toISOString().slice(0, 19).replaceAll(':', '-')}Z`;
  const content: Cli_Commands_ConfigIo_WriteConfigBackup_Content = readFileSync(configPath);

  for (let attempt: Cli_Commands_ConfigIo_WriteConfigBackup_Attempt = 1; attempt <= 100; attempt += 1) {
    const suffix: Cli_Commands_ConfigIo_WriteConfigBackup_Suffix = (attempt === 1) ? '' : `-${String(attempt)}`;
    const backupPath: Cli_Commands_ConfigIo_WriteConfigBackup_BackupPath = join(dirname(configPath), `config.backup-${timestamp}${suffix}.json`);

    try {
      writeFileSync(backupPath, content, {
        mode: parseInt('600', 8),
        flag: 'wx',
      });

      return backupPath;
    } catch (error) {
      if ((error instanceof Error) === false || Reflect.get(error, 'code') !== 'EEXIST') {
        throw error;
      }
    }
  }

  throw new Error(`Couldn't back up "${configPath}". Too many backups were made this second.`);
}

/**
 * CLI - Commands - Config IO - Discover Config Dirs.
 *
 * Searches the working directory, project root, XDG root config directory,
 * and named XDG worker subdirectories for existing config.json files.
 *
 * @returns {Cli_Commands_ConfigIo_DiscoverConfigDirs_Returns}
 *
 * @since UNRELEASED
 */
function discoverConfigDirs(): Cli_Commands_ConfigIo_DiscoverConfigDirs_Returns {
  return Bootstrap.resolveFileDirs(APP_NAME, CONFIG_FILE_NAME, [
    'cwd',
    'project-root',
    'config-dir',
    'config-subdirs',
  ]);
}

/**
 * CLI - Commands - Config IO - List Worker Folders.
 *
 * Returns sorted absolute paths to named worker folders under the user's XDG
 * config directory that contain a config.json file.
 *
 * @returns {Cli_Commands_ConfigIo_ListWorkerFolders_Returns}
 *
 * @since UNRELEASED
 */
function listWorkerFolders(): Cli_Commands_ConfigIo_ListWorkerFolders_Returns {
  return Bootstrap.listConfigSubdirs(APP_NAME, CONFIG_FILE_NAME);
}

/**
 * CLI - Commands - Config IO - Create Worker Folder.
 *
 * Validates a worker folder slug via Nova Bootstrap, creates the named XDG
 * subdirectory, and seeds config.json from config.sample.json.
 *
 * @param {Cli_Commands_ConfigIo_CreateWorkerFolder_FolderName} folderName - Folder name.
 *
 * @returns {Cli_Commands_ConfigIo_CreateWorkerFolder_Returns}
 *
 * @since UNRELEASED
 */
function createWorkerFolder(folderName: Cli_Commands_ConfigIo_CreateWorkerFolder_FolderName): Cli_Commands_ConfigIo_CreateWorkerFolder_Returns {
  if (Bootstrap.isValidConfigSubdirName(folderName) === false) {
    throw new Error(`Invalid worker folder name "${folderName}". ${workerFolderNameRule}`);
  }

  const plannedDir: Cli_Commands_ConfigIo_CreateWorkerFolder_PlannedDir = Bootstrap.getConfigSubdirPath(APP_NAME, folderName);
  const rootExisted: Cli_Commands_ConfigIo_CreateWorkerFolder_RootExisted = existsSync(dirname(plannedDir));
  const folderExisted: Cli_Commands_ConfigIo_CreateWorkerFolder_FolderExisted = existsSync(plannedDir);
  const folderDir: Cli_Commands_ConfigIo_CreateWorkerFolder_FolderDir = Bootstrap.getConfigSubdir(APP_NAME, folderName);
  const configPath: Cli_Commands_ConfigIo_CreateWorkerFolder_ConfigPath = join(folderDir, CONFIG_FILE_NAME);

  makeNewFolderPrivate(dirname(folderDir), rootExisted);
  makeNewFolderPrivate(folderDir, folderExisted);

  if (existsSync(configPath) === true) {
    throw new Error(`Worker folder "${folderName}" already has a "config.json" at "${configPath}".`);
  }

  const samplePath: Cli_Commands_ConfigIo_CreateWorkerFolder_SamplePath = getConfigSamplePath();
  const sampleConfig: Cli_Commands_ConfigIo_CreateWorkerFolder_SampleConfig = configSchema.parse(loadConfig(samplePath));

  saveConfig(configPath, {
    ...sampleConfig,
    settings: {
      ...sampleConfig['settings'],
      worker_name: folderName,
    },
  });

  return configPath;
}

/**
 * CLI - Commands - Config IO - Has Legacy Root Config.
 *
 * Checks whether any legacy un-namespaced root configuration entry exists
 * directly inside the app's XDG config root without creating directories.
 *
 * @returns {Cli_Commands_ConfigIo_HasLegacyRootConfig_Returns}
 *
 * @since UNRELEASED
 */
function hasLegacyRootConfig(): Cli_Commands_ConfigIo_HasLegacyRootConfig_Returns {
  let configDir: Cli_Commands_ConfigIo_HasLegacyRootConfig_ConfigDir = '';

  try {
    configDir = dirname(Bootstrap.getConfigSubdirPath(APP_NAME, DEFAULT_WORKER_FOLDER));
  } catch {
    return false;
  }

  if (existsSync(configDir) === false) {
    return false;
  }

  return legacyRootConfigEntries.some((entry) => existsSync(join(configDir, entry)) === true);
}

/**
 * CLI - Commands - Config IO - Paired Config Entries.
 *
 * config.json and the .env holding its secrets, which always move together, so a
 * migration never leaves a config without its .env or the other way round.
 *
 * @since UNRELEASED
 */
const pairedConfigEntries: Cli_Commands_ConfigIo_PairedConfigEntries = [
  CONFIG_FILE_NAME,
  '.env',
];

/**
 * CLI - Commands - Config IO - Is Entry Taken.
 *
 * Whether anything sits at the path, a dangling symlink included, which existsSync
 * reports as missing because it follows the link.
 *
 * @param {Cli_Commands_ConfigIo_IsEntryTaken_EntryPath} entryPath - Entry path.
 *
 * @returns {Cli_Commands_ConfigIo_IsEntryTaken_Returns}
 *
 * @since UNRELEASED
 */
function isEntryTaken(entryPath: Cli_Commands_ConfigIo_IsEntryTaken_EntryPath): Cli_Commands_ConfigIo_IsEntryTaken_Returns {
  try {
    lstatSync(entryPath);

    return true;
  } catch {
    return false;
  }
}

/**
 * CLI - Commands - Config IO - Migrate Legacy Root Config.
 *
 * Moves legacy root config files into a named worker folder. When the folder
 * already has a config.json or .env, every old file stays at the root, so a
 * config.json never ends up apart from its .env or the files built from it.
 *
 * @param {Cli_Commands_ConfigIo_MigrateLegacyRootConfig_TargetFolder} [targetFolder] - Target folder.
 *
 * @returns {Cli_Commands_ConfigIo_MigrateLegacyRootConfig_Returns}
 *
 * @since UNRELEASED
 */
function migrateLegacyRootConfig(targetFolder: Cli_Commands_ConfigIo_MigrateLegacyRootConfig_TargetFolder = DEFAULT_WORKER_FOLDER): Cli_Commands_ConfigIo_MigrateLegacyRootConfig_Returns {
  const targetPath: Cli_Commands_ConfigIo_MigrateLegacyRootConfig_TargetPath = Bootstrap.getConfigSubdirPath(APP_NAME, targetFolder);
  const takenEntries: Cli_Commands_ConfigIo_MigrateLegacyRootConfig_TakenEntries = pairedConfigEntries.filter((entry) => isEntryTaken(join(targetPath, entry)) === true);

  if (takenEntries.length === 0) {
    const targetExisted: Cli_Commands_ConfigIo_MigrateLegacyRootConfig_TargetExisted = existsSync(targetPath);
    const migration: Cli_Commands_ConfigIo_MigrateLegacyRootConfig_Migration = Bootstrap.migrateRootConfigToSubdir(APP_NAME, targetFolder, [...legacyRootConfigEntries]);

    makeNewFolderPrivate(targetPath, targetExisted);

    return {
      ...migration,
      takenEntries,
    };
  }

  const rootDir: Cli_Commands_ConfigIo_MigrateLegacyRootConfig_RootDir = dirname(targetPath);

  return {
    targetPath,
    moved: [],
    skipped: legacyRootConfigEntries.filter((entry) => existsSync(join(rootDir, entry)) === true),
    missing: legacyRootConfigEntries.filter((entry) => existsSync(join(rootDir, entry)) === false),
    takenEntries,
  };
}

/**
 * CLI - Commands - Config IO - Get Migrate Skipped Message.
 *
 * The warning after a migration that skipped files. When the target already had a
 * config.json or .env, it names the files left at the root and why.
 *
 * @param {Cli_Commands_ConfigIo_GetMigrateSkippedMessage_Result} result - Result.
 *
 * @returns {Cli_Commands_ConfigIo_GetMigrateSkippedMessage_Returns}
 *
 * @since UNRELEASED
 */
function getMigrateSkippedMessage(result: Cli_Commands_ConfigIo_GetMigrateSkippedMessage_Result): Cli_Commands_ConfigIo_GetMigrateSkippedMessage_Returns {
  if (result['takenEntries'].length === 0) {
    return `Skipped existing entries in "${result['targetPath']}": ${result['skipped'].join(', ')}.`;
  }

  const leftNames: Cli_Commands_ConfigIo_GetMigrateSkippedMessage_LeftNames = (result['skipped']['length'] > 1) ? `${result['skipped'].slice(0, -1).join(', ')} and ${result['skipped'][result['skipped']['length'] - 1] ?? ''}` : (result['skipped'][0] ?? '');

  return `Left ${leftNames} in "${dirname(result['targetPath'])}" because "${result['targetPath']}" already has a ${result['takenEntries'].join(' and a ')}.`;
}

/**
 * CLI - Commands - Config IO - Rename Worker Folder.
 *
 * Validates both slugs and atomically renames an existing named XDG worker
 * folder without overwriting existing destinations or following symlinks.
 *
 * @param {Cli_Commands_ConfigIo_RenameWorkerFolder_OldName} oldName - Old name.
 * @param {Cli_Commands_ConfigIo_RenameWorkerFolder_NewName} newName - New name.
 *
 * @returns {Cli_Commands_ConfigIo_RenameWorkerFolder_Returns}
 *
 * @since UNRELEASED
 */
function renameWorkerFolder(
  oldName: Cli_Commands_ConfigIo_RenameWorkerFolder_OldName,
  newName: Cli_Commands_ConfigIo_RenameWorkerFolder_NewName,
): Cli_Commands_ConfigIo_RenameWorkerFolder_Returns {
  return Bootstrap.renameConfigSubdir(APP_NAME, oldName, newName);
}

/**
 * CLI - Commands - Config IO - Delete Worker Folder.
 *
 * Validates the folder slug and deletes an existing named XDG worker folder
 * and its nested files cleanly without following external symlinks.
 *
 * @param {Cli_Commands_ConfigIo_DeleteWorkerFolder_FolderName} folderName - Folder name.
 *
 * @returns {Cli_Commands_ConfigIo_DeleteWorkerFolder_Returns}
 *
 * @since UNRELEASED
 */
function deleteWorkerFolder(folderName: Cli_Commands_ConfigIo_DeleteWorkerFolder_FolderName): Cli_Commands_ConfigIo_DeleteWorkerFolder_Returns {
  Bootstrap.deleteConfigSubdir(APP_NAME, folderName);

  return;
}

/**
 * CLI - Commands - Config IO - Tracked Worker Env Values.
 *
 * Tracks environment variables introduced or updated by worker-scoped .env
 * files during this process so switching workers restores the prior shell
 * environment without leaking secrets between workers.
 *
 * @since UNRELEASED
 */
const trackedWorkerEnvValues: Cli_Commands_ConfigIo_TrackedWorkerEnvValues = new Map();

/**
 * CLI - Commands - Config IO - Reset Tracked Worker Env.
 *
 * Restores any environment variables previously loaded or written for a worker
 * folder back to their pre-worker shell values, leaving untouched any key that
 * was overwritten externally.
 *
 * @returns {Cli_Commands_ConfigIo_ResetTrackedWorkerEnv_Returns}
 *
 * @since UNRELEASED
 */
function resetTrackedWorkerEnv(): Cli_Commands_ConfigIo_ResetTrackedWorkerEnv_Returns {
  for (const trackedEntry of trackedWorkerEnvValues.entries()) {
    const key: Cli_Commands_ConfigIo_ResetTrackedWorkerEnv_Key = trackedEntry[0];
    const entry: Cli_Commands_ConfigIo_ResetTrackedWorkerEnv_Entry = trackedEntry[1];

    if (process.env[key] === entry['loadedValue']) {
      if (entry['originalValue'] === undefined) {
        Reflect.deleteProperty(process.env, key);
      } else {
        Reflect.set(process.env, key, entry['originalValue']);
      }
    }
  }

  trackedWorkerEnvValues.clear();

  return;
}

/**
 * CLI - Commands - Config IO - Set Tracked Env Value.
 *
 * Updates one environment variable for the active worker while recording its
 * pre-worker shell value so switching workers later resets it cleanly.
 *
 * @param {Cli_Commands_ConfigIo_SetTrackedEnvValue_Key}   key   - Key.
 * @param {Cli_Commands_ConfigIo_SetTrackedEnvValue_Value} value - Value.
 *
 * @returns {Cli_Commands_ConfigIo_SetTrackedEnvValue_Returns}
 *
 * @since UNRELEASED
 */
function setTrackedEnvValue(
  key: Cli_Commands_ConfigIo_SetTrackedEnvValue_Key,
  value: Cli_Commands_ConfigIo_SetTrackedEnvValue_Value,
): Cli_Commands_ConfigIo_SetTrackedEnvValue_Returns {
  const existing: Cli_Commands_ConfigIo_SetTrackedEnvValue_Existing = trackedWorkerEnvValues.get(key);
  const originalValue: Cli_Commands_ConfigIo_SetTrackedEnvValue_OriginalValue = (existing !== undefined) ? existing['originalValue'] : process.env[key];

  Reflect.set(process.env, key, value);

  trackedWorkerEnvValues.set(key, {
    loadedValue: value,
    originalValue,
  });

  return;
}

/**
 * CLI - Commands - Config IO - Get Loaded Env File Path.
 *
 * The file Bootstrap.loadEnv reads for a folder: .env, or .env.<profile> when Nova env
 * profiles are on, so a skipped key is reported against the file that set it.
 *
 * @param {Cli_Commands_ConfigIo_GetLoadedEnvFilePath_ConfigDir} configDir - Config dir.
 *
 * @returns {Cli_Commands_ConfigIo_GetLoadedEnvFilePath_Returns}
 *
 * @since UNRELEASED
 */
function getLoadedEnvFilePath(configDir: Cli_Commands_ConfigIo_GetLoadedEnvFilePath_ConfigDir): Cli_Commands_ConfigIo_GetLoadedEnvFilePath_Returns {
  if (Bootstrap.resolveEnvConfig(configDir)['profilesEnabled'] === true) {
    return join(configDir, `.env.${Bootstrap.getEnvProfile()}`);
  }

  return join(configDir, '.env');
}

/**
 * CLI - Commands - Config IO - Find Node Env Keys.
 *
 * Lists the NODE_* keys, such as NODE_OPTIONS, that a .env file sets, each once,
 * so loadEnvForConfig reports them even when the value matches the shell.
 *
 * @param {Cli_Commands_ConfigIo_FindNodeEnvKeys_EnvFilePath} envFilePath - Env file path.
 *
 * @returns {Cli_Commands_ConfigIo_FindNodeEnvKeys_Returns}
 *
 * @since UNRELEASED
 */
function findNodeEnvKeys(envFilePath: Cli_Commands_ConfigIo_FindNodeEnvKeys_EnvFilePath): Cli_Commands_ConfigIo_FindNodeEnvKeys_Returns {
  if (existsSync(envFilePath) === false) {
    return [];
  }

  const nodeKeys: Cli_Commands_ConfigIo_FindNodeEnvKeys_NodeKeys = [];

  for (const line of readFileSync(envFilePath, 'utf-8').split(envFileLineBreakPattern)) {
    const entry: Cli_Commands_ConfigIo_FindNodeEnvKeys_Entry = parseEnvLine(line);

    if (
      entry !== undefined
      && nodeEnvKeyPattern.test(entry['key']) === true
      && nodeKeys.includes(entry['key']) === false
    ) {
      nodeKeys.push(entry['key']);
    }
  }

  return nodeKeys;
}

/**
 * CLI - Commands - Config IO - Load Env For Config.
 *
 * Resets earlier worker .env values, then loads only the .env beside the active config.json,
 * so one Worker never picks up another's secrets. Any NODE_* key the load added or
 * changed is put back, whichever file (.env or .env.<profile>) set it.
 *
 * @param {Cli_Commands_ConfigIo_LoadEnvForConfig_ConfigDir} configDir - Config dir.
 *
 * @returns {Cli_Commands_ConfigIo_LoadEnvForConfig_Returns}
 *
 * @since UNRELEASED
 */
function loadEnvForConfig(configDir: Cli_Commands_ConfigIo_LoadEnvForConfig_ConfigDir): Cli_Commands_ConfigIo_LoadEnvForConfig_Returns {
  resetTrackedWorkerEnv();

  const previousEnv: Cli_Commands_ConfigIo_LoadEnvForConfig_PreviousEnv = new Map(Object.entries(process.env));
  const envFilePath: Cli_Commands_ConfigIo_LoadEnvForConfig_EnvFilePath = getLoadedEnvFilePath(configDir);

  // The file is scanned too, so a key whose value already matches the shell is still reported.
  const skippedKeys: Cli_Commands_ConfigIo_LoadEnvForConfig_SkippedKeys = new Set(findNodeEnvKeys(envFilePath));

  try {
    Bootstrap.loadEnv(configDir);
  } finally {
    // Track keys loaded before a failure too, so the next switch resets them.
    for (const envEntry of Object.entries(process.env)) {
      const key: Cli_Commands_ConfigIo_LoadEnvForConfig_Key = envEntry[0];
      const currentValue: Cli_Commands_ConfigIo_LoadEnvForConfig_CurrentValue = envEntry[1];
      const previousValue: Cli_Commands_ConfigIo_LoadEnvForConfig_PreviousValue = previousEnv.get(key);

      if (currentValue === undefined || previousValue === currentValue) {
        continue;
      }

      // NODE_* keys change how Node.js runs this CLI and every child it starts, so a worker .env can't set them.
      if (nodeEnvKeyPattern.test(key) === true) {
        if (previousValue === undefined) {
          Reflect.deleteProperty(process.env, key);
        } else {
          Reflect.set(process.env, key, previousValue);
        }

        skippedKeys.add(key);

        continue;
      }

      trackedWorkerEnvValues.set(key, {
        loadedValue: currentValue,
        originalValue: previousValue,
      });
    }
  }

  // Sorted, because the order of process.env is not the order of the file.
  for (const skippedKey of [...skippedKeys].toSorted((a, b) => a.localeCompare(b))) {
    // stderr keeps command output (such as notifier list) clean for scripts. The value is never printed.
    process.stderr.write(`Skipped ${skippedKey} in "${envFilePath}". The CLI doesn't load NODE_* keys from a worker .env.\n`);
  }

  return;
}

/**
 * CLI - Commands - Config IO - Find Active Config Dir.
 *
 * Returns the folder whose config.json commands use when no --worker or --config
 * is given, searching the working directory, project root, and worker folders
 * without creating anything.
 *
 * @returns {Cli_Commands_ConfigIo_FindActiveConfigDir_Returns}
 *
 * @since UNRELEASED
 */
function findActiveConfigDir(): Cli_Commands_ConfigIo_FindActiveConfigDir_Returns {
  return Bootstrap.resolveFileDir(APP_NAME, CONFIG_FILE_NAME, [
    'cwd',
    'project-root',
    'config-dir',
    'config-subdirs',
  ]);
}

/**
 * CLI - Commands - Config IO - Get Worker Folder Name.
 *
 * Returns the worker folder name when config.json sits directly inside a worker
 * folder, or undefined for a config.json anywhere else.
 *
 * @param {Cli_Commands_ConfigIo_GetWorkerFolderName_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Commands_ConfigIo_GetWorkerFolderName_Returns}
 *
 * @since UNRELEASED
 */
function getWorkerFolderName(configPath: Cli_Commands_ConfigIo_GetWorkerFolderName_ConfigPath): Cli_Commands_ConfigIo_GetWorkerFolderName_Returns {
  let configRoot: Cli_Commands_ConfigIo_GetWorkerFolderName_ConfigRoot = '';

  try {
    configRoot = dirname(Bootstrap.getConfigSubdirPath(APP_NAME, DEFAULT_WORKER_FOLDER));
  } catch {
    return undefined;
  }

  const folderDir: Cli_Commands_ConfigIo_GetWorkerFolderName_FolderDir = dirname(resolve(configPath));
  const folderName: Cli_Commands_ConfigIo_GetWorkerFolderName_FolderName = basename(folderDir);

  if (dirname(folderDir) !== resolve(configRoot) || Bootstrap.isValidConfigSubdirName(folderName) === false) {
    return undefined;
  }

  return folderName;
}

/**
 * CLI - Commands - Config IO - Get Command Hint.
 *
 * Builds an "npx branded-short-links <command>" line for messages, adding --worker
 * when the config lives in a worker folder so the command targets the same Worker.
 *
 * @param {Cli_Commands_ConfigIo_GetCommandHint_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_ConfigIo_GetCommandHint_Command}    command    - Command.
 *
 * @returns {Cli_Commands_ConfigIo_GetCommandHint_Returns}
 *
 * @since UNRELEASED
 */
function getCommandHint(configPath: Cli_Commands_ConfigIo_GetCommandHint_ConfigPath, command: Cli_Commands_ConfigIo_GetCommandHint_Command): Cli_Commands_ConfigIo_GetCommandHint_Returns {
  const folderName: Cli_Commands_ConfigIo_GetCommandHint_FolderName = (configPath === undefined) ? undefined : getWorkerFolderName(configPath);

  if (folderName === undefined) {
    return `npx ${APP_NAME} ${command}`;
  }

  return `npx ${APP_NAME} ${command} --worker ${folderName}`;
}

/**
 * CLI - Commands - Config IO - Get Deploy Hint.
 *
 * Builds the "Run deploy to apply" hint, adding --worker when the change was
 * made in a worker folder so the hint deploys the same Worker.
 *
 * @param {Cli_Commands_ConfigIo_GetDeployHint_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Commands_ConfigIo_GetDeployHint_Returns}
 *
 * @since UNRELEASED
 */
function getDeployHint(configPath: Cli_Commands_ConfigIo_GetDeployHint_ConfigPath): Cli_Commands_ConfigIo_GetDeployHint_Returns {
  return `Run "${getCommandHint(configPath, 'deploy')}" to apply.`;
}

/**
 * CLI - Commands - Config IO - Get Created Worker Folder Message.
 *
 * The one line shown wherever a worker folder is created, whether by the worker
 * create command, the menu, or the first run.
 *
 * @param {Cli_Commands_ConfigIo_GetCreatedWorkerFolderMessage_FolderName} folderName - Folder name.
 * @param {Cli_Commands_ConfigIo_GetCreatedWorkerFolderMessage_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Commands_ConfigIo_GetCreatedWorkerFolderMessage_Returns}
 *
 * @since UNRELEASED
 */
function getCreatedWorkerFolderMessage(
  folderName: Cli_Commands_ConfigIo_GetCreatedWorkerFolderMessage_FolderName,
  configPath: Cli_Commands_ConfigIo_GetCreatedWorkerFolderMessage_ConfigPath,
): Cli_Commands_ConfigIo_GetCreatedWorkerFolderMessage_Returns {
  return `Created worker folder "${folderName}" at "${configPath}".`;
}

/**
 * CLI - Commands - Config IO - Get Delete Worker Folder Prompt.
 *
 * Builds the delete confirmation, which says the folder's .env secrets go too,
 * what losing the pepper means, and that the deployed Worker stays.
 *
 * @param {Cli_Commands_ConfigIo_GetDeleteWorkerFolderPrompt_FolderName} folderName - Folder name.
 * @param {Cli_Commands_ConfigIo_GetDeleteWorkerFolderPrompt_InUse}      inUse      - In use.
 *
 * @returns {Cli_Commands_ConfigIo_GetDeleteWorkerFolderPrompt_Returns}
 *
 * @since UNRELEASED
 */
function getDeleteWorkerFolderPrompt(
  folderName: Cli_Commands_ConfigIo_GetDeleteWorkerFolderPrompt_FolderName,
  inUse: Cli_Commands_ConfigIo_GetDeleteWorkerFolderPrompt_InUse,
): Cli_Commands_ConfigIo_GetDeleteWorkerFolderPrompt_Returns {
  const inUseNote: Cli_Commands_ConfigIo_GetDeleteWorkerFolderPrompt_InUseNote = (inUse === true) ? ' (currently in use)' : '';

  return [
    `Delete worker folder "${folderName}"${inUseNote}?`,
    'Its .env file goes too, with the Cloudflare API token and BSL_TOKEN_PEPPER.',
    'In Database mode, losing the pepper breaks existing access keys.',
    'The deployed Worker and its databases stay on Cloudflare.',
  ].join(' ');
}

/**
 * CLI - Commands - Config IO - Resolve Active Config Path.
 *
 * Resolves the active config.json path from an explicit path, an existing named
 * worker folder, or Bootstrap discovery, seeding from config.sample.json into
 * the default worker folder on first run when no config exists yet.
 *
 * @param {Cli_Commands_ConfigIo_ResolveActiveConfigPath_ExplicitPath} [explicitPath] - Explicit path.
 * @param {Cli_Commands_ConfigIo_ResolveActiveConfigPath_WorkerFolder} [workerFolder] - Worker folder.
 *
 * @returns {Cli_Commands_ConfigIo_ResolveActiveConfigPath_Returns}
 *
 * @since UNRELEASED
 */
function resolveActiveConfigPath(
  explicitPath?: Cli_Commands_ConfigIo_ResolveActiveConfigPath_ExplicitPath,
  workerFolder?: Cli_Commands_ConfigIo_ResolveActiveConfigPath_WorkerFolder,
): Cli_Commands_ConfigIo_ResolveActiveConfigPath_Returns {
  if (explicitPath !== undefined && explicitPath.trim() !== '') {
    return resolve(explicitPath);
  }

  if (workerFolder !== undefined && workerFolder.trim() !== '') {
    if (Bootstrap.isValidConfigSubdirName(workerFolder) === false) {
      throw new Error(`Invalid worker folder name "${workerFolder}". ${workerFolderNameRule}`);
    }

    const folderDir: Cli_Commands_ConfigIo_ResolveActiveConfigPath_FolderDir = Bootstrap.getConfigSubdirPath(APP_NAME, workerFolder);
    const folderConfigPath: Cli_Commands_ConfigIo_ResolveActiveConfigPath_FolderConfigPath = join(folderDir, CONFIG_FILE_NAME);

    if (existsSync(folderConfigPath) === false) {
      throw new Error(`Worker folder "${workerFolder}" does not exist. Run "npx ${APP_NAME} worker list".`);
    }

    return folderConfigPath;
  }

  // Checked before the search below, which creates the config folder when it's missing.
  let rootExisted: Cli_Commands_ConfigIo_ResolveActiveConfigPath_RootExisted = true;

  try {
    rootExisted = existsSync(dirname(Bootstrap.getConfigSubdirPath(APP_NAME, DEFAULT_WORKER_FOLDER)));
  } catch {
    // A broken "default" entry is reported below only when the default folder is needed.
  }

  const discoveredDir: Cli_Commands_ConfigIo_ResolveActiveConfigPath_DiscoveredDir = findActiveConfigDir();

  if (discoveredDir !== undefined) {
    try {
      makeNewFolderPrivate(dirname(Bootstrap.getConfigSubdirPath(APP_NAME, DEFAULT_WORKER_FOLDER)), rootExisted);
    } catch {
      // A broken "default" entry doesn't matter when the config.json was found elsewhere.
    }

    return join(discoveredDir, CONFIG_FILE_NAME);
  }

  const plannedDefaultDir: Cli_Commands_ConfigIo_ResolveActiveConfigPath_PlannedDefaultDir = Bootstrap.getConfigSubdirPath(APP_NAME, DEFAULT_WORKER_FOLDER);
  const defaultExisted: Cli_Commands_ConfigIo_ResolveActiveConfigPath_DefaultExisted = existsSync(plannedDefaultDir);
  const defaultDir: Cli_Commands_ConfigIo_ResolveActiveConfigPath_DefaultDir = Bootstrap.getConfigSubdir(APP_NAME, DEFAULT_WORKER_FOLDER);

  makeNewFolderPrivate(dirname(defaultDir), rootExisted);
  makeNewFolderPrivate(defaultDir, defaultExisted);

  const configPath: Cli_Commands_ConfigIo_ResolveActiveConfigPath_ConfigPath = join(defaultDir, CONFIG_FILE_NAME);
  const samplePath: Cli_Commands_ConfigIo_ResolveActiveConfigPath_SamplePath = getConfigSamplePath();

  if (existsSync(configPath) === false) {
    mkdirSync(dirname(configPath), { recursive: true });
    writeConfigFile(configPath, readFileSync(samplePath, 'utf-8'));

    // stderr keeps command output (such as notifier list) clean for scripts.
    process.stderr.write(`${getCreatedWorkerFolderMessage(DEFAULT_WORKER_FOLDER, configPath)}\n`);
  }

  return configPath;
}

export {
  createWorkerFolder,
  deleteWorkerFolder,
  discoverConfigDirs,
  findActiveConfigDir,
  getCommandHint,
  getCreatedWorkerFolderMessage,
  getDeleteWorkerFolderPrompt,
  getDeployHint,
  getMigrateSkippedMessage,
  getWorkerFolderName,
  hasLegacyRootConfig,
  listWorkerFolders,
  loadConfig,
  loadEnvForConfig,
  migrateLegacyRootConfig,
  normalizeConfig,
  renameWorkerFolder,
  resolveActiveConfigPath,
  resetTrackedWorkerEnv,
  restoreConfigBackup,
  saveConfig,
  saveDatabaseConfig,
  setTrackedEnvValue,
  sweepStaleTempFiles,
  writeConfigBackup,
  writeConfigFile,
};
