import { Logger } from '@cbnventures/nova/toolkit';
import { Command } from 'commander';

import {
  notifierEvents,
  notifierEventsSchema,
  notifierSchema,
} from '../../lib/schema.js';
import { getDeployHint } from './config-io.js';
import {
  addNotifier,
  listNotifiers,
  removeNotifier,
  replaceNotifier,
  testNotifier,
} from './notifier.js';

import type {
  Cli_Commands_NotifierCommand_CreateNotifierCommand_AddAppriseConfigPath,
  Cli_Commands_NotifierCommand_CreateNotifierCommand_AddDiscordConfigPath,
  Cli_Commands_NotifierCommand_CreateNotifierCommand_AddEmailConfigPath,
  Cli_Commands_NotifierCommand_CreateNotifierCommand_AddGotifyConfigPath,
  Cli_Commands_NotifierCommand_CreateNotifierCommand_AddMatrixConfigPath,
  Cli_Commands_NotifierCommand_CreateNotifierCommand_AddNtfyConfigPath,
  Cli_Commands_NotifierCommand_CreateNotifierCommand_AddPushoverConfigPath,
  Cli_Commands_NotifierCommand_CreateNotifierCommand_AddReverseProxyConfigPath,
  Cli_Commands_NotifierCommand_CreateNotifierCommand_AddSlackConfigPath,
  Cli_Commands_NotifierCommand_CreateNotifierCommand_AddTelegramConfigPath,
  Cli_Commands_NotifierCommand_CreateNotifierCommand_AddWebhookConfigPath,
  Cli_Commands_NotifierCommand_CreateNotifierCommand_ConfigPath,
  Cli_Commands_NotifierCommand_CreateNotifierCommand_DefaultEvents,
  Cli_Commands_NotifierCommand_CreateNotifierCommand_EditConfigPath,
  Cli_Commands_NotifierCommand_CreateNotifierCommand_EventOptionDescription,
  Cli_Commands_NotifierCommand_CreateNotifierCommand_NotifierCommand,
  Cli_Commands_NotifierCommand_CreateNotifierCommand_RemoveConfigPath,
  Cli_Commands_NotifierCommand_CreateNotifierCommand_ResolveConfig,
  Cli_Commands_NotifierCommand_CreateNotifierCommand_Returns,
  Cli_Commands_NotifierCommand_ParseDefinition_Parsed,
  Cli_Commands_NotifierCommand_ParseDefinition_Returns,
  Cli_Commands_NotifierCommand_ParseDefinition_Value,
  Cli_Commands_NotifierCommand_ParseNotifierEvents_Returns,
  Cli_Commands_NotifierCommand_ParseNotifierEvents_Value,
  Cli_Commands_NotifierCommand_ParseNotifierEvents_Values,
  Cli_Commands_NotifierCommand_RequiredOptionValue_Key,
  Cli_Commands_NotifierCommand_RequiredOptionValue_Options,
  Cli_Commands_NotifierCommand_RequiredOptionValue_Returns,
  Cli_Commands_NotifierCommand_RequiredOptionValue_Value,
} from '../../types/cli/commands/notifier-command.d.ts';

/**
 * CLI - Commands - Notifier Command - Parse Notifier Events.
 *
 * Parses a comma-separated event selection, defaulting an omitted selection
 * to all operational events.
 *
 * @param {Cli_Commands_NotifierCommand_ParseNotifierEvents_Value} value - Value.
 *
 * @returns {Cli_Commands_NotifierCommand_ParseNotifierEvents_Returns}
 *
 * @since 2.2.0
 */
function parseNotifierEvents(value: Cli_Commands_NotifierCommand_ParseNotifierEvents_Value): Cli_Commands_NotifierCommand_ParseNotifierEvents_Returns {
  const values: Cli_Commands_NotifierCommand_ParseNotifierEvents_Values = (value === undefined) ? [...notifierEvents] : value.split(',').map((event) => event.trim());

  return notifierEventsSchema.parse(values);
}

