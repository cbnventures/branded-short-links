import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { Logger } from '@cbnventures/nova/toolkit';
import prompts from 'prompts';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { createWorkerFolder, resetTrackedWorkerEnv } from '../../cli/commands/config-io.js';
import { listDatabaseTokens } from '../../cli/commands/database-access.js';
import { createProgram, main } from '../../cli/index.js';

import type {
  Tests_Cli_Index_CliCommandsDatabaseAccessJs_Actual,
  Tests_Cli_Index_CliIndex_AddsTheWorkerFlagToDeployHints_InfoSpy,
  Tests_Cli_Index_CliIndex_CreatesValidatesAndGenerates_GeneratedTomlPath,
  Tests_Cli_Index_CliIndex_CreatesValidatesAndGenerates_WorkerConfigPath,
  Tests_Cli_Index_CliIndex_DescribesWorkerOptionsInPlainWords_Command,
  Tests_Cli_Index_CliIndex_DescribesWorkerOptionsInPlainWords_Pending,
  Tests_Cli_Index_CliIndex_DescribesWorkerOptionsInPlainWords_Program,
  Tests_Cli_Index_CliIndex_DescribesWorkerOptionsInPlainWords_Texts,
  Tests_Cli_Index_CliIndex_LeavesEveryOldFileAtTheRootWhenTheTargetHasAConfig_RootXdgDir,
  Tests_Cli_Index_CliIndex_LeavesEveryOldFileAtTheRootWhenTheTargetHasAConfig_TargetDir,
  Tests_Cli_Index_CliIndex_LeavesEveryOldFileAtTheRootWhenTheTargetHasAConfig_WarnSpy,
  Tests_Cli_Index_CliIndex_ListsAccessTokensFromTheAuthDatabaseInDatabaseMode_ConfigPath,
  Tests_Cli_Index_CliIndex_ListsAccessTokensFromTheAuthDatabaseInDatabaseMode_StdoutSpy,
  Tests_Cli_Index_CliIndex_ListsWorkerFoldersWithNamesAndTheCurrentOne_AlphaConfigPath,
  Tests_Cli_Index_CliIndex_ListsWorkerFoldersWithNamesAndTheCurrentOne_BetaConfigPath,
  Tests_Cli_Index_CliIndex_ListsWorkerFoldersWithNamesAndTheCurrentOne_StdoutSpy,
  Tests_Cli_Index_CliIndex_MigratesRenamesAndDeletes_ErrorSpy,
  Tests_Cli_Index_CliIndex_MigratesRenamesAndDeletes_OriginalIsTTY,
  Tests_Cli_Index_CliIndex_MigratesRenamesAndDeletes_RootXdgDir,
  Tests_Cli_Index_CliIndex_NotesWhichWorkerFolderIsUsedWhenSeveralExist_AlphaConfigPath,
  Tests_Cli_Index_CliIndex_NotesWhichWorkerFolderIsUsedWhenSeveralExist_StderrSpy,
  Tests_Cli_Index_CliIndex_OpensMenuOnNoArgs_DefaultConfigPath,
  Tests_Cli_Index_CliIndex_ReadsOnlyTheEnvBesideTheConfigPassedWithConfig_CustomConfigPath,
  Tests_Cli_Index_CliIndex_ReadsOnlyTheEnvBesideTheConfigPassedWithConfig_CustomDir,
  Tests_Cli_Index_CliIndex_ReadsOnlyTheEnvBesideTheConfigPassedWithConfig_OriginalPepper,
  Tests_Cli_Index_CliIndex_ReadsOnlyTheEnvBesideTheConfigPassedWithConfig_OriginalToken,
  Tests_Cli_Index_CliIndex_RegistersCommands_CommandNames,
  Tests_Cli_Index_CliIndex_RegistersCommands_Program,
  Tests_Cli_Index_CliIndex_RejectsAMistypedWorkerFolder_ErrorSpy,
  Tests_Cli_Index_OriginalAppData,
  Tests_Cli_Index_OriginalCwd,
  Tests_Cli_Index_OriginalXdg,
  Tests_Cli_Index_TempRoot,
  Tests_Cli_Index_WorkDir,
  Tests_Cli_Index_XdgDir,
} from '../../types/tests/cli/index.test.d.ts';

