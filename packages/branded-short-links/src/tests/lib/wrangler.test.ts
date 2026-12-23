import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Runner } from '../../lib/wrangler.js';

import type {
  Tests_Lib_Wrangler_Database,
  Tests_Lib_Wrangler_NodeChildProcess_Original,
  Tests_Lib_Wrangler_Runner_ApplyMigrationsPassesTheTokenToWranglerOnlyAndDropsThePepper_Env,
  Tests_Lib_Wrangler_Runner_ApplyMigrationsRunsWranglerInTheTemporaryFolder_Args,
  Tests_Lib_Wrangler_Runner_ApplyMigrationsRunsWranglerInTheTemporaryFolder_Cwd,
  Tests_Lib_Wrangler_Runner_ApplyMigrationsRunsWranglerInTheTemporaryFolder_EnvFileExisted,
  Tests_Lib_Wrangler_Runner_ApplyMigrationsRunsWranglerInTheTemporaryFolder_LastCall,
  Tests_Lib_Wrangler_Runner_ApplyMigrationsRunsWranglerInTheTemporaryFolder_Result,
  Tests_Lib_Wrangler_Runner_ApplyMigrationsRunsWranglerInTheTemporaryFolder_TomlPath,
  Tests_Lib_Wrangler_Runner_DeployDropsThePepperEvenWithoutAToken_Env,
  Tests_Lib_Wrangler_Runner_DeployGivesWranglerTheAccountIDWithoutChangingProcessEnv_Env,
  Tests_Lib_Wrangler_Runner_DeployPassesTheTokenToWranglerOnlyAndDropsThePepper_Env,
  Tests_Lib_Wrangler_Runner_DeployRunsWranglerInTheFolderThatHoldsWranglerToml_Options,
  Tests_Lib_Wrangler_Runner_EnvBefore,
  Tests_Lib_Wrangler_Runner_OriginalPepper,
  Tests_Lib_Wrangler_Runner_OriginalToken,
  Tests_Lib_Wrangler_SpawnEnv_LastCall,
  Tests_Lib_Wrangler_SpawnEnv_Options,
  Tests_Lib_Wrangler_SpawnEnv_Returns,
  Tests_Lib_Wrangler_SpawnOptions_LastCall,
  Tests_Lib_Wrangler_SpawnOptions_Returns,
} from '../../types/tests/lib/wrangler.test.d.ts';

vi.mock('node:child_process', async (importOriginal) => {
  const original: Tests_Lib_Wrangler_NodeChildProcess_Original = await importOriginal();

  return {
    ...original,
    spawnSync: vi.fn(() => ({ status: 0 })),
  };
});

/**
 * Tests - Lib - Wrangler - Database.
 *
 * A D1 database to migrate, with made-up names and ids.
 *
 * @since UNRELEASED
 */
const database: Tests_Lib_Wrangler_Database = {
  binding: 'BSL_DB',
  name: 'bsl-test',
  id: '00000000-0000-0000-0000-000000000000',
  migrationsDir: '/tmp/bsl-test-migrations',
};

/**
 * Tests - Lib - Wrangler - Spawn Env.
 *
 * Returns the env handed to the last Wrangler spawn.
 *
 * @returns {Tests_Lib_Wrangler_SpawnEnv_Returns}
 *
 * @since UNRELEASED
 */
function spawnEnv(): Tests_Lib_Wrangler_SpawnEnv_Returns {
  const lastCall: Tests_Lib_Wrangler_SpawnEnv_LastCall = vi.mocked(spawnSync)['mock']['lastCall'];

  if (lastCall === undefined) {
    return undefined;
  }

  const options: Tests_Lib_Wrangler_SpawnEnv_Options = lastCall[2];

  if (options === undefined || options === null) {
    return undefined;
  }

  return options['env'];
}

/**
 * Tests - Lib - Wrangler - Spawn Options.
 *
 * Returns the options handed to the last Wrangler spawn.
 *
 * @returns {Tests_Lib_Wrangler_SpawnOptions_Returns}
 *
 * @since UNRELEASED
 */
function spawnOptions(): Tests_Lib_Wrangler_SpawnOptions_Returns {
  const lastCall: Tests_Lib_Wrangler_SpawnOptions_LastCall = vi.mocked(spawnSync)['mock']['lastCall'];

  if (lastCall === undefined) {
    return undefined;
  }

  return lastCall[2] ?? undefined;
}

/**
 * Tests - Lib - Wrangler - Runner.
 *
 * Wrangler gets the chosen folder's token in its own env only: the CLI's
 * process.env stays untouched and the token pepper never reaches Wrangler.
 *
 * @since UNRELEASED
 */
