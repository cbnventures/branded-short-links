import type { SpawnSyncReturns } from 'node:child_process';

import type chalk from 'chalk';
import type { MockInstance } from 'vitest';

import type { validateConfig } from '../../../../cli/commands/validate.js';
import type {
  Lib_Schema_AppAccessUserConfig,
  Lib_Schema_Config,
} from '../../../lib/schema.d.ts';

/**
 * Tests - CLI - Commands - Access.
 *
 * @since 2.1.0
 */
export type Tests_Cli_Commands_Access_BaseConfig = Lib_Schema_Config & {};

export type Tests_Cli_Commands_Access_TsxLoader = string;

/**
 * Tests - CLI - Commands - Access - Access Commands.
 *
 * @since 2.1.0
 */
export type Tests_Cli_Commands_Access_AccessCommands_TempDir = string | undefined;

export type Tests_Cli_Commands_Access_AccessCommands_ConfigPath = string | undefined;

export type Tests_Cli_Commands_Access_AccessCommands_OsTmpDir = string;

export type Tests_Cli_Commands_Access_AccessCommands_TempDirPath = string;

/**
 * Tests - CLI - Commands - Access - Access Commands - Accepts The Random Format Silently And Refuses The Short Formats.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Access_AccessCommands_AcceptsTheRandomFormatSilentlyAndRefusesTheShortFormats_RemovedMessage = string;

/**
 * Tests - CLI - Commands - Access - Access Commands - Adds And Normalizes An Access User.
 *
 * @since 2.1.0
 */
export type Tests_Cli_Commands_Access_AccessCommands_AddsAndNormalizesAnAccessUser_User = Lib_Schema_AppAccessUserConfig & {};

export type Tests_Cli_Commands_Access_AccessCommands_AddsAndNormalizesAnAccessUser_SavedConfig = Lib_Schema_Config & {};

/**
 * Tests - CLI - Commands - Access - Access Commands - Builds A Percent Encoded Add Worker Url.
 *
 * @since 2.2.0
 */
export type Tests_Cli_Commands_Access_AccessCommands_BuildsAPercentEncodedAddWorkerUrl_AddWorkerUrl = string;

/**
 * Tests - CLI - Commands - Access - Access Commands - Generates Only Bsl Keys.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Access_AccessCommands_GeneratesOnlyBslKeys_FirstKey = string;

export type Tests_Cli_Commands_Access_AccessCommands_GeneratesOnlyBslKeys_SecondKey = string;

/**
 * Tests - CLI - Commands - Access - Access Commands - Lists Each User With The Last 4 Characters Of Its Key And Never The Key.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Access_AccessCommands_ListsEachUserWithTheLast4CharactersOfItsKeyAndNeverTheKey_Zoe = Lib_Schema_AppAccessUserConfig & {};

export type Tests_Cli_Commands_Access_AccessCommands_ListsEachUserWithTheLast4CharactersOfItsKeyAndNeverTheKey_Jacky = Lib_Schema_AppAccessUserConfig & {};

export type Tests_Cli_Commands_Access_AccessCommands_ListsEachUserWithTheLast4CharactersOfItsKeyAndNeverTheKey_SavedConfig_AppAccess_Users = Lib_Schema_AppAccessUserConfig[];

export type Tests_Cli_Commands_Access_AccessCommands_ListsEachUserWithTheLast4CharactersOfItsKeyAndNeverTheKey_SavedConfig_AppAccess = {
  users: Tests_Cli_Commands_Access_AccessCommands_ListsEachUserWithTheLast4CharactersOfItsKeyAndNeverTheKey_SavedConfig_AppAccess_Users;
};

export type Tests_Cli_Commands_Access_AccessCommands_ListsEachUserWithTheLast4CharactersOfItsKeyAndNeverTheKey_SavedConfig = {
  app_access: Tests_Cli_Commands_Access_AccessCommands_ListsEachUserWithTheLast4CharactersOfItsKeyAndNeverTheKey_SavedConfig_AppAccess;
};

export type Tests_Cli_Commands_Access_AccessCommands_ListsEachUserWithTheLast4CharactersOfItsKeyAndNeverTheKey_Result = SpawnSyncReturns<string>;

/**
 * Tests - CLI - Commands - Access - Access Commands - Lists Users In Code Point Order Like The Database Does.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Access_AccessCommands_ListsUsersInCodePointOrderLikeTheDatabaseDoes_Returns = void;

/**
 * Tests - CLI - Commands - Access - Access Commands - Points The Add Worker Url At The Workers Dev Host Without A Base Domain.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Access_AccessCommands_PointsTheAddWorkerUrlAtTheWorkersDevHostWithoutABaseDomain_SubdomainSpy = MockInstance;

export type Tests_Cli_Commands_Access_AccessCommands_PointsTheAddWorkerUrlAtTheWorkersDevHostWithoutABaseDomain_AddWorkerUrl = string;

/**
 * Tests - CLI - Commands - Access - Access Commands - Prints The Qr Code From The Qr Subcommand.
 *
 * @since 2.2.0
 */
