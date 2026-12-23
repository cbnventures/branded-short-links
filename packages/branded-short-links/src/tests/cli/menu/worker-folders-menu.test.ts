import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { Logger } from '@cbnventures/nova/toolkit';
import chalk from 'chalk';
import prompts from 'prompts';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { createWorkerFolder, discoverConfigDirs, resetTrackedWorkerEnv } from '../../../cli/commands/config-io.js';
import { getWorkerConfigChoices, interactiveMenu } from '../../../cli/menu/interactive.js';

import type {
  Tests_Cli_Menu_WorkerFoldersMenu_OriginalAppData,
  Tests_Cli_Menu_WorkerFoldersMenu_OriginalCwd,
  Tests_Cli_Menu_WorkerFoldersMenu_OriginalPepper,
  Tests_Cli_Menu_WorkerFoldersMenu_OriginalShellPreserved,
  Tests_Cli_Menu_WorkerFoldersMenu_OriginalToken,
  Tests_Cli_Menu_WorkerFoldersMenu_OriginalXdg,
  Tests_Cli_Menu_WorkerFoldersMenu_TempRoot,
  Tests_Cli_Menu_WorkerFoldersMenu_WorkDir,
  Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_AddsTheWorkerFlagToMenuDeployHints_AlphaConfig,
  Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_AddsTheWorkerFlagToMenuDeployHints_InfoSpy,
  Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_GoesBackFromTheWorkerPicker_AlphaConfig,
  Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_IsolatesEnvSecretsAcrossWorkerSwitch_AlphaConfig,
  Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_IsolatesEnvSecretsAcrossWorkerSwitch_AlphaDir,
  Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_IsolatesEnvSecretsAcrossWorkerSwitch_BetaConfig,
  Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_IsolatesEnvSecretsAcrossWorkerSwitch_BetaDir,
  Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_LeavesEveryOldFileAtTheRootWhenTheTargetHasAConfig_RootXdgDir,
  Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_LeavesEveryOldFileAtTheRootWhenTheTargetHasAConfig_TargetDir,
  Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_LeavesEveryOldFileAtTheRootWhenTheTargetHasAConfig_WarnSpy,
  Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_ListsWorkerChoicesWithNamesAndTheCurrentOne_AlphaConfig,
  Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_ListsWorkerChoicesWithNamesAndTheCurrentOne_BetaConfig,
  Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_ListsWorkerChoicesWithNamesAndTheCurrentOne_Choices,
  Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_ListsWorkerChoicesWithNamesAndTheCurrentOne_LooseDir,
  Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_MigratesRenamesAndDeletes_DefaultConfigDir,
  Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_MigratesRenamesAndDeletes_InfoSpy,
  Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_MigratesRenamesAndDeletes_MigratedConfig,
  Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_MigratesRenamesAndDeletes_RenamedConfig,
  Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_MigratesRenamesAndDeletes_RenamedDir,
  Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_MigratesRenamesAndDeletes_RootXdgDir,
  Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_SwitchesAndCreates_BetaConfig,
  Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_SwitchesAndCreates_FirstConfig,
  Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_SwitchesAndCreates_InfoSpy,
  Tests_Cli_Menu_WorkerFoldersMenu_XdgDir,
} from '../../../types/tests/cli/menu/worker-folders-menu.test.d.ts';