describe('Runner', () => {
  let originalToken: Tests_Lib_Wrangler_Runner_OriginalToken = undefined;
  let originalPepper: Tests_Lib_Wrangler_Runner_OriginalPepper = undefined;
  let envBefore: Tests_Lib_Wrangler_Runner_EnvBefore = {};

  beforeEach(() => {
    originalToken = process.env['CLOUDFLARE_API_TOKEN'];
    originalPepper = process.env['BSL_TOKEN_PEPPER'];

    Reflect.deleteProperty(process.env, 'CLOUDFLARE_API_TOKEN');

    Reflect.set(process.env, 'BSL_TOKEN_PEPPER', 'pepper-from-another-folder');

    envBefore = { ...process.env };

    vi.mocked(spawnSync).mockClear();

    return;
  });

  afterEach(() => {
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

    return;
  });

  it('deploy passes the token to Wrangler only and drops the pepper', () => {
    expect(Runner.deploy('/tmp/bsl-test/wrangler.toml', 'folder-token')).toBe(true);

    const env: Tests_Lib_Wrangler_Runner_DeployPassesTheTokenToWranglerOnlyAndDropsThePepper_Env = spawnEnv();

    expect(env).toHaveProperty('CLOUDFLARE_API_TOKEN', 'folder-token');

    expect(env).not.toHaveProperty('BSL_TOKEN_PEPPER');

    expect(process.env).toEqual(envBefore);

    return;
  });

  it('deploy gives Wrangler the account ID without changing process env', () => {
    Runner.deploy('/tmp/bsl-test/wrangler.toml', 'folder-token', 'account-1');

    const env: Tests_Lib_Wrangler_Runner_DeployGivesWranglerTheAccountIDWithoutChangingProcessEnv_Env = spawnEnv();

    expect(env).toHaveProperty('CLOUDFLARE_ACCOUNT_ID', 'account-1');

    expect(process.env).toEqual(envBefore);

    return;
  });

  it('deploy drops the pepper even without a token', () => {
    Runner.deploy('/tmp/bsl-test/wrangler.toml', undefined);

    const env: Tests_Lib_Wrangler_Runner_DeployDropsThePepperEvenWithoutAToken_Env = spawnEnv();

    expect(env).toBeDefined();

    expect(env).not.toHaveProperty('BSL_TOKEN_PEPPER');

    expect(env).not.toHaveProperty('CLOUDFLARE_API_TOKEN');

    expect(process.env).toEqual(envBefore);

    return;
  });

  it('deploy runs Wrangler in the folder that holds wrangler.toml', () => {
    Runner.deploy('/tmp/bsl-test/wrangler.toml', 'folder-token');

    const options: Tests_Lib_Wrangler_Runner_DeployRunsWranglerInTheFolderThatHoldsWranglerToml_Options = spawnOptions();

    expect(options).toHaveProperty('cwd', '/tmp/bsl-test');

    return;
  });

  it('applyMigrations runs Wrangler in the temporary folder', () => {
    let envFileExisted: Tests_Lib_Wrangler_Runner_ApplyMigrationsRunsWranglerInTheTemporaryFolder_EnvFileExisted = true;

    vi.mocked(spawnSync).mockImplementationOnce((_command, _args, options) => {
      const cwd: Tests_Lib_Wrangler_Runner_ApplyMigrationsRunsWranglerInTheTemporaryFolder_Cwd = (
        options !== undefined
        && options !== null
        && typeof options['cwd'] === 'string'
      ) ? options['cwd'] : '';

      envFileExisted = existsSync(join(cwd, '.env'));

      return { status: 0 } as Tests_Lib_Wrangler_Runner_ApplyMigrationsRunsWranglerInTheTemporaryFolder_Result;
    });

    Runner.applyMigrations('account-id', database, 'folder-token');

    const lastCall: Tests_Lib_Wrangler_Runner_ApplyMigrationsRunsWranglerInTheTemporaryFolder_LastCall = vi.mocked(spawnSync)['mock']['lastCall'];
    const args: Tests_Lib_Wrangler_Runner_ApplyMigrationsRunsWranglerInTheTemporaryFolder_Args = (lastCall !== undefined && Array.isArray(lastCall[1]) === true) ? lastCall[1] : [];
    const tomlPath: Tests_Lib_Wrangler_Runner_ApplyMigrationsRunsWranglerInTheTemporaryFolder_TomlPath = args[args.indexOf('--config') + 1] ?? '';

    expect(tomlPath).toContain('bsl-migrations-');

    expect(spawnOptions()).toHaveProperty('cwd', dirname(tomlPath));

    expect(envFileExisted).toBe(false);

    return;
  });

  it('applyMigrations passes the token to Wrangler only and drops the pepper', () => {
    Runner.applyMigrations('account-id', database, 'folder-token');

    const env: Tests_Lib_Wrangler_Runner_ApplyMigrationsPassesTheTokenToWranglerOnlyAndDropsThePepper_Env = spawnEnv();

    expect(env).toHaveProperty('CLOUDFLARE_API_TOKEN', 'folder-token');

    expect(env).not.toHaveProperty('BSL_TOKEN_PEPPER');

    expect(process.env).toEqual(envBefore);

    return;
  });

  return;
});