/**
 * CLI - Commands - Notifier Command - Required Option Value.
 *
 * Narrows a Commander required option to its string value while keeping a
 * defensive error for direct programmatic invocation.
 *
 * @param {Cli_Commands_NotifierCommand_RequiredOptionValue_Options} options - Options.
 * @param {Cli_Commands_NotifierCommand_RequiredOptionValue_Key}     key     - Key.
 *
 * @returns {Cli_Commands_NotifierCommand_RequiredOptionValue_Returns}
 *
 * @since 2.2.0
 */
function requiredOptionValue(options: Cli_Commands_NotifierCommand_RequiredOptionValue_Options, key: Cli_Commands_NotifierCommand_RequiredOptionValue_Key): Cli_Commands_NotifierCommand_RequiredOptionValue_Returns {
  const value: Cli_Commands_NotifierCommand_RequiredOptionValue_Value = options[key];

  if (value === undefined) {
    throw new Error(`Missing required option "${key}".`);
  }

  return value;
}

/**
 * CLI - Commands - Notifier Command - Parse Definition.
 *
 * Parses and validates the complete JSON definition accepted by the edit
 * command so provider changes remain atomic.
 *
 * @param {Cli_Commands_NotifierCommand_ParseDefinition_Value} value - Value.
 *
 * @returns {Cli_Commands_NotifierCommand_ParseDefinition_Returns}
 *
 * @since 2.2.0
 */
function parseDefinition(value: Cli_Commands_NotifierCommand_ParseDefinition_Value): Cli_Commands_NotifierCommand_ParseDefinition_Returns {
  const parsed: Cli_Commands_NotifierCommand_ParseDefinition_Parsed = JSON.parse(value);

  return notifierSchema.parse(parsed);
}

/**
 * CLI - Commands - Notifier Command - Create Notifier Command.
 *
 * Builds the notifier command group with provider-specific add commands and
 * list, edit, remove, and test operations.
 *
 * @param {Cli_Commands_NotifierCommand_CreateNotifierCommand_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Commands_NotifierCommand_CreateNotifierCommand_Returns}
 *
 * @since 2.2.0
 */
