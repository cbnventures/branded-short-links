import { Logger } from '@cbnventures/nova/toolkit';
import chalk from 'chalk';
import prompts from 'prompts';

import {
  notifierEvents,
  notifierSchema,
} from '../../lib/schema.js';
import {
  addNotifier,
  listNotifiers,
  removeNotifier,
  replaceNotifier,
  testNotifier,
} from '../commands/notifier.js';

import type {
  Cli_Menu_Notifiers_NotifiersMenu_Action,
  Cli_Menu_Notifiers_NotifiersMenu_ActionResponse,
  Cli_Menu_Notifiers_NotifiersMenu_AddedNotifier,
  Cli_Menu_Notifiers_NotifiersMenu_ConfigPath,
  Cli_Menu_Notifiers_NotifiersMenu_Current,
  Cli_Menu_Notifiers_NotifiersMenu_EditedNotifier,
  Cli_Menu_Notifiers_NotifiersMenu_ErrorMessage,
  Cli_Menu_Notifiers_NotifiersMenu_InMenu,
  Cli_Menu_Notifiers_NotifiersMenu_ListedNotifiers,
  Cli_Menu_Notifiers_NotifiersMenu_ManagedNotifiers,
  Cli_Menu_Notifiers_NotifiersMenu_Returns,
  Cli_Menu_Notifiers_NotifiersMenu_SelectedName,
  Cli_Menu_Notifiers_NotifiersMenu_SelectionResponse,
  Cli_Menu_Notifiers_PromptNotifier_Answers,
  Cli_Menu_Notifiers_PromptNotifier_Candidate,
  Cli_Menu_Notifiers_PromptNotifier_Current,
  Cli_Menu_Notifiers_PromptNotifier_CurrentRecord,
  Cli_Menu_Notifiers_PromptNotifier_EventChoices,
  Cli_Menu_Notifiers_PromptNotifier_Events,
  Cli_Menu_Notifiers_PromptNotifier_FieldInitial,
  Cli_Menu_Notifiers_PromptNotifier_FieldPrompts,
  Cli_Menu_Notifiers_PromptNotifier_FieldValue,
  Cli_Menu_Notifiers_PromptNotifier_Name,
  Cli_Menu_Notifiers_PromptNotifier_NameInitial,
  Cli_Menu_Notifiers_PromptNotifier_Provider,
  Cli_Menu_Notifiers_PromptNotifier_ProviderIndex,
  Cli_Menu_Notifiers_PromptNotifier_ProviderResponse,
  Cli_Menu_Notifiers_PromptNotifier_ProviderType,
  Cli_Menu_Notifiers_PromptNotifier_RawInitial,
  Cli_Menu_Notifiers_PromptNotifier_RawNameInitial,
  Cli_Menu_Notifiers_PromptNotifier_Returns,
  Cli_Menu_Notifiers_PromptNotifier_TrimmedFieldValue,
  Cli_Menu_Notifiers_ProviderDefinitions,
} from '../../types/cli/menu/notifiers.d.ts';

/**
 * CLI - Menu - Notifiers - Provider Definitions.
 *
 * Describes every provider field once so add and edit use the same prompts,
 * secret masking, and provider wording.
 *
 * @since 2.2.0
 */
const providerDefinitions: Cli_Menu_Notifiers_ProviderDefinitions = [
  {
    type: 'apprise',
    title: 'Apprise',
    fields: [
      {
        key: 'url',
        label: 'Apprise endpoint URL:',
      },
      {
        key: 'urls',
        label: 'Apprise notification URLs (blank to skip):',
        optional: true,
      },
    ],
  },
  {
    type: 'discord',
    title: 'Discord',
    fields: [{
      key: 'webhook_url',
      label: 'Discord webhook URL:',
      secret: true,
    }],
  },
  {
    type: 'email',
    title: 'Email',
    fields: [
      {
        key: 'from',
        label: 'Sender email:',
      },
      {
        key: 'to',
        label: 'Verified destination email:',
      },
    ],
  },
  {
    type: 'gotify',
    title: 'Gotify',
    fields: [
      {
        key: 'url',
        label: 'Gotify server URL:',
      },
      {
        key: 'token',
        label: 'Gotify application token:',
        secret: true,
      },
    ],
  },
  {
    type: 'matrix',
    title: 'Matrix',
    fields: [
      {
        key: 'homeserver_url',
        label: 'Matrix homeserver URL:',
      },
      {
        key: 'room_id',
        label: 'Matrix room ID:',
      },
      {
        key: 'access_token',
        label: 'Matrix access token:',
        secret: true,
      },
    ],
  },
  {
    type: 'ntfy',
    title: 'ntfy',
    fields: [
      {
        key: 'server',
        label: 'ntfy server URL:',
      },
      {
        key: 'topic',
        label: 'Topic:',
      },
      {
        key: 'token',
        label: 'ntfy access token:',
        secret: true,
      },
    ],
  },
  {
    type: 'ntfy-reverse-proxy',
    title: 'Reverse Proxy for ntfy',
    fields: [
      {
        key: 'url',
        label: 'Context URL:',
      },
      {
        key: 'token',
        label: 'Context token (blank to skip):',
        optional: true,
        secret: true,
      },
    ],
  },
  {
    type: 'pushover',
    title: 'Pushover',
    fields: [
      {
        key: 'user_key',
        label: 'Pushover user or group key:',
        secret: true,
      },
      {
        key: 'app_token',
        label: 'Pushover application API token:',
        secret: true,
      },
    ],
  },
  {
    type: 'slack',
    title: 'Slack',
    fields: [{
      key: 'webhook_url',
      label: 'Slack webhook URL:',
      secret: true,
    }],
  },
  {
    type: 'telegram',
    title: 'Telegram',
    fields: [
      {
        key: 'bot_token',
        label: 'Telegram bot token:',
        secret: true,
      },
      {
        key: 'chat_id',
        label: 'Telegram chat ID:',
      },
    ],
  },
  {
    type: 'webhook',
    title: 'Webhook',
    fields: [
      {
        key: 'url',
        label: 'Webhook URL:',
      },
      {
        key: 'token',
        label: 'Bearer token (blank to skip):',
        optional: true,
        secret: true,
      },
    ],
  },
];

