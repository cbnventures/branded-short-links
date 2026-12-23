import type { SpawnSyncReturns } from 'node:child_process';

import type {
  runLinksAdd,
  runLinksEdit,
  runLinksRemove,
  runTrackersAdd,
  runTrackersEdit,
  runTrackersRemove,
} from '../../../../cli/commands/content-commands.js';
import type {
  addDatabaseToken,
  issueCliToken,
  listDatabaseTokens,
  removeDatabaseToken,
  rotateDatabaseToken,
  showDatabaseTokenQr,
} from '../../../../cli/commands/database-access.js';
import type { pickCliTokenName } from '../../../../cli/commands/database-cli-access.js';
import type {
  addDatabaseLink,
  addDatabaseTracker,
  describeWorkerError,
  editDatabaseLink,
  editDatabaseTracker,
  isKeptValue,
  listDatabaseLinks,
  listDatabaseTrackers,
  removeDatabaseLink,
  startWorkerCommand,
} from '../../../../cli/commands/database-content.js';
import type { rotateDatabasePepper } from '../../../../cli/commands/database-pepper.js';
import type {
  buildAdminNameQuestion,
  disableDatabase,
  enableDatabase,
} from '../../../../cli/commands/database.js';
import type { Runner } from '../../../../lib/worker-api.js';
import type { Lib_Schema_Config, Lib_Schema_DatabaseConfig } from '../../../lib/schema.d.ts';
import type {
  Shared_AccessTokenList,
  Shared_CliAccessToken,
  Shared_DatabaseLink,
  Shared_DatabaseTracker,
  Shared_WorkerApiResult,
} from '../../../shared.d.ts';
import type {
  Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns,
  Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Database,
} from './database-fake.d.ts';

