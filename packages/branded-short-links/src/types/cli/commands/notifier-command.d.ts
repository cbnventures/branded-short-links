import type { Command } from 'commander';

import type { Lib_Schema_NotifierConfig } from '../../lib/schema.d.ts';
import type { Shared_NotificationEvent } from '../../shared.d.ts';

/**
 * CLI - Commands - Notifier Command - Create Notifier Command.
 *
 * @since 2.2.0
 */
export type Cli_Commands_NotifierCommand_CreateNotifierCommand_ConfigPath = string | ((options: Record<string, unknown>) => string);

export type Cli_Commands_NotifierCommand_CreateNotifierCommand_Returns = Command;

export type Cli_Commands_NotifierCommand_CreateNotifierCommand_ResolveConfig = (options: Record<string, unknown>) => string;

export type Cli_Commands_NotifierCommand_CreateNotifierCommand_NotifierCommand = Command;

export type Cli_Commands_NotifierCommand_CreateNotifierCommand_EventOptionDescription = string;

export type Cli_Commands_NotifierCommand_CreateNotifierCommand_DefaultEvents = string;

export type Cli_Commands_NotifierCommand_CreateNotifierCommand_AddAppriseConfigPath = string;

export type Cli_Commands_NotifierCommand_CreateNotifierCommand_AddDiscordConfigPath = string;

export type Cli_Commands_NotifierCommand_CreateNotifierCommand_AddEmailConfigPath = string;

export type Cli_Commands_NotifierCommand_CreateNotifierCommand_AddGotifyConfigPath = string;

export type Cli_Commands_NotifierCommand_CreateNotifierCommand_AddMatrixConfigPath = string;

export type Cli_Commands_NotifierCommand_CreateNotifierCommand_AddNtfyConfigPath = string;

export type Cli_Commands_NotifierCommand_CreateNotifierCommand_AddReverseProxyConfigPath = string;

export type Cli_Commands_NotifierCommand_CreateNotifierCommand_AddPushoverConfigPath = string;

export type Cli_Commands_NotifierCommand_CreateNotifierCommand_AddSlackConfigPath = string;

export type Cli_Commands_NotifierCommand_CreateNotifierCommand_AddTelegramConfigPath = string;

export type Cli_Commands_NotifierCommand_CreateNotifierCommand_AddWebhookConfigPath = string;

export type Cli_Commands_NotifierCommand_CreateNotifierCommand_EditConfigPath = string;

export type Cli_Commands_NotifierCommand_CreateNotifierCommand_RemoveConfigPath = string;

/**
 * CLI - Commands - Notifier Command - Parse Definition.
 *
 * @since 2.2.0
 */
export type Cli_Commands_NotifierCommand_ParseDefinition_Value = string;

export type Cli_Commands_NotifierCommand_ParseDefinition_Returns = Lib_Schema_NotifierConfig;

export type Cli_Commands_NotifierCommand_ParseDefinition_Parsed = unknown;

/**
 * CLI - Commands - Notifier Command - Parse Notifier Events.
 *
 * @since 2.2.0
 */
export type Cli_Commands_NotifierCommand_ParseNotifierEvents_Value = string | undefined;

export type Cli_Commands_NotifierCommand_ParseNotifierEvents_Returns = Shared_NotificationEvent[];

export type Cli_Commands_NotifierCommand_ParseNotifierEvents_Values = string[];

/**
 * CLI - Commands - Notifier Command - Required Option Value.
 *
 * @since 2.2.0
 */
export type Cli_Commands_NotifierCommand_RequiredOptionValue_Options = Record<string, string | undefined>;

export type Cli_Commands_NotifierCommand_RequiredOptionValue_Key = string;

export type Cli_Commands_NotifierCommand_RequiredOptionValue_Returns = string;

export type Cli_Commands_NotifierCommand_RequiredOptionValue_Value = string | undefined;