function createNotifierCommand(configPath: Cli_Commands_NotifierCommand_CreateNotifierCommand_ConfigPath): Cli_Commands_NotifierCommand_CreateNotifierCommand_Returns {
  const resolveConfig: Cli_Commands_NotifierCommand_CreateNotifierCommand_ResolveConfig = (typeof configPath === 'function') ? configPath : () => configPath;
  const notifierCommand: Cli_Commands_NotifierCommand_CreateNotifierCommand_NotifierCommand = new Command('notifier').description('Manage operational problem notifications');
  const eventOptionDescription: Cli_Commands_NotifierCommand_CreateNotifierCommand_EventOptionDescription = `Events, comma-separated: ${notifierEvents.join(', ')}`;
  const defaultEvents: Cli_Commands_NotifierCommand_CreateNotifierCommand_DefaultEvents = notifierEvents.join(',');

  notifierCommand
    .command('add-apprise <name>')
    .description('Notify through an Apprise API endpoint')
    .option('-c, --config <path>', 'Path to config.json')
    .option('-w, --worker <name>', 'Worker folder to use')
    .requiredOption('--url <url>', 'Apprise endpoint URL (https://...)')
    .option('--urls <urls>', 'Optional Apprise notification URLs')
    .option('--events <events>', eventOptionDescription, defaultEvents)
    .action((name, options) => {
      const addAppriseConfigPath: Cli_Commands_NotifierCommand_CreateNotifierCommand_AddAppriseConfigPath = resolveConfig(options);

      addNotifier(addAppriseConfigPath, {
        type: 'apprise',
        name,
        url: requiredOptionValue(options, 'url'),
        ...((options['urls'] === undefined) ? {} : { urls: options['urls'] }),
        events: parseNotifierEvents(options['events']),
      });

      Logger.info(`Notifier "${name}" added. ${getDeployHint(addAppriseConfigPath)}`);

      return;
    });

  notifierCommand
    .command('add-discord <name>')
    .description('Notify a Discord channel through an incoming webhook')
    .option('-c, --config <path>', 'Path to config.json')
    .option('-w, --worker <name>', 'Worker folder to use')
    .requiredOption('--webhook-url <url>', 'Discord webhook URL')
    .option('--events <events>', eventOptionDescription, defaultEvents)
    .action((name, options) => {
      const addDiscordConfigPath: Cli_Commands_NotifierCommand_CreateNotifierCommand_AddDiscordConfigPath = resolveConfig(options);

      addNotifier(addDiscordConfigPath, {
        type: 'discord',
        name,
        webhook_url: requiredOptionValue(options, 'webhookUrl'),
        events: parseNotifierEvents(options['events']),
      });

      Logger.info(`Notifier "${name}" added. ${getDeployHint(addDiscordConfigPath)}`);

      return;
    });

  notifierCommand
    .command('add-email <name>')
    .description('Notify by email through a Cloudflare send_email binding')
    .option('-c, --config <path>', 'Path to config.json')
    .option('-w, --worker <name>', 'Worker folder to use')
    .requiredOption('--from <email>', 'Sender on a Cloudflare Email Sending domain')
    .requiredOption('--to <email>', 'Verified destination address')
    .option('--events <events>', eventOptionDescription, defaultEvents)
    .action((name, options) => {
      const addEmailConfigPath: Cli_Commands_NotifierCommand_CreateNotifierCommand_AddEmailConfigPath = resolveConfig(options);

      addNotifier(addEmailConfigPath, {
        type: 'email',
        name,
        from: requiredOptionValue(options, 'from'),
        to: requiredOptionValue(options, 'to'),
        events: parseNotifierEvents(options['events']),
      });

      Logger.info(`Notifier "${name}" added. ${getDeployHint(addEmailConfigPath)}`);

      return;
    });

  notifierCommand
    .command('add-gotify <name>')
    .description('Notify a Gotify application')
    .option('-c, --config <path>', 'Path to config.json')
    .option('-w, --worker <name>', 'Worker folder to use')
    .requiredOption('--url <url>', 'Gotify server URL (https://...)')
    .requiredOption('--token <token>', 'Gotify application token')
    .option('--events <events>', eventOptionDescription, defaultEvents)
    .action((name, options) => {
      const addGotifyConfigPath: Cli_Commands_NotifierCommand_CreateNotifierCommand_AddGotifyConfigPath = resolveConfig(options);

      addNotifier(addGotifyConfigPath, {
        type: 'gotify',
        name,
        url: requiredOptionValue(options, 'url'),
        token: requiredOptionValue(options, 'token'),
        events: parseNotifierEvents(options['events']),
      });

      Logger.info(`Notifier "${name}" added. ${getDeployHint(addGotifyConfigPath)}`);

      return;
    });

  notifierCommand
    .command('add-matrix <name>')
    .description('Notify a Matrix room')
    .option('-c, --config <path>', 'Path to config.json')
    .option('-w, --worker <name>', 'Worker folder to use')
    .requiredOption('--homeserver-url <url>', 'Matrix homeserver URL (https://...)')
    .requiredOption('--room-id <id>', 'Matrix room ID (!room:server)')
    .requiredOption('--access-token <token>', 'Matrix access token')
    .option('--events <events>', eventOptionDescription, defaultEvents)
    .action((name, options) => {
      const addMatrixConfigPath: Cli_Commands_NotifierCommand_CreateNotifierCommand_AddMatrixConfigPath = resolveConfig(options);

      addNotifier(addMatrixConfigPath, {
        type: 'matrix',
        name,
        homeserver_url: requiredOptionValue(options, 'homeserverUrl'),
        room_id: requiredOptionValue(options, 'roomId'),
        access_token: requiredOptionValue(options, 'accessToken'),
        events: parseNotifierEvents(options['events']),
      });

      Logger.info(`Notifier "${name}" added. ${getDeployHint(addMatrixConfigPath)}`);

      return;
    });

  notifierCommand
    .command('add-ntfy <name>')
    .description('Notify an ntfy topic directly')
    .option('-c, --config <path>', 'Path to config.json')
    .option('-w, --worker <name>', 'Worker folder to use')
    .requiredOption('--server <url>', 'ntfy server URL (https://...)')
    .requiredOption('--topic <topic>', 'Topic to publish to')
    .requiredOption('--token <token>', 'ntfy access token (tk_...)')
    .option('--events <events>', eventOptionDescription, defaultEvents)
    .action((name, options) => {
      const addNtfyConfigPath: Cli_Commands_NotifierCommand_CreateNotifierCommand_AddNtfyConfigPath = resolveConfig(options);

      addNotifier(addNtfyConfigPath, {
        type: 'ntfy',
        name,
        server: requiredOptionValue(options, 'server'),
        topic: requiredOptionValue(options, 'topic'),
        token: requiredOptionValue(options, 'token'),
        events: parseNotifierEvents(options['events']),
      });

      Logger.info(`Notifier "${name}" added. ${getDeployHint(addNtfyConfigPath)}`);

      return;
    });

  notifierCommand
    .command('add-reverse-proxy <name>')
    .description('Notify a Reverse Proxy for ntfy context')
    .option('-c, --config <path>', 'Path to config.json')
    .option('-w, --worker <name>', 'Worker folder to use')
    .requiredOption('--url <url>', 'Context URL (https://...)')
    .option('--token <token>', 'Context token, if the context requires one')
    .option('--events <events>', eventOptionDescription, defaultEvents)
    .action((name, options) => {
      const addReverseProxyConfigPath: Cli_Commands_NotifierCommand_CreateNotifierCommand_AddReverseProxyConfigPath = resolveConfig(options);

      addNotifier(addReverseProxyConfigPath, {
        type: 'ntfy-reverse-proxy',
        name,
        url: requiredOptionValue(options, 'url'),
        ...((options['token'] === undefined) ? {} : { token: options['token'] }),
        events: parseNotifierEvents(options['events']),
      });

      Logger.info(`Notifier "${name}" added. ${getDeployHint(addReverseProxyConfigPath)}`);

      return;
    });

  notifierCommand
    .command('add-pushover <name>')
    .description('Notify through Pushover')
    .option('-c, --config <path>', 'Path to config.json')
    .option('-w, --worker <name>', 'Worker folder to use')
    .requiredOption('--user-key <key>', 'Pushover user or group key')
    .requiredOption('--app-token <token>', 'Pushover application API token')
    .option('--events <events>', eventOptionDescription, defaultEvents)
    .action((name, options) => {
      const addPushoverConfigPath: Cli_Commands_NotifierCommand_CreateNotifierCommand_AddPushoverConfigPath = resolveConfig(options);

      addNotifier(addPushoverConfigPath, {
        type: 'pushover',
        name,
        user_key: requiredOptionValue(options, 'userKey'),
        app_token: requiredOptionValue(options, 'appToken'),
        events: parseNotifierEvents(options['events']),
      });

      Logger.info(`Notifier "${name}" added. ${getDeployHint(addPushoverConfigPath)}`);

      return;
    });

  notifierCommand
    .command('add-slack <name>')
    .description('Notify a Slack channel through an incoming webhook')
    .option('-c, --config <path>', 'Path to config.json')
    .option('-w, --worker <name>', 'Worker folder to use')
    .requiredOption('--webhook-url <url>', 'Slack webhook URL')
    .option('--events <events>', eventOptionDescription, defaultEvents)
    .action((name, options) => {
      const addSlackConfigPath: Cli_Commands_NotifierCommand_CreateNotifierCommand_AddSlackConfigPath = resolveConfig(options);

      addNotifier(addSlackConfigPath, {
        type: 'slack',
        name,
        webhook_url: requiredOptionValue(options, 'webhookUrl'),
        events: parseNotifierEvents(options['events']),
      });

      Logger.info(`Notifier "${name}" added. ${getDeployHint(addSlackConfigPath)}`);

      return;
    });

  notifierCommand
    .command('add-telegram <name>')
    .description('Notify a Telegram chat through a bot')
    .option('-c, --config <path>', 'Path to config.json')
    .option('-w, --worker <name>', 'Worker folder to use')
    .requiredOption('--bot-token <token>', 'Telegram bot token')
    .requiredOption('--chat-id <id>', 'Telegram chat ID')
    .option('--events <events>', eventOptionDescription, defaultEvents)
    .action((name, options) => {
      const addTelegramConfigPath: Cli_Commands_NotifierCommand_CreateNotifierCommand_AddTelegramConfigPath = resolveConfig(options);

      addNotifier(addTelegramConfigPath, {
        type: 'telegram',
        name,
        bot_token: requiredOptionValue(options, 'botToken'),
        chat_id: requiredOptionValue(options, 'chatId'),
        events: parseNotifierEvents(options['events']),
      });

      Logger.info(`Notifier "${name}" added. ${getDeployHint(addTelegramConfigPath)}`);

      return;
    });

  notifierCommand
    .command('add-webhook <name>')
    .description('Post the Branded Short Links JSON payload to a webhook')
    .option('-c, --config <path>', 'Path to config.json')
    .option('-w, --worker <name>', 'Worker folder to use')
    .requiredOption('--url <url>', 'Webhook URL (https://...)')
    .option('--token <token>', 'Optional bearer token')
    .option('--events <events>', eventOptionDescription, defaultEvents)
    .action((name, options) => {
      const addWebhookConfigPath: Cli_Commands_NotifierCommand_CreateNotifierCommand_AddWebhookConfigPath = resolveConfig(options);

      addNotifier(addWebhookConfigPath, {
        type: 'webhook',
        name,
        url: requiredOptionValue(options, 'url'),
        ...((options['token'] === undefined) ? {} : { token: options['token'] }),
        events: parseNotifierEvents(options['events']),
      });

      Logger.info(`Notifier "${name}" added. ${getDeployHint(addWebhookConfigPath)}`);

      return;
    });

  notifierCommand
    .command('list')
    .description('List notifiers')
    .option('-c, --config <path>', 'Path to config.json')
    .option('-w, --worker <name>', 'Worker folder to use')
    .action((options) => {
      for (const notifier of listNotifiers(resolveConfig(options))) {
        process.stdout.write(`${notifier['name']}\t${notifier['type']}\t${(notifier['events'] ?? notifierEvents).join(',')}\n`);
      }

      return;
    });

  notifierCommand
    .command('edit <name>')
    .description('Replace a notifier with a complete JSON definition')
    .option('-c, --config <path>', 'Path to config.json')
    .option('-w, --worker <name>', 'Worker folder to use')
    .requiredOption('--definition <json>', 'Complete notifier JSON definition')
    .action((name, options) => {
      const editConfigPath: Cli_Commands_NotifierCommand_CreateNotifierCommand_EditConfigPath = resolveConfig(options);

      replaceNotifier(editConfigPath, name, parseDefinition(requiredOptionValue(options, 'definition')));

      Logger.info(`Notifier "${name}" updated. ${getDeployHint(editConfigPath)}`);

      return;
    });

  notifierCommand
    .command('remove <name>')
    .description('Remove a notifier')
    .option('-c, --config <path>', 'Path to config.json')
    .option('-w, --worker <name>', 'Worker folder to use')
    .action((name, options) => {
      const removeConfigPath: Cli_Commands_NotifierCommand_CreateNotifierCommand_RemoveConfigPath = resolveConfig(options);

      removeNotifier(removeConfigPath, name);

      Logger.info(`Notifier "${name}" removed. ${getDeployHint(removeConfigPath)}`);

      return;
    });

  notifierCommand
    .command('test <name>')
    .description('Send a test notification')
    .option('-c, --config <path>', 'Path to config.json')
    .option('-w, --worker <name>', 'Worker folder to use')
    .action(async (name, options) => {
      try {
        await testNotifier(resolveConfig(options), name);

        Logger.info(`Notifier "${name}" accepted the test notification.`);
      } catch (error) {
        Logger.error((error instanceof Error) ? error['message'] : String(error));

        process.exitCode = 1;
      }

      return;
    });

  return notifierCommand;
}

export {
  createNotifierCommand,
  parseDefinition,
  parseNotifierEvents,
  requiredOptionValue,
};
