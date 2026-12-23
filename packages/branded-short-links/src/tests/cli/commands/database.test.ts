import { createHash, createHmac } from 'node:crypto';
import {
  mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { Bootstrap } from '@cbnventures/nova/toolkit';
import prompts from 'prompts';
import {
  afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi,
} from 'vitest';

import { generateAccessKey } from '../../../cli/commands/access.js';
import { resetTrackedWorkerEnv } from '../../../cli/commands/config-io.js';
import { Runner as CloudflareClient } from '../../../lib/cloudflare.js';
import { APP_NAME } from '../../../lib/item.js';
import { randomAccessKeyPattern } from '../../../lib/regex.js';
import { createCloudflareFake, silenceOutput, writeJson } from './database-fake.js';

import type {
  Tests_Cli_Commands_Database_AuthName,
  Tests_Cli_Commands_Database_BaseConfig_Returns,
  Tests_Cli_Commands_Database_BaseConfig_Users,
  Tests_Cli_Commands_Database_ConfigHome,
  Tests_Cli_Commands_Database_ConfigPath,
  Tests_Cli_Commands_Database_ContentName,
  Tests_Cli_Commands_Database_DatabaseAccessTokens_AddsATokenWithARoleAndPrintsOnlyItsQRCode_TabletKey,
  Tests_Cli_Commands_Database_DatabaseAccessTokens_AsksBeforeTheQRCommandIssuesANewKey_PhoneKey,
  Tests_Cli_Commands_Database_DatabaseAccessTokens_RefusesANameThatIsAlreadyInUse_Run,
  Tests_Cli_Commands_Database_DatabaseAccessTokens_RemovesAToken_PhoneKey,
  Tests_Cli_Commands_Database_DatabaseAccessTokens_RotatesAKeySoTheOldOneGetsTheGenericError_PhoneKey,
  Tests_Cli_Commands_Database_DatabaseAccessTokens_WaitsForTheWorkerLockAndChecksThePepper_LockedRun,
  Tests_Cli_Commands_Database_DatabaseModule,
  Tests_Cli_Commands_Database_DeleteDatabases_DeletesNothingWhenTheTypedNameDoesNotMatch_Output,
  Tests_Cli_Commands_Database_DeleteDatabases_DeletesTheContentDatabaseThenTheAuthDatabaseAfterTheNameIsTyped_DeleteCalls,
  Tests_Cli_Commands_Database_DeleteDatabases_NeverDeletesADatabaseThatBelongsToSomethingElse_Run,
  Tests_Cli_Commands_Database_DeleteDatabases_RefusesWhileTheDeployedWorkerStillUsesTheDatabases_Run,
  Tests_Cli_Commands_Database_DeployDatabaseMode_AppliesMigrationsChecksThePepperAndDeploysUnderTheLock_Calls,
  Tests_Cli_Commands_Database_DeployDatabaseMode_DeploysToWorkersDevWithoutABaseDomainAndPointsReissuedQRCodesThere_DomainsSpy,
  Tests_Cli_Commands_Database_DeployDatabaseMode_DeploysToWorkersDevWithoutABaseDomainAndPointsReissuedQRCodesThere_EnabledConfig,
  Tests_Cli_Commands_Database_DeployDatabaseMode_DeploysToWorkersDevWithoutABaseDomainAndPointsReissuedQRCodesThere_EnableOutputLength,
  Tests_Cli_Commands_Database_DeployDatabaseMode_DeploysToWorkersDevWithoutABaseDomainAndPointsReissuedQRCodesThere_FindZoneSpy,
  Tests_Cli_Commands_Database_DeployDatabaseMode_DeploysToWorkersDevWithoutABaseDomainAndPointsReissuedQRCodesThere_NewKey,
  Tests_Cli_Commands_Database_DeployDatabaseMode_DeploysToWorkersDevWithoutABaseDomainAndPointsReissuedQRCodesThere_Output,
  Tests_Cli_Commands_Database_DeployDatabaseMode_DeploysToWorkersDevWithoutABaseDomainAndPointsReissuedQRCodesThere_PhoneKey,
  Tests_Cli_Commands_Database_DeployDatabaseMode_DeploysToWorkersDevWithoutABaseDomainAndPointsReissuedQRCodesThere_SubdomainSpy,
  Tests_Cli_Commands_Database_DeployDatabaseMode_LeavesPendingQRCodesAloneWithoutATerminal_EnableOutputLength,
  Tests_Cli_Commands_Database_DeployDatabaseMode_LeavesPendingQRCodesAloneWithoutATerminal_Output,
  Tests_Cli_Commands_Database_DeployDatabaseMode_LeavesPendingQRCodesAloneWithoutATerminal_PhoneKey,
  Tests_Cli_Commands_Database_DeployDatabaseMode_NeverDeploysWithAPepperThatDoesNotMatchTheAuthDatabase_Run,
  Tests_Cli_Commands_Database_DeployDatabaseMode_ReissuesKeysWhoseQRCodesAnEarlierEnableNeverPrinted_EnableOutputLength,
  Tests_Cli_Commands_Database_DeployDatabaseMode_ReissuesKeysWhoseQRCodesAnEarlierEnableNeverPrinted_NewKey,
  Tests_Cli_Commands_Database_DeployDatabaseMode_ReissuesKeysWhoseQRCodesAnEarlierEnableNeverPrinted_Output,
  Tests_Cli_Commands_Database_DeployDatabaseMode_ReissuesKeysWhoseQRCodesAnEarlierEnableNeverPrinted_PhoneKey,
  Tests_Cli_Commands_Database_DeployInConfigMode_DropsReplacedKeyRecordsOlderThan90Days_Saved,
  Tests_Cli_Commands_Database_DeployInConfigMode_NeverReplacesKeysWithoutATerminal_Original,
  Tests_Cli_Commands_Database_DeployInConfigMode_PutsConfigJsonBackWhenTheDeployFailsForCertain_Original,
  Tests_Cli_Commands_Database_DeployInConfigMode_ReplacesShortKeysAfterAskingDeploysAndPrintsTheQRCodesLast_NewKey,
  Tests_Cli_Commands_Database_DeployInConfigMode_ReplacesShortKeysAfterAskingDeploysAndPrintsTheQRCodesLast_OldKey,
  Tests_Cli_Commands_Database_DeployInConfigMode_ReplacesShortKeysAfterAskingDeploysAndPrintsTheQRCodesLast_Output,
  Tests_Cli_Commands_Database_DeployInConfigMode_ReplacesShortKeysAfterAskingDeploysAndPrintsTheQRCodesLast_SavedUser,
  Tests_Cli_Commands_Database_DisableDatabase_PutsConfigJsonAndAppEditsBackWhenTheDeployFails_DatabaseModeConfig,
  Tests_Cli_Commands_Database_DisableDatabase_SaysSoWhenDatabaseModeIsOff_Run,
  Tests_Cli_Commands_Database_DisableDatabase_WritesTheDatabasesBackToConfigJsonWithNewKeysAndDeploysInConfigMode_Config,
  Tests_Cli_Commands_Database_DisableDatabase_WritesTheDatabasesBackToConfigJsonWithNewKeysAndDeploysInConfigMode_Output,
  Tests_Cli_Commands_Database_DisableDatabase_WritesTheDatabasesBackToConfigJsonWithNewKeysAndDeploysInConfigMode_Users,
  Tests_Cli_Commands_Database_EnableDatabase_AdoptsAnEmptyUnmarkedDatabaseNamedForThisWorkerAndMarksIt_Calls,
  Tests_Cli_Commands_Database_EnableDatabase_ChangesNothingWhenTheAnswerIsNo_Original,
  Tests_Cli_Commands_Database_EnableDatabase_ExplainsTheCloudflareDailyDatabaseLimit_Run,
  Tests_Cli_Commands_Database_EnableDatabase_GivesTheSameResultWhenRunAgainAfterAFailedImport_Original,
  Tests_Cli_Commands_Database_EnableDatabase_GivesTheSameResultWhenRunAgainAfterAFailedImport_Rerun,
  Tests_Cli_Commands_Database_EnableDatabase_IssuesNewKeysAgainAfterACrashLeftUnseenKeysInConfigJson_OldKey,
  Tests_Cli_Commands_Database_EnableDatabase_IssuesNewKeysAgainAfterACrashLeftUnseenKeysInConfigJson_Output,
  Tests_Cli_Commands_Database_EnableDatabase_IssuesNewKeysAgainAfterACrashLeftUnseenKeysInConfigJson_PhoneKey,
  Tests_Cli_Commands_Database_EnableDatabase_IssuesNewKeysAgainAfterACrashLeftUnseenKeysInConfigJson_UnseenKey,
  Tests_Cli_Commands_Database_EnableDatabase_LeavesConfigJsonAsItWasWhenTheDeployFailsAndASecondRunFinishes_Original,
  Tests_Cli_Commands_Database_EnableDatabase_LeavesConfigJsonAsItWasWhenTheDeployFailsAndASecondRunFinishes_PhoneKey,
  Tests_Cli_Commands_Database_EnableDatabase_MovesLinksTrackersSettingsAndAccessIntoTheDatabasesAndDeploys_PhoneKey,
  Tests_Cli_Commands_Database_EnableDatabase_MovesLinksTrackersSettingsAndAccessIntoTheDatabasesAndDeploys_PrintedKeys,
  Tests_Cli_Commands_Database_EnableDatabase_MovesLinksTrackersSettingsAndAccessIntoTheDatabasesAndDeploys_Redirect,
  Tests_Cli_Commands_Database_EnableDatabase_NeverTouchesADatabaseOfTheSameNameThatBelongsToSomethingElse_Run,
  Tests_Cli_Commands_Database_EnableDatabase_RefusesToRunWithoutATerminal_Run,
  Tests_Cli_Commands_Database_EnableDatabase_ReplacesShortKeysKeepsAReplacementRecordAndPrintsTheWarningBoxLast_NewKey,
  Tests_Cli_Commands_Database_EnableDatabase_ReplacesShortKeysKeepsAReplacementRecordAndPrintsTheWarningBoxLast_OldKey,
  Tests_Cli_Commands_Database_EnableDatabase_ReplacesShortKeysKeepsAReplacementRecordAndPrintsTheWarningBoxLast_Output,
  Tests_Cli_Commands_Database_EnableDatabase_ReplacesShortKeysKeepsAReplacementRecordAndPrintsTheWarningBoxLast_Pepper,
  Tests_Cli_Commands_Database_EnableDatabase_SaysSoWhenDatabaseModeIsAlreadyOn_Run,
  Tests_Cli_Commands_Database_EnableDatabase_StopsAtTheDatabaseLimitAndUsesTheCreatedDatabaseOnTheNextRun_CreateCalls,
  Tests_Cli_Commands_Database_EnableDatabase_StopsOnAShortcodeUnderTheReservedAppPath_Config,
  Tests_Cli_Commands_Database_EnableDatabase_StopsWhenThePepperInTheEnvFileDoesNotMatchTheAuthDatabase_Run,
  Tests_Cli_Commands_Database_EnableDatabase_WaitsForAnotherCommandThatHoldsTheWorkerLock_Run,
  Tests_Cli_Commands_Database_EnableDatabase_WarnsWhenTheDeployCannotBeConfirmed_Output,
  Tests_Cli_Commands_Database_ExpireLock_Returns,
  Tests_Cli_Commands_Database_ExportDatabase_WritesAnOwnerOnlyConfigModeFileAndNeverOverwritesOne_Exported,
  Tests_Cli_Commands_Database_ExportDatabase_WritesAnOwnerOnlyConfigModeFileAndNeverOverwritesOne_ExportPath,
  Tests_Cli_Commands_Database_FailMetaReads_Returns,
  Tests_Cli_Commands_Database_Fake,
  Tests_Cli_Commands_Database_GetFake_Returns,
  Tests_Cli_Commands_Database_GetModule_Returns,
  Tests_Cli_Commands_Database_NodeOs_Original,
  Tests_Cli_Commands_Database_OriginalXdgConfigHome,
  Tests_Cli_Commands_Database_Query_Database,
  Tests_Cli_Commands_Database_Query_Name,
  Tests_Cli_Commands_Database_Query_Returns,
  Tests_Cli_Commands_Database_Query_Sql,
  Tests_Cli_Commands_Database_ReadConfig_Returns,
  Tests_Cli_Commands_Database_ReadOutput,
  Tests_Cli_Commands_Database_ReadPrintedKeys_Keys,
  Tests_Cli_Commands_Database_ReadPrintedKeys_Returns,
  Tests_Cli_Commands_Database_ReadPrintedKeys_SearchParams,
  Tests_Cli_Commands_Database_ReadSnapshot_Returns,
  Tests_Cli_Commands_Database_RestoreDatabase_AsksBeforeRewindingAgainWhenItCannotTellWhetherTheRewindRan_DeclinedCalls,
  Tests_Cli_Commands_Database_RestoreDatabase_AsksFirstAndChangesNothingWhenTheAnswerIsNo_Calls,
  Tests_Cli_Commands_Database_RestoreDatabase_CancelsAPendingRestoreWithoutRewinding_CancelCalls,
  Tests_Cli_Commands_Database_RestoreDatabase_ClearsBothFencesWhenCloudflareRefusesTheRestore_Run,
  Tests_Cli_Commands_Database_RestoreDatabase_FinishesWithoutAskingWhenTheUnansweredRewindAlreadyLanded_LandedCalls,
  Tests_Cli_Commands_Database_RestoreDatabase_KeepsEditsRefusedWhileAnUnansweredRewindCouldStillFinish_WaitingCalls,
  Tests_Cli_Commands_Database_RestoreDatabase_RewindsOnlyTheContentDatabaseAndLeavesEveryAccessTokenWorking_DocsRow,
  Tests_Cli_Commands_Database_RestoreDatabase_RewindsOnlyTheContentDatabaseAndLeavesEveryAccessTokenWorking_Keys,
  Tests_Cli_Commands_Database_RestoreDatabase_RewindsOnlyTheContentDatabaseAndLeavesEveryAccessTokenWorking_PhoneKey,
  Tests_Cli_Commands_Database_RestoreDatabase_RewindsOnlyTheContentDatabaseAndLeavesEveryAccessTokenWorking_StaleEdit,
  Tests_Cli_Commands_Database_RestoreDatabase_StaysPausedWhenAnEarlierUnansweredRewindLandsAfterAnUnansweredRetry_RetryCalls,
  Tests_Cli_Commands_Database_RestoreDatabase_StaysPausedWhenARetryIsRefusedWhileAnEarlierRewindGotNoAnswer_Refused,
  Tests_Cli_Commands_Database_RestoreDatabase_StopsBeforeTheRewindWhenTheLockExpiredDuringTheQuestion_Run,
  Tests_Cli_Commands_Database_RestoreDatabase_WritesAFreshRestoreGenerationWhenItCancelsAfterARewindWhoseNextBatchFailed_DocsRow,
  Tests_Cli_Commands_Database_RestoreDatabase_WritesAFreshRestoreGenerationWhenItCancelsAfterARewindWhoseNextBatchFailed_Keys,
  Tests_Cli_Commands_Database_RestoreDatabase_WritesAFreshRestoreGenerationWhenItCancelsAfterARewindWhoseNextBatchFailed_RewoundGeneration,
  Tests_Cli_Commands_Database_RestoreDatabase_WritesAFreshRestoreGenerationWhenItCancelsAfterARewindWhoseNextBatchFailed_StaleEdit,
  Tests_Cli_Commands_Database_RestoreDatabase_WritesANewRestoreGenerationBeforeEitherFenceIsClearedAndAReRunFinishes_FirstRun,
  Tests_Cli_Commands_Database_RotateDatabasePepper_FinishesWhenTheTokenBatchWasSavedButItsAnswerWasLost_NewPepper,
  Tests_Cli_Commands_Database_RotateDatabasePepper_KeepsTheNewPepperAndSaysSoWhenTheTokenBatchOutcomeIsUnknown_OldPepper,
  Tests_Cli_Commands_Database_RotateDatabasePepper_LabelsTheQRCodeWhenTheNewAdminTokenCannotBeCheckedYet_Output,
  Tests_Cli_Commands_Database_RotateDatabasePepper_PutsTheOldPepperBackWhenTheLostTokenBatchLandsAfterTheReadBack_OldPepper,
  Tests_Cli_Commands_Database_RotateDatabasePepper_ReplacesEveryTokenWithOneNewAdminAndANewPepper_NewPepper,
  Tests_Cli_Commands_Database_RotateDatabasePepper_ReplacesEveryTokenWithOneNewAdminAndANewPepper_OldPepper,
  Tests_Cli_Commands_Database_RotateDatabasePepper_ReplacesEveryTokenWithOneNewAdminAndANewPepper_Output,
  Tests_Cli_Commands_Database_RotateDatabasePepper_ReplacesEveryTokenWithOneNewAdminAndANewPepper_PhoneKey,
  Tests_Cli_Commands_Database_RotateDatabasePepper_SaysNoKeyWorksWhenTheNewPepperCannotBeUploaded_Run,
  Tests_Cli_Commands_Database_RotateDatabasePepper_SaysNothingChangedWhenTheTokenBatchFails_OldPepper,
  Tests_Cli_Commands_Database_RotateDatabasePepper_SaysNothingChangedWhenTheTokenBatchFails_PhoneKey,
  Tests_Cli_Commands_Database_RotateDatabasePepper_SaysToDeployFirstWhenTheAuthDatabaseHasNoKeyHintColumnYet_ConfigBefore,
  Tests_Cli_Commands_Database_RotateDatabasePepper_SaysToDeployFirstWhenTheAuthDatabaseHasNoKeyHintColumnYet_OldPepper,
  Tests_Cli_Commands_Database_RotateDatabasePepper_SaysToDeployFirstWhenTheAuthDatabaseHasNoKeyHintColumnYet_PhoneKey,
  Tests_Cli_Commands_Database_RotateDatabasePepper_StopsWhenAnotherChangeTookOverDuringTheUpload_Run,
  Tests_Cli_Commands_Database_RoundTrip_KeepsLinksTrackersAndSettingsIdenticalFromConfigToTheDatabasesAndBack_Config,
  Tests_Cli_Commands_Database_RoundTrip_KeepsLinksTrackersAndSettingsIdenticalFromConfigToTheDatabasesAndBack_Original,
  Tests_Cli_Commands_Database_RunEnable_Answers,
  Tests_Cli_Commands_Database_RunEnable_Returns,
  Tests_Cli_Commands_Database_SignIn_Key,
  Tests_Cli_Commands_Database_SignIn_Name,
  Tests_Cli_Commands_Database_SignIn_Response,
  Tests_Cli_Commands_Database_SignIn_Returns,
  Tests_Cli_Commands_Database_StdinTty,
  Tests_Cli_Commands_Database_StdoutTty,
  Tests_Cli_Commands_Database_TempDir,
  Tests_Cli_Commands_Database_WorkerFolderHints_AddsWorkerToTheMissedQRCodeLine_Output,
  Tests_Cli_Commands_Database_WorkerFolderHints_AddsWorkerToThePendingRestoreMessage_Output,
  Tests_Cli_Commands_Database_WorkerFolderHints_ConnectsWithTheRealConfigPathAndTheEnvBesideIt_Connection,
  Tests_Cli_Commands_Database_WorkerFolderHints_ConnectsWithTheRealConfigPathAndTheEnvBesideIt_ProdPath,
  Tests_Cli_Commands_Database_WorkerFolderHints_NamesTheWorkerEnvAndWorkerWhenThePepperDoesNotMatch_FolderDir,
  Tests_Cli_Commands_Database_WorkerFolderHints_NamesTheWorkerEnvAndWorkerWhenThePepperDoesNotMatch_Run,
  Tests_Cli_Commands_Database_WorkerFolderHints_NamesTheWorkerFolderForPendingQRCodes_PhoneKey,
  Tests_Cli_Commands_Database_WorkerFolderHints_NamesTheWorkerFolderInSharedDeployMessages_LooseConfigPath,
  Tests_Cli_Commands_Database_WorkerFolderHints_NamesTheWorkerFolderWhenDatabaseModeIsAlreadyOn_Run,
  Tests_Cli_Commands_Database_WorkerFolderHints_NamesTheWorkerFolderWhenOldKeysNeedATerminal_OldKey,
  Tests_Cli_Commands_Database_WorkerFolderHints_NamesTheWorkerFolderWhenTheAuthDatabaseNeedsAnUpdate_Run,
  Tests_Cli_Commands_Database_WorkerFolderHints_NamesTheWorkerFolderWhenTheDatabasesAreStillInUse_Run,
  Tests_Cli_Commands_Database_WorkerFolderHints_ReadsTheWorkersDevHostOnlyForCommandsThatNeedIt_DevPath,
  Tests_Cli_Commands_Database_WorkerFolderHints_ReadsTheWorkersDevHostOnlyForCommandsThatNeedIt_SubdomainSpy,
  Tests_Cli_Commands_Database_WorkerFolderHints_ReadsTheWorkersDevHostOnlyForCommandsThatNeedIt_WithoutHost,
  Tests_Cli_Commands_Database_WorkerFolderHints_ReadsTheWorkersDevHostOnlyForCommandsThatNeedIt_WorkersDevSettings,
  Tests_Cli_Commands_Database_WorkerName,
} from '../../../types/tests/cli/commands/database.test.d.ts';

// The terminal's own token is named after the computer, so every run sees the same host name.
vi.mock('node:os', async (importOriginal) => {
  const original: Tests_Cli_Commands_Database_NodeOs_Original = await importOriginal();

  return {
    ...original,
    hostname: () => 'Build Box',
  };
});

/**
 * Tests - CLI - Commands - Database - Worker Name.
 *
 * Runs the database commands against an in-memory Cloudflare account. The env file
 * path comes from XDG_CONFIG_HOME, so it points at a temp directory for every test.
 *
 * @since UNRELEASED
 */
const workerName: Tests_Cli_Commands_Database_WorkerName = 'test-worker';

const contentName: Tests_Cli_Commands_Database_ContentName = 'test-worker-db';

const authName: Tests_Cli_Commands_Database_AuthName = 'test-worker-auth';

let databaseModule: Tests_Cli_Commands_Database_DatabaseModule = undefined;
let originalXdgConfigHome: Tests_Cli_Commands_Database_OriginalXdgConfigHome = undefined;
let configHome: Tests_Cli_Commands_Database_ConfigHome = '';
let tempDir: Tests_Cli_Commands_Database_TempDir = '';
let configPath: Tests_Cli_Commands_Database_ConfigPath = '';
let fake: Tests_Cli_Commands_Database_Fake = undefined;
let readOutput: Tests_Cli_Commands_Database_ReadOutput = () => '';
let stdinTty: Tests_Cli_Commands_Database_StdinTty = undefined;
let stdoutTty: Tests_Cli_Commands_Database_StdoutTty = undefined;

/**
 * Tests - CLI - Commands - Database - Base Config.
 *
 * Builds a Config-mode config with two links, a fallback URL, a tracker with a secret,
 * and the given app access users, in the order the CLI saves them.
 *
 * @param {Tests_Cli_Commands_Database_BaseConfig_Users} users - Users.
 *
 * @returns {Tests_Cli_Commands_Database_BaseConfig_Returns}
 *
 * @since UNRELEASED
 */
function baseConfig(users: Tests_Cli_Commands_Database_BaseConfig_Users): Tests_Cli_Commands_Database_BaseConfig_Returns {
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
      worker_name: workerName,
      base_domain: 'go.example.com',
      show_response_output: false,
    },
    ...((users['length'] === 0) ? {} : { app_access: { users } }),
  };
}