describe('workerFoldersMenu', () => {
  let tempRoot: Tests_Cli_Menu_WorkerFoldersMenu_TempRoot = '';
  let originalXdg: Tests_Cli_Menu_WorkerFoldersMenu_OriginalXdg = undefined;
  let originalAppData: Tests_Cli_Menu_WorkerFoldersMenu_OriginalAppData = undefined;
  let originalCwd: Tests_Cli_Menu_WorkerFoldersMenu_OriginalCwd = '';
  let originalToken: Tests_Cli_Menu_WorkerFoldersMenu_OriginalToken = undefined;
  let originalPepper: Tests_Cli_Menu_WorkerFoldersMenu_OriginalPepper = undefined;
  let originalShellPreserved: Tests_Cli_Menu_WorkerFoldersMenu_OriginalShellPreserved = undefined;

  beforeEach(() => {
    tempRoot = mkdtempSync(join(tmpdir(), 'bsl-menu-workers-'));
    originalXdg = process.env['XDG_CONFIG_HOME'];
    originalAppData = process.env['APPDATA'];
    originalCwd = process.cwd();
    originalToken = process.env['CLOUDFLARE_API_TOKEN'];
    originalPepper = process.env['BSL_TOKEN_PEPPER'];
    originalShellPreserved = process.env['BSL_SHELL_PRESERVED'];

    const xdgDir: Tests_Cli_Menu_WorkerFoldersMenu_XdgDir = join(tempRoot, 'xdg');
    const workDir: Tests_Cli_Menu_WorkerFoldersMenu_WorkDir = join(tempRoot, 'work');

    mkdirSync(xdgDir, { recursive: true });
    mkdirSync(workDir, { recursive: true });

    Reflect.set(process.env, 'XDG_CONFIG_HOME', xdgDir);
    Reflect.set(process.env, 'APPDATA', xdgDir);

    Reflect.deleteProperty(process.env, 'CLOUDFLARE_API_TOKEN');
    Reflect.deleteProperty(process.env, 'BSL_TOKEN_PEPPER');
    Reflect.deleteProperty(process.env, 'BSL_SHELL_PRESERVED');

    process.chdir(workDir);

    return;
  });

  afterEach(() => {
    resetTrackedWorkerEnv();

    process.chdir(originalCwd);

    vi.restoreAllMocks();

    if (originalXdg === undefined) {
      Reflect.deleteProperty(process.env, 'XDG_CONFIG_HOME');
    } else {
      Reflect.set(process.env, 'XDG_CONFIG_HOME', originalXdg);
    }

    if (originalAppData === undefined) {
      Reflect.deleteProperty(process.env, 'APPDATA');
    } else {
      Reflect.set(process.env, 'APPDATA', originalAppData);
    }

    if (originalToken === undefined) {
      Reflect.deleteProperty(process.env, 'CLOUDFLARE_API_TOKEN');
    } else {
      Reflect.set(process.env, 'CLOUDFLARE_API_TOKEN', originalToken);
    }

    if (originalPepper === undefined) {
      Reflect.deleteProperty(process.env, 'BSL_TOKEN_PEPPER');
    } else {
      Reflect.set(process.env, 'BSL_TOKEN_PEPPER', originalPepper);
    }

    if (originalShellPreserved === undefined) {
      Reflect.deleteProperty(process.env, 'BSL_SHELL_PRESERVED');
    } else {
      Reflect.set(process.env, 'BSL_SHELL_PRESERVED', originalShellPreserved);
    }

    rmSync(tempRoot, {
      recursive: true,
      force: true,
    });

    return;
  });

  it('switches and creates', async () => {
    const infoSpy: Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_SwitchesAndCreates_InfoSpy = vi.spyOn(Logger, 'info').mockImplementation(() => undefined);
    const firstConfig: Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_SwitchesAndCreates_FirstConfig = createWorkerFolder('alpha');

    prompts.inject([
      'switch-worker',
      '__create__',
      'beta',
      'exit',
    ]);

    await interactiveMenu([dirname(firstConfig)]);

    const betaConfig: Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_SwitchesAndCreates_BetaConfig = join(tempRoot, 'xdg', 'branded-short-links', 'beta', 'config.json');

    expect(existsSync(betaConfig)).toBe(true);

    expect(infoSpy).toHaveBeenCalledWith(`Created worker folder "beta" at "${betaConfig}".`);

    return;
  });

  it('migrates renames and deletes', async () => {
    const infoSpy: Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_MigratesRenamesAndDeletes_InfoSpy = vi.spyOn(Logger, 'info').mockImplementation(() => undefined);
    const rootXdgDir: Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_MigratesRenamesAndDeletes_RootXdgDir = join(tempRoot, 'xdg', 'branded-short-links');

    mkdirSync(rootXdgDir, { recursive: true });
    writeFileSync(join(rootXdgDir, 'config.json'), JSON.stringify({
      links: {
        root_page: true,
        items: [],
      },
      trackers: [],
      notifiers: [],
      settings: {
        worker_name: 'legacy',
        base_domain: 'example.com',
        show_response_output: false,
      },
    }), 'utf-8');

    const migratedConfig: Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_MigratesRenamesAndDeletes_MigratedConfig = join(rootXdgDir, 'default', 'config.json');
    const renamedDir: Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_MigratesRenamesAndDeletes_RenamedDir = join(rootXdgDir, 'prod');
    const renamedConfig: Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_MigratesRenamesAndDeletes_RenamedConfig = join(renamedDir, 'config.json');
    const defaultConfigDir: Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_MigratesRenamesAndDeletes_DefaultConfigDir = join(rootXdgDir, 'default');

    prompts.inject([
      'manage-workers',
      'migrate',
      'default',
      'manage-workers',
      'rename',
      defaultConfigDir,
      'prod',
      'manage-workers',
      'delete',
      renamedDir,
      true,
      'exit',
    ]);

    await interactiveMenu(discoverConfigDirs());

    expect(existsSync(renamedDir)).toBe(false);

    expect(existsSync(migratedConfig)).toBe(true);

    expect(infoSpy).toHaveBeenCalledWith(`Switched active worker config to "${migratedConfig}".`);

    expect(infoSpy).toHaveBeenCalledWith(`Switched active worker config to "${renamedConfig}".`);

    expect(infoSpy).toHaveBeenCalledWith(`No worker folders left. Switched to a new "default" worker folder at "${migratedConfig}".`);

    return;
  });

  it('leaves every old file at the root when the target has a config', async () => {
    const rootXdgDir: Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_LeavesEveryOldFileAtTheRootWhenTheTargetHasAConfig_RootXdgDir = join(tempRoot, 'xdg', 'branded-short-links');
    const targetDir: Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_LeavesEveryOldFileAtTheRootWhenTheTargetHasAConfig_TargetDir = join(rootXdgDir, 'default');
    const warnSpy: Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_LeavesEveryOldFileAtTheRootWhenTheTargetHasAConfig_WarnSpy = vi.spyOn(Logger, 'warn').mockImplementation(() => undefined);

    vi.spyOn(Logger, 'info').mockImplementation(() => undefined);

    mkdirSync(targetDir, { recursive: true });
    writeFileSync(join(rootXdgDir, '.env'), 'CLOUDFLARE_API_TOKEN=legacy-token\n', 'utf-8');
    writeFileSync(join(rootXdgDir, 'wrangler.toml'), 'name = "legacy"\n', 'utf-8');
    writeFileSync(join(targetDir, '.env'), 'CLOUDFLARE_API_TOKEN=folder-token\n', 'utf-8');

    prompts.inject([
      'manage-workers',
      'migrate',
      'default',
      'exit',
    ]);

    await interactiveMenu(discoverConfigDirs());

    expect(warnSpy).toHaveBeenCalledWith(`Left .env and wrangler.toml in "${rootXdgDir}" because "${targetDir}" already has a config.json and a .env.`);

    expect(existsSync(join(targetDir, 'wrangler.toml'))).toBe(false);

    return;
  });

  it('isolates env secrets across worker switch', async () => {
    Reflect.set(process.env, 'BSL_SHELL_PRESERVED', 'shell-value');

    const alphaConfig: Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_IsolatesEnvSecretsAcrossWorkerSwitch_AlphaConfig = createWorkerFolder('alpha');
    const betaConfig: Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_IsolatesEnvSecretsAcrossWorkerSwitch_BetaConfig = createWorkerFolder('beta');
    const alphaDir: Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_IsolatesEnvSecretsAcrossWorkerSwitch_AlphaDir = dirname(alphaConfig);
    const betaDir: Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_IsolatesEnvSecretsAcrossWorkerSwitch_BetaDir = dirname(betaConfig);

    writeFileSync(join(alphaDir, '.env'), [
      'CLOUDFLARE_API_TOKEN=alpha-token',
      'BSL_TOKEN_PEPPER=alpha-pepper',
      '',
    ].join('\n'), 'utf-8');
    writeFileSync(join(betaDir, '.env'), 'CLOUDFLARE_API_TOKEN=beta-token\n', 'utf-8');

    prompts.inject([
      'switch-worker',
      join(betaDir, 'config.json'),
      'exit',
    ]);

    await interactiveMenu([alphaDir]);

    expect(process.env['CLOUDFLARE_API_TOKEN']).toBe('beta-token');

    expect(process.env['BSL_TOKEN_PEPPER']).toBeUndefined();

    expect(process.env['BSL_SHELL_PRESERVED']).toBe('shell-value');

    return;
  });

  it('goes back from the worker picker', async () => {
    const alphaConfig: Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_GoesBackFromTheWorkerPicker_AlphaConfig = createWorkerFolder('alpha');

    createWorkerFolder('beta');

    writeFileSync(join(dirname(alphaConfig), '.env'), 'CLOUDFLARE_API_TOKEN=alpha-token\n', 'utf-8');

    prompts.inject([
      'switch-worker',
      '__back__',
      'exit',
    ]);

    await interactiveMenu([dirname(alphaConfig)]);

    expect(process.env['CLOUDFLARE_API_TOKEN']).toBe('alpha-token');

    return;
  });

  it('lists worker choices with names and the current one', () => {
    const alphaConfig: Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_ListsWorkerChoicesWithNamesAndTheCurrentOne_AlphaConfig = createWorkerFolder('alpha');
    const betaConfig: Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_ListsWorkerChoicesWithNamesAndTheCurrentOne_BetaConfig = createWorkerFolder('beta');
    const looseDir: Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_ListsWorkerChoicesWithNamesAndTheCurrentOne_LooseDir = join(tempRoot, 'work');
    const choices: Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_ListsWorkerChoicesWithNamesAndTheCurrentOne_Choices = getWorkerConfigChoices([
      looseDir,
      dirname(alphaConfig),
      dirname(betaConfig),
    ], alphaConfig);

    expect(choices.map((choice) => choice['value'])).toEqual([
      join(looseDir, 'config.json'),
      alphaConfig,
      betaConfig,
      '__create__',
      '__back__',
    ]);

    expect(choices.map((choice) => choice['title'])).toEqual([
      join(looseDir, 'config.json'),
      `alpha (${dirname(alphaConfig)}) (current)`,
      `beta (${dirname(betaConfig)})`,
      '+ Create new worker folder',
      chalk.dim('Back'),
    ]);

    return;
  });

  it('adds the worker flag to menu deploy hints', async () => {
    const infoSpy: Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_AddsTheWorkerFlagToMenuDeployHints_InfoSpy = vi.spyOn(Logger, 'info').mockImplementation(() => undefined);
    const alphaConfig: Tests_Cli_Menu_WorkerFoldersMenu_WorkerFoldersMenu_AddsTheWorkerFlagToMenuDeployHints_AlphaConfig = createWorkerFolder('alpha');

    vi.spyOn(process.stdout, 'write').mockImplementation(() => true);

    prompts.inject([
      'settings',
      'alpha',
      'example.com',
      false,
      'config',
      'access',
      'add',
      'bob',
      'remove',
      'bob',
      'back',
      'exit',
    ]);

    await interactiveMenu([dirname(alphaConfig)]);

    expect(infoSpy).toHaveBeenCalledWith('Settings updated. Run "npx branded-short-links deploy --worker alpha" to apply.');

    expect(infoSpy).toHaveBeenCalledWith('App access user "bob" removed. Run "npx branded-short-links deploy --worker alpha" to apply.');

    return;
  });

  return;
});