export type Tests_Cli_Commands_Access_AccessCommands_PrintsTheQrCodeFromTheQrSubcommand_User = Lib_Schema_AppAccessUserConfig & {};

export type Tests_Cli_Commands_Access_AccessCommands_PrintsTheQrCodeFromTheQrSubcommand_CliPath = string;

export type Tests_Cli_Commands_Access_AccessCommands_PrintsTheQrCodeFromTheQrSubcommand_Result = SpawnSyncReturns<string>;

/**
 * Tests - CLI - Commands - Access - Access Commands - Reads The Add Worker Url From The Config.
 *
 * @since 2.2.0
 */
export type Tests_Cli_Commands_Access_AccessCommands_ReadsTheAddWorkerUrlFromTheConfig_User = Lib_Schema_AppAccessUserConfig & {};

export type Tests_Cli_Commands_Access_AccessCommands_ReadsTheAddWorkerUrlFromTheConfig_AddWorkerUrl = string;

export type Tests_Cli_Commands_Access_AccessCommands_ReadsTheAddWorkerUrlFromTheConfig_ParsedUrl = URL;

/**
 * Tests - CLI - Commands - Access - Access Commands - Rejects An Add Worker Url For An Unknown User.
 *
 * @since 2.2.0
 */
export type Tests_Cli_Commands_Access_AccessCommands_RejectsAnAddWorkerUrlForAnUnknownUser_Returns = void;

/**
 * Tests - CLI - Commands - Access - Access Commands - Rejects Duplicate Access Users.
 *
 * @since 2.1.0
 */
export type Tests_Cli_Commands_Access_AccessCommands_RejectsDuplicateAccessUsers_Returns = void;

/**
 * Tests - CLI - Commands - Access - Access Commands - Removes The App Access Section With The Last User.
 *
 * @since 2.1.0
 */
export type Tests_Cli_Commands_Access_AccessCommands_RemovesTheAppAccessSectionWithTheLastUser_SavedConfig = Lib_Schema_Config & {};

/**
 * Tests - CLI - Commands - Access - Access Commands - Renders The Add Worker Qr Code.
 *
 * @since 2.2.0
 */
export type Tests_Cli_Commands_Access_AccessCommands_RendersTheAddWorkerQrCode_PreviousChalkLevel = typeof chalk['level'];

export type Tests_Cli_Commands_Access_AccessCommands_RendersTheAddWorkerQrCode_QrCode = string;

export type Tests_Cli_Commands_Access_AccessCommands_RendersTheAddWorkerQrCode_Lines = string[];

export type Tests_Cli_Commands_Access_AccessCommands_RendersTheAddWorkerQrCode_ColorQrCode = string;

export type Tests_Cli_Commands_Access_AccessCommands_RendersTheAddWorkerQrCode_ColorLines = string[];

/**
 * Tests - CLI - Commands - Access - Access Commands - Rotates An Access Key.
 *
 * @since 2.1.0
 */
export type Tests_Cli_Commands_Access_AccessCommands_RotatesAnAccessKey_InitialUser = Lib_Schema_AppAccessUserConfig & {};