/**
 * Tests - CLI - Commands - Database - Get Fake.
 *
 * Returns the fake Cloudflare account set up for the current test.
 *
 * @returns {Tests_Cli_Commands_Database_GetFake_Returns}
 *
 * @since UNRELEASED
 */
function getFake(): Tests_Cli_Commands_Database_GetFake_Returns {
  if (fake === undefined) {
    throw new Error('The fake Cloudflare account is not set up.');
  }

  return fake;
}

/**
 * Tests - CLI - Commands - Database - Expire Lock.
 *
 * Makes the Worker lock look expired, as when someone takes longer than it lasts to
 * answer a question.
 *
 * @returns {Tests_Cli_Commands_Database_ExpireLock_Returns}
 *
 * @since UNRELEASED
 */
function expireLock(): Tests_Cli_Commands_Database_ExpireLock_Returns {
  query(authName, 'UPDATE locks SET expires_at = unixepoch() - 1');

  return;
}

/**
 * Tests - CLI - Commands - Database - Fail Meta Reads.
 *
 * Makes every later read-back after a lost answer fail, as when D1 can't be reached right
 * after a batch whose answer was lost.
 *
 * @returns {Tests_Cli_Commands_Database_FailMetaReads_Returns}
 *
 * @since UNRELEASED
 */
function failMetaReads(): Tests_Cli_Commands_Database_FailMetaReads_Returns {
  getFake()['failures'].set('SET operation_id = ?2', 'D1 is unavailable.');

  return;
}

/**
 * Tests - CLI - Commands - Database - Get Module.
 *
 * Returns the database commands module imported after XDG_CONFIG_HOME was redirected.
 *
 * @returns {Tests_Cli_Commands_Database_GetModule_Returns}
 *
 * @since UNRELEASED
 */
function getModule(): Tests_Cli_Commands_Database_GetModule_Returns {
  if (databaseModule === undefined) {
    throw new Error('The database module is not loaded.');
  }

  return databaseModule;
}

/**
 * Tests - CLI - Commands - Database - Query.
 *
 * Reads rows straight from a fake database.
 *
 * @param {Tests_Cli_Commands_Database_Query_Name} name - Name.
 * @param {Tests_Cli_Commands_Database_Query_Sql}  sql  - Sql.
 *
 * @returns {Tests_Cli_Commands_Database_Query_Returns}
 *
 * @since UNRELEASED
 */
function query(name: Tests_Cli_Commands_Database_Query_Name, sql: Tests_Cli_Commands_Database_Query_Sql): Tests_Cli_Commands_Database_Query_Returns {
  const database: Tests_Cli_Commands_Database_Query_Database = getFake().findByName(name);

  if (database === undefined) {
    throw new Error(`${name} does not exist.`);
  }

  return database['sqlite'].prepare(sql).all();
}

/**
 * Tests - CLI - Commands - Database - Read Config.
 *
 * Reads config.json as written on disk.
 *
 * @returns {Tests_Cli_Commands_Database_ReadConfig_Returns}
 *
 * @since UNRELEASED
 */
function readConfig(): Tests_Cli_Commands_Database_ReadConfig_Returns {
  return readFileSync(configPath, 'utf-8');
}

/**
 * Tests - CLI - Commands - Database - Read Printed Keys.
 *
 * Collects each name and access key from the Add Worker links printed so far.
 *
 * @returns {Tests_Cli_Commands_Database_ReadPrintedKeys_Returns}
 *
 * @since UNRELEASED
 */
function readPrintedKeys(): Tests_Cli_Commands_Database_ReadPrintedKeys_Returns {
  const keys: Tests_Cli_Commands_Database_ReadPrintedKeys_Keys = new Map();

  for (const line of readOutput().split('\n')) {
    if (line.startsWith('bsl://add-worker?') === true) {
      const searchParams: Tests_Cli_Commands_Database_ReadPrintedKeys_SearchParams = new URL(line)['searchParams'];

      keys.set(searchParams.get('username') ?? '', searchParams.get('key') ?? '');
    }
  }

  return keys;
}

/**
 * Tests - CLI - Commands - Database - Read Snapshot.
 *
 * Reads the links, trackers, settings, and active tokens of both fake databases, in
 * a fixed order, so two runs can be compared.
 *
 * @returns {Tests_Cli_Commands_Database_ReadSnapshot_Returns}
 *
 * @since UNRELEASED
 */
function readSnapshot(): Tests_Cli_Commands_Database_ReadSnapshot_Returns {
  return {
    links: query(contentName, 'SELECT shortcode, http_response, redirect_url FROM links ORDER BY shortcode'),
    trackers: query(contentName, 'SELECT name, type, config, position FROM trackers ORDER BY position'),
    settings: query(contentName, 'SELECT key, value FROM settings ORDER BY key'),
    tokens: query(authName, 'SELECT name, role FROM tokens WHERE revoked_at IS NULL ORDER BY name'),
  };
}

/**
 * Tests - CLI - Commands - Database - Run Enable.
 *
 * Answers the enable prompts and runs bsl database enable.
 *
 * @param {Tests_Cli_Commands_Database_RunEnable_Answers} answers - Answers.
 *
 * @returns {Tests_Cli_Commands_Database_RunEnable_Returns}
 *
 * @since UNRELEASED
 */
async function runEnable(answers: Tests_Cli_Commands_Database_RunEnable_Answers): Tests_Cli_Commands_Database_RunEnable_Returns {
  prompts.inject(answers);

  await getModule().enableDatabase(configPath);

  return;
}

/**
 * Tests - CLI - Commands - Database - Sign In.
 *
 * Asks the deployed fake Worker for the session of a name and access key.
 *
 * @param {Tests_Cli_Commands_Database_SignIn_Name} name - Name.
 * @param {Tests_Cli_Commands_Database_SignIn_Key}  key  - Key.
 *
 * @returns {Tests_Cli_Commands_Database_SignIn_Returns}
 *
 * @since UNRELEASED
 */
