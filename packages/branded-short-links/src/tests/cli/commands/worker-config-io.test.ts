import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { Bootstrap, Logger } from '@cbnventures/nova/toolkit';
import prompts from 'prompts';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  expectTypeOf,
  it,
  vi,
} from 'vitest';

import {
  createWorkerFolder,
  deleteWorkerFolder,
  discoverConfigDirs,
  getCreatedWorkerFolderMessage,
  getDeleteWorkerFolderPrompt,
  getDeployHint,
  getMigrateSkippedMessage,
  getWorkerFolderName,
  hasLegacyRootConfig,
  listWorkerFolders,
  loadConfig,
  loadEnvForConfig,
  migrateLegacyRootConfig,
  renameWorkerFolder,
  resetTrackedWorkerEnv,
  resolveActiveConfigPath,
} from '../../../cli/commands/config-io.js';
import { requirePepper } from '../../../cli/commands/database.js';
import { loadEnvToken, resolveApiToken, saveEnvToken } from '../../../cli/commands/deploy.js';
import { getEnvFilePath, readEnvValue, writeEnvValue } from '../../../cli/commands/env-file.js';
import { Runner as CloudflareClient } from '../../../lib/cloudflare.js';
import { workerFolderNameRule } from '../../../lib/item.js';
import { configSchema } from '../../../lib/schema.js';

import type {
  Tests_Cli_Commands_WorkerConfigIo_OriginalAppData,
  Tests_Cli_Commands_WorkerConfigIo_OriginalCwd,
  Tests_Cli_Commands_WorkerConfigIo_OriginalPepper,
  Tests_Cli_Commands_WorkerConfigIo_OriginalShellPreserved,
  Tests_Cli_Commands_WorkerConfigIo_OriginalToken,
  Tests_Cli_Commands_WorkerConfigIo_OriginalXdg,
  Tests_Cli_Commands_WorkerConfigIo_TempRoot,
  Tests_Cli_Commands_WorkerConfigIo_WorkDir,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_CreatesAndListsFolders_AlphaConfig,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_CreatesAndListsFolders_AlphaPath,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_CreatesAndListsFolders_BetaPath,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_CreatesAndListsFolders_Discovered,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_CreatesAndListsFolders_Folders,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_CreatesAndListsFolders_ResolvedWorker,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ExplainsTheWorkerFolderNameRule_InvalidName,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_IgnoresCwdAndProjectRootEnvFilesForAWorkerWithoutOne_BareConfigPath,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_IgnoresCwdAndProjectRootEnvFilesForAWorkerWithoutOne_BareDir,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_IgnoresCwdAndProjectRootEnvFilesForAWorkerWithoutOne_NestedDir,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_IgnoresCwdAndProjectRootEnvFilesForAWorkerWithoutOne_ProjectDir,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_KeepsConfigAndEnvTogetherWhenMigrating_LegacyRootDir,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_KeepsConfigAndEnvTogetherWhenMigrating_Migration,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_KeepsConfigAndEnvTogetherWhenMigrating_SecondMigration,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_KeepsConfigAndEnvTogetherWhenMigrating_TargetDir,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_MigratesRenamesAndDeletes_LegacyRootDir,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_MigratesRenamesAndDeletes_Migration,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_MigratesRenamesAndDeletes_RenamedDir,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_NamesTheFolderEnvInAPITokenMessages_EnvPath,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_NamesTheFolderEnvInAPITokenMessages_InfoSpy,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_NamesTheFolderEnvInAPITokenMessages_TokenDir,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_NamesTheFolderEnvInAPITokenMessages_WarnSpy,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_NamesTheWorkerFolderInDeployHints_HintConfigPath,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_NamesTheWorkerFolderInDeployHints_LooseConfigPath,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_NeedsTheActiveConfigFolderForEveryEnvReadAndWrite_FolderDir,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ParsesTheTokenLineLikeReadEnvValue_ParseConfigPath,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ParsesTheTokenLineLikeReadEnvValue_ParseDir,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_PrefersWorkerEnvOverProcessEnvForReadEnvValue_WorkerADir,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_PrefersWorkerEnvOverProcessEnvForReadEnvValue_WorkerAPath,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_PrefersWorkerEnvOverProcessEnvForReadEnvValue_WorkerBDir,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_PrefersWorkerEnvOverProcessEnvForReadEnvValue_WorkerBPath,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_PrefersWorkerEnvOverProcessEnvForReadEnvValue_WorkerCDir,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_PrefersWorkerEnvOverProcessEnvForReadEnvValue_WorkerCPath,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ReadsTheGivenFolderEnvBeforeTheShell_FolderDir,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_RejectsAMissingWorkerFolderWithoutCreatingIt_MissingDir,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ReplacesTheEnvFileAtomicallyWhenSavingTheToken_AtomicConfigPath,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ReplacesTheEnvFileAtomicallyWhenSavingTheToken_AtomicDir,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ReplacesTheEnvFileAtomicallyWhenSavingTheToken_AtomicEnvPath,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ReplacesTheEnvFileAtomicallyWhenSavingTheToken_InodeBefore,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ReplacesTheEnvFileAtomicallyWhenSavingTheToken_StatsAfter,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResetsTrackedWorkerEnvOnDemand_ResetAPath,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResetsTrackedWorkerEnvOnDemand_ResetBPath,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResetsWorkerLoadedEnvSecretsWhenSwitchingWorkers_WorkerADir,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResetsWorkerLoadedEnvSecretsWhenSwitchingWorkers_WorkerAPath,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResetsWorkerLoadedEnvSecretsWhenSwitchingWorkers_WorkerBDir,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResetsWorkerLoadedEnvSecretsWhenSwitchingWorkers_WorkerBPath,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResetsWorkerLoadedEnvSecretsWhenSwitchingWorkers_WorkerCDir,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResetsWorkerLoadedEnvSecretsWhenSwitchingWorkers_WorkerCPath,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResolvesAndWritesEnv_Mode,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResolvesAndWritesEnv_RootXdgDir,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResolvesAndWritesEnv_WorkerConfigPath,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResolvesAndWritesEnv_WorkerDir,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_SeedsDefaultOnFirstRun_Loaded,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_SeedsDefaultOnFirstRun_Mode,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_SeedsDefaultOnFirstRun_SeededPath,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_SeedsDefaultOnFirstRun_StderrSpy,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_TracksKeysLoadedBeforeALoadEnvFailure_FailADir,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_TracksKeysLoadedBeforeALoadEnvFailure_FailAPath,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_TracksKeysLoadedBeforeALoadEnvFailure_FailBDir,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_TracksKeysLoadedBeforeALoadEnvFailure_FailBPath,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_TracksKeysLoadedBeforeALoadEnvFailure_LoadEnvSpy,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_TracksKeysLoadedBeforeALoadEnvFailure_RealLoadEnv,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_UsesTheEnvFileBesideALegacyRootConfig_CwdEnvPath,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_UsesTheEnvFileBesideALegacyRootConfig_LegacyConfigPath,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_UsesTheEnvFileBesideALegacyRootConfig_LegacyDir,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_UsesTheEnvFileBesideALegacyRootConfig_LegacyRootDir,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_UsesTheEnvFileBesideAnExplicitConfigPath_CustomDir,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_UsesTheEnvFileBesideAnExplicitConfigPath_ExplicitConfigPath,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_UsesTheEnvFileBesideAnExplicitConfigPath_ExplicitDir,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_UsesTheEnvFileBesideAnExplicitConfigPath_Mode,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_UsesTheEnvFileBesideAnExplicitConfigPath_SharedEnvPath,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_WarnsAboutSecretsInTheDeletePrompt_ActivePrompt,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_WarnsAboutSecretsInTheDeletePrompt_IdlePrompt,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_WarnsWhenOnlyTheSharedRootEnvHoldsTheTokenPepper_RootXdgDir,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_WarnsWhenOnlyTheSharedRootEnvHoldsTheTokenPepper_StderrSpy,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_WarnsWhenOnlyTheSharedRootEnvHoldsTheTokenPepper_WarnADir,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_WarnsWhenOnlyTheSharedRootEnvHoldsTheTokenPepper_WarnAPath,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_WarnsWhenOnlyTheSharedRootEnvHoldsTheTokenPepper_WarnBDir,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_WarnsWhenOnlyTheSharedRootEnvHoldsTheTokenPepper_WarnBPath,
  Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_WarnsWhenOnlyTheSharedRootEnvHoldsTheTokenPepper_Warning,
  Tests_Cli_Commands_WorkerConfigIo_XdgDir,
} from '../../../types/tests/cli/commands/worker-config-io.test.d.ts';

