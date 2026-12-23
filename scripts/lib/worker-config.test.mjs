import {
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { Bootstrap } from '@cbnventures/nova/toolkit';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';

import { workerFolderNameRule } from '../../packages/branded-short-links/src/lib/item.js';
import {
  chooseAccountId,
  findConfigPaths,
  getRouteLines,
  parseConfigArgs,
  selectConfigPath,
  WORKER_FOLDER_NAME_RULE,
} from './worker-config.mjs';

/**
 * Lib - Worker Config - Worker Config.
 *
 * The dev scripts pick config.json the way the CLI does: --config, then
 * --worker, then the working directory, project root, shared folder, and
 * worker folders in that order.
 *
 * @since UNRELEASED
 */
describe('Worker config', () => {
  const appName = 'branded-short-links';

  let tempRoot = '';
  let configRoot = '';
  let workDir = '';
  let originalCwd = '';
  let originalXdg = /** @type {string | undefined} */ (undefined);
  let originalAppData = /** @type {string | undefined} */ (undefined);

  /**
   * Lib - Worker Config - Make Worker.
   *
   * Creates a worker folder with an empty config.json so selection has
   * something real on disk to find.
   *
   * @param {string} name - Name.
   *
   * @returns {string}
   *
   * @since UNRELEASED
   */
  const makeWorker = (name) => {
    const folderDir = join(configRoot, name);

    mkdirSync(folderDir, { recursive: true });
    writeFileSync(join(folderDir, 'config.json'), '{}', 'utf-8');

    return join(folderDir, 'config.json');
  };

  beforeEach(() => {
    originalCwd = process.cwd();
    originalXdg = process.env['XDG_CONFIG_HOME'];
    originalAppData = process.env['APPDATA'];

    tempRoot = realpathSync(mkdtempSync(join(tmpdir(), 'bsl-worker-config-test-')));
    configRoot = join(tempRoot, 'xdg-config', appName);
    workDir = join(tempRoot, 'work');

    mkdirSync(workDir, { recursive: true });

    Reflect.set(process.env, 'XDG_CONFIG_HOME', join(tempRoot, 'xdg-config'));
    Reflect.set(process.env, 'APPDATA', join(tempRoot, 'xdg-config'));

    process.chdir(workDir);

    return;
  });

  afterEach(() => {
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

    rmSync(tempRoot, {
      recursive: true,
      force: true,
    });

    return;
  });

  it('reads --worker, -w, --config, and -c in both spellings', () => {
    expect(parseConfigArgs([
      '--worker',
      'alpha',
    ])).toEqual({ worker: 'alpha' });

    expect(parseConfigArgs([
      '-w',
      'beta',
    ])).toEqual({ worker: 'beta' });

    expect(parseConfigArgs([
      '--worker=gamma',
      '--config=/tmp/x.json',
    ])).toEqual({
      worker: 'gamma',
      config: '/tmp/x.json',
    });

    expect(parseConfigArgs([
      '-c',
      'here.json',
    ])).toEqual({ config: 'here.json' });

    expect(parseConfigArgs([])).toEqual({});

    expect(() => parseConfigArgs(['--worker'])).toThrow('"--worker" needs a value.');

    expect(() => parseConfigArgs(['--bogus'])).toThrow('Unknown option "--bogus".');

    return;
  });

  it('finds worker folders after the working directory and shared folder', () => {
    const betaPath = makeWorker('beta');
    const alphaPath = makeWorker('alpha');

    mkdirSync(join(configRoot, 'empty'), { recursive: true });

    expect(findConfigPaths(Bootstrap, appName)).toEqual([
      alphaPath,
      betaPath,
    ]);

    writeFileSync(join(workDir, 'config.json'), '{}', 'utf-8');
    writeFileSync(join(configRoot, 'config.json'), '{}', 'utf-8');

    expect(findConfigPaths(Bootstrap, appName)).toEqual([
      join(workDir, 'config.json'),
      join(configRoot, 'config.json'),
      alphaPath,
      betaPath,
    ]);

    return;
  });

  it('selects by --config, then --worker, then the first found', () => {
    const alphaPath = makeWorker('alpha');
    const betaPath = makeWorker('beta');
    const customPath = join(workDir, 'custom.json');

    writeFileSync(customPath, '{}', 'utf-8');

    expect(selectConfigPath(Bootstrap, appName, {})).toBe(alphaPath);

    expect(selectConfigPath(Bootstrap, appName, { worker: 'beta' })).toBe(betaPath);

    expect(selectConfigPath(Bootstrap, appName, {
      worker: 'beta',
      config: 'custom.json',
    })).toBe(customPath);

    return;
  });

  it('explains a bad or missing worker folder in plain words', () => {
    makeWorker('alpha');

    expect(() => selectConfigPath(Bootstrap, appName, { worker: 'Bad Name' })).toThrow(`Invalid worker folder name "Bad Name". ${WORKER_FOLDER_NAME_RULE}`);

    expect(() => selectConfigPath(Bootstrap, appName, { worker: 'missing' })).toThrow('Worker folder "missing" does not exist. Run "npx branded-short-links worker list".');

    expect(() => selectConfigPath(Bootstrap, appName, { config: 'nope.json' })).toThrow(`No config.json at "${join(workDir, 'nope.json')}".`);

    return;
  });

  it('returns undefined when no config.json exists anywhere', () => {
    expect(selectConfigPath(Bootstrap, appName, {})).toBeUndefined();

    return;
  });

  it('uses the same folder name rule as the CLI', () => {
    expect(WORKER_FOLDER_NAME_RULE).toBe(workerFolderNameRule);

    return;
  });

  return;
});

/**
 * Lib - Worker Config - Workers Dev.
 *
 * Without a base domain the dev scripts use the Worker's workers.dev address and
 * pick the account the way the CLI does.
 *
 * @since UNRELEASED
 */
describe('Workers dev', () => {
  it('writes custom domain routes only when a base domain is set', () => {
    expect(getRouteLines('example.com')).toEqual([
      'workers_dev = false',
      'routes = [',
      '  { pattern = "example.com", custom_domain = true },',
      '  { pattern = "www.example.com", custom_domain = true },',
      ']',
    ]);

    expect(getRouteLines('go.example.com')).toEqual([
      'workers_dev = false',
      'routes = [',
      '  { pattern = "go.example.com", custom_domain = true },',
      ']',
    ]);

    expect(getRouteLines(undefined)).toEqual(['workers_dev = true']);

    expect(getRouteLines('')).toEqual(['workers_dev = true']);

    return;
  });

  it('picks the named account, else the only one, else explains how to choose', () => {
    const accounts = [
      {
        id: '1111111111111111111111111111aaaa',
        name: 'Personal',
      },
      {
        id: '2222222222222222222222222222bbbb',
        name: 'Company',
      },
    ];

    expect(chooseAccountId(accounts, '2222222222222222222222222222bbbb')).toBe('2222222222222222222222222222bbbb');

    expect(chooseAccountId(accounts.slice(0, 1), undefined)).toBe('1111111111111111111111111111aaaa');

    expect(() => chooseAccountId(accounts.slice(0, 1), '9999999999999999999999999999cccc')).toThrow('CLOUDFLARE_ACCOUNT_ID ending in "cccc" is not an account this API token can reach.');

    expect(() => chooseAccountId(accounts, 'not-an-id')).toThrow('CLOUDFLARE_ACCOUNT_ID in the .env beside config.json or the environment is not a valid account ID.');

    expect(() => chooseAccountId(accounts, undefined)).toThrow('This API token can reach more than one Cloudflare account. Set CLOUDFLARE_ACCOUNT_ID in the .env beside config.json or the environment.');

    expect(() => chooseAccountId([], undefined)).toThrow('This API token can\'t reach any Cloudflare account. Give it access to the account that should run the Worker at https://dash.cloudflare.com/profile/api-tokens, or create an account API token under Manage account > Account API tokens.');

    return;
  });

  return;
});