async function signIn(name: Tests_Cli_Commands_Database_SignIn_Name, key: Tests_Cli_Commands_Database_SignIn_Key): Tests_Cli_Commands_Database_SignIn_Returns {
  const response: Tests_Cli_Commands_Database_SignIn_Response = await getFake().request('/__bsl/v2/session', {
    headers: { Authorization: `Basic ${btoa(`${name}:${key}`)}` },
  });

  return {
    status: response['status'],
    body: await response.json(),
  };
}

beforeAll(async () => {
  originalXdgConfigHome = process.env['XDG_CONFIG_HOME'];
  configHome = mkdtempSync(join(tmpdir(), 'bsl-database-xdg-'));

  Reflect.set(process.env, 'XDG_CONFIG_HOME', configHome);

  databaseModule = {
    ...await import('../../../cli/commands/database.js'),
    ...await import('../../../cli/commands/database-access.js'),
    ...await import('../../../cli/commands/database-pepper.js'),
    ...await import('../../../cli/commands/database-remote.js'),
    ...await import('../../../cli/commands/database-restore.js'),
    ...await import('../../../cli/commands/deploy.js'),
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
  tempDir = mkdtempSync(join(tmpdir(), 'bsl-database-'));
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

  return;
});

afterEach(() => {
  resetTrackedWorkerEnv();

  // A test that stops early can leave answers behind, which the next test would get.
  Reflect.set(prompts, '_injected', undefined);

  vi.restoreAllMocks();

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

describe('enableDatabase', () => {
  it('moves links, trackers, settings and access into the databases and deploys', async () => {
    const phoneKey: Tests_Cli_Commands_Database_EnableDatabase_MovesLinksTrackersSettingsAndAccessIntoTheDatabasesAndDeploys_PhoneKey = generateAccessKey();

    writeJson(configPath, baseConfig([{
      username: 'phone',
      access_key: phoneKey,
    }]));

    await runEnable([
      true,
      'laptop',
    ]);

    const printedKeys: Tests_Cli_Commands_Database_EnableDatabase_MovesLinksTrackersSettingsAndAccessIntoTheDatabasesAndDeploys_PrintedKeys = readPrintedKeys();
    const redirect: Tests_Cli_Commands_Database_EnableDatabase_MovesLinksTrackersSettingsAndAccessIntoTheDatabasesAndDeploys_Redirect = await getFake().request('/docs', { redirect: 'manual' });

    expect(JSON.parse(readConfig())).toEqual({
      notifiers: [],
      settings: {
        worker_name: workerName,
        base_domain: 'go.example.com',
        show_response_output: false,
        mode: 'database',
      },
      cli_access: {
        name: 'build-box',
        key: expect.stringMatching(randomAccessKeyPattern),
      },
    });

    expect(getFake()['worker']['boundIds']).toEqual([
      `id-${contentName}`,
      `id-${authName}`,
    ]);

    expect(getFake()['worker']['secrets'].has('BSL_TOKEN_PEPPER')).toBe(true);

    expect(readSnapshot()).toEqual({
      links: [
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
      trackers: [{
        name: 'Audit log',
        type: 'plain-text',
        config: JSON.stringify({
          url: 'https://hooks.example.com/bsl',
          token: 'tracker-secret',
        }),
        position: 0,
      }],
      settings: [
        {
          key: 'fallback_url',
          value: 'https://example.com/',
        },
        {
          key: 'root_page',
          value: 'false',
        },
      ],
      tokens: [
        {
          name: 'build-box',
          role: 'admin',
        },
        {
          name: 'laptop',
          role: 'admin',
        },
        {
          name: 'phone',
          role: 'viewer',
        },
      ],
    });

    expect(redirect['status']).toBe(301);

    expect(redirect['headers'].get('Location')).toBe('https://example.com/docs');

    expect(await signIn('phone', phoneKey)).toMatchObject({
      status: 200,
      body: { role: 'viewer' },
    });

    expect(await signIn('laptop', printedKeys.get('laptop') ?? '')).toMatchObject({
      status: 200,
      body: { role: 'admin' },
    });

    // Each imported, new and terminal token keeps only the last 4 characters of its key.
    expect(query(authName, 'SELECT name, key_hint FROM tokens WHERE revoked_at IS NULL ORDER BY name')).toEqual([
      {
        name: 'build-box',
        key_hint: String(JSON.parse(readConfig())['cli_access']['key']).slice(-4),
      },
      {
        name: 'laptop',
        key_hint: (printedKeys.get('laptop') ?? '').slice(-4),
      },
      {
        name: 'phone',
        key_hint: phoneKey.slice(-4),
      },
    ]);

    expect(query(authName, 'SELECT key FROM meta WHERE key = \'enable_done\'')).toHaveLength(1);

    expect(query(authName, 'SELECT name FROM locks')).toEqual([]);

    return;
  });

  it('says so when Database mode is already on', async () => {
    writeJson(configPath, baseConfig([]));

    await runEnable([
      true,
      'laptop',
    ]);

    const run: Tests_Cli_Commands_Database_EnableDatabase_SaysSoWhenDatabaseModeIsAlreadyOn_Run = getModule().enableDatabase(configPath);

    await expect(run).rejects.toThrow('Database mode is already on. Run "npx branded-short-links deploy" to publish it again.');

    return;
  });

  it('gives the same result when run again after a failed import', async () => {
    writeJson(configPath, baseConfig([]));

    const original: Tests_Cli_Commands_Database_EnableDatabase_GivesTheSameResultWhenRunAgainAfterAFailedImport_Original = readConfig();

    getFake()['failures'].set('INSERT INTO links', 'D1_ERROR: network connection lost');

    await expect(runEnable([
      true,
      'laptop',
    ])).rejects.toThrow('network connection lost');

    expect(readConfig()).toBe(original);

    expect(getFake()['calls']).not.toContain('deploy');

    getFake()['failures'].clear();

    await runEnable([
      true,
      'laptop',
    ]);

    const rerun: Tests_Cli_Commands_Database_EnableDatabase_GivesTheSameResultWhenRunAgainAfterAFailedImport_Rerun = readSnapshot();

    // A clean run on a new account gives the same databases.
    fake = createCloudflareFake();

    writeJson(configPath, baseConfig([]));

    await runEnable([
      true,
      'laptop',
    ]);

    expect(rerun).toEqual(readSnapshot());

    // One Admin token for devices and the terminal's own, never one left over from the failed run.
    expect(query(authName, 'SELECT name FROM tokens WHERE revoked_at IS NULL AND role = \'admin\' ORDER BY name')).toEqual([
      { name: 'build-box' },
      { name: 'laptop' },
    ]);

    return;
  });

  it('leaves config.json as it was when the deploy fails, and a second run finishes', async () => {
    const phoneKey: Tests_Cli_Commands_Database_EnableDatabase_LeavesConfigJsonAsItWasWhenTheDeployFailsAndASecondRunFinishes_PhoneKey = 'abandon-ability-able-about-above';

    writeJson(configPath, baseConfig([{
      username: 'phone',
      access_key: phoneKey,
    }]));

    const original: Tests_Cli_Commands_Database_EnableDatabase_LeavesConfigJsonAsItWasWhenTheDeployFailsAndASecondRunFinishes_Original = readConfig();

    Reflect.set(getFake(), 'deployMode', 'fail');

    await runEnable([
      true,
      'laptop',
    ]);

    expect(process.exitCode).toBe(1);

    expect(readOutput()).toContain('The deploy failed, so nothing changed. Your devices keep their current access keys.');

    expect(readOutput()).not.toContain('ACTION NEEDED');

    expect(readConfig()).toBe(original);

    Reflect.set(getFake(), 'deployMode', 'success');
    process.exitCode = undefined;

    await runEnable([
      true,
      'laptop',
    ]);

    expect(process.exitCode).toBeUndefined();

    expect(getFake()['worker']['deployments']).toHaveLength(1);

    expect(query(authName, 'SELECT name, role FROM tokens WHERE revoked_at IS NULL ORDER BY name')).toEqual([
      {
        name: 'build-box',
        role: 'admin',
      },
      {
        name: 'laptop',
        role: 'admin',
      },
      {
        name: 'phone',
        role: 'viewer',
      },
    ]);

    expect(await signIn('laptop', readPrintedKeys().get('laptop') ?? '')).toMatchObject({ status: 200 });

    return;
  });

  it('replaces short keys, keeps a replacement record and prints the warning box last', async () => {
    const oldKey: Tests_Cli_Commands_Database_EnableDatabase_ReplacesShortKeysKeepsAReplacementRecordAndPrintsTheWarningBoxLast_OldKey = 'abandon-ability-able-about-above';

    writeJson(configPath, baseConfig([{
      username: 'phone',
      access_key: oldKey,
    }]));

    await runEnable([
      true,
      'laptop',
    ]);

    const output: Tests_Cli_Commands_Database_EnableDatabase_ReplacesShortKeysKeepsAReplacementRecordAndPrintsTheWarningBoxLast_Output = readOutput();
    const newKey: Tests_Cli_Commands_Database_EnableDatabase_ReplacesShortKeysKeepsAReplacementRecordAndPrintsTheWarningBoxLast_NewKey = readPrintedKeys().get('phone') ?? '';
    const pepper: Tests_Cli_Commands_Database_EnableDatabase_ReplacesShortKeysKeepsAReplacementRecordAndPrintsTheWarningBoxLast_Pepper = getFake()['worker']['secrets'].get('BSL_TOKEN_PEPPER') ?? '';

    expect(output.indexOf('Access keys will change for 1 access token: phone.')).toBeLessThan(output.indexOf('Deploying worker...'));

    expect(output.indexOf('ACTION NEEDED: SCAN THESE QR CODES NOW')).toBeGreaterThan(output.indexOf('Open Branded Short Links on every device that uses laptop'));

    expect(output.trimEnd().endsWith('Missed one? Run "npx branded-short-links access qr <name>" to get its QR code again.')).toBe(true);

    expect(newKey.startsWith('bsl_')).toBe(true);

    expect(query(authName, 'SELECT key_hash FROM tokens WHERE revoked_at IS NOT NULL AND replaced_by IS NOT NULL')).toEqual([{ key_hash: createHmac('sha256', pepper).update(oldKey).digest('hex') }]);

    expect(await signIn('phone', newKey)).toMatchObject({ status: 200 });

    expect(await signIn('phone', oldKey)).toMatchObject({
      status: 401,
      body: { reason: 'key_changed' },
    });

    return;
  });

  it('issues new keys again after a crash left unseen keys in config.json', async () => {
    const oldKey: Tests_Cli_Commands_Database_EnableDatabase_IssuesNewKeysAgainAfterACrashLeftUnseenKeysInConfigJson_OldKey = 'abandon-ability-able-about-above';

    writeJson(configPath, baseConfig([{
      username: 'phone',
      access_key: oldKey,
    }]));

    getFake()['failures'].set('INSERT INTO links', 'D1_ERROR: network connection lost');

    await expect(runEnable([
      true,
      'laptop',
    ])).rejects.toThrow('network connection lost');

    getFake()['failures'].clear();

    // A crash right after the new keys were saved leaves a bsl_ key in config.json that no device has seen.
    const unseenKey: Tests_Cli_Commands_Database_EnableDatabase_IssuesNewKeysAgainAfterACrashLeftUnseenKeysInConfigJson_UnseenKey = generateAccessKey();

    writeJson(configPath, baseConfig([{
      username: 'phone',
      access_key: unseenKey,
      replaced_key_hash: `sha256:${createHash('sha256').update(oldKey).digest('hex')}`,
      replaced_at: '2026-12-07',
    }]));

    await runEnable([
      true,
      'laptop',
    ]);

    const output: Tests_Cli_Commands_Database_EnableDatabase_IssuesNewKeysAgainAfterACrashLeftUnseenKeysInConfigJson_Output = readOutput();
    const phoneKey: Tests_Cli_Commands_Database_EnableDatabase_IssuesNewKeysAgainAfterACrashLeftUnseenKeysInConfigJson_PhoneKey = readPrintedKeys().get('phone') ?? '';

    expect(output.lastIndexOf('ACTION NEEDED: SCAN THESE QR CODES NOW')).toBeGreaterThan(output.lastIndexOf('Deploying worker...'));

    expect(phoneKey).not.toBe(unseenKey);

    expect(await signIn('phone', phoneKey)).toMatchObject({ status: 200 });

    expect(await signIn('phone', unseenKey)).toMatchObject({ status: 401 });

    expect(await signIn('phone', oldKey)).toMatchObject({
      status: 401,
      body: { reason: 'key_changed' },
    });

    expect(query(authName, 'SELECT key FROM meta WHERE key = \'enable_pending_qr\'')).toEqual([]);

    return;
  });

  it('warns when the deploy cannot be confirmed', async () => {
    writeJson(configPath, baseConfig([]));

    Reflect.set(getFake(), 'deployMode', 'unknown');

    await runEnable([
      true,
      'laptop',
    ]);

    const output: Tests_Cli_Commands_Database_EnableDatabase_WarnsWhenTheDeployCannotBeConfirmed_Output = readOutput();

    expect(output).toContain('Couldn\'t confirm the deploy. Run "npx branded-short-links deploy" again; the new keys are already saved.');

    expect(process.exitCode).toBeUndefined();

    return;
  });

  it('refuses to run without a terminal', async () => {
    writeJson(configPath, baseConfig([]));

    Reflect.set(process['stdin'], 'isTTY', false);

    const run: Tests_Cli_Commands_Database_EnableDatabase_RefusesToRunWithoutATerminal_Run = getModule().enableDatabase(configPath);

    await expect(run).rejects.toThrow('Run this command on your computer.');

    expect(getFake()['databases']['size']).toBe(0);

    return;
  });

  it('changes nothing when the answer is No', async () => {
    writeJson(configPath, baseConfig([]));

    const original: Tests_Cli_Commands_Database_EnableDatabase_ChangesNothingWhenTheAnswerIsNo_Original = readConfig();

    await runEnable([false]);

    expect(readConfig()).toBe(original);

    expect(getFake()['databases']['size']).toBe(0);

    expect(readOutput()).toContain('is a one-time in-app purchase');

    return;
  });

  it('stops on a shortcode under the reserved app path', async () => {
    const config: Tests_Cli_Commands_Database_EnableDatabase_StopsOnAShortcodeUnderTheReservedAppPath_Config = baseConfig([]);

    config['links']['items'].push({
      shortcode: '/__bsl/app',
      http_response: 302,
      redirect_url: 'https://example.com/app',
    });

    writeJson(configPath, config);

    await expect(getModule().enableDatabase(configPath)).rejects.toThrow('Shortcodes can\'t start with /__bsl/. That path is reserved for the app.');

    return;
  });

  it('adopts an empty unmarked database named for this Worker and marks it', async () => {
    writeJson(configPath, baseConfig([]));

    getFake().addDatabase(contentName);

    await runEnable([
      true,
      'laptop',
    ]);

    const calls: Tests_Cli_Commands_Database_EnableDatabase_AdoptsAnEmptyUnmarkedDatabaseNamedForThisWorkerAndMarksIt_Calls = [...getFake()['calls']];

    expect(calls).not.toContain(`create ${contentName}`);

    expect(calls).toContain(`migrate ${contentName}`);

    expect(query(contentName, 'SELECT key, value FROM meta WHERE key IN (\'bsl_role\', \'bsl_worker\') ORDER BY key')).toEqual([
      {
        key: 'bsl_role',
        value: 'content',
      },
      {
        key: 'bsl_worker',
        value: workerName,
      },
    ]);

    return;
  });

  it('never touches a database of the same name that belongs to something else', async () => {
    writeJson(configPath, baseConfig([]));

    getFake().addDatabase(contentName);

    query(contentName, 'CREATE TABLE notes (id TEXT)');

    const run: Tests_Cli_Commands_Database_EnableDatabase_NeverTouchesADatabaseOfTheSameNameThatBelongsToSomethingElse_Run = runEnable([
      true,
      'laptop',
    ]);

    await expect(run).rejects.toThrow(`A D1 database named ${contentName} already exists and doesn't belong to this Worker.`);

    expect(getFake()['calls']).toEqual([]);

    return;
  });

  it('stops at the database limit and uses the created database on the next run', async () => {
    writeJson(configPath, baseConfig([]));

    Reflect.set(getFake(), 'databaseLimit', 1);

    await expect(runEnable([
      true,
      'laptop',
    ])).rejects.toThrow('your Cloudflare account has reached its database limit');

    Reflect.set(getFake(), 'databaseLimit', 10);

    await runEnable([
      true,
      'laptop',
    ]);

    const createCalls: Tests_Cli_Commands_Database_EnableDatabase_StopsAtTheDatabaseLimitAndUsesTheCreatedDatabaseOnTheNextRun_CreateCalls = getFake()['calls'].filter((call) => call.startsWith('create ') === true);

    expect(createCalls).toEqual([
      `create ${contentName}`,
      `create ${authName}`,
    ]);

    expect(getFake()['worker']['boundIds']).toEqual([
      `id-${contentName}`,
      `id-${authName}`,
    ]);

    return;
  });

  it('stops when the pepper in the env file does not match the auth database', async () => {
    writeJson(configPath, baseConfig([]));

    Reflect.set(getFake(), 'deployMode', 'fail');

    await runEnable([
      true,
      'laptop',
    ]);

    writeFileSync(join(tempDir, '.env'), 'BSL_TOKEN_PEPPER=another-pepper\n', 'utf-8');

    const run: Tests_Cli_Commands_Database_EnableDatabase_StopsWhenThePepperInTheEnvFileDoesNotMatchTheAuthDatabase_Run = runEnable([
      true,
      'laptop',
    ]);

    await expect(run).rejects.toThrow(`This Worker already has a token pepper, and it isn't the one in "${join(tempDir, '.env')}".`);

    return;
  });

  it('waits for another command that holds the Worker lock', async () => {
    writeJson(configPath, baseConfig([]));

    Reflect.set(getFake(), 'deployMode', 'fail');

    await runEnable([
      true,
      'laptop',
    ]);

    query(authName, 'INSERT INTO locks (name, operation_id, expires_at) VALUES (\'worker\', \'other-operation\', unixepoch() + 600)');

    const run: Tests_Cli_Commands_Database_EnableDatabase_WaitsForAnotherCommandThatHoldsTheWorkerLock_Run = runEnable([
      true,
      'laptop',
    ]);

    await expect(run).rejects.toThrow('Another branded-short-links command is changing this Worker. Try again after ');

    return;
  });

  it('explains the Cloudflare daily database limit', async () => {
    writeJson(configPath, baseConfig([]));

    getFake()['failures'].set('INSERT INTO links', 'Exceeded daily D1 free tier row write limit');

    const run: Tests_Cli_Commands_Database_EnableDatabase_ExplainsTheCloudflareDailyDatabaseLimit_Run = runEnable([
      true,
      'laptop',
    ]);

    await expect(run).rejects.toThrow('Cloudflare\'s daily database limit was reached. Try again after ');

    return;
  });

  return;
});

describe('exportDatabase', () => {
  it('writes an owner-only Config-mode file and never overwrites one', async () => {
    writeJson(configPath, baseConfig([]));

    await runEnable([
      true,
      'laptop',
    ]);

    const exportPath: Tests_Cli_Commands_Database_ExportDatabase_WritesAnOwnerOnlyConfigModeFileAndNeverOverwritesOne_ExportPath = join(tempDir, 'exports', 'export.json');

    await getModule().exportDatabase(configPath, exportPath);

    const exported: Tests_Cli_Commands_Database_ExportDatabase_WritesAnOwnerOnlyConfigModeFileAndNeverOverwritesOne_Exported = JSON.parse(readFileSync(exportPath, 'utf-8'));

    expect(statSync(exportPath)['mode'].toString(8).slice(-3)).toBe('600');

    expect(exported['links']).toEqual(baseConfig([])['links']);

    expect(exported['trackers']).toEqual(baseConfig([])['trackers']);

    expect(exported['app_access']).toBeUndefined();

    expect(readOutput()).toContain(`Exported the database to "${exportPath}".`);

    await expect(getModule().exportDatabase(configPath, exportPath)).rejects.toThrow(`"${exportPath}" already exists. Choose another file.`);

    return;
  });

  return;
});

describe('disableDatabase', () => {
  it('writes the databases back to config.json with new keys and deploys in Config mode', async () => {
    writeJson(configPath, baseConfig([{
      username: 'phone',
      access_key: generateAccessKey(),
    }]));

    await runEnable([
      true,
      'laptop',
    ]);

    prompts.inject([true]);

    await getModule().disableDatabase(configPath);

    const config: Tests_Cli_Commands_Database_DisableDatabase_WritesTheDatabasesBackToConfigJsonWithNewKeysAndDeploysInConfigMode_Config = JSON.parse(readConfig());
    const output: Tests_Cli_Commands_Database_DisableDatabase_WritesTheDatabasesBackToConfigJsonWithNewKeysAndDeploysInConfigMode_Output = readOutput();

    const users: Tests_Cli_Commands_Database_DisableDatabase_WritesTheDatabasesBackToConfigJsonWithNewKeysAndDeploysInConfigMode_Users = (config['app_access'] === undefined) ? [] : config['app_access']['users'];

    expect(config['settings']['mode']).toBe('config');

    expect(users.map((user) => user['username'])).toEqual([
      'laptop',
      'phone',
    ]);

    for (const user of users) {
      expect(user['access_key'].startsWith('bsl_')).toBe(true);

      expect((user['replaced_key_hash'] ?? '').startsWith('hmac:')).toBe(true);
    }

    expect(output).toContain('Switching to Config mode removes roles. Every device will need to scan a new QR code.');

    expect(output.lastIndexOf('ACTION NEEDED: SCAN THESE QR CODES NOW')).toBeGreaterThan(output.lastIndexOf('Deploying worker...'));

    expect(getFake()['worker']['boundIds']).toEqual([]);

    expect(query(authName, 'SELECT key FROM meta WHERE key = \'enable_done\'')).toEqual([]);

    expect(query(contentName, 'SELECT value FROM meta WHERE key = \'content_writes_paused\'')).toEqual([{ value: 'disable' }]);

    return;
  });

  it('puts config.json and app edits back when the deploy fails', async () => {
    writeJson(configPath, baseConfig([]));

    await runEnable([
      true,
      'laptop',
    ]);

    const databaseModeConfig: Tests_Cli_Commands_Database_DisableDatabase_PutsConfigJsonAndAppEditsBackWhenTheDeployFails_DatabaseModeConfig = readConfig();

    Reflect.set(getFake(), 'deployMode', 'fail');

    prompts.inject([true]);

    await getModule().disableDatabase(configPath);

    expect(process.exitCode).toBe(1);

    expect(readConfig()).toBe(databaseModeConfig);

    expect(query(contentName, 'SELECT value FROM meta WHERE key = \'content_writes_paused\'')).toEqual([]);

    expect(query(authName, 'SELECT key FROM meta WHERE key = \'enable_done\'')).toHaveLength(1);

    return;
  });

  it('says so when Database mode is off', async () => {
    writeJson(configPath, baseConfig([]));

    const run: Tests_Cli_Commands_Database_DisableDatabase_SaysSoWhenDatabaseModeIsOff_Run = getModule().disableDatabase(configPath);

    await expect(run).rejects.toThrow('Database mode isn\'t on for this Worker.');

    return;
  });

  return;
});

describe('round trip', () => {
  it('keeps links, trackers and settings identical from config to the databases and back', async () => {
    const original: Tests_Cli_Commands_Database_RoundTrip_KeepsLinksTrackersAndSettingsIdenticalFromConfigToTheDatabasesAndBack_Original = baseConfig([]);

    writeJson(configPath, original);

    await runEnable([
      true,
      'laptop',
    ]);

    prompts.inject([true]);

    await getModule().disableDatabase(configPath);

    const config: Tests_Cli_Commands_Database_RoundTrip_KeepsLinksTrackersAndSettingsIdenticalFromConfigToTheDatabasesAndBack_Config = JSON.parse(readConfig());

    expect(config['links']).toEqual(original['links']);

    expect(config['trackers']).toEqual(original['trackers']);

    expect(config['notifiers']).toEqual(original['notifiers']);

    expect(config['settings']).toEqual({
      ...original['settings'],
      mode: 'config',
    });

    return;
  });

  return;
});

describe('deleteDatabases', () => {
  it('refuses while the deployed Worker still uses the databases', async () => {
    writeJson(configPath, baseConfig([]));

    await runEnable([
      true,
      'laptop',
    ]);

    const run: Tests_Cli_Commands_Database_DeleteDatabases_RefusesWhileTheDeployedWorkerStillUsesTheDatabases_Run = getModule().deleteDatabases(configPath);

    await expect(run).rejects.toThrow('This Worker still uses its databases. Run "npx branded-short-links database disable" first, or run "npx branded-short-links deploy" if disable didn\'t finish.');

    expect(getFake()['databases']['size']).toBe(2);

    return;
  });

  it('deletes the content database, then the auth database, after the name is typed', async () => {
    writeJson(configPath, baseConfig([]));

    await runEnable([
      true,
      'laptop',
    ]);

    prompts.inject([true]);

    await getModule().disableDatabase(configPath);

    prompts.inject([workerName]);

    await getModule().deleteDatabases(configPath);

    const deleteCalls: Tests_Cli_Commands_Database_DeleteDatabases_DeletesTheContentDatabaseThenTheAuthDatabaseAfterTheNameIsTyped_DeleteCalls = getFake()['calls'].filter((call) => call.startsWith('delete ') === true);

    expect(deleteCalls).toEqual([
      `delete id-${contentName}`,
      `delete id-${authName}`,
    ]);

    expect(getFake()['databases']['size']).toBe(0);

    await getModule().deleteDatabases(configPath);

    expect(readOutput()).toContain('There are no databases to delete.');

    return;
  });

  it('deletes nothing when the typed name does not match', async () => {
    writeJson(configPath, baseConfig([]));

    await runEnable([
      true,
      'laptop',
    ]);

    prompts.inject([true]);

    await getModule().disableDatabase(configPath);

    prompts.inject(['another-worker']);

    await getModule().deleteDatabases(configPath);

    const output: Tests_Cli_Commands_Database_DeleteDatabases_DeletesNothingWhenTheTypedNameDoesNotMatch_Output = readOutput();

    expect(output).toContain('The name didn\'t match, so nothing was deleted.');

    expect(getFake()['databases']['size']).toBe(2);

    return;
  });

  it('never deletes a database that belongs to something else', async () => {
    writeJson(configPath, baseConfig([]));

    getFake().addDatabase(authName);

    const run: Tests_Cli_Commands_Database_DeleteDatabases_NeverDeletesADatabaseThatBelongsToSomethingElse_Run = getModule().deleteDatabases(configPath);

    await expect(run).rejects.toThrow(`A D1 database named ${authName} already exists and doesn't belong to this Worker.`);

    expect(getFake()['databases']['size']).toBe(1);

    return;
  });

  return;
});

describe('deployDatabaseMode', () => {
  it('applies migrations, checks the pepper and deploys under the lock', async () => {
    writeJson(configPath, baseConfig([]));

    await runEnable([
      true,
      'laptop',
    ]);

    getFake()['calls'].length = 0;

    await getModule().deployDatabaseMode(configPath, 'test-token', false);

    const calls: Tests_Cli_Commands_Database_DeployDatabaseMode_AppliesMigrationsChecksThePepperAndDeploysUnderTheLock_Calls = [...getFake()['calls']];

    expect(calls).toEqual([
      `migrate ${contentName}`,
      `migrate ${authName}`,
      'deploy',
    ]);

    expect(getFake()['worker']['deployments']).toHaveLength(2);

    expect(query(authName, 'SELECT name FROM locks')).toEqual([]);

    return;
  });

  it('never deploys with a pepper that does not match the auth database', async () => {
    writeJson(configPath, baseConfig([]));

    await runEnable([
      true,
      'laptop',
    ]);

    writeFileSync(join(tempDir, '.env'), 'BSL_TOKEN_PEPPER=another-pepper\n', 'utf-8');

    const run: Tests_Cli_Commands_Database_DeployDatabaseMode_NeverDeploysWithAPepperThatDoesNotMatchTheAuthDatabase_Run = getModule().deployDatabaseMode(configPath, 'test-token', false);

    await expect(run).rejects.toThrow(`This Worker already has a token pepper, and it isn't the one in "${join(tempDir, '.env')}".`);

    expect(getFake()['worker']['deployments']).toHaveLength(1);

    expect(query(authName, 'SELECT name FROM locks')).toEqual([]);

    return;
  });

  it('reissues keys whose QR codes an earlier enable never printed', async () => {
    const phoneKey: Tests_Cli_Commands_Database_DeployDatabaseMode_ReissuesKeysWhoseQRCodesAnEarlierEnableNeverPrinted_PhoneKey = generateAccessKey();

    writeJson(configPath, baseConfig([{
      username: 'phone',
      access_key: phoneKey,
    }]));

    await runEnable([
      true,
      'laptop',
    ]);

    // An enable that stopped after the switch leaves the pending list and no enable_done.
    query(authName, 'DELETE FROM meta WHERE key = \'enable_done\'');

    query(authName, 'INSERT INTO meta (key, value) VALUES (\'enable_pending_qr\', \'["phone"]\')');

    const enableOutputLength: Tests_Cli_Commands_Database_DeployDatabaseMode_ReissuesKeysWhoseQRCodesAnEarlierEnableNeverPrinted_EnableOutputLength = readOutput()['length'];

    await getModule().deployDatabaseMode(configPath, 'test-token', false);

    const output: Tests_Cli_Commands_Database_DeployDatabaseMode_ReissuesKeysWhoseQRCodesAnEarlierEnableNeverPrinted_Output = readOutput().slice(enableOutputLength);
    const newKey: Tests_Cli_Commands_Database_DeployDatabaseMode_ReissuesKeysWhoseQRCodesAnEarlierEnableNeverPrinted_NewKey = readPrintedKeys().get('phone') ?? '';

    expect(output.lastIndexOf('ACTION NEEDED: SCAN THESE QR CODES NOW')).toBeGreaterThan(output.lastIndexOf('Deploy complete.'));

    expect(newKey.startsWith('bsl_')).toBe(true);

    expect(newKey).not.toBe(phoneKey);

    expect(await signIn('phone', newKey)).toMatchObject({ status: 200 });

    expect(await signIn('phone', phoneKey)).toMatchObject({ status: 401 });

    expect(query(authName, 'SELECT key_hint FROM tokens WHERE name = \'phone\' AND revoked_at IS NULL')).toEqual([{ key_hint: newKey.slice(-4) }]);

    expect(query(authName, 'SELECT key FROM meta WHERE key = \'enable_pending_qr\'')).toEqual([]);

    expect(query(authName, 'SELECT key FROM meta WHERE key = \'enable_done\'')).toEqual([{ key: 'enable_done' }]);

    expect(query(authName, 'SELECT name FROM locks')).toEqual([]);

    return;
  });

  it('deploys to workers.dev without a base domain and points reissued QR codes there', async () => {
    const phoneKey: Tests_Cli_Commands_Database_DeployDatabaseMode_DeploysToWorkersDevWithoutABaseDomainAndPointsReissuedQRCodesThere_PhoneKey = generateAccessKey();

    writeJson(configPath, baseConfig([{
      username: 'phone',
      access_key: phoneKey,
    }]));

    await runEnable([
      true,
      'laptop',
    ]);

    query(authName, 'DELETE FROM meta WHERE key = \'enable_done\'');

    query(authName, 'INSERT INTO meta (key, value) VALUES (\'enable_pending_qr\', \'["phone"]\')');

    const enabledConfig: Tests_Cli_Commands_Database_DeployDatabaseMode_DeploysToWorkersDevWithoutABaseDomainAndPointsReissuedQRCodesThere_EnabledConfig = JSON.parse(readConfig());

    Reflect.deleteProperty(enabledConfig['settings'], 'base_domain');

    writeJson(configPath, enabledConfig);

    vi.spyOn(CloudflareClient, 'listAccounts').mockResolvedValue([{
      id: 'account-1',
      name: 'Personal',
    }]);

    const subdomainSpy: Tests_Cli_Commands_Database_DeployDatabaseMode_DeploysToWorkersDevWithoutABaseDomainAndPointsReissuedQRCodesThere_SubdomainSpy = vi.spyOn(CloudflareClient, 'getWorkersSubdomain').mockResolvedValue('acme');
    const findZoneSpy: Tests_Cli_Commands_Database_DeployDatabaseMode_DeploysToWorkersDevWithoutABaseDomainAndPointsReissuedQRCodesThere_FindZoneSpy = vi.mocked(CloudflareClient['findZone']);
    const domainsSpy: Tests_Cli_Commands_Database_DeployDatabaseMode_DeploysToWorkersDevWithoutABaseDomainAndPointsReissuedQRCodesThere_DomainsSpy = vi.mocked(CloudflareClient['listWorkerDomains']);

    findZoneSpy.mockClear();

    domainsSpy.mockClear();

    const enableOutputLength: Tests_Cli_Commands_Database_DeployDatabaseMode_DeploysToWorkersDevWithoutABaseDomainAndPointsReissuedQRCodesThere_EnableOutputLength = readOutput()['length'];

    await getModule().deployDatabaseMode(configPath, 'test-token', false);

    const output: Tests_Cli_Commands_Database_DeployDatabaseMode_DeploysToWorkersDevWithoutABaseDomainAndPointsReissuedQRCodesThere_Output = readOutput().slice(enableOutputLength);
    const newKey: Tests_Cli_Commands_Database_DeployDatabaseMode_DeploysToWorkersDevWithoutABaseDomainAndPointsReissuedQRCodesThere_NewKey = readPrintedKeys().get('phone') ?? '';

    expect(findZoneSpy).not.toHaveBeenCalled();

    expect(domainsSpy).not.toHaveBeenCalled();

    expect(subdomainSpy).toHaveBeenCalledWith('test-token', 'account-1');

    expect(readFileSync(join(tempDir, 'wrangler.toml'), 'utf-8')).toContain('workers_dev = true');

    expect(output).toContain('Worker URL: https://test-worker.acme.workers.dev');

    expect(output).toContain(`bsl://add-worker?url=test-worker.acme.workers.dev&username=phone&key=${encodeURIComponent(newKey)}`);

    expect(newKey).not.toBe(phoneKey);

    expect(query(authName, 'SELECT name FROM locks')).toEqual([]);

    return;
  });

  it('leaves pending QR codes alone without a terminal', async () => {
    const phoneKey: Tests_Cli_Commands_Database_DeployDatabaseMode_LeavesPendingQRCodesAloneWithoutATerminal_PhoneKey = generateAccessKey();

    writeJson(configPath, baseConfig([{
      username: 'phone',
      access_key: phoneKey,
    }]));

    await runEnable([
      true,
      'laptop',
    ]);

    query(authName, 'DELETE FROM meta WHERE key = \'enable_done\'');

    query(authName, 'INSERT INTO meta (key, value) VALUES (\'enable_pending_qr\', \'["phone"]\')');

    const enableOutputLength: Tests_Cli_Commands_Database_DeployDatabaseMode_LeavesPendingQRCodesAloneWithoutATerminal_EnableOutputLength = readOutput()['length'];

    Reflect.set(process['stdout'], 'isTTY', false);

    await getModule().deployDatabaseMode(configPath, 'test-token', false);

    const output: Tests_Cli_Commands_Database_DeployDatabaseMode_LeavesPendingQRCodesAloneWithoutATerminal_Output = readOutput().slice(enableOutputLength);

    expect(output).toContain('1 access token still needs its QR code: phone. Run "npx branded-short-links deploy" once on your computer to print it.');

    expect(output).not.toContain('bsl://add-worker');

    expect(await signIn('phone', phoneKey)).toMatchObject({ status: 200 });

    expect(query(authName, 'SELECT key FROM meta WHERE key = \'enable_pending_qr\'')).toEqual([{ key: 'enable_pending_qr' }]);

    return;
  });

  return;
});

describe('restoreDatabase', () => {
  it('rewinds only the content database and leaves every access token working', async () => {
    const phoneKey: Tests_Cli_Commands_Database_RestoreDatabase_RewindsOnlyTheContentDatabaseAndLeavesEveryAccessTokenWorking_PhoneKey = generateAccessKey();

    writeJson(configPath, baseConfig([{
      username: 'phone',
      access_key: phoneKey,
    }]));

    await runEnable([
      true,
      'laptop',
    ]);

    await getModule().addDatabaseToken(configPath, 'tablet', 'editor');

    const keys: Tests_Cli_Commands_Database_RestoreDatabase_RewindsOnlyTheContentDatabaseAndLeavesEveryAccessTokenWorking_Keys = readPrintedKeys();
    const docsRow: Tests_Cli_Commands_Database_RestoreDatabase_RewindsOnlyTheContentDatabaseAndLeavesEveryAccessTokenWorking_DocsRow = query(contentName, 'SELECT id, etag FROM links WHERE shortcode = \'/docs\'')[0] ?? {};

    getFake().takeSnapshot(contentName, '2026-12-06T09:00:00Z');

    query(contentName, 'UPDATE links SET redirect_url = \'https://example.com/changed\' WHERE shortcode = \'/docs\'');
    query(contentName, 'DELETE FROM links WHERE shortcode = \'/blog/latest\'');

    prompts.inject([true]);

    await getModule().restoreDatabase(configPath, {
      at: '2026-12-06T09:00:00Z',
      cancel: false,
    });

    const staleEdit: Tests_Cli_Commands_Database_RestoreDatabase_RewindsOnlyTheContentDatabaseAndLeavesEveryAccessTokenWorking_StaleEdit = await getFake().request(`/__bsl/v2/links/${String(docsRow['id'])}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Basic ${btoa(`laptop:${keys.get('laptop') ?? ''}`)}`,
        'Content-Type': 'application/json',
        'If-Match': `"${String(docsRow['etag'])}"`,
      },
      body: JSON.stringify({ redirect_url: 'https://example.com/stale' }),
    });

    expect(query(contentName, 'SELECT shortcode, redirect_url FROM links ORDER BY shortcode')).toEqual([
      {
        shortcode: '/blog/latest',
        redirect_url: 'https://example.com/blog',
      },
      {
        shortcode: '/docs',
        redirect_url: 'https://example.com/docs',
      },
    ]);

    expect(await signIn('phone', phoneKey)).toMatchObject({ status: 200 });

    expect(await signIn('laptop', keys.get('laptop') ?? '')).toMatchObject({ status: 200 });

    expect(await signIn('tablet', keys.get('tablet') ?? '')).toMatchObject({
      status: 200,
      body: { role: 'editor' },
    });

    expect(staleEdit['status']).toBe(412);

    expect(query(contentName, 'SELECT key FROM meta WHERE key IN (\'content_writes_paused\', \'restored_for\', \'restore_generation\') ORDER BY key')).toEqual([
      { key: 'restore_generation' },
      { key: 'restored_for' },
    ]);

    expect(query(authName, 'SELECT key FROM meta WHERE key = \'restore_pending\'')).toEqual([]);

    expect(query(authName, 'SELECT name FROM locks')).toEqual([]);

    expect(readOutput()).toContain('Links, trackers and settings are back to ');

    expect(readOutput()).not.toContain('ACTION NEEDED');

    return;
  });

  it('writes a new restore generation before either fence is cleared, and a re-run finishes', async () => {
    writeJson(configPath, baseConfig([]));

    await runEnable([
      true,
      'laptop',
    ]);

    getFake().takeSnapshot(contentName, '2026-12-06T09:00:00Z');

    getFake()['failures'].set(`migrate ${contentName}`, 'Applying the migrations failed.');

    prompts.inject([true]);

    const firstRun: Tests_Cli_Commands_Database_RestoreDatabase_WritesANewRestoreGenerationBeforeEitherFenceIsClearedAndAReRunFinishes_FirstRun = getModule().restoreDatabase(configPath, {
      at: '2026-12-06T09:00:00Z',
      cancel: false,
    });

    await expect(firstRun).rejects.toThrow('Applying the migrations failed.');

    expect(query(contentName, 'SELECT key, value FROM meta WHERE key = \'content_writes_paused\'')).toEqual([{
      key: 'content_writes_paused',
      value: 'restore',
    }]);

    expect(query(contentName, 'SELECT key FROM meta WHERE key IN (\'restored_for\', \'restore_generation\') ORDER BY key')).toHaveLength(2);

    expect(query(authName, 'SELECT key FROM meta WHERE key = \'restore_pending\'')).toHaveLength(1);

    getFake()['calls'].length = 0;

    await getModule().restoreDatabase(configPath, {
      at: undefined,
      cancel: false,
    });

    expect(getFake()['calls']).toEqual([`migrate ${contentName}`]);

    expect(query(contentName, 'SELECT key FROM meta WHERE key = \'content_writes_paused\'')).toEqual([]);

    expect(query(authName, 'SELECT key FROM meta WHERE key = \'restore_pending\'')).toEqual([]);

    return;
  });

  it('asks before rewinding again when it cannot tell whether the rewind ran', async () => {
    writeJson(configPath, baseConfig([]));

    await runEnable([
      true,
      'laptop',
    ]);

    getFake().takeSnapshot(contentName, '2026-12-06T09:00:00Z');

    Reflect.set(getFake(), 'timeTravelMode', 'uncertain');

    prompts.inject([true]);

    await getModule().restoreDatabase(configPath, {
      at: '2026-12-06T09:00:00Z',
      cancel: false,
    });

    expect(process.exitCode).toBe(1);

    expect(readOutput()).toContain('Couldn\'t confirm the restore. Run the same command again to finish it.');

    expect(query(authName, 'SELECT key FROM meta WHERE key = \'restore_pending\'')).toHaveLength(1);

    Reflect.set(getFake(), 'timeTravelMode', 'success');
    getFake()['calls'].length = 0;
    prompts.inject([false]);

    await getModule().restoreDatabase(configPath, {
      at: undefined,
      cancel: false,
    });

    const declinedCalls: Tests_Cli_Commands_Database_RestoreDatabase_AsksBeforeRewindingAgainWhenItCannotTellWhetherTheRewindRan_DeclinedCalls = [...getFake()['calls']];

    expect(declinedCalls).toEqual([]);

    expect(readOutput()).toContain('got no answer, and Cloudflare can\'t tell whether it will still finish. If it finishes later, it rewinds links, trackers and settings to ');

    expect(readOutput()).toContain('A restore to ');

    expect(readOutput()).toContain('The restore is still pending, so changes can\'t be saved in the app. Run the same command again to finish it, or run "npx branded-short-links database restore --cancel" to keep links, trackers and settings as they are now.');

    expect(query(authName, 'SELECT key FROM meta WHERE key = \'restore_pending\'')).toHaveLength(1);

    // Yes to restoring again, then Yes to opening edits while the first request could still land.
    prompts.inject([
      true,
      true,
    ]);

    await getModule().restoreDatabase(configPath, {
      at: undefined,
      cancel: false,
    });

    expect(getFake()['calls']).toEqual([
      `restore id-${contentName}`,
      `migrate ${contentName}`,
    ]);

    expect(readOutput().split('got no answer, and Cloudflare can\'t tell whether it will still finish.')).toHaveLength(4);

    expect(query(authName, 'SELECT key FROM meta WHERE key = \'restore_pending\'')).toEqual([]);

    return;
  });

  it('cancels a pending restore without rewinding', async () => {
    writeJson(configPath, baseConfig([]));

    await runEnable([
      true,
      'laptop',
    ]);

    getFake().takeSnapshot(contentName, '2026-12-06T09:00:00Z');

    Reflect.set(getFake(), 'timeTravelMode', 'uncertain');

    prompts.inject([true]);

    await getModule().restoreDatabase(configPath, {
      at: '2026-12-06T09:00:00Z',
      cancel: false,
    });

    getFake()['calls'].length = 0;
    prompts.inject([true]);

    await getModule().restoreDatabase(configPath, {
      at: undefined,
      cancel: true,
    });

    const cancelCalls: Tests_Cli_Commands_Database_RestoreDatabase_CancelsAPendingRestoreWithoutRewinding_CancelCalls = [...getFake()['calls']];

    expect(cancelCalls).toEqual([`migrate ${contentName}`]);

    expect(readOutput()).toContain('The restore was cancelled. Links, trackers and settings stay as they are now.');

    expect(query(contentName, 'SELECT key FROM meta WHERE key = \'content_writes_paused\'')).toEqual([]);

    expect(query(authName, 'SELECT key FROM meta WHERE key = \'restore_pending\'')).toEqual([]);

    return;
  });

  it('clears both fences when Cloudflare refuses the restore', async () => {
    writeJson(configPath, baseConfig([]));

    await runEnable([
      true,
      'laptop',
    ]);

    Reflect.set(getFake(), 'timeTravelMode', 'rejected');

    prompts.inject([true]);

    const run: Tests_Cli_Commands_Database_RestoreDatabase_ClearsBothFencesWhenCloudflareRefusesTheRestore_Run = getModule().restoreDatabase(configPath, {
      at: '2026-12-06T09:00:00Z',
      cancel: false,
    });

    await expect(run).rejects.toThrow('Timestamp is outside the Time Travel window.');

    expect(query(contentName, 'SELECT key FROM meta WHERE key = \'content_writes_paused\'')).toEqual([]);

    expect(query(authName, 'SELECT key FROM meta WHERE key = \'restore_pending\'')).toEqual([]);

    return;
  });

  it('stops before the rewind when the lock expired during the question', async () => {
    writeJson(configPath, baseConfig([]));

    await runEnable([
      true,
      'laptop',
    ]);

    getFake().takeSnapshot(contentName, '2026-12-06T09:00:00Z');

    // The person took longer than the lock lasts to answer.
    getFake()['beforeBatch'].set('restore_pending', expireLock);

    getFake()['calls'].length = 0;
    prompts.inject([true]);

    const run: Tests_Cli_Commands_Database_RestoreDatabase_StopsBeforeTheRewindWhenTheLockExpiredDuringTheQuestion_Run = getModule().restoreDatabase(configPath, {
      at: '2026-12-06T09:00:00Z',
      cancel: false,
    });

    await expect(run).rejects.toThrow('Another change took over. Run the command again.');

    expect(getFake()['calls']).toEqual([]);

    expect(query(authName, 'SELECT key FROM meta WHERE key = \'restore_pending\'')).toEqual([]);

    expect(query(contentName, 'SELECT key FROM meta WHERE key = \'content_writes_paused\'')).toEqual([]);

    return;
  });

  it('writes a fresh restore generation when it cancels after a rewind whose next batch failed', async () => {
    writeJson(configPath, baseConfig([]));

    await runEnable([
      true,
      'laptop',
    ]);

    const keys: Tests_Cli_Commands_Database_RestoreDatabase_WritesAFreshRestoreGenerationWhenItCancelsAfterARewindWhoseNextBatchFailed_Keys = readPrintedKeys();
    const docsRow: Tests_Cli_Commands_Database_RestoreDatabase_WritesAFreshRestoreGenerationWhenItCancelsAfterARewindWhoseNextBatchFailed_DocsRow = query(contentName, 'SELECT id, etag FROM links WHERE shortcode = \'/docs\'')[0] ?? {};

    getFake().takeSnapshot(contentName, '2026-12-06T09:00:00Z');

    getFake()['failures'].set('restored_for', 'D1 is unavailable.');

    prompts.inject([true]);

    await getModule().restoreDatabase(configPath, {
      at: '2026-12-06T09:00:00Z',
      cancel: false,
    });

    expect(process.exitCode).toBe(1);

    const rewoundGeneration: Tests_Cli_Commands_Database_RestoreDatabase_WritesAFreshRestoreGenerationWhenItCancelsAfterARewindWhoseNextBatchFailed_RewoundGeneration = query(contentName, 'SELECT value FROM meta WHERE key = \'restore_generation\'');

    getFake()['failures'].clear();

    // The rewind landed, so cancelling needs no question.
    await getModule().restoreDatabase(configPath, {
      at: undefined,
      cancel: true,
    });

    const staleEdit: Tests_Cli_Commands_Database_RestoreDatabase_WritesAFreshRestoreGenerationWhenItCancelsAfterARewindWhoseNextBatchFailed_StaleEdit = await getFake().request(`/__bsl/v2/links/${String(docsRow['id'])}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Basic ${btoa(`laptop:${keys.get('laptop') ?? ''}`)}`,
        'Content-Type': 'application/json',
        'If-Match': `"${String(docsRow['etag'])}"`,
      },
      body: JSON.stringify({ redirect_url: 'https://example.com/stale' }),
    });

    expect(query(contentName, 'SELECT value FROM meta WHERE key = \'restore_generation\'')).toHaveLength(1);

    expect(query(contentName, 'SELECT value FROM meta WHERE key = \'restore_generation\'')).not.toEqual(rewoundGeneration);

    expect(staleEdit['status']).toBe(412);

    expect(query(authName, 'SELECT key FROM meta WHERE key = \'restore_pending\'')).toEqual([]);

    return;
  });

  it('keeps edits refused while an unanswered rewind could still finish', async () => {
    writeJson(configPath, baseConfig([]));

    await runEnable([
      true,
      'laptop',
    ]);

    getFake().takeSnapshot(contentName, '2026-12-06T09:00:00Z');

    Reflect.set(getFake(), 'timeTravelMode', 'uncertain');

    prompts.inject([true]);

    await getModule().restoreDatabase(configPath, {
      at: '2026-12-06T09:00:00Z',
      cancel: false,
    });

    Reflect.set(getFake(), 'timeTravelMode', 'success');
    getFake()['calls'].length = 0;

    // Even a day later, nothing proves the request can no longer finish.
    query(authName, 'UPDATE meta SET value = json_set(value, \'$.sentAt\', unixepoch() - 86400) WHERE key = \'restore_rewind_sent\'');

    prompts.inject([false]);

    await getModule().restoreDatabase(configPath, {
      at: undefined,
      cancel: true,
    });

    prompts.inject([false]);

    await getModule().restoreDatabase(configPath, {
      at: undefined,
      cancel: false,
    });

    const waitingCalls: Tests_Cli_Commands_Database_RestoreDatabase_KeepsEditsRefusedWhileAnUnansweredRewindCouldStillFinish_WaitingCalls = [...getFake()['calls']];

    expect(waitingCalls).toEqual([]);

    expect(readOutput().split('got no answer, and Cloudflare can\'t tell whether it will still finish.')).toHaveLength(3);

    expect(query(authName, 'SELECT key FROM meta WHERE key = \'restore_pending\'')).toHaveLength(1);

    expect(query(contentName, 'SELECT value FROM meta WHERE key = \'content_writes_paused\'')).toEqual([{ value: 'restore' }]);

    prompts.inject([true]);

    await getModule().restoreDatabase(configPath, {
      at: undefined,
      cancel: true,
    });

    expect(query(authName, 'SELECT key FROM meta WHERE key IN (\'restore_pending\', \'restore_rewind_sent\')')).toEqual([]);

    expect(query(contentName, 'SELECT key FROM meta WHERE key = \'content_writes_paused\'')).toEqual([]);

    return;
  });

  it('stays paused when an earlier unanswered rewind lands after an unanswered retry', async () => {
    writeJson(configPath, baseConfig([]));

    await runEnable([
      true,
      'laptop',
    ]);

    getFake().takeSnapshot(contentName, '2026-12-06T09:00:00Z');

    Reflect.set(getFake(), 'timeTravelMode', 'uncertain');

    prompts.inject([true]);

    await getModule().restoreDatabase(configPath, {
      at: '2026-12-06T09:00:00Z',
      cancel: false,
    });

    prompts.inject([true]);

    await getModule().restoreDatabase(configPath, {
      at: undefined,
      cancel: false,
    });

    // The first request lands late and rewinds the data, erasing both markers.
    query(contentName, 'DELETE FROM meta WHERE key LIKE \'rewind_probe%\' RETURNING key');

    getFake()['calls'].length = 0;
    prompts.inject([false]);

    await getModule().restoreDatabase(configPath, {
      at: undefined,
      cancel: false,
    });

    const retryCalls: Tests_Cli_Commands_Database_RestoreDatabase_StaysPausedWhenAnEarlierUnansweredRewindLandsAfterAnUnansweredRetry_RetryCalls = [...getFake()['calls']];

    expect(retryCalls).toEqual([]);

    expect(readOutput()).toContain('The restore is still pending, so changes can\'t be saved in the app.');

    expect(query(authName, 'SELECT key FROM meta WHERE key = \'restore_pending\'')).toHaveLength(1);

    expect(query(contentName, 'SELECT value FROM meta WHERE key = \'content_writes_paused\'')).toEqual([{ value: 'restore' }]);

    prompts.inject([false]);

    await getModule().restoreDatabase(configPath, {
      at: undefined,
      cancel: true,
    });

    expect(query(authName, 'SELECT key FROM meta WHERE key = \'restore_pending\'')).toHaveLength(1);

    return;
  });

  it('stays paused when a retry is refused while an earlier rewind got no answer', async () => {
    writeJson(configPath, baseConfig([]));

    await runEnable([
      true,
      'laptop',
    ]);

    getFake().takeSnapshot(contentName, '2026-12-06T09:00:00Z');

    Reflect.set(getFake(), 'timeTravelMode', 'uncertain');

    prompts.inject([true]);

    await getModule().restoreDatabase(configPath, {
      at: '2026-12-06T09:00:00Z',
      cancel: false,
    });

    Reflect.set(getFake(), 'timeTravelMode', 'rejected');

    prompts.inject([true]);

    const refused: Tests_Cli_Commands_Database_RestoreDatabase_StaysPausedWhenARetryIsRefusedWhileAnEarlierRewindGotNoAnswer_Refused = getModule().restoreDatabase(configPath, {
      at: undefined,
      cancel: false,
    });

    await expect(refused).rejects.toThrow('Timestamp is outside the Time Travel window.');

    expect(query(authName, 'SELECT key FROM meta WHERE key = \'restore_pending\'')).toHaveLength(1);

    expect(query(contentName, 'SELECT value FROM meta WHERE key = \'content_writes_paused\'')).toEqual([{ value: 'restore' }]);

    // The refused retry settled only itself, so cancelling still asks about the first request.
    prompts.inject([false]);

    await getModule().restoreDatabase(configPath, {
      at: undefined,
      cancel: true,
    });

    expect(readOutput()).toContain('got no answer, and Cloudflare can\'t tell whether it will still finish.');

    expect(query(authName, 'SELECT key FROM meta WHERE key = \'restore_pending\'')).toHaveLength(1);

    return;
  });

  it('finishes without asking when the unanswered rewind already landed', async () => {
    writeJson(configPath, baseConfig([]));

    await runEnable([
      true,
      'laptop',
    ]);

    getFake().takeSnapshot(contentName, '2026-12-06T09:00:00Z');

    Reflect.set(getFake(), 'timeTravelMode', 'uncertain-applied');

    prompts.inject([true]);

    await getModule().restoreDatabase(configPath, {
      at: '2026-12-06T09:00:00Z',
      cancel: false,
    });

    Reflect.set(getFake(), 'timeTravelMode', 'success');
    getFake()['calls'].length = 0;
    process.exitCode = undefined;

    await getModule().restoreDatabase(configPath, {
      at: undefined,
      cancel: false,
    });

    const landedCalls: Tests_Cli_Commands_Database_RestoreDatabase_FinishesWithoutAskingWhenTheUnansweredRewindAlreadyLanded_LandedCalls = [...getFake()['calls']];

    expect(landedCalls).toEqual([`migrate ${contentName}`]);

    expect(process.exitCode).toBeUndefined();

    expect(readOutput()).not.toContain('got no answer');

    expect(readOutput()).toContain('Links, trackers and settings are back to ');

    expect(query(contentName, 'SELECT key FROM meta WHERE key IN (\'restored_for\', \'restore_generation\') ORDER BY key')).toHaveLength(2);

    expect(query(authName, 'SELECT key FROM meta WHERE key IN (\'restore_pending\', \'restore_rewind_sent\')')).toEqual([]);

    return;
  });

  it('asks first and changes nothing when the answer is No', async () => {
    writeJson(configPath, baseConfig([]));

    await runEnable([
      true,
      'laptop',
    ]);

    getFake()['calls'].length = 0;
    prompts.inject([false]);

    await getModule().restoreDatabase(configPath, {
      at: '2026-12-06T09:00:00Z',
      cancel: false,
    });

    const calls: Tests_Cli_Commands_Database_RestoreDatabase_AsksFirstAndChangesNothingWhenTheAnswerIsNo_Calls = [...getFake()['calls']];

    expect(calls).toEqual([]);

    expect(readOutput()).toContain('App access isn\'t affected.');

    expect(query(authName, 'SELECT key FROM meta WHERE key = \'restore_pending\'')).toEqual([]);

    return;
  });

  return;
});

