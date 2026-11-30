import type {
  Lib_Schema_Config,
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

export type Cli_Commands_Notifier_AddNotifier_Config_Settings = Lib_Schema_Config['settings'];

export type Cli_Commands_Notifier_AddNotifier_Config_Links = Lib_Schema_Config['links'];

export type Cli_Commands_Notifier_AddNotifier_Config_Trackers = Lib_Schema_Config['trackers'];

export type Cli_Commands_Notifier_AddNotifier_Config_Notifiers = NonNullable<Lib_Schema_Config['notifiers']>;

export type Cli_Commands_Notifier_AddNotifier_Config_AppAccess = Lib_Schema_Config['app_access'];

export type Cli_Commands_Notifier_AddNotifier_Config = {
  settings: Cli_Commands_Notifier_AddNotifier_Config_Settings;
  links: Cli_Commands_Notifier_AddNotifier_Config_Links;
  trackers: Cli_Commands_Notifier_AddNotifier_Config_Trackers;
  notifiers: Cli_Commands_Notifier_AddNotifier_Config_Notifiers;
  app_access?: Cli_Commands_Notifier_AddNotifier_Config_AppAccess;
};

export type Cli_Commands_Notifier_AddNotifier_Notifiers = Array<Lib_Schema_NotifierConfig & {}>;

export type Cli_Commands_Notifier_AddNotifier_Parsed = Lib_Schema_NotifierConfig & {};

/**
 * CLI - Commands - Notifier - List Notifiers.
 *
 * @since 2.2.0
 */
export type Cli_Commands_Notifier_ListNotifiers_ConfigPath = string;

export type Cli_Commands_Notifier_ListNotifiers_Returns = Lib_Schema_NotifierConfig[];

export type Cli_Commands_Notifier_ListNotifiers_Config_Settings = Lib_Schema_Config['settings'];

export type Cli_Commands_Notifier_ListNotifiers_Config_Links = Lib_Schema_Config['links'];

export type Cli_Commands_Notifier_ListNotifiers_Config_Trackers = Lib_Schema_Config['trackers'];

export type Cli_Commands_Notifier_ListNotifiers_Config_Notifiers = NonNullable<Lib_Schema_Config['notifiers']>;

export type Cli_Commands_Notifier_ListNotifiers_Config_AppAccess = Lib_Schema_Config['app_access'];

export type Cli_Commands_Notifier_ListNotifiers_Config = {
  settings: Cli_Commands_Notifier_ListNotifiers_Config_Settings;
  links: Cli_Commands_Notifier_ListNotifiers_Config_Links;
  trackers: Cli_Commands_Notifier_ListNotifiers_Config_Trackers;
  notifiers: Cli_Commands_Notifier_ListNotifiers_Config_Notifiers;
  app_access?: Cli_Commands_Notifier_ListNotifiers_Config_AppAccess;
};

/**
 * CLI - Commands - Notifier - Remove Notifier.
 *
 * @since 2.2.0
 */
export type Cli_Commands_Notifier_RemoveNotifier_ConfigPath = string;

export type Cli_Commands_Notifier_RemoveNotifier_Name = string;

export type Cli_Commands_Notifier_RemoveNotifier_Returns = void;

export type Cli_Commands_Notifier_RemoveNotifier_Config_Settings = Lib_Schema_Config['settings'];

export type Cli_Commands_Notifier_RemoveNotifier_Config_Links = Lib_Schema_Config['links'];

export type Cli_Commands_Notifier_RemoveNotifier_Config_Trackers = Lib_Schema_Config['trackers'];

export type Cli_Commands_Notifier_RemoveNotifier_Config_Notifiers = NonNullable<Lib_Schema_Config['notifiers']>;

export type Cli_Commands_Notifier_RemoveNotifier_Config_AppAccess = Lib_Schema_Config['app_access'];

export type Cli_Commands_Notifier_RemoveNotifier_Config = {
  settings: Cli_Commands_Notifier_RemoveNotifier_Config_Settings;
  links: Cli_Commands_Notifier_RemoveNotifier_Config_Links;
  trackers: Cli_Commands_Notifier_RemoveNotifier_Config_Trackers;
  notifiers: Cli_Commands_Notifier_RemoveNotifier_Config_Notifiers;
  app_access?: Cli_Commands_Notifier_RemoveNotifier_Config_AppAccess;
};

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

export type Cli_Commands_Notifier_ReplaceNotifier_Config_Settings = Lib_Schema_Config['settings'];

export type Cli_Commands_Notifier_ReplaceNotifier_Config_Links = Lib_Schema_Config['links'];

export type Cli_Commands_Notifier_ReplaceNotifier_Config_Trackers = Lib_Schema_Config['trackers'];

export type Cli_Commands_Notifier_ReplaceNotifier_Config_Notifiers = NonNullable<Lib_Schema_Config['notifiers']>;

export type Cli_Commands_Notifier_ReplaceNotifier_Config_AppAccess = Lib_Schema_Config['app_access'];

export type Cli_Commands_Notifier_ReplaceNotifier_Config = {
  settings: Cli_Commands_Notifier_ReplaceNotifier_Config_Settings;
  links: Cli_Commands_Notifier_ReplaceNotifier_Config_Links;
  trackers: Cli_Commands_Notifier_ReplaceNotifier_Config_Trackers;
  notifiers: Cli_Commands_Notifier_ReplaceNotifier_Config_Notifiers;
  app_access?: Cli_Commands_Notifier_ReplaceNotifier_Config_AppAccess;
};

export type Cli_Commands_Notifier_ReplaceNotifier_Notifiers = Array<Lib_Schema_NotifierConfig & {}>;

export type Cli_Commands_Notifier_ReplaceNotifier_Index = number;

export type Cli_Commands_Notifier_ReplaceNotifier_Parsed = Lib_Schema_NotifierConfig & {};

export type Cli_Commands_Notifier_ReplaceNotifier_Duplicate = boolean;

/**
 * CLI - Commands - Notifier - Test Notifier.
 *
 * @since 2.2.0
 */
export type Cli_Commands_Notifier_TestNotifier_ConfigPath = string;

export type Cli_Commands_Notifier_TestNotifier_Name = string;

export type Cli_Commands_Notifier_TestNotifier_Returns = Promise<void>;

export type Cli_Commands_Notifier_TestNotifier_Config_Settings = Lib_Schema_Config['settings'];

export type Cli_Commands_Notifier_TestNotifier_Config_Links = Lib_Schema_Config['links'];

export type Cli_Commands_Notifier_TestNotifier_Config_Trackers = Lib_Schema_Config['trackers'];

export type Cli_Commands_Notifier_TestNotifier_Config_Notifiers = NonNullable<Lib_Schema_Config['notifiers']>;

export type Cli_Commands_Notifier_TestNotifier_Config_AppAccess = Lib_Schema_Config['app_access'];

export type Cli_Commands_Notifier_TestNotifier_Config = {
  settings: Cli_Commands_Notifier_TestNotifier_Config_Settings;
  links: Cli_Commands_Notifier_TestNotifier_Config_Links;
  trackers: Cli_Commands_Notifier_TestNotifier_Config_Trackers;
  notifiers: Cli_Commands_Notifier_TestNotifier_Config_Notifiers;
  app_access?: Cli_Commands_Notifier_TestNotifier_Config_AppAccess;
};

export type Cli_Commands_Notifier_TestNotifier_Notifier = Lib_Schema_NotifierConfig | undefined;

export type Cli_Commands_Notifier_TestNotifier_Controller = AbortController;

export type Cli_Commands_Notifier_TestNotifier_TimeoutId = ReturnType<typeof setTimeout>;

export type Cli_Commands_Notifier_TestNotifier_ErrorMessage = string;