/**
 * CLI - Menu - Notifiers - Prompt Notifier.
 *
 * Collects a complete notifier and its event selection, then validates the
 * result before the caller changes the config.
 *
 * @param {Cli_Menu_Notifiers_PromptNotifier_Current} current - Current.
 *
 * @returns {Cli_Menu_Notifiers_PromptNotifier_Returns}
 *
 * @since 2.2.0
 */
async function promptNotifier(current?: Cli_Menu_Notifiers_PromptNotifier_Current): Cli_Menu_Notifiers_PromptNotifier_Returns {
  const currentRecord: Cli_Menu_Notifiers_PromptNotifier_CurrentRecord = (current === undefined) ? {} : Object.fromEntries(Object.entries(current));
  const providerIndex: Cli_Menu_Notifiers_PromptNotifier_ProviderIndex = (current === undefined) ? 0 : Math.max(0, providerDefinitions.findIndex((providerDefinition) => providerDefinition['type'] === current['type']));
  const providerResponse: Cli_Menu_Notifiers_PromptNotifier_ProviderResponse = await prompts({
    type: 'select',
    name: 'type',
    message: 'Notification service:',
    choices: providerDefinitions.map((providerDefinition) => ({
      title: providerDefinition['title'],
      value: providerDefinition['type'],
    })),
    initial: providerIndex,
  });
  const providerType: Cli_Menu_Notifiers_PromptNotifier_ProviderType = providerResponse['type'];
  const provider: Cli_Menu_Notifiers_PromptNotifier_Provider = providerDefinitions.find((providerDefinition) => providerDefinition['type'] === providerType);

  if (provider === undefined) {
    return undefined;
  }

  const rawNameInitial: Cli_Menu_Notifiers_PromptNotifier_RawNameInitial = currentRecord['name'];
  const nameInitial: Cli_Menu_Notifiers_PromptNotifier_NameInitial = (typeof rawNameInitial === 'string') ? rawNameInitial : undefined;
  const fieldPrompts: Cli_Menu_Notifiers_PromptNotifier_FieldPrompts = [{
    type: 'text',
    name: 'name',
    message: 'Name:',
    initial: nameInitial,
    validate: (value) => String(value).trim().length > 0 || 'Name is required',
  }];

  for (const field of provider['fields']) {
    const rawInitial: Cli_Menu_Notifiers_PromptNotifier_RawInitial = (providerType === currentRecord['type']) ? currentRecord[field['key']] : undefined;
    const fieldInitial: Cli_Menu_Notifiers_PromptNotifier_FieldInitial = (typeof rawInitial === 'string') ? rawInitial : undefined;

    fieldPrompts.push({
      type: (field['secret'] === true) ? 'password' : 'text',
      name: field['key'],
      message: field['label'],
      initial: fieldInitial,
      validate: (value) => (
        field['optional'] === true
        || String(value).trim().length > 0
        || 'A value is required'
      ),
    });
  }

  const eventChoices: Cli_Menu_Notifiers_PromptNotifier_EventChoices = notifierEvents.map((event) => ({
    title: event,
    value: event,
    selected: current === undefined || (current['events'] ?? notifierEvents).some((selectedEvent) => selectedEvent === event),
  }));

  fieldPrompts.push({
    type: 'multiselect',
    name: 'events',
    message: 'Events:',
    choices: eventChoices,
    min: 1,
    hint: '- Space to select. Return to submit',
  });

  const answers: Cli_Menu_Notifiers_PromptNotifier_Answers = await prompts(fieldPrompts);
  const name: Cli_Menu_Notifiers_PromptNotifier_Name = answers['name'];
  const events: Cli_Menu_Notifiers_PromptNotifier_Events = answers['events'];

  if (typeof name !== 'string' || Array.isArray(events) === false) {
    return undefined;
  }

  const candidate: Cli_Menu_Notifiers_PromptNotifier_Candidate = {
    type: provider['type'],
    name: name.trim(),
    events,
  };

  for (const field of provider['fields']) {
    const fieldValue: Cli_Menu_Notifiers_PromptNotifier_FieldValue = answers[field['key']];

    if (typeof fieldValue !== 'string') {
      return undefined;
    }

    const trimmedFieldValue: Cli_Menu_Notifiers_PromptNotifier_TrimmedFieldValue = fieldValue.trim();

    if (field['optional'] !== true || trimmedFieldValue.length > 0) {
      Reflect.set(candidate, field['key'], trimmedFieldValue);
    }
  }

  return notifierSchema.parse(candidate);
}