describe('rotateDatabasePepper', () => {
  it('replaces every token with one new Admin and a new pepper', async () => {
    const phoneKey: Tests_Cli_Commands_Database_RotateDatabasePepper_ReplacesEveryTokenWithOneNewAdminAndANewPepper_PhoneKey = generateAccessKey();

    writeJson(configPath, baseConfig([{
      username: 'phone',
      access_key: phoneKey,
    }]));

    await runEnable([
      true,
      'laptop',
    ]);

    const oldPepper: Tests_Cli_Commands_Database_RotateDatabasePepper_ReplacesEveryTokenWithOneNewAdminAndANewPepper_OldPepper = process.env['BSL_TOKEN_PEPPER'] ?? '';

    prompts.inject([
      true,
      'desk',
    ]);

    await getModule().rotateDatabasePepper(configPath);

    const newPepper: Tests_Cli_Commands_Database_RotateDatabasePepper_ReplacesEveryTokenWithOneNewAdminAndANewPepper_NewPepper = process.env['BSL_TOKEN_PEPPER'] ?? '';
    const output: Tests_Cli_Commands_Database_RotateDatabasePepper_ReplacesEveryTokenWithOneNewAdminAndANewPepper_Output = readOutput();

    expect(newPepper).not.toBe(oldPepper);

    expect(readFileSync(join(tempDir, '.env'), 'utf-8')).toContain(`BSL_TOKEN_PEPPER=${newPepper}`);

    expect(getFake()['worker']['secrets'].get('BSL_TOKEN_PEPPER')).toBe(newPepper);

    expect(query(authName, 'SELECT value FROM meta WHERE key = \'pepper_check\'')).toEqual([{ value: createHmac('sha256', newPepper).update('bsl-pepper-check').digest('hex') }]);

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

    expect(await signIn('desk', readPrintedKeys().get('desk') ?? '')).toMatchObject({ status: 200 });

    expect(query(authName, 'SELECT name, key_hint FROM tokens ORDER BY name')).toEqual([
      {
        name: 'build-box',
        key_hint: String(JSON.parse(readConfig())['cli_access']['key']).slice(-4),
      },
      {
        name: 'desk',
        key_hint: (readPrintedKeys().get('desk') ?? '').slice(-4),
      },
    ]);

    expect(await signIn('phone', phoneKey)).toMatchObject({
      status: 401,
      body: { reason: 'invalid_credentials' },
    });

    expect(output).toContain('Every app signed in to this Worker will lose access, including this one\'s other devices.');

    expect(output.indexOf('ACTION NEEDED: SCAN THIS QR CODE NOW')).toBeGreaterThan(output.indexOf('Checking the new Admin token… done.'));

    expect(output.trimEnd().endsWith('Missed one? Run "npx branded-short-links access qr <name>" to get its QR code again.')).toBe(true);

    expect(query(contentName, 'SELECT shortcode FROM links ORDER BY shortcode')).toHaveLength(2);

    expect(query(authName, 'SELECT name FROM locks')).toEqual([]);

    return;
  });

  it('labels the QR code when the new Admin token cannot be checked yet', async () => {
    writeJson(configPath, baseConfig([]));

    await runEnable([
      true,
      'laptop',
    ]);

    Reflect.set(getFake(), 'sessionFailures', 99);

    prompts.inject([
      true,
      'desk',
    ]);

    await getModule().rotateDatabasePepper(configPath);

    const output: Tests_Cli_Commands_Database_RotateDatabasePepper_LabelsTheQRCodeWhenTheNewAdminTokenCannotBeCheckedYet_Output = readOutput();

    expect(getFake()['waits']).toEqual([
      2000,
      4000,
      8000,
      16000,
      30000,
    ]);

    expect(output.trimEnd().endsWith('This Admin token couldn\'t be checked yet. If it still doesn\'t work in a minute, run the same command again.')).toBe(true);

    expect(output).not.toContain('Missed one?');

    return;
  });

  it('finishes when the token batch was saved but its answer was lost', async () => {
    writeJson(configPath, baseConfig([]));

    await runEnable([
      true,
      'laptop',
    ]);

    getFake()['lostAnswers'].add('DELETE FROM tokens');

    prompts.inject([
      true,
      'desk',
    ]);

    await getModule().rotateDatabasePepper(configPath);

    const newPepper: Tests_Cli_Commands_Database_RotateDatabasePepper_FinishesWhenTheTokenBatchWasSavedButItsAnswerWasLost_NewPepper = process.env['BSL_TOKEN_PEPPER'] ?? '';

    expect(getFake()['worker']['secrets'].get('BSL_TOKEN_PEPPER')).toBe(newPepper);

    expect(readOutput()).toContain('Uploading a new key secret… done.');

    return;
  });

  it('keeps the new pepper and says so when the token batch outcome is unknown', async () => {
    writeJson(configPath, baseConfig([]));

    await runEnable([
      true,
      'laptop',
    ]);

    const oldPepper: Tests_Cli_Commands_Database_RotateDatabasePepper_KeepsTheNewPepperAndSaysSoWhenTheTokenBatchOutcomeIsUnknown_OldPepper = process.env['BSL_TOKEN_PEPPER'] ?? '';

    getFake()['lostAnswers'].add('DELETE FROM tokens');

    getFake()['beforeBatch'].set('DELETE FROM tokens', failMetaReads);

    prompts.inject([
      true,
      'desk',
    ]);

    await expect(getModule().rotateDatabasePepper(configPath)).rejects.toThrow('Couldn\'t confirm whether the access tokens were replaced, so old access keys may no longer work. Run the same command again to finish.');

    expect(process.env['BSL_TOKEN_PEPPER']).not.toBe(oldPepper);

    return;
  });

  it('puts the old pepper back when the lost token batch lands after the read-back', async () => {
    writeJson(configPath, baseConfig([]));

    await runEnable([
      true,
      'laptop',
    ]);

    const oldPepper: Tests_Cli_Commands_Database_RotateDatabasePepper_PutsTheOldPepperBackWhenTheLostTokenBatchLandsAfterTheReadBack_OldPepper = process.env['BSL_TOKEN_PEPPER'] ?? '';

    getFake()['delayedWrites'].add('DELETE FROM tokens');

    prompts.inject([
      true,
      'desk',
    ]);

    await expect(getModule().rotateDatabasePepper(configPath)).rejects.toThrow('The pepper change didn\'t finish, and nothing changed on the Worker. Old access keys still work.');

    expect(process.env['BSL_TOKEN_PEPPER']).toBe(oldPepper);

    expect(query(authName, 'SELECT name FROM tokens WHERE revoked_at IS NULL AND name = \'laptop\'')).toEqual([{ name: 'laptop' }]);

    expect(query(authName, 'SELECT name FROM tokens WHERE name = \'desk\'')).toEqual([]);

    return;
  });

  it('says nothing changed when the token batch fails', async () => {
    const phoneKey: Tests_Cli_Commands_Database_RotateDatabasePepper_SaysNothingChangedWhenTheTokenBatchFails_PhoneKey = generateAccessKey();

    writeJson(configPath, baseConfig([{
      username: 'phone',
      access_key: phoneKey,
    }]));

    await runEnable([
      true,
      'laptop',
    ]);

    const oldPepper: Tests_Cli_Commands_Database_RotateDatabasePepper_SaysNothingChangedWhenTheTokenBatchFails_OldPepper = process.env['BSL_TOKEN_PEPPER'] ?? '';

    getFake()['failures'].set('DELETE FROM tokens', 'D1_ERROR: network connection lost');

    prompts.inject([
      true,
      'desk',
    ]);

    await expect(getModule().rotateDatabasePepper(configPath)).rejects.toThrow('The pepper change didn\'t finish, and nothing changed on the Worker. Old access keys still work.');

    getFake()['failures'].clear();

    // The .env pepper goes back too, so this computer still matches the Worker.
    expect(process.env['BSL_TOKEN_PEPPER']).toBe(oldPepper);

    expect(await signIn('phone', phoneKey)).toMatchObject({ status: 200 });

    return;
  });

  it('says to deploy first when the auth database has no key_hint column yet', async () => {
    const phoneKey: Tests_Cli_Commands_Database_RotateDatabasePepper_SaysToDeployFirstWhenTheAuthDatabaseHasNoKeyHintColumnYet_PhoneKey = generateAccessKey();

    writeJson(configPath, baseConfig([{
      username: 'phone',
      access_key: phoneKey,
    }]));

    await runEnable([
      true,
      'laptop',
    ]);

    const oldPepper: Tests_Cli_Commands_Database_RotateDatabasePepper_SaysToDeployFirstWhenTheAuthDatabaseHasNoKeyHintColumnYet_OldPepper = process.env['BSL_TOKEN_PEPPER'] ?? '';
    const configBefore: Tests_Cli_Commands_Database_RotateDatabasePepper_SaysToDeployFirstWhenTheAuthDatabaseHasNoKeyHintColumnYet_ConfigBefore = readConfig();

    // A database that bsl deploy has not updated rejects the new column, so the whole batch fails.
    getFake()['failures'].set('NULLIF(?6, \'\')', 'D1_ERROR: table tokens has no column named key_hint: SQLITE_ERROR');

    prompts.inject([
      true,
      'desk',
    ]);

    await expect(getModule().rotateDatabasePepper(configPath)).rejects.toThrow('This Worker\'s database needs an update. Run "npx branded-short-links deploy".');

    getFake()['failures'].clear();

    expect(process.env['BSL_TOKEN_PEPPER']).toBe(oldPepper);

    expect(readConfig()).toBe(configBefore);

    expect(await signIn('phone', phoneKey)).toMatchObject({ status: 200 });

    return;
  });

  it('says no key works when the new pepper cannot be uploaded', async () => {
    writeJson(configPath, baseConfig([]));

    await runEnable([
      true,
      'laptop',
    ]);

    vi.mocked(CloudflareClient['putWorkerSecret']).mockRejectedValueOnce(new Error('fetch failed'));

    prompts.inject([
      true,
      'desk',
    ]);

    const run: Tests_Cli_Commands_Database_RotateDatabasePepper_SaysNoKeyWorksWhenTheNewPepperCannotBeUploaded_Run = getModule().rotateDatabasePepper(configPath);

    await expect(run).rejects.toThrow('The new pepper couldn\'t be uploaded, so no access key works right now. Run the same command again.');

    return;
  });

  it('stops when another change took over during the upload', async () => {
    writeJson(configPath, baseConfig([]));

    await runEnable([
      true,
      'laptop',
    ]);

    vi.mocked(CloudflareClient['putWorkerSecret']).mockImplementationOnce(async () => {
      query(authName, 'UPDATE locks SET operation_id = \'other-operation\'');

      return 'saved';
    });

    prompts.inject([
      true,
      'desk',
    ]);

    const run: Tests_Cli_Commands_Database_RotateDatabasePepper_StopsWhenAnotherChangeTookOverDuringTheUpload_Run = getModule().rotateDatabasePepper(configPath);

    await expect(run).rejects.toThrow('Another change took over. Run the command again.');

    return;
  });

  return;
});