/**
 * Tests - CLI - Commands - Database Terminal.
 *
 * Shared fixtures: the commands imported after XDG_CONFIG_HOME points at a temp
 * directory, the fake Cloudflare account, and the captured output.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_ContentName = string;

export type Tests_Cli_Commands_DatabaseTerminal_AuthName = string;

export type Tests_Cli_Commands_DatabaseTerminal_CommandsModule_AddDatabaseLink = typeof addDatabaseLink;

export type Tests_Cli_Commands_DatabaseTerminal_CommandsModule_AddDatabaseToken = typeof addDatabaseToken;

export type Tests_Cli_Commands_DatabaseTerminal_CommandsModule_AddDatabaseTracker = typeof addDatabaseTracker;

export type Tests_Cli_Commands_DatabaseTerminal_CommandsModule_BuildAdminNameQuestion = typeof buildAdminNameQuestion;

export type Tests_Cli_Commands_DatabaseTerminal_CommandsModule_DescribeWorkerError = typeof describeWorkerError;

export type Tests_Cli_Commands_DatabaseTerminal_CommandsModule_DisableDatabase = typeof disableDatabase;

export type Tests_Cli_Commands_DatabaseTerminal_CommandsModule_EditDatabaseLink = typeof editDatabaseLink;

export type Tests_Cli_Commands_DatabaseTerminal_CommandsModule_EditDatabaseTracker = typeof editDatabaseTracker;

export type Tests_Cli_Commands_DatabaseTerminal_CommandsModule_EnableDatabase = typeof enableDatabase;

export type Tests_Cli_Commands_DatabaseTerminal_CommandsModule_IsKeptValue = typeof isKeptValue;

export type Tests_Cli_Commands_DatabaseTerminal_CommandsModule_IssueCliToken = typeof issueCliToken;

export type Tests_Cli_Commands_DatabaseTerminal_CommandsModule_ListDatabaseLinks = typeof listDatabaseLinks;

export type Tests_Cli_Commands_DatabaseTerminal_CommandsModule_ListDatabaseTokens = typeof listDatabaseTokens;

export type Tests_Cli_Commands_DatabaseTerminal_CommandsModule_ListDatabaseTrackers = typeof listDatabaseTrackers;

export type Tests_Cli_Commands_DatabaseTerminal_CommandsModule_PickCliTokenName = typeof pickCliTokenName;

export type Tests_Cli_Commands_DatabaseTerminal_CommandsModule_RemoveDatabaseLink = typeof removeDatabaseLink;

export type Tests_Cli_Commands_DatabaseTerminal_CommandsModule_RemoveDatabaseToken = typeof removeDatabaseToken;

export type Tests_Cli_Commands_DatabaseTerminal_CommandsModule_RotateDatabasePepper = typeof rotateDatabasePepper;

export type Tests_Cli_Commands_DatabaseTerminal_CommandsModule_RotateDatabaseToken = typeof rotateDatabaseToken;

export type Tests_Cli_Commands_DatabaseTerminal_CommandsModule_RunLinksAdd = typeof runLinksAdd;

export type Tests_Cli_Commands_DatabaseTerminal_CommandsModule_RunLinksEdit = typeof runLinksEdit;

export type Tests_Cli_Commands_DatabaseTerminal_CommandsModule_RunLinksRemove = typeof runLinksRemove;

export type Tests_Cli_Commands_DatabaseTerminal_CommandsModule_RunTrackersAdd = typeof runTrackersAdd;

export type Tests_Cli_Commands_DatabaseTerminal_CommandsModule_RunTrackersEdit = typeof runTrackersEdit;

export type Tests_Cli_Commands_DatabaseTerminal_CommandsModule_RunTrackersRemove = typeof runTrackersRemove;

export type Tests_Cli_Commands_DatabaseTerminal_CommandsModule_ShowDatabaseTokenQr = typeof showDatabaseTokenQr;

export type Tests_Cli_Commands_DatabaseTerminal_CommandsModule_StartWorkerCommand = typeof startWorkerCommand;

export type Tests_Cli_Commands_DatabaseTerminal_CommandsModule = {
  addDatabaseLink: Tests_Cli_Commands_DatabaseTerminal_CommandsModule_AddDatabaseLink;
  addDatabaseToken: Tests_Cli_Commands_DatabaseTerminal_CommandsModule_AddDatabaseToken;
  addDatabaseTracker: Tests_Cli_Commands_DatabaseTerminal_CommandsModule_AddDatabaseTracker;
  buildAdminNameQuestion: Tests_Cli_Commands_DatabaseTerminal_CommandsModule_BuildAdminNameQuestion;
  describeWorkerError: Tests_Cli_Commands_DatabaseTerminal_CommandsModule_DescribeWorkerError;
  disableDatabase: Tests_Cli_Commands_DatabaseTerminal_CommandsModule_DisableDatabase;
  editDatabaseLink: Tests_Cli_Commands_DatabaseTerminal_CommandsModule_EditDatabaseLink;
  editDatabaseTracker: Tests_Cli_Commands_DatabaseTerminal_CommandsModule_EditDatabaseTracker;
  enableDatabase: Tests_Cli_Commands_DatabaseTerminal_CommandsModule_EnableDatabase;
  isKeptValue: Tests_Cli_Commands_DatabaseTerminal_CommandsModule_IsKeptValue;
  issueCliToken: Tests_Cli_Commands_DatabaseTerminal_CommandsModule_IssueCliToken;
  listDatabaseLinks: Tests_Cli_Commands_DatabaseTerminal_CommandsModule_ListDatabaseLinks;
  listDatabaseTokens: Tests_Cli_Commands_DatabaseTerminal_CommandsModule_ListDatabaseTokens;
  listDatabaseTrackers: Tests_Cli_Commands_DatabaseTerminal_CommandsModule_ListDatabaseTrackers;
  pickCliTokenName: Tests_Cli_Commands_DatabaseTerminal_CommandsModule_PickCliTokenName;
  removeDatabaseLink: Tests_Cli_Commands_DatabaseTerminal_CommandsModule_RemoveDatabaseLink;
  removeDatabaseToken: Tests_Cli_Commands_DatabaseTerminal_CommandsModule_RemoveDatabaseToken;
  rotateDatabasePepper: Tests_Cli_Commands_DatabaseTerminal_CommandsModule_RotateDatabasePepper;
  rotateDatabaseToken: Tests_Cli_Commands_DatabaseTerminal_CommandsModule_RotateDatabaseToken;
  runLinksAdd: Tests_Cli_Commands_DatabaseTerminal_CommandsModule_RunLinksAdd;
  runLinksEdit: Tests_Cli_Commands_DatabaseTerminal_CommandsModule_RunLinksEdit;
  runLinksRemove: Tests_Cli_Commands_DatabaseTerminal_CommandsModule_RunLinksRemove;
  runTrackersAdd: Tests_Cli_Commands_DatabaseTerminal_CommandsModule_RunTrackersAdd;
  runTrackersEdit: Tests_Cli_Commands_DatabaseTerminal_CommandsModule_RunTrackersEdit;
  runTrackersRemove: Tests_Cli_Commands_DatabaseTerminal_CommandsModule_RunTrackersRemove;
  showDatabaseTokenQr: Tests_Cli_Commands_DatabaseTerminal_CommandsModule_ShowDatabaseTokenQr;
  startWorkerCommand: Tests_Cli_Commands_DatabaseTerminal_CommandsModule_StartWorkerCommand;
} | undefined;

export type Tests_Cli_Commands_DatabaseTerminal_OriginalXdgConfigHome = string | undefined;

export type Tests_Cli_Commands_DatabaseTerminal_ConfigHome = string;

export type Tests_Cli_Commands_DatabaseTerminal_TempDir = string;

export type Tests_Cli_Commands_DatabaseTerminal_ConfigPath = string;

export type Tests_Cli_Commands_DatabaseTerminal_Fake = Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns | undefined;

export type Tests_Cli_Commands_DatabaseTerminal_ReadOutput = () => string;

export type Tests_Cli_Commands_DatabaseTerminal_StdinTty = boolean | undefined;

export type Tests_Cli_Commands_DatabaseTerminal_StdoutTty = boolean | undefined;

/**
 * Tests - CLI - Commands - Database Terminal - Access List - Lists Every Active Token With Its Role Owner And Key Ending Without The Lock Or The Pepper.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_AccessList_ListsEveryActiveTokenWithItsRoleOwnerAndKeyEndingWithoutTheLockOrThePepper_Second = Shared_CliAccessToken & {};

export type Tests_Cli_Commands_DatabaseTerminal_AccessList_ListsEveryActiveTokenWithItsRoleOwnerAndKeyEndingWithoutTheLockOrThePepper_List = Shared_AccessTokenList & {};

export type Tests_Cli_Commands_DatabaseTerminal_AccessList_ListsEveryActiveTokenWithItsRoleOwnerAndKeyEndingWithoutTheLockOrThePepper_Statements = string[];

/**
 * Tests - CLI - Commands - Database Terminal - Access List - Shows Only This Computer S Key Ending While The Database Saves None Yet.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_AccessList_ShowsOnlyThisComputerSKeyEndingWhileTheDatabaseSavesNoneYet_List = Shared_AccessTokenList & {};

/**
 * Tests - CLI - Commands - Database Terminal - Add Second Computer.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_AddSecondComputer_Returns = Promise<Shared_CliAccessToken>;

export type Tests_Cli_Commands_DatabaseTerminal_AddSecondComputer_SecondDir = string;

export type Tests_Cli_Commands_DatabaseTerminal_AddSecondComputer_SecondConfigPath = string;

export type Tests_Cli_Commands_DatabaseTerminal_AddSecondComputer_Config = Record<string, unknown>;

/**
 * Tests - CLI - Commands - Database Terminal - Base Config.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_BaseConfig_Returns = Lib_Schema_Config & {};

/**
 * Tests - CLI - Commands - Database Terminal - Change Before Write.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_ChangeBeforeWrite_Sql = string;

export type Tests_Cli_Commands_DatabaseTerminal_ChangeBeforeWrite_Returns = void;

export type Tests_Cli_Commands_DatabaseTerminal_ChangeBeforeWrite_Original = typeof Runner['send'] | undefined;

export type Tests_Cli_Commands_DatabaseTerminal_ChangeBeforeWrite_Changed = boolean;

export type Tests_Cli_Commands_DatabaseTerminal_ChangeBeforeWrite_IsWrite = boolean;

/**
 * Tests - CLI - Commands - Database Terminal - Get Fake.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_GetFake_Returns = Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns & {};

/**
 * Tests - CLI - Commands - Database Terminal - Get Module.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_AddDatabaseLink = typeof addDatabaseLink;

export type Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_AddDatabaseToken = typeof addDatabaseToken;

export type Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_AddDatabaseTracker = typeof addDatabaseTracker;

export type Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_BuildAdminNameQuestion = typeof buildAdminNameQuestion;

export type Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_DescribeWorkerError = typeof describeWorkerError;

export type Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_DisableDatabase = typeof disableDatabase;

export type Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_EditDatabaseLink = typeof editDatabaseLink;

export type Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_EditDatabaseTracker = typeof editDatabaseTracker;

export type Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_EnableDatabase = typeof enableDatabase;

export type Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_IsKeptValue = typeof isKeptValue;

export type Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_IssueCliToken = typeof issueCliToken;

export type Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_ListDatabaseLinks = typeof listDatabaseLinks;

export type Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_ListDatabaseTokens = typeof listDatabaseTokens;

export type Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_ListDatabaseTrackers = typeof listDatabaseTrackers;

export type Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_PickCliTokenName = typeof pickCliTokenName;

export type Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_RemoveDatabaseLink = typeof removeDatabaseLink;

export type Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_RemoveDatabaseToken = typeof removeDatabaseToken;

export type Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_RotateDatabasePepper = typeof rotateDatabasePepper;

export type Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_RotateDatabaseToken = typeof rotateDatabaseToken;

export type Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_RunLinksAdd = typeof runLinksAdd;

export type Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_RunLinksEdit = typeof runLinksEdit;

export type Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_RunLinksRemove = typeof runLinksRemove;

export type Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_RunTrackersAdd = typeof runTrackersAdd;

export type Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_RunTrackersEdit = typeof runTrackersEdit;

export type Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_RunTrackersRemove = typeof runTrackersRemove;

export type Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_ShowDatabaseTokenQr = typeof showDatabaseTokenQr;

export type Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_StartWorkerCommand = typeof startWorkerCommand;

export type Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns = {
  addDatabaseLink: Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_AddDatabaseLink;
  addDatabaseToken: Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_AddDatabaseToken;
  addDatabaseTracker: Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_AddDatabaseTracker;
  buildAdminNameQuestion: Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_BuildAdminNameQuestion;
  describeWorkerError: Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_DescribeWorkerError;
  disableDatabase: Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_DisableDatabase;
  editDatabaseLink: Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_EditDatabaseLink;
  editDatabaseTracker: Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_EditDatabaseTracker;
  enableDatabase: Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_EnableDatabase;
  isKeptValue: Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_IsKeptValue;
  issueCliToken: Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_IssueCliToken;
  listDatabaseLinks: Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_ListDatabaseLinks;
  listDatabaseTokens: Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_ListDatabaseTokens;
  listDatabaseTrackers: Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_ListDatabaseTrackers;
  pickCliTokenName: Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_PickCliTokenName;
  removeDatabaseLink: Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_RemoveDatabaseLink;
  removeDatabaseToken: Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_RemoveDatabaseToken;
  rotateDatabasePepper: Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_RotateDatabasePepper;
  rotateDatabaseToken: Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_RotateDatabaseToken;
  runLinksAdd: Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_RunLinksAdd;
  runLinksEdit: Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_RunLinksEdit;
  runLinksRemove: Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_RunLinksRemove;
  runTrackersAdd: Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_RunTrackersAdd;
  runTrackersEdit: Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_RunTrackersEdit;
  runTrackersRemove: Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_RunTrackersRemove;
  showDatabaseTokenQr: Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_ShowDatabaseTokenQr;
  startWorkerCommand: Tests_Cli_Commands_DatabaseTerminal_GetModule_Returns_StartWorkerCommand;
};

/**
 * Tests - CLI - Commands - Database Terminal - Link And Tracker Subcommands - Adds Edits And Removes A Link In Config Json With A Backup Readable Only By Its Owner.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_LinkAndTrackerSubcommands_AddsEditsAndRemovesALinkInConfigJsonWithABackupReadableOnlyByItsOwner_Backups = string[];

/**
 * Tests - CLI - Commands - Database Terminal - Link And Tracker Subcommands - Adds Edits And Removes Links And Trackers Through The Worker And Keeps Tracker Secrets.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_LinkAndTrackerSubcommands_AddsEditsAndRemovesLinksAndTrackersThroughTheWorkerAndKeepsTrackerSecrets_Before = string;

/**
 * Tests - CLI - Commands - Database Terminal - Link And Tracker Subcommands - Changes Only The Tracker Fields Given And Keeps The Rest In Config Json.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_LinkAndTrackerSubcommands_ChangesOnlyTheTrackerFieldsGivenAndKeepsTheRestInConfigJson_Edited = Lib_Schema_Config['trackers'];

/**
 * Tests - CLI - Commands - Database Terminal - Link And Tracker Subcommands - Exits 1 And Saves Nothing When The Link Or Tracker Changed Elsewhere.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_LinkAndTrackerSubcommands_Exits1AndSavesNothingWhenTheLinkOrTrackerChangedElsewhere_Kept = Record<string, unknown>[];

/**
 * Tests - CLI - Commands - Database Terminal - Link And Tracker Subcommands - Runs Bsl Links Add And Bsl Trackers Edit From Flags Without A Terminal.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_LinkAndTrackerSubcommands_RunsBslLinksAddAndBslTrackersEditFromFlagsWithoutATerminal_Results = SpawnSyncReturns<string>[];

/**
 * Tests - CLI - Commands - Database Terminal - Link And Tracker Subcommands - Stops With The Menu Wording And The Option To Fix Before Anything Is Saved.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_LinkAndTrackerSubcommands_StopsWithTheMenuWordingAndTheOptionToFixBeforeAnythingIsSaved_Before = string;

/**
 * Tests - CLI - Commands - Database Terminal - Links And Trackers From The Terminal - Adds The Worker Flag To Worker Error Hints.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_AddsTheWorkerFlagToWorkerErrorHints_WorkerConfigPath = string;

/**
 * Tests - CLI - Commands - Database Terminal - Links And Trackers From The Terminal - Asks For A New Token Only Once In One Command.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_AsksForANewTokenOnlyOnceInOneCommand_Issued = Record<string, unknown>[];

/**
 * Tests - CLI - Commands - Database Terminal - Links And Trackers From The Terminal - Asks For A New Token When The Stored One Was Removed.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_AsksForANewTokenWhenTheStoredOneWasRemoved_Links = Shared_DatabaseLink[];

/**
 * Tests - CLI - Commands - Database Terminal - Links And Trackers From The Terminal - Counts The Read After A Conflict In The Same One New Token.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_CountsTheReadAfterAConflictInTheSameOneNewToken_Run = Promise<void>;

/**
 * Tests - CLI - Commands - Database Terminal - Links And Trackers From The Terminal - Explains Paused Writes With The App Wording.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_ExplainsPausedWritesWithTheAppWording_Run = Promise<void>;

/**
 * Tests - CLI - Commands - Database Terminal - Links And Trackers From The Terminal - Keeps The Worker Message For A 403 From The Worker.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_KeepsTheWorkerMessageForA403FromTheWorker_RoleRefused = Shared_WorkerApiResult;

/**
 * Tests - CLI - Commands - Database Terminal - Links And Trackers From The Terminal - Keeps Tracker Secrets That The Edit Leaves As They Are.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_KeepsTrackerSecretsThatTheEditLeavesAsTheyAre_Listed = Shared_DatabaseTracker[];

export type Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_KeepsTrackerSecretsThatTheEditLeavesAsTheyAre_Tracker = Shared_DatabaseTracker | undefined;

export type Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_KeepsTrackerSecretsThatTheEditLeavesAsTheyAre_Edited = boolean;

/**
 * Tests - CLI - Commands - Database Terminal - Links And Trackers From The Terminal - Lists Adds Edits And Removes Links Through The Worker.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_ListsAddsEditsAndRemovesLinksThroughTheWorker_Links = Shared_DatabaseLink[];

export type Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_ListsAddsEditsAndRemovesLinksThroughTheWorker_Docs = Shared_DatabaseLink | undefined;

export type Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_ListsAddsEditsAndRemovesLinksThroughTheWorker_Edited = boolean;

export type Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_ListsAddsEditsAndRemovesLinksThroughTheWorker_Added = Shared_DatabaseLink | undefined;

export type Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_ListsAddsEditsAndRemovesLinksThroughTheWorker_Removed = boolean;

/**
 * Tests - CLI - Commands - Database Terminal - Links And Trackers From The Terminal - Makes At Most One New Token Across Every Request Of A Command.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_MakesAtMostOneNewTokenAcrossEveryRequestOfACommand_Run = Promise<void>;

/**
 * Tests - CLI - Commands - Database Terminal - Links And Trackers From The Terminal - Names The Worker Errors In Plain Words.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_NamesTheWorkerErrorsInPlainWords_Messages = string[];

/**
 * Tests - CLI - Commands - Database Terminal - Links And Trackers From The Terminal - Removes A Link And A Tracker By Name.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_RemovesALinkAndATrackerByName_Run = Promise<void>;

/**
 * Tests - CLI - Commands - Database Terminal - Links And Trackers From The Terminal - Runs Bsl Links Remove And Bsl Trackers Remove Through The Worker In Database Mode.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_RunsBslLinksRemoveAndBslTrackersRemoveThroughTheWorkerInDatabaseMode_Results = SpawnSyncReturns<string>[];

/**
 * Tests - CLI - Commands - Database Terminal - Links And Trackers From The Terminal - Says So And Stops Without A Terminal When The Token No Longer Works.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_SaysSoAndStopsWithoutATerminalWhenTheTokenNoLongerWorks_Stored = Shared_CliAccessToken & {};

export type Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_SaysSoAndStopsWithoutATerminalWhenTheTokenNoLongerWorks_Run = Promise<Shared_DatabaseLink[]>;

/**
 * Tests - CLI - Commands - Database Terminal - Links And Trackers From The Terminal - Says When Cloudflare Security Rules Block A Request Before The Worker.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_SaysWhenCloudflareSecurityRulesBlockARequestBeforeTheWorker_SecurityPage = Shared_WorkerApiResult & {};

/**
 * Tests - CLI - Commands - Database Terminal - Links And Trackers From The Terminal - Shows The Current Values And Saves Nothing When The Link Changed.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_ShowsTheCurrentValuesAndSavesNothingWhenTheLinkChanged_Docs = Shared_DatabaseLink | undefined;

export type Tests_Cli_Commands_DatabaseTerminal_LinksAndTrackersFromTheTerminal_ShowsTheCurrentValuesAndSavesNothingWhenTheLinkChanged_Saved = boolean;

/**
 * Tests - CLI - Commands - Database Terminal - Node OS.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_NodeOs_Original = Record<string, unknown>;

/**
 * Tests - CLI - Commands - Database Terminal - Query.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_Query_Name = string;

export type Tests_Cli_Commands_DatabaseTerminal_Query_Sql = string;

export type Tests_Cli_Commands_DatabaseTerminal_Query_Returns = Record<string, unknown>[];

export type Tests_Cli_Commands_DatabaseTerminal_Query_Database = Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Database | undefined;

/**
 * Tests - CLI - Commands - Database Terminal - Read CLI Access.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_ReadCliAccess_Returns = Shared_CliAccessToken & {};

/**
 * Tests - CLI - Commands - Database Terminal - Read Printed Names.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_ReadPrintedNames_Returns = string[];

export type Tests_Cli_Commands_DatabaseTerminal_ReadPrintedNames_Names = string[];

/**
 * Tests - CLI - Commands - Database Terminal - Refuse Call.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_RefuseCall_Index = number;

export type Tests_Cli_Commands_DatabaseTerminal_RefuseCall_Returns = void;

export type Tests_Cli_Commands_DatabaseTerminal_RefuseCall_Original = typeof Runner['send'] | undefined;

export type Tests_Cli_Commands_DatabaseTerminal_RefuseCall_Calls = number;

/**
 * Tests - CLI - Commands - Database Terminal - Run Enable.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_RunEnable_Returns = Promise<void>;

/**
 * Tests - CLI - Commands - Database Terminal - Sign In.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_SignIn_Name = string;

export type Tests_Cli_Commands_DatabaseTerminal_SignIn_Key = string;

export type Tests_Cli_Commands_DatabaseTerminal_SignIn_Returns_Status = number;

export type Tests_Cli_Commands_DatabaseTerminal_SignIn_Returns_Body = unknown;

export type Tests_Cli_Commands_DatabaseTerminal_SignIn_Returns = Promise<{
  status: Tests_Cli_Commands_DatabaseTerminal_SignIn_Returns_Status;
  body: Tests_Cli_Commands_DatabaseTerminal_SignIn_Returns_Body;
}>;

export type Tests_Cli_Commands_DatabaseTerminal_SignIn_Response = Response;

/**
 * Tests - CLI - Commands - Database Terminal - Terminal Access Token - Asks For The Admin Token Name With No Suggested Name.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_AsksForTheAdminTokenNameWithNoSuggestedName_Question = ReturnType<typeof buildAdminNameQuestion>;

export type Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_AsksForTheAdminTokenNameWithNoSuggestedName_Validate = ReturnType<typeof buildAdminNameQuestion>['validate'];

/**
 * Tests - CLI - Commands - Database Terminal - Terminal Access Token - Disable Leaves The Terminal Token Out Of Config Json.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_DisableLeavesTheTerminalTokenOutOfConfigJson_Config = Lib_Schema_Config & {
  cli_access?: unknown;
};

/**
 * Tests - CLI - Commands - Database Terminal - Terminal Access Token - Disable Leaves The Terminal Tokens Of Every Computer Out Of Config Json.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_DisableLeavesTheTerminalTokensOfEveryComputerOutOfConfigJson_Second = Shared_CliAccessToken & {};

export type Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_DisableLeavesTheTerminalTokensOfEveryComputerOutOfConfigJson_OutputBefore = number;

export type Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_DisableLeavesTheTerminalTokensOfEveryComputerOutOfConfigJson_Config = Lib_Schema_Config & {
  cli_access?: unknown;
};

/**
 * Tests - CLI - Commands - Database Terminal - Terminal Access Token - Does Not Create The Terminal Token When Its Lost Insert Lands After The Read Back.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_DoesNotCreateTheTerminalTokenWhenItsLostInsertLandsAfterTheReadBack_Run = Promise<Shared_CliAccessToken>;

/**
 * Tests - CLI - Commands - Database Terminal - Terminal Access Token - Drops One Local Network Suffix From The Computer Name.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_DropsOneLocalNetworkSuffixFromTheComputerName_MacName = string;

/**
 * Tests - CLI - Commands - Database Terminal - Terminal Access Token - Enable Creates The Terminal Token And Never Prints Its Qr Code.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_EnableCreatesTheTerminalTokenAndNeverPrintsItsQRCode_CliAccess = Shared_CliAccessToken & {};

export type Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_EnableCreatesTheTerminalTokenAndNeverPrintsItsQRCode_Output = string;

/**
 * Tests - CLI - Commands - Database Terminal - Terminal Access Token - Keeps An Older Terminal Token Name With A Network Suffix On Reissue And Rotate.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_KeepsAnOlderTerminalTokenNameWithANetworkSuffixOnReissueAndRotate_Config = Record<string, unknown>;

export type Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_KeepsAnOlderTerminalTokenNameWithANetworkSuffixOnReissueAndRotate_Reissued = Shared_CliAccessToken;

export type Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_KeepsAnOlderTerminalTokenNameWithANetworkSuffixOnReissueAndRotate_Rotated = Shared_CliAccessToken & {};

/**
 * Tests - CLI - Commands - Database Terminal - Terminal Access Token - Keeps The New Terminal Key And Says So When The Rotate Outcome Is Unknown.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_KeepsTheNewTerminalKeyAndSaysSoWhenTheRotateOutcomeIsUnknown_Before = Shared_CliAccessToken & {};

export type Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_KeepsTheNewTerminalKeyAndSaysSoWhenTheRotateOutcomeIsUnknown_Run = Promise<void>;

/**
 * Tests - CLI - Commands - Database Terminal - Terminal Access Token - Keeps The New Terminal Key When The Rotate Was Saved But Its Answer Was Lost.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_KeepsTheNewTerminalKeyWhenTheRotateWasSavedButItsAnswerWasLost_Before = Shared_CliAccessToken & {};

export type Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_KeepsTheNewTerminalKeyWhenTheRotateWasSavedButItsAnswerWasLost_After = Shared_CliAccessToken & {};

/**
 * Tests - CLI - Commands - Database Terminal - Terminal Access Token - Keeps The Old App Key When The Lost Rotate Lands After The Read Back.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_KeepsTheOldAppKeyWhenTheLostRotateLandsAfterTheReadBack_Before = Record<string, unknown>[];

/**
 * Tests - CLI - Commands - Database Terminal - Terminal Access Token - Keeps The Old Terminal Key When The Lost Rotate Lands After The Read Back.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_KeepsTheOldTerminalKeyWhenTheLostRotateLandsAfterTheReadBack_Before = Shared_CliAccessToken;

/**
 * Tests - CLI - Commands - Database Terminal - Terminal Access Token - Names The Terminal Token After The Computer.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_NamesTheTerminalTokenAfterTheComputer_LongName = string;

/**
 * Tests - CLI - Commands - Database Terminal - Terminal Access Token - Prints The New App Key Marked Unconfirmed When The Rotate Outcome Is Unknown.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_PrintsTheNewAppKeyMarkedUnconfirmedWhenTheRotateOutcomeIsUnknown_Run = Promise<void>;

/**
 * Tests - CLI - Commands - Database Terminal - Terminal Access Token - Refuses To Rotate The Terminal Token Of Another Computer.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_RefusesToRotateTheTerminalTokenOfAnotherComputer_Second = Shared_CliAccessToken & {};

/**
 * Tests - CLI - Commands - Database Terminal - Terminal Access Token - Refuses To Show A QR Code For The Terminal Token Of Another Computer.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_RefusesToShowAQRCodeForTheTerminalTokenOfAnotherComputer_Second = Shared_CliAccessToken & {};

/**
 * Tests - CLI - Commands - Database Terminal - Terminal Access Token - Removing The Terminal Token Clears It From Config Json.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_RemovingTheTerminalTokenClearsItFromConfigJson_Config = Lib_Schema_DatabaseConfig & {};

/**
 * Tests - CLI - Commands - Database Terminal - Terminal Access Token - Rotate Pepper Gives The Terminal Token A New Key Under The Same Name.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_RotatePepperGivesTheTerminalTokenANewKeyUnderTheSameName_Before = Shared_CliAccessToken & {};

export type Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_RotatePepperGivesTheTerminalTokenANewKeyUnderTheSameName_After = Shared_CliAccessToken & {};

export type Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_RotatePepperGivesTheTerminalTokenANewKeyUnderTheSameName_Backups = string[];

/**
 * Tests - CLI - Commands - Database Terminal - Terminal Access Token - Rotating The Terminal Token Saves Its New Key Without A Qr Code.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_RotatingTheTerminalTokenSavesItsNewKeyWithoutAQRCode_Before = Shared_CliAccessToken & {};

export type Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_RotatingTheTerminalTokenSavesItsNewKeyWithoutAQRCode_After = Shared_CliAccessToken & {};

/**
 * Tests - CLI - Commands - Database Terminal - Terminal Access Token - Shows The New App Key When The Rotate Was Saved But Its Answer Was Lost.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_TerminalAccessToken_ShowsTheNewAppKeyWhenTheRotateWasSavedButItsAnswerWasLost_Before = Record<string, unknown>[];

/**
 * Tests - CLI - Commands - Database Terminal - Worker Folder Hints - Adds Worker To The Hints About Another Computer S Terminal Token.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_WorkerFolderHints_AddsWorkerToTheHintsAboutAnotherComputerSTerminalToken_Second = Shared_CliAccessToken & {};

/**
 * Tests - CLI - Commands - Database Terminal - Worker Folder Hints - Adds Worker To The Missed QR Code Line After Rotate Pepper.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_WorkerFolderHints_AddsWorkerToTheMissedQRCodeLineAfterRotatePepper_Output = string;

/**
 * Tests - CLI - Commands - Database Terminal - Worker Folder Hints - Adds Worker When An App Rotate Is Unconfirmed.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_WorkerFolderHints_AddsWorkerWhenAnAppRotateIsUnconfirmed_Run = Promise<unknown>;

/**
 * Tests - CLI - Commands - Database Terminal - Worker Folder Hints - Adds Worker When A Terminal Rotate Is Unconfirmed.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_WorkerFolderHints_AddsWorkerWhenATerminalRotateIsUnconfirmed_Run = Promise<unknown>;

/**
 * Tests - CLI - Commands - Database Terminal - Worker Folder Hints - Adds Worker When This Computer S Token Has No QR Code.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseTerminal_WorkerFolderHints_AddsWorkerWhenThisComputerSTokenHasNoQRCode_Run = Promise<unknown>;
