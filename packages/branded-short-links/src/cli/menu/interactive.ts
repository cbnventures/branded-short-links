import { existsSync } from 'node:fs';
import {
  basename, dirname, join, resolve,
} from 'node:path';

import { Bootstrap, CLIHeader, Logger } from '@cbnventures/nova/toolkit';
import chalk from 'chalk';
import prompts from 'prompts';

import {
  APP_NAME,
  CONFIG_FILE_NAME,
  DEFAULT_WORKER_FOLDER,
  workerFolderNameRule,
} from '../../lib/item.js';
import { getPackageVersion } from '../../lib/package-runtime.js';
import { baseDomainPattern, shortcodePattern } from '../../lib/regex.js';
import {
  createWorkerFolder,
  deleteWorkerFolder,
  discoverConfigDirs,
  getCreatedWorkerFolderMessage,
  getDeleteWorkerFolderPrompt,
  getDeployHint,
  getMigrateSkippedMessage,
  getWorkerFolderName,
  hasLegacyRootConfig,
  listWorkerFolders,
  loadEnvForConfig,
  migrateLegacyRootConfig,
  renameWorkerFolder,
  resolveActiveConfigPath,
} from '../commands/config-io.js';
import { isKeptValue, startWorkerCommand } from '../commands/database-content.js';
import { deploy } from '../commands/deploy.js';
import { getSettings, updateSettings } from '../commands/settings.js';
import {
  addMenuLink,
  editMenuLink,
  editMenuTracker,
  getMenuFallbackUrl,
  getMenuRootPage,
  listMenuLinks,
  listMenuTrackers,
  removedNote,
  removeMenuLink,
  removeMenuTracker,
  saveMenuTracker,
  setMenuFallbackUrl,
  setMenuRootPage,
} from './content-store.js';
import {
  accessMenu,
  chooseLinkStorage,
  databaseMenu,
  readLinkStorage,
  switchLinkStorage,
} from './database.js';
import { notifiersMenu } from './notifiers.js';

