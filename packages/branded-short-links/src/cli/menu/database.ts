import { Logger } from '@cbnventures/nova/toolkit';
import chalk from 'chalk';
import prompts from 'prompts';

import {
  addAccessUser,
  getAddWorkerHost,
  getAddWorkerUrl,
  listAccessUsers,
  printAddWorkerQrCode,
  removeAccessUser,
  rotateAccessKey,
} from '../commands/access.js';
import { getDeployHint, loadConfig } from '../commands/config-io.js';
import {
  addDatabaseToken,
  listDatabaseTokens,
  removeDatabaseToken,
  rotateDatabaseToken,
  showDatabaseTokenQr,
} from '../commands/database-access.js';
import { rotateDatabasePepper } from '../commands/database-pepper.js';
import { restoreDatabase } from '../commands/database-restore.js';
import {
  deleteDatabases,
  disableDatabase,
  enableDatabase,
  exportDatabase,
} from '../commands/database.js';
import { isDatabaseModeConfig } from '../commands/generate.js';
import { printAccessTokenList, printPurchaseNote, printScanBlock } from '../commands/key-output.js';

import type {
  Cli_Menu_Database_AccessMenu_Action,
  Cli_Menu_Database_AccessMenu_ActionResponse,
  Cli_Menu_Database_AccessMenu_AddedUser,
  Cli_Menu_Database_AccessMenu_ConfigPath,
  Cli_Menu_Database_AccessMenu_InMenu,
  Cli_Menu_Database_AccessMenu_Name,
  Cli_Menu_Database_AccessMenu_NameResponse,
  Cli_Menu_Database_AccessMenu_Returns,
  Cli_Menu_Database_AccessMenu_Role,
  Cli_Menu_Database_AccessMenu_RoleResponse,
  Cli_Menu_Database_AccessMenu_RotatedUser,
  Cli_Menu_Database_AccessMenu_Storage,
  Cli_Menu_Database_ChooseLinkStorage_Current,
  Cli_Menu_Database_ChooseLinkStorage_Response,
  Cli_Menu_Database_ChooseLinkStorage_Returns,
  Cli_Menu_Database_DatabaseMenu_Action,
  Cli_Menu_Database_DatabaseMenu_ActionResponse,
  Cli_Menu_Database_DatabaseMenu_At,
  Cli_Menu_Database_DatabaseMenu_AtResponse,
  Cli_Menu_Database_DatabaseMenu_Choices,
  Cli_Menu_Database_DatabaseMenu_ConfigPath,
  Cli_Menu_Database_DatabaseMenu_InMenu,
  Cli_Menu_Database_DatabaseMenu_Returns,
  Cli_Menu_Database_DatabaseMenu_Storage,
  Cli_Menu_Database_ReadLinkStorage_ConfigPath,
  Cli_Menu_Database_ReadLinkStorage_Returns,
  Cli_Menu_Database_RunMenuAction_Action,
  Cli_Menu_Database_RunMenuAction_ErrorMessage,
  Cli_Menu_Database_RunMenuAction_Returns,
  Cli_Menu_Database_SwitchLinkStorage_ConfigPath,
  Cli_Menu_Database_SwitchLinkStorage_From,
  Cli_Menu_Database_SwitchLinkStorage_Returns,
  Cli_Menu_Database_SwitchLinkStorage_To,
} from '../../types/cli/menu/database.d.ts';

/**
 * CLI - Menu - Database - Read Link Storage.
 *
 * Tells where this Worker's links live today. A config that can't be read counts as
 * Config mode, so the menu still opens and the command shows the real error.
 *
 * @param {Cli_Menu_Database_ReadLinkStorage_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Menu_Database_ReadLinkStorage_Returns}
 *
 * @since UNRELEASED
 */
function readLinkStorage(configPath: Cli_Menu_Database_ReadLinkStorage_ConfigPath): Cli_Menu_Database_ReadLinkStorage_Returns {
  try {
    return (isDatabaseModeConfig(loadConfig(configPath)) === true) ? 'database' : 'config';
  } catch {
    return 'config';
  }
}

/**
 * CLI - Menu - Database - Run Menu Action.
 *
 * Runs one menu command and shows its error the way the other menus do, so a failed
 * command returns to the menu instead of ending the session.
 *
 * @param {Cli_Menu_Database_RunMenuAction_Action} action - Action.
 *
 * @returns {Cli_Menu_Database_RunMenuAction_Returns}
 *
 * @since UNRELEASED
 */
async function runMenuAction(action: Cli_Menu_Database_RunMenuAction_Action): Cli_Menu_Database_RunMenuAction_Returns {
  try {
    await action();
  } catch (error) {
    const errorMessage: Cli_Menu_Database_RunMenuAction_ErrorMessage = (error instanceof Error) ? error.message : String(error);

    Logger.error(`Error: ${errorMessage}`);
  }

  return;
}

/**
 * CLI - Menu - Database - Access Menu.
 *
 * Adds, lists, rotates, shows and removes access tokens. Config mode changes config.json;
 * Database mode changes the auth database and also asks for a role.
 *
 * @param {Cli_Menu_Database_AccessMenu_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Menu_Database_AccessMenu_Returns}
 *
 * @since UNRELEASED
 */
