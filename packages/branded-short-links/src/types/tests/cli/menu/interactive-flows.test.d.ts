import type { Logger } from '@cbnventures/nova/toolkit';
import type { Mock, MockInstance } from 'vitest';

import type { Lib_Schema_Config } from '../../../lib/schema.d.ts';

/**
 * Tests - CLI - Menu - Interactive Flows.
 *
 * @since 2.2.2
 */
export type Tests_Cli_Menu_InteractiveFlows_PrimaryDir = string;

export type Tests_Cli_Menu_InteractiveFlows_SecondaryDir = string;

export type Tests_Cli_Menu_InteractiveFlows_MissingDir = string;

export type Tests_Cli_Menu_InteractiveFlows_ValidationMessages = string[];

export type Tests_Cli_Menu_InteractiveFlows_InitialValues = Record<string, unknown>;

/**
 * Tests - CLI - Menu - Interactive Flows - Answer Prompts.
 *
 * @since 2.2.2
 */
export type Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_Answers = Record<string, unknown>[];

export type Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_Returns = void;

export type Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_Queue = Record<string, unknown>[];

export type Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_PromptsUnknown = unknown;

export type Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_MockedPrompts = Mock & {};

export type Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_AnswerNext_List = object[];

export type Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_AnswerNext_Answer = Record<string, unknown>;

export type Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_AnswerNext_Questions = object | object[];

export type Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_AnswerNext_Returns = Promise<Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_AnswerNext_Answer>;

export type Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_AnswerNext = (questions: Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_AnswerNext_Questions) => Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_AnswerNext_Returns;

export type Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_AnswerNext_Name = string;

export type Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_AnswerNext_Validate = unknown;

export type Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_AnswerNext_Value = unknown;

export type Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_AnswerNext_Attempts = string[];

export type Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_AnswerNext_Result = unknown;

/**
 * Tests - CLI - Menu - Interactive Flows - CLI Commands Deploy JS.
 *
 * @since 2.2.2
 */
export type Tests_Cli_Menu_InteractiveFlows_CliCommandsDeployJs_DeployMock = Mock & {};

/**
 * Tests - CLI - Menu - Interactive Flows - Interactive Menu.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_SharedXdgDir = string;

export type Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_SharedOriginalXdg = string | undefined;

export type Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_SharedOriginalAppData = string | undefined;

/**
 * Tests - CLI - Menu - Interactive Flows - Interactive Menu - Adds Links After Checking Each Field.
 *
 * @since 2.2.2
 */
export type Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_AddsLinksAfterCheckingEachField_ErrorSpy = MockInstance<typeof Logger.error>;

export type Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_AddsLinksAfterCheckingEachField_Saved = Lib_Schema_Config & {};

/**
 * Tests - CLI - Menu - Interactive Flows - Interactive Menu - Adds One Tracker Of Every Type After Checking Each Field.
 *
 * @since 2.2.2
 */
export type Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_AddsOneTrackerOfEveryTypeAfterCheckingEachField_InfoSpy = MockInstance<typeof Logger.info>;

export type Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_AddsOneTrackerOfEveryTypeAfterCheckingEachField_Saved = Lib_Schema_Config & {};

/**
 * Tests - CLI - Menu - Interactive Flows - Interactive Menu - Changes A Tracker Type By Replacing It.
 *
 * @since 2.2.2
 */
export type Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_ChangesATrackerTypeByReplacingIt_InfoSpy = MockInstance<typeof Logger.info>;

export type Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_ChangesATrackerTypeByReplacingIt_Saved = Lib_Schema_Config & {};

/**
 * Tests - CLI - Menu - Interactive Flows - Interactive Menu - Deploys And Reports A Failed Deploy.
 *
 * @since 2.2.2
 */
export type Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_DeploysAndReportsAFailedDeploy_ErrorSpy = MockInstance<typeof Logger.error>;

/**
 * Tests - CLI - Menu - Interactive Flows - Interactive Menu - Edits And Removes Links.
 *
 * @since 2.2.2
 */
export type Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_EditsAndRemovesLinks_Saved = Lib_Schema_Config & {};

/**
 * Tests - CLI - Menu - Interactive Flows - Interactive Menu - Edits Every Tracker Type With Its Saved Values As Defaults.
 *
 * @since 2.2.2
 */
