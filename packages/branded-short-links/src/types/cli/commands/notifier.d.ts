import type {
  Lib_Schema_Config,
  Lib_Schema_DatabaseConfig,
  Lib_Schema_NotifierConfig,
} from '../../lib/schema.d.ts';

/**
 * CLI - Commands - Notifier - Add Notifier.
 *
 * @since 2.2.0
 */
export type Cli_Commands_Notifier_AddNotifier_ConfigPath = string;

export type Cli_Commands_Notifier_AddNotifier_Notifier = Lib_Schema_NotifierConfig;

export type Cli_Commands_Notifier_AddNotifier_Returns = void;

export type Cli_Commands_Notifier_AddNotifier_Config = Lib_Schema_Config | Lib_Schema_DatabaseConfig;

export type Cli_Commands_Notifier_AddNotifier_Notifiers = Array<Lib_Schema_NotifierConfig & {}>;

export type Cli_Commands_Notifier_AddNotifier_Parsed = Lib_Schema_NotifierConfig & {};

/**
 * CLI - Commands - Notifier - List Notifiers.
 *
 * @since 2.2.0
 */
export type Cli_Commands_Notifier_ListNotifiers_ConfigPath = string;

export type Cli_Commands_Notifier_ListNotifiers_Returns = Lib_Schema_NotifierConfig[];

export type Cli_Commands_Notifier_ListNotifiers_Config = Lib_Schema_Config | Lib_Schema_DatabaseConfig;

/**
 * CLI - Commands - Notifier - Load Notifier Config.
 *
 * @since 2.3.3
 */
export type Cli_Commands_Notifier_LoadNotifierConfig_ConfigPath = string;

export type Cli_Commands_Notifier_LoadNotifierConfig_Returns = Lib_Schema_Config | Lib_Schema_DatabaseConfig;

export type Cli_Commands_Notifier_LoadNotifierConfig_Raw = unknown;

/**
 * CLI - Commands - Notifier - Remove Notifier.
 *
 * @since 2.2.0
 */
export type Cli_Commands_Notifier_RemoveNotifier_ConfigPath = string;

export type Cli_Commands_Notifier_RemoveNotifier_Name = string;

export type Cli_Commands_Notifier_RemoveNotifier_Returns = void;

export type Cli_Commands_Notifier_RemoveNotifier_Config = Lib_Schema_Config | Lib_Schema_DatabaseConfig;

export type Cli_Commands_Notifier_RemoveNotifier_Notifiers = Array<Lib_Schema_NotifierConfig & {}>;

export type Cli_Commands_Notifier_RemoveNotifier_Filtered = Array<Lib_Schema_NotifierConfig & {}>;

/**
 * CLI - Commands - Notifier - Replace Notifier.
 *
 * @since 2.2.0
 */
export type Cli_Commands_Notifier_ReplaceNotifier_ConfigPath = string;

export type Cli_Commands_Notifier_ReplaceNotifier_Name = string;

export type Cli_Commands_Notifier_ReplaceNotifier_Notifier = Lib_Schema_NotifierConfig;

export type Cli_Commands_Notifier_ReplaceNotifier_Returns = void;

export type Cli_Commands_Notifier_ReplaceNotifier_Config = Lib_Schema_Config | Lib_Schema_DatabaseConfig;

export type Cli_Commands_Notifier_ReplaceNotifier_Notifiers = Array<Lib_Schema_NotifierConfig & {}>;

export type Cli_Commands_Notifier_ReplaceNotifier_Index = number;

export type Cli_Commands_Notifier_ReplaceNotifier_Parsed = Lib_Schema_NotifierConfig & {};

export type Cli_Commands_Notifier_ReplaceNotifier_Duplicate = boolean;

/**
 * CLI - Commands - Notifier - Save Notifier Config.
 *
 * @since 2.3.3
 */
export type Cli_Commands_Notifier_SaveNotifierConfig_ConfigPath = string;

export type Cli_Commands_Notifier_SaveNotifierConfig_Config = Lib_Schema_Config | Lib_Schema_DatabaseConfig;

export type Cli_Commands_Notifier_SaveNotifierConfig_Notifiers = Array<Lib_Schema_NotifierConfig & {}>;

export type Cli_Commands_Notifier_SaveNotifierConfig_Returns = void;

/**
 * CLI - Commands - Notifier - Test Notifier.
 *
 * @since 2.2.0
 */
export type Cli_Commands_Notifier_TestNotifier_ConfigPath = string;

export type Cli_Commands_Notifier_TestNotifier_Name = string;

export type Cli_Commands_Notifier_TestNotifier_Returns = Promise<void>;

export type Cli_Commands_Notifier_TestNotifier_Config = Lib_Schema_Config | Lib_Schema_DatabaseConfig;

export type Cli_Commands_Notifier_TestNotifier_Notifier = Lib_Schema_NotifierConfig | undefined;

export type Cli_Commands_Notifier_TestNotifier_Controller = AbortController;

export type Cli_Commands_Notifier_TestNotifier_TimeoutId = ReturnType<typeof setTimeout>;

export type Cli_Commands_Notifier_TestNotifier_ErrorMessage = string;
