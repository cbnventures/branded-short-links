import type { Logger } from '@cbnventures/nova/toolkit';
import type { MockInstance, vi } from 'vitest';

/**
 * Tests - CLI - Menu - Database.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Menu_Database_ConfigPath = string;

/**
 * Tests - CLI - Menu - Database - Access Menu - Adds A Config Mode User And Prints Its Qr Code.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Menu_Database_AccessMenu_AddsAConfigModeUserAndPrintsItsQRCode_Order = number;

/**
 * Tests - CLI - Menu - Database - Access Menu - Asks For A Role In Database Mode.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Menu_Database_AccessMenu_AsksForARoleInDatabaseMode_RoleQuestion = object;

/**
 * Tests - CLI - Menu - Database - Access Menu - Lists Access Tokens Without Asking For A Name In Either Mode.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Menu_Database_AccessMenu_ListsAccessTokensWithoutAskingForANameInEitherMode_Returns = void;

/**
 * Tests - CLI - Menu - Database - Access Menu - Rotates Shows And Removes Config Mode Users From The File.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Menu_Database_AccessMenu_RotatesShowsAndRemovesConfigModeUsersFromTheFile_TokenName = string;

/**
 * Tests - CLI - Menu - Database - Access Menu - Shows The Error And Stays In The Menu.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Menu_Database_AccessMenu_ShowsTheErrorAndStaysInTheMenu_ErrorSpy = MockInstance<typeof Logger.error>;

/**
 * Tests - CLI - Menu - Database - Choose Link Storage - Prints The Purchase Note Above The Choice.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Menu_Database_ChooseLinkStorage_PrintsThePurchaseNoteAboveTheChoice_Storage = 'config' | 'database' | undefined;

export type Tests_Cli_Menu_Database_ChooseLinkStorage_PrintsThePurchaseNoteAboveTheChoice_Question = object;

export type Tests_Cli_Menu_Database_ChooseLinkStorage_PrintsThePurchaseNoteAboveTheChoice_Order = number;

/**
 * Tests - CLI - Menu - Database - Cli Commands Access Js.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Menu_Database_CliCommandsAccessJs_Actual = Record<string, unknown>;

/**
 * Tests - CLI - Menu - Database - Cli Commands Database Access Js.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Menu_Database_CliCommandsDatabaseAccessJs_AddDatabaseTokenMock = ReturnType<typeof vi['fn']>;

export type Tests_Cli_Menu_Database_CliCommandsDatabaseAccessJs_ListDatabaseTokensMock = ReturnType<typeof vi['fn']>;

export type Tests_Cli_Menu_Database_CliCommandsDatabaseAccessJs_RemoveDatabaseTokenMock = ReturnType<typeof vi['fn']>;

export type Tests_Cli_Menu_Database_CliCommandsDatabaseAccessJs_RotateDatabaseTokenMock = ReturnType<typeof vi['fn']>;

export type Tests_Cli_Menu_Database_CliCommandsDatabaseAccessJs_ShowDatabaseTokenQrMock = ReturnType<typeof vi['fn']>;

/**
 * Tests - CLI - Menu - Database - Cli Commands Database Js.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Menu_Database_CliCommandsDatabaseJs_DeleteDatabasesMock = ReturnType<typeof vi['fn']>;

export type Tests_Cli_Menu_Database_CliCommandsDatabaseJs_DisableDatabaseMock = ReturnType<typeof vi['fn']>;

export type Tests_Cli_Menu_Database_CliCommandsDatabaseJs_EnableDatabaseMock = ReturnType<typeof vi['fn']>;

export type Tests_Cli_Menu_Database_CliCommandsDatabaseJs_ExportDatabaseMock = ReturnType<typeof vi['fn']>;

/**
 * Tests - CLI - Menu - Database - Cli Commands Database Pepper Js.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Menu_Database_CliCommandsDatabasePepperJs_RotateDatabasePepperMock = ReturnType<typeof vi['fn']>;

/**
 * Tests - CLI - Menu - Database - Cli Commands Database Restore Js.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Menu_Database_CliCommandsDatabaseRestoreJs_RestoreDatabaseMock = ReturnType<typeof vi['fn']>;

/**
 * Tests - CLI - Menu - Database - Cli Commands Key Output Js.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Menu_Database_CliCommandsKeyOutputJs_Actual = Record<string, unknown>;

/**
 * Tests - CLI - Menu - Database - Database Menu - Leaves The Menu Once The Mode Changed.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Menu_Database_DatabaseMenu_LeavesTheMenuOnceTheModeChanged_PromptCount = number;

/**
 * Tests - CLI - Menu - Database - Database Menu - Offers Enable And Delete In Config Mode.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Menu_Database_DatabaseMenu_OffersEnableAndDeleteInConfigMode_Titles = string[];

/**
 * Tests - CLI - Menu - Database - Database Menu - Offers The Database Commands In Database Mode.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Menu_Database_DatabaseMenu_OffersTheDatabaseCommandsInDatabaseMode_Titles = string[];

/**
 * Tests - CLI - Menu - Database - Prompts.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Menu_Database_Prompts_PromptsDefault = ReturnType<typeof vi['fn']>;

/**
 * Tests - CLI - Menu - Database - Prompt Titles.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Menu_Database_PromptTitles_Index = number;

export type Tests_Cli_Menu_Database_PromptTitles_Returns = string[];

export type Tests_Cli_Menu_Database_PromptTitles_Question = object;

export type Tests_Cli_Menu_Database_PromptTitles_Choices = unknown[];

/**
 * Tests - CLI - Menu - Database - Switch Link Storage - Runs Enable Or Disable Only When The Choice Changed.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Menu_Database_SwitchLinkStorage_RunsEnableOrDisableOnlyWhenTheChoiceChanged_SwitchCalls = unknown[][];

/**
 * Tests - CLI - Menu - Database - Write Config.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Menu_Database_WriteConfig_Mode = 'config' | 'database';

export type Tests_Cli_Menu_Database_WriteConfig_Returns = void;

export type Tests_Cli_Menu_Database_WriteConfig_Settings = Record<string, unknown>;
