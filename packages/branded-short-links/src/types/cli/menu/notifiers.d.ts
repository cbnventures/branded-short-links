import type prompts from 'prompts';

import type {
  Lib_Schema_NotifierConfig,
  Lib_Schema_NotifierConfig_Type,
} from '../../lib/schema.d.ts';
import type { Shared_NotificationEvent } from '../../shared.d.ts';

/**
 * CLI - Menu - Notifiers - Provider Definitions.
 *
 * @since 2.2.0
 */
export type Cli_Menu_Notifiers_FieldDefinition_Key = string;

export type Cli_Menu_Notifiers_FieldDefinition_Label = string;

export type Cli_Menu_Notifiers_FieldDefinition_Secret = boolean;

export type Cli_Menu_Notifiers_FieldDefinition_Optional = boolean;

export type Cli_Menu_Notifiers_FieldDefinition = {
  key: Cli_Menu_Notifiers_FieldDefinition_Key;
  label: Cli_Menu_Notifiers_FieldDefinition_Label;
  secret?: Cli_Menu_Notifiers_FieldDefinition_Secret;
  optional?: Cli_Menu_Notifiers_FieldDefinition_Optional;
};

export type Cli_Menu_Notifiers_ProviderDefinition_Type = Lib_Schema_NotifierConfig_Type;

export type Cli_Menu_Notifiers_ProviderDefinition_Title = string;

export type Cli_Menu_Notifiers_ProviderDefinition_Fields = Cli_Menu_Notifiers_FieldDefinition[];

export type Cli_Menu_Notifiers_ProviderDefinition = {
  type: Cli_Menu_Notifiers_ProviderDefinition_Type;
  title: Cli_Menu_Notifiers_ProviderDefinition_Title;
  fields: Cli_Menu_Notifiers_ProviderDefinition_Fields;
};

export type Cli_Menu_Notifiers_ProviderDefinitions = Cli_Menu_Notifiers_ProviderDefinition[];

/**
 * CLI - Menu - Notifiers - Notifiers Menu.
 *
 * @since 2.2.0
 */
export type Cli_Menu_Notifiers_NotifiersMenu_ConfigPath = string;

export type Cli_Menu_Notifiers_NotifiersMenu_Returns = Promise<void>;

export type Cli_Menu_Notifiers_NotifiersMenu_InMenu = boolean;

export type Cli_Menu_Notifiers_NotifiersMenu_ActionResponse = Record<string, unknown>;

export type Cli_Menu_Notifiers_NotifiersMenu_Action = unknown;

export type Cli_Menu_Notifiers_NotifiersMenu_AddedNotifier = Lib_Schema_NotifierConfig | undefined;

export type Cli_Menu_Notifiers_NotifiersMenu_ListedNotifiers = Array<Lib_Schema_NotifierConfig & {}>;

export type Cli_Menu_Notifiers_NotifiersMenu_ManagedNotifiers = Array<Lib_Schema_NotifierConfig & {}>;

export type Cli_Menu_Notifiers_NotifiersMenu_SelectionResponse = Record<string, unknown>;

export type Cli_Menu_Notifiers_NotifiersMenu_SelectedName = unknown;

export type Cli_Menu_Notifiers_NotifiersMenu_Current = Lib_Schema_NotifierConfig | undefined;

export type Cli_Menu_Notifiers_NotifiersMenu_EditedNotifier = Lib_Schema_NotifierConfig | undefined;

export type Cli_Menu_Notifiers_NotifiersMenu_ErrorMessage = string;

/**
 * CLI - Menu - Notifiers - Prompt Notifier.
 *
 * @since 2.2.0
 */
export type Cli_Menu_Notifiers_PromptNotifier_Current = Lib_Schema_NotifierConfig | undefined;

export type Cli_Menu_Notifiers_PromptNotifier_Returns = Promise<Lib_Schema_NotifierConfig | undefined>;

export type Cli_Menu_Notifiers_PromptNotifier_CurrentRecord = Record<string, unknown>;

export type Cli_Menu_Notifiers_PromptNotifier_ProviderIndex = number;

export type Cli_Menu_Notifiers_PromptNotifier_ProviderResponse = Record<string, unknown>;

export type Cli_Menu_Notifiers_PromptNotifier_ProviderType = unknown;

export type Cli_Menu_Notifiers_PromptNotifier_Provider_Type = Lib_Schema_NotifierConfig_Type;

export type Cli_Menu_Notifiers_PromptNotifier_Provider_Title = string;

export type Cli_Menu_Notifiers_PromptNotifier_Provider_Field_Key = string;

export type Cli_Menu_Notifiers_PromptNotifier_Provider_Field_Label = string;

export type Cli_Menu_Notifiers_PromptNotifier_Provider_Field_Secret = boolean;

export type Cli_Menu_Notifiers_PromptNotifier_Provider_Field_Optional = boolean;

export type Cli_Menu_Notifiers_PromptNotifier_Provider_Field = {
  key: Cli_Menu_Notifiers_PromptNotifier_Provider_Field_Key;
  label: Cli_Menu_Notifiers_PromptNotifier_Provider_Field_Label;
  secret?: Cli_Menu_Notifiers_PromptNotifier_Provider_Field_Secret;
  optional?: Cli_Menu_Notifiers_PromptNotifier_Provider_Field_Optional;
};

export type Cli_Menu_Notifiers_PromptNotifier_Provider_Fields = Cli_Menu_Notifiers_PromptNotifier_Provider_Field[];

export type Cli_Menu_Notifiers_PromptNotifier_Provider = {
  type: Cli_Menu_Notifiers_PromptNotifier_Provider_Type;
  title: Cli_Menu_Notifiers_PromptNotifier_Provider_Title;
  fields: Cli_Menu_Notifiers_PromptNotifier_Provider_Fields;
} | undefined;

export type Cli_Menu_Notifiers_PromptNotifier_RawNameInitial = unknown;

export type Cli_Menu_Notifiers_PromptNotifier_NameInitial = string | undefined;

export type Cli_Menu_Notifiers_PromptNotifier_FieldPrompts = prompts.PromptObject[];

export type Cli_Menu_Notifiers_PromptNotifier_RawInitial = unknown;

export type Cli_Menu_Notifiers_PromptNotifier_FieldInitial = string | undefined;

export type Cli_Menu_Notifiers_PromptNotifier_EventChoice_Title = string;

export type Cli_Menu_Notifiers_PromptNotifier_EventChoice_Value = Shared_NotificationEvent;

export type Cli_Menu_Notifiers_PromptNotifier_EventChoice_Selected = boolean;

export type Cli_Menu_Notifiers_PromptNotifier_EventChoice = {
  title: Cli_Menu_Notifiers_PromptNotifier_EventChoice_Title;
  value: Cli_Menu_Notifiers_PromptNotifier_EventChoice_Value;
  selected: Cli_Menu_Notifiers_PromptNotifier_EventChoice_Selected;
};

export type Cli_Menu_Notifiers_PromptNotifier_EventChoices = Cli_Menu_Notifiers_PromptNotifier_EventChoice[];

export type Cli_Menu_Notifiers_PromptNotifier_Answers = Record<string, unknown>;

export type Cli_Menu_Notifiers_PromptNotifier_Name = unknown;

export type Cli_Menu_Notifiers_PromptNotifier_Events = unknown;

export type Cli_Menu_Notifiers_PromptNotifier_Candidate = Record<string, unknown>;

export type Cli_Menu_Notifiers_PromptNotifier_FieldValue = unknown;

export type Cli_Menu_Notifiers_PromptNotifier_TrimmedFieldValue = string;
