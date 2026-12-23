import {
  mkdtempSync, readFileSync, rmSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { Bootstrap, Logger } from '@cbnventures/nova/toolkit';
import prompts from 'prompts';
import {
  afterAll, afterEach, beforeEach, describe, expect, it, vi,
} from 'vitest';

import { resetTrackedWorkerEnv } from '../../../cli/commands/config-io.js';
import { deploy } from '../../../cli/commands/deploy.js';
import { interactiveMenu } from '../../../cli/menu/interactive.js';

import type {
  Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_AnswerNext,
  Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_AnswerNext_Answer,
  Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_AnswerNext_Attempts,
  Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_AnswerNext_List,
  Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_AnswerNext_Name,
  Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_AnswerNext_Result,
  Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_AnswerNext_Validate,
  Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_AnswerNext_Value,
  Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_Answers,
  Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_MockedPrompts,
  Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_PromptsUnknown,
  Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_Queue,
  Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_Returns,
  Tests_Cli_Menu_InteractiveFlows_CliCommandsDeployJs_DeployMock,
  Tests_Cli_Menu_InteractiveFlows_InitialValues,
  Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_AddsLinksAfterCheckingEachField_ErrorSpy,
  Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_AddsLinksAfterCheckingEachField_Saved,
  Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_AddsOneTrackerOfEveryTypeAfterCheckingEachField_InfoSpy,
  Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_AddsOneTrackerOfEveryTypeAfterCheckingEachField_Saved,
  Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_ChangesATrackerTypeByReplacingIt_InfoSpy,
  Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_ChangesATrackerTypeByReplacingIt_Saved,
  Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_DeploysAndReportsAFailedDeploy_ErrorSpy,
  Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_EditsAndRemovesLinks_Saved,
  Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_EditsEveryTrackerTypeWithItsSavedValuesAsDefaults_Saved,
  Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_KeepsDatabaseModeSettingsAndLeavesTheWorkerNameAlone_Saved,
  Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_LeavesTrackersAloneWhenAPromptIsCancelled_Before,
  Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_LeavesTrackersAloneWhenAPromptIsCancelled_ErrorSpy,
  Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_PicksAConfigWhenSeveralAreFound_Saved,
  Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_RemovesTheBaseDomainWhenItIsLeftBlank_Saved,
  Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_RemovesTrackersOnlyAfterConfirmation_Saved,
  Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_SaysWhenThereIsNothingToEditOrRemove_WarnSpy,
  Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_SetsTheRootPageAndFallbackUrl_InfoSpy,
  Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_SetsTheRootPageAndFallbackUrl_Saved,
  Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_SharedOriginalAppData,
  Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_SharedOriginalXdg,
  Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_SharedXdgDir,
  Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_StopsSettingsWhenTheConfigIsMissingOrAPromptIsCancelled_ErrorSpy,
  Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_UsesTheDefaultConfigFolderWhenNoneWasFound_DefaultPath,
  Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_UsesTheDefaultConfigFolderWhenNoneWasFound_OriginalCwd,
  Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_UsesTheDefaultConfigFolderWhenNoneWasFound_OriginalXdg,
  Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_UsesTheDefaultConfigFolderWhenNoneWasFound_TempHome,
  Tests_Cli_Menu_InteractiveFlows_MissingDir,
  Tests_Cli_Menu_InteractiveFlows_PrimaryDir,
  Tests_Cli_Menu_InteractiveFlows_Prompts_PromptsDefault,
  Tests_Cli_Menu_InteractiveFlows_SavedConfig_Dir,
  Tests_Cli_Menu_InteractiveFlows_SavedConfig_Returns,
  Tests_Cli_Menu_InteractiveFlows_SecondaryDir,
  Tests_Cli_Menu_InteractiveFlows_SeedConfig_ConfigJson,
  Tests_Cli_Menu_InteractiveFlows_SeedConfig_Dir,
  Tests_Cli_Menu_InteractiveFlows_SeedConfig_Overrides,
  Tests_Cli_Menu_InteractiveFlows_SeedConfig_Returns,
  Tests_Cli_Menu_InteractiveFlows_ValidationMessages,
} from '../../../types/tests/cli/menu/interactive-flows.test.d.ts';

vi.mock('prompts', () => {
  const promptsDefault: Tests_Cli_Menu_InteractiveFlows_Prompts_PromptsDefault = vi.fn();

  return {
    default: promptsDefault,
  };
});

vi.mock('../../../cli/commands/deploy.js', () => {
  const deployMock: Tests_Cli_Menu_InteractiveFlows_CliCommandsDeployJs_DeployMock = vi.fn();

  return {
    deploy: deployMock,
  };
});

const primaryDir: Tests_Cli_Menu_InteractiveFlows_PrimaryDir = mkdtempSync(join(tmpdir(), 'bsl-menu-primary-'));

const secondaryDir: Tests_Cli_Menu_InteractiveFlows_SecondaryDir = mkdtempSync(join(tmpdir(), 'bsl-menu-secondary-'));

const missingDir: Tests_Cli_Menu_InteractiveFlows_MissingDir = mkdtempSync(join(tmpdir(), 'bsl-menu-missing-'));

const validationMessages: Tests_Cli_Menu_InteractiveFlows_ValidationMessages = [];

const initialValues: Tests_Cli_Menu_InteractiveFlows_InitialValues = {};

/**
 * Tests - CLI - Menu - Interactive Flows - Seed Config.
 *
 * Writes a config with one link, no trackers, and default settings into the
 * given folder, with any top-level section replaced by the overrides.
 *
 * @param {Tests_Cli_Menu_InteractiveFlows_SeedConfig_Dir}       dir       - Dir.
 * @param {Tests_Cli_Menu_InteractiveFlows_SeedConfig_Overrides} overrides - Overrides.
 *
 * @returns {Tests_Cli_Menu_InteractiveFlows_SeedConfig_Returns}
 *
 * @since 2.2.2
 */
function seedConfig(dir: Tests_Cli_Menu_InteractiveFlows_SeedConfig_Dir, overrides: Tests_Cli_Menu_InteractiveFlows_SeedConfig_Overrides): Tests_Cli_Menu_InteractiveFlows_SeedConfig_Returns {
  const configJson: Tests_Cli_Menu_InteractiveFlows_SeedConfig_ConfigJson = JSON.stringify({
    settings: {
      worker_name: 'branded-short-links',
      base_domain: 'go.example.com',
      show_response_output: false,
    },
    links: {
      root_page: true,
      fallback_url: 'https://example.com',
      items: [{
        shortcode: '/gh',
        http_response: 302,
        redirect_url: 'https://github.com/example',
      }],
    },
    trackers: [],
    ...overrides,
  }, null, 2);

  writeFileSync(join(dir, 'config.json'), configJson);

  return;
}

/**
 * Tests - CLI - Menu - Interactive Flows - Saved Config.
 *
 * Reads back the config the menu wrote into the given folder.
 *
 * @param {Tests_Cli_Menu_InteractiveFlows_SavedConfig_Dir} dir - Dir.
 *
 * @returns {Tests_Cli_Menu_InteractiveFlows_SavedConfig_Returns}
 *
 * @since 2.2.2
 */
function savedConfig(dir: Tests_Cli_Menu_InteractiveFlows_SavedConfig_Dir): Tests_Cli_Menu_InteractiveFlows_SavedConfig_Returns {
  return JSON.parse(readFileSync(join(dir, 'config.json'), 'utf-8'));
}

/**
 * Tests - CLI - Menu - Interactive Flows - Answer Prompts.
 *
 * Answers each prompt with the next scripted answer, the way a person at the
 * keyboard would. A list of strings for a field means the person typed each
 * one in turn, so every attempt runs through the field's own check and any
 * message it shows is recorded. The default value of every question is
 * recorded too.
 *
 * @param {Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_Answers} answers - Answers.
 *
 * @returns {Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_Returns}
 *
 * @since 2.2.2
 */
function answerPrompts(answers: Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_Answers): Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_Returns {
  const queue: Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_Queue = [...answers];
  const promptsUnknown: Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_PromptsUnknown = prompts;
  const mockedPrompts: Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_MockedPrompts = promptsUnknown as Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_MockedPrompts;

  /**
   * Tests - CLI - Menu - Interactive Flows - Answer Prompts - Answer Next.
   *
   * Handles one prompts call: checks each typed attempt, records each
   * question's default, and returns the next scripted answer.
   *
   * @param {Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_AnswerNext_List} questions - Questions.
   *
   * @returns {Promise<Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_AnswerNext_Answer>}
   *
   * @since 2.2.2
   */
  const answerNext: Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_AnswerNext = (questions) => {
    const list: Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_AnswerNext_List = (Array.isArray(questions) === true) ? questions : [questions];
    const answer: Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_AnswerNext_Answer = { ...(queue.shift() ?? {}) };

    for (const question of list) {
      const name: Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_AnswerNext_Name = String(Reflect.get(question, 'name'));
      const validate: Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_AnswerNext_Validate = Reflect.get(question, 'validate');
      const value: Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_AnswerNext_Value = answer[name];

      Reflect.set(initialValues, name, Reflect.get(question, 'initial'));

      if (Array.isArray(value) === true) {
        const attempts: Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_AnswerNext_Attempts = value.map((attempt) => String(attempt));

        for (const attempt of attempts) {
          const result: Tests_Cli_Menu_InteractiveFlows_AnswerPrompts_AnswerNext_Result = (typeof validate === 'function') ? validate(attempt) : true;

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

afterAll(() => {
  for (const dir of [
    primaryDir,
    secondaryDir,
    missingDir,
  ]) {
    rmSync(dir, {
      force: true,
      recursive: true,
    });
  }

  return;
});

describe('interactiveMenu', () => {
  let sharedXdgDir: Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_SharedXdgDir = '';
  let sharedOriginalXdg: Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_SharedOriginalXdg = undefined;
  let sharedOriginalAppData: Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_SharedOriginalAppData = undefined;

  beforeEach(() => {
    vi.clearAllMocks();

    sharedXdgDir = mkdtempSync(join(tmpdir(), 'bsl-menu-xdg-'));
    sharedOriginalXdg = process.env['XDG_CONFIG_HOME'];
    sharedOriginalAppData = process.env['APPDATA'];

    // Keep config and .env lookups inside a temp folder, never the real home.
    Reflect.set(process.env, 'XDG_CONFIG_HOME', sharedXdgDir);
    Reflect.set(process.env, 'APPDATA', sharedXdgDir);

    vi.spyOn(Logger, 'info').mockImplementation(() => undefined);

    vi.spyOn(Logger, 'warn').mockImplementation(() => undefined);

    vi.spyOn(Logger, 'error').mockImplementation(() => undefined);

    seedConfig(primaryDir, {});

    seedConfig(secondaryDir, {});

    return;
  });

  afterEach(() => {
    resetTrackedWorkerEnv();

    vi.restoreAllMocks();

    if (sharedOriginalXdg === undefined) {
      Reflect.deleteProperty(process.env, 'XDG_CONFIG_HOME');
    } else {
      Reflect.set(process.env, 'XDG_CONFIG_HOME', sharedOriginalXdg);
    }

    if (sharedOriginalAppData === undefined) {
      Reflect.deleteProperty(process.env, 'APPDATA');
    } else {
      Reflect.set(process.env, 'APPDATA', sharedOriginalAppData);
    }

    rmSync(sharedXdgDir, {
      force: true,
      recursive: true,
    });

    return;
  });

  it('picks a config when several are found', async () => {
    answerPrompts([
      { target: join(secondaryDir, 'config.json') },
      { action: 'settings' },
      {
        worker_name: [
          '  ',
          'links-worker',
        ],
      },
      {
        base_domain: [
          'Not A Domain',
          'links.example.org',
        ],
      },
      { show_response_output: true },
      { link_storage: 'config' },
      { action: 'exit' },
    ]);

    await interactiveMenu([
      primaryDir,
      secondaryDir,
    ]);

    const saved: Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_PicksAConfigWhenSeveralAreFound_Saved = savedConfig(secondaryDir);

    expect(saved['settings']).toEqual({
      worker_name: 'links-worker',
      base_domain: 'links.example.org',
      show_response_output: true,
    });

    expect(savedConfig(primaryDir)['settings']['worker_name']).toBe('branded-short-links');

    expect(initialValues).toMatchObject({
      base_domain: 'go.example.com',
      show_response_output: false,
      worker_name: 'branded-short-links',
    });

    expect(validationMessages).toEqual([
      'Worker name is required',
      'Enter a domain like go.example.com, or leave it blank to use workers.dev',
    ]);

    answerPrompts([{}]);

    await interactiveMenu([
      primaryDir,
      secondaryDir,
    ]);

    expect(prompts).toHaveBeenCalledTimes(8);

    return;
  });

  it('uses the default config folder when none was found', async () => {
    const tempHome: Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_UsesTheDefaultConfigFolderWhenNoneWasFound_TempHome = mkdtempSync(join(tmpdir(), 'bsl-menu-default-'));
    const originalXdg: Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_UsesTheDefaultConfigFolderWhenNoneWasFound_OriginalXdg = process.env['XDG_CONFIG_HOME'];
    const originalCwd: Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_UsesTheDefaultConfigFolderWhenNoneWasFound_OriginalCwd = process.cwd();

    Reflect.set(process.env, 'XDG_CONFIG_HOME', tempHome);

    process.chdir(tempHome);

    try {
      const defaultPath: Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_UsesTheDefaultConfigFolderWhenNoneWasFound_DefaultPath = join(Bootstrap.getConfigSubdir('branded-short-links', 'default'), 'config.json');

      answerPrompts([
        { action: 'deploy' },
        {},
      ]);

      await interactiveMenu([]);

      expect(deploy).toHaveBeenCalledWith(defaultPath, true);
    } finally {
      process.chdir(originalCwd);

      if (originalXdg === undefined) {
        Reflect.deleteProperty(process.env, 'XDG_CONFIG_HOME');
      } else {
        Reflect.set(process.env, 'XDG_CONFIG_HOME', originalXdg);
      }

      rmSync(tempHome, {
        force: true,
        recursive: true,
      });
    }

    return;
  });

  it('deploys and reports a failed deploy', async () => {
    const errorSpy: Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_DeploysAndReportsAFailedDeploy_ErrorSpy = vi.spyOn(Logger, 'error').mockImplementation(() => undefined);

    vi.mocked(deploy).mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error('Wrangler could not upload the worker.')).mockRejectedValueOnce('offline');

    answerPrompts([
      { action: 'deploy' },
      { action: 'deploy' },
      { action: 'deploy' },
      { action: 'exit' },
    ]);

    await interactiveMenu([primaryDir]);

    expect(deploy).toHaveBeenCalledTimes(3);

    expect(deploy).toHaveBeenCalledWith(join(primaryDir, 'config.json'), true);

    expect(errorSpy.mock.calls).toEqual([
      ['Error: Wrangler could not upload the worker.'],
      ['Error: offline'],
    ]);

    return;
  });

  it('adds links after checking each field', async () => {
    const errorSpy: Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_AddsLinksAfterCheckingEachField_ErrorSpy = vi.spyOn(Logger, 'error').mockImplementation(() => undefined);

    answerPrompts([
      { action: 'links' },
      { action: 'add' },
      {
        shortcode: [
          '  ',
          'docs page',
          '/docs',
        ],
        http_response: 301,
        redirect_url: [
          'docs.example.com',
          'https://docs.example.com',
        ],
      },
      { action: 'add' },
      {
        shortcode: '/docs',
        http_response: 302,
        redirect_url: 'https://other.example.com',
      },
      { action: 'add' },
      { shortcode: '/half' },
      { action: 'back' },
      { action: 'exit' },
    ]);

    await interactiveMenu([primaryDir]);

    const saved: Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_AddsLinksAfterCheckingEachField_Saved = savedConfig(primaryDir);

    expect(saved['links']['items']).toEqual([
      {
        shortcode: '/docs',
        http_response: 301,
        redirect_url: 'https://docs.example.com',
      },
      {
        shortcode: '/gh',
        http_response: 302,
        redirect_url: 'https://github.com/example',
      },
    ]);

    expect(validationMessages).toEqual([
      'Shortcode is required',
      'Use a URL path with letters, numbers, hyphens, underscores, periods, tildes, and single slash separators',
      'Invalid URL',
    ]);

    expect(errorSpy).toHaveBeenCalledWith('Error: Link with shortcode "/docs" already exists.');

    return;
  });

  it('edits and removes links', async () => {
    seedConfig(primaryDir, {
      links: {
        root_page: true,
        items: [
          {
            shortcode: '/gh',
            http_response: 302,
            redirect_url: 'https://github.com/example',
          },
          {
            shortcode: '/blog',
            http_response: 308,
            redirect_url: 'https://blog.example.com',
          },
        ],
      },
    });

    answerPrompts([
      { action: 'links' },
      { action: 'edit' },
      { shortcode: '/gh' },
      {
        http_response: 307,
        redirect_url: [
          'not a url',
          'https://github.com/new',
        ],
      },
      { action: 'edit' },
      { shortcode: 'back' },
      { action: 'edit' },
      { shortcode: '/blog' },
      { http_response: 301 },
      { action: 'remove' },
      { shortcode: '/blog' },
      { confirmed: false },
      { action: 'remove' },
      { shortcode: 'back' },
      { action: 'remove' },
      { shortcode: '/blog' },
      { confirmed: true },
      {},
      { action: 'exit' },
    ]);

    await interactiveMenu([primaryDir]);

    const saved: Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_EditsAndRemovesLinks_Saved = savedConfig(primaryDir);

    expect(saved['links']['items']).toEqual([{
      shortcode: '/gh',
      http_response: 307,
      redirect_url: 'https://github.com/new',
    }]);

    expect(validationMessages).toEqual(['Invalid URL']);

    expect(initialValues['redirect_url']).toBe('https://blog.example.com');

    expect(initialValues['http_response']).toBe(4);

    return;
  });

  it('says when there is nothing to edit or remove', async () => {
    const warnSpy: Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_SaysWhenThereIsNothingToEditOrRemove_WarnSpy = vi.spyOn(Logger, 'warn').mockImplementation(() => undefined);

    seedConfig(primaryDir, {
      links: {
        root_page: true,
        items: [],
      },
    });

    answerPrompts([
      { action: 'links' },
      { action: 'edit' },
      { action: 'remove' },
      { action: 'back' },
      { action: 'trackers' },
      { action: 'edit' },
      { action: 'remove' },
      { action: 'back' },
      { action: 'exit' },
    ]);

    await interactiveMenu([primaryDir]);

    expect(warnSpy.mock.calls).toEqual([
      ['No links to edit.'],
      ['No links to remove.'],
      ['No trackers to edit.'],
      ['No trackers to remove.'],
    ]);

    return;
  });

  it('sets the root page and fallback url', async () => {
    const infoSpy: Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_SetsTheRootPageAndFallbackUrl_InfoSpy = vi.spyOn(Logger, 'info').mockImplementation(() => undefined);

    answerPrompts([
      { action: 'links' },
      { action: 'root-page' },
      { rootPage: false },
      { action: 'root-page' },
      {},
      { action: 'fallback' },
      { fallbackAction: 'clear' },
      { action: 'fallback' },
      { fallbackAction: 'update' },
      {
        url: [
          '   ',
          'fallback.example.com',
          ' https://fallback.example.com ',
        ],
      },
      { action: 'fallback' },
      { fallbackAction: 'update' },
      {},
      { action: 'fallback' },
      { fallbackAction: 'back' },
      { action: 'back' },
      { action: 'exit' },
    ]);

    await interactiveMenu([primaryDir]);

    const saved: Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_SetsTheRootPageAndFallbackUrl_Saved = savedConfig(primaryDir);

    expect(saved['links']).toMatchObject({
      fallback_url: 'https://fallback.example.com',
      root_page: false,
    });

    expect(initialValues['rootPage']).toBe(false);

    expect(validationMessages).toEqual([
      'URL is required',
      'Invalid URL',
    ]);

    expect(infoSpy.mock.calls).toEqual([
      ['Root page disabled.'],
      ['Fallback URL cleared.'],
      ['Fallback URL updated.'],
    ]);

    return;
  });

  it('adds one tracker of every type after checking each field', async () => {
    const infoSpy: Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_AddsOneTrackerOfEveryTypeAfterCheckingEachField_InfoSpy = vi.spyOn(Logger, 'info').mockImplementation(() => undefined);

    answerPrompts([
      { action: 'trackers' },
      { action: 'add' },
      { trackerType: 'ga4' },
      {
        name: [
          '',
          'GA',
        ],
      },
      {
        measurement_id: [
          ' ',
          'G-TEST123',
        ],
        api_secret: [
          '',
          'ga-secret',
        ],
      },
      { action: 'add' },
      { trackerType: 'facebook' },
      { name: 'FB' },
      {
        pixel_id: [
          '',
          '1234567890',
        ],
      },
      { action: 'add' },
      { trackerType: 'ntfy' },
      { name: 'Ntfy' },
      {
        server: [
          'http://ntfy.example.com',
          'https://',
          'https://ntfy.example.com',
        ],
        topic: [
          '',
          'clicks',
        ],
        token: [
          'abc',
          'tk_abc',
        ],
      },
      { action: 'add' },
      { trackerType: 'ntfy-reverse-proxy' },
      { name: 'Proxy' },
      {
        url: [
          'https://bad host',
          'https://proxy.example.com',
        ],
      },
      { token: ['   '] },
      { action: 'add' },
      { trackerType: 'plain-text' },
      { name: 'Plain' },
      {
        url: [
          'http://plain.example.com',
          'https://plain.example.com',
        ],
      },
      { token: [' plain-token '] },
      { action: 'add' },
      { trackerType: 'posthog' },
      { name: 'PH' },
      {
        host: [
          'ftp://ph.example.com',
          'https://ph.example.com',
        ],
        api_key: [
          '',
          'phc_test',
        ],
      },
      { action: 'back' },
      { action: 'exit' },
    ]);

    await interactiveMenu([primaryDir]);

    const saved: Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_AddsOneTrackerOfEveryTypeAfterCheckingEachField_Saved = savedConfig(primaryDir);

    expect(saved['trackers']).toEqual([
      {
        name: 'FB',
        type: 'facebook',
        pixel_id: '1234567890',
      },
      {
        name: 'GA',
        type: 'ga4',
        measurement_id: 'G-TEST123',
        api_secret: 'ga-secret',
      },
      {
        name: 'Ntfy',
        type: 'ntfy',
        server: 'https://ntfy.example.com',
        topic: 'clicks',
        token: 'tk_abc',
      },
      {
        name: 'PH',
        type: 'posthog',
        host: 'https://ph.example.com',
        api_key: 'phc_test',
      },
      {
        name: 'Plain',
        type: 'plain-text',
        url: 'https://plain.example.com',
        token: 'plain-token',
      },
      {
        name: 'Proxy',
        type: 'ntfy-reverse-proxy',
        url: 'https://proxy.example.com',
      },
    ]);

    expect(validationMessages).toEqual([
      'Name is required',
      'Measurement ID is required',
      'API Secret is required',
      'Pixel ID is required',
      'URL must start with https://',
      'Invalid URL',
      'Topic is required',
      'Token must start with tk_',
      'Invalid URL',
      'URL must start with https://',
      'URL must start with https://',
      'API Key is required',
    ]);

    expect(infoSpy).toHaveBeenCalledTimes(6);

    expect(infoSpy).toHaveBeenCalledWith('Tracker "PH" added.');

    return;
  });

  it('leaves trackers alone when a prompt is cancelled', async () => {
    const errorSpy: Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_LeavesTrackersAloneWhenAPromptIsCancelled_ErrorSpy = vi.spyOn(Logger, 'error').mockImplementation(() => undefined);

    seedConfig(primaryDir, {
      trackers: [{
        name: 'GA',
        type: 'ga4',
        measurement_id: 'G-TEST123',
        api_secret: 'ga-secret',
      }],
    });

    const before: Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_LeavesTrackersAloneWhenAPromptIsCancelled_Before = JSON.stringify(savedConfig(primaryDir)['trackers']);

    answerPrompts([
      { action: 'trackers' },
      { action: 'add' },
      {},
      { action: 'add' },
      { trackerType: 'ga4' },
      {},
      { action: 'add' },
      { trackerType: 'ga4' },
      { name: 'Half GA' },
      { measurement_id: 'G-1' },
      { action: 'add' },
      { trackerType: 'facebook' },
      { name: 'Half FB' },
      {},
      { action: 'add' },
      { trackerType: 'ntfy' },
      { name: 'Half ntfy' },
      { server: 'https://ntfy.example.com' },
      { action: 'add' },
      { trackerType: 'ntfy-reverse-proxy' },
      { name: 'Half proxy' },
      {},
      { action: 'add' },
      { trackerType: 'ntfy-reverse-proxy' },
      { name: 'Half proxy' },
      { url: 'https://proxy.example.com' },
      {},
      { action: 'add' },
      { trackerType: 'plain-text' },
      { name: 'Half plain' },
      {},
      { action: 'add' },
      { trackerType: 'plain-text' },
      { name: 'Half plain' },
      { url: 'https://plain.example.com' },
      {},
      { action: 'add' },
      { trackerType: 'posthog' },
      { name: 'Half posthog' },
      { host: 'https://ph.example.com' },
      { action: 'add' },
      { trackerType: 'ga4' },
      { name: 'GA' },
      {
        measurement_id: 'G-OTHER',
        api_secret: 'other-secret',
      },
      { action: 'edit' },
      { name: 'back' },
      { action: 'edit' },
      { name: 'GA' },
      {},
      { action: 'edit' },
      { name: 'GA' },
      { newType: 'ga4' },
      { measurement_id: 'G-HALF' },
      { action: 'remove' },
      { name: 'back' },
      { action: 'back' },
      { action: 'exit' },
    ]);

    await interactiveMenu([primaryDir]);

    expect(JSON.stringify(savedConfig(primaryDir)['trackers'])).toBe(before);

    expect(errorSpy).toHaveBeenCalledWith('Error: Tracker with name "GA" already exists.');

    return;
  });

  it('edits every tracker type with its saved values as defaults', async () => {
    seedConfig(primaryDir, {
      trackers: [
        {
          name: 'FB',
          type: 'facebook',
          pixel_id: '111',
        },
        {
          name: 'GA',
          type: 'ga4',
          measurement_id: 'G-OLD',
          api_secret: 'old-secret',
        },
        {
          name: 'Ntfy',
          type: 'ntfy',
          server: 'https://ntfy.example.com',
          topic: 'old-topic',
          token: 'tk_old',
        },
        {
          name: 'PH',
          type: 'posthog',
          host: 'https://ph.example.com',
          api_key: 'phc_old',
        },
        {
          name: 'Plain',
          type: 'plain-text',
          url: 'https://plain.example.com',
        },
        {
          name: 'Proxy',
          type: 'ntfy-reverse-proxy',
          url: 'https://proxy.example.com',
          token: 'proxy-old',
        },
      ],
    });

    answerPrompts([
      { action: 'trackers' },
      { action: 'edit' },
      { name: 'GA' },
      { newType: 'ga4' },
      {
        measurement_id: [
          '',
          'G-NEW',
        ],
        api_secret: 'new-secret',
      },
      { action: 'edit' },
      { name: 'FB' },
      { newType: 'facebook' },
      { pixel_id: '222' },
      { action: 'edit' },
      { name: 'Ntfy' },
      { newType: 'ntfy' },
      {
        server: 'https://ntfy.example.org',
        topic: 'new-topic',
        token: 'tk_new',
      },
      { action: 'edit' },
      { name: 'PH' },
      { newType: 'posthog' },
      {
        host: 'https://eu.posthog.example.com',
        api_key: 'phc_new',
      },
      { action: 'edit' },
      { name: 'Plain' },
      { newType: 'plain-text' },
      { url: 'https://plain.example.org' },
      { token: ' plain-new ' },
      { action: 'edit' },
      { name: 'Proxy' },
      { newType: 'ntfy-reverse-proxy' },
      {
        url: [
          'http://proxy.example.org',
          'https://proxy.example.org',
        ],
      },
      { token: '' },
      { action: 'back' },
      { action: 'exit' },
    ]);

    await interactiveMenu([primaryDir]);

    const saved: Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_EditsEveryTrackerTypeWithItsSavedValuesAsDefaults_Saved = savedConfig(primaryDir);

    expect(saved['trackers']).toEqual([
      {
        name: 'FB',
        type: 'facebook',
        pixel_id: '222',
      },
      {
        name: 'GA',
        type: 'ga4',
        measurement_id: 'G-NEW',
        api_secret: 'new-secret',
      },
      {
        name: 'Ntfy',
        type: 'ntfy',
        server: 'https://ntfy.example.org',
        topic: 'new-topic',
        token: 'tk_new',
      },
      {
        name: 'PH',
        type: 'posthog',
        host: 'https://eu.posthog.example.com',
        api_key: 'phc_new',
      },
      {
        name: 'Plain',
        type: 'plain-text',
        url: 'https://plain.example.org',
        token: 'plain-new',
      },
      {
        name: 'Proxy',
        type: 'ntfy-reverse-proxy',
        url: 'https://proxy.example.org',
        token: 'proxy-old',
      },
    ]);

    expect(validationMessages).toEqual([
      'Measurement ID is required',
      'URL must start with https://',
    ]);

    expect(initialValues).toMatchObject({
      api_key: 'phc_old',
      host: 'https://ph.example.com',
      measurement_id: 'G-OLD',
      pixel_id: '111',
      server: 'https://ntfy.example.com',
      token: 'proxy-old',
      topic: 'old-topic',
      url: 'https://proxy.example.com',
    });

    return;
  });

  it('changes a tracker type by replacing it', async () => {
    const infoSpy: Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_ChangesATrackerTypeByReplacingIt_InfoSpy = vi.spyOn(Logger, 'info').mockImplementation(() => undefined);

    seedConfig(primaryDir, {
      trackers: [{
        name: 'GA',
        type: 'ga4',
        measurement_id: 'G-OLD',
        api_secret: 'old-secret',
      }],
    });

    answerPrompts([
      { action: 'trackers' },
      { action: 'edit' },
      { name: 'GA' },
      { newType: 'plain-text' },
      { url: 'https://plain.example.com' },
      { token: '' },
      { action: 'back' },
      { action: 'exit' },
    ]);

    await interactiveMenu([primaryDir]);

    const saved: Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_ChangesATrackerTypeByReplacingIt_Saved = savedConfig(primaryDir);

    expect(saved['trackers']).toEqual([{
      name: 'GA',
      type: 'plain-text',
      url: 'https://plain.example.com',
    }]);

    expect(infoSpy).toHaveBeenCalledWith('Tracker "GA" updated.');

    return;
  });

  it('removes trackers only after confirmation', async () => {
    seedConfig(primaryDir, {
      trackers: [
        {
          name: 'GA',
          type: 'ga4',
          measurement_id: 'G-TEST123',
          api_secret: 'ga-secret',
        },
        {
          name: 'FB',
          type: 'facebook',
          pixel_id: '111',
        },
      ],
    });

    answerPrompts([
      { action: 'trackers' },
      { action: 'remove' },
      { name: 'GA' },
      { confirmed: false },
      { action: 'remove' },
      { name: 'GA' },
      { confirmed: true },
      {},
      { action: 'exit' },
    ]);

    await interactiveMenu([primaryDir]);

    const saved: Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_RemovesTrackersOnlyAfterConfirmation_Saved = savedConfig(primaryDir);

    expect(saved['trackers'].map((tracker) => tracker['name'])).toEqual(['FB']);

    return;
  });

  it('keeps Database mode settings and leaves the Worker name alone', async () => {
    writeFileSync(join(primaryDir, 'config.json'), JSON.stringify({
      notifiers: [],
      settings: {
        worker_name: 'branded-short-links',
        base_domain: 'go.example.com',
        show_response_output: false,
        mode: 'database',
      },
    }));

    answerPrompts([
      { action: 'settings' },
      { base_domain: 'links.example.org' },
      { show_response_output: true },
      { link_storage: 'database' },
      { action: 'exit' },
    ]);

    await interactiveMenu([primaryDir]);

    const saved: Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_KeepsDatabaseModeSettingsAndLeavesTheWorkerNameAlone_Saved = savedConfig(primaryDir);

    expect(saved).toEqual({
      notifiers: [],
      settings: {
        worker_name: 'branded-short-links',
        base_domain: 'links.example.org',
        show_response_output: true,
        mode: 'database',
      },
    });

    expect(initialValues).toMatchObject({ link_storage: 1 });

    expect(Logger['info']).toHaveBeenCalledWith('The Worker name can\'t change in Database mode, because its databases are named after it.');

    return;
  });

  it('removes the base domain when it is left blank', async () => {
    answerPrompts([
      { action: 'settings' },
      { worker_name: 'branded-short-links' },
      { base_domain: '   ' },
      { show_response_output: false },
      { link_storage: 'config' },
      { action: 'exit' },
    ]);

    await interactiveMenu([primaryDir]);

    const saved: Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_RemovesTheBaseDomainWhenItIsLeftBlank_Saved = savedConfig(primaryDir);

    expect(saved['settings']).toEqual({
      worker_name: 'branded-short-links',
      show_response_output: false,
    });

    expect(Logger['info']).toHaveBeenCalledWith('Leave the base domain blank to use the free workers.dev address Cloudflare gives your Worker.');

    return;
  });

  it('stops settings when the config is missing or a prompt is cancelled', async () => {
    const errorSpy: Tests_Cli_Menu_InteractiveFlows_InteractiveMenu_StopsSettingsWhenTheConfigIsMissingOrAPromptIsCancelled_ErrorSpy = vi.spyOn(Logger, 'error').mockImplementation(() => undefined);

    answerPrompts([
      { action: 'settings' },
      { action: 'exit' },
    ]);

    await interactiveMenu([missingDir]);

    expect(errorSpy).toHaveBeenCalledOnce();

    answerPrompts([
      { action: 'settings' },
      {},
      { action: 'settings' },
      { worker_name: 'links-worker' },
      {},
      { action: 'settings' },
      { worker_name: 'links-worker' },
      { base_domain: 'links.example.org' },
      {},
      { action: 'exit' },
    ]);

    await interactiveMenu([primaryDir]);

    expect(savedConfig(primaryDir)['settings']['worker_name']).toBe('branded-short-links');

    return;
  });

  return;
});