describe('database access tokens', () => {
  it('adds a token with a role and prints only its QR code', async () => {
    writeJson(configPath, baseConfig([]));

    await runEnable([
      true,
      'laptop',
    ]);

    await getModule().addDatabaseToken(configPath, 'tablet', 'editor');

    const tabletKey: Tests_Cli_Commands_Database_DatabaseAccessTokens_AddsATokenWithARoleAndPrintsOnlyItsQRCode_TabletKey = readPrintedKeys().get('tablet') ?? '';

    expect(await signIn('tablet', tabletKey)).toMatchObject({
      status: 200,
      body: { role: 'editor' },
    });

    expect(query(authName, 'SELECT key_hint FROM tokens WHERE name = \'tablet\'')).toEqual([{ key_hint: tabletKey.slice(-4) }]);

    expect(readOutput()).toContain('Open Branded Short Links on every device that uses tablet and scan this QR code.');

    expect(readOutput()).not.toContain('ACTION NEEDED');

    expect(query(authName, 'SELECT name FROM locks')).toEqual([]);

    return;
  });

  it('refuses a name that is already in use', async () => {
    writeJson(configPath, baseConfig([]));

    await runEnable([
      true,
      'laptop',
    ]);

    const run: Tests_Cli_Commands_Database_DatabaseAccessTokens_RefusesANameThatIsAlreadyInUse_Run = getModule().addDatabaseToken(configPath, 'laptop', 'viewer');

    await expect(run).rejects.toThrow('Access token "laptop" already exists.');

    return;
  });

  it('rotates a key so the old one gets the generic error', async () => {
    const phoneKey: Tests_Cli_Commands_Database_DatabaseAccessTokens_RotatesAKeySoTheOldOneGetsTheGenericError_PhoneKey = generateAccessKey();

    writeJson(configPath, baseConfig([{
      username: 'phone',
      access_key: phoneKey,
    }]));

    await runEnable([
      true,
      'laptop',
    ]);

    await getModule().rotateDatabaseToken(configPath, 'phone');

    expect(await signIn('phone', readPrintedKeys().get('phone') ?? '')).toMatchObject({
      status: 200,
      body: { role: 'viewer' },
    });

    expect(query(authName, 'SELECT key_hint FROM tokens WHERE name = \'phone\' AND revoked_at IS NULL')).toEqual([{ key_hint: (readPrintedKeys().get('phone') ?? '').slice(-4) }]);

    expect(await signIn('phone', phoneKey)).toMatchObject({
      status: 401,
      body: { reason: 'invalid_credentials' },
    });

    return;
  });

  it('asks before the QR command issues a new key', async () => {
    const phoneKey: Tests_Cli_Commands_Database_DatabaseAccessTokens_AsksBeforeTheQRCommandIssuesANewKey_PhoneKey = generateAccessKey();

    writeJson(configPath, baseConfig([{
      username: 'phone',
      access_key: phoneKey,
    }]));

    await runEnable([
      true,
      'laptop',
    ]);

    prompts.inject([false]);

    await getModule().showDatabaseTokenQr(configPath, 'phone');

    expect(await signIn('phone', phoneKey)).toMatchObject({ status: 200 });

    prompts.inject([true]);

    await getModule().showDatabaseTokenQr(configPath, 'phone');

    expect(await signIn('phone', readPrintedKeys().get('phone') ?? '')).toMatchObject({ status: 200 });

    expect(await signIn('phone', phoneKey)).toMatchObject({ status: 401 });

    return;
  });

  it('removes a token', async () => {
    const phoneKey: Tests_Cli_Commands_Database_DatabaseAccessTokens_RemovesAToken_PhoneKey = generateAccessKey();

    writeJson(configPath, baseConfig([{
      username: 'phone',
      access_key: phoneKey,
    }]));

    await runEnable([
      true,
      'laptop',
    ]);

    await getModule().removeDatabaseToken(configPath, 'phone');

    expect(await signIn('phone', phoneKey)).toMatchObject({
      status: 401,
      body: { reason: 'invalid_credentials' },
    });

    expect(query(authName, 'SELECT name FROM tokens WHERE revoked_at IS NULL ORDER BY name')).toEqual([
      { name: 'build-box' },
      { name: 'laptop' },
    ]);

    return;
  });

  it('waits for the Worker lock and checks the pepper', async () => {
    writeJson(configPath, baseConfig([]));

    await runEnable([
      true,
      'laptop',
    ]);

    query(authName, 'INSERT INTO locks (name, operation_id, expires_at) VALUES (\'worker\', \'other-operation\', unixepoch() + 600)');

    const lockedRun: Tests_Cli_Commands_Database_DatabaseAccessTokens_WaitsForTheWorkerLockAndChecksThePepper_LockedRun = getModule().addDatabaseToken(configPath, 'tablet', 'viewer');

    await expect(lockedRun).rejects.toThrow('Another branded-short-links command is changing this Worker. Try again after ');

    query(authName, 'DELETE FROM locks');

    writeFileSync(join(tempDir, '.env'), 'BSL_TOKEN_PEPPER=another-pepper\n', 'utf-8');

    await expect(getModule().addDatabaseToken(configPath, 'tablet', 'viewer')).rejects.toThrow(`This Worker already has a token pepper, and it isn't the one in "${join(tempDir, '.env')}".`);

    return;
  });

  return;
});