export type Tests_Cli_Commands_Access_AccessCommands_RotatesAnAccessKey_RotatedUser = Lib_Schema_AppAccessUserConfig & {};

export type Tests_Cli_Commands_Access_AccessCommands_RotatesAnAccessKey_SavedConfig = Lib_Schema_Config & {};

/**
 * Tests - CLI - Commands - Access - Access Commands - Says How To Add A User When Nobody Has App Access.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Access_AccessCommands_SaysHowToAddAUserWhenNobodyHasAppAccess_Result = SpawnSyncReturns<string>;

/**
 * Tests - CLI - Commands - Access - Access Commands - Validates Duplicate Users And The Reserved Shortcode.
 *
 * @since 2.1.0
 */
export type Tests_Cli_Commands_Access_AccessCommands_ValidatesDuplicateUsersAndTheReservedShortcode_InvalidConfig = Lib_Schema_Config & {};

export type Tests_Cli_Commands_Access_AccessCommands_ValidatesDuplicateUsersAndTheReservedShortcode_ConfigContent = string;

export type Tests_Cli_Commands_Access_AccessCommands_ValidatesDuplicateUsersAndTheReservedShortcode_Result = ReturnType<typeof validateConfig>;

/**
 * Tests - CLI - Commands - Access - Access Commands - Writes App Access To The Bundled Config.
 *
 * @since 2.2.0
 */
export type Tests_Cli_Commands_Access_AccessCommands_WritesAppAccessToTheBundledConfig_OutputPath = string;

export type Tests_Cli_Commands_Access_AccessCommands_WritesAppAccessToTheBundledConfig_Output = string;

export type Tests_Cli_Commands_Access_AccessCommands_WritesAppAccessToTheBundledConfig_BundleConfigPath = string;

export type Tests_Cli_Commands_Access_AccessCommands_WritesAppAccessToTheBundledConfig_BundledConfig = string;

/**
 * Tests - CLI - Commands - Access - Print Access Token List.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Access_PrintAccessTokenList_Output = string[];

/**
 * Tests - CLI - Commands - Access - Print Access Token List - Asks For A Deploy Instead Of A New Key When The Database Saves No Key Endings Yet.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Access_PrintAccessTokenList_AsksForADeployInsteadOfANewKeyWhenTheDatabaseSavesNoKeyEndingsYet_Returns = void;

/**
 * Tests - CLI - Commands - Access - Print Access Token List - Drops Control Characters From Names And Roles Read Back From The Database.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Access_PrintAccessTokenList_DropsControlCharactersFromNamesAndRolesReadBackFromTheDatabase_Returns = void;

/**
 * Tests - CLI - Commands - Access - Print Access Token List - Keeps The Worker Folder In The Deploy Command Of The Old Short Key Note.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Access_PrintAccessTokenList_KeepsTheWorkerFolderInTheDeployCommandOfTheOldShortKeyNote_Returns = void;

/**
 * Tests - CLI - Commands - Access - Print Access Token List - Leaves Out The Other Computer Line When Only Tokens From This Side Show No Key Ending.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Access_PrintAccessTokenList_LeavesOutTheOtherComputerLineWhenOnlyTokensFromThisSideShowNoKeyEnding_Returns = void;

/**
 * Tests - CLI - Commands - Access - Print Access Token List - Prints Only The Table When Every Key Ending Is Known.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Access_PrintAccessTokenList_PrintsOnlyTheTableWhenEveryKeyEndingIsKnown_Returns = void;

/**
 * Tests - CLI - Commands - Access - Print Access Token List - Says How To Add A Token When Database Mode Has None.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Access_PrintAccessTokenList_SaysHowToAddATokenWhenDatabaseModeHasNone_Returns = void;

/**
 * Tests - CLI - Commands - Access - Print Access Token List - Shows The Role Whose Terminal A Token Is And The Key Ending In Database Mode.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_Access_PrintAccessTokenList_ShowsTheRoleWhoseTerminalATokenIsAndTheKeyEndingInDatabaseMode_Returns = void;
