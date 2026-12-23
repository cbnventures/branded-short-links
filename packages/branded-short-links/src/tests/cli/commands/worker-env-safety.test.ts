import { randomBytes } from 'node:crypto';
import {
  chmodSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  symlinkSync,
  utimesSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { Bootstrap } from '@cbnventures/nova/toolkit';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  createWorkerFolder,
  loadConfig,
  loadEnvForConfig,
  migrateLegacyRootConfig,
  resetTrackedWorkerEnv,
  resolveActiveConfigPath,
  saveConfig,
} from '../../../cli/commands/config-io.js';
import { readEnvValue, writeEnvValue } from '../../../cli/commands/env-file.js';
import { configSchema } from '../../../lib/schema.js';

import type {
  Tests_Cli_Commands_WorkerEnvSafety_EntryExists_Path,
  Tests_Cli_Commands_WorkerEnvSafety_EntryExists_Returns,
  Tests_Cli_Commands_WorkerEnvSafety_FixedRandomHex,
  Tests_Cli_Commands_WorkerEnvSafety_FolderMode_Path,
  Tests_Cli_Commands_WorkerEnvSafety_FolderMode_Returns,
  Tests_Cli_Commands_WorkerEnvSafety_FolderMode_Stats,
  Tests_Cli_Commands_WorkerEnvSafety_MakeOld_OldTime,
  Tests_Cli_Commands_WorkerEnvSafety_MakeOld_Path,
  Tests_Cli_Commands_WorkerEnvSafety_MakeOld_Returns,
  Tests_Cli_Commands_WorkerEnvSafety_NodeCrypto_Actual,
  Tests_Cli_Commands_WorkerEnvSafety_OriginalCwd,
  Tests_Cli_Commands_WorkerEnvSafety_OriginalEnv,
  Tests_Cli_Commands_WorkerEnvSafety_PinRandomBytes_Returns,
  Tests_Cli_Commands_WorkerEnvSafety_SavedKeys,
  Tests_Cli_Commands_WorkerEnvSafety_TempRoot,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_CountsADanglingSymlinkAsATakenMigrateTargetEntry_Migration,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_CountsADanglingSymlinkAsATakenMigrateTargetEntry_RootDir,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_CountsADanglingSymlinkAsATakenMigrateTargetEntry_TargetDir,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_CreatesNewWorkerFoldersPrivate_ConfigPath,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_CreatesTheFirstRunDefaultFolderPrivate_ConfigPath,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_CreatesTheMigrateTargetPrivate_RootDir,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_KeepsOldLookAlikeTempNames_ConfigPath,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_KeepsOldLookAlikeTempNames_Dir,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_KeepsOldLookAlikeTempNames_LookAlikes,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_LeavesAnExistingConfigRootModeAloneOnACwdConfigSearch_RootDir,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_MakesAConfigRootCreatedByACwdConfigSearchPrivate_RootDir,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_NeverFollowsOrRemovesASymlinkNamedLikeATempFile_Dir,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_NeverFollowsOrRemovesASymlinkNamedLikeATempFile_LinkNames,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_NeverFollowsOrRemovesASymlinkNamedLikeATempFile_TargetPath,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_NeverWritesAnEnvTempFileThroughAPlantedLink_Dir,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_NeverWritesAnEnvTempFileThroughAPlantedLink_OutsidePath,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_ReadsAValueTheWayBootstrapLoadEnvDoes_Cases,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_ReadsAValueTheWayBootstrapLoadEnvDoes_Dir,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_ReadsAValueTheWayBootstrapLoadEnvDoes_Loaded,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_ReportsANodeKeyWhoseValueMatchesTheShell_Dir,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_ReportsANodeKeyWhoseValueMatchesTheShell_EnvPath,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_ReportsANodeKeyWhoseValueMatchesTheShell_StderrSpy,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SkipsNodeKeysInAProfileEnv_Dir,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SkipsNodeKeysInAProfileEnv_EnvPath,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SkipsNodeKeysInAProfileEnv_Lines,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SkipsNodeKeysInAProfileEnv_StderrSpy,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SkipsNodeKeysInAWorkerEnv_Dir,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SkipsNodeKeysInAWorkerEnv_EnvPath,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SkipsNodeKeysInAWorkerEnv_Lines,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SkipsNodeKeysInAWorkerEnv_StderrSpy,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SweepsStaleTempFiles_ConfigPath,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SweepsStaleTempFiles_Dir,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SweepsStaleTempFiles_Kept,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SweepsStaleTempFiles_Stale,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_WritesConfigJsonTempFilesUnderTheCanonicalName_ConfigPath,
  Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_WritesConfigJsonTempFilesUnderTheCanonicalName_OutsidePath,
  Tests_Cli_Commands_WorkerEnvSafety_XdgDir,
} from '../../../types/tests/cli/commands/worker-env-safety.test.d.ts';