import type {
  Cli_Menu_Interactive_AddTrackerFlow_ConfigPath,
  Cli_Menu_Interactive_AddTrackerFlow_ErrorMessage,
  Cli_Menu_Interactive_AddTrackerFlow_Fields,
  Cli_Menu_Interactive_AddTrackerFlow_FieldsApiKey,
  Cli_Menu_Interactive_AddTrackerFlow_FieldsApiKeyAsString,
  Cli_Menu_Interactive_AddTrackerFlow_FieldsApiSecret,
  Cli_Menu_Interactive_AddTrackerFlow_FieldsApiSecretAsString,
  Cli_Menu_Interactive_AddTrackerFlow_FieldsHost,
  Cli_Menu_Interactive_AddTrackerFlow_FieldsHostAsString,
  Cli_Menu_Interactive_AddTrackerFlow_FieldsMeasurementId,
  Cli_Menu_Interactive_AddTrackerFlow_FieldsMeasurementIdAsString,
  Cli_Menu_Interactive_AddTrackerFlow_FieldsServer,
  Cli_Menu_Interactive_AddTrackerFlow_FieldsServerAsString,
  Cli_Menu_Interactive_AddTrackerFlow_FieldsToken,
  Cli_Menu_Interactive_AddTrackerFlow_FieldsTokenAsString,
  Cli_Menu_Interactive_AddTrackerFlow_FieldsTopic,
  Cli_Menu_Interactive_AddTrackerFlow_FieldsTopicAsString,
  Cli_Menu_Interactive_AddTrackerFlow_Name,
  Cli_Menu_Interactive_AddTrackerFlow_NameAsString,
  Cli_Menu_Interactive_AddTrackerFlow_NameResponse,
  Cli_Menu_Interactive_AddTrackerFlow_NtfyFields,
  Cli_Menu_Interactive_AddTrackerFlow_NtfyParsedUrl,
  Cli_Menu_Interactive_AddTrackerFlow_PixelId,
  Cli_Menu_Interactive_AddTrackerFlow_PixelIdAsString,
  Cli_Menu_Interactive_AddTrackerFlow_PixelIdResponse,
  Cli_Menu_Interactive_AddTrackerFlow_PlainParsedUrl,
  Cli_Menu_Interactive_AddTrackerFlow_PlainResolvedToken,
  Cli_Menu_Interactive_AddTrackerFlow_PlainToken,
  Cli_Menu_Interactive_AddTrackerFlow_PlainTokenAsString,
  Cli_Menu_Interactive_AddTrackerFlow_PlainTokenResponse,
  Cli_Menu_Interactive_AddTrackerFlow_PlainTokenValue,
  Cli_Menu_Interactive_AddTrackerFlow_PlainUrl,
  Cli_Menu_Interactive_AddTrackerFlow_PlainUrlResponse,
  Cli_Menu_Interactive_AddTrackerFlow_PosthogFields,
  Cli_Menu_Interactive_AddTrackerFlow_PosthogParsedUrl,
  Cli_Menu_Interactive_AddTrackerFlow_ProxyParsedUrl,
  Cli_Menu_Interactive_AddTrackerFlow_ProxyResolvedToken,
  Cli_Menu_Interactive_AddTrackerFlow_ProxyToken,
  Cli_Menu_Interactive_AddTrackerFlow_ProxyTokenAsString,
  Cli_Menu_Interactive_AddTrackerFlow_ProxyTokenResponse,
  Cli_Menu_Interactive_AddTrackerFlow_ProxyTokenValue,
  Cli_Menu_Interactive_AddTrackerFlow_ProxyUrl,
  Cli_Menu_Interactive_AddTrackerFlow_ProxyUrlResponse,
  Cli_Menu_Interactive_AddTrackerFlow_Replacement,
  Cli_Menu_Interactive_AddTrackerFlow_Replacing,
  Cli_Menu_Interactive_AddTrackerFlow_Returns,
  Cli_Menu_Interactive_AddTrackerFlow_Saved,
  Cli_Menu_Interactive_AddTrackerFlow_TrackerType,
  Cli_Menu_Interactive_AddTrackerFlow_TrackerTypeResponse,
  Cli_Menu_Interactive_AddTrackerFlow_UrlAsString,
  Cli_Menu_Interactive_AskPrompts_CancelState,
  Cli_Menu_Interactive_AskPrompts_Questions,
  Cli_Menu_Interactive_AskPrompts_Result,
  Cli_Menu_Interactive_AskPrompts_Returns,
  Cli_Menu_Interactive_EditTrackerFlow_ConfigPath,
  Cli_Menu_Interactive_EditTrackerFlow_Current,
  Cli_Menu_Interactive_EditTrackerFlow_ErrorMessage,
  Cli_Menu_Interactive_EditTrackerFlow_Name,
  Cli_Menu_Interactive_EditTrackerFlow_NameResponse,
  Cli_Menu_Interactive_EditTrackerFlow_NewType,
  Cli_Menu_Interactive_EditTrackerFlow_NtfyEditFields,
  Cli_Menu_Interactive_EditTrackerFlow_NtfyParsedUrl,
  Cli_Menu_Interactive_EditTrackerFlow_NtfyReverseProxyTokenResponse,
  Cli_Menu_Interactive_EditTrackerFlow_NtfyReverseProxyUpdates,
  Cli_Menu_Interactive_EditTrackerFlow_NtfyReverseProxyUpdatesAsPartial,
  Cli_Menu_Interactive_EditTrackerFlow_NtfyReverseProxyUpdatesKeys,
  Cli_Menu_Interactive_EditTrackerFlow_NtfyReverseProxyUpdatesResolvedToken,
  Cli_Menu_Interactive_EditTrackerFlow_NtfyReverseProxyUpdatesToken,
  Cli_Menu_Interactive_EditTrackerFlow_NtfyReverseProxyUpdatesTokenAsString,
  Cli_Menu_Interactive_EditTrackerFlow_NtfyReverseProxyUpdatesTokenValue,
  Cli_Menu_Interactive_EditTrackerFlow_NtfyReverseProxyUpdatesUrl,
  Cli_Menu_Interactive_EditTrackerFlow_NtfyReverseProxyUrlResponse,
  Cli_Menu_Interactive_EditTrackerFlow_NtfyUpdates,
  Cli_Menu_Interactive_EditTrackerFlow_NtfyUpdatesAsPartial,
  Cli_Menu_Interactive_EditTrackerFlow_NtfyUpdatesKeys,
  Cli_Menu_Interactive_EditTrackerFlow_NtfyUpdatesServer,
  Cli_Menu_Interactive_EditTrackerFlow_NtfyUpdatesToken,
  Cli_Menu_Interactive_EditTrackerFlow_NtfyUpdatesTopic,
  Cli_Menu_Interactive_EditTrackerFlow_PixelId,
  Cli_Menu_Interactive_EditTrackerFlow_PixelIdAsString,
  Cli_Menu_Interactive_EditTrackerFlow_PixelIdResponse,
  Cli_Menu_Interactive_EditTrackerFlow_PlainParsedUrl,
  Cli_Menu_Interactive_EditTrackerFlow_PlainTextTokenResponse,
  Cli_Menu_Interactive_EditTrackerFlow_PlainTextUpdates,
  Cli_Menu_Interactive_EditTrackerFlow_PlainTextUpdatesAsPartial,
  Cli_Menu_Interactive_EditTrackerFlow_PlainTextUpdatesKeys,
  Cli_Menu_Interactive_EditTrackerFlow_PlainTextUpdatesResolvedToken,
  Cli_Menu_Interactive_EditTrackerFlow_PlainTextUpdatesToken,
  Cli_Menu_Interactive_EditTrackerFlow_PlainTextUpdatesTokenAsString,
  Cli_Menu_Interactive_EditTrackerFlow_PlainTextUpdatesTokenValue,
  Cli_Menu_Interactive_EditTrackerFlow_PlainTextUpdatesUrl,
  Cli_Menu_Interactive_EditTrackerFlow_PlainTextUrlResponse,
  Cli_Menu_Interactive_EditTrackerFlow_PosthogEditFields,
  Cli_Menu_Interactive_EditTrackerFlow_PosthogParsedUrl,
  Cli_Menu_Interactive_EditTrackerFlow_PosthogUpdates,
  Cli_Menu_Interactive_EditTrackerFlow_PosthogUpdatesApiKey,
  Cli_Menu_Interactive_EditTrackerFlow_PosthogUpdatesAsPartial,
  Cli_Menu_Interactive_EditTrackerFlow_PosthogUpdatesHost,
  Cli_Menu_Interactive_EditTrackerFlow_PosthogUpdatesKeys,
  Cli_Menu_Interactive_EditTrackerFlow_ProxyParsedUrl,
  Cli_Menu_Interactive_EditTrackerFlow_Returns,
  Cli_Menu_Interactive_EditTrackerFlow_Trackers,
  Cli_Menu_Interactive_EditTrackerFlow_TypeChangeResponse,
  Cli_Menu_Interactive_EditTrackerFlow_Updates,
  Cli_Menu_Interactive_EditTrackerFlow_UpdatesApiSecret,
  Cli_Menu_Interactive_EditTrackerFlow_UpdatesApiSecretAsString,
  Cli_Menu_Interactive_EditTrackerFlow_UpdatesMeasurementId,
  Cli_Menu_Interactive_EditTrackerFlow_UpdatesMeasurementIdAsString,
  Cli_Menu_Interactive_GetWorkerConfigChoices_ConfigDirs,
  Cli_Menu_Interactive_GetWorkerConfigChoices_ConfigPath,
  Cli_Menu_Interactive_GetWorkerConfigChoices_Current,
  Cli_Menu_Interactive_GetWorkerConfigChoices_CurrentConfigPath,
  Cli_Menu_Interactive_GetWorkerConfigChoices_FolderName,
  Cli_Menu_Interactive_GetWorkerConfigChoices_Label,
  Cli_Menu_Interactive_GetWorkerConfigChoices_Returns,
  Cli_Menu_Interactive_InteractiveMenu_Action,
  Cli_Menu_Interactive_InteractiveMenu_ActionResponse,
  Cli_Menu_Interactive_InteractiveMenu_ConfigDirs,
  Cli_Menu_Interactive_InteractiveMenu_ConfigPath,
  Cli_Menu_Interactive_InteractiveMenu_ErrorMessage,
  Cli_Menu_Interactive_InteractiveMenu_Header,
  Cli_Menu_Interactive_InteractiveMenu_ManagedPath,
  Cli_Menu_Interactive_InteractiveMenu_Returns,
  Cli_Menu_Interactive_InteractiveMenu_Running,
  Cli_Menu_Interactive_InteractiveMenu_SwitchPath,
  Cli_Menu_Interactive_InteractiveMenu_Version,
  Cli_Menu_Interactive_LinksMenu_Action,
  Cli_Menu_Interactive_LinksMenu_ActionResponse,
  Cli_Menu_Interactive_LinksMenu_AddErrorMessage,
  Cli_Menu_Interactive_LinksMenu_Answers,
  Cli_Menu_Interactive_LinksMenu_AnswersHttpResponse,
  Cli_Menu_Interactive_LinksMenu_AnswersHttpResponseAsCode,
  Cli_Menu_Interactive_LinksMenu_AnswersRedirectUrl,
  Cli_Menu_Interactive_LinksMenu_AnswersRedirectUrlAsString,
  Cli_Menu_Interactive_LinksMenu_AnswersShortcode,
  Cli_Menu_Interactive_LinksMenu_AnswersShortcodeAsString,
  Cli_Menu_Interactive_LinksMenu_ConfigPath,
  Cli_Menu_Interactive_LinksMenu_Confirmed,
  Cli_Menu_Interactive_LinksMenu_ConfirmedResponse,
  Cli_Menu_Interactive_LinksMenu_Current,
  Cli_Menu_Interactive_LinksMenu_CurrentFallback,
  Cli_Menu_Interactive_LinksMenu_CurrentHttpResponse,
  Cli_Menu_Interactive_LinksMenu_CurrentRedirectUrl,
  Cli_Menu_Interactive_LinksMenu_CurrentRootPage,
  Cli_Menu_Interactive_LinksMenu_EditErrorMessage,
  Cli_Menu_Interactive_LinksMenu_EditParsedUrl,
  Cli_Menu_Interactive_LinksMenu_EditUpdates,
  Cli_Menu_Interactive_LinksMenu_EditUpdatesAsPartial,
  Cli_Menu_Interactive_LinksMenu_FallbackAction,
  Cli_Menu_Interactive_LinksMenu_FallbackActionResponse,
  Cli_Menu_Interactive_LinksMenu_FallbackChoices,
  Cli_Menu_Interactive_LinksMenu_FallbackErrorMessage,
  Cli_Menu_Interactive_LinksMenu_FallbackMessage,
  Cli_Menu_Interactive_LinksMenu_FallbackParsedUrl,
  Cli_Menu_Interactive_LinksMenu_HttpCodeIdx,
  Cli_Menu_Interactive_LinksMenu_HttpCodeInitial,
  Cli_Menu_Interactive_LinksMenu_HttpCodes,
  Cli_Menu_Interactive_LinksMenu_InMenu,
  Cli_Menu_Interactive_LinksMenu_Links,
  Cli_Menu_Interactive_LinksMenu_ParsedUrl,
  Cli_Menu_Interactive_LinksMenu_RemoveErrorMessage,
  Cli_Menu_Interactive_LinksMenu_RemoveLinks,
  Cli_Menu_Interactive_LinksMenu_RemoveShortcode,
  Cli_Menu_Interactive_LinksMenu_RemoveShortcodeResponse,
  Cli_Menu_Interactive_LinksMenu_RemoveTarget,
  Cli_Menu_Interactive_LinksMenu_Returns,
  Cli_Menu_Interactive_LinksMenu_RootPage,
  Cli_Menu_Interactive_LinksMenu_RootPageAsBoolean,
  Cli_Menu_Interactive_LinksMenu_RootPageErrorMessage,
  Cli_Menu_Interactive_LinksMenu_RootPageResponse,
  Cli_Menu_Interactive_LinksMenu_RootPageState,
  Cli_Menu_Interactive_LinksMenu_Shortcode,
  Cli_Menu_Interactive_LinksMenu_ShortcodeResponse,
  Cli_Menu_Interactive_LinksMenu_Updates,
  Cli_Menu_Interactive_LinksMenu_UpdatesHttpResponse,
  Cli_Menu_Interactive_LinksMenu_UpdatesRedirectUrl,
  Cli_Menu_Interactive_LinksMenu_Url,
  Cli_Menu_Interactive_LinksMenu_UrlAsString,
  Cli_Menu_Interactive_LinksMenu_UrlResponse,
  Cli_Menu_Interactive_LinksMenu_UrlTrimmed,
  Cli_Menu_Interactive_ManageWorkerFolders_Action,
  Cli_Menu_Interactive_ManageWorkerFolders_ActionChoice,
  Cli_Menu_Interactive_ManageWorkerFolders_ActiveConfigPath,
  Cli_Menu_Interactive_ManageWorkerFolders_CandidateDir,
  Cli_Menu_Interactive_ManageWorkerFolders_ConfirmAnswer,
  Cli_Menu_Interactive_ManageWorkerFolders_DeletePickFolder,
  Cli_Menu_Interactive_ManageWorkerFolders_Folders,
  Cli_Menu_Interactive_ManageWorkerFolders_LegacyPresent,
  Cli_Menu_Interactive_ManageWorkerFolders_MigratedConfig,
  Cli_Menu_Interactive_ManageWorkerFolders_NewDir,
  Cli_Menu_Interactive_ManageWorkerFolders_NewName,
  Cli_Menu_Interactive_ManageWorkerFolders_NewNameAnswer,
  Cli_Menu_Interactive_ManageWorkerFolders_NextConfigPath,
  Cli_Menu_Interactive_ManageWorkerFolders_OldFolderDir,
  Cli_Menu_Interactive_ManageWorkerFolders_OldName,
  Cli_Menu_Interactive_ManageWorkerFolders_RemainingConfigs,
  Cli_Menu_Interactive_ManageWorkerFolders_RenamedConfig,
  Cli_Menu_Interactive_ManageWorkerFolders_RenamePickFolder,
  Cli_Menu_Interactive_ManageWorkerFolders_Result,
  Cli_Menu_Interactive_ManageWorkerFolders_Returns,
  Cli_Menu_Interactive_ManageWorkerFolders_TargetAnswer,
  Cli_Menu_Interactive_ManageWorkerFolders_TargetFolderDir,
  Cli_Menu_Interactive_ManageWorkerFolders_TargetName,
  Cli_Menu_Interactive_PersistTracker_ConfigPath,
  Cli_Menu_Interactive_PersistTracker_Replacing,
  Cli_Menu_Interactive_PersistTracker_Returns,
  Cli_Menu_Interactive_PersistTracker_Tracker,
  Cli_Menu_Interactive_PickOrCreateWorkerConfig_CandidateConfig,
  Cli_Menu_Interactive_PickOrCreateWorkerConfig_ConfigDirs,
  Cli_Menu_Interactive_PickOrCreateWorkerConfig_CreatedName,
  Cli_Menu_Interactive_PickOrCreateWorkerConfig_CreatedPath,
  Cli_Menu_Interactive_PickOrCreateWorkerConfig_CurrentConfigPath,
  Cli_Menu_Interactive_PickOrCreateWorkerConfig_FolderAnswer,
  Cli_Menu_Interactive_PickOrCreateWorkerConfig_Pick,
  Cli_Menu_Interactive_PickOrCreateWorkerConfig_Returns,
  Cli_Menu_Interactive_SettingsFlow_BaseDomain,
  Cli_Menu_Interactive_SettingsFlow_BaseDomainResponse,
  Cli_Menu_Interactive_SettingsFlow_ConfigPath,
  Cli_Menu_Interactive_SettingsFlow_CurrentSettings,
  Cli_Menu_Interactive_SettingsFlow_ErrorMessage,
  Cli_Menu_Interactive_SettingsFlow_LinkStorage,
  Cli_Menu_Interactive_SettingsFlow_Returns,
  Cli_Menu_Interactive_SettingsFlow_ShowResponseOutput,
  Cli_Menu_Interactive_SettingsFlow_ShowResponseOutputAsBoolean,
  Cli_Menu_Interactive_SettingsFlow_ShowResponseOutputResponse,
  Cli_Menu_Interactive_SettingsFlow_Storage,
  Cli_Menu_Interactive_SettingsFlow_TrimmedBaseDomain,
  Cli_Menu_Interactive_SettingsFlow_UpdateErrorMessage,
  Cli_Menu_Interactive_SettingsFlow_WorkerName,
  Cli_Menu_Interactive_SettingsFlow_WorkerNameAsString,
  Cli_Menu_Interactive_SettingsFlow_WorkerNameResponse,
  Cli_Menu_Interactive_TrackersMenu_Action,
  Cli_Menu_Interactive_TrackersMenu_ActionResponse,
  Cli_Menu_Interactive_TrackersMenu_ConfigPath,
  Cli_Menu_Interactive_TrackersMenu_Confirmed,
  Cli_Menu_Interactive_TrackersMenu_ConfirmedResponse,
  Cli_Menu_Interactive_TrackersMenu_ErrorMessage,
  Cli_Menu_Interactive_TrackersMenu_InMenu,
  Cli_Menu_Interactive_TrackersMenu_Name,
  Cli_Menu_Interactive_TrackersMenu_NameResponse,
  Cli_Menu_Interactive_TrackersMenu_RemoveTarget,
  Cli_Menu_Interactive_TrackersMenu_Returns,
  Cli_Menu_Interactive_TrackersMenu_Trackers,
} from '../../types/cli/menu/interactive.d.ts';

/**
 * CLI - Menu - Interactive - Persist Tracker.
 *
 * Adds a new tracker or atomically replaces an existing tracker after the full
 * replacement has been collected and validated. Returns false when Database mode
 * found that the tracker changed elsewhere, so nothing was saved.
 *
 * @param {Cli_Menu_Interactive_PersistTracker_ConfigPath} configPath  - Config path.
 * @param {Cli_Menu_Interactive_PersistTracker_Tracker}    tracker     - Tracker.
 * @param {Cli_Menu_Interactive_PersistTracker_Replacing}  [replacing] - Replacing.
 *
 * @returns {Cli_Menu_Interactive_PersistTracker_Returns}
 *
 * @since 2.2.0
 */
async function persistTracker(configPath: Cli_Menu_Interactive_PersistTracker_ConfigPath, tracker: Cli_Menu_Interactive_PersistTracker_Tracker, replacing?: Cli_Menu_Interactive_PersistTracker_Replacing): Cli_Menu_Interactive_PersistTracker_Returns {
  return saveMenuTracker(configPath, tracker, replacing);
}

/**
 * CLI - Menu - Interactive - Ask Prompts.
 *
 * Wraps prompts() with an onCancel handler so Ctrl+C exits the current prompt
 * cleanly without mutating files.
 *
 * @param {Cli_Menu_Interactive_Worker_PromptQuestions} questions - Questions.
 *
 * @returns {Cli_Menu_Interactive_Worker_OptionalPromptResultPromise}
 *
 * @since UNRELEASED
 */