export type Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_EditsEveryTrackerTypeWithItsSavedValuesAsDefaults_Saved = Lib_Schema_Config & {};

/**
 * Tests - CLI - Menu - Interactive Flows - Interactive Menu - Keeps Database Mode Settings And Leaves The Worker Name Alone.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_KeepsDatabaseModeSettingsAndLeavesTheWorkerNameAlone_Saved = Lib_Schema_Config & {};

/**
 * Tests - CLI - Menu - Interactive Flows - Interactive Menu - Leaves Trackers Alone When A Prompt Is Cancelled.
 *
 * @since 2.2.2
 */
export type Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_LeavesTrackersAloneWhenAPromptIsCancelled_ErrorSpy = MockInstance<typeof Logger.error>;

export type Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_LeavesTrackersAloneWhenAPromptIsCancelled_Before = string;

/**
 * Tests - CLI - Menu - Interactive Flows - Interactive Menu - Picks A Config When Several Are Found.
 *
 * @since 2.2.2
 */
export type Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_PicksAConfigWhenSeveralAreFound_Saved = Lib_Schema_Config & {};

/**
 * Tests - CLI - Menu - Interactive Flows - Interactive Menu - Removes The Base Domain When It Is Left Blank.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_RemovesTheBaseDomainWhenItIsLeftBlank_Saved = Lib_Schema_Config & {};

/**
 * Tests - CLI - Menu - Interactive Flows - Interactive Menu - Removes Trackers Only After Confirmation.
 *
 * @since 2.2.2
 */
export type Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_RemovesTrackersOnlyAfterConfirmation_Saved = Lib_Schema_Config & {};

/**
 * Tests - CLI - Menu - Interactive Flows - Interactive Menu - Says When There Is Nothing To Edit Or Remove.
 *
 * @since 2.2.2
 */
export type Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_SaysWhenThereIsNothingToEditOrRemove_WarnSpy = MockInstance<typeof Logger.warn>;

/**
 * Tests - CLI - Menu - Interactive Flows - Interactive Menu - Sets The Root Page And Fallback Url.
 *
 * @since 2.2.2
 */
export type Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_SetsTheRootPageAndFallbackUrl_InfoSpy = MockInstance<typeof Logger.info>;

export type Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_SetsTheRootPageAndFallbackUrl_Saved = Lib_Schema_Config & {};

/**
 * Tests - CLI - Menu - Interactive Flows - Interactive Menu - Stops Settings When The Config Is Missing Or A Prompt Is Cancelled.
 *
 * @since 2.2.2
 */
export type Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_StopsSettingsWhenTheConfigIsMissingOrAPromptIsCancelled_ErrorSpy = MockInstance<typeof Logger.error>;

/**
 * Tests - CLI - Menu - Interactive Flows - Interactive Menu - Uses The Default Config Folder When None Was Found.
 *
 * @since 2.2.2
 */
export type Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_UsesTheDefaultConfigFolderWhenNoneWasFound_TempHome = string;

export type Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_UsesTheDefaultConfigFolderWhenNoneWasFound_OriginalXdg = string | undefined;

export type Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_UsesTheDefaultConfigFolderWhenNoneWasFound_OriginalCwd = string;

export type Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_UsesTheDefaultConfigFolderWhenNoneWasFound_DefaultPath = string;

/**
 * Tests - CLI - Menu - Interactive Flows - Prompts.
 *
 * @since 2.2.2
 */
export type Tests_Cli_Menu_InteractiveFlows_Prompts_PromptsDefault = Mock & {};

/**
 * Tests - CLI - Menu - Interactive Flows - Saved Config.
 *
 * @since 2.2.2
 */
export type Tests_Cli_Menu_InteractiveFlows_SavedConfig_Dir = string;

export type Tests_Cli_Menu_InteractiveFlows_SavedConfig_Returns = Lib_Schema_Config;

/**
 * Tests - CLI - Menu - Interactive Flows - Seed Config.
 *
 * @since 2.2.2
 */
export type Tests_Cli_Menu_InteractiveFlows_SeedConfig_Dir = string;

export type Tests_Cli_Menu_InteractiveFlows_SeedConfig_Overrides = Record<string, unknown>;

export type Tests_Cli_Menu_InteractiveFlows_SeedConfig_Returns = void;

export type Tests_Cli_Menu_InteractiveFlows_SeedConfig_ConfigJson = string;