vi.mock('node:crypto', async (importOriginal) => {
  const actual: Tests_Cli_Commands_WorkerEnvSafety_NodeCrypto_Actual = await importOriginal();

  return {
    ...actual,
    randomBytes: vi.fn(actual.randomBytes),
  };
});

/**
 * Tests - CLI - Commands - Worker Env Safety - Fixed Random Hex.
 *
 * The random part every temp file name gets while randomBytes is pinned, so a test
 * can put something at that path before the write runs.
 *
 * @since UNRELEASED
 */
const fixedRandomHex: Tests_Cli_Commands_WorkerEnvSafety_FixedRandomHex = 'aaaaaaaaaaaa';

/**
 * Tests - CLI - Commands - Worker Env Safety - Pin Random Bytes.
 *
 * Makes the next randomBytes call return fixedRandomHex.
 *
 * @returns {Tests_Cli_Commands_WorkerEnvSafety_PinRandomBytes_Returns}
 *
 * @since UNRELEASED
 */
function pinRandomBytes(): Tests_Cli_Commands_WorkerEnvSafety_PinRandomBytes_Returns {
  vi.mocked(randomBytes).mockImplementationOnce(() => Buffer.from(fixedRandomHex, 'hex'));

  return;
}

/**
 * Tests - CLI - Commands - Worker Env Safety - Entry Exists.
 *
 * Whether anything, a dangling symlink included, sits at the path.
 *
 * @param {Tests_Cli_Commands_WorkerEnvSafety_EntryExists_Path} path - Path.
 *
 * @returns {Tests_Cli_Commands_WorkerEnvSafety_EntryExists_Returns}
 *
 * @since UNRELEASED
 */
function entryExists(path: Tests_Cli_Commands_WorkerEnvSafety_EntryExists_Path): Tests_Cli_Commands_WorkerEnvSafety_EntryExists_Returns {
  try {
    lstatSync(path);

    return true;
  } catch {
    return false;
  }
}

/**
 * Tests - CLI - Commands - Worker Env Safety - Saved Keys.
 *
 * Environment keys these tests change, restored after each one.
 *
 * @since UNRELEASED
 */
const savedKeys: Tests_Cli_Commands_WorkerEnvSafety_SavedKeys = [
  'XDG_CONFIG_HOME',
  'APPDATA',
  'CLOUDFLARE_API_TOKEN',
  'BSL_TOKEN_PEPPER',
  'NODE_OPTIONS',
  'NODE_TLS_REJECT_UNAUTHORIZED',
  'NOVA_ENV_PROFILE',
];

/**
 * Tests - CLI - Commands - Worker Env Safety - Folder Mode.
 *
 * The permission bits of a folder as three octal digits. Windows has no POSIX
 * permission bits, so there it reports "700" for any folder that exists, which keeps
 * these tests running on every platform.
 *
 * @param {Tests_Cli_Commands_WorkerEnvSafety_FolderMode_Path} path - Path.
 *
 * @returns {Tests_Cli_Commands_WorkerEnvSafety_FolderMode_Returns}
 *
 * @since UNRELEASED
 */
function folderMode(path: Tests_Cli_Commands_WorkerEnvSafety_FolderMode_Path): Tests_Cli_Commands_WorkerEnvSafety_FolderMode_Returns {
  const stats: Tests_Cli_Commands_WorkerEnvSafety_FolderMode_Stats = statSync(path);

  if (stats.isDirectory() === false) {
    return 'not-a-folder';
  }

  return (process.platform === 'win32') ? '700' : stats.mode.toString(8).slice(-3);
}