async function askPrompts(questions: Cli_Menu_Interactive_AskPrompts_Questions): Cli_Menu_Interactive_AskPrompts_Returns {
  const cancelState: Cli_Menu_Interactive_AskPrompts_CancelState = { cancelled: false };
  const result: Cli_Menu_Interactive_AskPrompts_Result = await prompts(questions, {
    onCancel: () => {
      Reflect.set(cancelState, 'cancelled', true);

      return false;
    },
  });

  if (cancelState['cancelled'] === true) {
    return undefined;
  }

  return result;
}

/**
 * CLI - Menu - Interactive - Get Worker Config Choices.
 *
 * Builds the worker folder picker choices: each folder as "name (path)" with the
 * current one marked, then Create and Back (or Exit before any folder is open).
 *
 * @param {Cli_Menu_Interactive_GetWorkerConfigChoices_ConfigDirs}        configDirs          - Config dirs.
 * @param {Cli_Menu_Interactive_GetWorkerConfigChoices_CurrentConfigPath} [currentConfigPath] - Current config path.
 *
 * @returns {Cli_Menu_Interactive_GetWorkerConfigChoices_Returns}
 *
 * @since UNRELEASED
 */
function getWorkerConfigChoices(configDirs: Cli_Menu_Interactive_GetWorkerConfigChoices_ConfigDirs, currentConfigPath?: Cli_Menu_Interactive_GetWorkerConfigChoices_CurrentConfigPath): Cli_Menu_Interactive_GetWorkerConfigChoices_Returns {
  return [
    ...configDirs.map((configDir) => {
      const configPath: Cli_Menu_Interactive_GetWorkerConfigChoices_ConfigPath = join(configDir, CONFIG_FILE_NAME);
      const folderName: Cli_Menu_Interactive_GetWorkerConfigChoices_FolderName = getWorkerFolderName(configPath);
      const label: Cli_Menu_Interactive_GetWorkerConfigChoices_Label = (folderName === undefined) ? configPath : `${folderName} (${configDir})`;
      const current: Cli_Menu_Interactive_GetWorkerConfigChoices_Current = currentConfigPath !== undefined && resolve(currentConfigPath) === resolve(configPath);

      return {
        title: (current === true) ? `${label} (current)` : label,
        value: configPath,
      };
    }),
    {
      title: '+ Create new worker folder',
      value: '__create__',
    },
    {
      title: chalk.dim((currentConfigPath === undefined) ? 'Exit' : 'Back'),
      value: '__back__',
    },
  ];
}

/**
 * CLI - Menu - Interactive - Pick Or Create Worker Config.
 *
 * Lets the user select among discovered config.json folders or create a new
 * worker folder seeded from config.sample.json. Returns undefined on Back.
 *
 * @param {Cli_Menu_Interactive_PickOrCreateWorkerConfig_ConfigDirs}        configDirs          - Config dirs.
 * @param {Cli_Menu_Interactive_PickOrCreateWorkerConfig_CurrentConfigPath} [currentConfigPath] - Current config path.
 *
 * @returns {Cli_Menu_Interactive_PickOrCreateWorkerConfig_Returns}
 *
 * @since UNRELEASED
 */
async function pickOrCreateWorkerConfig(configDirs: Cli_Menu_Interactive_PickOrCreateWorkerConfig_ConfigDirs, currentConfigPath?: Cli_Menu_Interactive_PickOrCreateWorkerConfig_CurrentConfigPath): Cli_Menu_Interactive_PickOrCreateWorkerConfig_Returns {
  const pick: Cli_Menu_Interactive_PickOrCreateWorkerConfig_Pick = await askPrompts({
    type: 'select',
    name: 'target',
    message: chalk.cyan('Select a worker folder'),
    choices: getWorkerConfigChoices(configDirs, currentConfigPath),
  });

  if (
    pick === undefined
    || typeof pick['target'] !== 'string'
    || pick['target'] === '__back__'
  ) {
    return undefined;
  }

  if (pick['target'] !== '__create__') {
    return pick['target'];
  }

  const folderAnswer: Cli_Menu_Interactive_PickOrCreateWorkerConfig_FolderAnswer = await askPrompts({
    type: 'text',
    name: 'folderName',
    message: 'New worker folder name (for example, client-a):',
    validate: (value) => {
      if (typeof value !== 'string' || Bootstrap.isValidConfigSubdirName(value.trim()) === false) {
        return workerFolderNameRule;
      }

      try {
        const candidateConfig: Cli_Menu_Interactive_PickOrCreateWorkerConfig_CandidateConfig = join(Bootstrap.getConfigSubdirPath(APP_NAME, value.trim()), CONFIG_FILE_NAME);

        if (existsSync(candidateConfig) === true) {
          return `Worker folder "${value.trim()}" already exists.`;
        }
      } catch (error) {
        return (error instanceof Error) ? error['message'] : String(error);
      }

      return true;
    },
  });

  if (folderAnswer === undefined || typeof folderAnswer['folderName'] !== 'string') {
    return undefined;
  }

  try {
    const createdName: Cli_Menu_Interactive_PickOrCreateWorkerConfig_CreatedName = folderAnswer['folderName'].trim();
    const createdPath: Cli_Menu_Interactive_PickOrCreateWorkerConfig_CreatedPath = createWorkerFolder(createdName);

    Logger.info(getCreatedWorkerFolderMessage(createdName, createdPath));

    return createdPath;
  } catch (error) {
    Logger.error((error instanceof Error) ? error['message'] : String(error));

    return undefined;
  }
}

/**
 * CLI - Menu - Interactive - Manage Worker Folders.
 *
 * Opens the worker folder management submenu for moving old config files into
 * a worker folder, renaming a worker folder, or deleting one with confirmation.
 *
 * @param {Cli_Menu_Interactive_ManageWorkerFolders_ActiveConfigPath} activeConfigPath - Active config path.
 *
 * @returns {Cli_Menu_Interactive_ManageWorkerFolders_Returns}
 *
 * @since UNRELEASED
 */
async function manageWorkerFolders(activeConfigPath: Cli_Menu_Interactive_ManageWorkerFolders_ActiveConfigPath): Cli_Menu_Interactive_ManageWorkerFolders_Returns {
  const legacyPresent: Cli_Menu_Interactive_ManageWorkerFolders_LegacyPresent = hasLegacyRootConfig();
  const actionChoice: Cli_Menu_Interactive_ManageWorkerFolders_ActionChoice = await askPrompts({
    type: 'select',
    name: 'action',
    message: chalk.cyan('Manage Worker Folders'),
    choices: [
      {
        title: (legacyPresent === true) ? 'Move Old Config Files into a Worker Folder (old files found)' : 'Move Old Config Files into a Worker Folder',
        value: 'migrate',
      },
      {
        title: 'Rename Worker Folder',
        value: 'rename',
      },
      {
        title: 'Delete Worker Folder',
        value: 'delete',
      },
      {
        title: chalk.dim('Back'),
        value: 'back',
      },
    ],
  });

  if (
    actionChoice === undefined
    || typeof actionChoice['action'] !== 'string'
    || actionChoice['action'] === 'back'
  ) {
    return undefined;
  }

  const action: Cli_Menu_Interactive_ManageWorkerFolders_Action = actionChoice['action'];

  if (action === 'migrate') {
    if (legacyPresent === false) {
      Logger.info('No old config files found to move.');

      return undefined;
    }

    const targetAnswer: Cli_Menu_Interactive_ManageWorkerFolders_TargetAnswer = await askPrompts({
      type: 'text',
      name: 'targetFolder',
      message: 'Worker folder to move the old files into:',
      initial: DEFAULT_WORKER_FOLDER,
      validate: (value) => {
        if (typeof value !== 'string' || Bootstrap.isValidConfigSubdirName(value.trim()) === false) {
          return workerFolderNameRule;
        }

        try {
          Bootstrap.getConfigSubdirPath(APP_NAME, value.trim());
        } catch (error) {
          return (error instanceof Error) ? error['message'] : String(error);
        }

        return true;
      },
    });

    if (targetAnswer === undefined || typeof targetAnswer['targetFolder'] !== 'string') {
      return undefined;
    }

    try {
      const result: Cli_Menu_Interactive_ManageWorkerFolders_Result = migrateLegacyRootConfig(targetAnswer['targetFolder'].trim());

      if (result['moved']['length'] > 0) {
        Logger.info(`Moved ${result['moved'].join(', ')} into "${result['targetPath']}".`);
      }

      if (result['skipped']['length'] > 0) {
        Logger.warn(getMigrateSkippedMessage(result));
      }

      if (result['moved']['length'] === 0 && result['skipped']['length'] === 0) {
        Logger.info('No old config files found to move.');

        return undefined;
      }

      const migratedConfig: Cli_Menu_Interactive_ManageWorkerFolders_MigratedConfig = join(result['targetPath'], CONFIG_FILE_NAME);

      if (existsSync(migratedConfig) === true) {
        if (resolve(migratedConfig) !== resolve(activeConfigPath)) {
          Logger.info(`Switched active worker config to "${migratedConfig}".`);
        }

        return migratedConfig;
      }

      return undefined;
    } catch (error) {
      Logger.error((error instanceof Error) ? error['message'] : String(error));

      return undefined;
    }
  }

  const folders: Cli_Menu_Interactive_ManageWorkerFolders_Folders = listWorkerFolders();

  if (folders['length'] === 0) {
    Logger.info('No worker folders found.');

    return undefined;
  }

  if (action === 'rename') {
    const renamePickFolder: Cli_Menu_Interactive_ManageWorkerFolders_RenamePickFolder = await askPrompts({
      type: 'select',
      name: 'folderDir',
      message: chalk.cyan('Select a worker folder to rename'),
      choices: folders.map((folderDir) => ({
        title: `${basename(folderDir)} (${folderDir})`,
        value: folderDir,
      })),
    });

    if (renamePickFolder === undefined || typeof renamePickFolder['folderDir'] !== 'string') {
      return undefined;
    }

    const oldFolderDir: Cli_Menu_Interactive_ManageWorkerFolders_OldFolderDir = renamePickFolder['folderDir'];
    const oldName: Cli_Menu_Interactive_ManageWorkerFolders_OldName = basename(oldFolderDir);
    const newNameAnswer: Cli_Menu_Interactive_ManageWorkerFolders_NewNameAnswer = await askPrompts({
      type: 'text',
      name: 'newName',
      message: `New name for "${oldName}":`,
      validate: (value) => {
        if (typeof value !== 'string' || Bootstrap.isValidConfigSubdirName(value.trim()) === false) {
          return workerFolderNameRule;
        }

        if (value.trim() === oldName) {
          return `Folder is already named "${oldName}".`;
        }

        try {
          const candidateDir: Cli_Menu_Interactive_ManageWorkerFolders_CandidateDir = Bootstrap.getConfigSubdirPath(APP_NAME, value.trim());

          if (existsSync(candidateDir) === true) {
            return `Worker folder "${value.trim()}" already exists.`;
          }
        } catch (error) {
          return (error instanceof Error) ? error['message'] : String(error);
        }

        return true;
      },
    });

    if (newNameAnswer === undefined || typeof newNameAnswer['newName'] !== 'string') {
      return undefined;
    }

    const newName: Cli_Menu_Interactive_ManageWorkerFolders_NewName = newNameAnswer['newName'].trim();

    try {
      const newDir: Cli_Menu_Interactive_ManageWorkerFolders_NewDir = renameWorkerFolder(oldName, newName);

      Logger.info(`Renamed worker folder "${oldName}" to "${newName}" at "${newDir}".`);

      if (dirname(resolve(activeConfigPath)) === resolve(oldFolderDir)) {
        const renamedConfig: Cli_Menu_Interactive_ManageWorkerFolders_RenamedConfig = join(newDir, CONFIG_FILE_NAME);

        if (resolve(renamedConfig) !== resolve(activeConfigPath)) {
          Logger.info(`Switched active worker config to "${renamedConfig}".`);
        }

        return renamedConfig;
      }

      return undefined;
    } catch (error) {
      Logger.error((error instanceof Error) ? error['message'] : String(error));

      return undefined;
    }
  }

  if (action === 'delete') {
    const deletePickFolder: Cli_Menu_Interactive_ManageWorkerFolders_DeletePickFolder = await askPrompts({
      type: 'select',
      name: 'folderDir',
      message: chalk.cyan('Select a worker folder to delete'),
      choices: folders.map((folderDir) => ({
        title: (dirname(resolve(activeConfigPath)) === resolve(folderDir)) ? `${basename(folderDir)} (${folderDir}) (current)` : `${basename(folderDir)} (${folderDir})`,
        value: folderDir,
      })),
    });

    if (deletePickFolder === undefined || typeof deletePickFolder['folderDir'] !== 'string') {
      return undefined;
    }

    const targetFolderDir: Cli_Menu_Interactive_ManageWorkerFolders_TargetFolderDir = deletePickFolder['folderDir'];
    const targetName: Cli_Menu_Interactive_ManageWorkerFolders_TargetName = basename(targetFolderDir);
    const confirmAnswer: Cli_Menu_Interactive_ManageWorkerFolders_ConfirmAnswer = await askPrompts({
      type: 'confirm',
      name: 'confirmed',
      message: getDeleteWorkerFolderPrompt(targetName, dirname(resolve(activeConfigPath)) === resolve(targetFolderDir)),
      initial: false,
    });

    if (confirmAnswer === undefined || confirmAnswer['confirmed'] !== true) {
      Logger.warn('Deletion cancelled.');

      return undefined;
    }

    try {
      deleteWorkerFolder(targetName);

      Logger.info(`Deleted worker folder "${targetName}".`);

      if (dirname(resolve(activeConfigPath)) === resolve(targetFolderDir)) {
        const remainingConfigs: Cli_Menu_Interactive_ManageWorkerFolders_RemainingConfigs = discoverConfigDirs();
        const nextConfigPath: Cli_Menu_Interactive_ManageWorkerFolders_NextConfigPath = resolveActiveConfigPath();

        if (remainingConfigs['length'] === 0) {
          Logger.info(`No worker folders left. Switched to a new "${DEFAULT_WORKER_FOLDER}" worker folder at "${nextConfigPath}".`);
        } else {
          Logger.info(`Switched active worker config to "${nextConfigPath}".`);
        }

        return nextConfigPath;
      }

      return undefined;
    } catch (error) {
      Logger.error((error instanceof Error) ? error['message'] : String(error));

      return undefined;
    }
  }

  return undefined;
}

