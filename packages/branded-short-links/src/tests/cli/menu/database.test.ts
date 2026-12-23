import { randomUUID } from 'node:crypto';
import { rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { stripVTControlCharacters } from 'node:util';

import { Logger } from '@cbnventures/nova/toolkit';
import prompts from 'prompts';
import {
  afterEach, beforeEach, describe, expect, it, vi,
} from 'vitest';

import {
  addAccessUser, getAddWorkerUrl, listAccessUsers, printAddWorkerQrCode, removeAccessUser, rotateAccessKey,
} from '../../../cli/commands/access.js';
import { resetTrackedWorkerEnv } from '../../../cli/commands/config-io.js';
import {
  addDatabaseToken, listDatabaseTokens, removeDatabaseToken, rotateDatabaseToken, showDatabaseTokenQr,
} from '../../../cli/commands/database-access.js';
import { rotateDatabasePepper } from '../../../cli/commands/database-pepper.js';
import { restoreDatabase } from '../../../cli/commands/database-restore.js';
import {
  deleteDatabases, disableDatabase, enableDatabase, exportDatabase,
} from '../../../cli/commands/database.js';
import { printAccessTokenList, printPurchaseNote, printScanBlock } from '../../../cli/commands/key-output.js';
import {
  accessMenu, chooseLinkStorage, databaseMenu, switchLinkStorage,
} from '../../../cli/menu/database.js';

import type {
  Tests_Cli_Menu_Database_AccessMenu_AddsAConfigModeUserAndPrintsItsQRCode_Order,
  Tests_Cli_Menu_Database_AccessMenu_AsksForARoleInDatabaseMode_RoleQuestion,
  Tests_Cli_Menu_Database_AccessMenu_RotatesShowsAndRemovesConfigModeUsersFromTheFile_TokenName,
  Tests_Cli_Menu_Database_AccessMenu_ShowsTheErrorAndStaysInTheMenu_ErrorSpy,
  Tests_Cli_Menu_Database_ChooseLinkStorage_PrintsThePurchaseNoteAboveTheChoice_Order,
  Tests_Cli_Menu_Database_ChooseLinkStorage_PrintsThePurchaseNoteAboveTheChoice_Question,
  Tests_Cli_Menu_Database_ChooseLinkStorage_PrintsThePurchaseNoteAboveTheChoice_Storage,
  Tests_Cli_Menu_Database_CliCommandsAccessJs_Actual,
  Tests_Cli_Menu_Database_CliCommandsDatabaseAccessJs_AddDatabaseTokenMock,
  Tests_Cli_Menu_Database_CliCommandsDatabaseAccessJs_ListDatabaseTokensMock,
  Tests_Cli_Menu_Database_CliCommandsDatabaseAccessJs_RemoveDatabaseTokenMock,
  Tests_Cli_Menu_Database_CliCommandsDatabaseAccessJs_RotateDatabaseTokenMock,
  Tests_Cli_Menu_Database_CliCommandsDatabaseAccessJs_ShowDatabaseTokenQrMock,
  Tests_Cli_Menu_Database_CliCommandsDatabaseJs_DeleteDatabasesMock,
  Tests_Cli_Menu_Database_CliCommandsDatabaseJs_DisableDatabaseMock,
  Tests_Cli_Menu_Database_CliCommandsDatabaseJs_EnableDatabaseMock,
  Tests_Cli_Menu_Database_CliCommandsDatabaseJs_ExportDatabaseMock,
  Tests_Cli_Menu_Database_CliCommandsDatabasePepperJs_RotateDatabasePepperMock,
  Tests_Cli_Menu_Database_CliCommandsDatabaseRestoreJs_RestoreDatabaseMock,
  Tests_Cli_Menu_Database_CliCommandsKeyOutputJs_Actual,
  Tests_Cli_Menu_Database_ConfigPath,
  Tests_Cli_Menu_Database_DatabaseMenu_LeavesTheMenuOnceTheModeChanged_PromptCount,
  Tests_Cli_Menu_Database_DatabaseMenu_OffersEnableAndDeleteInConfigMode_Titles,
  Tests_Cli_Menu_Database_DatabaseMenu_OffersTheDatabaseCommandsInDatabaseMode_Titles,
  Tests_Cli_Menu_Database_Prompts_PromptsDefault,
  Tests_Cli_Menu_Database_PromptTitles_Choices,
  Tests_Cli_Menu_Database_PromptTitles_Index,
  Tests_Cli_Menu_Database_PromptTitles_Question,
  Tests_Cli_Menu_Database_PromptTitles_Returns,
  Tests_Cli_Menu_Database_SwitchLinkStorage_RunsEnableOrDisableOnlyWhenTheChoiceChanged_SwitchCalls,
  Tests_Cli_Menu_Database_WriteConfig_Mode,
  Tests_Cli_Menu_Database_WriteConfig_Returns,
  Tests_Cli_Menu_Database_WriteConfig_Settings,
} from '../../../types/tests/cli/menu/database.test.d.ts';

vi.mock('prompts', () => {
  const promptsDefault: Tests_Cli_Menu_Database_Prompts_PromptsDefault = vi.fn();

  return {
    default: promptsDefault,
  };
});

vi.mock('../../../cli/commands/access.js', async (importOriginal) => {
  const actual: Tests_Cli_Menu_Database_CliCommandsAccessJs_Actual = await importOriginal();

  return {
    ...actual,
    addAccessUser: vi.fn(() => ({
      username: 'phone',
      access_key: 'bsl_key',
    })),
    getAddWorkerHost: vi.fn(async () => 'go.example.com'),
    getAddWorkerUrl: vi.fn(() => 'bsl://add-worker?example'),
    listAccessUsers: vi.fn(() => ({
      mode: 'config',
      keyHintsSaved: true,
      rows: [],
    })),
    printAddWorkerQrCode: vi.fn(),
    removeAccessUser: vi.fn(),
    rotateAccessKey: vi.fn(() => ({
      username: 'phone',
      access_key: 'bsl_key',
    })),
  };
});

vi.mock('../../../cli/commands/database-access.js', () => {
  const addDatabaseTokenMock: Tests_Cli_Menu_Database_CliCommandsDatabaseAccessJs_AddDatabaseTokenMock = vi.fn();
  const listDatabaseTokensMock: Tests_Cli_Menu_Database_CliCommandsDatabaseAccessJs_ListDatabaseTokensMock = vi.fn(async () => ({
    mode: 'database',
    keyHintsSaved: true,
    rows: [],
  }));
  const removeDatabaseTokenMock: Tests_Cli_Menu_Database_CliCommandsDatabaseAccessJs_RemoveDatabaseTokenMock = vi.fn();
  const rotateDatabaseTokenMock: Tests_Cli_Menu_Database_CliCommandsDatabaseAccessJs_RotateDatabaseTokenMock = vi.fn();
  const showDatabaseTokenQrMock: Tests_Cli_Menu_Database_CliCommandsDatabaseAccessJs_ShowDatabaseTokenQrMock = vi.fn();

  return {
    addDatabaseToken: addDatabaseTokenMock,
    listDatabaseTokens: listDatabaseTokensMock,
    removeDatabaseToken: removeDatabaseTokenMock,
    rotateDatabaseToken: rotateDatabaseTokenMock,
    showDatabaseTokenQr: showDatabaseTokenQrMock,
  };
});

vi.mock('../../../cli/commands/database-pepper.js', () => {
  const rotateDatabasePepperMock: Tests_Cli_Menu_Database_CliCommandsDatabasePepperJs_RotateDatabasePepperMock = vi.fn();

  return {
    rotateDatabasePepper: rotateDatabasePepperMock,
  };
});

vi.mock('../../../cli/commands/database-restore.js', () => {
  const restoreDatabaseMock: Tests_Cli_Menu_Database_CliCommandsDatabaseRestoreJs_RestoreDatabaseMock = vi.fn();

  return {
    restoreDatabase: restoreDatabaseMock,
  };
});

vi.mock('../../../cli/commands/database.js', () => {
  const deleteDatabasesMock: Tests_Cli_Menu_Database_CliCommandsDatabaseJs_DeleteDatabasesMock = vi.fn();
  const disableDatabaseMock: Tests_Cli_Menu_Database_CliCommandsDatabaseJs_DisableDatabaseMock = vi.fn();
  const enableDatabaseMock: Tests_Cli_Menu_Database_CliCommandsDatabaseJs_EnableDatabaseMock = vi.fn();
  const exportDatabaseMock: Tests_Cli_Menu_Database_CliCommandsDatabaseJs_ExportDatabaseMock = vi.fn();

  return {
    deleteDatabases: deleteDatabasesMock,
    disableDatabase: disableDatabaseMock,
    enableDatabase: enableDatabaseMock,
    exportDatabase: exportDatabaseMock,
  };
});

vi.mock('../../../cli/commands/key-output.js', async (importOriginal) => {
  const actual: Tests_Cli_Menu_Database_CliCommandsKeyOutputJs_Actual = await importOriginal();

  return {
    ...actual,
    printAccessTokenList: vi.fn(),
    printPurchaseNote: vi.fn(),
    printScanBlock: vi.fn(),
  };
});

const configPath: Tests_Cli_Menu_Database_ConfigPath = join(tmpdir(), `branded-short-links-test-database-menu-${randomUUID()}.json`);

/**
 * Tests - CLI - Menu - Database - Write Config.
 *
 * Writes a config file in the given mode, so the menu reads that mode from disk the
 * way it does for a real Worker.
 *
 * @param {Tests_Cli_Menu_Database_WriteConfig_Mode} mode - Mode.
 *
 * @returns {Tests_Cli_Menu_Database_WriteConfig_Returns}
 *
 * @since UNRELEASED
 */
function writeConfig(mode: Tests_Cli_Menu_Database_WriteConfig_Mode): Tests_Cli_Menu_Database_WriteConfig_Returns {
  const settings: Tests_Cli_Menu_Database_WriteConfig_Settings = {
    worker_name: 'branded-short-links',
    base_domain: 'go.example.com',
    show_response_output: false,
  };

  if (mode === 'database') {
    writeFileSync(configPath, JSON.stringify({
      notifiers: [],
      settings: {
        ...settings,
        mode: 'database',
      },
    }));

    return;
  }

  writeFileSync(configPath, JSON.stringify({
    links: {
      root_page: true,
      items: [],
    },
    trackers: [],
    settings,
  }));

  return;
}

/**
 * Tests - CLI - Menu - Database - Prompt Titles.
 *
 * Reads the choice titles of one prompts call, in the order the menu shows them.
 *
 * @param {Tests_Cli_Menu_Database_PromptTitles_Index} index - Index.
 *
 * @returns {Tests_Cli_Menu_Database_PromptTitles_Returns}
 *
 * @since UNRELEASED
 */
function promptTitles(index: Tests_Cli_Menu_Database_PromptTitles_Index): Tests_Cli_Menu_Database_PromptTitles_Returns {
  const question: Tests_Cli_Menu_Database_PromptTitles_Question = Object(Reflect.get(vi.mocked(prompts).mock.calls[index] ?? [], 0));

  const choices: Tests_Cli_Menu_Database_PromptTitles_Choices = Reflect.get(question, 'choices');

  return choices.map((choice) => stripVTControlCharacters(String(Reflect.get(Object(choice), 'title'))));
}

beforeEach(() => {
  vi.clearAllMocks();

  vi.spyOn(Logger, 'info').mockImplementation(() => undefined);

  return;
});

afterEach(() => {
  resetTrackedWorkerEnv();

  vi.restoreAllMocks();

  rmSync(configPath, { force: true });

  return;
});

describe('accessMenu', () => {
  it('adds a Config-mode user and prints its QR code', async () => {
    writeConfig('config');

    vi.mocked(prompts)
      .mockResolvedValueOnce({ action: 'add' })
      .mockResolvedValueOnce({ name: 'phone' })
      .mockResolvedValueOnce({ action: 'back' });

    await accessMenu(configPath);

    const order: Tests_Cli_Menu_Database_AccessMenu_AddsAConfigModeUserAndPrintsItsQRCode_Order = vi.mocked(printScanBlock).mock.invocationCallOrder[0] ?? 0;

    expect(addAccessUser).toHaveBeenCalledWith(configPath, 'phone');

    expect(getAddWorkerUrl).toHaveBeenCalledWith(configPath, 'phone', true);

    expect(printScanBlock).toHaveBeenCalledWith('phone', 'bsl://add-worker?example');

    expect(order).toBeGreaterThan(vi.mocked(addAccessUser).mock.invocationCallOrder[0] ?? 0);

    expect(addDatabaseToken).not.toHaveBeenCalled();

    return;
  });

  it('rotates, shows and removes Config-mode users from the file', async () => {
    const tokenName: Tests_Cli_Menu_Database_AccessMenu_RotatesShowsAndRemovesConfigModeUsersFromTheFile_TokenName = 'phone';

    writeConfig('config');

    vi.mocked(prompts)
      .mockResolvedValueOnce({ action: 'rotate' })
      .mockResolvedValueOnce({ name: tokenName })
      .mockResolvedValueOnce({ action: 'qr' })
      .mockResolvedValueOnce({ name: tokenName })
      .mockResolvedValueOnce({ action: 'remove' })
      .mockResolvedValueOnce({ name: tokenName })
      .mockResolvedValueOnce({ action: 'back' });

    await accessMenu(configPath);

    expect(rotateAccessKey).toHaveBeenCalledWith(configPath, tokenName);

    expect(printAddWorkerQrCode).toHaveBeenCalledWith('bsl://add-worker?example');

    expect(removeAccessUser).toHaveBeenCalledWith(configPath, tokenName);

    expect(rotateDatabaseToken).not.toHaveBeenCalled();

    return;
  });

  it('asks for a role in Database mode', async () => {
    writeConfig('database');

    vi.mocked(prompts)
      .mockResolvedValueOnce({ action: 'add' })
      .mockResolvedValueOnce({ name: 'tablet' })
      .mockResolvedValueOnce({ role: 'editor' })
      .mockResolvedValueOnce({ action: 'rotate' })
      .mockResolvedValueOnce({ name: 'tablet' })
      .mockResolvedValueOnce({ action: 'qr' })
      .mockResolvedValueOnce({ name: 'tablet' })
      .mockResolvedValueOnce({ action: 'remove' })
      .mockResolvedValueOnce({ name: 'tablet' })
      .mockResolvedValueOnce({ action: 'back' });

    await accessMenu(configPath);

    const roleQuestion: Tests_Cli_Menu_Database_AccessMenu_AsksForARoleInDatabaseMode_RoleQuestion = Object(Reflect.get(vi.mocked(prompts).mock.calls[2] ?? [], 0));

    expect(Reflect.get(roleQuestion, 'initial')).toBe(0);

    expect(promptTitles(2)).toEqual([
      'Viewer',
      'Editor',
      'Admin',
    ]);

    expect(addDatabaseToken).toHaveBeenCalledWith(configPath, 'tablet', 'editor');

    expect(rotateDatabaseToken).toHaveBeenCalledWith(configPath, 'tablet');

    expect(showDatabaseTokenQr).toHaveBeenCalledWith(configPath, 'tablet');

    expect(removeDatabaseToken).toHaveBeenCalledWith(configPath, 'tablet');

    expect(addAccessUser).not.toHaveBeenCalled();

    return;
  });

  it('lists access tokens without asking for a name in either mode', async () => {
    writeConfig('config');

    vi.mocked(prompts)
      .mockResolvedValueOnce({ action: 'list' })
      .mockResolvedValueOnce({ action: 'back' });

    await accessMenu(configPath);

    expect(promptTitles(0)).toEqual([
      'Add',
      'List',
      'Rotate Key',
      'Show QR Code',
      'Remove',
      'Go back',
    ]);

    expect(prompts).toHaveBeenCalledTimes(2);

    expect(listAccessUsers).toHaveBeenCalledWith(configPath);

    expect(printAccessTokenList).toHaveBeenCalledWith(configPath, {
      mode: 'config',
      keyHintsSaved: true,
      rows: [],
    });

    expect(listDatabaseTokens).not.toHaveBeenCalled();

    writeConfig('database');

    vi.mocked(prompts)
      .mockResolvedValueOnce({ action: 'list' })
      .mockResolvedValueOnce({ action: 'back' });

    await accessMenu(configPath);

    expect(listDatabaseTokens).toHaveBeenCalledWith(configPath);

    expect(printAccessTokenList).toHaveBeenLastCalledWith(configPath, {
      mode: 'database',
      keyHintsSaved: true,
      rows: [],
    });

    expect(prompts).toHaveBeenCalledTimes(4);

    return;
  });

  it('shows the error and stays in the menu', async () => {
    const errorSpy: Tests_Cli_Menu_Database_AccessMenu_ShowsTheErrorAndStaysInTheMenu_ErrorSpy = vi.spyOn(Logger, 'error').mockImplementation(() => undefined);

    writeConfig('database');

    vi.mocked(rotateDatabaseToken).mockRejectedValueOnce(new Error('Another branded-short-links command is changing this Worker.'));

    vi.mocked(prompts)
      .mockResolvedValueOnce({ action: 'rotate' })
      .mockResolvedValueOnce({ name: 'tablet' })
      .mockResolvedValueOnce({ action: 'back' });

    await accessMenu(configPath);

    expect(errorSpy).toHaveBeenCalledWith('Error: Another branded-short-links command is changing this Worker.');

    expect(prompts).toHaveBeenCalledTimes(3);

    return;
  });

  return;
});

describe('databaseMenu', () => {
  it('offers enable and delete in Config mode', async () => {
    writeConfig('config');

    vi.mocked(prompts)
      .mockResolvedValueOnce({ action: 'enable' })
      .mockResolvedValueOnce({ action: 'delete' })
      .mockResolvedValueOnce({ action: 'back' });

    await databaseMenu(configPath);

    const titles: Tests_Cli_Menu_Database_DatabaseMenu_OffersEnableAndDeleteInConfigMode_Titles = promptTitles(0);

    expect(titles).toEqual([
      'Switch to Database Mode',
      'Delete Databases',
      'Go back',
    ]);

    expect(enableDatabase).toHaveBeenCalledWith(configPath);

    expect(deleteDatabases).toHaveBeenCalledWith(configPath);

    return;
  });

  it('offers the database commands in Database mode', async () => {
    writeConfig('database');

    vi.mocked(prompts)
      .mockResolvedValueOnce({ action: 'export' })
      .mockResolvedValueOnce({ action: 'restore' })
      .mockResolvedValueOnce({ at: '2026-12-06T09:00-05:00' })
      .mockResolvedValueOnce({ action: 'cancel-restore' })
      .mockResolvedValueOnce({ action: 'rotate-pepper' })
      .mockResolvedValueOnce({ action: 'disable' })
      .mockResolvedValueOnce({ action: 'back' });

    await databaseMenu(configPath);

    const titles: Tests_Cli_Menu_Database_DatabaseMenu_OffersTheDatabaseCommandsInDatabaseMode_Titles = promptTitles(0);

    expect(titles).toEqual([
      'Export to a Config File',
      'Restore to an Earlier Time',
      'Cancel an Unfinished Restore',
      'Rotate Token Pepper',
      'Switch to Config Mode',
      'Delete Databases',
      'Go back',
    ]);

    expect(exportDatabase).toHaveBeenCalledWith(configPath);

    expect(restoreDatabase).toHaveBeenNthCalledWith(1, configPath, {
      at: '2026-12-06T09:00-05:00',
      cancel: false,
    });

    expect(restoreDatabase).toHaveBeenNthCalledWith(2, configPath, {
      at: undefined,
      cancel: true,
    });

    expect(rotateDatabasePepper).toHaveBeenCalledWith(configPath);

    expect(disableDatabase).toHaveBeenCalledWith(configPath);

    return;
  });

  it('leaves the menu once the mode changed', async () => {
    writeConfig('config');

    vi.mocked(enableDatabase).mockImplementationOnce(async () => {
      writeConfig('database');

      return;
    });

    vi.mocked(prompts).mockResolvedValueOnce({ action: 'enable' });

    await databaseMenu(configPath);

    const promptCount: Tests_Cli_Menu_Database_DatabaseMenu_LeavesTheMenuOnceTheModeChanged_PromptCount = vi.mocked(prompts).mock.calls['length'];

    expect(promptCount).toBe(1);

    return;
  });

  return;
});

describe('chooseLinkStorage', () => {
  it('prints the purchase note above the choice', async () => {
    vi.mocked(prompts).mockResolvedValueOnce({ link_storage: 'database' });

    const storage: Tests_Cli_Menu_Database_ChooseLinkStorage_PrintsThePurchaseNoteAboveTheChoice_Storage = await chooseLinkStorage('config');
    const question: Tests_Cli_Menu_Database_ChooseLinkStorage_PrintsThePurchaseNoteAboveTheChoice_Question = Object(Reflect.get(vi.mocked(prompts).mock.calls[0] ?? [], 0));
    const order: Tests_Cli_Menu_Database_ChooseLinkStorage_PrintsThePurchaseNoteAboveTheChoice_Order = vi.mocked(printPurchaseNote).mock.invocationCallOrder[0] ?? Infinity;

    expect(storage).toBe('database');

    expect(Reflect.get(question, 'message')).toBe('Where should your links live?');

    expect(Reflect.get(question, 'initial')).toBe(0);

    expect(promptTitles(0)).toEqual([
      'Config file (config.json)',
      'Database (manage from the apps)',
    ]);

    expect(order).toBeLessThan(vi.mocked(prompts).mock.invocationCallOrder[0] ?? 0);

    return;
  });

  return;
});

describe('switchLinkStorage', () => {
  it('runs enable or disable only when the choice changed', async () => {
    await switchLinkStorage(configPath, 'config', 'config');

    await switchLinkStorage(configPath, 'database', 'database');

    expect(enableDatabase).not.toHaveBeenCalled();

    expect(disableDatabase).not.toHaveBeenCalled();

    await switchLinkStorage(configPath, 'config', 'database');

    await switchLinkStorage(configPath, 'database', 'config');

    const switchCalls: Tests_Cli_Menu_Database_SwitchLinkStorage_RunsEnableOrDisableOnlyWhenTheChoiceChanged_SwitchCalls = [
      ...vi.mocked(enableDatabase).mock.calls,
      ...vi.mocked(disableDatabase).mock.calls,
    ];

    expect(switchCalls).toEqual([
      [configPath],
      [configPath],
    ]);

    return;
  });

  return;
});