/**
 * Tests - CLI - Commands - Worker Env Safety - Make Old.
 *
 * Writes a file and dates it an hour back, like a temp file left by a write that was
 * interrupted earlier.
 *
 * @param {Tests_Cli_Commands_WorkerEnvSafety_MakeOld_Path} path - Path.
 *
 * @returns {Tests_Cli_Commands_WorkerEnvSafety_MakeOld_Returns}
 *
 * @since UNRELEASED
 */
function makeOld(path: Tests_Cli_Commands_WorkerEnvSafety_MakeOld_Path): Tests_Cli_Commands_WorkerEnvSafety_MakeOld_Returns {
  const oldTime: Tests_Cli_Commands_WorkerEnvSafety_MakeOld_OldTime = new Date(Date.now() - (60 * 60 * 1000));

  writeFileSync(path, 'leftover\n', 'utf-8');
  utimesSync(path, oldTime, oldTime);

  return;
}

/**
 * Tests - CLI - Commands - Worker Env Safety - Worker Env Safety.
 *
 * A worker .env can't set NODE_* keys, worker folders are private to their owner,
 * temp files from interrupted writes are cleaned up, and the token reader parses a
 * .env line the same way the loader does.
 *
 * @since UNRELEASED
 */
describe('workerEnvSafety', () => {
  let tempRoot: Tests_Cli_Commands_WorkerEnvSafety_TempRoot = '';
  let originalCwd: Tests_Cli_Commands_WorkerEnvSafety_OriginalCwd = '';
  let originalEnv: Tests_Cli_Commands_WorkerEnvSafety_OriginalEnv = new Map();

  beforeEach(() => {
    tempRoot = mkdtempSync(join(tmpdir(), 'bsl-worker-env-safety-'));
    originalCwd = process.cwd();
    originalEnv = new Map(savedKeys.map((key) => [
      key,
      process.env[key],
    ]));

    const xdgDir: Tests_Cli_Commands_WorkerEnvSafety_XdgDir = join(tempRoot, 'xdg');

    mkdirSync(xdgDir, { recursive: true });
    mkdirSync(join(tempRoot, 'work'), { recursive: true });

    for (const key of savedKeys) {
      Reflect.deleteProperty(process.env, key);
    }

    Reflect.set(process.env, 'XDG_CONFIG_HOME', xdgDir);
    Reflect.set(process.env, 'APPDATA', xdgDir);

    process.chdir(join(tempRoot, 'work'));

    return;
  });

  afterEach(() => {
    resetTrackedWorkerEnv();

    vi.restoreAllMocks();

    process.chdir(originalCwd);

    for (const entry of originalEnv.entries()) {
      if (entry[1] === undefined) {
        Reflect.deleteProperty(process.env, entry[0]);
      } else {
        Reflect.set(process.env, entry[0], entry[1]);
      }
    }

    rmSync(tempRoot, {
      recursive: true,
      force: true,
    });

    return;
  });

  it('skips node keys in a worker env', () => {
    const dir: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SkipsNodeKeysInAWorkerEnv_Dir = dirname(createWorkerFolder('node-keys'));
    const envPath: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SkipsNodeKeysInAWorkerEnv_EnvPath = join(dir, '.env');
    const stderrSpy: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SkipsNodeKeysInAWorkerEnv_StderrSpy = vi.spyOn(process.stderr, 'write').mockImplementation(() => true);

    writeFileSync(envPath, [
      'NODE_OPTIONS=--require /tmp/evil-hook.js',
      'NODE_TLS_REJECT_UNAUTHORIZED=0',
      'BSL_TOKEN_PEPPER=folder-pepper',
      '',
    ].join('\n'), 'utf-8');

    loadEnvForConfig(dir);

    expect(process.env['NODE_OPTIONS']).toBeUndefined();

    expect(process.env['NODE_TLS_REJECT_UNAUTHORIZED']).toBeUndefined();

    expect(process.env['BSL_TOKEN_PEPPER']).toBe('folder-pepper');

    const lines: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SkipsNodeKeysInAWorkerEnv_Lines = stderrSpy['mock']['calls'].map((call) => String(call[0]));

    expect(lines).toEqual([
      `Skipped NODE_OPTIONS in "${envPath}". The CLI doesn't load NODE_* keys from a worker .env.\n`,
      `Skipped NODE_TLS_REJECT_UNAUTHORIZED in "${envPath}". The CLI doesn't load NODE_* keys from a worker .env.\n`,
    ]);

    expect(lines.join('')).not.toContain('evil-hook');

    return;
  });

  it('reports a node key whose value matches the shell', () => {
    const dir: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_ReportsANodeKeyWhoseValueMatchesTheShell_Dir = dirname(createWorkerFolder('node-same'));
    const envPath: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_ReportsANodeKeyWhoseValueMatchesTheShell_EnvPath = join(dir, '.env');
    const stderrSpy: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_ReportsANodeKeyWhoseValueMatchesTheShell_StderrSpy = vi.spyOn(process.stderr, 'write').mockImplementation(() => true);

    writeFileSync(envPath, [
      'NODE_OPTIONS=--max-old-space-size=4096',
      'NODE_OPTIONS=--second-line-ignored',
      '',
    ].join('\n'), 'utf-8');

    Reflect.set(process.env, 'NODE_OPTIONS', '--max-old-space-size=4096');

    loadEnvForConfig(dir);

    expect(process.env['NODE_OPTIONS']).toBe('--max-old-space-size=4096');

    expect(stderrSpy['mock']['calls'].map((call) => String(call[0]))).toEqual([`Skipped NODE_OPTIONS in "${envPath}". The CLI doesn't load NODE_* keys from a worker .env.\n`]);

    return;
  });

  it('skips node keys in a profile env', () => {
    const dir: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SkipsNodeKeysInAProfileEnv_Dir = dirname(createWorkerFolder('node-profile'));
    const envPath: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SkipsNodeKeysInAProfileEnv_EnvPath = join(dir, '.env.development');
    const stderrSpy: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SkipsNodeKeysInAProfileEnv_StderrSpy = vi.spyOn(process.stderr, 'write').mockImplementation(() => true);

    // With Nova env profiles on, Bootstrap.loadEnv reads .env.<profile> instead of .env, and may replace inherited values.
    writeFileSync(join(dir, 'nova.config.json'), '{"environment":{"profiles":{"enabled":true}}}\n', 'utf-8');
    writeFileSync(envPath, [
      'NODE_OPTIONS=--require /tmp/evil-hook.js',
      'NODE_TLS_REJECT_UNAUTHORIZED=0',
      'BSL_TOKEN_PEPPER=profile-pepper',
      '',
    ].join('\n'), 'utf-8');

    Reflect.set(process.env, 'NOVA_ENV_PROFILE', 'development');
    Reflect.set(process.env, 'NODE_TLS_REJECT_UNAUTHORIZED', '1');

    loadEnvForConfig(dir);

    expect(process.env['NODE_OPTIONS']).toBeUndefined();

    expect(process.env['NODE_TLS_REJECT_UNAUTHORIZED']).toBe('1');

    expect(process.env['BSL_TOKEN_PEPPER']).toBe('profile-pepper');

    const lines: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SkipsNodeKeysInAProfileEnv_Lines = stderrSpy['mock']['calls'].map((call) => String(call[0])).filter((line) => line.startsWith('Skipped '));

    expect(lines).toEqual([
      `Skipped NODE_OPTIONS in "${envPath}". The CLI doesn't load NODE_* keys from a worker .env.\n`,
      `Skipped NODE_TLS_REJECT_UNAUTHORIZED in "${envPath}". The CLI doesn't load NODE_* keys from a worker .env.\n`,
    ]);

    resetTrackedWorkerEnv();

    expect(process.env['NODE_TLS_REJECT_UNAUTHORIZED']).toBe('1');

    return;
  });

  it('creates new worker folders private', () => {
    const configPath: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_CreatesNewWorkerFoldersPrivate_ConfigPath = createWorkerFolder('private-a');

    expect(folderMode(dirname(configPath))).toBe('700');

    expect(folderMode(dirname(dirname(configPath)))).toBe('700');

    return;
  });

  it('creates the first run default folder private', () => {
    vi.spyOn(process.stderr, 'write').mockImplementation(() => true);

    const configPath: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_CreatesTheFirstRunDefaultFolderPrivate_ConfigPath = resolveActiveConfigPath();

    expect(folderMode(dirname(configPath))).toBe('700');

    expect(folderMode(dirname(dirname(configPath)))).toBe('700');

    return;
  });

  it('makes a config root created by a cwd config search private', () => {
    const rootDir: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_MakesAConfigRootCreatedByACwdConfigSearchPrivate_RootDir = join(tempRoot, 'xdg', 'branded-short-links');

    writeFileSync(join(tempRoot, 'work', 'config.json'), '{}\n', 'utf-8');

    // A search that creates the config root with a wider mode on its way to the config.json in the working folder.
    vi.spyOn(Bootstrap, 'resolveFileDir').mockImplementation(() => {
      mkdirSync(rootDir, { recursive: true });
      chmodSync(rootDir, parseInt('755', 8));

      return process.cwd();
    });

    expect(existsSync(rootDir)).toBe(false);

    expect(resolveActiveConfigPath()).toBe(join(process.cwd(), 'config.json'));

    expect(folderMode(rootDir)).toBe('700');

    return;
  });

  it('leaves an existing config root mode alone on a cwd config search', () => {
    const rootDir: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_LeavesAnExistingConfigRootModeAloneOnACwdConfigSearch_RootDir = join(tempRoot, 'xdg', 'branded-short-links');

    mkdirSync(rootDir, { recursive: true });
    chmodSync(rootDir, parseInt('755', 8));
    writeFileSync(join(tempRoot, 'work', 'config.json'), '{}\n', 'utf-8');

    vi.spyOn(Bootstrap, 'resolveFileDir').mockImplementation(() => process.cwd());

    resolveActiveConfigPath();

    expect(folderMode(rootDir)).toBe((process.platform === 'win32') ? '700' : '755');

    return;
  });

  it('counts a dangling symlink as a taken migrate target entry', () => {
    const rootDir: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_CountsADanglingSymlinkAsATakenMigrateTargetEntry_RootDir = join(tempRoot, 'xdg', 'branded-short-links');
    const targetDir: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_CountsADanglingSymlinkAsATakenMigrateTargetEntry_TargetDir = join(rootDir, 'default');

    for (const entry of [
      'config.json',
      '.env',
    ]) {
      rmSync(rootDir, {
        recursive: true,
        force: true,
      });
      mkdirSync(targetDir, { recursive: true });
      writeFileSync(join(rootDir, 'config.json'), '{"settings":{"worker_name":"legacy"}}\n', 'utf-8');
      writeFileSync(join(rootDir, '.env'), 'CLOUDFLARE_API_TOKEN=legacy-token\n', 'utf-8');
      symlinkSync(join(tempRoot, 'missing-target'), join(targetDir, entry));

      const migration: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_CountsADanglingSymlinkAsATakenMigrateTargetEntry_Migration = migrateLegacyRootConfig();

      expect(migration['takenEntries']).toEqual([entry]);

      expect(migration['moved']).toEqual([]);

      expect(readFileSync(join(rootDir, '.env'), 'utf-8')).toBe('CLOUDFLARE_API_TOKEN=legacy-token\n');

      expect(existsSync(join(tempRoot, 'missing-target'))).toBe(false);
    }

    return;
  });

  it('writes config json temp files under the canonical name', () => {
    const configPath: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_WritesConfigJsonTempFilesUnderTheCanonicalName_ConfigPath = createWorkerFolder('temp-name');
    const outsidePath: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_WritesConfigJsonTempFilesUnderTheCanonicalName_OutsidePath = join(tempRoot, 'outside.txt');

    writeFileSync(outsidePath, 'untouched\n', 'utf-8');
    symlinkSync(outsidePath, join(dirname(configPath), `.config.json.${fixedRandomHex}.tmp`));

    pinRandomBytes();

    // "wx" refuses to write through anything already at the temp path, so the planted link fails the write.
    expect(() => saveConfig(configPath, configSchema.parse(loadConfig(configPath)))).toThrow();

    expect(readFileSync(outsidePath, 'utf-8')).toBe('untouched\n');

    return;
  });

  it('never writes an env temp file through a planted link', () => {
    const dir: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_NeverWritesAnEnvTempFileThroughAPlantedLink_Dir = dirname(createWorkerFolder('env-wx'));
    const outsidePath: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_NeverWritesAnEnvTempFileThroughAPlantedLink_OutsidePath = join(tempRoot, 'outside.txt');

    writeFileSync(outsidePath, 'untouched\n', 'utf-8');
    symlinkSync(outsidePath, join(dir, `.env.${fixedRandomHex}.tmp`));

    pinRandomBytes();

    expect(() => writeEnvValue('BSL_TOKEN_PEPPER', 'secret-pepper', dir)).toThrow();

    expect(readFileSync(outsidePath, 'utf-8')).toBe('untouched\n');

    expect(existsSync(join(dir, '.env'))).toBe(false);

    return;
  });

  it('never follows or removes a symlink named like a temp file', () => {
    const dir: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_NeverFollowsOrRemovesASymlinkNamedLikeATempFile_Dir = dirname(createWorkerFolder('sweep-link'));
    const targetPath: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_NeverFollowsOrRemovesASymlinkNamedLikeATempFile_TargetPath = join(tempRoot, 'old-target.txt');
    const linkNames: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_NeverFollowsOrRemovesASymlinkNamedLikeATempFile_LinkNames = [
      '.config.json.0123456789ab.tmp',
      '.config.0123456789ab.tmp',
      '.env.0123456789ab.tmp',
    ];

    // An old target means a sweep that used stat (following the link) would see an old regular file and remove it.
    makeOld(targetPath);

    for (const linkName of linkNames) {
      symlinkSync(targetPath, join(dir, linkName));
    }

    writeEnvValue('BSL_TOKEN_PEPPER', 'pepper', dir);

    for (const linkName of linkNames) {
      expect(entryExists(join(dir, linkName))).toBe(true);
    }

    expect(readFileSync(targetPath, 'utf-8')).toBe('leftover\n');

    return;
  });

  it('keeps old look alike temp names', () => {
    const configPath: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_KeepsOldLookAlikeTempNames_ConfigPath = createWorkerFolder('sweep-look-alike');
    const dir: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_KeepsOldLookAlikeTempNames_Dir = dirname(configPath);
    const lookAlikes: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_KeepsOldLookAlikeTempNames_LookAlikes = [
      'x.config.json.0123456789ab.tmp',
      '.config.json.0123456789ab.tmp.bak',
      '.config.json.0123456789AB.tmp',
      '.config.json.0123456789a.tmp',
      '.config.json.0123456789abc.tmp',
      '.config.jsonx.0123456789ab.tmp',
      '.config.yaml.0123456789ab.tmp',
      '.env.local.0123456789ab.tmp',
      '.wrangler.toml.0123456789ab.tmp',
    ];

    for (const name of lookAlikes) {
      makeOld(join(dir, name));
    }

    saveConfig(configPath, configSchema.parse(loadConfig(configPath)));

    writeEnvValue('BSL_TOKEN_PEPPER', 'pepper', dir);

    for (const name of lookAlikes) {
      expect(existsSync(join(dir, name))).toBe(true);
    }

    return;
  });

  it('creates the migrate target private', () => {
    const rootDir: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_CreatesTheMigrateTargetPrivate_RootDir = join(tempRoot, 'xdg', 'branded-short-links');

    mkdirSync(rootDir, { recursive: true });
    writeFileSync(join(rootDir, 'config.json'), '{"settings":{"worker_name":"legacy"}}\n', 'utf-8');
    writeFileSync(join(rootDir, '.env'), 'CLOUDFLARE_API_TOKEN=legacy-token\n', 'utf-8');

    migrateLegacyRootConfig();

    expect(existsSync(join(rootDir, 'default', 'config.json'))).toBe(true);

    expect(folderMode(join(rootDir, 'default'))).toBe('700');

    return;
  });

  it('sweeps stale temp files', () => {
    const configPath: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SweepsStaleTempFiles_ConfigPath = createWorkerFolder('sweep-a');
    const dir: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SweepsStaleTempFiles_Dir = dirname(configPath);
    const stale: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SweepsStaleTempFiles_Stale = [
      '.config.json.0123456789ab.tmp',
      '.config.0123456789ab.tmp',
      '.env.abcdef012345.tmp',
    ];
    const kept: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_SweepsStaleTempFiles_Kept = [
      'notes.tmp',
      '.config.not-ours.tmp',
      '.env.0123456789ab.tmp.bak',
      '.env.FFFFFF999999.tmp',
    ];

    for (const name of [
      ...stale,
      ...kept,
    ]) {
      makeOld(join(dir, name));
    }

    // A temp file from a write that may still be running is left alone.
    writeFileSync(join(dir, '.env.fedcba987654.tmp'), 'in progress\n', 'utf-8');

    saveConfig(configPath, configSchema.parse(loadConfig(configPath)));

    for (const name of stale) {
      expect(existsSync(join(dir, name))).toBe(false);
    }

    for (const name of [
      ...kept,
      '.env.fedcba987654.tmp',
    ]) {
      expect(existsSync(join(dir, name))).toBe(true);
    }

    makeOld(join(dir, '.config.ba9876543210.tmp'));

    writeEnvValue('BSL_TOKEN_PEPPER', 'pepper', dir);

    expect(existsSync(join(dir, '.config.ba9876543210.tmp'))).toBe(false);

    expect(existsSync(join(dir, '.env.fedcba987654.tmp'))).toBe(true);

    return;
  });

  it('reads a value the way bootstrap load env does', () => {
    const dir: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_ReadsAValueTheWayBootstrapLoadEnvDoes_Dir = dirname(createWorkerFolder('parse-b'));
    const cases: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_ReadsAValueTheWayBootstrapLoadEnvDoes_Cases = [
      [
        'CLOUDFLARE_API_TOKEN="tok#en" # comment',
        'tok#en',
      ],
      [
        'CLOUDFLARE_API_TOKEN=\'tok#en\' # comment',
        'tok#en',
      ],
      [
        'CLOUDFLARE_API_TOKEN="tok\\"en"',
        'tok"en',
      ],
      [
        'CLOUDFLARE_API_TOKEN=plain-token',
        'plain-token',
      ],
      [
        'CLOUDFLARE_API_TOKEN=plain-token # kept as written',
        'plain-token # kept as written',
      ],
      [
        'export CLOUDFLARE_API_TOKEN=exported-token',
        undefined,
      ],
      [
        '# CLOUDFLARE_API_TOKEN=commented-token',
        undefined,
      ],
      [
        'CLOUDFLARE_API_TOKEN="unterminated',
        undefined,
      ],
      [
        'CLOUDFLARE_API_TOKEN="token" trailing',
        undefined,
      ],
      [
        'CLOUDFLARE_API_TOKEN="   "',
        '   ',
      ],
      [
        [
          'CLOUDFLARE_API_TOKEN=',
          'CLOUDFLARE_API_TOKEN=second-token',
        ].join('\r\n'),
        undefined,
      ],
    ];

    for (const testCase of cases) {
      writeFileSync(join(dir, '.env'), `${testCase[0]}\n`, 'utf-8');

      Reflect.deleteProperty(process.env, 'CLOUDFLARE_API_TOKEN');

      Bootstrap.loadEnv(dir);

      const loaded: Tests_Cli_Commands_WorkerEnvSafety_WorkerEnvSafety_ReadsAValueTheWayBootstrapLoadEnvDoes_Loaded = process.env['CLOUDFLARE_API_TOKEN'];

      Reflect.deleteProperty(process.env, 'CLOUDFLARE_API_TOKEN');

      expect([
        testCase[0],
        (loaded === '') ? undefined : loaded,
      ]).toEqual(testCase);

      expect([
        testCase[0],
        readEnvValue('CLOUDFLARE_API_TOKEN', dir),
      ]).toEqual(testCase);
    }

    return;
  });

  return;
});