/**
 * CLI - Menu - Interactive - Menu.
 *
 * Displays the main interactive menu for the Branded Short Links CLI.
 * Allows the user to manage links, trackers, notifiers, access tokens, Database
 * mode, settings, worker folders, or deploy.
 *
 * @param {Cli_Menu_Interactive_InteractiveMenu_ConfigDirs} configDirs - Config dirs.
 *
 * @returns {Cli_Menu_Interactive_InteractiveMenu_Returns}
 *
 * @since 2.0.0
 */
async function interactiveMenu(configDirs: Cli_Menu_Interactive_InteractiveMenu_ConfigDirs): Cli_Menu_Interactive_InteractiveMenu_Returns {
  const version: Cli_Menu_Interactive_InteractiveMenu_Version = getPackageVersion();

  const header: Cli_Menu_Interactive_InteractiveMenu_Header = CLIHeader.render([
    chalk.redBright(`Branded Short Links v${version}`),
    chalk.dim('A CBN Ventures Creation'),
  ], {
    style: 'round',
    width: 50,
    marginBottom: 1,
  });

  process.stdout.write(`${header}\n`);

  let configPath: Cli_Menu_Interactive_InteractiveMenu_ConfigPath = undefined;

  if (configDirs['length'] > 1) {
    configPath = await pickOrCreateWorkerConfig(configDirs);

    if (configPath === undefined) {
      return;
    }
  } else if (configDirs['length'] === 1) {
    configPath = join(configDirs[0]!, CONFIG_FILE_NAME);
  } else {
    configPath = resolveActiveConfigPath();
  }

  loadEnvForConfig(dirname(resolve(configPath)));

  let running: Cli_Menu_Interactive_InteractiveMenu_Running = true;

  while (running === true) {
    const actionResponse: Cli_Menu_Interactive_InteractiveMenu_ActionResponse = await prompts({
      type: 'select',
      name: 'action',
      message: chalk.cyan(`What would you like to do? (${configPath})`),
      choices: [
        {
          title: 'Manage Links',
          value: 'links',
        },
        {
          title: 'Manage Trackers',
          value: 'trackers',
        },
        {
          title: 'Manage Notifiers',
          value: 'notifiers',
        },
        {
          title: 'Manage Access Tokens',
          value: 'access',
        },
        {
          title: 'Database Mode',
          value: 'database',
        },
        {
          title: 'Settings',
          value: 'settings',
        },
        {
          title: 'Deploy',
          value: 'deploy',
        },
        {
          title: 'Switch Worker Folder',
          value: 'switch-worker',
        },
        {
          title: 'Manage Worker Folders',
          value: 'manage-workers',
        },
        {
          title: 'Exit',
          value: 'exit',
        },
      ],
    });

    const action: Cli_Menu_Interactive_InteractiveMenu_Action = actionResponse['action'];

    if (action === undefined || action === 'exit') {
      running = false;
      break;
    }

    if (action === 'links') {
      await linksMenu(configPath);
    } else if (action === 'trackers') {
      await trackersMenu(configPath);
    } else if (action === 'notifiers') {
      await notifiersMenu(configPath);
    } else if (action === 'access') {
      await accessMenu(configPath);
    } else if (action === 'database') {
      await databaseMenu(configPath);
    } else if (action === 'settings') {
      await settingsFlow(configPath);
    } else if (action === 'deploy') {
      try {
        await deploy(configPath, true);
      } catch (error) {
        const errorMessage: Cli_Menu_Interactive_InteractiveMenu_ErrorMessage = (error instanceof Error) ? error.message : String(error);

        Logger.error(`Error: ${errorMessage}`);
      }
    } else if (action === 'switch-worker') {
      const switchPath: Cli_Menu_Interactive_InteractiveMenu_SwitchPath = await pickOrCreateWorkerConfig(discoverConfigDirs(), configPath);

      if (switchPath !== undefined) {
        configPath = switchPath;
        loadEnvForConfig(dirname(resolve(configPath)));
      }
    } else if (action === 'manage-workers') {
      const managedPath: Cli_Menu_Interactive_InteractiveMenu_ManagedPath = await manageWorkerFolders(configPath);

      if (managedPath !== undefined) {
        configPath = managedPath;
        loadEnvForConfig(dirname(resolve(configPath)));
      }
    }
  }

  return;
}

/**
 * CLI - Menu - Interactive - Links Menu.
 *
 * Handles the links submenu for adding, editing, removing, setting fallback
 * URLs, and controlling the root page for branded short links.
 *
 * @param {Cli_Menu_Interactive_LinksMenu_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Menu_Interactive_LinksMenu_Returns}
 *
 * @since 2.0.0
 */
