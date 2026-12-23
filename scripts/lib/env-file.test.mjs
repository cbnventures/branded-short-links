import {
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';

import {
  buildWranglerDevEnv,
  buildWranglerEnv,
  readAccountIdBesideConfig,
  readTokenBesideConfig,
} from './env-file.mjs';

/**
 * Lib - Env File - Env File.
 *
 * The token for a chosen config.json comes only from the .env beside it, then
 * the shell, never from the working directory or another folder's .env.
 *
 * @since UNRELEASED
 */
describe('Env file', () => {
  let tempRoot = '';

  beforeEach(() => {
    tempRoot = mkdtempSync(join(tmpdir(), 'bsl-env-file-test-'));

    return;
  });

  afterEach(() => {
    rmSync(tempRoot, {
      recursive: true,
      force: true,
    });

    return;
  });

  it('reads the token from the env beside config.json', () => {
    const workerDir = join(tempRoot, 'worker');

    mkdirSync(workerDir, { recursive: true });
    writeFileSync(join(workerDir, '.env'), 'CLOUDFLARE_API_TOKEN="worker-token"\n', 'utf-8');

    expect(readTokenBesideConfig(join(workerDir, 'config.json'), { CLOUDFLARE_API_TOKEN: 'shell-token' })).toBe('worker-token');

    return;
  });

  it('falls back to the shell and ignores other env files', () => {
    const workerDir = join(tempRoot, 'worker');

    mkdirSync(workerDir, { recursive: true });
    writeFileSync(join(tempRoot, '.env'), 'CLOUDFLARE_API_TOKEN=other-token\n', 'utf-8');

    expect(readTokenBesideConfig(join(workerDir, 'config.json'), { CLOUDFLARE_API_TOKEN: 'shell-token' })).toBe('shell-token');

    expect(readTokenBesideConfig(join(workerDir, 'config.json'), {})).toBeUndefined();

    return;
  });

  it('reads the account ID from the env beside config.json, then the shell', () => {
    const workerDir = join(tempRoot, 'worker');

    mkdirSync(workerDir, { recursive: true });
    writeFileSync(join(tempRoot, '.env'), 'CLOUDFLARE_ACCOUNT_ID=other-account\n', 'utf-8');

    expect(readAccountIdBesideConfig(join(workerDir, 'config.json'), { CLOUDFLARE_ACCOUNT_ID: 'shell-account' })).toBe('shell-account');

    writeFileSync(join(workerDir, '.env'), 'CLOUDFLARE_ACCOUNT_ID=worker-account\n', 'utf-8');

    expect(readAccountIdBesideConfig(join(workerDir, 'config.json'), { CLOUDFLARE_ACCOUNT_ID: 'shell-account' })).toBe('worker-account');

    expect(readAccountIdBesideConfig(join(tempRoot, 'missing', 'config.json'), {})).toBeUndefined();

    return;
  });

  it('skips commented and look-alike keys before the real token line', () => {
    const workerDir = join(tempRoot, 'worker');

    mkdirSync(workerDir, { recursive: true });
    writeFileSync(join(workerDir, '.env'), [
      '# CLOUDFLARE_API_TOKEN=old',
      'OLD_CLOUDFLARE_API_TOKEN=stale',
      'CLOUDFLARE_API_TOKEN=real-token',
      '',
    ].join('\r\n'), 'utf-8');

    expect(readTokenBesideConfig(join(workerDir, 'config.json'), {})).toBe('real-token');

    return;
  });

  it('gives Wrangler the worker token instead of an exported shell token', () => {
    const workerDir = join(tempRoot, 'worker');
    const shellEnv = {
      CLOUDFLARE_API_TOKEN: 'shell-token',
      PATH: '/usr/bin',
    };

    mkdirSync(workerDir, { recursive: true });
    writeFileSync(join(workerDir, '.env'), 'CLOUDFLARE_API_TOKEN=worker-token\n', 'utf-8');

    const wranglerEnv = buildWranglerEnv(shellEnv, readTokenBesideConfig(join(workerDir, 'config.json'), shellEnv));

    expect(wranglerEnv['CLOUDFLARE_API_TOKEN']).toBe('worker-token');

    expect(wranglerEnv['PATH']).toBe('/usr/bin');

    expect(shellEnv['CLOUDFLARE_API_TOKEN']).toBe('shell-token');

    return;
  });

  it('gives Wrangler the account ID so it never has to look up memberships', () => {
    const shellEnv = {
      CLOUDFLARE_ACCOUNT_ID: 'shell-account',
      PATH: '/usr/bin',
    };
    const wranglerEnv = buildWranglerEnv(shellEnv, 'worker-token', 'worker-account');

    expect(wranglerEnv['CLOUDFLARE_ACCOUNT_ID']).toBe('worker-account');

    expect(wranglerEnv['CLOUDFLARE_API_TOKEN']).toBe('worker-token');

    expect(shellEnv['CLOUDFLARE_ACCOUNT_ID']).toBe('shell-account');

    expect(buildWranglerEnv(shellEnv, 'worker-token')['CLOUDFLARE_ACCOUNT_ID']).toBe('shell-account');

    return;
  });

  it('sets the token and account ID only when they have a value', () => {
    const shellEnv = {
      CLOUDFLARE_ACCOUNT_ID: 'shell-account',
      PATH: '/usr/bin',
    };
    const shellEnvBefore = { ...shellEnv };
    const wranglerEnv = buildWranglerEnv(shellEnv, '', '');

    expect(wranglerEnv).toStrictEqual(shellEnvBefore);

    expect('CLOUDFLARE_API_TOKEN' in wranglerEnv).toBe(false);

    expect(buildWranglerEnv({ PATH: '/usr/bin' }, undefined, '')).toStrictEqual({ PATH: '/usr/bin' });

    expect(shellEnv).toStrictEqual(shellEnvBefore);

    return;
  });

  it('keeps wrangler dev from binding the worker env into the local Worker', () => {
    const shellEnv = { PATH: '/usr/bin' };
    const devEnv = buildWranglerDevEnv(shellEnv, 'worker-token');

    expect(devEnv['CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV']).toBe('false');

    expect(devEnv['CLOUDFLARE_API_TOKEN']).toBe('worker-token');

    expect(devEnv['PATH']).toBe('/usr/bin');

    expect(shellEnv).toStrictEqual({ PATH: '/usr/bin' });

    expect(buildWranglerDevEnv({ CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV: 'true' }, undefined)['CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV']).toBe('false');

    return;
  });

  it('copies the env unchanged when no token was found', () => {
    const shellEnv = { PATH: '/usr/bin' };
    const wranglerEnv = buildWranglerEnv(shellEnv, undefined);

    expect(wranglerEnv).toStrictEqual({ PATH: '/usr/bin' });

    expect(wranglerEnv).not.toBe(shellEnv);

    expect('CLOUDFLARE_API_TOKEN' in wranglerEnv).toBe(false);

    return;
  });

  it('reads the token line the same way Bootstrap.loadEnv does', () => {
    const workerDir = join(tempRoot, 'worker');
    const cases = [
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
        '  CLOUDFLARE_API_TOKEN=plain-token',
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

    mkdirSync(workerDir, { recursive: true });

    for (const testCase of cases) {
      writeFileSync(join(workerDir, '.env'), `${testCase[0]}\n`, 'utf-8');

      expect([
        testCase[0],
        readTokenBesideConfig(join(workerDir, 'config.json'), {}),
      ]).toEqual(testCase);
    }

    return;
  });

  return;
});
