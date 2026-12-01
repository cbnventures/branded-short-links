import type { Logger } from '@cbnventures/nova/toolkit';
import type { Mock, MockInstance } from 'vitest';

import type {
  Lib_Schema_Config,
  Lib_Schema_NotifierConfig,
} from '../../../lib/schema.d.ts';

/**
 * Tests - CLI - Menu - Notifiers.
 *
 * @since 2.2.2
 */
export type Tests_Cli_Menu_Notifiers_ConfigPath = string;

export type Tests_Cli_Menu_Notifiers_ValidationMessages = string[];

export type Tests_Cli_Menu_Notifiers_InitialValues = Record<string, unknown>;

export type Tests_Cli_Menu_Notifiers_SelectedChoices = Record<string, unknown[]>;

export type Tests_Cli_Menu_Notifiers_QuestionTypes = Record<string, string>;

/**
 * Tests - CLI - Menu - Notifiers - Answer Prompts.
 *
 * @since 2.2.2
 */
export type Tests_Cli_Menu_Notifiers_AnswerPrompts_Answers = Record<string, unknown>[];

export type Tests_Cli_Menu_Notifiers_AnswerPrompts_Returns = void;

export type Tests_Cli_Menu_Notifiers_AnswerPrompts_Queue = Record<string, unknown>[];

export type Tests_Cli_Menu_Notifiers_AnswerPrompts_PromptsUnknown = unknown;

export type Tests_Cli_Menu_Notifiers_AnswerPrompts_MockedPrompts = Mock & {};

export type Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext_Questions = object | object[];

export type Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext_Returns = Promise<Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext_Answer>;

export type Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext = (questions: Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext_Questions) => Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext_Returns;

export type Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext_List = object[];

export type Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext_Answer = Record<string, unknown>;

export type Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext_Name = string;

export type Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext_Type = string;

export type Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext_Validate = unknown;

export type Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext_Choices = unknown;

export type Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext_Value = unknown;

export type Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext_Attempts = string[];

export type Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext_Result = unknown;

/**
 * Tests - CLI - Menu - Notifiers - CLI Commands Notifier JS.
 *
 * @since 2.2.2
 */
export type Tests_Cli_Menu_Notifiers_CliCommandsNotifierJs_Actual = Record<string, unknown>;

export type Tests_Cli_Menu_Notifiers_CliCommandsNotifierJs_TestNotifierMock = Mock & {};

/**
 * Tests - CLI - Menu - Notifiers - Notifiers Menu - Adds A Notifier After Checking Each Field.
 *
 * @since 2.2.2
 */
export type Tests_Cli_Menu_Notifiers_NotifiersMenu_AddsANotifierAfterCheckingEachField_InfoSpy = MockInstance<typeof Logger.info>;

/**
 * Tests - CLI - Menu - Notifiers - Notifiers Menu - Changes The Service During An Edit Without Carrying Old Values.
 *
 * @since 2.2.2
 */
export type Tests_Cli_Menu_Notifiers_NotifiersMenu_ChangesTheServiceDuringAnEditWithoutCarryingOldValues_InfoSpy = MockInstance<typeof Logger.info>;

/**
 * Tests - CLI - Menu - Notifiers - Notifiers Menu - Edits A Notifier With Its Saved Values As Defaults.
 *
 * @since 2.2.2
 */
export type Tests_Cli_Menu_Notifiers_NotifiersMenu_EditsANotifierWithItsSavedValuesAsDefaults_InfoSpy = MockInstance<typeof Logger.info>;

/**
 * Tests - CLI - Menu - Notifiers - Notifiers Menu - Lists Notifiers Or Says There Are None.
 *
 * @since 2.2.2
 */
export type Tests_Cli_Menu_Notifiers_NotifiersMenu_ListsNotifiersOrSaysThereAreNone_InfoSpy = MockInstance<typeof Logger.info>;

/**
 * Tests - CLI - Menu - Notifiers - Notifiers Menu - Removes And Tests Notifiers And Reports Failures.
 *
 * @since 2.2.2
 */
export type Tests_Cli_Menu_Notifiers_NotifiersMenu_RemovesAndTestsNotifiersAndReportsFailures_InfoSpy = MockInstance<typeof Logger.info>;

export type Tests_Cli_Menu_Notifiers_NotifiersMenu_RemovesAndTestsNotifiersAndReportsFailures_ErrorSpy = MockInstance<typeof Logger.error>;

/**
 * Tests - CLI - Menu - Notifiers - Notifiers Menu - Reports A Duplicate Name Instead Of Saving.
 *
 * @since 2.2.2
 */
export type Tests_Cli_Menu_Notifiers_NotifiersMenu_ReportsADuplicateNameInsteadOfSaving_ErrorSpy = MockInstance<typeof Logger.error>;

/**
 * Tests - CLI - Menu - Notifiers - Notifiers Menu - Stops Quietly When A Prompt Is Cancelled.
 *
 * @since 2.2.2
 */
export type Tests_Cli_Menu_Notifiers_NotifiersMenu_StopsQuietlyWhenAPromptIsCancelled_Before = string;

/**
 * Tests - CLI - Menu - Notifiers - Prompts.
 *
 * @since 2.2.2
 */
export type Tests_Cli_Menu_Notifiers_Prompts_PromptsDefault = Mock & {};

/**
 * Tests - CLI - Menu - Notifiers - Saved Notifiers.
 *
 * @since 2.2.2
 */
export type Tests_Cli_Menu_Notifiers_SavedNotifiers_Returns = Lib_Schema_NotifierConfig[];

export type Tests_Cli_Menu_Notifiers_SavedNotifiers_Config = Lib_Schema_Config & {};

/**
 * Tests - CLI - Menu - Notifiers - Seed Notifiers.
 *
 * @since 2.2.2
 */
export type Tests_Cli_Menu_Notifiers_SeedNotifiers_Notifiers = Record<string, unknown>[];

export type Tests_Cli_Menu_Notifiers_SeedNotifiers_Returns = void;

export type Tests_Cli_Menu_Notifiers_SeedNotifiers_ConfigJson = string;