async function linksMenu(configPath: Cli_Menu_Interactive_LinksMenu_ConfigPath): Cli_Menu_Interactive_LinksMenu_Returns {
  let inMenu: Cli_Menu_Interactive_LinksMenu_InMenu = true;

  while (inMenu === true) {
    // Each action is one command for the one-new-token rule.
    startWorkerCommand();

    const actionResponse: Cli_Menu_Interactive_LinksMenu_ActionResponse = await prompts({
      type: 'select',
      name: 'action',
      message: chalk.cyan('Manage Links'),
      choices: [
        {
          title: 'Add',
          value: 'add',
        },
        {
          title: 'Edit',
          value: 'edit',
        },
        {
          title: 'Remove',
          value: 'remove',
        },
        {
          title: 'Set Fallback URL',
          value: 'fallback',
        },
        {
          title: 'Set Root Page',
          value: 'root-page',
        },
        {
          title: chalk.dim('Go back'),
          value: 'back',
        },
      ],
    });

    const action: Cli_Menu_Interactive_LinksMenu_Action = actionResponse['action'];

    if (action === undefined || action === 'back') {
      inMenu = false;
      break;
    }

    if (action === 'add') {
      const answers: Cli_Menu_Interactive_LinksMenu_Answers = await prompts([
        {
          type: 'text',
          name: 'shortcode',
          message: 'Shortcode (e.g. /gh):',
          validate: (value) => {
            if (value.trim().length === 0) {
              return 'Shortcode is required';
            }

            if (shortcodePattern.test(value) === false) {
              return 'Use a URL path with letters, numbers, hyphens, underscores, periods, tildes, and single slash separators';
            }

            return true;
          },
        },
        {
          type: 'select',
          name: 'http_response',
          message: 'HTTP response code:',
          choices: [
            {
              title: '301 (Permanent)',
              value: 301,
            },
            {
              title: '302 (Found)',
              value: 302,
            },
            {
              title: '303 (See Other)',
              value: 303,
            },
            {
              title: '307 (Temporary)',
              value: 307,
            },
            {
              title: '308 (Permanent)',
              value: 308,
            },
          ],
          initial: 0,
        },
        {
          type: 'text',
          name: 'redirect_url',
          message: 'Redirect URL:',
          validate: (value) => {
            try {
              const parsedUrl: Cli_Menu_Interactive_LinksMenu_ParsedUrl = new URL(value);

              return parsedUrl !== undefined;
            } catch {
              return 'Invalid URL';
            }
          },
        },
      ]);

      const answersShortcode: Cli_Menu_Interactive_LinksMenu_AnswersShortcode = answers['shortcode'];

      const answersHttpResponse: Cli_Menu_Interactive_LinksMenu_AnswersHttpResponse = answers['http_response'];

      const answersRedirectUrl: Cli_Menu_Interactive_LinksMenu_AnswersRedirectUrl = answers['redirect_url'];

      if (
        answersShortcode !== undefined
        && answersHttpResponse !== undefined
        && answersRedirectUrl !== undefined
      ) {
        try {
          await addMenuLink(configPath, {
            shortcode: answersShortcode as Cli_Menu_Interactive_LinksMenu_AnswersShortcodeAsString,
            http_response: answersHttpResponse as Cli_Menu_Interactive_LinksMenu_AnswersHttpResponseAsCode,
            redirect_url: answersRedirectUrl as Cli_Menu_Interactive_LinksMenu_AnswersRedirectUrlAsString,
          });

          Logger.info(`Link "${answersShortcode}" added.`);
        } catch (error) {
          const addErrorMessage: Cli_Menu_Interactive_LinksMenu_AddErrorMessage = (error instanceof Error) ? error.message : String(error);

          Logger.error(`Error: ${addErrorMessage}`);
        }
      }
    } else if (action === 'edit') {
      try {
        const links: Cli_Menu_Interactive_LinksMenu_Links = await listMenuLinks(configPath);

        links.sort((a, b) => a['shortcode'].localeCompare(b['shortcode']));

        if (links.length === 0) {
          Logger.warn('No links to edit.');
        } else {
          const shortcodeResponse: Cli_Menu_Interactive_LinksMenu_ShortcodeResponse = await prompts({
            type: 'select',
            name: 'shortcode',
            message: 'Select link to edit:',
            choices: [
              ...links.map((link) => ({
                title: `${link['shortcode']} \u2192 ${link['redirect_url']}`,
                value: link['shortcode'],
              })),
              {
                title: chalk.dim('Go back'),
                value: 'back',
              },
            ],
          });

          const shortcode: Cli_Menu_Interactive_LinksMenu_Shortcode = shortcodeResponse['shortcode'];

          if (shortcode !== undefined && shortcode !== 'back') {
            const current: Cli_Menu_Interactive_LinksMenu_Current = links.find((link) => link['shortcode'] === shortcode);

            const currentHttpResponse: Cli_Menu_Interactive_LinksMenu_CurrentHttpResponse = (current !== undefined) ? current['http_response'] : 302;

            const httpCodes: Cli_Menu_Interactive_LinksMenu_HttpCodes = [
              301,
              302,
              303,
              307,
              308,
            ];

            const httpCodeIdx: Cli_Menu_Interactive_LinksMenu_HttpCodeIdx = httpCodes.indexOf(currentHttpResponse as Cli_Menu_Interactive_LinksMenu_AnswersHttpResponseAsCode);

            const httpCodeInitial: Cli_Menu_Interactive_LinksMenu_HttpCodeInitial = (httpCodeIdx >= 0) ? httpCodeIdx : 1;

            const currentRedirectUrl: Cli_Menu_Interactive_LinksMenu_CurrentRedirectUrl = (current !== undefined) ? current['redirect_url'] : undefined;

            const updates: Cli_Menu_Interactive_LinksMenu_Updates = await prompts([
              {
                type: 'select',
                name: 'http_response',
                message: 'HTTP response code:',
                choices: [
                  {
                    title: '301 (Permanent)',
                    value: 301,
                  },
                  {
                    title: '302 (Found)',
                    value: 302,
                  },
                  {
                    title: '303 (See Other)',
                    value: 303,
                  },
                  {
                    title: '307 (Temporary)',
                    value: 307,
                  },
                  {
                    title: '308 (Permanent)',
                    value: 308,
                  },
                ],
                initial: httpCodeInitial,
              },
              {
                type: 'text',
                name: 'redirect_url',
                message: 'Redirect URL:',
                initial: currentRedirectUrl as Cli_Menu_Interactive_LinksMenu_AnswersRedirectUrlAsString,
                validate: (value) => {
                  try {
                    const editParsedUrl: Cli_Menu_Interactive_LinksMenu_EditParsedUrl = new URL(value);

                    return editParsedUrl !== undefined;
                  } catch {
                    return 'Invalid URL';
                  }
                },
              },
            ]);

            const updatesHttpResponse: Cli_Menu_Interactive_LinksMenu_UpdatesHttpResponse = updates['http_response'];

            const updatesRedirectUrl: Cli_Menu_Interactive_LinksMenu_UpdatesRedirectUrl = updates['redirect_url'];

            if (updatesHttpResponse !== undefined && updatesRedirectUrl !== undefined) {
              const editUpdates: Cli_Menu_Interactive_LinksMenu_EditUpdates = {};

              if (updatesHttpResponse !== undefined) {
                Reflect.set(editUpdates, 'http_response', updatesHttpResponse);
              }

              if (updatesRedirectUrl !== undefined) {
                Reflect.set(editUpdates, 'redirect_url', updatesRedirectUrl);
              }

              // Database mode says so and saves nothing when the link changed since it was listed.
              if (current !== undefined && await editMenuLink(configPath, current, editUpdates as Cli_Menu_Interactive_LinksMenu_EditUpdatesAsPartial) === true) {
                Logger.info(`Link "${shortcode}" updated.`);
              }
            }
          }
        }
      } catch (error) {
        const editErrorMessage: Cli_Menu_Interactive_LinksMenu_EditErrorMessage = (error instanceof Error) ? error.message : String(error);

        Logger.error(`Error: ${editErrorMessage}`);
      }
    } else if (action === 'remove') {
      try {
        const removeLinks: Cli_Menu_Interactive_LinksMenu_RemoveLinks = await listMenuLinks(configPath);

        removeLinks.sort((a, b) => a['shortcode'].localeCompare(b['shortcode']));

        if (removeLinks.length === 0) {
          Logger.warn('No links to remove.');
        } else {
          const removeShortcodeResponse: Cli_Menu_Interactive_LinksMenu_RemoveShortcodeResponse = await prompts({
            type: 'select',
            name: 'shortcode',
            message: 'Select link to remove:',
            choices: [
              ...removeLinks.map((link) => ({
                title: `${link['shortcode']} \u2192 ${link['redirect_url']}`,
                value: link['shortcode'],
              })),
              {
                title: chalk.dim('Go back'),
                value: 'back',
              },
            ],
          });

          const removeShortcode: Cli_Menu_Interactive_LinksMenu_RemoveShortcode = removeShortcodeResponse['shortcode'];

          if (removeShortcode !== undefined && removeShortcode !== 'back') {
            const confirmedResponse: Cli_Menu_Interactive_LinksMenu_ConfirmedResponse = await prompts({
              type: 'confirm',
              name: 'confirmed',
              message: chalk.yellow(`Remove "${removeShortcode}"?`),
              initial: false,
            });

            const confirmed: Cli_Menu_Interactive_LinksMenu_Confirmed = confirmedResponse['confirmed'];

            const removeTarget: Cli_Menu_Interactive_LinksMenu_RemoveTarget = removeLinks.find((link) => link['shortcode'] === removeShortcode);

            if (
              confirmed === true
              && removeTarget !== undefined
              && await removeMenuLink(configPath, removeTarget) === true
            ) {
              Logger.info(`Link "${removeShortcode}" removed.${removedNote(configPath)}`);
            }
          }
        }
      } catch (error) {
        const removeErrorMessage: Cli_Menu_Interactive_LinksMenu_RemoveErrorMessage = (error instanceof Error) ? error.message : String(error);

        Logger.error(`Error: ${removeErrorMessage}`);
      }
    } else if (action === 'root-page') {
      try {
        const currentRootPage: Cli_Menu_Interactive_LinksMenu_CurrentRootPage = await getMenuRootPage(configPath);

        const rootPageResponse: Cli_Menu_Interactive_LinksMenu_RootPageResponse = await prompts({
          type: 'confirm',
          name: 'rootPage',
          message: 'Show the service or redirect page at the root?',
          initial: currentRootPage,
        });

        const rootPage: Cli_Menu_Interactive_LinksMenu_RootPage = rootPageResponse['rootPage'];

        if (rootPage !== undefined) {
          await setMenuRootPage(configPath, rootPage as Cli_Menu_Interactive_LinksMenu_RootPageAsBoolean);

          const rootPageState: Cli_Menu_Interactive_LinksMenu_RootPageState = (rootPage === true) ? 'enabled' : 'disabled';

          Logger.info(`Root page ${rootPageState}.`);
        }
      } catch (error) {
        const rootPageErrorMessage: Cli_Menu_Interactive_LinksMenu_RootPageErrorMessage = (error instanceof Error) ? error.message : String(error);

        Logger.error(`Error: ${rootPageErrorMessage}`);
      }
    } else if (action === 'fallback') {
      try {
        const currentFallback: Cli_Menu_Interactive_LinksMenu_CurrentFallback = await getMenuFallbackUrl(configPath);

        const fallbackMessage: Cli_Menu_Interactive_LinksMenu_FallbackMessage = (currentFallback !== undefined) ? chalk.cyan(`Fallback URL (${currentFallback})`) : chalk.cyan('Fallback URL (not set)');

        const fallbackChoices: Cli_Menu_Interactive_LinksMenu_FallbackChoices = (currentFallback !== undefined) ? [
          {
            title: 'Update',
            value: 'update',
          },
          {
            title: 'Clear',
            value: 'clear',
          },
          {
            title: chalk.dim('Go back'),
            value: 'back',
          },
        ] : [
          {
            title: 'Set',
            value: 'update',
          },
          {
            title: chalk.dim('Go back'),
            value: 'back',
          },
        ];

        const fallbackActionResponse: Cli_Menu_Interactive_LinksMenu_FallbackActionResponse = await prompts({
          type: 'select',
          name: 'fallbackAction',
          message: fallbackMessage,
          choices: fallbackChoices,
        });

        const fallbackAction: Cli_Menu_Interactive_LinksMenu_FallbackAction = fallbackActionResponse['fallbackAction'];

        if (fallbackAction === 'clear') {
          await setMenuFallbackUrl(configPath, undefined);

          Logger.info('Fallback URL cleared.');
        } else if (fallbackAction === 'update') {
          const urlResponse: Cli_Menu_Interactive_LinksMenu_UrlResponse = await prompts({
            type: 'text',
            name: 'url',
            message: 'Fallback URL:',
            validate: (value) => {
              if (value.trim() === '') {
                return 'URL is required';
              }

              try {
                const fallbackParsedUrl: Cli_Menu_Interactive_LinksMenu_FallbackParsedUrl = new URL(value);

                return fallbackParsedUrl !== undefined;
              } catch {
                return 'Invalid URL';
              }
            },
          });

          const url: Cli_Menu_Interactive_LinksMenu_Url = urlResponse['url'];

          if (url !== undefined) {
            const urlTrimmed: Cli_Menu_Interactive_LinksMenu_UrlTrimmed = (url as Cli_Menu_Interactive_LinksMenu_UrlAsString).trim();

            await setMenuFallbackUrl(configPath, urlTrimmed);

            Logger.info('Fallback URL updated.');
          }
        }
      } catch (error) {
        const fallbackErrorMessage: Cli_Menu_Interactive_LinksMenu_FallbackErrorMessage = (error instanceof Error) ? error.message : String(error);

        Logger.error(`Error: ${fallbackErrorMessage}`);
      }
    }
  }

  return;
}

/**
 * CLI - Menu - Interactive - Trackers Menu.
 *
 * Handles the trackers submenu for adding, editing,
 * and removing tracker configurations.
 *
 * @param {Cli_Menu_Interactive_TrackersMenu_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Menu_Interactive_TrackersMenu_Returns}
 *
 * @since 2.0.0
 */
async function trackersMenu(configPath: Cli_Menu_Interactive_TrackersMenu_ConfigPath): Cli_Menu_Interactive_TrackersMenu_Returns {
  let inMenu: Cli_Menu_Interactive_TrackersMenu_InMenu = true;

  while (inMenu === true) {
    // Each action is one command for the one-new-token rule.
    startWorkerCommand();

    const actionResponse: Cli_Menu_Interactive_TrackersMenu_ActionResponse = await prompts({
      type: 'select',
      name: 'action',
      message: chalk.cyan('Manage Trackers'),
      choices: [
        {
          title: 'Add',
          value: 'add',
        },
        {
          title: 'Edit',
          value: 'edit',
        },
        {
          title: 'Remove',
          value: 'remove',
        },
        {
          title: chalk.dim('Go back'),
          value: 'back',
        },
      ],
    });

    const action: Cli_Menu_Interactive_TrackersMenu_Action = actionResponse['action'];

    if (action === undefined || action === 'back') {
      inMenu = false;
      break;
    }

    if (action === 'add') {
      await addTrackerFlow(configPath);
    } else if (action === 'edit') {
      await editTrackerFlow(configPath);
    } else if (action === 'remove') {
      try {
        const trackers: Cli_Menu_Interactive_TrackersMenu_Trackers = await listMenuTrackers(configPath);

        trackers.sort((a, b) => a['name'].localeCompare(b['name']));

        if (trackers.length === 0) {
          Logger.warn('No trackers to remove.');
        } else {
          const nameResponse: Cli_Menu_Interactive_TrackersMenu_NameResponse = await prompts({
            type: 'select',
            name: 'name',
            message: 'Select tracker to remove:',
            choices: [
              ...trackers.map((tracker) => ({
                title: `${tracker['name']} (${tracker['type']})`,
                value: tracker['name'],
              })),
              {
                title: chalk.dim('Go back'),
                value: 'back',
              },
            ],
          });

          const name: Cli_Menu_Interactive_TrackersMenu_Name = nameResponse['name'];

          if (name !== undefined && name !== 'back') {
            const confirmedResponse: Cli_Menu_Interactive_TrackersMenu_ConfirmedResponse = await prompts({
              type: 'confirm',
              name: 'confirmed',
              message: chalk.yellow(`Remove "${name}"?`),
              initial: false,
            });

            const confirmed: Cli_Menu_Interactive_TrackersMenu_Confirmed = confirmedResponse['confirmed'];

            const removeTarget: Cli_Menu_Interactive_TrackersMenu_RemoveTarget = trackers.find((tracker) => tracker['name'] === name);

            if (
              confirmed === true
              && removeTarget !== undefined
              && await removeMenuTracker(configPath, removeTarget) === true
            ) {
              Logger.info(`Tracker "${name}" removed.${removedNote(configPath)}`);
            }
          }
        }
      } catch (error) {
        const errorMessage: Cli_Menu_Interactive_TrackersMenu_ErrorMessage = (error instanceof Error) ? error.message : String(error);

        Logger.error(`Error: ${errorMessage}`);
      }
    }
  }

  return;
}