describe('deploy in Config mode', () => {
  it('replaces short keys after asking, deploys, and prints the QR codes last', async () => {
    const oldKey: Tests_Cli_Commands_Database_DeployInConfigMode_ReplacesShortKeysAfterAskingDeploysAndPrintsTheQRCodesLast_OldKey = 'abandon-ability-able-about-above';

    writeJson(configPath, baseConfig([{
      username: 'phone',
      access_key: oldKey,
    }]));

    prompts.inject([true]);

    await getModule().deploy(configPath, true);

    const output: Tests_Cli_Commands_Database_DeployInConfigMode_ReplacesShortKeysAfterAskingDeploysAndPrintsTheQRCodesLast_Output = readOutput();
    const newKey: Tests_Cli_Commands_Database_DeployInConfigMode_ReplacesShortKeysAfterAskingDeploysAndPrintsTheQRCodesLast_NewKey = readPrintedKeys().get('phone') ?? '';
    const savedUser: Tests_Cli_Commands_Database_DeployInConfigMode_ReplacesShortKeysAfterAskingDeploysAndPrintsTheQRCodesLast_SavedUser = Reflect.get(Object(JSON.parse(readConfig())['app_access']['users'][0]), 'replaced_key_hash');

    expect(output.indexOf('Access keys will change for 1 access token: phone.')).toBeLessThan(output.indexOf('Deploying worker...'));

    expect(output.lastIndexOf('ACTION NEEDED: SCAN THESE QR CODES NOW')).toBeGreaterThan(output.lastIndexOf('Deploy complete.'));

    expect(output.trimEnd().endsWith('Missed one? Run "npx branded-short-links access qr <name>" to get its QR code again.')).toBe(true);

    expect(newKey.startsWith('bsl_')).toBe(true);

    expect(readConfig()).toContain(newKey);

    expect(savedUser).toBe(`sha256:${createHash('sha256').update(oldKey).digest('hex')}`);

    expect(await signIn('phone', newKey)).toMatchObject({ status: 200 });

    expect(await signIn('phone', oldKey)).toMatchObject({
      status: 401,
      body: { reason: 'key_changed' },
    });

    return;
  });

  it('never replaces keys without a terminal', async () => {
    writeJson(configPath, baseConfig([{
      username: 'phone',
      access_key: 'abandon-ability-able-about-above',
    }]));

    const original: Tests_Cli_Commands_Database_DeployInConfigMode_NeverReplacesKeysWithoutATerminal_Original = readConfig();

    Reflect.set(process['stdout'], 'isTTY', false);

    await getModule().deploy(configPath, false);

    expect(process.exitCode).toBe(1);

    expect(readOutput()).toContain('Run "npx branded-short-links deploy" once on your computer to replace old access keys, then update the config your CI uses.');

    expect(readOutput()).toContain('phone');

    expect(readOutput()).not.toContain('abandon-ability');

    expect(readConfig()).toBe(original);

    expect(getFake()['calls']).not.toContain('deploy');

    return;
  });

  it('puts config.json back when the deploy fails for certain', async () => {
    writeJson(configPath, baseConfig([{
      username: 'phone',
      access_key: 'abandon-ability-able-about-above',
    }]));

    const original: Tests_Cli_Commands_Database_DeployInConfigMode_PutsConfigJsonBackWhenTheDeployFailsForCertain_Original = readConfig();

    Reflect.set(getFake(), 'deployMode', 'fail');

    prompts.inject([true]);

    await getModule().deploy(configPath, true);

    expect(process.exitCode).toBe(1);

    expect(readOutput()).toContain('The deploy failed, so nothing changed. Your devices keep their current access keys.');

    expect(readOutput()).not.toContain('ACTION NEEDED');

    expect(readConfig()).toBe(original);

    return;
  });

  it('drops replaced key records older than 90 days', async () => {
    writeJson(configPath, baseConfig([
      {
        username: 'phone',
        access_key: `bsl_${'a'.repeat(43)}`,
        replaced_key_hash: `sha256:${'0'.repeat(64)}`,
        replaced_at: '2020-01-01',
      },
      {
        username: 'tablet',
        access_key: `bsl_${'b'.repeat(43)}`,
        replaced_key_hash: `sha256:${'1'.repeat(64)}`,
        replaced_at: new Date().toISOString().slice(0, 10),
      },
    ]));

    await getModule().deploy(configPath, true);

    const saved: Tests_Cli_Commands_Database_DeployInConfigMode_DropsReplacedKeyRecordsOlderThan90Days_Saved = readConfig();

    expect(saved).not.toContain('2020-01-01');

    expect(saved).toContain(`sha256:${'1'.repeat(64)}`);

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

  it('names the worker folder when Database mode is already on', async () => {
    writeJson(configPath, baseConfig([]));

    await runEnable([
      true,
      'laptop',
    ]);

    const run: Tests_Cli_Commands_Database_WorkerFolderHints_NamesTheWorkerFolderWhenDatabaseModeIsAlreadyOn_Run = getModule().enableDatabase(configPath);

    await expect(run).rejects.toThrow('Database mode is already on. Run "npx branded-short-links deploy --worker client-a" to publish it again.');

    return;
  });

  it('names the worker folder when the databases are still in use', async () => {
    writeJson(configPath, baseConfig([]));

    await runEnable([
      true,
      'laptop',
    ]);

    const run: Tests_Cli_Commands_Database_WorkerFolderHints_NamesTheWorkerFolderWhenTheDatabasesAreStillInUse_Run = getModule().deleteDatabases(configPath);

    await expect(run).rejects.toThrow('This Worker still uses its databases. Run "npx branded-short-links database disable --worker client-a" first, or run "npx branded-short-links deploy --worker client-a" if disable didn\'t finish.');

    return;
  });

  it('names the worker folder for pending QR codes', async () => {
    const phoneKey: Tests_Cli_Commands_Database_WorkerFolderHints_NamesTheWorkerFolderForPendingQRCodes_PhoneKey = generateAccessKey();

    writeJson(configPath, baseConfig([{
      username: 'phone',
      access_key: phoneKey,
    }]));

    await runEnable([
      true,
      'laptop',
    ]);

    query(authName, 'DELETE FROM meta WHERE key = \'enable_done\'');

    query(authName, 'INSERT INTO meta (key, value) VALUES (\'enable_pending_qr\', \'["phone"]\')');

    Reflect.set(process['stdout'], 'isTTY', false);

    await getModule().deployDatabaseMode(configPath, 'test-token', false);

    expect(readOutput()).toContain('1 access token still needs its QR code: phone. Run "npx branded-short-links deploy --worker client-a" once on your computer to print it.');

    return;
  });

  it('names the worker folder when old keys need a terminal', async () => {
    const oldKey: Tests_Cli_Commands_Database_WorkerFolderHints_NamesTheWorkerFolderWhenOldKeysNeedATerminal_OldKey = 'abandon-ability-able-about-above';

    writeJson(configPath, baseConfig([{
      username: 'phone',
      access_key: oldKey,
    }]));

    Reflect.set(process['stdout'], 'isTTY', false);

    await getModule().deploy(configPath, false);

    expect(process.exitCode).toBe(1);

    expect(readOutput()).toContain('Run "npx branded-short-links deploy --worker client-a" once on your computer to replace old access keys, then update the config your CI uses.');

    return;
  });

  it('names the worker folder in shared deploy messages', () => {
    const looseConfigPath: Tests_Cli_Commands_Database_WorkerFolderHints_NamesTheWorkerFolderInSharedDeployMessages_LooseConfigPath = join(tempDir, 'config.json');

    expect(getModule().getDeployUnknownMessage(configPath)).toBe('Couldn\'t confirm the deploy. Run "npx branded-short-links deploy --worker client-a" again; the new keys are already saved.');

    expect(getModule().getMissingDatabasesMessage(configPath)).toBe('Database mode needs its two databases. Run "npx branded-short-links database enable --worker client-a" or "npx branded-short-links deploy --worker client-a".');

    expect(getModule().getMissingDatabasesMessage(looseConfigPath)).toBe('Database mode needs its two databases. Run "npx branded-short-links database enable" or "npx branded-short-links deploy".');

    return;
  });

  it('names the worker folder when the auth database needs an update', async () => {
    vi.spyOn(CloudflareClient, 'runD1Batch').mockRejectedValueOnce(new Error('D1_ERROR: no such column: kind'));

    const run: Tests_Cli_Commands_Database_WorkerFolderHints_NamesTheWorkerFolderWhenTheAuthDatabaseNeedsAnUpdate_Run = getModule().runStatements({
      token: 'test-token',
      accountId: 'account-id',
      configPath,
    }, 'auth-id', []);

    await expect(run).rejects.toThrow('This Worker\'s database needs an update. Run "npx branded-short-links deploy --worker client-a".');

    // Auth migration 3 adds tokens.key_hint, which a key change from this CLI writes.
    vi.spyOn(CloudflareClient, 'runD1Batch').mockRejectedValueOnce(new Error('D1_ERROR: table tokens has no column named key_hint: SQLITE_ERROR'));

    await expect(getModule().runStatements({
      token: 'test-token',
      accountId: 'account-id',
      configPath,
    }, 'auth-id', [])).rejects.toThrow('This Worker\'s database needs an update. Run "npx branded-short-links deploy --worker client-a".');

    vi.spyOn(CloudflareClient, 'runD1Batch').mockRejectedValueOnce(new Error('D1_ERROR: no such column: key_hint'));

    await expect(getModule().runStatements({
      token: 'test-token',
      accountId: 'account-id',
      configPath,
    }, 'auth-id', [])).rejects.toThrow('This Worker\'s database needs an update. Run "npx branded-short-links deploy --worker client-a".');

    return;
  });

  it('adds --worker to the missed QR code line', async () => {
    writeJson(configPath, baseConfig([{
      username: 'phone',
      access_key: 'abandon-ability-able-about-above',
    }]));

    await runEnable([
      true,
      'laptop',
    ]);

    const output: Tests_Cli_Commands_Database_WorkerFolderHints_AddsWorkerToTheMissedQRCodeLine_Output = readOutput();

    expect(output.trimEnd().endsWith('Missed one? Run "npx branded-short-links access qr <name> --worker client-a" to get its QR code again.')).toBe(true);

    return;
  });

  it('names the worker .env and --worker when the pepper does not match', async () => {
    const folderDir: Tests_Cli_Commands_Database_WorkerFolderHints_NamesTheWorkerEnvAndWorkerWhenThePepperDoesNotMatch_FolderDir = dirname(configPath);

    writeJson(configPath, baseConfig([]));

    await runEnable([
      true,
      'laptop',
    ]);

    writeFileSync(join(folderDir, '.env'), 'BSL_TOKEN_PEPPER=another-pepper\n', 'utf-8');

    const run: Tests_Cli_Commands_Database_WorkerFolderHints_NamesTheWorkerEnvAndWorkerWhenThePepperDoesNotMatch_Run = getModule().deployDatabaseMode(configPath, 'test-token', false);

    await expect(run).rejects.toThrow(`This Worker already has a token pepper, and it isn't the one in "${join(folderDir, '.env')}". Copy BSL_TOKEN_PEPPER from the computer that set up Database mode, or run "npx branded-short-links database rotate-pepper --worker client-a" (every access token gets a new key).`);

    return;
  });

  it('adds --worker to the pending restore message', async () => {
    writeJson(configPath, baseConfig([]));

    await runEnable([
      true,
      'laptop',
    ]);

    getFake().takeSnapshot(contentName, '2026-12-06T09:00:00Z');

    Reflect.set(getFake(), 'timeTravelMode', 'uncertain');

    prompts.inject([true]);

    await getModule().restoreDatabase(configPath, {
      at: '2026-12-06T09:00:00Z',
      cancel: false,
    });

    Reflect.set(getFake(), 'timeTravelMode', 'success');

    prompts.inject([false]);

    await getModule().restoreDatabase(configPath, {
      at: undefined,
      cancel: false,
    });

    const output: Tests_Cli_Commands_Database_WorkerFolderHints_AddsWorkerToThePendingRestoreMessage_Output = readOutput();

    expect(output).toContain('or run "npx branded-short-links database restore --cancel --worker client-a" to keep links, trackers and settings as they are now.');

    return;
  });

  it('connects with the real config path and the .env beside it', async () => {
    const prodPath: Tests_Cli_Commands_Database_WorkerFolderHints_ConnectsWithTheRealConfigPathAndTheEnvBesideIt_ProdPath = join(tempDir, 'prod.json');

    writeJson(prodPath, baseConfig([]));

    writeFileSync(join(tempDir, '.env'), 'CLOUDFLARE_API_TOKEN=prod-token\n', 'utf-8');

    Reflect.deleteProperty(process.env, 'CLOUDFLARE_API_TOKEN');

    const connection: Tests_Cli_Commands_Database_WorkerFolderHints_ConnectsWithTheRealConfigPathAndTheEnvBesideIt_Connection = await getModule().connect(baseConfig([])['settings'], false, prodPath);

    expect(connection['token']).toBe('prod-token');

    expect(connection['remote']['configPath']).toBe(prodPath);

    return;
  });

  it('reads the workers.dev host only for commands that need it', async () => {
    const workersDevSettings: Tests_Cli_Commands_Database_WorkerFolderHints_ReadsTheWorkersDevHostOnlyForCommandsThatNeedIt_WorkersDevSettings = {
      worker_name: 'test-worker',
      show_response_output: false,
      mode: 'database',
    };
    const devPath: Tests_Cli_Commands_Database_WorkerFolderHints_ReadsTheWorkersDevHostOnlyForCommandsThatNeedIt_DevPath = join(tempDir, 'dev.json');

    writeFileSync(join(tempDir, '.env'), 'CLOUDFLARE_API_TOKEN=dev-token\n', 'utf-8');

    Reflect.deleteProperty(process.env, 'CLOUDFLARE_API_TOKEN');

    vi.spyOn(CloudflareClient, 'listAccounts').mockResolvedValue([{
      id: 'account-1',
      name: 'Personal',
    }]);

    const subdomainSpy: Tests_Cli_Commands_Database_WorkerFolderHints_ReadsTheWorkersDevHostOnlyForCommandsThatNeedIt_SubdomainSpy = vi.spyOn(CloudflareClient, 'getWorkersSubdomain').mockResolvedValue(undefined);
    const withoutHost: Tests_Cli_Commands_Database_WorkerFolderHints_ReadsTheWorkersDevHostOnlyForCommandsThatNeedIt_WithoutHost = await getModule().connect(workersDevSettings, false, devPath, false);

    expect(withoutHost['target']['publicHost']).toBeUndefined();

    expect(withoutHost['remote']['accountId']).toBe('account-1');

    expect(subdomainSpy).not.toHaveBeenCalled();

    await expect(getModule().connect(workersDevSettings, false, devPath)).rejects.toThrow('This Cloudflare account has no workers.dev subdomain yet, so the Worker would have no public address.');

    return;
  });

  return;
});