describe('workerConfigIo', () => {
  let tempRoot: Tests_Cli_Commands_WorkerConfigIo_TempRoot = '';
  let originalXdg: Tests_Cli_Commands_WorkerConfigIo_OriginalXdg = undefined;
  let originalAppData: Tests_Cli_Commands_WorkerConfigIo_OriginalAppData = undefined;
  let originalToken: Tests_Cli_Commands_WorkerConfigIo_OriginalToken = undefined;
  let originalPepper: Tests_Cli_Commands_WorkerConfigIo_OriginalPepper = undefined;
  let originalShellPreserved: Tests_Cli_Commands_WorkerConfigIo_OriginalShellPreserved = undefined;
  let originalCwd: Tests_Cli_Commands_WorkerConfigIo_OriginalCwd = '';

  beforeEach(() => {
    tempRoot = mkdtempSync(join(tmpdir(), 'bsl-worker-config-io-'));
    originalXdg = process.env['XDG_CONFIG_HOME'];
    originalAppData = process.env['APPDATA'];
    originalToken = process.env['CLOUDFLARE_API_TOKEN'];
    originalPepper = process.env['BSL_TOKEN_PEPPER'];
    originalShellPreserved = process.env['BSL_SHELL_PRESERVED'];
    originalCwd = process.cwd();

    const xdgDir: Tests_Cli_Commands_WorkerConfigIo_XdgDir = join(tempRoot, 'xdg');
    const workDir: Tests_Cli_Commands_WorkerConfigIo_WorkDir = join(tempRoot, 'work');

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

    vi.restoreAllMocks();

    process.chdir(originalCwd);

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

  it('creates and lists folders', () => {
    expect(() => createWorkerFolder('../escape')).toThrow();

    expect(() => createWorkerFolder('Invalid Name')).toThrow();

    const alphaPath: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_CreatesAndListsFolders_AlphaPath = createWorkerFolder('alpha-worker');
    const betaPath: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_CreatesAndListsFolders_BetaPath = createWorkerFolder('beta-worker');
    const alphaConfig: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_CreatesAndListsFolders_AlphaConfig = configSchema.parse(loadConfig(alphaPath));

    expect(alphaConfig['settings']['worker_name']).toBe('alpha-worker');

    expect(() => createWorkerFolder('alpha-worker')).toThrow();

    const folders: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_CreatesAndListsFolders_Folders = listWorkerFolders();

    expect(folders).toEqual([
      dirname(alphaPath),
      dirname(betaPath),
    ]);

    const discovered: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_CreatesAndListsFolders_Discovered = discoverConfigDirs();

    expect(discovered).toContain(dirname(alphaPath));

    expect(discovered).toContain(dirname(betaPath));

    const resolvedWorker: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_CreatesAndListsFolders_ResolvedWorker = resolveActiveConfigPath(undefined, 'beta-worker');

    expect(resolvedWorker).toBe(betaPath);

    return;
  });

  it('seeds default on first run', () => {
    const stderrSpy: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_SeedsDefaultOnFirstRun_StderrSpy = vi.spyOn(process.stderr, 'write').mockImplementation(() => true);
    const seededPath: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_SeedsDefaultOnFirstRun_SeededPath = resolveActiveConfigPath();

    expect(seededPath).toBe(join(tempRoot, 'xdg', 'branded-short-links', 'default', 'config.json'));

    expect(existsSync(seededPath)).toBe(true);

    const loaded: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_SeedsDefaultOnFirstRun_Loaded = configSchema.parse(loadConfig(seededPath));

    expect(loaded['settings']['worker_name']).toBe('branded-short-links');

    expect(stderrSpy).toHaveBeenCalledWith(`Created worker folder "default" at "${seededPath}".\n`);

    expect(getCreatedWorkerFolderMessage('default', seededPath)).toBe(`Created worker folder "default" at "${seededPath}".`);

    if (process.platform !== 'win32') {
      const mode: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_SeedsDefaultOnFirstRun_Mode = statSync(seededPath).mode.toString(8).slice(-3);

      expect(mode).toBe('600');
    }

    stderrSpy.mockClear();

    resolveActiveConfigPath();

    expect(stderrSpy).not.toHaveBeenCalled();

    return;
  });

  it('rejects a missing worker folder without creating it', () => {
    const missingDir: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_RejectsAMissingWorkerFolderWithoutCreatingIt_MissingDir = join(tempRoot, 'xdg', 'branded-short-links', 'not-created-yet');

    expect(() => resolveActiveConfigPath(undefined, 'not-created-yet')).toThrow('Worker folder "not-created-yet" does not exist. Run "npx branded-short-links worker list".');

    expect(existsSync(missingDir)).toBe(false);

    return;
  });

  it('explains the worker folder name rule', () => {
    const invalidName: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ExplainsTheWorkerFolderNameRule_InvalidName = 'Invalid Name';

    expect(workerFolderNameRule).toContain('64');

    expect(workerFolderNameRule).toContain('Windows');

    expect(() => createWorkerFolder(invalidName)).toThrow(`Invalid worker folder name "${invalidName}". ${workerFolderNameRule}`);

    expect(() => resolveActiveConfigPath(undefined, 'con')).toThrow(`Invalid worker folder name "con". ${workerFolderNameRule}`);

    return;
  });

  it('names the worker folder in deploy hints', () => {
    const hintConfigPath: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_NamesTheWorkerFolderInDeployHints_HintConfigPath = createWorkerFolder('hint-a');
    const looseConfigPath: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_NamesTheWorkerFolderInDeployHints_LooseConfigPath = join(tempRoot, 'work', 'config.json');

    expect(getWorkerFolderName(hintConfigPath)).toBe('hint-a');

    expect(getWorkerFolderName(looseConfigPath)).toBeUndefined();

    expect(getDeployHint(hintConfigPath)).toBe('Run "npx branded-short-links deploy --worker hint-a" to apply.');

    expect(getDeployHint(looseConfigPath)).toBe('Run "npx branded-short-links deploy" to apply.');

    return;
  });

  it('warns about secrets in the delete prompt', () => {
    const idlePrompt: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_WarnsAboutSecretsInTheDeletePrompt_IdlePrompt = getDeleteWorkerFolderPrompt('client-a', false);
    const activePrompt: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_WarnsAboutSecretsInTheDeletePrompt_ActivePrompt = getDeleteWorkerFolderPrompt('client-a', true);

    expect(idlePrompt).toContain('"client-a"');

    expect(idlePrompt).not.toContain('(currently in use)');

    expect(idlePrompt).toContain('.env');

    expect(idlePrompt).toContain('API token');

    expect(idlePrompt).toContain('BSL_TOKEN_PEPPER');

    expect(idlePrompt).toContain('Database mode');

    expect(idlePrompt).toContain('access keys');

    expect(idlePrompt).toContain('deployed Worker');

    expect(idlePrompt).toContain('databases');

    expect(activePrompt).toContain('"client-a" (currently in use)');

    return;
  });

  it('resolves and writes env', () => {
    const workerConfigPath: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResolvesAndWritesEnv_WorkerConfigPath = createWorkerFolder('client-a');
    const workerDir: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResolvesAndWritesEnv_WorkerDir = dirname(workerConfigPath);
    const rootXdgDir: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResolvesAndWritesEnv_RootXdgDir = dirname(workerDir);

    writeFileSync(join(rootXdgDir, '.env'), 'CLOUDFLARE_API_TOKEN=root-token\n', 'utf-8');

    expect(loadEnvToken(workerDir)).toBeUndefined();

    writeEnvValue('BSL_TOKEN_PEPPER', 'folder-pepper', workerDir);

    expect(readEnvValue('BSL_TOKEN_PEPPER', workerDir)).toBe('folder-pepper');

    expect(loadEnvToken(workerDir)).toBeUndefined();

    saveEnvToken('folder-token', workerDir);

    expect(loadEnvToken(workerDir)).toBe('folder-token');

    expect(readFileSync(join(rootXdgDir, '.env'), 'utf-8')).toBe('CLOUDFLARE_API_TOKEN=root-token\n');

    if (process.platform !== 'win32') {
      const mode: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResolvesAndWritesEnv_Mode = statSync(join(workerDir, '.env')).mode.toString(8).slice(-3);

      expect(mode).toBe('600');
    }

    Reflect.deleteProperty(process.env, 'CLOUDFLARE_API_TOKEN');

    loadEnvForConfig(workerDir);

    expect(process.env['CLOUDFLARE_API_TOKEN']).toBe('folder-token');

    return;
  });

  it('ignores cwd and project root env files for a worker without one', () => {
    const bareConfigPath: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_IgnoresCwdAndProjectRootEnvFilesForAWorkerWithoutOne_BareConfigPath = createWorkerFolder('bare-a');
    const bareDir: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_IgnoresCwdAndProjectRootEnvFilesForAWorkerWithoutOne_BareDir = dirname(bareConfigPath);
    const projectDir: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_IgnoresCwdAndProjectRootEnvFilesForAWorkerWithoutOne_ProjectDir = join(tempRoot, 'work', 'project');
    const nestedDir: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_IgnoresCwdAndProjectRootEnvFilesForAWorkerWithoutOne_NestedDir = join(projectDir, 'nested');

    mkdirSync(nestedDir, { recursive: true });
    writeFileSync(join(projectDir, 'package.json'), '{"name":"project","workspaces":[]}\n', 'utf-8');
    writeFileSync(join(projectDir, '.env'), [
      'CLOUDFLARE_API_TOKEN=project-token',
      'BSL_TOKEN_PEPPER=project-pepper',
      '',
    ].join('\n'), 'utf-8');
    writeFileSync(join(nestedDir, '.env'), [
      'CLOUDFLARE_API_TOKEN=cwd-token',
      'BSL_TOKEN_PEPPER=cwd-pepper',
      '',
    ].join('\n'), 'utf-8');

    process.chdir(nestedDir);

    expect(loadEnvToken(bareDir)).toBeUndefined();

    expect(readEnvValue('BSL_TOKEN_PEPPER', bareDir)).toBeUndefined();

    loadEnvForConfig(bareDir);

    expect(process.env['CLOUDFLARE_API_TOKEN']).toBeUndefined();

    expect(process.env['BSL_TOKEN_PEPPER']).toBeUndefined();

    rmSync(join(nestedDir, '.env'));

    expect(loadEnvToken(bareDir)).toBeUndefined();

    expect(readEnvValue('BSL_TOKEN_PEPPER', bareDir)).toBeUndefined();

    loadEnvForConfig(bareDir);

    expect(process.env['CLOUDFLARE_API_TOKEN']).toBeUndefined();

    expect(process.env['BSL_TOKEN_PEPPER']).toBeUndefined();

    Reflect.set(process.env, 'BSL_TOKEN_PEPPER', 'shell-pepper');

    expect(readEnvValue('BSL_TOKEN_PEPPER', bareDir)).toBe('shell-pepper');

    return;
  });

  it('uses the env file beside a legacy root config', () => {
    const legacyRootDir: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_UsesTheEnvFileBesideALegacyRootConfig_LegacyRootDir = join(tempRoot, 'xdg', 'branded-short-links');
    const cwdEnvPath: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_UsesTheEnvFileBesideALegacyRootConfig_CwdEnvPath = join(tempRoot, 'work', '.env');

    mkdirSync(legacyRootDir, { recursive: true });
    writeFileSync(join(legacyRootDir, 'config.json'), '{"settings":{"worker_name":"legacy"}}\n', 'utf-8');
    writeFileSync(join(legacyRootDir, '.env'), 'CLOUDFLARE_API_TOKEN=legacy-token\n', 'utf-8');
    writeFileSync(cwdEnvPath, [
      'CLOUDFLARE_API_TOKEN=cwd-token',
      'BSL_TOKEN_PEPPER=cwd-pepper',
      '',
    ].join('\n'), 'utf-8');

    const legacyConfigPath: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_UsesTheEnvFileBesideALegacyRootConfig_LegacyConfigPath = resolveActiveConfigPath();
    const legacyDir: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_UsesTheEnvFileBesideALegacyRootConfig_LegacyDir = dirname(legacyConfigPath);

    expect(legacyConfigPath).toBe(join(legacyRootDir, 'config.json'));

    expect(loadEnvToken(legacyDir)).toBe('legacy-token');

    expect(readEnvValue('BSL_TOKEN_PEPPER', legacyDir)).toBeUndefined();

    loadEnvForConfig(legacyDir);

    expect(process.env['CLOUDFLARE_API_TOKEN']).toBe('legacy-token');

    expect(process.env['BSL_TOKEN_PEPPER']).toBeUndefined();

    writeEnvValue('BSL_TOKEN_PEPPER', 'legacy-pepper', legacyDir);

    expect(readFileSync(join(legacyRootDir, '.env'), 'utf-8')).toContain('BSL_TOKEN_PEPPER=legacy-pepper');

    expect(readFileSync(cwdEnvPath, 'utf-8')).not.toContain('legacy-pepper');

    return;
  });

  it('uses the env file beside an explicit config path', () => {
    const customDir: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_UsesTheEnvFileBesideAnExplicitConfigPath_CustomDir = join(tempRoot, 'custom');
    const sharedEnvPath: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_UsesTheEnvFileBesideAnExplicitConfigPath_SharedEnvPath = join(tempRoot, 'xdg', 'branded-short-links', '.env');

    mkdirSync(dirname(sharedEnvPath), { recursive: true });
    mkdirSync(customDir, { recursive: true });
    writeFileSync(join(customDir, 'config.json'), '{"settings":{"worker_name":"custom"}}\n', 'utf-8');
    writeFileSync(join(customDir, '.env'), 'CLOUDFLARE_API_TOKEN=custom-token\n', 'utf-8');
    writeFileSync(join(tempRoot, 'work', '.env'), 'BSL_TOKEN_PEPPER=cwd-pepper\n', 'utf-8');
    writeFileSync(sharedEnvPath, [
      'CLOUDFLARE_API_TOKEN=shared-token',
      'BSL_TOKEN_PEPPER=shared-pepper',
      '',
    ].join('\n'), 'utf-8');

    const explicitConfigPath: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_UsesTheEnvFileBesideAnExplicitConfigPath_ExplicitConfigPath = resolveActiveConfigPath(join(customDir, 'config.json'));
    const explicitDir: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_UsesTheEnvFileBesideAnExplicitConfigPath_ExplicitDir = dirname(explicitConfigPath);

    expect(loadEnvToken(explicitDir)).toBe('custom-token');

    expect(readEnvValue('BSL_TOKEN_PEPPER', explicitDir)).toBeUndefined();

    loadEnvForConfig(explicitDir);

    expect(process.env['CLOUDFLARE_API_TOKEN']).toBe('custom-token');

    expect(process.env['BSL_TOKEN_PEPPER']).toBeUndefined();

    saveEnvToken('saved-token', explicitDir);

    expect(readFileSync(join(customDir, '.env'), 'utf-8')).toBe('CLOUDFLARE_API_TOKEN=saved-token\n');

    expect(readFileSync(sharedEnvPath, 'utf-8')).toContain('CLOUDFLARE_API_TOKEN=shared-token');

    if (process.platform !== 'win32') {
      const mode: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_UsesTheEnvFileBesideAnExplicitConfigPath_Mode = statSync(join(customDir, '.env')).mode.toString(8).slice(-3);

      expect(mode).toBe('600');
    }

    return;
  });

  it('warns when only the shared root env holds the token pepper', () => {
    const warnAPath: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_WarnsWhenOnlyTheSharedRootEnvHoldsTheTokenPepper_WarnAPath = createWorkerFolder('warn-a');
    const warnBPath: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_WarnsWhenOnlyTheSharedRootEnvHoldsTheTokenPepper_WarnBPath = createWorkerFolder('warn-b');
    const warnADir: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_WarnsWhenOnlyTheSharedRootEnvHoldsTheTokenPepper_WarnADir = dirname(warnAPath);
    const warnBDir: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_WarnsWhenOnlyTheSharedRootEnvHoldsTheTokenPepper_WarnBDir = dirname(warnBPath);
    const rootXdgDir: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_WarnsWhenOnlyTheSharedRootEnvHoldsTheTokenPepper_RootXdgDir = dirname(warnADir);
    const stderrSpy: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_WarnsWhenOnlyTheSharedRootEnvHoldsTheTokenPepper_StderrSpy = vi.spyOn(process.stderr, 'write').mockReturnValue(true);

    writeFileSync(join(rootXdgDir, '.env'), 'BSL_TOKEN_PEPPER=shared-pepper\n', 'utf-8');
    writeFileSync(join(warnBDir, '.env'), 'BSL_TOKEN_PEPPER=folder-pepper\n', 'utf-8');

    expect(readEnvValue('BSL_TOKEN_PEPPER', warnADir)).toBeUndefined();

    expect(stderrSpy).toHaveBeenCalledTimes(1);

    const warning: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_WarnsWhenOnlyTheSharedRootEnvHoldsTheTokenPepper_Warning = stderrSpy.mock.calls.map((call) => String(call[0])).join('');

    expect(warning).toContain('BSL_TOKEN_PEPPER');

    expect(warning).toContain(join(rootXdgDir, '.env'));

    expect(warning).toContain(join(warnADir, '.env'));

    expect(warning.trimEnd().includes('\n')).toBe(false);

    expect(readEnvValue('BSL_TOKEN_PEPPER', warnADir)).toBeUndefined();

    expect(stderrSpy).toHaveBeenCalledTimes(1);

    expect(readEnvValue('BSL_TOKEN_PEPPER', warnBDir)).toBe('folder-pepper');

    expect(stderrSpy).toHaveBeenCalledTimes(1);

    writeFileSync(join(rootXdgDir, 'config.json'), '{"settings":{"worker_name":"legacy"}}\n', 'utf-8');

    expect(readEnvValue('BSL_TOKEN_PEPPER', rootXdgDir)).toBe('shared-pepper');

    expect(stderrSpy).toHaveBeenCalledTimes(1);

    return;
  });

  it('keeps config and env together when migrating', () => {
    const legacyRootDir: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_KeepsConfigAndEnvTogetherWhenMigrating_LegacyRootDir = join(tempRoot, 'xdg', 'branded-short-links');
    const targetDir: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_KeepsConfigAndEnvTogetherWhenMigrating_TargetDir = join(legacyRootDir, 'default');

    mkdirSync(targetDir, { recursive: true });
    mkdirSync(join(legacyRootDir, '.wrangler'), { recursive: true });
    writeFileSync(join(legacyRootDir, 'config.json'), '{"settings":{"worker_name":"legacy"}}\n', 'utf-8');
    writeFileSync(join(legacyRootDir, '.env'), 'CLOUDFLARE_API_TOKEN=legacy-token\n', 'utf-8');
    writeFileSync(join(legacyRootDir, 'wrangler.toml'), 'name = "legacy"\n', 'utf-8');
    writeFileSync(join(targetDir, '.env'), 'CLOUDFLARE_API_TOKEN=folder-token\n', 'utf-8');

    const migration: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_KeepsConfigAndEnvTogetherWhenMigrating_Migration = migrateLegacyRootConfig();

    expect(migration['moved']).toEqual([]);

    expect(migration['skipped']).toEqual([
      'config.json',
      '.env',
      'wrangler.toml',
      '.wrangler',
    ]);

    expect(getMigrateSkippedMessage(migration)).toBe(`Left config.json, .env, wrangler.toml and .wrangler in "${legacyRootDir}" because "${targetDir}" already has a .env.`);

    expect(readFileSync(join(legacyRootDir, 'config.json'), 'utf-8')).toContain('legacy');

    expect(readFileSync(join(legacyRootDir, '.env'), 'utf-8')).toBe('CLOUDFLARE_API_TOKEN=legacy-token\n');

    expect(existsSync(join(legacyRootDir, 'wrangler.toml'))).toBe(true);

    expect(existsSync(join(legacyRootDir, '.wrangler'))).toBe(true);

    expect(existsSync(join(targetDir, 'config.json'))).toBe(false);

    expect(existsSync(join(targetDir, 'wrangler.toml'))).toBe(false);

    expect(readFileSync(join(targetDir, '.env'), 'utf-8')).toBe('CLOUDFLARE_API_TOKEN=folder-token\n');

    rmSync(join(targetDir, '.env'));
    writeFileSync(join(targetDir, 'config.json'), '{"settings":{"worker_name":"folder"}}\n', 'utf-8');

    const secondMigration: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_KeepsConfigAndEnvTogetherWhenMigrating_SecondMigration = migrateLegacyRootConfig();

    expect(secondMigration['moved']).toEqual([]);

    expect(getMigrateSkippedMessage(secondMigration)).toBe(`Left config.json, .env, wrangler.toml and .wrangler in "${legacyRootDir}" because "${targetDir}" already has a config.json.`);

    expect(existsSync(join(legacyRootDir, '.env'))).toBe(true);

    expect(existsSync(join(targetDir, '.env'))).toBe(false);

    return;
  });

  it('migrates renames and deletes', () => {
    expect(hasLegacyRootConfig()).toBe(false);

    const legacyRootDir: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_MigratesRenamesAndDeletes_LegacyRootDir = join(tempRoot, 'xdg', 'branded-short-links');

    mkdirSync(join(legacyRootDir, '.wrangler'), { recursive: true });
    writeFileSync(join(legacyRootDir, 'config.json'), '{"settings":{"worker_name":"legacy"}}\n', 'utf-8');
    writeFileSync(join(legacyRootDir, '.env'), 'CLOUDFLARE_API_TOKEN=legacy-token\n', 'utf-8');
    writeFileSync(join(legacyRootDir, 'wrangler.toml'), 'name = "legacy"\n', 'utf-8');
    writeFileSync(join(legacyRootDir, '.wrangler', 'state.txt'), 'ok\n', 'utf-8');

    expect(hasLegacyRootConfig()).toBe(true);

    const migration: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_MigratesRenamesAndDeletes_Migration = migrateLegacyRootConfig();

    expect(migration['targetPath']).toBe(join(legacyRootDir, 'default'));

    expect(migration['moved']).toEqual([
      'config.json',
      '.env',
      'wrangler.toml',
      '.wrangler',
    ]);

    expect(migration['skipped']).toEqual([]);

    expect(hasLegacyRootConfig()).toBe(false);

    expect(existsSync(join(legacyRootDir, 'default', 'config.json'))).toBe(true);

    expect(existsSync(join(legacyRootDir, 'default', '.env'))).toBe(true);

    expect(existsSync(join(legacyRootDir, 'default', 'wrangler.toml'))).toBe(true);

    expect(existsSync(join(legacyRootDir, 'default', '.wrangler', 'state.txt'))).toBe(true);

    const renamedDir: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_MigratesRenamesAndDeletes_RenamedDir = renameWorkerFolder('default', 'prod-edge');

    expect(renamedDir).toBe(join(legacyRootDir, 'prod-edge'));

    expect(existsSync(join(legacyRootDir, 'default'))).toBe(false);

    expect(existsSync(join(renamedDir, 'config.json'))).toBe(true);

    expect(readFileSync(join(renamedDir, '.env'), 'utf-8')).toBe('CLOUDFLARE_API_TOKEN=legacy-token\n');

    expect(() => renameWorkerFolder('prod-edge', '../escape')).toThrow();

    deleteWorkerFolder('prod-edge');

    expect(existsSync(join(renamedDir, 'config.json'))).toBe(false);

    expect(existsSync(join(renamedDir, '.env'))).toBe(false);

    expect(existsSync(renamedDir)).toBe(false);

    expect(() => deleteWorkerFolder('prod-edge')).toThrow();

    return;
  });

  it('prefers worker env over process env for readEnvValue', () => {
    const workerAPath: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_PrefersWorkerEnvOverProcessEnvForReadEnvValue_WorkerAPath = createWorkerFolder('worker-a');
    const workerBPath: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_PrefersWorkerEnvOverProcessEnvForReadEnvValue_WorkerBPath = createWorkerFolder('worker-b');
    const workerCPath: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_PrefersWorkerEnvOverProcessEnvForReadEnvValue_WorkerCPath = createWorkerFolder('worker-c');
    const workerADir: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_PrefersWorkerEnvOverProcessEnvForReadEnvValue_WorkerADir = dirname(workerAPath);
    const workerBDir: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_PrefersWorkerEnvOverProcessEnvForReadEnvValue_WorkerBDir = dirname(workerBPath);
    const workerCDir: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_PrefersWorkerEnvOverProcessEnvForReadEnvValue_WorkerCDir = dirname(workerCPath);

    writeFileSync(join(workerADir, '.env'), 'BSL_TOKEN_PEPPER=pepper-a\n', 'utf-8');
    writeFileSync(join(workerBDir, '.env'), 'BSL_TOKEN_PEPPER=pepper-b\n', 'utf-8');

    Reflect.set(process.env, 'BSL_TOKEN_PEPPER', 'pepper-a');

    expect(readEnvValue('BSL_TOKEN_PEPPER', workerBDir)).toBe('pepper-b');

    expect(readEnvValue('BSL_TOKEN_PEPPER', workerCDir)).toBe('pepper-a');

    return;
  });

  it('resets worker-loaded env secrets when switching workers', () => {
    Reflect.set(process.env, 'BSL_SHELL_PRESERVED', 'keep-me');

    const workerAPath: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResetsWorkerLoadedEnvSecretsWhenSwitchingWorkers_WorkerAPath = createWorkerFolder('switch-a');
    const workerBPath: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResetsWorkerLoadedEnvSecretsWhenSwitchingWorkers_WorkerBPath = createWorkerFolder('switch-b');
    const workerCPath: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResetsWorkerLoadedEnvSecretsWhenSwitchingWorkers_WorkerCPath = createWorkerFolder('switch-c');
    const workerADir: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResetsWorkerLoadedEnvSecretsWhenSwitchingWorkers_WorkerADir = dirname(workerAPath);
    const workerBDir: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResetsWorkerLoadedEnvSecretsWhenSwitchingWorkers_WorkerBDir = dirname(workerBPath);
    const workerCDir: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResetsWorkerLoadedEnvSecretsWhenSwitchingWorkers_WorkerCDir = dirname(workerCPath);

    writeFileSync(join(workerADir, '.env'), [
      'CLOUDFLARE_API_TOKEN=token-a',
      'BSL_TOKEN_PEPPER=pepper-a',
      '',
    ].join('\n'), 'utf-8');
    writeFileSync(join(workerCDir, '.env'), 'CLOUDFLARE_API_TOKEN=token-c\n', 'utf-8');

    loadEnvForConfig(workerADir);

    expect(process.env['CLOUDFLARE_API_TOKEN']).toBe('token-a');

    expect(process.env['BSL_TOKEN_PEPPER']).toBe('pepper-a');

    writeEnvValue('BSL_TOKEN_PEPPER', 'written-pepper-a', workerADir);

    expect(process.env['BSL_TOKEN_PEPPER']).toBe('written-pepper-a');

    loadEnvForConfig(workerBDir);

    expect(process.env['CLOUDFLARE_API_TOKEN']).toBeUndefined();

    expect(process.env['BSL_TOKEN_PEPPER']).toBeUndefined();

    expect(readEnvValue('BSL_TOKEN_PEPPER', workerBDir)).toBeUndefined();

    expect(process.env['BSL_SHELL_PRESERVED']).toBe('keep-me');

    loadEnvForConfig(workerCDir);

    expect(process.env['CLOUDFLARE_API_TOKEN']).toBe('token-c');

    expect(process.env['BSL_TOKEN_PEPPER']).toBeUndefined();

    loadEnvForConfig(workerADir);

    expect(process.env['CLOUDFLARE_API_TOKEN']).toBe('token-a');

    expect(process.env['BSL_TOKEN_PEPPER']).toBe('written-pepper-a');

    return;
  });

  it('tracks keys loaded before a loadEnv failure', () => {
    const failAPath: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_TracksKeysLoadedBeforeALoadEnvFailure_FailAPath = createWorkerFolder('fail-a');
    const failBPath: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_TracksKeysLoadedBeforeALoadEnvFailure_FailBPath = createWorkerFolder('fail-b');
    const failADir: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_TracksKeysLoadedBeforeALoadEnvFailure_FailADir = dirname(failAPath);
    const failBDir: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_TracksKeysLoadedBeforeALoadEnvFailure_FailBDir = dirname(failBPath);
    const realLoadEnv: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_TracksKeysLoadedBeforeALoadEnvFailure_RealLoadEnv = Bootstrap['loadEnv'].bind(Bootstrap);

    writeFileSync(join(failADir, '.env'), 'BSL_TOKEN_PEPPER=pepper-before-throw\n', 'utf-8');
    writeFileSync(join(dirname(failADir), '.env'), 'CLOUDFLARE_API_TOKEN=root-token\n', 'utf-8');

    const loadEnvSpy: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_TracksKeysLoadedBeforeALoadEnvFailure_LoadEnvSpy = vi.spyOn(Bootstrap, 'loadEnv')
      .mockImplementationOnce((envDir) => {
        realLoadEnv(envDir);

        if (process.env['BSL_TOKEN_PEPPER'] === 'pepper-before-throw') {
          throw new Error('broken .env');
        }

        return;
      });

    expect(() => loadEnvForConfig(failADir)).toThrow('broken .env');

    expect(process.env['BSL_TOKEN_PEPPER']).toBe('pepper-before-throw');

    loadEnvSpy.mockRestore();

    loadEnvForConfig(failBDir);

    expect(process.env['BSL_TOKEN_PEPPER']).toBeUndefined();

    expect(process.env['CLOUDFLARE_API_TOKEN']).toBeUndefined();

    return;
  });

  it('resets tracked worker env on demand', () => {
    Reflect.set(process.env, 'BSL_TOKEN_PEPPER', 'shell-pepper');

    const resetAPath: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResetsTrackedWorkerEnvOnDemand_ResetAPath = createWorkerFolder('reset-a');
    const resetBPath: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ResetsTrackedWorkerEnvOnDemand_ResetBPath = createWorkerFolder('reset-b');

    writeFileSync(join(dirname(resetAPath), '.env'), 'CLOUDFLARE_API_TOKEN=reset-token\n', 'utf-8');

    loadEnvForConfig(dirname(resetAPath));

    writeEnvValue('BSL_TOKEN_PEPPER', 'written-pepper', dirname(resetAPath));

    resetTrackedWorkerEnv();

    expect(process.env['CLOUDFLARE_API_TOKEN']).toBeUndefined();

    expect(process.env['BSL_TOKEN_PEPPER']).toBe('shell-pepper');

    Reflect.set(process.env, 'CLOUDFLARE_API_TOKEN', 'reset-token');

    loadEnvForConfig(dirname(resetBPath));

    expect(process.env['CLOUDFLARE_API_TOKEN']).toBe('reset-token');

    return;
  });

  it('needs the active config folder for every .env read and write', () => {
    const folderDir: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_NeedsTheActiveConfigFolderForEveryEnvReadAndWrite_FolderDir = dirname(createWorkerFolder('typed'));

    expect(getEnvFilePath(folderDir)).toBe(join(folderDir, '.env'));

    expectTypeOf(getEnvFilePath).parameter(0).toEqualTypeOf<string>();

    expectTypeOf(readEnvValue).parameter(1).toEqualTypeOf<string>();

    expectTypeOf(writeEnvValue).parameter(2).toEqualTypeOf<string>();

    expectTypeOf(loadEnvToken).parameter(0).toEqualTypeOf<string>();

    expectTypeOf(saveEnvToken).parameter(1).toEqualTypeOf<string>();

    expectTypeOf(resolveApiToken).parameter(1).toEqualTypeOf<string>();

    expectTypeOf(requirePepper).parameter(1).toEqualTypeOf<string>();

    return;
  });

  it('reads the given folder env before the shell', () => {
    const folderDir: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ReadsTheGivenFolderEnvBeforeTheShell_FolderDir = dirname(createWorkerFolder('shell-order'));

    writeFileSync(join(folderDir, '.env'), [
      'CLOUDFLARE_API_TOKEN=file-token',
      'BSL_TOKEN_PEPPER=file-pepper',
      '',
    ].join('\n'), 'utf-8');

    Reflect.set(process.env, 'CLOUDFLARE_API_TOKEN', 'shell-token');
    Reflect.set(process.env, 'BSL_TOKEN_PEPPER', 'shell-pepper');

    expect(readEnvValue('BSL_TOKEN_PEPPER', folderDir)).toBe('file-pepper');

    expect(loadEnvToken(folderDir)).toBe('file-token');

    rmSync(join(folderDir, '.env'));

    expect(readEnvValue('BSL_TOKEN_PEPPER', folderDir)).toBe('shell-pepper');

    expect(loadEnvToken(folderDir)).toBe('shell-token');

    return;
  });

  it('names the folder .env in API token messages', async () => {
    const tokenDir: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_NamesTheFolderEnvInAPITokenMessages_TokenDir = dirname(createWorkerFolder('token-messages'));
    const envPath: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_NamesTheFolderEnvInAPITokenMessages_EnvPath = join(tokenDir, '.env');
    const infoSpy: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_NamesTheFolderEnvInAPITokenMessages_InfoSpy = vi.spyOn(Logger, 'info').mockImplementation(() => undefined);
    const warnSpy: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_NamesTheFolderEnvInAPITokenMessages_WarnSpy = vi.spyOn(Logger, 'warn').mockImplementation(() => undefined);

    await expect(resolveApiToken(false, tokenDir)).rejects.toThrow(`No API token found. Add CLOUDFLARE_API_TOKEN=<your-token> to "${envPath}" or run the CLI without a command for guided setup.`);

    saveEnvToken('expired-token', tokenDir);

    vi.spyOn(CloudflareClient, 'verifyToken').mockResolvedValueOnce(false).mockResolvedValueOnce(false).mockResolvedValue(true);

    await expect(resolveApiToken(false, tokenDir)).rejects.toThrow(`API token is invalid or expired. Update CLOUDFLARE_API_TOKEN in "${envPath}".`);

    prompts.inject(['replacement-token']);

    await expect(resolveApiToken(true, tokenDir)).resolves.toBe('replacement-token');

    expect(warnSpy).toHaveBeenCalledWith(`Saved API token in "${envPath}" is invalid or expired.`);

    rmSync(envPath);

    resetTrackedWorkerEnv();

    prompts.inject(['pasted-token']);

    await expect(resolveApiToken(true, tokenDir)).resolves.toBe('pasted-token');

    expect(infoSpy).toHaveBeenCalledWith(`API token saved to "${envPath}".`);

    return;
  });

  it('parses the token line like readEnvValue', () => {
    const parseConfigPath: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ParsesTheTokenLineLikeReadEnvValue_ParseConfigPath = createWorkerFolder('parse-a');
    const parseDir: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ParsesTheTokenLineLikeReadEnvValue_ParseDir = dirname(parseConfigPath);

    writeFileSync(join(parseDir, '.env'), '  CLOUDFLARE_API_TOKEN="indented-token"\n', 'utf-8');

    expect(readEnvValue('CLOUDFLARE_API_TOKEN', parseDir)).toBe('indented-token');

    expect(loadEnvToken(parseDir)).toBe('indented-token');

    return;
  });

  it('replaces the env file atomically when saving the token', () => {
    const atomicConfigPath: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ReplacesTheEnvFileAtomicallyWhenSavingTheToken_AtomicConfigPath = createWorkerFolder('atomic-a');
    const atomicDir: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ReplacesTheEnvFileAtomicallyWhenSavingTheToken_AtomicDir = dirname(atomicConfigPath);
    const atomicEnvPath: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ReplacesTheEnvFileAtomicallyWhenSavingTheToken_AtomicEnvPath = join(atomicDir, '.env');

    writeFileSync(atomicEnvPath, [
      'OTHER_VAR=hello',
      'CLOUDFLARE_API_TOKEN=old-token',
      '',
    ].join('\n'), 'utf-8');
    chmodSync(atomicEnvPath, parseInt('644', 8));

    const inodeBefore: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ReplacesTheEnvFileAtomicallyWhenSavingTheToken_InodeBefore = statSync(atomicEnvPath).ino;

    saveEnvToken('new-token', atomicDir);

    const statsAfter: Tests_Cli_Commands_WorkerConfigIo_WorkerConfigIo_ReplacesTheEnvFileAtomicallyWhenSavingTheToken_StatsAfter = statSync(atomicEnvPath);

    expect(statsAfter.ino).not.toBe(inodeBefore);

    if (process.platform !== 'win32') {
      expect(statsAfter.mode.toString(8).slice(-3)).toBe('600');
    }

    expect(readFileSync(atomicEnvPath, 'utf-8')).toBe([
      'OTHER_VAR=hello',
      'CLOUDFLARE_API_TOKEN=new-token',
      '',
    ].join('\n'));

    expect(readdirSync(atomicDir).filter((entry) => entry.endsWith('.tmp'))).toEqual([]);

    return;
  });

  return;
});