/**
 * CLI - Menu - Interactive - Add Tracker Flow.
 *
 * Guides the user through adding a new tracker by selecting
 * type, entering a name, and providing type-specific fields.
 *
 * @param {Cli_Menu_Interactive_AddTrackerFlow_ConfigPath}  configPath  - Config path.
 * @param {Cli_Menu_Interactive_AddTrackerFlow_Replacement} replacement - Replacement.
 *
 * @returns {Cli_Menu_Interactive_AddTrackerFlow_Returns}
 *
 * @since 2.0.0
 */
async function addTrackerFlow(configPath: Cli_Menu_Interactive_AddTrackerFlow_ConfigPath, replacement?: Cli_Menu_Interactive_AddTrackerFlow_Replacement): Cli_Menu_Interactive_AddTrackerFlow_Returns {
  const trackerTypeResponse: Cli_Menu_Interactive_AddTrackerFlow_TrackerTypeResponse = (replacement === undefined) ? await prompts({
    type: 'select',
    name: 'trackerType',
    message: 'Tracker type:',
    choices: [
      {
        title: 'Google Analytics 4 (ga4)',
        value: 'ga4',
      },
      {
        title: 'Facebook Pixel (facebook)',
        value: 'facebook',
      },
      {
        title: 'ntfy',
        value: 'ntfy',
      },
      {
        title: 'Reverse Proxy for ntfy (ntfy-reverse-proxy)',
        value: 'ntfy-reverse-proxy',
      },
      {
        title: 'Plain Text',
        value: 'plain-text',
      },
      {
        title: 'PostHog',
        value: 'posthog',
      },
    ],
  }) : { trackerType: replacement['trackerType'] };

  const trackerType: Cli_Menu_Interactive_AddTrackerFlow_TrackerType = trackerTypeResponse['trackerType'] as Cli_Menu_Interactive_AddTrackerFlow_TrackerType;

  if (trackerType === undefined) {
    return;
  }

  const nameResponse: Cli_Menu_Interactive_AddTrackerFlow_NameResponse = (replacement === undefined) ? await prompts({
    type: 'text',
    name: 'name',
    message: 'Tracker name:',
    validate: (value) => value.trim().length > 0 || 'Name is required',
  }) : { name: replacement['name'] };

  const name: Cli_Menu_Interactive_AddTrackerFlow_Name = nameResponse['name'];

  if (name === undefined) {
    return;
  }

  const replacing: Cli_Menu_Interactive_AddTrackerFlow_Replacing = (replacement === undefined) ? undefined : replacement['current'];
  let saved: Cli_Menu_Interactive_AddTrackerFlow_Saved = false;

  try {
    if (trackerType === 'ga4') {
      const fields: Cli_Menu_Interactive_AddTrackerFlow_Fields = await prompts([
        {
          type: 'text',
          name: 'measurement_id',
          message: 'Measurement ID:',
          validate: (value) => value.trim().length > 0 || 'Measurement ID is required',
        },
        {
          type: 'text',
          name: 'api_secret',
          message: 'API Secret:',
          validate: (value) => value.trim().length > 0 || 'API Secret is required',
        },
      ]);

      const fieldsMeasurementId: Cli_Menu_Interactive_AddTrackerFlow_FieldsMeasurementId = fields['measurement_id'];

      const fieldsApiSecret: Cli_Menu_Interactive_AddTrackerFlow_FieldsApiSecret = fields['api_secret'];

      if (fieldsMeasurementId === undefined || fieldsApiSecret === undefined) {
        return;
      }

      saved = await persistTracker(configPath, {
        name: name as Cli_Menu_Interactive_AddTrackerFlow_NameAsString,
        type: 'ga4',
        measurement_id: fieldsMeasurementId as Cli_Menu_Interactive_AddTrackerFlow_FieldsMeasurementIdAsString,
        api_secret: fieldsApiSecret as Cli_Menu_Interactive_AddTrackerFlow_FieldsApiSecretAsString,
      }, replacing);
    } else if (trackerType === 'facebook') {
      const pixelIdResponse: Cli_Menu_Interactive_AddTrackerFlow_PixelIdResponse = await prompts({
        type: 'text',
        name: 'pixel_id',
        message: 'Pixel ID:',
        validate: (value) => value.trim().length > 0 || 'Pixel ID is required',
      });

      const pixelId: Cli_Menu_Interactive_AddTrackerFlow_PixelId = pixelIdResponse['pixel_id'];

      if (pixelId === undefined) {
        return;
      }

      saved = await persistTracker(configPath, {
        name: name as Cli_Menu_Interactive_AddTrackerFlow_NameAsString,
        type: 'facebook',
        pixel_id: pixelId as Cli_Menu_Interactive_AddTrackerFlow_PixelIdAsString,
      }, replacing);
    } else if (trackerType === 'ntfy') {
      const ntfyFields: Cli_Menu_Interactive_AddTrackerFlow_NtfyFields = await prompts([
        {
          type: 'text',
          name: 'server',
          message: 'Server URL:',
          validate: (value) => {
            if (value.startsWith('https://') === false) {
              return 'URL must start with https://';
            }

            try {
              const ntfyParsedUrl: Cli_Menu_Interactive_AddTrackerFlow_NtfyParsedUrl = new URL(value);

              return ntfyParsedUrl !== undefined;
            } catch {
              return 'Invalid URL';
            }
          },
        },
        {
          type: 'text',
          name: 'topic',
          message: 'Topic:',
          validate: (value) => value.trim().length > 0 || 'Topic is required',
        },
        {
          type: 'text',
          name: 'token',
          message: 'Token:',
          validate: (value) => value.startsWith('tk_') === true || 'Token must start with tk_',
        },
      ]);

      const fieldsServer: Cli_Menu_Interactive_AddTrackerFlow_FieldsServer = ntfyFields['server'];

      const fieldsTopic: Cli_Menu_Interactive_AddTrackerFlow_FieldsTopic = ntfyFields['topic'];

      const fieldsToken: Cli_Menu_Interactive_AddTrackerFlow_FieldsToken = ntfyFields['token'];

      if (
        fieldsServer === undefined
        || fieldsTopic === undefined
        || fieldsToken === undefined
      ) {
        return;
      }

      saved = await persistTracker(configPath, {
        name: name as Cli_Menu_Interactive_AddTrackerFlow_NameAsString,
        type: 'ntfy',
        server: fieldsServer as Cli_Menu_Interactive_AddTrackerFlow_FieldsServerAsString,
        topic: fieldsTopic as Cli_Menu_Interactive_AddTrackerFlow_FieldsTopicAsString,
        token: fieldsToken as Cli_Menu_Interactive_AddTrackerFlow_FieldsTokenAsString,
      }, replacing);
    } else if (trackerType === 'ntfy-reverse-proxy') {
      const proxyUrlResponse: Cli_Menu_Interactive_AddTrackerFlow_ProxyUrlResponse = await prompts({
        type: 'text',
        name: 'url',
        message: 'URL:',
        validate: (value) => {
          if (value.startsWith('https://') === false) {
            return 'URL must start with https://';
          }

          try {
            const proxyParsedUrl: Cli_Menu_Interactive_AddTrackerFlow_ProxyParsedUrl = new URL(value);

            return proxyParsedUrl !== undefined;
          } catch {
            return 'Invalid URL';
          }
        },
      });

      const proxyUrl: Cli_Menu_Interactive_AddTrackerFlow_ProxyUrl = proxyUrlResponse['url'];

      if (proxyUrl === undefined) {
        return;
      }

      const proxyTokenResponse: Cli_Menu_Interactive_AddTrackerFlow_ProxyTokenResponse = await prompts({
        type: 'text',
        name: 'token',
        message: 'Auth token (blank to skip):',
      });

      const proxyToken: Cli_Menu_Interactive_AddTrackerFlow_ProxyToken = proxyTokenResponse['token'];

      if (proxyToken === undefined) {
        return;
      }

      const proxyTokenValue: Cli_Menu_Interactive_AddTrackerFlow_ProxyTokenValue = (proxyToken !== undefined) ? (proxyToken as Cli_Menu_Interactive_AddTrackerFlow_ProxyTokenAsString).trim() : undefined;

      const proxyResolvedToken: Cli_Menu_Interactive_AddTrackerFlow_ProxyResolvedToken = (proxyTokenValue !== undefined && proxyTokenValue !== '') ? proxyTokenValue : undefined;

      saved = await persistTracker(configPath, {
        name: name as Cli_Menu_Interactive_AddTrackerFlow_NameAsString,
        type: 'ntfy-reverse-proxy',
        url: proxyUrl as Cli_Menu_Interactive_AddTrackerFlow_UrlAsString,
        ...((proxyResolvedToken !== undefined) ? { token: proxyResolvedToken } : {}),
      }, replacing);
    } else if (trackerType === 'plain-text') {
      const plainUrlResponse: Cli_Menu_Interactive_AddTrackerFlow_PlainUrlResponse = await prompts({
        type: 'text',
        name: 'url',
        message: 'URL:',
        validate: (value) => {
          if (value.startsWith('https://') === false) {
            return 'URL must start with https://';
          }

          try {
            const plainParsedUrl: Cli_Menu_Interactive_AddTrackerFlow_PlainParsedUrl = new URL(value);

            return plainParsedUrl !== undefined;
          } catch {
            return 'Invalid URL';
          }
        },
      });

      const plainUrl: Cli_Menu_Interactive_AddTrackerFlow_PlainUrl = plainUrlResponse['url'];

      if (plainUrl === undefined) {
        return;
      }

      const plainTokenResponse: Cli_Menu_Interactive_AddTrackerFlow_PlainTokenResponse = await prompts({
        type: 'text',
        name: 'token',
        message: 'Auth token (blank to skip):',
      });

      const plainToken: Cli_Menu_Interactive_AddTrackerFlow_PlainToken = plainTokenResponse['token'];

      if (plainToken === undefined) {
        return;
      }

      const plainTokenValue: Cli_Menu_Interactive_AddTrackerFlow_PlainTokenValue = (plainToken !== undefined) ? (plainToken as Cli_Menu_Interactive_AddTrackerFlow_PlainTokenAsString).trim() : undefined;

      const plainResolvedToken: Cli_Menu_Interactive_AddTrackerFlow_PlainResolvedToken = (plainTokenValue !== undefined && plainTokenValue !== '') ? plainTokenValue : undefined;

      saved = await persistTracker(configPath, {
        name: name as Cli_Menu_Interactive_AddTrackerFlow_NameAsString,
        type: 'plain-text',
        url: plainUrl as Cli_Menu_Interactive_AddTrackerFlow_UrlAsString,
        ...((plainResolvedToken !== undefined) ? { token: plainResolvedToken } : {}),
      }, replacing);
    } else if (trackerType === 'posthog') {
      const posthogFields: Cli_Menu_Interactive_AddTrackerFlow_PosthogFields = await prompts([
        {
          type: 'text',
          name: 'host',
          message: 'Host URL:',
          validate: (value) => {
            if (value.startsWith('https://') === false) {
              return 'URL must start with https://';
            }

            try {
              const posthogParsedUrl: Cli_Menu_Interactive_AddTrackerFlow_PosthogParsedUrl = new URL(value);

              return posthogParsedUrl !== undefined;
            } catch {
              return 'Invalid URL';
            }
          },
        },
        {
          type: 'text',
          name: 'api_key',
          message: 'API Key:',
          validate: (value) => value.trim().length > 0 || 'API Key is required',
        },
      ]);

      const fieldsHost: Cli_Menu_Interactive_AddTrackerFlow_FieldsHost = posthogFields['host'];

      const fieldsApiKey: Cli_Menu_Interactive_AddTrackerFlow_FieldsApiKey = posthogFields['api_key'];

      if (fieldsHost === undefined || fieldsApiKey === undefined) {
        return;
      }

      saved = await persistTracker(configPath, {
        name: name as Cli_Menu_Interactive_AddTrackerFlow_NameAsString,
        type: 'posthog',
        host: fieldsHost as Cli_Menu_Interactive_AddTrackerFlow_FieldsHostAsString,
        api_key: fieldsApiKey as Cli_Menu_Interactive_AddTrackerFlow_FieldsApiKeyAsString,
      }, replacing);
    }

    if (saved === true && replacing === undefined) {
      Logger.info(`Tracker "${name}" added.`);
    } else if (saved === true) {
      Logger.info(`Tracker "${name}" updated.`);
    }
  } catch (error) {
    const errorMessage: Cli_Menu_Interactive_AddTrackerFlow_ErrorMessage = (error instanceof Error) ? error.message : String(error);

    Logger.error(`Error: ${errorMessage}`);
  }

  return;
}

