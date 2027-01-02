import { randomUUID } from 'node:crypto';
import {
  existsSync, readFileSync, unlinkSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { Logger } from '@cbnventures/nova/toolkit';
import {
  afterEach, beforeEach, describe, expect, it, vi,
} from 'vitest';

import { createNotifierCommand } from '../../../cli/commands/notifier-command.js';
import {
  addNotifier, listNotifiers, removeNotifier, replaceNotifier, testNotifier,
} from '../../../cli/commands/notifier.js';

import type {
  Tests_Cli_Commands_Notifier_BaseConfig,
  Tests_Cli_Commands_Notifier_NotifierCommands_AddsListsTestsAndRemovesEveryNotifierType_ConfiguredDiscord,
  Tests_Cli_Commands_Notifier_NotifierCommands_AddsListsTestsAndRemovesEveryNotifierType_FetchSpy,
  Tests_Cli_Commands_Notifier_NotifierCommands_AddsListsTestsAndRemovesEveryNotifierType_HttpNotifiers,
  Tests_Cli_Commands_Notifier_NotifierCommands_ConfigJson,
  Tests_Cli_Commands_Notifier_NotifierCommands_ManagesNotifiersInDatabaseModeConfigsWithoutConfigModeKeys_DatabaseConfig,
  Tests_Cli_Commands_Notifier_NotifierCommands_ManagesNotifiersInDatabaseModeConfigsWithoutConfigModeKeys_FetchSpy,
  Tests_Cli_Commands_Notifier_NotifierCommands_ManagesNotifiersInDatabaseModeConfigsWithoutConfigModeKeys_Replacement,
  Tests_Cli_Commands_Notifier_NotifierCommands_ManagesNotifiersInDatabaseModeConfigsWithoutConfigModeKeys_SavedConfig,
  Tests_Cli_Commands_Notifier_NotifierCommands_PrintsOneErrorLineWhenTheTestCommandFails_ErrorSpy,
  Tests_Cli_Commands_Notifier_NotifierCommands_ReplacesACompleteNotifierAndItsEventSelection_Configured,
  Tests_Cli_Commands_Notifier_NotifierCommands_ReplacesACompleteNotifierAndItsEventSelection_Replacement,
  Tests_Cli_Commands_Notifier_Notifiers,
  Tests_Cli_Commands_Notifier_TestConfigPath,
} from '../../../types/tests/cli/commands/notifier.test.d.ts';

const testConfigPath: Tests_Cli_Commands_Notifier_TestConfigPath = join(tmpdir(), `branded-short-links-test-notifier-${randomUUID()}.json`);

const baseConfig: Tests_Cli_Commands_Notifier_BaseConfig = {
  links: {
    root_page: true,
    items: [],
  },
  trackers: [],
  notifiers: [],
  settings: {
    worker_name: 'branded-short-links',
    base_domain: 'go.example.com',
    show_response_output: false,
  },
};

const notifiers: Tests_Cli_Commands_Notifier_Notifiers = [
  {
    type: 'apprise',
    name: 'apprise',
    url: 'https://apprise.example.com/notify',
    urls: 'discord://target',
    events: ['config-error'],
  },
  {
    type: 'discord',
    name: 'discord',
    webhook_url: 'https://discord.com/api/webhooks/one/two',
  },
  {
    type: 'email',
    name: 'email',
    from: 'alerts@example.com',
    to: 'owner@example.com',
  },
  {
    type: 'gotify',
    name: 'gotify',
    url: 'https://gotify.example.com',
    token: 'example-token',
  },
  {
    type: 'matrix',
    name: 'matrix',
    homeserver_url: 'https://matrix.example.com',
    room_id: '!room:example.com',
    access_token: 'example-token',
  },
  {
    type: 'ntfy',
    name: 'ntfy',
    server: 'https://ntfy.example.com',
    topic: 'branded-short-links',
    token: 'tk_example',
  },
  {
    type: 'ntfy-reverse-proxy',
    name: 'reverse-proxy',
    url: 'https://proxy.example.com/branded-short-links',
  },
  {
    type: 'pushover',
    name: 'pushover',
    user_key: 'example-user',
    app_token: 'example-token',
  },
  {
    type: 'slack',
    name: 'slack',
    webhook_url: 'https://hooks.slack.com/services/one/two/three',
  },
  {
    type: 'telegram',
    name: 'telegram',
    bot_token: 'example-token',
    chat_id: '-100123',
  },
  {
    type: 'webhook',
    name: 'webhook',
    url: 'https://webhook.example.com/branded-short-links',
    token: 'example-token',
  },
];

/**
 * Tests - CLI - Commands - Notifier - Notifier Commands.
 *
 * @since 2.2.0
 */
describe('notifier commands', () => {
  beforeEach(() => {
    const configJson: Tests_Cli_Commands_Notifier_NotifierCommands_ConfigJson = JSON.stringify(baseConfig, null, 2);

    writeFileSync(testConfigPath, configJson);

    return;
  });

  afterEach(() => {
    vi.restoreAllMocks();

    if (existsSync(testConfigPath) === true) {
      unlinkSync(testConfigPath);
    }

    return;
  });

  it('adds, lists, tests, and removes every notifier type', async () => {
    for (const notifier of notifiers) {
      addNotifier(testConfigPath, notifier);
    }

    expect(listNotifiers(testConfigPath).map((notifier) => notifier['type'])).toEqual(notifiers.toSorted((a, b) => a['name'].localeCompare(b['name'])).map((notifier) => notifier['type']));

    const configuredDiscord: Tests_Cli_Commands_Notifier_NotifierCommands_AddsListsTestsAndRemovesEveryNotifierType_ConfiguredDiscord = listNotifiers(testConfigPath).find((notifier) => notifier['name'] === 'discord');

    expect((configuredDiscord === undefined) ? undefined : configuredDiscord['events']).toEqual([
      'app-sign-in-rejected',
      'unknown-short-link',
      'config-error',
      'tracker-failed',
      'database-error',
      'token-created',
    ]);

    const fetchSpy: Tests_Cli_Commands_Notifier_NotifierCommands_AddsListsTestsAndRemovesEveryNotifierType_FetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('ok'));
    const httpNotifiers: Tests_Cli_Commands_Notifier_NotifierCommands_AddsListsTestsAndRemovesEveryNotifierType_HttpNotifiers = notifiers.filter((notifier) => notifier['type'] !== 'email');

    for (const notifier of httpNotifiers) {
      await testNotifier(testConfigPath, notifier['name']);
    }

    expect(fetchSpy).toHaveBeenCalledTimes(10);

    await expect(testNotifier(testConfigPath, 'email')).rejects.toThrow('only a Cloudflare send_email binding');

    for (const notifier of notifiers) {
      removeNotifier(testConfigPath, notifier['name']);
    }

    expect(listNotifiers(testConfigPath)).toHaveLength(0);

    return;
  });

  it('rejects duplicate names, missing names, and failed test requests', async () => {
    addNotifier(testConfigPath, notifiers[0]!);

    expect(() => addNotifier(testConfigPath, notifiers[0]!)).toThrow('already exists');

    await expect(testNotifier(testConfigPath, 'missing')).rejects.toThrow('does not exist');

    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('failed', { status: 503 }));

    await expect(testNotifier(testConfigPath, 'apprise')).rejects.toThrow('HTTP 503');

    return;
  });

  it('replaces a complete notifier and its event selection', () => {
    addNotifier(testConfigPath, notifiers[0]!);

    const replacement: Tests_Cli_Commands_Notifier_NotifierCommands_ReplacesACompleteNotifierAndItsEventSelection_Replacement = {
      type: 'webhook',
      name: 'automation',
      url: 'https://automation.example.com/branded-short-links',
      events: ['tracker-failed'],
    };

    replaceNotifier(testConfigPath, 'apprise', replacement);

    const configured: Tests_Cli_Commands_Notifier_NotifierCommands_ReplacesACompleteNotifierAndItsEventSelection_Configured = listNotifiers(testConfigPath)[0];

    expect(configured).toEqual(replacement);

    return;
  });

  it('prints one error line when the test command fails', async () => {
    const errorSpy: Tests_Cli_Commands_Notifier_NotifierCommands_PrintsOneErrorLineWhenTheTestCommandFails_ErrorSpy = vi.spyOn(Logger, 'error').mockImplementation(() => undefined);

    addNotifier(testConfigPath, notifiers[0]!);

    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('unauthorized', { status: 401 }));

    await createNotifierCommand(testConfigPath).parseAsync([
      'test',
      'apprise',
    ], { from: 'user' });

    await createNotifierCommand(testConfigPath).parseAsync([
      'test',
      'missing',
    ], { from: 'user' });

    expect(errorSpy).toHaveBeenCalledTimes(2);

    expect(String(errorSpy['mock']['calls'][0]![0])).toContain('HTTP 401');

    expect(String(errorSpy['mock']['calls'][1]![0])).toContain('does not exist');

    expect(process.exitCode).toBe(1);

    process.exitCode = undefined;

    return;
  });

  it('manages notifiers in database mode configs without config mode keys', async () => {
    const databaseConfig: Tests_Cli_Commands_Notifier_NotifierCommands_ManagesNotifiersInDatabaseModeConfigsWithoutConfigModeKeys_DatabaseConfig = {
      notifiers: [],
      settings: {
        mode: 'database',
        worker_name: 'branded-short-links',
        base_domain: 'go.example.com',
        show_response_output: false,
      },
      cli_access: {
        name: 'cli',
        key: 'alpha-bravo-charlie-delta-echo',
      },
    };

    writeFileSync(testConfigPath, JSON.stringify(databaseConfig, null, 2));

    addNotifier(testConfigPath, notifiers[0]!);

    expect(listNotifiers(testConfigPath)).toEqual([notifiers[0]!]);

    const replacement: Tests_Cli_Commands_Notifier_NotifierCommands_ManagesNotifiersInDatabaseModeConfigsWithoutConfigModeKeys_Replacement = {
      type: 'webhook',
      name: 'db-alerts',
      url: 'https://webhook.example.com/database-alerts',
      events: ['database-error'],
    };

    replaceNotifier(testConfigPath, 'apprise', replacement);

    expect(listNotifiers(testConfigPath)).toEqual([replacement]);

    const fetchSpy: Tests_Cli_Commands_Notifier_NotifierCommands_ManagesNotifiersInDatabaseModeConfigsWithoutConfigModeKeys_FetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('ok'));

    await testNotifier(testConfigPath, 'db-alerts');

    expect(fetchSpy).toHaveBeenCalledTimes(1);

    removeNotifier(testConfigPath, 'db-alerts');

    expect(listNotifiers(testConfigPath)).toEqual([]);

    const savedConfig: Tests_Cli_Commands_Notifier_NotifierCommands_ManagesNotifiersInDatabaseModeConfigsWithoutConfigModeKeys_SavedConfig = JSON.parse(readFileSync(testConfigPath, 'utf-8')) as Tests_Cli_Commands_Notifier_NotifierCommands_ManagesNotifiersInDatabaseModeConfigsWithoutConfigModeKeys_SavedConfig;

    expect(savedConfig).toEqual(databaseConfig);

    return;
  });

  return;
});