async function accessMenu(configPath: Cli_Menu_Database_AccessMenu_ConfigPath): Cli_Menu_Database_AccessMenu_Returns {
  let inMenu: Cli_Menu_Database_AccessMenu_InMenu = true;

  while (inMenu === true) {
    const actionResponse: Cli_Menu_Database_AccessMenu_ActionResponse = await prompts({
      type: 'select',
      name: 'action',
      message: chalk.cyan('Manage Access Tokens'),
      choices: [
        {
          title: 'Add',
          value: 'add',
        },
        {
          title: 'List',
          value: 'list',
        },
        {
          title: 'Rotate Key',
          value: 'rotate',
        },
        {
          title: 'Show QR Code',
          value: 'qr',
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

    const action: Cli_Menu_Database_AccessMenu_Action = actionResponse['action'];

    if (action === undefined || action === 'back') {
      inMenu = false;
      break;
    }

    // Listing needs no name, so it runs before the name question.
    if (action === 'list') {
      await runMenuAction(async () => printAccessTokenList(configPath, (readLinkStorage(configPath) === 'database') ? await listDatabaseTokens(configPath) : listAccessUsers(configPath)));

      continue;
    }

    const nameResponse: Cli_Menu_Database_AccessMenu_NameResponse = await prompts({
      type: 'text',
      name: 'name',
      message: 'Access token name:',
      validate: (value) => value.trim().length > 0 || 'Access token name is required',
    });

    const name: Cli_Menu_Database_AccessMenu_Name = nameResponse['name'];

    if (name === undefined) {
      continue;
    }

    const storage: Cli_Menu_Database_AccessMenu_Storage = readLinkStorage(configPath);

    if (action === 'add' && storage === 'database') {
      const roleResponse: Cli_Menu_Database_AccessMenu_RoleResponse = await prompts({
        type: 'select',
        name: 'role',
        message: 'Role:',
        initial: 0,
        choices: [
          {
            title: 'Viewer',
            value: 'viewer',
          },
          {
            title: 'Editor',
            value: 'editor',
          },
          {
            title: 'Admin',
            value: 'admin',
          },
        ],
      });

      const role: Cli_Menu_Database_AccessMenu_Role = roleResponse['role'];

      if (role === undefined) {
        continue;
      }

      await runMenuAction(async () => addDatabaseToken(configPath, name, role));
    } else if (action === 'add') {
      await runMenuAction(async () => {
        // Read the Worker's address first, so a key is never saved without its QR code.
        await getAddWorkerHost(configPath, true);

        const addedUser: Cli_Menu_Database_AccessMenu_AddedUser = addAccessUser(configPath, name);

        Logger.info(`App access user "${addedUser['username']}" added.`);

        printScanBlock(addedUser['username'], await getAddWorkerUrl(configPath, addedUser['username'], true));

        return;
      });
    } else if (action === 'rotate' && storage === 'database') {
      await runMenuAction(async () => rotateDatabaseToken(configPath, name));
    } else if (action === 'rotate') {
      await runMenuAction(async () => {
        // Read the Worker's address first, so a key is never saved without its QR code.
        await getAddWorkerHost(configPath, true);

        const rotatedUser: Cli_Menu_Database_AccessMenu_RotatedUser = rotateAccessKey(configPath, name);

        Logger.info(`Access key for "${rotatedUser['username']}" rotated.`);

        printScanBlock(rotatedUser['username'], await getAddWorkerUrl(configPath, rotatedUser['username'], true));

        return;
      });
    } else if (action === 'qr' && storage === 'database') {
      await runMenuAction(async () => showDatabaseTokenQr(configPath, name));
    } else if (action === 'qr') {
      await runMenuAction(async () => {
        printAddWorkerQrCode(await getAddWorkerUrl(configPath, name, true));

        return;
      });
    } else if (action === 'remove' && storage === 'database') {
      await runMenuAction(async () => removeDatabaseToken(configPath, name));
    } else if (action === 'remove') {
      await runMenuAction(async () => {
        removeAccessUser(configPath, name);

        Logger.info(`App access user "${name}" removed. ${getDeployHint(configPath)}`);

        return;
      });
    }
  }

  return;
}

/**
 * CLI - Menu - Database - Menu.
 *
 * The menu's Database Mode entry. Config mode offers turning it on (the command shows
 * the purchase note before it asks) and deleting leftover databases; Database mode
 * offers export, restore, the pepper, turning it off and delete.
 *
 * @param {Cli_Menu_Database_DatabaseMenu_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Menu_Database_DatabaseMenu_Returns}
 *
 * @since UNRELEASED
 */
async function databaseMenu(configPath: Cli_Menu_Database_DatabaseMenu_ConfigPath): Cli_Menu_Database_DatabaseMenu_Returns {
  const storage: Cli_Menu_Database_DatabaseMenu_Storage = readLinkStorage(configPath);
  const choices: Cli_Menu_Database_DatabaseMenu_Choices = (storage === 'database') ? [
    {
      title: 'Export to a Config File',
      value: 'export',
    },
    {
      title: 'Restore to an Earlier Time',
      value: 'restore',
    },
    {
      title: 'Cancel an Unfinished Restore',
      value: 'cancel-restore',
    },
    {
      title: 'Rotate Token Pepper',
      value: 'rotate-pepper',
    },
    {
      title: 'Switch to Config Mode',
      value: 'disable',
    },
  ] : [{
    title: 'Switch to Database Mode',
    value: 'enable',
  }];
  let inMenu: Cli_Menu_Database_DatabaseMenu_InMenu = true;

  while (inMenu === true) {
    const actionResponse: Cli_Menu_Database_DatabaseMenu_ActionResponse = await prompts({
      type: 'select',
      name: 'action',
      message: chalk.cyan('Database Mode'),
      choices: [
        ...choices,
        {
          title: 'Delete Databases',
          value: 'delete',
        },
        {
          title: chalk.dim('Go back'),
          value: 'back',
        },
      ],
    });

    const action: Cli_Menu_Database_DatabaseMenu_Action = actionResponse['action'];

    if (action === undefined || action === 'back') {
      inMenu = false;
      break;
    }

    if (action === 'enable') {
      await runMenuAction(async () => enableDatabase(configPath));
    } else if (action === 'disable') {
      await runMenuAction(async () => disableDatabase(configPath));
    } else if (action === 'export') {
      await runMenuAction(async () => {
        await exportDatabase(configPath);

        return;
      });
    } else if (action === 'delete') {
      await runMenuAction(async () => deleteDatabases(configPath));
    } else if (action === 'rotate-pepper') {
      await runMenuAction(async () => rotateDatabasePepper(configPath));
    } else if (action === 'cancel-restore') {
      await runMenuAction(async () => restoreDatabase(configPath, {
        at: undefined,
        cancel: true,
      }));
    } else if (action === 'restore') {
      const atResponse: Cli_Menu_Database_DatabaseMenu_AtResponse = await prompts({
        type: 'text',
        name: 'at',
        message: 'Restore to (for example 2026-12-06T09:00-05:00):',
        validate: (value) => value.trim().length > 0 || 'A time is required',
      });

      const at: Cli_Menu_Database_DatabaseMenu_At = atResponse['at'];

      if (at !== undefined) {
        await runMenuAction(async () => restoreDatabase(configPath, {
          at: at.trim(),
          cancel: false,
        }));
      }
    }

    // A switch between modes changes which commands apply, so go back to the main menu.
    if (readLinkStorage(configPath) !== storage) {
      inMenu = false;
    }
  }

  return;
}

/**
 * CLI - Menu - Database - Choose Link Storage.
 *
 * The Settings question that picks Config or Database mode. The purchase note comes
 * first, so nobody picks Database mode without knowing that app editing is paid.
 *
 * @param {Cli_Menu_Database_ChooseLinkStorage_Current} current - Current.
 *
 * @returns {Cli_Menu_Database_ChooseLinkStorage_Returns}
 *
 * @since UNRELEASED
 */
async function chooseLinkStorage(current: Cli_Menu_Database_ChooseLinkStorage_Current): Cli_Menu_Database_ChooseLinkStorage_Returns {
  printPurchaseNote();

  const response: Cli_Menu_Database_ChooseLinkStorage_Response = await prompts({
    type: 'select',
    name: 'link_storage',
    message: 'Where should your links live?',
    initial: (current === 'database') ? 1 : 0,
    choices: [
      {
        title: 'Config file (config.json)',
        value: 'config',
      },
      {
        title: 'Database (manage from the apps)',
        value: 'database',
      },
    ],
  });

  return response['link_storage'];
}

/**
 * CLI - Menu - Database - Switch Link Storage.
 *
 * Runs bsl database enable or disable when the Settings choice differs from the
 * current mode. Each command asks before it changes anything.
 *
 * @param {Cli_Menu_Database_SwitchLinkStorage_ConfigPath} configPath - Config path.
 * @param {Cli_Menu_Database_SwitchLinkStorage_From}       from       - From.
 * @param {Cli_Menu_Database_SwitchLinkStorage_To}         to         - To.
 *
 * @returns {Cli_Menu_Database_SwitchLinkStorage_Returns}
 *
 * @since UNRELEASED
 */
async function switchLinkStorage(configPath: Cli_Menu_Database_SwitchLinkStorage_ConfigPath, from: Cli_Menu_Database_SwitchLinkStorage_From, to: Cli_Menu_Database_SwitchLinkStorage_To): Cli_Menu_Database_SwitchLinkStorage_Returns {
  if (from === to) {
    return;
  }

  if (to === 'database') {
    await runMenuAction(async () => enableDatabase(configPath));

    return;
  }

  await runMenuAction(async () => disableDatabase(configPath));

  return;
}

export {
  accessMenu,
  chooseLinkStorage,
  databaseMenu,
  readLinkStorage,
  switchLinkStorage,
};