/**
 * CLI - Menu - Interactive - Edit Tracker Flow.
 *
 * Guides the user through editing an existing tracker by
 * selecting it and updating type-specific configuration fields.
 *
 * @param {Cli_Menu_Interactive_EditTrackerFlow_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Menu_Interactive_EditTrackerFlow_Returns}
 *
 * @since 2.0.0
 */
async function editTrackerFlow(configPath: Cli_Menu_Interactive_EditTrackerFlow_ConfigPath): Cli_Menu_Interactive_EditTrackerFlow_Returns {
  try {
    const trackers: Cli_Menu_Interactive_EditTrackerFlow_Trackers = await listMenuTrackers(configPath);

    trackers.sort((a, b) => a['name'].localeCompare(b['name']));

    if (trackers.length === 0) {
      Logger.warn('No trackers to edit.');

      return;
    }

    const nameResponse: Cli_Menu_Interactive_EditTrackerFlow_NameResponse = await prompts({
      type: 'select',
      name: 'name',
      message: 'Select tracker to edit:',
      choices: [
        ...trackers.map((tracker) => ({
          title: `${tracker['name']} (${tracker['type']})`,
          value: tracker['name'],
        })),
        {
          title: chalk.dim('Go back'),
          value: 'back',
        },
      ],
    });

    const name: Cli_Menu_Interactive_EditTrackerFlow_Name = nameResponse['name'];

    if (name === undefined || name === 'back') {
      return;
    }

    const current: Cli_Menu_Interactive_EditTrackerFlow_Current = trackers.find((tracker) => tracker['name'] === name);

    if (current === undefined) {
      return;
    }

    const typeChangeResponse: Cli_Menu_Interactive_EditTrackerFlow_TypeChangeResponse = await prompts({
      type: 'select',
      name: 'newType',
      message: `Current type: ${current['type']}. Change type?`,
      choices: [
        {
          title: `Keep as ${current['type']}`,
          value: current['type'],
        },
        {
          title: 'Google Analytics 4 (ga4)',
          value: 'ga4',
        },
        {
          title: 'Facebook Pixel (facebook)',
          value: 'facebook',
        },
        {
          title: 'ntfy',
          value: 'ntfy',
        },
        {
          title: 'Reverse Proxy for ntfy (ntfy-reverse-proxy)',
          value: 'ntfy-reverse-proxy',
        },
        {
          title: 'Plain Text',
          value: 'plain-text',
        },
        {
          title: 'PostHog',
          value: 'posthog',
        },
      ].filter((choice) => choice['value'] !== current['type'] || choice['title'].startsWith('Keep')),
    });

    const newType: Cli_Menu_Interactive_EditTrackerFlow_NewType = typeChangeResponse['newType'] as Cli_Menu_Interactive_EditTrackerFlow_NewType;

    if (newType === undefined) {
      return;
    }

    if (newType !== current['type']) {
      await addTrackerFlow(configPath, {
        name: current['name'],
        trackerType: newType,
        current,
      });

      return;
    }

    if (current['type'] === 'ga4') {
      const updates: Cli_Menu_Interactive_EditTrackerFlow_Updates = await prompts([
        {
          type: 'text',
          name: 'measurement_id',
          message: 'Measurement ID:',
          initial: current['measurement_id'],
          validate: (value) => value.trim().length > 0 || 'Measurement ID is required',
        },
        {
          type: 'text',
          name: 'api_secret',
          message: 'API Secret:',
          initial: current['api_secret'],
          validate: (value) => (
            isKeptValue(value) === true
            || value.trim().length > 0
            || 'API Secret is required'
          ),
        },
      ]);

      const updatesMeasurementId: Cli_Menu_Interactive_EditTrackerFlow_UpdatesMeasurementId = updates['measurement_id'];

      const updatesApiSecret: Cli_Menu_Interactive_EditTrackerFlow_UpdatesApiSecret = updates['api_secret'];

      if (updatesMeasurementId !== undefined && updatesApiSecret !== undefined) {
        if (await editMenuTracker(configPath, current, {
          ...((updatesMeasurementId !== undefined) ? { measurement_id: updatesMeasurementId as Cli_Menu_Interactive_EditTrackerFlow_UpdatesMeasurementIdAsString } : {}),
          ...((updatesApiSecret !== undefined) ? { api_secret: updatesApiSecret as Cli_Menu_Interactive_EditTrackerFlow_UpdatesApiSecretAsString } : {}),
        }) === true) {
          Logger.info(`Tracker "${name}" updated.`);
        }
      }
    } else if (current['type'] === 'facebook') {
      const pixelIdResponse: Cli_Menu_Interactive_EditTrackerFlow_PixelIdResponse = await prompts({
        type: 'text',
        name: 'pixel_id',
        message: 'Pixel ID:',
        initial: current['pixel_id'],
        validate: (value) => value.trim().length > 0 || 'Pixel ID is required',
      });

      const pixelId: Cli_Menu_Interactive_EditTrackerFlow_PixelId = pixelIdResponse['pixel_id'];

      if (pixelId !== undefined) {
        if (await editMenuTracker(configPath, current, { pixel_id: pixelId as Cli_Menu_Interactive_EditTrackerFlow_PixelIdAsString }) === true) {
          Logger.info(`Tracker "${name}" updated.`);
        }
      }
    } else if (current['type'] === 'ntfy') {
      const ntfyEditFields: Cli_Menu_Interactive_EditTrackerFlow_NtfyEditFields = await prompts([
        {
          type: 'text',
          name: 'server',
          message: 'Server URL:',
          initial: current['server'],
          validate: (value) => {
            // A stored URL the Worker keeps to itself stays as it is.
            if (isKeptValue(value) === true) {
              return true;
            }

            if (value.startsWith('https://') === false) {
              return 'URL must start with https://';
            }

            try {
              const ntfyParsedUrl: Cli_Menu_Interactive_EditTrackerFlow_NtfyParsedUrl = new URL(value);

              return ntfyParsedUrl !== undefined;
            } catch {
              return 'Invalid URL';
            }
          },
        },
        {
          type: 'text',
          name: 'topic',
          message: 'Topic:',
          initial: current['topic'],
          validate: (value) => value.trim().length > 0 || 'Topic is required',
        },
        {
          type: 'text',
          name: 'token',
          message: 'Token:',
          initial: current['token'],
          validate: (value) => (
            isKeptValue(value) === true
            || value.startsWith('tk_') === true
            || 'Token must start with tk_'
          ),
        },
      ]);

      const ntfyUpdates: Cli_Menu_Interactive_EditTrackerFlow_NtfyUpdates = {};

      const ntfyUpdatesServer: Cli_Menu_Interactive_EditTrackerFlow_NtfyUpdatesServer = ntfyEditFields['server'];

      const ntfyUpdatesTopic: Cli_Menu_Interactive_EditTrackerFlow_NtfyUpdatesTopic = ntfyEditFields['topic'];

      const ntfyUpdatesToken: Cli_Menu_Interactive_EditTrackerFlow_NtfyUpdatesToken = ntfyEditFields['token'];

      if (
        ntfyUpdatesServer === undefined
        || ntfyUpdatesTopic === undefined
        || ntfyUpdatesToken === undefined
      ) {
        return;
      }

      if (ntfyUpdatesServer !== undefined) {
        Reflect.set(ntfyUpdates, 'server', ntfyUpdatesServer);
      }

      if (ntfyUpdatesTopic !== undefined) {
        Reflect.set(ntfyUpdates, 'topic', ntfyUpdatesTopic);
      }

      if (ntfyUpdatesToken !== undefined) {
        Reflect.set(ntfyUpdates, 'token', ntfyUpdatesToken);
      }

      const ntfyUpdatesKeys: Cli_Menu_Interactive_EditTrackerFlow_NtfyUpdatesKeys = Object.keys(ntfyUpdates);

      if (ntfyUpdatesKeys.length > 0) {
        if (await editMenuTracker(configPath, current, ntfyUpdates as Cli_Menu_Interactive_EditTrackerFlow_NtfyUpdatesAsPartial) === true) {
          Logger.info(`Tracker "${name}" updated.`);
        }
      }
    } else if (current['type'] === 'posthog') {
      const posthogEditFields: Cli_Menu_Interactive_EditTrackerFlow_PosthogEditFields = await prompts([
        {
          type: 'text',
          name: 'host',
          message: 'Host URL:',
          initial: current['host'],
          validate: (value) => {
            // A stored URL the Worker keeps to itself stays as it is.
            if (isKeptValue(value) === true) {
              return true;
            }

            if (value.startsWith('https://') === false) {
              return 'URL must start with https://';
            }

            try {
              const posthogParsedUrl: Cli_Menu_Interactive_EditTrackerFlow_PosthogParsedUrl = new URL(value);

              return posthogParsedUrl !== undefined;
            } catch {
              return 'Invalid URL';
            }
          },
        },
        {
          type: 'text',
          name: 'api_key',
          message: 'API Key:',
          initial: current['api_key'],
          validate: (value) => (
            isKeptValue(value) === true
            || value.trim().length > 0
            || 'API Key is required'
          ),
        },
      ]);

      const posthogUpdates: Cli_Menu_Interactive_EditTrackerFlow_PosthogUpdates = {};

      const posthogUpdatesHost: Cli_Menu_Interactive_EditTrackerFlow_PosthogUpdatesHost = posthogEditFields['host'];

      const posthogUpdatesApiKey: Cli_Menu_Interactive_EditTrackerFlow_PosthogUpdatesApiKey = posthogEditFields['api_key'];

      if (posthogUpdatesHost === undefined || posthogUpdatesApiKey === undefined) {
        return;
      }

      if (posthogUpdatesHost !== undefined) {
        Reflect.set(posthogUpdates, 'host', posthogUpdatesHost);
      }

      if (posthogUpdatesApiKey !== undefined) {
        Reflect.set(posthogUpdates, 'api_key', posthogUpdatesApiKey);
      }

      const posthogUpdatesKeys: Cli_Menu_Interactive_EditTrackerFlow_PosthogUpdatesKeys = Object.keys(posthogUpdates);

      if (posthogUpdatesKeys.length > 0) {
        if (await editMenuTracker(configPath, current, posthogUpdates as Cli_Menu_Interactive_EditTrackerFlow_PosthogUpdatesAsPartial) === true) {
          Logger.info(`Tracker "${name}" updated.`);
        }
      }
    } else if (current['type'] === 'ntfy-reverse-proxy') {
      const ntfyReverseProxyUrlResponse: Cli_Menu_Interactive_EditTrackerFlow_NtfyReverseProxyUrlResponse = await prompts({
        type: 'text',
        name: 'url',
        message: 'URL:',
        initial: current['url'],
        validate: (value) => {
          // A stored URL the Worker keeps to itself stays as it is.
          if (isKeptValue(value) === true) {
            return true;
          }

          if (value.startsWith('https://') === false) {
            return 'URL must start with https://';
          }

          try {
            const proxyParsedUrl: Cli_Menu_Interactive_EditTrackerFlow_ProxyParsedUrl = new URL(value);

            return proxyParsedUrl !== undefined;
          } catch {
            return 'Invalid URL';
          }
        },
      });

      const ntfyReverseProxyUpdatesUrl: Cli_Menu_Interactive_EditTrackerFlow_NtfyReverseProxyUpdatesUrl = ntfyReverseProxyUrlResponse['url'];

      if (ntfyReverseProxyUpdatesUrl === undefined) {
        return;
      }

      const ntfyReverseProxyTokenResponse: Cli_Menu_Interactive_EditTrackerFlow_NtfyReverseProxyTokenResponse = await prompts({
        type: 'text',
        name: 'token',
        message: 'Token (optional):',
        initial: current['token'] || '',
      });

      const ntfyReverseProxyUpdatesToken: Cli_Menu_Interactive_EditTrackerFlow_NtfyReverseProxyUpdatesToken = ntfyReverseProxyTokenResponse['token'];

      if (ntfyReverseProxyUpdatesToken === undefined) {
        return;
      }

      const ntfyReverseProxyUpdatesTokenValue: Cli_Menu_Interactive_EditTrackerFlow_NtfyReverseProxyUpdatesTokenValue = (ntfyReverseProxyUpdatesToken !== undefined) ? (ntfyReverseProxyUpdatesToken as Cli_Menu_Interactive_EditTrackerFlow_NtfyReverseProxyUpdatesTokenAsString).trim() : undefined;

      const ntfyReverseProxyUpdatesResolvedToken: Cli_Menu_Interactive_EditTrackerFlow_NtfyReverseProxyUpdatesResolvedToken = (ntfyReverseProxyUpdatesTokenValue !== undefined && ntfyReverseProxyUpdatesTokenValue !== '') ? ntfyReverseProxyUpdatesTokenValue : undefined;

      const ntfyReverseProxyUpdates: Cli_Menu_Interactive_EditTrackerFlow_NtfyReverseProxyUpdates = {};

      if (ntfyReverseProxyUpdatesUrl !== undefined) {
        Reflect.set(ntfyReverseProxyUpdates, 'url', ntfyReverseProxyUpdatesUrl);
      }

      if (ntfyReverseProxyUpdatesResolvedToken !== undefined) {
        Reflect.set(ntfyReverseProxyUpdates, 'token', ntfyReverseProxyUpdatesResolvedToken);
      }

      const ntfyReverseProxyUpdatesKeys: Cli_Menu_Interactive_EditTrackerFlow_NtfyReverseProxyUpdatesKeys = Object.keys(ntfyReverseProxyUpdates);

      if (ntfyReverseProxyUpdatesKeys.length > 0) {
        if (await editMenuTracker(configPath, current, ntfyReverseProxyUpdates as Cli_Menu_Interactive_EditTrackerFlow_NtfyReverseProxyUpdatesAsPartial) === true) {
          Logger.info(`Tracker "${name}" updated.`);
        }
      }
    } else if (current['type'] === 'plain-text') {
      const plainTextUrlResponse: Cli_Menu_Interactive_EditTrackerFlow_PlainTextUrlResponse = await prompts({
        type: 'text',
        name: 'url',
        message: 'URL:',
        initial: current['url'],
        validate: (value) => {
          // A stored URL the Worker keeps to itself stays as it is.
          if (isKeptValue(value) === true) {
            return true;
          }

          if (value.startsWith('https://') === false) {
            return 'URL must start with https://';
          }

          try {
            const plainParsedUrl: Cli_Menu_Interactive_EditTrackerFlow_PlainParsedUrl = new URL(value);

            return plainParsedUrl !== undefined;
          } catch {
            return 'Invalid URL';
          }
        },
      });

      const plainTextUpdatesUrl: Cli_Menu_Interactive_EditTrackerFlow_PlainTextUpdatesUrl = plainTextUrlResponse['url'];

      if (plainTextUpdatesUrl === undefined) {
        return;
      }

      const plainTextTokenResponse: Cli_Menu_Interactive_EditTrackerFlow_PlainTextTokenResponse = await prompts({
        type: 'text',
        name: 'token',
        message: 'Token (optional):',
        initial: current['token'] || '',
      });

      const plainTextUpdatesToken: Cli_Menu_Interactive_EditTrackerFlow_PlainTextUpdatesToken = plainTextTokenResponse['token'];

      if (plainTextUpdatesToken === undefined) {
        return;
      }

      const plainTextUpdatesTokenValue: Cli_Menu_Interactive_EditTrackerFlow_PlainTextUpdatesTokenValue = (plainTextUpdatesToken !== undefined) ? (plainTextUpdatesToken as Cli_Menu_Interactive_EditTrackerFlow_PlainTextUpdatesTokenAsString).trim() : undefined;

      const plainTextUpdatesResolvedToken: Cli_Menu_Interactive_EditTrackerFlow_PlainTextUpdatesResolvedToken = (plainTextUpdatesTokenValue !== undefined && plainTextUpdatesTokenValue !== '') ? plainTextUpdatesTokenValue : undefined;

      const plainTextUpdates: Cli_Menu_Interactive_EditTrackerFlow_PlainTextUpdates = {};

      if (plainTextUpdatesUrl !== undefined) {
        Reflect.set(plainTextUpdates, 'url', plainTextUpdatesUrl);
      }

      if (plainTextUpdatesResolvedToken !== undefined) {
        Reflect.set(plainTextUpdates, 'token', plainTextUpdatesResolvedToken);
      }

      const plainTextUpdatesKeys: Cli_Menu_Interactive_EditTrackerFlow_PlainTextUpdatesKeys = Object.keys(plainTextUpdates);

      if (plainTextUpdatesKeys.length > 0) {
        if (await editMenuTracker(configPath, current, plainTextUpdates as Cli_Menu_Interactive_EditTrackerFlow_PlainTextUpdatesAsPartial) === true) {
          Logger.info(`Tracker "${name}" updated.`);
        }
      }
    }
  } catch (error) {
    const errorMessage: Cli_Menu_Interactive_EditTrackerFlow_ErrorMessage = (error instanceof Error) ? error.message : String(error);

    Logger.error(`Error: ${errorMessage}`);
  }

  return;
}