vi.mock('../../cli/commands/database-access.js', async (importOriginal) => {
  const actual: Tests_Cli_Index_CliCommandsDatabaseAccessJs_Actual = await importOriginal();

  return {
    ...actual,
    listDatabaseTokens: vi.fn(),
  };
});

describe('cliIndex', () => {
  let tempRoot: Tests_Cli_Index_TempRoot = '';
  let originalXdg: Tests_Cli_Index_OriginalXdg = undefined;
  let originalAppData: Tests_Cli_Index_OriginalAppData = undefined;
  let originalCwd: Tests_Cli_Index_OriginalCwd = '';

  beforeEach(() => {
    tempRoot = mkdtempSync(join(tmpdir(), 'bsl-cli-entry-'));
    originalXdg = process.env['XDG_CONFIG_HOME'];
    originalAppData = process.env['APPDATA'];
    originalCwd = process.cwd();

    const xdgDir: Tests_Cli_Index_XdgDir = join(tempRoot, 'xdg');
    const workDir: Tests_Cli_Index_WorkDir = join(tempRoot, 'work');

    mkdirSync(xdgDir, { recursive: true });
    mkdirSync(workDir, { recursive: true });

    Reflect.set(process.env, 'XDG_CONFIG_HOME', xdgDir);
    Reflect.set(process.env, 'APPDATA', xdgDir);

    process.chdir(workDir);

    return;
  });

  afterEach(() => {
    resetTrackedWorkerEnv();

    process.exitCode = undefined;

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

    rmSync(tempRoot, {
      recursive: true,
      force: true,
    });

    return;
  });

  it('registers commands', () => {
    const program: Tests_Cli_Index_CliIndex_RegistersCommands_Program = createProgram();
    const commandNames: Tests_Cli_Index_CliIndex_RegistersCommands_CommandNames = program.commands.map((cmd) => cmd.name());

    expect(program.name()).toBe('branded-short-links');

    expect(program.aliases()).toContain('bsl');

    expect(commandNames).toContain('worker');

    expect(commandNames).toContain('validate');

    expect(commandNames).toContain('generate');

    expect(commandNames).toContain('deploy');

    expect(commandNames).toContain('links');

    expect(commandNames).toContain('trackers');

    expect(commandNames).toContain('notifier');

    expect(commandNames).toContain('access');

    expect(commandNames).toContain('database');

    return;
  });

  it('opens menu on no args', async () => {
    prompts.inject(['exit']);

    await expect(main([
      'node',
      'branded-short-links',
    ])).resolves.toBeUndefined();

    const defaultConfigPath: Tests_Cli_Index_CliIndex_OpensMenuOnNoArgs_DefaultConfigPath = join(tempRoot, 'xdg', 'branded-short-links', 'default', 'config.json');

    expect(existsSync(defaultConfigPath)).toBe(true);

    return;
  });

  it('creates validates and generates', async () => {
    await main([
      'node',
      'branded-short-links',
      'worker',
      'create',
      'docs-edge',
    ]);

    const workerConfigPath: Tests_Cli_Index_CliIndex_CreatesValidatesAndGenerates_WorkerConfigPath = join(tempRoot, 'xdg', 'branded-short-links', 'docs-edge', 'config.json');

    expect(existsSync(workerConfigPath)).toBe(true);

    await main([
      'node',
      'branded-short-links',
      'validate',
      '--worker',
      'docs-edge',
    ]);

    expect(process.exitCode).toBeUndefined();

    await main([
      'node',
      'branded-short-links',
      'generate',
      '--worker',
      'docs-edge',
    ]);

    const generatedTomlPath: Tests_Cli_Index_CliIndex_CreatesValidatesAndGenerates_GeneratedTomlPath = join(tempRoot, 'xdg', 'branded-short-links', 'docs-edge', 'wrangler.toml');

    expect(existsSync(generatedTomlPath)).toBe(true);

    await main([
      'node',
      'branded-short-links',
      'worker',
      'list',
    ]);

    await main([
      'node',
      'branded-short-links',
      'links',
      'add',
      '/docs',
      '--redirect-url',
      'https://docs.example.com',
      '--worker',
      'docs-edge',
    ]);

    await main([
      'node',
      'branded-short-links',
      'notifier',
      'list',
      '--config',
      workerConfigPath,
    ]);

    expect(process.exitCode).toBeUndefined();

    return;
  });

  it('migrates renames and deletes', async () => {
    const rootXdgDir: Tests_Cli_Index_CliIndex_MigratesRenamesAndDeletes_RootXdgDir = join(tempRoot, 'xdg', 'branded-short-links');

    mkdirSync(rootXdgDir, { recursive: true });
    writeFileSync(join(rootXdgDir, 'config.json'), '{"settings":{"worker_name":"legacy"}}\n', 'utf-8');
    writeFileSync(join(rootXdgDir, '.env'), 'CLOUDFLARE_API_TOKEN=legacy-token\n', 'utf-8');

    await main([
      'node',
      'branded-short-links',
      'worker',
      'migrate',
    ]);

    expect(process.exitCode).toBeUndefined();

    expect(existsSync(join(rootXdgDir, 'default', 'config.json'))).toBe(true);

    expect(existsSync(join(rootXdgDir, 'config.json'))).toBe(false);

    await main([
      'node',
      'branded-short-links',
      'worker',
      'rename',
      'default',
      'production',
    ]);

    expect(process.exitCode).toBeUndefined();

    expect(existsSync(join(rootXdgDir, 'production', 'config.json'))).toBe(true);

    expect(existsSync(join(rootXdgDir, 'default'))).toBe(false);

    await main([
      'node',
      'branded-short-links',
      'worker',
      'delete',
      '../escape',
      '--yes',
    ]);

    expect(process.exitCode).toBe(1);

    process.exitCode = undefined;

    const errorSpy: Tests_Cli_Index_CliIndex_MigratesRenamesAndDeletes_ErrorSpy = vi.spyOn(Logger, 'error');

    await main([
      'node',
      'branded-short-links',
      'worker',
      'delete',
      'does-not-exist',
      '--yes',
    ]);

    expect(process.exitCode).toBe(1);

    expect(errorSpy).toHaveBeenCalledWith('Worker folder "does-not-exist" does not exist.');

    process.exitCode = undefined;

    await main([
      'node',
      'branded-short-links',
      'worker',
      'delete',
      'production',
    ]);

    expect(process.exitCode).toBe(1);

    expect(existsSync(join(rootXdgDir, 'production', 'config.json'))).toBe(true);

    process.exitCode = undefined;

    await main([
      'node',
      'branded-short-links',
      'worker',
      'delete',
      'production',
      '--yes',
    ]);

    expect(process.exitCode).toBeUndefined();

    expect(existsSync(join(rootXdgDir, 'production'))).toBe(false);

    await main([
      'node',
      'branded-short-links',
      'worker',
      'create',
      'tty-worker',
    ]);

    const originalIsTTY: Tests_Cli_Index_CliIndex_MigratesRenamesAndDeletes_OriginalIsTTY = process.stdin.isTTY;

    Object.defineProperty(process.stdin, 'isTTY', {
      configurable: true,
      value: true,
    });

    try {
      prompts.inject([false]);

      await main([
        'node',
        'branded-short-links',
        'worker',
        'delete',
        'tty-worker',
      ]);

      expect(process.exitCode).toBeUndefined();

      expect(existsSync(join(rootXdgDir, 'tty-worker', 'config.json'))).toBe(true);

      prompts.inject([true]);

      await main([
        'node',
        'branded-short-links',
        'worker',
        'delete',
        'tty-worker',
      ]);

      expect(process.exitCode).toBeUndefined();

      expect(existsSync(join(rootXdgDir, 'tty-worker'))).toBe(false);
    } finally {
      Object.defineProperty(process.stdin, 'isTTY', {
        configurable: true,
        value: originalIsTTY,
      });
    }

    return;
  });

  it('leaves every old file at the root when the target has a config', async () => {
    const rootXdgDir: Tests_Cli_Index_CliIndex_LeavesEveryOldFileAtTheRootWhenTheTargetHasAConfig_RootXdgDir = join(tempRoot, 'xdg', 'branded-short-links');
    const targetDir: Tests_Cli_Index_CliIndex_LeavesEveryOldFileAtTheRootWhenTheTargetHasAConfig_TargetDir = join(rootXdgDir, 'default');
    const warnSpy: Tests_Cli_Index_CliIndex_LeavesEveryOldFileAtTheRootWhenTheTargetHasAConfig_WarnSpy = vi.spyOn(Logger, 'warn').mockImplementation(() => undefined);

    mkdirSync(targetDir, { recursive: true });
    writeFileSync(join(rootXdgDir, 'config.json'), '{"settings":{"worker_name":"legacy"}}\n', 'utf-8');
    writeFileSync(join(rootXdgDir, 'wrangler.toml'), 'name = "legacy"\n', 'utf-8');
    writeFileSync(join(targetDir, 'config.json'), '{"settings":{"worker_name":"folder"}}\n', 'utf-8');

    await main([
      'node',
      'branded-short-links',
      'worker',
      'migrate',
    ]);

    expect(warnSpy).toHaveBeenCalledWith(`Left config.json and wrangler.toml in "${rootXdgDir}" because "${targetDir}" already has a config.json.`);

    expect(existsSync(join(targetDir, 'wrangler.toml'))).toBe(false);

    return;
  });

  it('reads only the env beside the config passed with config', async () => {
    const customDir: Tests_Cli_Index_CliIndex_ReadsOnlyTheEnvBesideTheConfigPassedWithConfig_CustomDir = join(tempRoot, 'custom');
    const customConfigPath: Tests_Cli_Index_CliIndex_ReadsOnlyTheEnvBesideTheConfigPassedWithConfig_CustomConfigPath = join(customDir, 'config.json');
    const originalToken: Tests_Cli_Index_CliIndex_ReadsOnlyTheEnvBesideTheConfigPassedWithConfig_OriginalToken = process.env['CLOUDFLARE_API_TOKEN'];
    const originalPepper: Tests_Cli_Index_CliIndex_ReadsOnlyTheEnvBesideTheConfigPassedWithConfig_OriginalPepper = process.env['BSL_TOKEN_PEPPER'];

    mkdirSync(customDir, { recursive: true });
    copyFileSync(createWorkerFolder('custom-source'), customConfigPath);
    writeFileSync(join(customDir, '.env'), 'CLOUDFLARE_API_TOKEN=custom-token\n', 'utf-8');
    writeFileSync(join(tempRoot, 'work', '.env'), 'BSL_TOKEN_PEPPER=cwd-pepper\n', 'utf-8');
    writeFileSync(join(tempRoot, 'xdg', 'branded-short-links', '.env'), [
      'CLOUDFLARE_API_TOKEN=shared-token',
      'BSL_TOKEN_PEPPER=shared-pepper',
      '',
    ].join('\n'), 'utf-8');

    Reflect.deleteProperty(process.env, 'CLOUDFLARE_API_TOKEN');
    Reflect.deleteProperty(process.env, 'BSL_TOKEN_PEPPER');

    vi.spyOn(process.stderr, 'write').mockReturnValue(true);

    vi.spyOn(process.stdout, 'write').mockReturnValue(true);

    try {
      await main([
        'node',
        'branded-short-links',
        'notifier',
        'list',
        '--config',
        customConfigPath,
      ]);

      expect(process.exitCode).toBeUndefined();

      expect(process.env['CLOUDFLARE_API_TOKEN']).toBe('custom-token');

      expect(process.env['BSL_TOKEN_PEPPER']).toBeUndefined();
    } finally {
      resetTrackedWorkerEnv();

      if (originalToken !== undefined) {
        Reflect.set(process.env, 'CLOUDFLARE_API_TOKEN', originalToken);
      }

      if (originalPepper !== undefined) {
        Reflect.set(process.env, 'BSL_TOKEN_PEPPER', originalPepper);
      }
    }

    return;
  });

  it('notes which worker folder is used when several exist', async () => {
    const alphaConfigPath: Tests_Cli_Index_CliIndex_NotesWhichWorkerFolderIsUsedWhenSeveralExist_AlphaConfigPath = createWorkerFolder('alpha');

    createWorkerFolder('beta');

    const stderrSpy: Tests_Cli_Index_CliIndex_NotesWhichWorkerFolderIsUsedWhenSeveralExist_StderrSpy = vi.spyOn(process.stderr, 'write').mockImplementation(() => true);

    await main([
      'node',
      'branded-short-links',
      'validate',
    ]);

    expect(stderrSpy).toHaveBeenCalledWith(`Using worker folder "alpha" at "${dirname(alphaConfigPath)}". 2 worker folders exist; add "--worker <name>" to pick one.\n`);

    stderrSpy.mockClear();

    await main([
      'node',
      'branded-short-links',
      'validate',
      '--worker',
      'beta',
    ]);

    expect(stderrSpy).not.toHaveBeenCalled();

    return;
  });

  it('rejects a mistyped worker folder', async () => {
    const errorSpy: Tests_Cli_Index_CliIndex_RejectsAMistypedWorkerFolder_ErrorSpy = vi.spyOn(Logger, 'error').mockImplementation(() => undefined);

    createWorkerFolder('alpha');

    await main([
      'node',
      'branded-short-links',
      'validate',
      '--worker',
      'alpah',
    ]);

    expect(process.exitCode).toBe(1);

    expect(errorSpy).toHaveBeenCalledWith('Worker folder "alpah" does not exist. Run "npx branded-short-links worker list".');

    return;
  });

  it('adds the worker flag to deploy hints', async () => {
    const infoSpy: Tests_Cli_Index_CliIndex_AddsTheWorkerFlagToDeployHints_InfoSpy = vi.spyOn(Logger, 'info').mockImplementation(() => undefined);

    vi.spyOn(process.stdout, 'write').mockImplementation(() => true);

    createWorkerFolder('docs-edge');

    for (const argv of [
      [
        'access',
        'add',
        'bob',
        '--worker',
        'docs-edge',
      ],
      [
        'access',
        'remove',
        'bob',
        '--worker',
        'docs-edge',
      ],
      [
        'notifier',
        'add-apprise',
        'ops',
        '--url',
        'https://apprise.example.com/notify',
        '--worker',
        'docs-edge',
      ],
      [
        'notifier',
        'remove',
        'ops',
        '--worker',
        'docs-edge',
      ],
      [
        'links',
        'add',
        '/docs',
        '--redirect-url',
        'https://docs.example.com',
        '--worker',
        'docs-edge',
      ],
      [
        'links',
        'remove',
        '/docs',
        '--worker',
        'docs-edge',
      ],
    ]) {
      await main([
        'node',
        'branded-short-links',
        ...argv,
      ]);
    }

    expect(process.exitCode).toBeUndefined();

    expect(infoSpy).toHaveBeenCalledWith('App access user "bob" removed. Run "npx branded-short-links deploy --worker docs-edge" to apply.');

    expect(infoSpy).toHaveBeenCalledWith('Notifier "ops" added. Run "npx branded-short-links deploy --worker docs-edge" to apply.');

    expect(infoSpy).toHaveBeenCalledWith('Notifier "ops" removed. Run "npx branded-short-links deploy --worker docs-edge" to apply.');

    expect(infoSpy).toHaveBeenCalledWith('Link "/docs" removed. Run "npx branded-short-links deploy --worker docs-edge" to apply.');

    return;
  });

  it('lists worker folders with names and the current one', async () => {
    const alphaConfigPath: Tests_Cli_Index_CliIndex_ListsWorkerFoldersWithNamesAndTheCurrentOne_AlphaConfigPath = createWorkerFolder('alpha');
    const betaConfigPath: Tests_Cli_Index_CliIndex_ListsWorkerFoldersWithNamesAndTheCurrentOne_BetaConfigPath = createWorkerFolder('beta');
    const stdoutSpy: Tests_Cli_Index_CliIndex_ListsWorkerFoldersWithNamesAndTheCurrentOne_StdoutSpy = vi.spyOn(process.stdout, 'write').mockImplementation(() => true);

    await main([
      'node',
      'branded-short-links',
      'worker',
      'list',
    ]);

    expect(stdoutSpy).toHaveBeenCalledWith(`alpha  ${dirname(alphaConfigPath)}  (current)\n`);

    expect(stdoutSpy).toHaveBeenCalledWith(`beta  ${dirname(betaConfigPath)}\n`);

    return;
  });

  it('lists access tokens from the auth database in Database mode', async () => {
    const configPath: Tests_Cli_Index_CliIndex_ListsAccessTokensFromTheAuthDatabaseInDatabaseMode_ConfigPath = join(tempRoot, 'work', 'config.json');
    const stdoutSpy: Tests_Cli_Index_CliIndex_ListsAccessTokensFromTheAuthDatabaseInDatabaseMode_StdoutSpy = vi.spyOn(process.stdout, 'write').mockImplementation(() => true);

    writeFileSync(configPath, JSON.stringify({
      notifiers: [],
      settings: {
        worker_name: 'branded-short-links',
        base_domain: 'go.example.com',
        show_response_output: false,
        mode: 'database',
      },
    }));

    vi.mocked(listDatabaseTokens).mockResolvedValueOnce({
      mode: 'database',
      keyHintsSaved: true,
      rows: [{
        username: 'build-box',
        role: 'admin',
        owner: 'this-computer',
        keyHint: 'k2Pz',
        shortKey: false,
      }],
    });

    await main([
      'node',
      'branded-short-links',
      'access',
      'list',
      '--config',
      configPath,
    ]);

    expect(listDatabaseTokens).toHaveBeenCalledWith(configPath);

    expect(stdoutSpy).toHaveBeenCalledWith([
      `${'Username'.padEnd(25)}  Role   Key`,
      'build-box (this computer)  admin  bsl_…k2Pz',
      '',
    ].join('\n'));

    return;
  });

  it('describes worker options in plain words', () => {
    const program: Tests_Cli_Index_CliIndex_DescribesWorkerOptionsInPlainWords_Program = createProgram();
    const texts: Tests_Cli_Index_CliIndex_DescribesWorkerOptionsInPlainWords_Texts = [];
    const pending: Tests_Cli_Index_CliIndex_DescribesWorkerOptionsInPlainWords_Pending = [program];

    while (pending['length'] > 0) {
      const command: Tests_Cli_Index_CliIndex_DescribesWorkerOptionsInPlainWords_Command = pending.pop()!;

      texts.push(command.description());

      for (const option of command.options) {
        texts.push(option.description);
      }

      pending.push(...command.commands);
    }

    expect(texts.filter((text) => text.includes('XDG') || text.toLowerCase().includes('legacy'))).toEqual([]);

    expect(texts).toContain('Worker folder to use');

    expect(texts).toContain('List app access users and the last 4 characters of each key');

    expect(texts).toContain('Move old config files into a worker folder (default: "default")');

    return;
  });

  return;
});
