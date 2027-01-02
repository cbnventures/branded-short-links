import type { MockInstance } from 'vitest';

import type {
  Lib_Schema_Config,
  Lib_Schema_DatabaseConfig,
  Lib_Schema_NotifierConfig,
} from '../../../lib/schema.d.ts';

/**
 * Tests - CLI - Commands - Notifier.
 *
 * @since 2.2.0
 */
export type Tests_Cli_Commands_Notifier_TestConfigPath = string;

export type Tests_Cli_Commands_Notifier_BaseConfig = Lib_Schema_Config & {};

export type Tests_Cli_Commands_Notifier_Notifier = Lib_Schema_NotifierConfig & {};

export type Tests_Cli_Commands_Notifier_Notifiers = Tests_Cli_Commands_Notifier_Notifier[];

/**
 * Tests - CLI - Commands - Notifier - Notifier Commands.
 *
 * @since 2.2.0
 */
export type Tests_Cli_Commands_Notifier_NotifierCommands_ConfigJson = string;

/**
 * Tests - CLI - Commands - Notifier - Notifier Commands - Adds Lists Tests And Removes Every Notifier Type.
 *
 * @since 2.2.0
 */
export type Tests_Cli_Commands_Notifier_NotifierCommands_AddsListsTestsAndRemovesEveryNotifierType_ConfiguredDiscord = Lib_Schema_NotifierConfig | undefined;

export type Tests_Cli_Commands_Notifier_NotifierCommands_AddsListsTestsAndRemovesEveryNotifierType_FetchSpy = MockInstance<typeof fetch>;

export type Tests_Cli_Commands_Notifier_NotifierCommands_AddsListsTestsAndRemovesEveryNotifierType_HttpNotifier = Lib_Schema_NotifierConfig & {};

export type Tests_Cli_Commands_Notifier_NotifierCommands_AddsListsTestsAndRemovesEveryNotifierType_HttpNotifiers = Tests_Cli_Commands_Notifier_NotifierCommands_AddsListsTestsAndRemovesEveryNotifierType_HttpNotifier[];

/**
 * Tests - CLI - Commands - Notifier - Notifier Commands - Manages Notifiers In Database Mode Configs Without Config Mode Keys.
 *
 * @since 2.3.3
 */
export type Tests_Cli_Commands_Notifier_NotifierCommands_ManagesNotifiersInDatabaseModeConfigsWithoutConfigModeKeys_DatabaseConfig = Lib_Schema_DatabaseConfig & {};

export type Tests_Cli_Commands_Notifier_NotifierCommands_ManagesNotifiersInDatabaseModeConfigsWithoutConfigModeKeys_Replacement = Lib_Schema_NotifierConfig & {};

export type Tests_Cli_Commands_Notifier_NotifierCommands_ManagesNotifiersInDatabaseModeConfigsWithoutConfigModeKeys_FetchSpy = MockInstance<typeof fetch>;

export type Tests_Cli_Commands_Notifier_NotifierCommands_ManagesNotifiersInDatabaseModeConfigsWithoutConfigModeKeys_SavedConfig = Record<string, unknown>;

/**
 * Tests - CLI - Commands - Notifier - Notifier Commands - Prints One Error Line When The Test Command Fails.
 *
 * @since 2.2.2
 */
export type Tests_Cli_Commands_Notifier_NotifierCommands_PrintsOneErrorLineWhenTheTestCommandFails_ErrorSpy = MockInstance;

/**
 * Tests - CLI - Commands - Notifier - Notifier Commands - Rejects Duplicate Names Missing Names And Failed Test Requests.
 *
 * @since 2.2.0
 */
export type Tests_Cli_Commands_Notifier_NotifierCommands_RejectsDuplicateNamesMissingNamesAndFailedTestRequests_Returns = Promise<void>;

/**
 * Tests - CLI - Commands - Notifier - Notifier Commands - Replaces A Complete Notifier And Its Event Selection.
 *
 * @since 2.2.0
 */
export type Tests_Cli_Commands_Notifier_NotifierCommands_ReplacesACompleteNotifierAndItsEventSelection_Replacement = Lib_Schema_NotifierConfig & {};

export type Tests_Cli_Commands_Notifier_NotifierCommands_ReplacesACompleteNotifierAndItsEventSelection_Configured = Lib_Schema_NotifierConfig | undefined;