/**
 * CLI - Menu - Notifiers - Menu.
 *
 * Manages add, edit, list, remove, and test operations for all notifier
 * services without displaying provider credentials.
 *
 * @param {Cli_Menu_Notifiers_NotifiersMenu_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Menu_Notifiers_NotifiersMenu_Returns}
 *
 * @since 2.2.0
 */
async function notifiersMenu(configPath: Cli_Menu_Notifiers_NotifiersMenu_ConfigPath): Cli_Menu_Notifiers_NotifiersMenu_Returns {
  let inMenu: Cli_Menu_Notifiers_NotifiersMenu_InMenu = true;

  while (inMenu === true) {
    const actionResponse: Cli_Menu_Notifiers_NotifiersMenu_ActionResponse = await prompts({
      type: 'select',
      name: 'action',
      message: chalk.cyan('Manage Notifiers'),
      choices: [
        {
          title: 'Add',
          value: 'add',
        },
        {
          title: 'Edit',
          value: 'edit',
        },
        {
          title: 'List',
          value: 'list',
        },
        {
          title: 'Remove',
          value: 'remove',
        },
        {
          title: 'Send Test',
          value: 'test',
        },
        {
          title: chalk.dim('Go back'),
          value: 'back',
        },
      ],
    });
    const action: Cli_Menu_Notifiers_NotifiersMenu_Action = actionResponse['action'];

    if (action === undefined || action === 'back') {
      inMenu = false;
      break;
    }

    try {
      if (action === 'add') {
        const addedNotifier: Cli_Menu_Notifiers_NotifiersMenu_AddedNotifier = await promptNotifier();

        if (addedNotifier !== undefined) {
          addNotifier(configPath, addedNotifier);

          Logger.info(`Notifier "${addedNotifier['name']}" added. Deploy to apply.`);
        }
      } else if (action === 'list') {
        const listedNotifiers: Cli_Menu_Notifiers_NotifiersMenu_ListedNotifiers = listNotifiers(configPath);

        if (listedNotifiers.length === 0) {
          Logger.info('No notifiers configured.');
        } else {
          for (const notifier of listedNotifiers) {
            Logger.info(`${notifier['name']} (${notifier['type']}): ${(notifier['events'] ?? notifierEvents).join(', ')}`);
          }
        }
      } else {
        const managedNotifiers: Cli_Menu_Notifiers_NotifiersMenu_ManagedNotifiers = listNotifiers(configPath);

        if (managedNotifiers.length === 0) {
          Logger.info('No notifiers configured.');
          continue;
        }

        const selectionResponse: Cli_Menu_Notifiers_NotifiersMenu_SelectionResponse = await prompts({
          type: 'select',
          name: 'name',
          message: 'Notifier:',
          choices: managedNotifiers.map((notifier) => ({
            title: `${notifier['name']} (${notifier['type']})`,
            value: notifier['name'],
          })),
        });
        const selectedName: Cli_Menu_Notifiers_NotifiersMenu_SelectedName = selectionResponse['name'];

        if (typeof selectedName !== 'string') {
          continue;
        }

        if (action === 'edit') {
          const current: Cli_Menu_Notifiers_NotifiersMenu_Current = managedNotifiers.find((notifier) => notifier['name'] === selectedName);
          const editedNotifier: Cli_Menu_Notifiers_NotifiersMenu_EditedNotifier = await promptNotifier(current);

          if (editedNotifier !== undefined) {
            replaceNotifier(configPath, selectedName, editedNotifier);

            Logger.info(`Notifier "${editedNotifier['name']}" updated. Deploy to apply.`);
          }
        } else if (action === 'remove') {
          removeNotifier(configPath, selectedName);

          Logger.info(`Notifier "${selectedName}" removed. Deploy to apply.`);
        } else if (action === 'test') {
          await testNotifier(configPath, selectedName);

          Logger.info(`Notifier "${selectedName}" accepted the test notification.`);
        }
      }
    } catch (error) {
      const errorMessage: Cli_Menu_Notifiers_NotifiersMenu_ErrorMessage = (error instanceof Error) ? error['message'] : String(error);

      Logger.error(`Error: ${errorMessage}`);
    }
  }

  return;
}

export {
  notifiersMenu,
  promptNotifier,
  providerDefinitions,
};
