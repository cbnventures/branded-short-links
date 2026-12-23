import { randomUUID } from 'node:crypto';
import {
  existsSync, readFileSync, unlinkSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { Logger } from '@cbnventures/nova/toolkit';
import prompts from 'prompts';
import {
  afterEach, beforeEach, describe, expect, it, vi,
} from 'vitest';

import { testNotifier } from '../../../cli/commands/notifier.js';
import { notifiersMenu } from '../../../cli/menu/notifiers.js';

import type {
  Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext,
  Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext_Answer,
  Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext_Attempts,
  Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext_Choices,
  Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext_List,
  Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext_Name,
  Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext_Result,
  Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext_Type,
  Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext_Validate,
  Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext_Value,
  Tests_Cli_Menu_Notifiers_AnswerPrompts_Answers,
  Tests_Cli_Menu_Notifiers_AnswerPrompts_MockedPrompts,
  Tests_Cli_Menu_Notifiers_AnswerPrompts_PromptsUnknown,
  Tests_Cli_Menu_Notifiers_AnswerPrompts_Queue,
  Tests_Cli_Menu_Notifiers_AnswerPrompts_Returns,
  Tests_Cli_Menu_Notifiers_CliCommandsNotifierJs_Actual,
  Tests_Cli_Menu_Notifiers_CliCommandsNotifierJs_TestNotifierMock,
  Tests_Cli_Menu_Notifiers_ConfigPath,
  Tests_Cli_Menu_Notifiers_InitialValues,
  Tests_Cli_Menu_Notifiers_NotifiersMenu_AddsANotifierAfterCheckingEachField_InfoSpy,
  Tests_Cli_Menu_Notifiers_NotifiersMenu_ChangesTheServiceDuringAnEditWithoutCarryingOldValues_InfoSpy,
  Tests_Cli_Menu_Notifiers_NotifiersMenu_EditsANotifierWithItsSavedValuesAsDefaults_InfoSpy,
  Tests_Cli_Menu_Notifiers_NotifiersMenu_ListsNotifiersOrSaysThereAreNone_InfoSpy,
  Tests_Cli_Menu_Notifiers_NotifiersMenu_RemovesAndTestsNotifiersAndReportsFailures_ErrorSpy,
  Tests_Cli_Menu_Notifiers_NotifiersMenu_RemovesAndTestsNotifiersAndReportsFailures_InfoSpy,
  Tests_Cli_Menu_Notifiers_NotifiersMenu_ReportsADuplicateNameInsteadOfSaving_ErrorSpy,
  Tests_Cli_Menu_Notifiers_NotifiersMenu_StopsQuietlyWhenAPromptIsCancelled_Before,
  Tests_Cli_Menu_Notifiers_Prompts_PromptsDefault,
  Tests_Cli_Menu_Notifiers_QuestionTypes,
  Tests_Cli_Menu_Notifiers_SavedNotifiers_Config,
  Tests_Cli_Menu_Notifiers_SavedNotifiers_Returns,
  Tests_Cli_Menu_Notifiers_SeedNotifiers_ConfigJson,
  Tests_Cli_Menu_Notifiers_SeedNotifiers_Notifiers,
  Tests_Cli_Menu_Notifiers_SeedNotifiers_Returns,
  Tests_Cli_Menu_Notifiers_SelectedChoices,
  Tests_Cli_Menu_Notifiers_ValidationMessages,
} from '../../../types/tests/cli/menu/notifiers.test.d.ts';

vi.mock('prompts', () => {
  const promptsDefault: Tests_Cli_Menu_Notifiers_Prompts_PromptsDefault = vi.fn();

  return {
    default: promptsDefault,
  };
});

vi.mock('../../../cli/commands/notifier.js', async (importOriginal) => {
  const actual: Tests_Cli_Menu_Notifiers_CliCommandsNotifierJs_Actual = await importOriginal();
  const testNotifierMock: Tests_Cli_Menu_Notifiers_CliCommandsNotifierJs_TestNotifierMock = vi.fn();

  return {
    ...actual,
    testNotifier: testNotifierMock,
  };
});

const configPath: Tests_Cli_Menu_Notifiers_ConfigPath = join(tmpdir(), `branded-short-links-test-notifiers-menu-${randomUUID()}.json`);

const validationMessages: Tests_Cli_Menu_Notifiers_ValidationMessages = [];

const initialValues: Tests_Cli_Menu_Notifiers_InitialValues = {};

const selectedChoices: Tests_Cli_Menu_Notifiers_SelectedChoices = {};

const questionTypes: Tests_Cli_Menu_Notifiers_QuestionTypes = {};

/**
 * Tests - CLI - Menu - Notifiers - Seed Notifiers.
 *
 * Writes a fresh config holding the given notifiers before each scenario.
 *
 * @param {Tests_Cli_Menu_Notifiers_SeedNotifiers_Notifiers} notifiers - Notifiers.
 *
 * @returns {Tests_Cli_Menu_Notifiers_SeedNotifiers_Returns}
 *
 * @since 2.2.2
 */
function seedNotifiers(notifiers: Tests_Cli_Menu_Notifiers_SeedNotifiers_Notifiers): Tests_Cli_Menu_Notifiers_SeedNotifiers_Returns {
  const configJson: Tests_Cli_Menu_Notifiers_SeedNotifiers_ConfigJson = JSON.stringify({
    links: {
      root_page: true,
      items: [],
    },
    trackers: [],
    notifiers,
    settings: {
      worker_name: 'branded-short-links',
      base_domain: 'go.example.com',
      show_response_output: false,
    },
  }, null, 2);

  writeFileSync(configPath, configJson);

  return;
}

/**
 * Tests - CLI - Menu - Notifiers - Saved Notifiers.
 *
 * Reads back the notifiers the menu wrote to the config file.
 *
 * @returns {Tests_Cli_Menu_Notifiers_SavedNotifiers_Returns}
 *
 * @since 2.2.2
 */
function savedNotifiers(): Tests_Cli_Menu_Notifiers_SavedNotifiers_Returns {
  const config: Tests_Cli_Menu_Notifiers_SavedNotifiers_Config = JSON.parse(readFileSync(configPath, 'utf-8'));

  return config['notifiers'] ?? [];
}

/**
 * Tests - CLI - Menu - Notifiers - Answer Prompts.
 *
 * Answers each prompt with the next scripted answer, the way a person at the
 * keyboard would. A list of strings for a field means the person typed each
 * one in turn, so every attempt runs through the field's own check and any
 * message it shows is recorded. The default value, the type, and the starting
 * selection of every question are recorded too.
 *
 * @param {Tests_Cli_Menu_Notifiers_AnswerPrompts_Answers} answers - Answers.
 *
 * @returns {Tests_Cli_Menu_Notifiers_AnswerPrompts_Returns}
 *
 * @since 2.2.2
 */
function answerPrompts(answers: Tests_Cli_Menu_Notifiers_AnswerPrompts_Answers): Tests_Cli_Menu_Notifiers_AnswerPrompts_Returns {
  const queue: Tests_Cli_Menu_Notifiers_AnswerPrompts_Queue = [...answers];
  const promptsUnknown: Tests_Cli_Menu_Notifiers_AnswerPrompts_PromptsUnknown = prompts;
  const mockedPrompts: Tests_Cli_Menu_Notifiers_AnswerPrompts_MockedPrompts = promptsUnknown as Tests_Cli_Menu_Notifiers_AnswerPrompts_MockedPrompts;

  /**
   * Tests - CLI - Menu - Notifiers - Answer Prompts - Answer Next.
   *
   * Handles one prompts call: checks each typed attempt, records what the
   * question showed, and returns the next scripted answer.
   *
   * @param {Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext_List} questions - Questions.
   *
   * @returns {Promise<Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext_Answer>}
   *
   * @since 2.2.2
   */
  const answerNext: Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext = (questions) => {
    const list: Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext_List = (Array.isArray(questions) === true) ? questions : [questions];
    const answer: Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext_Answer = { ...(queue.shift() ?? {}) };

    for (const question of list) {
      const name: Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext_Name = String(Reflect.get(question, 'name'));
      const type: Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext_Type = String(Reflect.get(question, 'type'));
      const validate: Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext_Validate = Reflect.get(question, 'validate');
      const choices: Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext_Choices = Reflect.get(question, 'choices');
      const value: Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext_Value = answer[name];

      Reflect.set(initialValues, name, Reflect.get(question, 'initial'));

      Reflect.set(questionTypes, name, type);

      if (type === 'multiselect' && Array.isArray(choices) === true) {
        Reflect.set(selectedChoices, name, choices.filter((choice) => Reflect.get(choice, 'selected') === true).map((choice) => Reflect.get(choice, 'value')));
      }

      if (type !== 'multiselect' && Array.isArray(value) === true) {
        const attempts: Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext_Attempts = value.map((attempt) => String(attempt));

        for (const attempt of attempts) {
          const result: Tests_Cli_Menu_Notifiers_AnswerPrompts_AnswerNext_Result = (typeof validate === 'function') ? validate(attempt) : true;

          if (result !== true) {
            validationMessages.push(String(result));
          }
        }

        Reflect.set(answer, name, attempts.at(-1));
      }
    }

    return Promise.resolve(answer);
  };

  validationMessages.length = 0;

  mockedPrompts.mockImplementation(answerNext);

  return;
}

describe('notifiersMenu', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    seedNotifiers([]);

    return;
  });

  afterEach(() => {
    vi.restoreAllMocks();

    if (existsSync(configPath) === true) {
      unlinkSync(configPath);
    }

    return;
  });

  it('adds a notifier after checking each field', async () => {
    const infoSpy: Tests_Cli_Menu_Notifiers_NotifiersMenu_AddsANotifierAfterCheckingEachField_InfoSpy = vi.spyOn(Logger, 'info').mockImplementation(() => undefined);

    answerPrompts([
      { action: 'add' },
      { type: 'webhook' },
      {
        name: [
          '   ',
          '  Ops hook  ',
        ],
        url: [
          '',
          ' https://hooks.example.com/bsl ',
        ],
        token: ['   '],
        events: ['config-error'],
      },
      { action: 'back' },
    ]);

    await notifiersMenu(configPath);

    expect(savedNotifiers()).toEqual([{
      type: 'webhook',
      name: 'Ops hook',
      url: 'https://hooks.example.com/bsl',
      events: ['config-error'],
    }]);

    expect(validationMessages).toEqual([
      'Name is required',
      'A value is required',
    ]);

    expect(questionTypes).toMatchObject({
      events: 'multiselect',
      token: 'password',
      url: 'text',
    });

    expect(selectedChoices['events']).toEqual([
      'app-sign-in-rejected',
      'unknown-short-link',
      'config-error',
      'tracker-failed',
      'database-error',
      'token-created',
    ]);

    expect(infoSpy).toHaveBeenCalledWith('Notifier "Ops hook" added. Deploy to apply.');

    return;
  });

  it('lists notifiers or says there are none', async () => {
    const infoSpy: Tests_Cli_Menu_Notifiers_NotifiersMenu_ListsNotifiersOrSaysThereAreNone_InfoSpy = vi.spyOn(Logger, 'info').mockImplementation(() => undefined);

    answerPrompts([
      { action: 'list' },
      { action: 'edit' },
      { action: 'back' },
    ]);

    await notifiersMenu(configPath);

    expect(infoSpy.mock.calls).toEqual([
      ['No notifiers configured.'],
      ['No notifiers configured.'],
    ]);

    infoSpy.mockClear();

    seedNotifiers([
      {
        type: 'webhook',
        name: 'Ops hook',
        url: 'https://hooks.example.com/bsl',
        events: [
          'config-error',
          'tracker-failed',
        ],
      },
      {
        type: 'ntfy-reverse-proxy',
        name: 'Proxy',
        url: 'https://ntfy.example.com/context',
      },
    ]);

    answerPrompts([
      { action: 'list' },
      {},
    ]);

    await notifiersMenu(configPath);

    expect(infoSpy.mock.calls).toEqual([
      ['Ops hook (webhook): config-error, tracker-failed'],
      ['Proxy (ntfy-reverse-proxy): app-sign-in-rejected, unknown-short-link, config-error, tracker-failed, database-error, token-created'],
    ]);

    return;
  });

  it('edits a notifier with its saved values as defaults', async () => {
    const infoSpy: Tests_Cli_Menu_Notifiers_NotifiersMenu_EditsANotifierWithItsSavedValuesAsDefaults_InfoSpy = vi.spyOn(Logger, 'info').mockImplementation(() => undefined);

    seedNotifiers([{
      type: 'discord',
      name: 'Alerts',
      webhook_url: 'https://discord.com/api/webhooks/123456789/abcDEF',
      events: ['config-error'],
    }]);

    answerPrompts([
      { action: 'edit' },
      { name: 'Alerts' },
      { type: 'discord' },
      {
        name: 'Team alerts',
        webhook_url: 'https://discord.com/api/webhooks/123456789/xyzXYZ',
        events: ['tracker-failed'],
      },
      { action: 'back' },
    ]);

    await notifiersMenu(configPath);

    expect(savedNotifiers()).toEqual([{
      type: 'discord',
      name: 'Team alerts',
      webhook_url: 'https://discord.com/api/webhooks/123456789/xyzXYZ',
      events: ['tracker-failed'],
    }]);

    expect(initialValues).toMatchObject({
      name: 'Alerts',
      type: 1,
      webhook_url: 'https://discord.com/api/webhooks/123456789/abcDEF',
    });

    expect(selectedChoices['events']).toEqual(['config-error']);

    expect(infoSpy).toHaveBeenCalledWith('Notifier "Team alerts" updated. Deploy to apply.');

    return;
  });

  it('changes the service during an edit without carrying old values', async () => {
    const infoSpy: Tests_Cli_Menu_Notifiers_NotifiersMenu_ChangesTheServiceDuringAnEditWithoutCarryingOldValues_InfoSpy = vi.spyOn(Logger, 'info').mockImplementation(() => undefined);

    seedNotifiers([{
      type: 'discord',
      name: 'Alerts',
      webhook_url: 'https://discord.com/api/webhooks/123456789/abcDEF',
    }]);

    answerPrompts([
      { action: 'edit' },
      { name: 'Alerts' },
      { type: 'slack' },
      {
        name: 'Alerts',
        webhook_url: 'https://hooks.slack.com/services/T000/B000/XXXX',
        events: ['config-error'],
      },
      { action: 'back' },
    ]);

    await notifiersMenu(configPath);

    expect(initialValues['webhook_url']).toBeUndefined();

    expect(selectedChoices['events']).toHaveLength(6);

    expect(infoSpy).toHaveBeenCalledWith('Notifier "Alerts" updated. Deploy to apply.');

    expect(savedNotifiers()).toEqual([{
      type: 'slack',
      name: 'Alerts',
      webhook_url: 'https://hooks.slack.com/services/T000/B000/XXXX',
      events: ['config-error'],
    }]);

    return;
  });

  it('removes and tests notifiers and reports failures', async () => {
    const infoSpy: Tests_Cli_Menu_Notifiers_NotifiersMenu_RemovesAndTestsNotifiersAndReportsFailures_InfoSpy = vi.spyOn(Logger, 'info').mockImplementation(() => undefined);
    const errorSpy: Tests_Cli_Menu_Notifiers_NotifiersMenu_RemovesAndTestsNotifiersAndReportsFailures_ErrorSpy = vi.spyOn(Logger, 'error').mockImplementation(() => undefined);

    seedNotifiers([
      {
        type: 'webhook',
        name: 'Ops hook',
        url: 'https://hooks.example.com/bsl',
      },
      {
        type: 'webhook',
        name: 'Old hook',
        url: 'https://hooks.example.com/old',
      },
    ]);

    vi.mocked(testNotifier).mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error('The webhook did not answer.'));

    answerPrompts([
      { action: 'remove' },
      { name: 'Old hook' },
      { action: 'test' },
      { name: 'Ops hook' },
      { action: 'test' },
      { name: 'Ops hook' },
      { action: 'back' },
    ]);

    await notifiersMenu(configPath);

    expect(savedNotifiers().map((notifier) => notifier['name'])).toEqual(['Ops hook']);

    expect(testNotifier).toHaveBeenCalledWith(configPath, 'Ops hook');

    expect(infoSpy).toHaveBeenCalledWith('Notifier "Old hook" removed. Deploy to apply.');

    expect(infoSpy).toHaveBeenCalledWith('Notifier "Ops hook" accepted the test notification.');

    expect(errorSpy).toHaveBeenCalledWith('Error: The webhook did not answer.');

    return;
  });

  it('reports a duplicate name instead of saving', async () => {
    const errorSpy: Tests_Cli_Menu_Notifiers_NotifiersMenu_ReportsADuplicateNameInsteadOfSaving_ErrorSpy = vi.spyOn(Logger, 'error').mockImplementation(() => undefined);

    seedNotifiers([{
      type: 'webhook',
      name: 'Ops hook',
      url: 'https://hooks.example.com/bsl',
    }]);

    answerPrompts([
      { action: 'add' },
      { type: 'webhook' },
      {
        name: 'Ops hook',
        url: 'https://hooks.example.com/other',
        token: 'secret-token',
        events: ['config-error'],
      },
      { action: 'back' },
    ]);

    await notifiersMenu(configPath);

    expect(errorSpy).toHaveBeenCalledWith('Error: Notifier "Ops hook" already exists.');

    expect(savedNotifiers()).toHaveLength(1);

    return;
  });

  it('stops quietly when a prompt is cancelled', async () => {
    seedNotifiers([{
      type: 'webhook',
      name: 'Ops hook',
      url: 'https://hooks.example.com/bsl',
    }]);

    const before: Tests_Cli_Menu_Notifiers_NotifiersMenu_StopsQuietlyWhenAPromptIsCancelled_Before = JSON.stringify(savedNotifiers());

    answerPrompts([
      { action: 'add' },
      {},
      { action: 'add' },
      { type: 'webhook' },
      {
        name: 'Half done',
        events: ['config-error'],
      },
      { action: 'add' },
      { type: 'webhook' },
      { name: 'No events' },
      { action: 'edit' },
      {},
      { action: 'edit' },
      { name: 'Ops hook' },
      {},
      {},
    ]);

    await notifiersMenu(configPath);

    expect(JSON.stringify(savedNotifiers())).toBe(before);

    return;
  });

  return;
});