/**
 * CLI - Menu - Interactive - Settings Flow.
 *
 * Allows the user to view and update the Worker name, base domain, debug output,
 * and where links live. A new choice for the last one runs enable or disable.
 *
 * @param {Cli_Menu_Interactive_SettingsFlow_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Menu_Interactive_SettingsFlow_Returns}
 *
 * @since 2.0.0
 */
async function settingsFlow(configPath: Cli_Menu_Interactive_SettingsFlow_ConfigPath): Cli_Menu_Interactive_SettingsFlow_Returns {
  let currentSettings: Cli_Menu_Interactive_SettingsFlow_CurrentSettings = undefined;

  try {
    currentSettings = getSettings(configPath);
  } catch (error) {
    const errorMessage: Cli_Menu_Interactive_SettingsFlow_ErrorMessage = (error instanceof Error) ? error.message : String(error);

    Logger.error(`Error: ${errorMessage}`);

    return;
  }

  const storage: Cli_Menu_Interactive_SettingsFlow_Storage = readLinkStorage(configPath);
  let workerName: Cli_Menu_Interactive_SettingsFlow_WorkerName = currentSettings['worker_name'];

  // Database mode finds its two databases by the Worker name, so the name stays as it is.
  if (storage === 'database') {
    Logger.info('The Worker name can\'t change in Database mode, because its databases are named after it.');
  } else {
    const workerNameResponse: Cli_Menu_Interactive_SettingsFlow_WorkerNameResponse = await prompts({
      type: 'text',
      name: 'worker_name',
      message: 'Worker name:',
      initial: currentSettings['worker_name'],
      validate: (value) => value.trim().length > 0 || 'Worker name is required',
    });

    workerName = workerNameResponse['worker_name'];
  }

  if (workerName === undefined) {
    return;
  }

  Logger.info('Leave the base domain blank to use the free workers.dev address Cloudflare gives your Worker.');

  const baseDomainResponse: Cli_Menu_Interactive_SettingsFlow_BaseDomainResponse = await prompts({
    type: 'text',
    name: 'base_domain',
    message: 'Base domain (blank for workers.dev):',
    initial: currentSettings['base_domain'] ?? '',
    validate: (value) => (
      value.trim() === ''
      || baseDomainPattern.test(value.trim())
      || 'Enter a domain like go.example.com, or leave it blank to use workers.dev'
    ),
  });

  const baseDomain: Cli_Menu_Interactive_SettingsFlow_BaseDomain = baseDomainResponse['base_domain'];

  if (baseDomain === undefined) {
    return;
  }

  const trimmedBaseDomain: Cli_Menu_Interactive_SettingsFlow_TrimmedBaseDomain = String(baseDomain).trim();

  const showResponseOutputResponse: Cli_Menu_Interactive_SettingsFlow_ShowResponseOutputResponse = await prompts({
    type: 'confirm',
    name: 'show_response_output',
    message: 'Show response output (debug mode)?',
    initial: currentSettings['show_response_output'],
  });

  const showResponseOutput: Cli_Menu_Interactive_SettingsFlow_ShowResponseOutput = showResponseOutputResponse['show_response_output'];

  if (showResponseOutput === undefined) {
    return;
  }

  const linkStorage: Cli_Menu_Interactive_SettingsFlow_LinkStorage = await chooseLinkStorage(storage);

  if (linkStorage === undefined) {
    return;
  }

  try {
    updateSettings(configPath, {
      worker_name: workerName as Cli_Menu_Interactive_SettingsFlow_WorkerNameAsString,
      base_domain: (trimmedBaseDomain === '') ? undefined : trimmedBaseDomain,
      show_response_output: showResponseOutput as Cli_Menu_Interactive_SettingsFlow_ShowResponseOutputAsBoolean,
    });

    Logger.info(`Settings updated. ${getDeployHint(configPath)}`);
  } catch (error) {
    const updateErrorMessage: Cli_Menu_Interactive_SettingsFlow_UpdateErrorMessage = (error instanceof Error) ? error.message : String(error);

    Logger.error(`Error: ${updateErrorMessage}`);

    return;
  }

  await switchLinkStorage(configPath, storage, linkStorage);

  return;
}

export {
  getWorkerConfigChoices,
  interactiveMenu,
};
