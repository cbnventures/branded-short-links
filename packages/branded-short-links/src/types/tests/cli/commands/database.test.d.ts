import type { MockInstance } from 'vitest';

import type {
  addDatabaseToken,
  removeDatabaseToken,
  rotateDatabaseToken,
  showDatabaseTokenQr,
} from '../../../../cli/commands/database-access.js';
import type { rotateDatabasePepper } from '../../../../cli/commands/database-pepper.js';
import type { runStatements } from '../../../../cli/commands/database-remote.js';
import type { restoreDatabase } from '../../../../cli/commands/database-restore.js';
import type {
  connect,
  deleteDatabases,
  deployDatabaseMode,
  disableDatabase,
  enableDatabase,
  exportDatabase,
  getDeployUnknownMessage,
  getMissingDatabasesMessage,
} from '../../../../cli/commands/database.js';
import type { deploy } from '../../../../cli/commands/deploy.js';
import type {
  Lib_Schema_AppAccessUserConfig,
  Lib_Schema_Config,
  Lib_Schema_SettingsConfig,
} from '../../../lib/schema.d.ts';
import type { Shared_DatabaseConnection } from '../../../shared.d.ts';
import type {
  Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns,
  Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Database,
} from './database-fake.d.ts';

/**
 * Tests - CLI - Commands - Database.
 *
 * Shared fixtures: the database commands module, imported after XDG_CONFIG_HOME
 * points at a temp directory, the fake Cloudflare account, and the captured output.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_WorkerName = string;

export type Tests_Cli_Commands_Database_ContentName = string;

export type Tests_Cli_Commands_Database_AuthName = string;

export type Tests_Cli_Commands_Database_DatabaseModule_AddDatabaseToken = typeof addDatabaseToken;

export type Tests_Cli_Commands_Database_DatabaseModule_Connect = typeof connect;

export type Tests_Cli_Commands_Database_DatabaseModule_DeleteDatabases = typeof deleteDatabases;

export type Tests_Cli_Commands_Database_DatabaseModule_Deploy = typeof deploy;

export type Tests_Cli_Commands_Database_DatabaseModule_DeployDatabaseMode = typeof deployDatabaseMode;

export type Tests_Cli_Commands_Database_DatabaseModule_DisableDatabase = typeof disableDatabase;

export type Tests_Cli_Commands_Database_DatabaseModule_EnableDatabase = typeof enableDatabase;

export type Tests_Cli_Commands_Database_DatabaseModule_ExportDatabase = typeof exportDatabase;

export type Tests_Cli_Commands_Database_DatabaseModule_GetDeployUnknownMessage = typeof getDeployUnknownMessage;

export type Tests_Cli_Commands_Database_DatabaseModule_GetMissingDatabasesMessage = typeof getMissingDatabasesMessage;

export type Tests_Cli_Commands_Database_DatabaseModule_RemoveDatabaseToken = typeof removeDatabaseToken;

export type Tests_Cli_Commands_Database_DatabaseModule_RestoreDatabase = typeof restoreDatabase;

export type Tests_Cli_Commands_Database_DatabaseModule_RotateDatabasePepper = typeof rotateDatabasePepper;

export type Tests_Cli_Commands_Database_DatabaseModule_RotateDatabaseToken = typeof rotateDatabaseToken;

export type Tests_Cli_Commands_Database_DatabaseModule_RunStatements = typeof runStatements;

export type Tests_Cli_Commands_Database_DatabaseModule_ShowDatabaseTokenQr = typeof showDatabaseTokenQr;

export type Tests_Cli_Commands_Database_DatabaseModule = {
  addDatabaseToken: Tests_Cli_Commands_Database_DatabaseModule_AddDatabaseToken;
  connect: Tests_Cli_Commands_Database_DatabaseModule_Connect;
  deleteDatabases: Tests_Cli_Commands_Database_DatabaseModule_DeleteDatabases;
  deploy: Tests_Cli_Commands_Database_DatabaseModule_Deploy;
  deployDatabaseMode: Tests_Cli_Commands_Database_DatabaseModule_DeployDatabaseMode;
  disableDatabase: Tests_Cli_Commands_Database_DatabaseModule_DisableDatabase;
  enableDatabase: Tests_Cli_Commands_Database_DatabaseModule_EnableDatabase;
  exportDatabase: Tests_Cli_Commands_Database_DatabaseModule_ExportDatabase;
  getDeployUnknownMessage: Tests_Cli_Commands_Database_DatabaseModule_GetDeployUnknownMessage;
  getMissingDatabasesMessage: Tests_Cli_Commands_Database_DatabaseModule_GetMissingDatabasesMessage;
  removeDatabaseToken: Tests_Cli_Commands_Database_DatabaseModule_RemoveDatabaseToken;
  restoreDatabase: Tests_Cli_Commands_Database_DatabaseModule_RestoreDatabase;
  rotateDatabasePepper: Tests_Cli_Commands_Database_DatabaseModule_RotateDatabasePepper;
  rotateDatabaseToken: Tests_Cli_Commands_Database_DatabaseModule_RotateDatabaseToken;
  runStatements: Tests_Cli_Commands_Database_DatabaseModule_RunStatements;
  showDatabaseTokenQr: Tests_Cli_Commands_Database_DatabaseModule_ShowDatabaseTokenQr;
} | undefined;

export type Tests_Cli_Commands_Database_OriginalXdgConfigHome = string | undefined;

export type Tests_Cli_Commands_Database_ConfigHome = string;

export type Tests_Cli_Commands_Database_TempDir = string;

export type Tests_Cli_Commands_Database_ConfigPath = string;

export type Tests_Cli_Commands_Database_Fake = Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns | undefined;

export type Tests_Cli_Commands_Database_ReadOutput = () => string;

export type Tests_Cli_Commands_Database_StdinTty = boolean | undefined;

export type Tests_Cli_Commands_Database_StdoutTty = boolean | undefined;

/**
 * Tests - CLI - Commands - Database - Base Config.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_BaseConfig_Users = Lib_Schema_AppAccessUserConfig[] & {};

export type Tests_Cli_Commands_Database_BaseConfig_Returns = Lib_Schema_Config & {};

/**
 * Tests - CLI - Commands - Database - Database Access Tokens - Adds A Token With A Role And Prints Only Its Qr Code.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_DatabaseAccessTokens_AddsATokenWithARoleAndPrintsOnlyItsQRCode_TabletKey = string;

/**
 * Tests - CLI - Commands - Database - Database Access Tokens - Asks Before The Qr Command Issues A New Key.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_DatabaseAccessTokens_AsksBeforeTheQRCommandIssuesANewKey_PhoneKey = string;

/**
 * Tests - CLI - Commands - Database - Database Access Tokens - Refuses A Name That Is Already In Use.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_DatabaseAccessTokens_RefusesANameThatIsAlreadyInUse_Run = Promise<void>;

/**
 * Tests - CLI - Commands - Database - Database Access Tokens - Removes A Token.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_DatabaseAccessTokens_RemovesAToken_PhoneKey = string;

/**
 * Tests - CLI - Commands - Database - Database Access Tokens - Rotates A Key So The Old One Gets The Generic Error.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_DatabaseAccessTokens_RotatesAKeySoTheOldOneGetsTheGenericError_PhoneKey = string;

/**
 * Tests - CLI - Commands - Database - Database Access Tokens - Waits For The Worker Lock And Checks The Pepper.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_DatabaseAccessTokens_WaitsForTheWorkerLockAndChecksThePepper_LockedRun = Promise<void>;

/**
 * Tests - CLI - Commands - Database - Delete Databases - Deletes Nothing When The Typed Name Does Not Match.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_DeleteDatabases_DeletesNothingWhenTheTypedNameDoesNotMatch_Output = string;

/**
 * Tests - CLI - Commands - Database - Delete Databases - Deletes The Content Database Then The Auth Database After The Name Is Typed.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_DeleteDatabases_DeletesTheContentDatabaseThenTheAuthDatabaseAfterTheNameIsTyped_DeleteCalls = string[];

/**
 * Tests - CLI - Commands - Database - Delete Databases - Never Deletes A Database That Belongs To Something Else.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_DeleteDatabases_NeverDeletesADatabaseThatBelongsToSomethingElse_Run = Promise<unknown>;

/**
 * Tests - CLI - Commands - Database - Delete Databases - Refuses While The Deployed Worker Still Uses The Databases.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_DeleteDatabases_RefusesWhileTheDeployedWorkerStillUsesTheDatabases_Run = Promise<unknown>;

/**
 * Tests - CLI - Commands - Database - Deploy Database Mode - Applies Migrations Checks The Pepper And Deploys Under The Lock.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_DeployDatabaseMode_AppliesMigrationsChecksThePepperAndDeploysUnderTheLock_Calls = string[];

/**
 * Tests - CLI - Commands - Database - Deploy Database Mode - Deploys To Workers Dev Without A Base Domain And Points Reissued Qr Codes There.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_DeployDatabaseMode_DeploysToWorkersDevWithoutABaseDomainAndPointsReissuedQRCodesThere_PhoneKey = string;

export type Tests_Cli_Commands_Database_DeployDatabaseMode_DeploysToWorkersDevWithoutABaseDomainAndPointsReissuedQRCodesThere_EnabledConfig = Lib_Schema_Config & {};

export type Tests_Cli_Commands_Database_DeployDatabaseMode_DeploysToWorkersDevWithoutABaseDomainAndPointsReissuedQRCodesThere_SubdomainSpy = MockInstance;

export type Tests_Cli_Commands_Database_DeployDatabaseMode_DeploysToWorkersDevWithoutABaseDomainAndPointsReissuedQRCodesThere_FindZoneSpy = MockInstance;

export type Tests_Cli_Commands_Database_DeployDatabaseMode_DeploysToWorkersDevWithoutABaseDomainAndPointsReissuedQRCodesThere_DomainsSpy = MockInstance;

export type Tests_Cli_Commands_Database_DeployDatabaseMode_DeploysToWorkersDevWithoutABaseDomainAndPointsReissuedQRCodesThere_EnableOutputLength = number;

export type Tests_Cli_Commands_Database_DeployDatabaseMode_DeploysToWorkersDevWithoutABaseDomainAndPointsReissuedQRCodesThere_Output = string;

export type Tests_Cli_Commands_Database_DeployDatabaseMode_DeploysToWorkersDevWithoutABaseDomainAndPointsReissuedQRCodesThere_NewKey = string;

/**
 * Tests - CLI - Commands - Database - Deploy Database Mode - Leaves Pending Qr Codes Alone Without A Terminal.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_DeployDatabaseMode_LeavesPendingQRCodesAloneWithoutATerminal_PhoneKey = string;

export type Tests_Cli_Commands_Database_DeployDatabaseMode_LeavesPendingQRCodesAloneWithoutATerminal_EnableOutputLength = number;

export type Tests_Cli_Commands_Database_DeployDatabaseMode_LeavesPendingQRCodesAloneWithoutATerminal_Output = string;

/**
 * Tests - CLI - Commands - Database - Deploy Database Mode - Never Deploys With A Pepper That Does Not Match The Auth Database.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_DeployDatabaseMode_NeverDeploysWithAPepperThatDoesNotMatchTheAuthDatabase_Run = Promise<unknown>;

/**
 * Tests - CLI - Commands - Database - Deploy Database Mode - Reissues Keys Whose Qr Codes An Earlier Enable Never Printed.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_DeployDatabaseMode_ReissuesKeysWhoseQRCodesAnEarlierEnableNeverPrinted_PhoneKey = string;

export type Tests_Cli_Commands_Database_DeployDatabaseMode_ReissuesKeysWhoseQRCodesAnEarlierEnableNeverPrinted_EnableOutputLength = number;

export type Tests_Cli_Commands_Database_DeployDatabaseMode_ReissuesKeysWhoseQRCodesAnEarlierEnableNeverPrinted_Output = string;

export type Tests_Cli_Commands_Database_DeployDatabaseMode_ReissuesKeysWhoseQRCodesAnEarlierEnableNeverPrinted_NewKey = string;

/**
 * Tests - CLI - Commands - Database - Deploy In Config Mode - Drops Replaced Key Records Older Than 90 Days.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_DeployInConfigMode_DropsReplacedKeyRecordsOlderThan90Days_Saved = string;

/**
 * Tests - CLI - Commands - Database - Deploy In Config Mode - Never Replaces Keys Without A Terminal.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_DeployInConfigMode_NeverReplacesKeysWithoutATerminal_Original = string;

/**
 * Tests - CLI - Commands - Database - Deploy In Config Mode - Puts Config Json Back When The Deploy Fails For Certain.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_DeployInConfigMode_PutsConfigJsonBackWhenTheDeployFailsForCertain_Original = string;

/**
 * Tests - CLI - Commands - Database - Deploy In Config Mode - Replaces Short Keys After Asking Deploys And Prints The Qr Codes Last.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_DeployInConfigMode_ReplacesShortKeysAfterAskingDeploysAndPrintsTheQRCodesLast_OldKey = string;

export type Tests_Cli_Commands_Database_DeployInConfigMode_ReplacesShortKeysAfterAskingDeploysAndPrintsTheQRCodesLast_Output = string;

export type Tests_Cli_Commands_Database_DeployInConfigMode_ReplacesShortKeysAfterAskingDeploysAndPrintsTheQRCodesLast_NewKey = string;

export type Tests_Cli_Commands_Database_DeployInConfigMode_ReplacesShortKeysAfterAskingDeploysAndPrintsTheQRCodesLast_SavedUser = unknown;

/**
 * Tests - CLI - Commands - Database - Disable Database - Puts Config Json And App Edits Back When The Deploy Fails.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_DisableDatabase_PutsConfigJsonAndAppEditsBackWhenTheDeployFails_DatabaseModeConfig = string;

/**
 * Tests - CLI - Commands - Database - Disable Database - Says So When Database Mode Is Off.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_DisableDatabase_SaysSoWhenDatabaseModeIsOff_Run = Promise<unknown>;

/**
 * Tests - CLI - Commands - Database - Disable Database - Writes The Databases Back To Config Json With New Keys And Deploys In Config Mode.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_DisableDatabase_WritesTheDatabasesBackToConfigJsonWithNewKeysAndDeploysInConfigMode_Config = Lib_Schema_Config & {};

export type Tests_Cli_Commands_Database_DisableDatabase_WritesTheDatabasesBackToConfigJsonWithNewKeysAndDeploysInConfigMode_Output = string;

export type Tests_Cli_Commands_Database_DisableDatabase_WritesTheDatabasesBackToConfigJsonWithNewKeysAndDeploysInConfigMode_Users = Lib_Schema_AppAccessUserConfig[] & {};

/**
 * Tests - CLI - Commands - Database - Enable Database - Adopts An Empty Unmarked Database Named For This Worker And Marks It.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_EnableDatabase_AdoptsAnEmptyUnmarkedDatabaseNamedForThisWorkerAndMarksIt_Calls = string[];

/**
 * Tests - CLI - Commands - Database - Enable Database - Changes Nothing When The Answer Is No.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_EnableDatabase_ChangesNothingWhenTheAnswerIsNo_Original = string;

/**
 * Tests - CLI - Commands - Database - Enable Database - Explains The Cloudflare Daily Database Limit.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_EnableDatabase_ExplainsTheCloudflareDailyDatabaseLimit_Run = Promise<unknown>;

/**
 * Tests - CLI - Commands - Database - Enable Database - Gives The Same Result When Run Again After A Failed Import.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_EnableDatabase_GivesTheSameResultWhenRunAgainAfterAFailedImport_Original = string;

export type Tests_Cli_Commands_Database_EnableDatabase_GivesTheSameResultWhenRunAgainAfterAFailedImport_Rerun = Record<string, Record<string, unknown>[]>;

/**
 * Tests - CLI - Commands - Database - Enable Database - Issues New Keys Again After A Crash Left Unseen Keys In Config Json.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_EnableDatabase_IssuesNewKeysAgainAfterACrashLeftUnseenKeysInConfigJson_OldKey = string;

export type Tests_Cli_Commands_Database_EnableDatabase_IssuesNewKeysAgainAfterACrashLeftUnseenKeysInConfigJson_UnseenKey = string;

export type Tests_Cli_Commands_Database_EnableDatabase_IssuesNewKeysAgainAfterACrashLeftUnseenKeysInConfigJson_Output = string;

export type Tests_Cli_Commands_Database_EnableDatabase_IssuesNewKeysAgainAfterACrashLeftUnseenKeysInConfigJson_PhoneKey = string;

/**
 * Tests - CLI - Commands - Database - Enable Database - Leaves Config Json As It Was When The Deploy Fails And A Second Run Finishes.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_EnableDatabase_LeavesConfigJsonAsItWasWhenTheDeployFailsAndASecondRunFinishes_PhoneKey = string;

export type Tests_Cli_Commands_Database_EnableDatabase_LeavesConfigJsonAsItWasWhenTheDeployFailsAndASecondRunFinishes_Original = string;

/**
 * Tests - CLI - Commands - Database - Enable Database - Moves Links Trackers Settings And Access Into The Databases And Deploys.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_EnableDatabase_MovesLinksTrackersSettingsAndAccessIntoTheDatabasesAndDeploys_PhoneKey = string;

export type Tests_Cli_Commands_Database_EnableDatabase_MovesLinksTrackersSettingsAndAccessIntoTheDatabasesAndDeploys_PrintedKeys = Map<string, string>;

export type Tests_Cli_Commands_Database_EnableDatabase_MovesLinksTrackersSettingsAndAccessIntoTheDatabasesAndDeploys_Redirect = Response;

/**
 * Tests - CLI - Commands - Database - Enable Database - Never Touches A Database Of The Same Name That Belongs To Something Else.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_EnableDatabase_NeverTouchesADatabaseOfTheSameNameThatBelongsToSomethingElse_Run = Promise<unknown>;

/**
 * Tests - CLI - Commands - Database - Enable Database - Refuses To Run Without A Terminal.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_EnableDatabase_RefusesToRunWithoutATerminal_Run = Promise<unknown>;

/**
 * Tests - CLI - Commands - Database - Enable Database - Replaces Short Keys Keeps A Replacement Record And Prints The Warning Box Last.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_EnableDatabase_ReplacesShortKeysKeepsAReplacementRecordAndPrintsTheWarningBoxLast_OldKey = string;

export type Tests_Cli_Commands_Database_EnableDatabase_ReplacesShortKeysKeepsAReplacementRecordAndPrintsTheWarningBoxLast_Output = string;

export type Tests_Cli_Commands_Database_EnableDatabase_ReplacesShortKeysKeepsAReplacementRecordAndPrintsTheWarningBoxLast_NewKey = string;

export type Tests_Cli_Commands_Database_EnableDatabase_ReplacesShortKeysKeepsAReplacementRecordAndPrintsTheWarningBoxLast_Pepper = string;

/**
 * Tests - CLI - Commands - Database - Enable Database - Says So When Database Mode Is Already On.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_EnableDatabase_SaysSoWhenDatabaseModeIsAlreadyOn_Run = Promise<unknown>;

/**
 * Tests - CLI - Commands - Database - Enable Database - Stops At The Database Limit And Uses The Created Database On The Next Run.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_EnableDatabase_StopsAtTheDatabaseLimitAndUsesTheCreatedDatabaseOnTheNextRun_CreateCalls = string[];

/**
 * Tests - CLI - Commands - Database - Enable Database - Stops On A Shortcode Under The Reserved App Path.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_EnableDatabase_StopsOnAShortcodeUnderTheReservedAppPath_Config = Lib_Schema_Config & {};

/**
 * Tests - CLI - Commands - Database - Enable Database - Stops When The Pepper In The Env File Does Not Match The Auth Database.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_EnableDatabase_StopsWhenThePepperInTheEnvFileDoesNotMatchTheAuthDatabase_Run = Promise<unknown>;

/**
 * Tests - CLI - Commands - Database - Enable Database - Waits For Another Command That Holds The Worker Lock.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_EnableDatabase_WaitsForAnotherCommandThatHoldsTheWorkerLock_Run = Promise<unknown>;

/**
 * Tests - CLI - Commands - Database - Enable Database - Warns When The Deploy Cannot Be Confirmed.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_EnableDatabase_WarnsWhenTheDeployCannotBeConfirmed_Output = string;

/**
 * Tests - CLI - Commands - Database - Expire Lock.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_ExpireLock_Returns = void;

/**
 * Tests - CLI - Commands - Database - Export Database - Writes An Owner Only Config Mode File And Never Overwrites One.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_ExportDatabase_WritesAnOwnerOnlyConfigModeFileAndNeverOverwritesOne_ExportPath = string;

export type Tests_Cli_Commands_Database_ExportDatabase_WritesAnOwnerOnlyConfigModeFileAndNeverOverwritesOne_Exported = Lib_Schema_Config & {};

/**
 * Tests - CLI - Commands - Database - Fail Meta Reads.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_FailMetaReads_Returns = void;

/**
 * Tests - CLI - Commands - Database - Get Fake.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_GetFake_Returns = Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns & {};

/**
 * Tests - CLI - Commands - Database - Get Module.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_GetModule_Returns_AddDatabaseToken = typeof addDatabaseToken;

export type Tests_Cli_Commands_Database_GetModule_Returns_Connect = typeof connect;

export type Tests_Cli_Commands_Database_GetModule_Returns_DeleteDatabases = typeof deleteDatabases;

export type Tests_Cli_Commands_Database_GetModule_Returns_Deploy = typeof deploy;

export type Tests_Cli_Commands_Database_GetModule_Returns_DeployDatabaseMode = typeof deployDatabaseMode;

export type Tests_Cli_Commands_Database_GetModule_Returns_DisableDatabase = typeof disableDatabase;

export type Tests_Cli_Commands_Database_GetModule_Returns_EnableDatabase = typeof enableDatabase;

export type Tests_Cli_Commands_Database_GetModule_Returns_ExportDatabase = typeof exportDatabase;

export type Tests_Cli_Commands_Database_GetModule_Returns_GetDeployUnknownMessage = typeof getDeployUnknownMessage;

export type Tests_Cli_Commands_Database_GetModule_Returns_GetMissingDatabasesMessage = typeof getMissingDatabasesMessage;

export type Tests_Cli_Commands_Database_GetModule_Returns_RemoveDatabaseToken = typeof removeDatabaseToken;

export type Tests_Cli_Commands_Database_GetModule_Returns_RestoreDatabase = typeof restoreDatabase;

export type Tests_Cli_Commands_Database_GetModule_Returns_RotateDatabasePepper = typeof rotateDatabasePepper;

export type Tests_Cli_Commands_Database_GetModule_Returns_RotateDatabaseToken = typeof rotateDatabaseToken;

export type Tests_Cli_Commands_Database_GetModule_Returns_RunStatements = typeof runStatements;

export type Tests_Cli_Commands_Database_GetModule_Returns_ShowDatabaseTokenQr = typeof showDatabaseTokenQr;

export type Tests_Cli_Commands_Database_GetModule_Returns = {
  addDatabaseToken: Tests_Cli_Commands_Database_GetModule_Returns_AddDatabaseToken;
  connect: Tests_Cli_Commands_Database_GetModule_Returns_Connect;
  deleteDatabases: Tests_Cli_Commands_Database_GetModule_Returns_DeleteDatabases;
  deploy: Tests_Cli_Commands_Database_GetModule_Returns_Deploy;
  deployDatabaseMode: Tests_Cli_Commands_Database_GetModule_Returns_DeployDatabaseMode;
  disableDatabase: Tests_Cli_Commands_Database_GetModule_Returns_DisableDatabase;
  enableDatabase: Tests_Cli_Commands_Database_GetModule_Returns_EnableDatabase;
  exportDatabase: Tests_Cli_Commands_Database_GetModule_Returns_ExportDatabase;
  getDeployUnknownMessage: Tests_Cli_Commands_Database_GetModule_Returns_GetDeployUnknownMessage;
  getMissingDatabasesMessage: Tests_Cli_Commands_Database_GetModule_Returns_GetMissingDatabasesMessage;
  removeDatabaseToken: Tests_Cli_Commands_Database_GetModule_Returns_RemoveDatabaseToken;
  restoreDatabase: Tests_Cli_Commands_Database_GetModule_Returns_RestoreDatabase;
  rotateDatabasePepper: Tests_Cli_Commands_Database_GetModule_Returns_RotateDatabasePepper;
  rotateDatabaseToken: Tests_Cli_Commands_Database_GetModule_Returns_RotateDatabaseToken;
  runStatements: Tests_Cli_Commands_Database_GetModule_Returns_RunStatements;
  showDatabaseTokenQr: Tests_Cli_Commands_Database_GetModule_Returns_ShowDatabaseTokenQr;
};

/**
 * Tests - CLI - Commands - Database - Node OS.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_NodeOs_Original = Record<string, unknown>;

/**
 * Tests - CLI - Commands - Database - Query.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_Query_Name = string;

export type Tests_Cli_Commands_Database_Query_Sql = string;

export type Tests_Cli_Commands_Database_Query_Returns = Record<string, unknown>[];

export type Tests_Cli_Commands_Database_Query_Database = Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Database | undefined;

/**
 * Tests - CLI - Commands - Database - Read Config.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_ReadConfig_Returns = string;

/**
 * Tests - CLI - Commands - Database - Read Printed Keys.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_ReadPrintedKeys_Returns = Map<string, string>;

export type Tests_Cli_Commands_Database_ReadPrintedKeys_Keys = Map<string, string>;

export type Tests_Cli_Commands_Database_ReadPrintedKeys_SearchParams = URLSearchParams;

/**
 * Tests - CLI - Commands - Database - Read Snapshot.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_ReadSnapshot_Returns_Links = Record<string, unknown>[];

export type Tests_Cli_Commands_Database_ReadSnapshot_Returns_Trackers = Record<string, unknown>[];

export type Tests_Cli_Commands_Database_ReadSnapshot_Returns_Settings = Record<string, unknown>[];

export type Tests_Cli_Commands_Database_ReadSnapshot_Returns_Tokens = Record<string, unknown>[];

export type Tests_Cli_Commands_Database_ReadSnapshot_Returns = {
  links: Tests_Cli_Commands_Database_ReadSnapshot_Returns_Links;
  trackers: Tests_Cli_Commands_Database_ReadSnapshot_Returns_Trackers;
  settings: Tests_Cli_Commands_Database_ReadSnapshot_Returns_Settings;
  tokens: Tests_Cli_Commands_Database_ReadSnapshot_Returns_Tokens;
};

/**
 * Tests - CLI - Commands - Database - Restore Database - Asks Before Rewinding Again When It Cannot Tell Whether The Rewind Ran.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_RestoreDatabase_AsksBeforeRewindingAgainWhenItCannotTellWhetherTheRewindRan_DeclinedCalls = string[];

/**
 * Tests - CLI - Commands - Database - Restore Database - Asks First And Changes Nothing When The Answer Is No.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_RestoreDatabase_AsksFirstAndChangesNothingWhenTheAnswerIsNo_Calls = string[];

/**
 * Tests - CLI - Commands - Database - Restore Database - Cancels A Pending Restore Without Rewinding.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_RestoreDatabase_CancelsAPendingRestoreWithoutRewinding_CancelCalls = string[];

/**
 * Tests - CLI - Commands - Database - Restore Database - Clears Both Fences When Cloudflare Refuses The Restore.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_RestoreDatabase_ClearsBothFencesWhenCloudflareRefusesTheRestore_Run = Promise<void>;

/**
 * Tests - CLI - Commands - Database - Restore Database - Finishes Without Asking When The Unanswered Rewind Already Landed.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_RestoreDatabase_FinishesWithoutAskingWhenTheUnansweredRewindAlreadyLanded_LandedCalls = string[];

/**
 * Tests - CLI - Commands - Database - Restore Database - Keeps Edits Refused While An Unanswered Rewind Could Still Finish.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_RestoreDatabase_KeepsEditsRefusedWhileAnUnansweredRewindCouldStillFinish_WaitingCalls = string[];

/**
 * Tests - CLI - Commands - Database - Restore Database - Rewinds Only The Content Database And Leaves Every Access Token Working.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_RestoreDatabase_RewindsOnlyTheContentDatabaseAndLeavesEveryAccessTokenWorking_PhoneKey = string;

export type Tests_Cli_Commands_Database_RestoreDatabase_RewindsOnlyTheContentDatabaseAndLeavesEveryAccessTokenWorking_Keys = Map<string, string>;

export type Tests_Cli_Commands_Database_RestoreDatabase_RewindsOnlyTheContentDatabaseAndLeavesEveryAccessTokenWorking_DocsRow = Record<string, unknown>;

export type Tests_Cli_Commands_Database_RestoreDatabase_RewindsOnlyTheContentDatabaseAndLeavesEveryAccessTokenWorking_StaleEdit = Response;

/**
 * Tests - CLI - Commands - Database - Restore Database - Stays Paused When An Earlier Unanswered Rewind Lands After An Unanswered Retry.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_RestoreDatabase_StaysPausedWhenAnEarlierUnansweredRewindLandsAfterAnUnansweredRetry_RetryCalls = string[];

/**
 * Tests - CLI - Commands - Database - Restore Database - Stays Paused When A Retry Is Refused While An Earlier Rewind Got No Answer.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_RestoreDatabase_StaysPausedWhenARetryIsRefusedWhileAnEarlierRewindGotNoAnswer_Refused = Promise<void>;

/**
 * Tests - CLI - Commands - Database - Restore Database - Stops Before The Rewind When The Lock Expired During The Question.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_RestoreDatabase_StopsBeforeTheRewindWhenTheLockExpiredDuringTheQuestion_Run = Promise<void>;

/**
 * Tests - CLI - Commands - Database - Restore Database - Writes A Fresh Restore Generation When It Cancels After A Rewind Whose Next Batch Failed.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_RestoreDatabase_WritesAFreshRestoreGenerationWhenItCancelsAfterARewindWhoseNextBatchFailed_Keys = Map<string, string>;

export type Tests_Cli_Commands_Database_RestoreDatabase_WritesAFreshRestoreGenerationWhenItCancelsAfterARewindWhoseNextBatchFailed_DocsRow = Record<string, unknown>;

export type Tests_Cli_Commands_Database_RestoreDatabase_WritesAFreshRestoreGenerationWhenItCancelsAfterARewindWhoseNextBatchFailed_RewoundGeneration = Record<string, unknown>[];

export type Tests_Cli_Commands_Database_RestoreDatabase_WritesAFreshRestoreGenerationWhenItCancelsAfterARewindWhoseNextBatchFailed_StaleEdit = Response;

/**
 * Tests - CLI - Commands - Database - Restore Database - Writes A New Restore Generation Before Either Fence Is Cleared And A Re Run Finishes.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_RestoreDatabase_WritesANewRestoreGenerationBeforeEitherFenceIsClearedAndAReRunFinishes_FirstRun = Promise<void>;

/**
 * Tests - CLI - Commands - Database - Rotate Database Pepper - Finishes When The Token Batch Was Saved But Its Answer Was Lost.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_RotateDatabasePepper_FinishesWhenTheTokenBatchWasSavedButItsAnswerWasLost_NewPepper = string;

/**
 * Tests - CLI - Commands - Database - Rotate Database Pepper - Keeps The New Pepper And Says So When The Token Batch Outcome Is Unknown.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_RotateDatabasePepper_KeepsTheNewPepperAndSaysSoWhenTheTokenBatchOutcomeIsUnknown_OldPepper = string;

/**
 * Tests - CLI - Commands - Database - Rotate Database Pepper - Labels The Qr Code When The New Admin Token Cannot Be Checked Yet.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_RotateDatabasePepper_LabelsTheQRCodeWhenTheNewAdminTokenCannotBeCheckedYet_Output = string;

/**
 * Tests - CLI - Commands - Database - Rotate Database Pepper - Puts The Old Pepper Back When The Lost Token Batch Lands After The Read Back.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_RotateDatabasePepper_PutsTheOldPepperBackWhenTheLostTokenBatchLandsAfterTheReadBack_OldPepper = string;

/**
 * Tests - CLI - Commands - Database - Rotate Database Pepper - Replaces Every Token With One New Admin And A New Pepper.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_RotateDatabasePepper_ReplacesEveryTokenWithOneNewAdminAndANewPepper_PhoneKey = string;

export type Tests_Cli_Commands_Database_RotateDatabasePepper_ReplacesEveryTokenWithOneNewAdminAndANewPepper_OldPepper = string;

export type Tests_Cli_Commands_Database_RotateDatabasePepper_ReplacesEveryTokenWithOneNewAdminAndANewPepper_NewPepper = string;

export type Tests_Cli_Commands_Database_RotateDatabasePepper_ReplacesEveryTokenWithOneNewAdminAndANewPepper_Output = string;

/**
 * Tests - CLI - Commands - Database - Rotate Database Pepper - Says No Key Works When The New Pepper Cannot Be Uploaded.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_RotateDatabasePepper_SaysNoKeyWorksWhenTheNewPepperCannotBeUploaded_Run = Promise<void>;

/**
 * Tests - CLI - Commands - Database - Rotate Database Pepper - Says Nothing Changed When The Token Batch Fails.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_RotateDatabasePepper_SaysNothingChangedWhenTheTokenBatchFails_PhoneKey = string;

export type Tests_Cli_Commands_Database_RotateDatabasePepper_SaysNothingChangedWhenTheTokenBatchFails_OldPepper = string;

/**
 * Tests - CLI - Commands - Database - Rotate Database Pepper - Says To Deploy First When The Auth Database Has No Key Hint Column Yet.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_RotateDatabasePepper_SaysToDeployFirstWhenTheAuthDatabaseHasNoKeyHintColumnYet_PhoneKey = string;

export type Tests_Cli_Commands_Database_RotateDatabasePepper_SaysToDeployFirstWhenTheAuthDatabaseHasNoKeyHintColumnYet_OldPepper = string;

export type Tests_Cli_Commands_Database_RotateDatabasePepper_SaysToDeployFirstWhenTheAuthDatabaseHasNoKeyHintColumnYet_ConfigBefore = string;

/**
 * Tests - CLI - Commands - Database - Rotate Database Pepper - Stops When Another Change Took Over During The Upload.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_RotateDatabasePepper_StopsWhenAnotherChangeTookOverDuringTheUpload_Run = Promise<void>;

/**
 * Tests - CLI - Commands - Database - Round Trip - Keeps Links Trackers And Settings Identical From Config To The Databases And Back.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_RoundTrip_KeepsLinksTrackersAndSettingsIdenticalFromConfigToTheDatabasesAndBack_Original = Lib_Schema_Config & {};

export type Tests_Cli_Commands_Database_RoundTrip_KeepsLinksTrackersAndSettingsIdenticalFromConfigToTheDatabasesAndBack_Config = Lib_Schema_Config & {};

/**
 * Tests - CLI - Commands - Database - Run Enable.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_RunEnable_Answers = Array<boolean | string>;

export type Tests_Cli_Commands_Database_RunEnable_Returns = Promise<void>;

/**
 * Tests - CLI - Commands - Database - Sign In.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_SignIn_Name = string;

export type Tests_Cli_Commands_Database_SignIn_Key = string;

export type Tests_Cli_Commands_Database_SignIn_Returns_Status = number;

export type Tests_Cli_Commands_Database_SignIn_Returns_Body = unknown;

export type Tests_Cli_Commands_Database_SignIn_Returns = Promise<{
  status: Tests_Cli_Commands_Database_SignIn_Returns_Status;
  body: Tests_Cli_Commands_Database_SignIn_Returns_Body;
}>;

export type Tests_Cli_Commands_Database_SignIn_Response = Response;

/**
 * Tests - CLI - Commands - Database - Worker Folder Hints - Adds Worker To The Missed QR Code Line.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_WorkerFolderHints_AddsWorkerToTheMissedQRCodeLine_Output = string;

/**
 * Tests - CLI - Commands - Database - Worker Folder Hints - Adds Worker To The Pending Restore Message.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_WorkerFolderHints_AddsWorkerToThePendingRestoreMessage_Output = string;

/**
 * Tests - CLI - Commands - Database - Worker Folder Hints - Connects With The Real Config Path And The Env Beside It.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_WorkerFolderHints_ConnectsWithTheRealConfigPathAndTheEnvBesideIt_ProdPath = string;

export type Tests_Cli_Commands_Database_WorkerFolderHints_ConnectsWithTheRealConfigPathAndTheEnvBesideIt_Connection = Shared_DatabaseConnection;

/**
 * Tests - CLI - Commands - Database - Worker Folder Hints - Names The Worker Env And Worker When The Pepper Does Not Match.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_WorkerFolderHints_NamesTheWorkerEnvAndWorkerWhenThePepperDoesNotMatch_FolderDir = string;

export type Tests_Cli_Commands_Database_WorkerFolderHints_NamesTheWorkerEnvAndWorkerWhenThePepperDoesNotMatch_Run = Promise<unknown>;

/**
 * Tests - CLI - Commands - Database - Worker Folder Hints - Names The Worker Folder For Pending QR Codes.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_WorkerFolderHints_NamesTheWorkerFolderForPendingQRCodes_PhoneKey = string;

/**
 * Tests - CLI - Commands - Database - Worker Folder Hints - Names The Worker Folder In Shared Deploy Messages.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_WorkerFolderHints_NamesTheWorkerFolderInSharedDeployMessages_LooseConfigPath = string;

/**
 * Tests - CLI - Commands - Database - Worker Folder Hints - Names The Worker Folder When Database Mode Is Already On.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_WorkerFolderHints_NamesTheWorkerFolderWhenDatabaseModeIsAlreadyOn_Run = Promise<void>;

/**
 * Tests - CLI - Commands - Database - Worker Folder Hints - Names The Worker Folder When Old Keys Need A Terminal.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_WorkerFolderHints_NamesTheWorkerFolderWhenOldKeysNeedATerminal_OldKey = string;

/**
 * Tests - CLI - Commands - Database - Worker Folder Hints - Names The Worker Folder When The Auth Database Needs An Update.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_WorkerFolderHints_NamesTheWorkerFolderWhenTheAuthDatabaseNeedsAnUpdate_Run = Promise<unknown>;

/**
 * Tests - CLI - Commands - Database - Worker Folder Hints - Names The Worker Folder When The Databases Are Still In Use.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_WorkerFolderHints_NamesTheWorkerFolderWhenTheDatabasesAreStillInUse_Run = Promise<void>;

/**
 * Tests - CLI - Commands - Database - Worker Folder Hints - Reads The Workers Dev Host Only For Commands That Need It.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Database_WorkerFolderHints_ReadsTheWorkersDevHostOnlyForCommandsThatNeedIt_WorkersDevSettings = Lib_Schema_SettingsConfig & {};

export type Tests_Cli_Commands_Database_WorkerFolderHints_ReadsTheWorkersDevHostOnlyForCommandsThatNeedIt_DevPath = string;

export type Tests_Cli_Commands_Database_WorkerFolderHints_ReadsTheWorkersDevHostOnlyForCommandsThatNeedIt_SubdomainSpy = MockInstance;

export type Tests_Cli_Commands_Database_WorkerFolderHints_ReadsTheWorkersDevHostOnlyForCommandsThatNeedIt_WithoutHost = Shared_DatabaseConnection;
