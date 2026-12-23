import { spawnSync } from 'node:child_process';
import {
  mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync,
} from 'node:fs';
import { hostname, tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

import { Bootstrap } from '@cbnventures/nova/toolkit';
import prompts from 'prompts';
import {
  afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi,
} from 'vitest';

import { resetTrackedWorkerEnv } from '../../../cli/commands/config-io.js';
import { Runner as CloudflareClient } from '../../../lib/cloudflare.js';
import { APP_NAME } from '../../../lib/item.js';
import { randomAccessKeyPattern } from '../../../lib/regex.js';
import { Runner as WorkerApiClient } from '../../../lib/worker-api.js';
import { createCloudflareFake, silenceOutput, writeJson } from './database-fake.js';

import type {
  Tests_Cli_Commands_DatabaseTerminal_AccessList_ListsEveryActiveTokenWithItsRoleOwnerAndKeyEndingWithoutTheLockOrThePepper_List,
  Tests_Cli_Commands_DatabaseTerminal_AccessList_ListsEveryActiveTokenWithItsRoleOwnerAndKeyEndingWithoutTheLockOrThePepper_Second,
  Tests_Cli_Commands_DatabaseTerminal_AccessList_ListsEveryActiveTokenWithItsRoleOwnerAndKeyEndingWithoutTheLockOrThePepper_Statements,
  Tests_Cli_Commands_DatabaseTerminal_AccessList_ShowsOnlyThisComputerSKeyEndingWhileTheDatabaseSavesNoneYet_List,
  Tests_Cli_Commands_DatabaseTerminal_AddSecondComputer_Config,
  Tests_Cli_Commands_DatabaseTerminal_AddSecondComputer_Returns,
  Tests_Cli_Commands_DatabaseTerminal_AddSecondComputer_SecondConfigPath,
  Tests_Cli_Commands_DatabaseTerminal_AddSecondComputer_SecondDir,
  Tests_Cli_Commands_DatabaseTerminal_AuthName,
  Tests_Cli_Commands_DatabaseTerminal_BaseConfig_Returns,
  Tests_Cli_Commands_DatabaseTerminal_ChangeBeforeWrite_Changed,
  Tests_Cli_Commands_DatabaseTerminal_ChangeBeforeWrite_IsWrite,
  Tests_Cli_Commands_DatabaseTerminal_ChangeBeforeWrite_Original,
  Tests_Cli_Commands_DatabaseTerminal_ChangeBeforeWrite_Returns,
  Tests_Cli_Commands_DatabaseTerminal_ChangeBeforeWrite_Sql,
  Tests_Cli_Commands_DatabaseTerminal_CommandsModule,
  Tests_Cli_Commands_DatabaseTerminal_ConfigHome,
  Tests_Cli_Commands_DatabaseTerminal_ConfigPath,
  Tests_Cli_Commands_DatabaseTerminal_ContentName,
  Tests_Cli_Commands_DatabaseTerminal_Fake,
  Tests_Cli_Commands_DatabaseTerminal_GetFake_Returns,
  Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns,
  Tests_Cli_Commands_DatabaseTerminal_LinkAndTrackerSubcommands_AddsEditsAndRemovesALinkInConfigJsonWithABackupReadableOnlyByItsOwner_Backups,
  Tests_Cli_Commands_DatabaseTerminal_LinkAndTrackerSubcommands_AddsEditsAndRemovesLinksAndTrackersThroughTheWorkerAndKeepsTrackerSecrets_Before,
  Tests_Cli_Commands_DatabaseTerminal_LinkAndTrackerSubcommands_ChangesOnlyTheTrackerFieldsGivenAndKeepsTheRestInConfigJson_Edited,
  Tests_Cli_Commands_DatabaseTerminal_LinkAndTrackerSubcommands_Exits1AndSavesNothingWhenTheLinkOrTrackerChangedElsewhere_Kept,
  Tests_Cli_Commands_DatabaseTerminal_LinkAndTrackerSubcommands_RunsBslLinksAddAndBslTrackersEditFromFlagsWithoutATerminal_Results,
  Tests_Cli_Commands_DatabaseTerminal_LinkAndTrackerSubcommands_StopsWithTheMenuWordingAndTheOptionToFixBeforeAnythingIsSaved_Before,
  Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_AddsTheWorkerFlagToWorkerErrorHints_WorkerConfigPath,
  Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_AsksForANewTokenOnlyOnceInOneCommand_Issued,
  Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_AsksForANewTokenWhenTheStoredOneWasRemoved_Links,
  Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_CountsTheReadAfterAConflictInTheSameOneNewToken_Run,
  Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_ExplainsPausedWritesWithTheAppWording_Run,
  Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_KeepsTheWorkerMessageForA403FromTheWorker_RoleRefused,
  Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_KeepsTrackerSecretsThatTheEditLeavesAsTheyAre_Edited,
  Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_KeepsTrackerSecretsThatTheEditLeavesAsTheyAre_Listed,
  Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_KeepsTrackerSecretsThatTheEditLeavesAsTheyAre_Tracker,
  Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_ListsAddsEditsAndRemovesLinksThroughTheWorker_Added,
  Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_ListsAddsEditsAndRemovesLinksThroughTheWorker_Docs,
  Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_ListsAddsEditsAndRemovesLinksThroughTheWorker_Edited,
  Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_ListsAddsEditsAndRemovesLinksThroughTheWorker_Links,
  Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_ListsAddsEditsAndRemovesLinksThroughTheWorker_Removed,
  Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_MakesAtMostOneNewTokenAcrossEveryRequestOfACommand_Run,
  Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_NamesTheWorkerErrorsInPlainWords_Messages,
  Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_RemovesALinkAndATrackerByName_Run,
  Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_RunsBslLinksRemoveAndBslTrackersRemoveThroughTheWorkerInDatabaseMode_Results,
  Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_SaysSoAndStopsWithoutATerminalWhenTheTokenNoLongerWorks_Run,
  Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_SaysSoAndStopsWithoutATerminalWhenTheTokenNoLongerWorks_Stored,
  Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_SaysWhenCloudflareSecurityRulesBlockARequestBeforeTheWorker_SecurityPage,
  Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_ShowsTheCurrentValuesAndSavesNothingWhenTheLinkChanged_Docs,
  Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_ShowsTheCurrentValuesAndSavesNothingWhenTheLinkChanged_Saved,
  Tests_Cli_Commands_DatabaseTerminal_NodeOs_Original,
  Tests_Cli_Commands_DatabaseTerminal_OriginalXdgConfigHome,
  Tests_Cli_Commands_DatabaseTerminal_Query_Database,
  Tests_Cli_Commands_DatabaseTerminal_Query_Name,
  Tests_Cli_Commands_DatabaseTerminal_Query_Returns,
  Tests_Cli_Commands_DatabaseTerminal_Query_Sql,
  Tests_Cli_Commands_DatabaseTerminal_ReadCliAccess_Returns,
  Tests_Cli_Commands_DatabaseTerminal_ReadOutput,
  Tests_Cli_Commands_DatabaseTerminal_ReadPrintedNames_Names,
  Tests_Cli_Commands_DatabaseTerminal_ReadPrintedNames_Returns,
  Tests_Cli_Commands_DatabaseTerminal_RefuseCall_Calls,
  Tests_Cli_Commands_DatabaseTerminal_RefuseCall_Index,
  Tests_Cli_Commands_DatabaseTerminal_RefuseCall_Original,
  Tests_Cli_Commands_DatabaseTerminal_RefuseCall_Returns,
  Tests_Cli_Commands_DatabaseTerminal_RunEnable_Returns,
  Tests_Cli_Commands_DatabaseTerminal_SignIn_Key,
  Tests_Cli_Commands_DatabaseTerminal_SignIn_Name,
  Tests_Cli_Commands_DatabaseTerminal_SignIn_Response,
  Tests_Cli_Commands_DatabaseTerminal_SignIn_Returns,
  Tests_Cli_Commands_DatabaseTerminal_StdinTty,
  Tests_Cli_Commands_DatabaseTerminal_StdoutTty,
  Tests_Cli_Commands_DatabaseTerminal_TempDir,
  Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_AsksForTheAdminTokenNameWithNoSuggestedName_Question,
  Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_AsksForTheAdminTokenNameWithNoSuggestedName_Validate,
  Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_DisableLeavesTheTerminalTokenOutOfConfigJson_Config,
  Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_DisableLeavesTheTerminalTokensOfEveryComputerOutOfConfigJson_Config,
  Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_DisableLeavesTheTerminalTokensOfEveryComputerOutOfConfigJson_OutputBefore,
  Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_DisableLeavesTheTerminalTokensOfEveryComputerOutOfConfigJson_Second,
  Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_DoesNotCreateTheTerminalTokenWhenItsLostInsertLandsAfterTheReadBack_Run,
  Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_DropsOneLocalNetworkSuffixFromTheComputerName_MacName,
  Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_EnableCreatesTheTerminalTokenAndNeverPrintsItsQRCode_CliAccess,
  Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_EnableCreatesTheTerminalTokenAndNeverPrintsItsQRCode_Output,
  Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_KeepsAnOlderTerminalTokenNameWithANetworkSuffixOnReissueAndRotate_Config,
  Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_KeepsAnOlderTerminalTokenNameWithANetworkSuffixOnReissueAndRotate_Reissued,
  Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_KeepsAnOlderTerminalTokenNameWithANetworkSuffixOnReissueAndRotate_Rotated,
  Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_KeepsTheNewTerminalKeyAndSaysSoWhenTheRotateOutcomeIsUnknown_Before,
  Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_KeepsTheNewTerminalKeyAndSaysSoWhenTheRotateOutcomeIsUnknown_Run,
  Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_KeepsTheNewTerminalKeyWhenTheRotateWasSavedButItsAnswerWasLost_After,
  Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_KeepsTheNewTerminalKeyWhenTheRotateWasSavedButItsAnswerWasLost_Before,
  Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_KeepsTheOldAppKeyWhenTheLostRotateLandsAfterTheReadBack_Before,
  Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_KeepsTheOldTerminalKeyWhenTheLostRotateLandsAfterTheReadBack_Before,
  Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_NamesTheTerminalTokenAfterTheComputer_LongName,
  Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_PrintsTheNewAppKeyMarkedUnconfirmedWhenTheRotateOutcomeIsUnknown_Run,
  Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_RefusesToRotateTheTerminalTokenOfAnotherComputer_Second,
  Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_RefusesToShowAQRCodeForTheTerminalTokenOfAnotherComputer_Second,
  Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_RemovingTheTerminalTokenClearsItFromConfigJson_Config,
  Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_RotatePepperGivesTheTerminalTokenANewKeyUnderTheSameName_After,
  Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_RotatePepperGivesTheTerminalTokenANewKeyUnderTheSameName_Backups,
  Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_RotatePepperGivesTheTerminalTokenANewKeyUnderTheSameName_Before,
  Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_RotatingTheTerminalTokenSavesItsNewKeyWithoutAQRCode_After,
  Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_RotatingTheTerminalTokenSavesItsNewKeyWithoutAQRCode_Before,
  Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_ShowsTheNewAppKeyWhenTheRotateWasSavedButItsAnswerWasLost_Before,
  Tests_Cli_Commands_DatabaseTerminal_WorkerFolderHints_AddsWorkerToTheHintsAboutAnotherComputerSTerminalToken_Second,
  Tests_Cli_Commands_DatabaseTerminal_WorkerFolderHints_AddsWorkerToTheMissedQRCodeLineAfterRotatePepper_Output,
  Tests_Cli_Commands_DatabaseTerminal_WorkerFolderHints_AddsWorkerWhenAnAppRotateIsUnconfirmed_Run,
  Tests_Cli_Commands_DatabaseTerminal_WorkerFolderHints_AddsWorkerWhenATerminalRotateIsUnconfirmed_Run,
  Tests_Cli_Commands_DatabaseTerminal_WorkerFolderHints_AddsWorkerWhenThisComputerSTokenHasNoQRCode_Run,
} from '../../../types/tests/cli/commands/database-terminal.test.d.ts';

// The terminal token is named after the computer, so every run sees the same host name.
vi.mock('node:os', async (importOriginal) => {
  const original: Tests_Cli_Commands_DatabaseTerminal_NodeOs_Original = await importOriginal();

  return {
    ...original,
    hostname: vi.fn(() => 'Build Box'),
  };
});

/**
 * Tests - CLI - Commands - Database Terminal - Content Name.
 *
 * Runs enable, the token commands, and the terminal's link and tracker edits against an
 * in-memory Cloudflare account, with the CLI's v2 calls answered by the deployed fake Worker.
 *
 * @since UNRELEASED
 */
const contentName: Tests_Cli_Commands_DatabaseTerminal_ContentName = 'test-worker-db';

const authName: Tests_Cli_Commands_DatabaseTerminal_AuthName = 'test-worker-auth';

let commandsModule: Tests_Cli_Commands_DatabaseTerminal_CommandsModule = undefined;
let originalXdgConfigHome: Tests_Cli_Commands_DatabaseTerminal_OriginalXdgConfigHome = undefined;
let configHome: Tests_Cli_Commands_DatabaseTerminal_ConfigHome = '';
let tempDir: Tests_Cli_Commands_DatabaseTerminal_TempDir = '';
let configPath: Tests_Cli_Commands_DatabaseTerminal_ConfigPath = '';
let fake: Tests_Cli_Commands_DatabaseTerminal_Fake = undefined;
let readOutput: Tests_Cli_Commands_DatabaseTerminal_ReadOutput = () => '';
let stdinTty: Tests_Cli_Commands_DatabaseTerminal_StdinTty = undefined;
let stdoutTty: Tests_Cli_Commands_DatabaseTerminal_StdoutTty = undefined;

/**
 * Tests - CLI - Commands - Database Terminal - Add Second Computer.
 *
 * Gives a second computer, with its own config.json and the same host name, a terminal
 * access token, the way its first link or tracker change would.
 *
 * @returns {Tests_Cli_Commands_DatabaseTerminal_AddSecondComputer_Returns}
 *
 * @since UNRELEASED
 */
async function addSecondComputer(): Tests_Cli_Commands_DatabaseTerminal_AddSecondComputer_Returns {
  const secondDir: Tests_Cli_Commands_DatabaseTerminal_AddSecondComputer_SecondDir = join(tempDir, 'second');
  const secondConfigPath: Tests_Cli_Commands_DatabaseTerminal_AddSecondComputer_SecondConfigPath = join(secondDir, 'config.json');
  const config: Tests_Cli_Commands_DatabaseTerminal_AddSecondComputer_Config = JSON.parse(readFileSync(configPath, 'utf-8'));

  Reflect.deleteProperty(config, 'cli_access');

  mkdirSync(secondDir);

  writeJson(secondConfigPath, config);

  return getModule().issueCliToken(secondConfigPath, true);
}

/**
 * Tests - CLI - Commands - Database Terminal - Base Config.
 *
 * A Config-mode config with two links, a tracker with a secret, and no app access users.
 *
 * @returns {Tests_Cli_Commands_DatabaseTerminal_BaseConfig_Returns}
 *
 * @since UNRELEASED
 */
function baseConfig(): Tests_Cli_Commands_DatabaseTerminal_BaseConfig_Returns {
  return {
    links: {
      root_page: false,
      fallback_url: 'https://example.com/',
      items: [
        {
          shortcode: '/blog/latest',
          http_response: 302,
          redirect_url: 'https://example.com/blog',
        },
        {
          shortcode: '/docs',
          http_response: 301,
          redirect_url: 'https://example.com/docs',
        },
      ],
    },
    trackers: [{
      type: 'plain-text',
      name: 'Audit log',
      url: 'https://hooks.example.com/bsl',
      token: 'tracker-secret',
    }],
    notifiers: [],
    settings: {
      worker_name: 'test-worker',
      base_domain: 'go.example.com',
      show_response_output: false,
    },
  };
}

/**
 * Tests - CLI - Commands - Database Terminal - Change Before Write.
 *
 * Runs a statement on the content database just before the next PATCH or DELETE reaches
 * the Worker, the way another device saving first would. It runs only once.
 *
 * @param {Tests_Cli_Commands_DatabaseTerminal_ChangeBeforeWrite_Sql} sql - Sql.
 *
 * @returns {Tests_Cli_Commands_DatabaseTerminal_ChangeBeforeWrite_Returns}
 *
 * @since UNRELEASED
 */
function changeBeforeWrite(sql: Tests_Cli_Commands_DatabaseTerminal_ChangeBeforeWrite_Sql): Tests_Cli_Commands_DatabaseTerminal_ChangeBeforeWrite_Returns {
  const original: Tests_Cli_Commands_DatabaseTerminal_ChangeBeforeWrite_Original = vi.mocked(WorkerApiClient['send']).getMockImplementation();
  let changed: Tests_Cli_Commands_DatabaseTerminal_ChangeBeforeWrite_Changed = false;

  if (original === undefined) {
    throw new Error('The Worker API is not routed to the fake.');
  }

  vi.mocked(WorkerApiClient['send']).mockImplementation(async (baseDomain, token, request) => {
    const isWrite: Tests_Cli_Commands_DatabaseTerminal_ChangeBeforeWrite_IsWrite = request['method'] === 'PATCH' || request['method'] === 'DELETE';

    if (changed === false && isWrite === true) {
      changed = true;

      query(contentName, sql);
    }

    return original(baseDomain, token, request);
  });

  return;
}

/**
 * Tests - CLI - Commands - Database Terminal - Get Fake.
 *
 * Returns the fake Cloudflare account set up for the current test.
 *
 * @returns {Tests_Cli_Commands_DatabaseTerminal_GetFake_Returns}
 *
 * @since UNRELEASED
 */
function getFake(): Tests_Cli_Commands_DatabaseTerminal_GetFake_Returns {
  if (fake === undefined) {
    throw new Error('The fake Cloudflare account is not set up.');
  }

  return fake;
}

/**
 * Tests - CLI - Commands - Database Terminal - Get Module.
 *
 * Returns the commands imported after XDG_CONFIG_HOME was redirected.
 *
 * @returns {Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns}
 *
 * @since UNRELEASED
 */
function getModule(): Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns {
  if (commandsModule === undefined) {
    throw new Error('The commands are not loaded.');
  }

  return commandsModule;
}

/**
 * Tests - CLI - Commands - Database Terminal - Query.
 *
 * Reads rows straight from a fake database.
 *
 * @param {Tests_Cli_Commands_DatabaseTerminal_Query_Name} name - Name.
 * @param {Tests_Cli_Commands_DatabaseTerminal_Query_Sql}  sql  - Sql.
 *
 * @returns {Tests_Cli_Commands_DatabaseTerminal_Query_Returns}
 *
 * @since UNRELEASED
 */
function query(name: Tests_Cli_Commands_DatabaseTerminal_Query_Name, sql: Tests_Cli_Commands_DatabaseTerminal_Query_Sql): Tests_Cli_Commands_DatabaseTerminal_Query_Returns {
  const database: Tests_Cli_Commands_DatabaseTerminal_Query_Database = getFake().findByName(name);

  if (database === undefined) {
    throw new Error(`${name} does not exist.`);
  }

  return database['sqlite'].prepare(sql).all();
}

/**
 * Tests - CLI - Commands - Database Terminal - Read CLI Access.
 *
 * Reads the terminal's access token from config.json as written on disk.
 *
 * @returns {Tests_Cli_Commands_DatabaseTerminal_ReadCliAccess_Returns}
 *
 * @since UNRELEASED
 */
function readCliAccess(): Tests_Cli_Commands_DatabaseTerminal_ReadCliAccess_Returns {
  return JSON.parse(readFileSync(configPath, 'utf-8'))['cli_access'];
}

/**
 * Tests - CLI - Commands - Database Terminal - Read Printed Names.
 *
 * Collects every name that got an Add Worker link, which is what a QR code holds.
 *
 * @returns {Tests_Cli_Commands_DatabaseTerminal_ReadPrintedNames_Returns}
 *
 * @since UNRELEASED
 */
function readPrintedNames(): Tests_Cli_Commands_DatabaseTerminal_ReadPrintedNames_Returns {
  const names: Tests_Cli_Commands_DatabaseTerminal_ReadPrintedNames_Names = [];

  for (const line of readOutput().split('\n')) {
    if (line.startsWith('bsl://add-worker?') === true) {
      names.push(new URL(line)['searchParams'].get('username') ?? '');
    }
  }

  return names;
}

/**
 * Tests - CLI - Commands - Database Terminal - Refuse Call.
 *
 * Makes the Worker answer one request of the command, counted from 0, with 401, as if the
 * terminal's token stopped working right then. Every other request goes through.
 *
 * @param {Tests_Cli_Commands_DatabaseTerminal_RefuseCall_Index} index - Index.
 *
 * @returns {Tests_Cli_Commands_DatabaseTerminal_RefuseCall_Returns}
 *
 * @since UNRELEASED
 */
function refuseCall(index: Tests_Cli_Commands_DatabaseTerminal_RefuseCall_Index): Tests_Cli_Commands_DatabaseTerminal_RefuseCall_Returns {
  const original: Tests_Cli_Commands_DatabaseTerminal_RefuseCall_Original = vi.mocked(WorkerApiClient['send']).getMockImplementation();
  let calls: Tests_Cli_Commands_DatabaseTerminal_RefuseCall_Calls = 0;

  if (original === undefined) {
    throw new Error('The Worker API is not routed to the fake.');
  }

  vi.mocked(WorkerApiClient['send']).mockImplementation(async (baseDomain, token, request) => {
    calls += 1;

    if (calls - 1 === index) {
      return {
        status: 401,
        etag: undefined,
        body: { error: 'unauthorized' },
        blocked: false,
      };
    }

    return original(baseDomain, token, request);
  });

  return;
}

/**
 * Tests - CLI - Commands - Database Terminal - Run Enable.
 *
 * Writes the base config and turns Database mode on with "laptop" as the Admin token.
 *
 * @returns {Tests_Cli_Commands_DatabaseTerminal_RunEnable_Returns}
 *
 * @since UNRELEASED
 */
async function runEnable(): Tests_Cli_Commands_DatabaseTerminal_RunEnable_Returns {
  writeJson(configPath, baseConfig());

  prompts.inject([
    true,
    'laptop',
  ]);

  await getModule().enableDatabase(configPath);

  return;
}

/**
 * Tests - CLI - Commands - Database Terminal - Sign In.
 *
 * Asks the deployed fake Worker for the session of a name and access key.
 *
 * @param {Tests_Cli_Commands_DatabaseTerminal_SignIn_Name} name - Name.
 * @param {Tests_Cli_Commands_DatabaseTerminal_SignIn_Key}  key  - Key.
 *
 * @returns {Tests_Cli_Commands_DatabaseTerminal_SignIn_Returns}
 *
 * @since UNRELEASED
 */
async function signIn(name: Tests_Cli_Commands_DatabaseTerminal_SignIn_Name, key: Tests_Cli_Commands_DatabaseTerminal_SignIn_Key): Tests_Cli_Commands_DatabaseTerminal_SignIn_Returns {
  const response: Tests_Cli_Commands_DatabaseTerminal_SignIn_Response = await getFake().request('/__bsl/v2/session', {
    headers: { Authorization: `Basic ${btoa(`${name}:${key}`)}` },
  });

  return {
    status: response['status'],
    body: await response.json(),
  };
}

beforeAll(async () => {
  originalXdgConfigHome = process.env['XDG_CONFIG_HOME'];
  configHome = mkdtempSync(join(tmpdir(), 'bsl-terminal-xdg-'));

  Reflect.set(process.env, 'XDG_CONFIG_HOME', configHome);

  commandsModule = {
    ...await import('../../../cli/commands/content-commands.js'),
    ...await import('../../../cli/commands/database.js'),
    ...await import('../../../cli/commands/database-access.js'),
    ...await import('../../../cli/commands/database-cli-access.js'),
    ...await import('../../../cli/commands/database-content.js'),
    ...await import('../../../cli/commands/database-pepper.js'),
  };

  return;
});

afterAll(() => {
  if (originalXdgConfigHome === undefined) {
    Reflect.deleteProperty(process.env, 'XDG_CONFIG_HOME');
  } else {
    Reflect.set(process.env, 'XDG_CONFIG_HOME', originalXdgConfigHome);
  }

  rmSync(configHome, {
    recursive: true,
    force: true,
  });

  return;
});

beforeEach(() => {
  tempDir = mkdtempSync(join(tmpdir(), 'bsl-terminal-'));
  configPath = join(tempDir, 'config.json');
  stdinTty = process['stdin']['isTTY'];
  stdoutTty = process['stdout']['isTTY'];

  rmSync(join(Bootstrap.getConfigDir(APP_NAME), '.env'), { force: true });

  Reflect.set(process.env, 'CLOUDFLARE_API_TOKEN', 'test-token');

  Reflect.deleteProperty(process.env, 'BSL_TOKEN_PEPPER');

  Reflect.set(process['stdin'], 'isTTY', true);
  Reflect.set(process['stdout'], 'isTTY', true);

  fake = createCloudflareFake();
  readOutput = silenceOutput();

  process.exitCode = undefined;

  getModule().startWorkerCommand();

  return;
});

afterEach(() => {
  resetTrackedWorkerEnv();

  Reflect.set(prompts, '_injected', undefined);

  vi.restoreAllMocks();

  vi.mocked(hostname).mockReset();

  vi.unstubAllGlobals();

  Reflect.set(process['stdin'], 'isTTY', stdinTty);
  Reflect.set(process['stdout'], 'isTTY', stdoutTty);

  Reflect.deleteProperty(process.env, 'CLOUDFLARE_API_TOKEN');
  Reflect.deleteProperty(process.env, 'BSL_TOKEN_PEPPER');

  rmSync(tempDir, {
    recursive: true,
    force: true,
  });

  process.exitCode = undefined;

  return;
});

describe('terminal access token', () => {
  it('names the terminal token after the computer', () => {
    const longName: Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_NamesTheTerminalTokenAfterTheComputer_LongName = 'a'.repeat(70);

    expect(getModule().pickCliTokenName([])).toBe('build-box');

    expect(getModule().pickCliTokenName([], 'Build Box')).toBe('build-box');

    expect(getModule().pickCliTokenName(['build-box'], 'Build Box')).toBe('build-box-2');

    expect(getModule().pickCliTokenName([
      'build-box',
      'build-box-2',
    ], 'Build Box')).toBe('build-box-3');

    expect(getModule().pickCliTokenName([], '!!!')).toBe('admin');

    expect(getModule().pickCliTokenName(['admin'], '!!!')).toBe('admin-2');

    expect(getModule().pickCliTokenName([], longName)).toBe('a'.repeat(64));

    expect(getModule().pickCliTokenName(['a'.repeat(64)], longName)).toBe(`${'a'.repeat(62)}-2`);

    return;
  });

  it('drops one local network suffix from the computer name', () => {
    const macName: Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_DropsOneLocalNetworkSuffixFromTheComputerName_MacName = 'Jackys-MacBook-Pro.local';

    expect(getModule().pickCliTokenName([], macName)).toBe('jackys-macbook-pro');

    expect(getModule().pickCliTokenName([], 'desk.lan')).toBe('desk');

    expect(getModule().pickCliTokenName([], 'desk.home')).toBe('desk');

    expect(getModule().pickCliTokenName([], 'desk.localdomain')).toBe('desk');

    expect(getModule().pickCliTokenName([], 'Desk.LocalDomain')).toBe('desk');

    expect(getModule().pickCliTokenName([], 'DESK.LOCAL')).toBe('desk');

    expect(getModule().pickCliTokenName([], 'desk.home.lan')).toBe('desk.home');

    expect(getModule().pickCliTokenName([], 'desk.example.com')).toBe('desk.example.com');

    expect(getModule().pickCliTokenName([], 'desk.locals')).toBe('desk.locals');

    expect(getModule().pickCliTokenName([], '.local')).toBe('local');

    expect(getModule().pickCliTokenName([], '.LAN')).toBe('lan');

    expect(getModule().pickCliTokenName(['desk'], 'desk.local')).toBe('desk-2');

    return;
  });

  it('asks for the Admin token name with no suggested name', () => {
    const question: Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_AsksForTheAdminTokenNameWithNoSuggestedName_Question = getModule().buildAdminNameQuestion(['phone']);
    const validate: Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_AsksForTheAdminTokenNameWithNoSuggestedName_Validate = question['validate'];

    expect(question['message']).toBe('Name for the new Admin token:');

    expect('initial' in question).toBe(false);

    expect(validate('')).toBe('Username must be 1-64 lowercase letters, digits, periods, underscores, or hyphens.');

    expect(validate(' Phone ')).toBe('Access token "phone" already exists.');

    expect(validate('laptop')).toBe(true);

    return;
  });

  it('enable creates the terminal token and never prints its QR code', async () => {
    await runEnable();

    const cliAccess: Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_EnableCreatesTheTerminalTokenAndNeverPrintsItsQRCode_CliAccess = readCliAccess();
    const output: Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_EnableCreatesTheTerminalTokenAndNeverPrintsItsQRCode_Output = readOutput();

    expect(cliAccess['name']).toBe('build-box');

    expect(cliAccess['key']).toMatch(randomAccessKeyPattern);

    expect(await signIn(cliAccess['name'], cliAccess['key'])).toMatchObject({
      status: 200,
      body: { role: 'admin' },
    });

    expect(query(authName, 'SELECT name, role FROM tokens WHERE revoked_at IS NULL ORDER BY name')).toEqual([
      {
        name: 'build-box',
        role: 'admin',
      },
      {
        name: 'laptop',
        role: 'admin',
      },
    ]);

    expect(readPrintedNames()).toEqual(['laptop']);

    expect(output).toContain('This computer uses the access token build-box to change links and trackers.');

    expect(output).not.toContain(cliAccess['key']);

    expect(output).not.toContain('ACTION NEEDED');

    expect(Object.keys(getFake()['worker']['bundledConfig'] ?? {}).sort()).toEqual([
      'notifiers',
      'settings',
    ]);

    return;
  });

  it('rotate-pepper gives the terminal token a new key under the same name', async () => {
    await runEnable();

    const before: Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_RotatePepperGivesTheTerminalTokenANewKeyUnderTheSameName_Before = readCliAccess();

    prompts.inject([
      true,
      'desk',
    ]);

    await getModule().rotateDatabasePepper(configPath);

    const after: Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_RotatePepperGivesTheTerminalTokenANewKeyUnderTheSameName_After = readCliAccess();
    const backups: Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_RotatePepperGivesTheTerminalTokenANewKeyUnderTheSameName_Backups = readdirSync(tempDir).filter((file) => file.startsWith('config.backup-') === true);

    expect(after['name']).toBe('build-box');

    expect(after['key']).not.toBe(before['key']);

    expect(await signIn(after['name'], after['key'])).toMatchObject({
      status: 200,
      body: { role: 'admin' },
    });

    expect(await signIn(before['name'], before['key'])).toMatchObject({ status: 401 });

    expect(query(authName, 'SELECT name, role FROM tokens ORDER BY name')).toEqual([
      {
        name: 'build-box',
        role: 'admin',
      },
      {
        name: 'desk',
        role: 'admin',
      },
    ]);

    // The backup taken before the change still holds the old key.
    expect(backups.some((file) => readFileSync(join(tempDir, file), 'utf-8').includes(before['key']) === true)).toBe(true);

    expect(readPrintedNames()).toEqual([
      'laptop',
      'desk',
    ]);

    return;
  });

  it('refuses to show a QR code for the terminal token of another computer', async () => {
    await runEnable();

    const second: Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_RefusesToShowAQRCodeForTheTerminalTokenOfAnotherComputer_Second = await addSecondComputer();

    prompts.inject([true]);

    await expect(getModule().showDatabaseTokenQr(configPath, second['name'])).rejects.toThrow(`${second['name']} is a terminal access token for another computer, so it has no QR code.`);

    expect(await signIn(second['name'], second['key'])).toMatchObject({ status: 200 });

    return;
  });

  it('refuses to rotate the terminal token of another computer', async () => {
    await runEnable();

    const second: Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_RefusesToRotateTheTerminalTokenOfAnotherComputer_Second = await addSecondComputer();

    await expect(getModule().rotateDatabaseToken(configPath, second['name'])).rejects.toThrow(`${second['name']} is a terminal access token for another computer. Run "npx branded-short-links access rotate ${second['name']}" on that computer.`);

    expect(await signIn(second['name'], second['key'])).toMatchObject({ status: 200 });

    // A terminal token issued on its own keeps the last 4 characters of its key too.
    expect(query(authName, `SELECT key_hint FROM tokens WHERE name = '${second['name']}' AND revoked_at IS NULL`)).toEqual([{ key_hint: second['key'].slice(-4) }]);

    return;
  });

  it('disable leaves the terminal tokens of every computer out of config.json', async () => {
    await runEnable();

    const second: Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_DisableLeavesTheTerminalTokensOfEveryComputerOutOfConfigJson_Second = await addSecondComputer();
    const outputBefore: Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_DisableLeavesTheTerminalTokensOfEveryComputerOutOfConfigJson_OutputBefore = readOutput()['length'];

    prompts.inject([true]);

    await getModule().disableDatabase(configPath);

    const config: Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_DisableLeavesTheTerminalTokensOfEveryComputerOutOfConfigJson_Config = JSON.parse(readFileSync(configPath, 'utf-8'));

    expect((config['app_access'] ?? { users: [] })['users'].map((user) => user['username'])).toEqual(['laptop']);

    expect(readOutput().slice(outputBefore)).not.toContain(second['name']);

    return;
  });

  it('disable leaves the terminal token out of config.json', async () => {
    await runEnable();

    prompts.inject([true]);

    await getModule().disableDatabase(configPath);

    const config: Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_DisableLeavesTheTerminalTokenOutOfConfigJson_Config = JSON.parse(readFileSync(configPath, 'utf-8'));

    expect(config['cli_access']).toBeUndefined();

    expect((config['app_access'] ?? { users: [] })['users'].map((user) => user['username'])).toEqual(['laptop']);

    expect(readPrintedNames()).toEqual([
      'laptop',
      'laptop',
    ]);

    // The last QR block lists only the tokens devices use.
    expect(readOutput().slice(readOutput().lastIndexOf('ACTION NEEDED'))).not.toContain('build-box');

    return;
  });

  it('keeps the new terminal key when the rotate was saved but its answer was lost', async () => {
    await runEnable();

    const before: Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_KeepsTheNewTerminalKeyWhenTheRotateWasSavedButItsAnswerWasLost_Before = readCliAccess();

    getFake()['lostAnswers'].add('SET key_hash');

    await getModule().rotateDatabaseToken(configPath, 'build-box');

    const after: Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_KeepsTheNewTerminalKeyWhenTheRotateWasSavedButItsAnswerWasLost_After = readCliAccess();

    expect(after['key']).not.toBe(before['key']);

    expect(await signIn('build-box', after['key'])).toMatchObject({ status: 200 });

    expect(readOutput()).toContain('Access key for "build-box" rotated.');

    return;
  });

  it('keeps the new terminal key and says so when the rotate outcome is unknown', async () => {
    await runEnable();

    const before: Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_KeepsTheNewTerminalKeyAndSaysSoWhenTheRotateOutcomeIsUnknown_Before = readCliAccess();

    getFake()['lostAnswers'].add('SET key_hash');

    getFake()['failures'].set('SET operation_id = ?2', 'D1 is unavailable.');

    const run: Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_KeepsTheNewTerminalKeyAndSaysSoWhenTheRotateOutcomeIsUnknown_Run = getModule().rotateDatabaseToken(configPath, 'build-box');

    await expect(run).rejects.toThrow('Couldn\'t confirm that "build-box" got its new key. config.json keeps the new key, so run "npx branded-short-links access rotate build-box" again if this computer can\'t change links and trackers.');

    expect(readCliAccess()['key']).not.toBe(before['key']);

    return;
  });

  it('does not create the terminal token when its lost insert lands after the read-back', async () => {
    await runEnable();

    await getModule().removeDatabaseToken(configPath, 'build-box');

    // The insert gets no answer now and reaches D1 only after the read-back.
    getFake()['delayedWrites'].add('\'cli\', NULLIF(?6, \'\') WHERE');

    const run: Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_DoesNotCreateTheTerminalTokenWhenItsLostInsertLandsAfterTheReadBack_Run = getModule().issueCliToken(configPath, true);

    await expect(run).rejects.toThrow();

    expect(readCliAccess()).toBeUndefined();

    expect(query(authName, 'SELECT name FROM tokens WHERE revoked_at IS NULL AND kind = \'cli\'')).toEqual([]);

    expect(getFake()['pendingWrites']).toEqual([]);

    return;
  });

  it('keeps the old terminal key when the lost rotate lands after the read-back', async () => {
    await runEnable();

    const before: Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_KeepsTheOldTerminalKeyWhenTheLostRotateLandsAfterTheReadBack_Before = readCliAccess();

    getFake()['delayedWrites'].add('SET key_hash');

    await expect(getModule().rotateDatabaseToken(configPath, 'build-box')).rejects.toThrow();

    expect(readCliAccess()).toEqual(before);

    expect(await signIn('build-box', before['key'])).toMatchObject({ status: 200 });

    return;
  });

  it('keeps the old app key when the lost rotate lands after the read-back', async () => {
    await runEnable();

    const before: Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_KeepsTheOldAppKeyWhenTheLostRotateLandsAfterTheReadBack_Before = query(authName, 'SELECT key_hash FROM tokens WHERE name = \'laptop\' AND revoked_at IS NULL');

    getFake()['delayedWrites'].add('SET key_hash');

    await expect(getModule().rotateDatabaseToken(configPath, 'laptop')).rejects.toThrow();

    expect(query(authName, 'SELECT key_hash FROM tokens WHERE name = \'laptop\' AND revoked_at IS NULL')).toEqual(before);

    expect(readPrintedNames()).toEqual(['laptop']);

    return;
  });

  it('shows the new app key when the rotate was saved but its answer was lost', async () => {
    await runEnable();

    const before: Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_ShowsTheNewAppKeyWhenTheRotateWasSavedButItsAnswerWasLost_Before = query(authName, 'SELECT key_hash FROM tokens WHERE name = \'laptop\' AND revoked_at IS NULL');

    getFake()['lostAnswers'].add('SET key_hash');

    await getModule().rotateDatabaseToken(configPath, 'laptop');

    expect(query(authName, 'SELECT key_hash FROM tokens WHERE name = \'laptop\' AND revoked_at IS NULL')).not.toEqual(before);

    expect(readOutput()).toContain('Access key for "laptop" rotated.');

    expect(readPrintedNames()).toEqual([
      'laptop',
      'laptop',
    ]);

    return;
  });

  it('prints the new app key marked unconfirmed when the rotate outcome is unknown', async () => {
    await runEnable();

    getFake()['lostAnswers'].add('SET key_hash');

    getFake()['failures'].set('SET operation_id = ?2', 'D1 is unavailable.');

    const run: Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_PrintsTheNewAppKeyMarkedUnconfirmedWhenTheRotateOutcomeIsUnknown_Run = getModule().rotateDatabaseToken(configPath, 'laptop');

    await expect(run).rejects.toThrow('The key change for "laptop" is unconfirmed.');

    expect(readOutput()).toContain('Couldn\'t confirm that "laptop" got its new key. Scan this QR code on devices that can\'t sign in. If it doesn\'t work either, run "npx branded-short-links access rotate laptop" again.');

    expect(readPrintedNames()).toEqual([
      'laptop',
      'laptop',
    ]);

    return;
  });

  it('rotating the terminal token saves its new key without a QR code', async () => {
    await runEnable();

    const before: Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_RotatingTheTerminalTokenSavesItsNewKeyWithoutAQRCode_Before = readCliAccess();

    await getModule().rotateDatabaseToken(configPath, 'build-box');

    const after: Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_RotatingTheTerminalTokenSavesItsNewKeyWithoutAQRCode_After = readCliAccess();

    expect(after['name']).toBe('build-box');

    expect(after['key']).not.toBe(before['key']);

    expect(await signIn(after['name'], after['key'])).toMatchObject({ status: 200 });

    expect(query(authName, 'SELECT key_hint FROM tokens WHERE name = \'build-box\' AND revoked_at IS NULL')).toEqual([{ key_hint: after['key'].slice(-4) }]);

    expect(readPrintedNames()).toEqual(['laptop']);

    expect(readOutput().split('This computer uses the access token build-box to change links and trackers.')).toHaveLength(3);

    return;
  });

  it('keeps an older terminal token name with a network suffix on reissue and rotate', async () => {
    await runEnable();

    const config: Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_KeepsAnOlderTerminalTokenNameWithANetworkSuffixOnReissueAndRotate_Config = JSON.parse(readFileSync(configPath, 'utf-8'));

    vi.mocked(hostname).mockReturnValue('Old-Mac.local');

    Reflect.set(config, 'cli_access', {
      name: 'old-mac.local',
      key: `bsl_${'a'.repeat(43)}`,
    });

    writeJson(configPath, config);

    const reissued: Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_KeepsAnOlderTerminalTokenNameWithANetworkSuffixOnReissueAndRotate_Reissued = await getModule().issueCliToken(configPath, true);

    expect(reissued['name']).toBe('old-mac.local');

    expect(readCliAccess()['name']).toBe('old-mac.local');

    await getModule().rotateDatabaseToken(configPath, 'old-mac.local');

    const rotated: Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_KeepsAnOlderTerminalTokenNameWithANetworkSuffixOnReissueAndRotate_Rotated = readCliAccess();

    expect(rotated['name']).toBe('old-mac.local');

    expect(rotated['key']).not.toBe(reissued['key']);

    expect(await signIn(rotated['name'], rotated['key'])).toMatchObject({ status: 200 });

    expect(query(authName, 'SELECT name FROM tokens WHERE revoked_at IS NULL ORDER BY name')).toEqual([
      { name: 'build-box' },
      { name: 'laptop' },
      { name: 'old-mac.local' },
    ]);

    return;
  });

  it('removing the terminal token clears it from config.json', async () => {
    await runEnable();

    await getModule().removeDatabaseToken(configPath, 'build-box');

    const config: Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_RemovingTheTerminalTokenClearsItFromConfigJson_Config = JSON.parse(readFileSync(configPath, 'utf-8'));

    expect(config['cli_access']).toBeUndefined();

    expect(config['settings']['mode']).toBe('database');

    return;
  });

  return;
});

describe('links and trackers from the terminal', () => {
  it('lists, adds, edits and removes links through the Worker', async () => {
    await runEnable();

    const links: Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_ListsAddsEditsAndRemovesLinksThroughTheWorker_Links = await getModule().listDatabaseLinks(configPath);
    const docs: Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_ListsAddsEditsAndRemovesLinksThroughTheWorker_Docs = links.find((link) => link['shortcode'] === '/docs');

    expect(links.map((link) => link['shortcode'])).toEqual([
      '/blog/latest',
      '/docs',
    ]);

    await getModule().addDatabaseLink(configPath, {
      shortcode: '/new',
      http_response: 302,
      redirect_url: 'https://example.com/new',
    });

    const edited: Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_ListsAddsEditsAndRemovesLinksThroughTheWorker_Edited = await getModule().editDatabaseLink(configPath, docs!, { redirect_url: 'https://example.com/docs-v2' });
    const added: Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_ListsAddsEditsAndRemovesLinksThroughTheWorker_Added = (await getModule().listDatabaseLinks(configPath)).find((link) => link['shortcode'] === '/new');
    const removed: Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_ListsAddsEditsAndRemovesLinksThroughTheWorker_Removed = await getModule().removeDatabaseLink(configPath, added!);

    expect(edited).toBe(true);

    expect(removed).toBe(true);

    expect(query(contentName, 'SELECT shortcode, http_response, redirect_url FROM links ORDER BY shortcode')).toEqual([
      {
        shortcode: '/blog/latest',
        http_response: 302,
        redirect_url: 'https://example.com/blog',
      },
      {
        shortcode: '/docs',
        http_response: 301,
        redirect_url: 'https://example.com/docs-v2',
      },
    ]);

    expect(getFake()['apiCalls']).toEqual([
      'GET /links',
      'POST /links',
      `PATCH /links/${docs!['id']}`,
      'GET /links',
      `DELETE /links/${added!['id']}`,
    ]);

    return;
  });

  it('shows the current values and saves nothing when the link changed', async () => {
    await runEnable();

    const docs: Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_ShowsTheCurrentValuesAndSavesNothingWhenTheLinkChanged_Docs = (await getModule().listDatabaseLinks(configPath)).find((link) => link['shortcode'] === '/docs');

    // Another device saves first.
    query(contentName, 'UPDATE links SET redirect_url = \'https://example.com/other\', etag = \'changed-elsewhere\' WHERE shortcode = \'/docs\' RETURNING id');

    const saved: Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_ShowsTheCurrentValuesAndSavesNothingWhenTheLinkChanged_Saved = await getModule().editDatabaseLink(configPath, docs!, { redirect_url: 'https://example.com/mine' });

    expect(saved).toBe(false);

    expect(readOutput()).toContain('This link changed since you opened it. Review the latest version below, then save again.');

    expect(readOutput()).toContain('https://example.com/other');

    expect(query(contentName, 'SELECT redirect_url FROM links WHERE shortcode = \'/docs\'')).toEqual([{ redirect_url: 'https://example.com/other' }]);

    // One failed PATCH and one fresh read, never a second PATCH.
    expect(getFake()['apiCalls'].filter((call) => call.startsWith('PATCH') === true)).toHaveLength(1);

    return;
  });

  it('keeps tracker secrets that the edit leaves as they are', async () => {
    await runEnable();

    await getModule().addDatabaseTracker(configPath, {
      type: 'ga4',
      name: 'GA',
      measurement_id: 'G-ONE',
      api_secret: 'ga4-secret-value-wxyz',
    });

    const listed: Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_KeepsTrackerSecretsThatTheEditLeavesAsTheyAre_Listed = await getModule().listDatabaseTrackers(configPath);
    const tracker: Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_KeepsTrackerSecretsThatTheEditLeavesAsTheyAre_Tracker = listed.find((candidate) => candidate['name'] === 'GA');

    expect(JSON.stringify(listed)).not.toContain('ga4-secret-value-wxyz');

    expect(JSON.stringify(listed)).not.toContain('tracker-secret');

    expect(getModule().isKeptValue(String(Reflect.get(tracker!, 'api_secret')))).toBe(true);

    const edited: Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_KeepsTrackerSecretsThatTheEditLeavesAsTheyAre_Edited = await getModule().editDatabaseTracker(configPath, tracker!, {
      measurement_id: 'G-TWO',
      api_secret: String(Reflect.get(tracker!, 'api_secret')),
    });

    expect(edited).toBe(true);

    expect(query(contentName, 'SELECT config FROM trackers WHERE name = \'GA\'')).toEqual([{
      config: JSON.stringify({
        measurement_id: 'G-TWO',
        api_secret: 'ga4-secret-value-wxyz',
      }),
    }]);

    return;
  });

  it('explains paused writes with the app wording', async () => {
    await runEnable();

    query(contentName, 'INSERT INTO meta (key, value) VALUES (\'content_writes_paused\', \'restore\') RETURNING key');

    const run: Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_ExplainsPausedWritesWithTheAppWording_Run = getModule().addDatabaseLink(configPath, {
      shortcode: '/new',
      http_response: 302,
      redirect_url: 'https://example.com/new',
    });

    await expect(run).rejects.toThrow('This Worker is being restored. Try again in a minute.');

    query(contentName, 'UPDATE meta SET value = \'disable\' WHERE key = \'content_writes_paused\' RETURNING key');

    await expect(getModule().runLinksRemove(configPath, '/docs')).rejects.toThrow('This Worker is switching to Config mode, so changes can\'t be saved.');

    expect(query(contentName, 'SELECT shortcode FROM links ORDER BY shortcode')).toHaveLength(2);

    return;
  });

  it('names the Worker errors in plain words', () => {
    const messages: Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_NamesTheWorkerErrorsInPlainWords_Messages = [
      getModule().describeWorkerError(409, { error: 'locked' }),
      getModule().describeWorkerError(409, { error: 'config_mode' }),
      getModule().describeWorkerError(403, { error: 'forbidden_role' }),
      getModule().describeWorkerError(503, { error: 'schema_outdated' }),
      getModule().describeWorkerError(500, { error: 'internal_error' }),
    ];

    expect(messages).toEqual([
      'This Worker is being changed from the terminal. Try again in a minute.',
      'The deployed Worker still uses Config mode. Run "npx branded-short-links deploy" to publish Database mode.',
      'Your access token can view this Worker but not change it.',
      'This Worker\'s database needs an update. Run "npx branded-short-links deploy".',
      'The Worker answered 500. Try again in a minute.',
    ]);

    expect(getModule().describeWorkerError(503, {
      error: 'daily_limit',
      resets_at: '2026-12-08T00:00:00.000Z',
    })).toContain('Cloudflare\'s daily database limit was reached. Try again after ');

    expect(getModule().describeWorkerError(503, {
      error: 'daily_limit',
      resets_at: '2026-12-08T00:00:00.000Z',
    })).toContain(', or upgrade your Cloudflare plan.');

    expect(getModule().describeWorkerError(503, {
      error: 'daily_limit',
    })).toContain('Cloudflare\'s daily database limit was reached. Try again after ');

    expect(getModule().describeWorkerError(503, {
      error: 'daily_limit',
    })).toContain(', or upgrade your Cloudflare plan.');

    return;
  });

  it('adds the worker flag to Worker error hints', () => {
    const workerConfigPath: Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_AddsTheWorkerFlagToWorkerErrorHints_WorkerConfigPath = join(configHome, 'branded-short-links', 'client-a', 'config.json');

    expect(getModule().describeWorkerError(409, { error: 'config_mode' }, workerConfigPath)).toBe('The deployed Worker still uses Config mode. Run "npx branded-short-links deploy --worker client-a" to publish Database mode.');

    expect(getModule().describeWorkerError(503, { error: 'schema_outdated' }, workerConfigPath)).toBe('This Worker\'s database needs an update. Run "npx branded-short-links deploy --worker client-a".');

    return;
  });

  it('removes a link and a tracker by name', async () => {
    await runEnable();

    await getModule().runLinksRemove(configPath, '/docs');

    await getModule().runTrackersRemove(configPath, 'Audit log');

    const run: Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_RemovesALinkAndATrackerByName_Run = getModule().runLinksRemove(configPath, '/docs');

    await expect(run).rejects.toThrow('Link with shortcode "/docs" not found.');

    await expect(getModule().runTrackersRemove(configPath, 'Audit log')).rejects.toThrow('Tracker with name "Audit log" not found.');

    expect(query(contentName, 'SELECT shortcode FROM links')).toEqual([{ shortcode: '/blog/latest' }]);

    expect(query(contentName, 'SELECT name FROM trackers')).toEqual([]);

    return;
  });

  it('runs bsl links remove and bsl trackers remove through the Worker in Database mode', () => {
    writeJson(configPath, {
      notifiers: [],
      settings: {
        worker_name: 'test-worker',
        base_domain: 'go.example.com',
        show_response_output: false,
        mode: 'database',
      },
    });

    const results: Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_RunsBslLinksRemoveAndBslTrackersRemoveThroughTheWorkerInDatabaseMode_Results = [
      [
        'links',
        'remove',
        '/docs',
      ],
      [
        'trackers',
        'remove',
        'Audit log',
      ],
    ].map((args) => spawnSync(process.execPath, [
      '--import',
      import.meta.resolve('tsx'),
      resolve('src/cli/index.ts'),
      ...args,
    ], {
      cwd: tempDir,
      encoding: 'utf-8',
      env: {
        ...process.env,
        NO_COLOR: '1',
        FORCE_COLOR: '0',
        XDG_CONFIG_HOME: join(tempDir, '.xdg-config'),
      },
    }));

    // Run without a terminal and with no stored token, each stops before any request.
    for (const result of results) {
      expect(result['status']).toBe(1);

      expect(`${result['stdout']}${result['stderr']}`).toContain('This computer has no access token for changing links and trackers. Run the same command in a terminal to create a new one.');
    }

    return;
  });

  it('says when Cloudflare security rules block a request before the Worker', async () => {
    const securityPage: Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_SaysWhenCloudflareSecurityRulesBlockARequestBeforeTheWorker_SecurityPage = {
      status: 403,
      etag: undefined,
      body: undefined,
      blocked: true,
    };

    await runEnable();

    vi.mocked(WorkerApiClient['send']).mockResolvedValue(securityPage);

    await expect(getModule().listDatabaseLinks(configPath)).rejects.toThrow('Cloudflare\'s security rules blocked this request before it reached the Worker. If you use a WAF or allow-list rule, allow every path that starts with /__bsl/.');

    return;
  });

  it('keeps the Worker message for a 403 from the Worker', async () => {
    const roleRefused: Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_KeepsTheWorkerMessageForA403FromTheWorker_RoleRefused = {
      status: 403,
      etag: undefined,
      body: { error: 'forbidden_role' },
      blocked: false,
    };

    await runEnable();

    vi.mocked(WorkerApiClient['send']).mockResolvedValue(roleRefused);

    await expect(getModule().listDatabaseLinks(configPath)).rejects.toThrow('Your access token can view this Worker but not change it.');

    vi.mocked(WorkerApiClient['send']).mockResolvedValue({
      status: 403,
      etag: undefined,
      body: undefined,
      blocked: false,
    });

    await expect(getModule().listDatabaseLinks(configPath)).rejects.toThrow('The Worker answered 403. Try again in a minute.');

    return;
  });

  it('asks for a new token only once in one command', async () => {
    await runEnable();

    await getModule().removeDatabaseToken(configPath, 'build-box');

    vi.mocked(WorkerApiClient['send']).mockResolvedValue({
      status: 401,
      etag: undefined,
      body: { error: 'unauthorized' },
      blocked: false,
    });

    prompts.inject([
      true,
      true,
    ]);

    await expect(getModule().listDatabaseLinks(configPath)).rejects.toThrow('This computer\'s new access token "build-box" wasn\'t accepted. Try again in a minute.');

    const issued: Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_AsksForANewTokenOnlyOnceInOneCommand_Issued = query(authName, 'SELECT name FROM tokens WHERE revoked_at IS NULL AND name LIKE \'build-box%\'');

    expect(issued).toEqual([{ name: 'build-box' }]);

    return;
  });

  it('makes at most one new token across every request of a command', async () => {
    await runEnable();

    query(authName, 'UPDATE tokens SET revoked_at = \'2026-01-01T00:00:00.000Z\' WHERE name = \'build-box\' RETURNING id');

    // The list is refused for the revoked token, then retried; the removal is refused too.
    refuseCall(2);

    prompts.inject([
      true,
      true,
    ]);

    const run: Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_MakesAtMostOneNewTokenAcrossEveryRequestOfACommand_Run = getModule().runLinksRemove(configPath, '/docs');

    await expect(run).rejects.toThrow('This computer\'s new access token "build-box" wasn\'t accepted. Try again in a minute.');

    expect(query(authName, 'SELECT name FROM tokens WHERE revoked_at IS NULL AND kind = \'cli\'')).toEqual([{ name: 'build-box' }]);

    expect(query(contentName, 'SELECT shortcode FROM links WHERE shortcode = \'/docs\'')).toHaveLength(1);

    return;
  });

  it('counts the read after a conflict in the same one new token', async () => {
    await runEnable();

    query(authName, 'UPDATE tokens SET revoked_at = \'2026-01-01T00:00:00.000Z\' WHERE name = \'build-box\' RETURNING id');

    changeBeforeWrite('UPDATE links SET etag = \'changed-elsewhere\' WHERE shortcode = \'/docs\' RETURNING id');

    // List refused then retried, the edit gets 412, and the read of the latest version is refused.
    refuseCall(3);

    prompts.inject([
      true,
      true,
    ]);

    const run: Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_CountsTheReadAfterAConflictInTheSameOneNewToken_Run = getModule().runLinksEdit(configPath, '/docs', { redirectUrl: 'https://example.com/mine' });

    await expect(run).rejects.toThrow('This computer\'s new access token "build-box" wasn\'t accepted. Try again in a minute.');

    expect(query(authName, 'SELECT name FROM tokens WHERE revoked_at IS NULL AND kind = \'cli\'')).toEqual([{ name: 'build-box' }]);

    return;
  });

  it('asks for a new token when the stored one was removed', async () => {
    await runEnable();

    await getModule().removeDatabaseToken(configPath, 'build-box');

    prompts.inject([true]);

    const links: Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_AsksForANewTokenWhenTheStoredOneWasRemoved_Links = await getModule().listDatabaseLinks(configPath);

    expect(links).toHaveLength(2);

    expect(readCliAccess()['name']).toBe('build-box');

    expect(await signIn(readCliAccess()['name'], readCliAccess()['key'])).toMatchObject({
      status: 200,
      body: { role: 'admin' },
    });

    expect(readOutput()).toContain('This computer has no access token for changing links and trackers.');

    expect(readOutput().split('This computer uses the access token build-box to change links and trackers.')).toHaveLength(3);

    expect(readPrintedNames()).toEqual(['laptop']);

    return;
  });

  it('says so and stops without a terminal when the token no longer works', async () => {
    await runEnable();

    const stored: Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_SaysSoAndStopsWithoutATerminalWhenTheTokenNoLongerWorks_Stored = readCliAccess();

    // Revoked in the app.
    query(authName, 'UPDATE tokens SET revoked_at = \'2026-01-01T00:00:00.000Z\' WHERE name = \'build-box\' RETURNING id');

    Reflect.set(process['stdout'], 'isTTY', false);

    const run: Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_SaysSoAndStopsWithoutATerminalWhenTheTokenNoLongerWorks_Run = getModule().listDatabaseLinks(configPath);

    await expect(run).rejects.toThrow('This computer\'s access token "build-box" no longer works. Run the same command in a terminal to create a new one.');

    expect(readCliAccess()).toEqual(stored);

    // In a terminal, the same problem offers a new token, then carries on.
    Reflect.set(process['stdout'], 'isTTY', true);

    prompts.inject([true]);

    expect(await getModule().listDatabaseLinks(configPath)).toHaveLength(2);

    expect(readCliAccess()['name']).toBe('build-box');

    expect(readCliAccess()['key']).not.toBe(stored['key']);

    return;
  });

  return;
});

describe('link and tracker subcommands', () => {
  it('adds, edits and removes a link in config.json with a backup readable only by its owner', async () => {
    writeJson(configPath, baseConfig());

    await getModule().runLinksAdd(configPath, '/new', { redirectUrl: 'https://example.com/new' });

    await getModule().runLinksEdit(configPath, '/docs', {
      redirectUrl: 'https://example.com/docs-v2',
      httpResponse: '308',
    });

    await getModule().runLinksRemove(configPath, '/blog/latest');

    expect(JSON.parse(readFileSync(configPath, 'utf-8'))['links']['items']).toEqual([
      {
        shortcode: '/docs',
        http_response: 308,
        redirect_url: 'https://example.com/docs-v2',
      },
      {
        shortcode: '/new',
        http_response: 301,
        redirect_url: 'https://example.com/new',
      },
    ]);

    expect(readOutput()).toContain('Link "/new" added. Run "npx branded-short-links deploy" to apply.');

    expect(readOutput()).toContain('Link "/docs" updated. Run "npx branded-short-links deploy" to apply.');

    expect(readOutput()).toContain('Link "/blog/latest" removed. Run "npx branded-short-links deploy" to apply.');

    expect(statSync(configPath)['mode'] % parseInt('1000', 8)).toBe(parseInt('600', 8));

    const backups: Tests_Cli_Commands_DatabaseTerminal_LinkAndTrackerSubcommands_AddsEditsAndRemovesALinkInConfigJsonWithABackupReadableOnlyByItsOwner_Backups = readdirSync(tempDir).filter((name) => name.startsWith('config.backup-') === true);

    // One backup per change, each readable only by its owner.
    expect(backups).toHaveLength(3);

    expect(backups.every((name) => statSync(join(tempDir, name))['mode'] % parseInt('1000', 8) === parseInt('600', 8))).toBe(true);

    expect(process.exitCode).toBeUndefined();

    return;
  });

  it('changes only the tracker fields given and keeps the rest in config.json', async () => {
    writeJson(configPath, baseConfig());

    await getModule().runTrackersEdit(configPath, 'Audit log', { url: 'https://hooks.example.com/v2' });

    const edited: Tests_Cli_Commands_DatabaseTerminal_LinkAndTrackerSubcommands_ChangesOnlyTheTrackerFieldsGivenAndKeepsTheRestInConfigJson_Edited = JSON.parse(readFileSync(configPath, 'utf-8'))['trackers'];

    expect(edited).toEqual([{
      type: 'plain-text',
      name: 'Audit log',
      url: 'https://hooks.example.com/v2',
      token: 'tracker-secret',
    }]);

    await getModule().runTrackersAdd(configPath, 'Pager', {
      type: 'ntfy',
      server: 'https://ntfy.example.com',
      topic: 'links',
      token: 'tk_pager',
    });

    await getModule().runTrackersEdit(configPath, 'Audit log', {
      type: 'facebook',
      pixelId: '1234',
    });

    expect(JSON.parse(readFileSync(configPath, 'utf-8'))['trackers']).toEqual([
      {
        type: 'facebook',
        name: 'Audit log',
        pixel_id: '1234',
      },
      {
        type: 'ntfy',
        name: 'Pager',
        server: 'https://ntfy.example.com',
        topic: 'links',
        token: 'tk_pager',
      },
    ]);

    expect(readOutput()).toContain('Tracker "Pager" added. Run "npx branded-short-links deploy" to apply.');

    expect(readOutput()).toContain('Tracker "Audit log" updated. Run "npx branded-short-links deploy" to apply.');

    await getModule().runTrackersRemove(configPath, 'Pager');

    expect(JSON.parse(readFileSync(configPath, 'utf-8'))['trackers']).toHaveLength(1);

    return;
  });

  it('stops with the menu wording and the option to fix before anything is saved', async () => {
    writeJson(configPath, baseConfig());

    const before: Tests_Cli_Commands_DatabaseTerminal_LinkAndTrackerSubcommands_StopsWithTheMenuWordingAndTheOptionToFixBeforeAnythingIsSaved_Before = readFileSync(configPath, 'utf-8');

    await expect(getModule().runLinksAdd(configPath, '/new', {})).rejects.toThrow('Redirect URL is required (--redirect-url).');

    await expect(getModule().runLinksAdd(configPath, '/new', { redirectUrl: 'not a url' })).rejects.toThrow('Invalid URL (--redirect-url).');

    await expect(getModule().runLinksAdd(configPath, '/two words', { redirectUrl: 'https://example.com/' })).rejects.toThrow('Use a URL path with letters, numbers, hyphens, underscores, periods, tildes, and single slash separators');

    await expect(getModule().runLinksAdd(configPath, '/new', {
      redirectUrl: 'https://example.com/',
      httpResponse: '300',
    })).rejects.toThrow('HTTP response code must be 301, 302, 303, 307, or 308 (--http-response).');

    await expect(getModule().runLinksEdit(configPath, '/docs', {})).rejects.toThrow('Nothing to change. Add --redirect-url or --http-response.');

    await expect(getModule().runLinksEdit(configPath, '/missing', { httpResponse: '302' })).rejects.toThrow('Link with shortcode "/missing" not found.');

    await expect(getModule().runTrackersAdd(configPath, 'GA', {
      type: 'ga4',
      measurementId: 'G-ONE',
    })).rejects.toThrow('API Secret is required (--api-secret).');

    await expect(getModule().runTrackersAdd(configPath, 'GA', {
      type: 'ga4',
      measurementId: 'G-ONE',
      apiSecret: 'secret',
      pixelId: '1234',
    })).rejects.toThrow('--pixel-id doesn\'t apply to ga4 trackers.');

    await expect(getModule().runTrackersAdd(configPath, 'Pager', {
      type: 'ntfy',
      server: 'http://ntfy.example.com',
      topic: 'links',
      token: 'tk_pager',
    })).rejects.toThrow('URL must start with https:// (--server).');

    await expect(getModule().runTrackersAdd(configPath, 'Pager', {
      type: 'ntfy',
      server: 'https://ntfy.example.com',
      topic: 'links',
      token: 'pager',
    })).rejects.toThrow('Token must start with tk_ (--token).');

    await expect(getModule().runTrackersAdd(configPath, 'Other', { type: 'matomo' })).rejects.toThrow('Tracker type must be one of: ga4, facebook, ntfy, ntfy-reverse-proxy, plain-text, posthog (--type).');

    await expect(getModule().runTrackersEdit(configPath, 'Audit log', {
      type: 'ga4',
      measurementId: 'G-ONE',
    })).rejects.toThrow('API Secret is required (--api-secret).');

    await expect(getModule().runTrackersRemove(configPath, 'Missing')).rejects.toThrow('Tracker with name "Missing" not found.');

    expect(readFileSync(configPath, 'utf-8')).toBe(before);

    expect(readdirSync(tempDir).filter((name) => name.startsWith('config.backup-') === true)).toEqual([]);

    return;
  });

  it('adds, edits and removes links and trackers through the Worker and keeps tracker secrets', async () => {
    await runEnable();

    const before: Tests_Cli_Commands_DatabaseTerminal_LinkAndTrackerSubcommands_AddsEditsAndRemovesLinksAndTrackersThroughTheWorkerAndKeepsTrackerSecrets_Before = readFileSync(configPath, 'utf-8');

    await getModule().runLinksAdd(configPath, '/new', {
      redirectUrl: 'https://example.com/new',
      httpResponse: '302',
    });

    await getModule().runLinksEdit(configPath, '/docs', { redirectUrl: 'https://example.com/docs-v2' });

    await getModule().runLinksRemove(configPath, '/blog/latest');

    await getModule().runTrackersAdd(configPath, 'GA', {
      type: 'ga4',
      measurementId: 'G-ONE',
      apiSecret: 'ga4-secret-value-wxyz',
    });

    await getModule().runTrackersEdit(configPath, 'GA', { measurementId: 'G-TWO' });

    await getModule().runTrackersEdit(configPath, 'Audit log', { url: 'https://hooks.example.com/v2' });

    expect(query(contentName, 'SELECT shortcode, http_response, redirect_url FROM links ORDER BY shortcode')).toEqual([
      {
        shortcode: '/docs',
        http_response: 301,
        redirect_url: 'https://example.com/docs-v2',
      },
      {
        shortcode: '/new',
        http_response: 302,
        redirect_url: 'https://example.com/new',
      },
    ]);

    expect(query(contentName, 'SELECT name, config FROM trackers ORDER BY name')).toEqual([
      {
        name: 'Audit log',
        config: JSON.stringify({
          url: 'https://hooks.example.com/v2',
          token: 'tracker-secret',
        }),
      },
      {
        name: 'GA',
        config: JSON.stringify({
          measurement_id: 'G-TWO',
          api_secret: 'ga4-secret-value-wxyz',
        }),
      },
    ]);

    // Edits carry the ETag the item was read with.
    expect(getFake()['apiCalls'].filter((call) => call.startsWith('PATCH') === true || call.startsWith('DELETE') === true)).toHaveLength(4);

    expect(readOutput()).toContain('Link "/new" added.');

    expect(readOutput()).not.toContain('Run "npx branded-short-links deploy" to apply.');

    // Database mode changes the Worker, so config.json stays as it was.
    expect(readFileSync(configPath, 'utf-8')).toBe(before);

    expect(process.exitCode).toBeUndefined();

    return;
  });

  it('exits 1 and saves nothing when the link or tracker changed elsewhere', async () => {
    await runEnable();

    changeBeforeWrite('UPDATE links SET redirect_url = \'https://example.com/other\', etag = \'changed-elsewhere\' WHERE shortcode = \'/docs\' RETURNING id');

    await getModule().runLinksEdit(configPath, '/docs', { redirectUrl: 'https://example.com/mine' });

    expect(process.exitCode).toBe(1);

    expect(readOutput()).toContain('This link changed since you opened it.');

    expect(readOutput()).not.toContain('Link "/docs" updated.');

    process.exitCode = undefined;

    changeBeforeWrite('UPDATE links SET etag = \'changed-again\' WHERE shortcode = \'/docs\' RETURNING id');

    await getModule().runLinksRemove(configPath, '/docs');

    expect(process.exitCode).toBe(1);

    expect(readOutput()).not.toContain('Link "/docs" removed.');

    process.exitCode = undefined;

    changeBeforeWrite('UPDATE trackers SET etag = \'changed-elsewhere\' WHERE name = \'Audit log\' RETURNING id');

    await getModule().runTrackersEdit(configPath, 'Audit log', { url: 'https://hooks.example.com/mine' });

    expect(process.exitCode).toBe(1);

    const kept: Tests_Cli_Commands_DatabaseTerminal_LinkAndTrackerSubcommands_Exits1AndSavesNothingWhenTheLinkOrTrackerChangedElsewhere_Kept = query(contentName, 'SELECT redirect_url FROM links WHERE shortcode = \'/docs\'');

    expect(kept).toEqual([{ redirect_url: 'https://example.com/other' }]);

    expect(JSON.stringify(query(contentName, 'SELECT config FROM trackers'))).not.toContain('/mine');

    return;
  });

  it('runs bsl links add and bsl trackers edit from flags without a terminal', () => {
    writeJson(configPath, baseConfig());

    const results: Tests_Cli_Commands_DatabaseTerminal_LinkAndTrackerSubcommands_RunsBslLinksAddAndBslTrackersEditFromFlagsWithoutATerminal_Results = [
      [
        'links',
        'add',
        '/new',
        '--redirect-url',
        'https://example.com/new',
        '--http-response',
        '302',
      ],
      [
        'trackers',
        'edit',
        'Audit log',
        '--url',
        'https://hooks.example.com/v2',
      ],
      [
        'links',
        'edit',
        '/docs',
        '--http-response',
        '999',
      ],
    ].map((args) => spawnSync(process.execPath, [
      '--import',
      import.meta.resolve('tsx'),
      resolve('src/cli/index.ts'),
      ...args,
    ], {
      cwd: tempDir,
      encoding: 'utf-8',
      env: {
        ...process.env,
        NO_COLOR: '1',
        FORCE_COLOR: '0',
        XDG_CONFIG_HOME: join(tempDir, '.xdg-config'),
      },
    }));

    expect(results.map((result) => result['status'])).toEqual([
      0,
      0,
      1,
    ]);

    expect(`${results[2]!['stdout']}${results[2]!['stderr']}`).toContain('HTTP response code must be 301, 302, 303, 307, or 308 (--http-response).');

    expect(JSON.parse(readFileSync(configPath, 'utf-8'))['links']['items']).toContainEqual({
      shortcode: '/new',
      http_response: 302,
      redirect_url: 'https://example.com/new',
    });

    expect(JSON.parse(readFileSync(configPath, 'utf-8'))['trackers'][0]['token']).toBe('tracker-secret');

    return;
  });

  return;
});

describe('access list', () => {
  it('lists every active token with its role, owner and key ending, without the lock or the pepper', async () => {
    await runEnable();

    const second: Tests_Cli_Commands_DatabaseTerminal_AccessList_ListsEveryActiveTokenWithItsRoleOwnerAndKeyEndingWithoutTheLockOrThePepper_Second = await addSecondComputer();

    await getModule().addDatabaseToken(configPath, 'tablet', 'editor');

    await getModule().addDatabaseToken(configPath, 'gone', 'viewer');

    await getModule().removeDatabaseToken(configPath, 'gone');

    // A token from before key endings were saved, and one whose stored ending isn't one a key can have.
    query(authName, 'INSERT INTO tokens (id, name, role, key_hash, created_at) VALUES (\'old\', \'old-phone\', \'viewer\', \'old-hash\', 0)');

    query(authName, 'INSERT INTO tokens (id, name, role, key_hash, created_at, key_hint) VALUES (\'odd\', \'odd-hint\', \'viewer\', \'odd-hash\', 0, char(27) || \'[2J\')');

    // Listing reads only names, roles and endings, so it needs neither the pepper nor the lock.
    writeFileSync(join(tempDir, '.env'), '');

    Reflect.deleteProperty(process.env, 'BSL_TOKEN_PEPPER');

    vi.mocked(CloudflareClient['runD1Batch']).mockClear();

    const list: Tests_Cli_Commands_DatabaseTerminal_AccessList_ListsEveryActiveTokenWithItsRoleOwnerAndKeyEndingWithoutTheLockOrThePepper_List = await getModule().listDatabaseTokens(configPath);
    const statements: Tests_Cli_Commands_DatabaseTerminal_AccessList_ListsEveryActiveTokenWithItsRoleOwnerAndKeyEndingWithoutTheLockOrThePepper_Statements = vi.mocked(CloudflareClient['runD1Batch']).mock.calls.flatMap((call) => call[3].map((statement) => statement['sql']));

    expect(list).toEqual({
      mode: 'database',
      keyHintsSaved: true,
      rows: [
        {
          username: 'build-box',
          role: 'admin',
          owner: 'this-computer',
          keyHint: readCliAccess()['key'].slice(-4),
          shortKey: false,
        },
        {
          username: second['name'],
          role: 'admin',
          owner: 'another-computer',
          keyHint: second['key'].slice(-4),
          shortKey: false,
        },
        {
          username: 'laptop',
          role: 'admin',
          owner: undefined,
          keyHint: expect.any(String),
          shortKey: false,
        },
        {
          username: 'odd-hint',
          role: 'viewer',
          owner: undefined,
          keyHint: undefined,
          shortKey: false,
        },
        {
          username: 'old-phone',
          role: 'viewer',
          owner: undefined,
          keyHint: undefined,
          shortKey: false,
        },
        {
          username: 'tablet',
          role: 'editor',
          owner: undefined,
          keyHint: expect.any(String),
          shortKey: false,
        },
      ],
    });

    // Every ending shown is the one the auth database keeps, 4 characters long.
    expect(list['rows'].filter((row) => row['username'] !== 'odd-hint').map((row) => row['keyHint'])).toEqual(query(authName, 'SELECT key_hint FROM tokens WHERE revoked_at IS NULL AND name <> \'odd-hint\' ORDER BY name').map((row) => row['key_hint'] ?? undefined));

    expect(list['rows'].every((row) => row['keyHint'] === undefined || row['keyHint']['length'] === 4)).toBe(true);

    expect(statements.some((sql) => sql.includes('locks') === true || sql.includes('key_hash') === true)).toBe(false);

    expect(query(authName, 'SELECT name FROM locks')).toEqual([]);

    return;
  });

  it('shows only this computer\'s key ending while the database saves none yet', async () => {
    await runEnable();

    // A database that bsl deploy has not updated yet is still at auth version 2.
    query(authName, 'UPDATE meta SET value = \'2\' WHERE key = \'schema_version\'');

    const list: Tests_Cli_Commands_DatabaseTerminal_AccessList_ShowsOnlyThisComputerSKeyEndingWhileTheDatabaseSavesNoneYet_List = await getModule().listDatabaseTokens(configPath);

    expect(list).toEqual({
      mode: 'database',
      keyHintsSaved: false,
      rows: [
        {
          username: 'build-box',
          role: 'admin',
          owner: 'this-computer',
          keyHint: readCliAccess()['key'].slice(-4),
          shortKey: false,
        },
        {
          username: 'laptop',
          role: 'admin',
          owner: undefined,
          keyHint: undefined,
          shortKey: false,
        },
      ],
    });

    return;
  });

  return;
});

describe('worker folder hints', () => {
  beforeEach(() => {
    configPath = join(configHome, 'branded-short-links', 'client-a', 'config.json');

    mkdirSync(dirname(configPath), { recursive: true });

    return;
  });

  afterEach(() => {
    rmSync(join(configHome, 'branded-short-links', 'client-a'), {
      recursive: true,
      force: true,
    });

    return;
  });

  it('adds --worker to the hints about another computer\'s terminal token', async () => {
    await runEnable();

    const second: Tests_Cli_Commands_DatabaseTerminal_WorkerFolderHints_AddsWorkerToTheHintsAboutAnotherComputerSTerminalToken_Second = await addSecondComputer();

    await expect(getModule().rotateDatabaseToken(configPath, second['name'])).rejects.toThrow(`${second['name']} is a terminal access token for another computer. Run "npx branded-short-links access rotate ${second['name']} --worker client-a" on that computer.`);

    prompts.inject([true]);

    await expect(getModule().showDatabaseTokenQr(configPath, second['name'])).rejects.toThrow(`${second['name']} is a terminal access token for another computer, so it has no QR code. Remove it with "npx branded-short-links access remove ${second['name']} --worker client-a" if that computer no longer needs it.`);

    return;
  });

  it('adds --worker when this computer\'s token has no QR code', async () => {
    await runEnable();

    const run: Tests_Cli_Commands_DatabaseTerminal_WorkerFolderHints_AddsWorkerWhenThisComputerSTokenHasNoQRCode_Run = getModule().showDatabaseTokenQr(configPath, 'build-box');

    await expect(run).rejects.toThrow('build-box is this computer\'s access token, so it has no QR code. To give it a new key, run "npx branded-short-links access rotate build-box --worker client-a".');

    return;
  });

  it('adds --worker when a terminal rotate is unconfirmed', async () => {
    await runEnable();

    getFake()['lostAnswers'].add('SET key_hash');

    getFake()['failures'].set('SET operation_id = ?2', 'D1 is unavailable.');

    const run: Tests_Cli_Commands_DatabaseTerminal_WorkerFolderHints_AddsWorkerWhenATerminalRotateIsUnconfirmed_Run = getModule().rotateDatabaseToken(configPath, 'build-box');

    await expect(run).rejects.toThrow('Couldn\'t confirm that "build-box" got its new key. config.json keeps the new key, so run "npx branded-short-links access rotate build-box --worker client-a" again if this computer can\'t change links and trackers.');

    return;
  });

  it('adds --worker when an app rotate is unconfirmed', async () => {
    await runEnable();

    getFake()['lostAnswers'].add('SET key_hash');

    getFake()['failures'].set('SET operation_id = ?2', 'D1 is unavailable.');

    const run: Tests_Cli_Commands_DatabaseTerminal_WorkerFolderHints_AddsWorkerWhenAnAppRotateIsUnconfirmed_Run = getModule().rotateDatabaseToken(configPath, 'laptop');

    await expect(run).rejects.toThrow('The key change for "laptop" is unconfirmed.');

    expect(readOutput()).toContain('If it doesn\'t work either, run "npx branded-short-links access rotate laptop --worker client-a" again.');

    return;
  });

  it('adds --worker to the missed QR code line after rotate-pepper', async () => {
    await runEnable();

    prompts.inject([
      true,
      'desk',
    ]);

    await getModule().rotateDatabasePepper(configPath);

    const output: Tests_Cli_Commands_DatabaseTerminal_WorkerFolderHints_AddsWorkerToTheMissedQRCodeLineAfterRotatePepper_Output = readOutput();

    expect(output).toContain('Missed one? Run "npx branded-short-links access qr <name> --worker client-a" to get its QR code again.');

    return;
  });

  return;
});
