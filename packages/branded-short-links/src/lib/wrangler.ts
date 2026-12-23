import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { getWranglerCliPath } from './package-runtime.js';

import type {
  Lib_Wrangler_Runner_ApplyMigrations_AccountId,
  Lib_Wrangler_Runner_ApplyMigrations_Database,
  Lib_Wrangler_Runner_ApplyMigrations_Lines,
  Lib_Wrangler_Runner_ApplyMigrations_Result,
  Lib_Wrangler_Runner_ApplyMigrations_Returns,
  Lib_Wrangler_Runner_ApplyMigrations_TemporaryDirectory,
  Lib_Wrangler_Runner_ApplyMigrations_Token,
  Lib_Wrangler_Runner_ApplyMigrations_TomlPath,
  Lib_Wrangler_Runner_Deploy_AccountId,
  Lib_Wrangler_Runner_Deploy_Result,
  Lib_Wrangler_Runner_Deploy_Returns,
  Lib_Wrangler_Runner_Deploy_Token,
  Lib_Wrangler_Runner_Deploy_TomlPath,
  Lib_Wrangler_Runner_SpawnEnv_AccountId,
  Lib_Wrangler_Runner_SpawnEnv_Env,
  Lib_Wrangler_Runner_SpawnEnv_Returns,
  Lib_Wrangler_Runner_SpawnEnv_Token,
} from '../types/lib/wrangler.d.ts';

/**
 * Lib - Wrangler.
 *
 * Project-owned adapter around the Wrangler CLI. Deploys and D1 migrations go through
 * here, so the rest of the CLI never spawns Wrangler itself and tests replace one class.
 *
 * @since UNRELEASED
 */
export class Runner {
  /**
   * Lib - Wrangler - Apply Migrations.
   *
   * Applies the shipped migrations to one D1 database. Wrangler needs a config naming
   * the database, so a migrations-only config is written to a temporary folder,
   * used, and deleted again. Already-applied migrations are skipped by Wrangler.
   *
   * @param {Lib_Wrangler_Runner_ApplyMigrations_AccountId} accountId - Account id.
   * @param {Lib_Wrangler_Runner_ApplyMigrations_Database}  database  - Database.
   * @param {Lib_Wrangler_Runner_ApplyMigrations_Token}     [token]   - Token.
   *
   * @returns {Lib_Wrangler_Runner_ApplyMigrations_Returns}
   *
   * @since UNRELEASED
   */
  public static applyMigrations(
    accountId: Lib_Wrangler_Runner_ApplyMigrations_AccountId,
    database: Lib_Wrangler_Runner_ApplyMigrations_Database,
    token?: Lib_Wrangler_Runner_ApplyMigrations_Token,
  ): Lib_Wrangler_Runner_ApplyMigrations_Returns {
    const temporaryDirectory: Lib_Wrangler_Runner_ApplyMigrations_TemporaryDirectory = mkdtempSync(join(tmpdir(), 'bsl-migrations-'));
    const tomlPath: Lib_Wrangler_Runner_ApplyMigrations_TomlPath = join(temporaryDirectory, 'wrangler.toml');
    const lines: Lib_Wrangler_Runner_ApplyMigrations_Lines = [
      `name = ${JSON.stringify(database['name'])}`,
      `account_id = ${JSON.stringify(accountId)}`,
      '',
      '[[d1_databases]]',
      `binding = ${JSON.stringify(database['binding'])}`,
      `database_name = ${JSON.stringify(database['name'])}`,
      `database_id = ${JSON.stringify(database['id'])}`,
      `migrations_dir = ${JSON.stringify(database['migrationsDir'])}`,
    ];

    try {
      writeFileSync(tomlPath, `${lines.join('\n')}\n`);

      const result: Lib_Wrangler_Runner_ApplyMigrations_Result = spawnSync(process.execPath, [
        getWranglerCliPath(),
        'd1',
        'migrations',
        'apply',
        database['name'],
        '--remote',
        '--config',
        tomlPath,
      ], {
        // Wrangler loads a .env from its working folder, so it runs in the temporary folder, which has none.
        cwd: temporaryDirectory,
        encoding: 'utf-8',
        stdio: 'inherit',
        env: {
          ...Runner.spawnEnv(token),
          CI: '1',
        },
      });

      if (result['status'] !== 0) {
        throw new Error(`Applying the migrations to "${database['name']}" failed.`);
      }
    } finally {
      rmSync(temporaryDirectory, {
        recursive: true,
        force: true,
      });
    }

    return;
  }

  /**
   * Lib - Wrangler - Deploy.
   *
   * Runs "wrangler deploy" with the generated config and reports whether Wrangler
   * exited cleanly. Whether the Worker was published is decided by the caller.
   *
   * @param {Lib_Wrangler_Runner_Deploy_TomlPath}  tomlPath    - Toml path.
   * @param {Lib_Wrangler_Runner_Deploy_Token}     [token]     - Token.
   * @param {Lib_Wrangler_Runner_Deploy_AccountId} [accountId] - Account id.
   *
   * @returns {Lib_Wrangler_Runner_Deploy_Returns}
   *
   * @since UNRELEASED
   */
  public static deploy(
    tomlPath: Lib_Wrangler_Runner_Deploy_TomlPath,
    token?: Lib_Wrangler_Runner_Deploy_Token,
    accountId?: Lib_Wrangler_Runner_Deploy_AccountId,
  ): Lib_Wrangler_Runner_Deploy_Returns {
    const result: Lib_Wrangler_Runner_Deploy_Result = spawnSync(process.execPath, [
      getWranglerCliPath(),
      'deploy',
      '--config',
      tomlPath,
    ], {
      // Wrangler loads a .env from its working folder, so it runs beside wrangler.toml, never in the shell's folder.
      cwd: dirname(tomlPath),
      encoding: 'utf-8',
      stdio: 'inherit',
      env: Runner.spawnEnv(token, accountId),
    });

    return result['status'] === 0;
  }

  /**
   * Lib - Wrangler - Spawn Env.
   *
   * Copies process.env for a Wrangler child with the chosen folder's token and without the
   * BSL_TOKEN_PEPPER the CLI loaded. Wrangler still reads the .env in its working folder
   * itself, so this doesn't hide that file from Wrangler. process.env is never changed.
   *
   * @param {Lib_Wrangler_Runner_SpawnEnv_Token}     token       - Token.
   * @param {Lib_Wrangler_Runner_SpawnEnv_AccountId} [accountId] - Account id.
   *
   * @private
   *
   * @returns {Lib_Wrangler_Runner_SpawnEnv_Returns}
   *
   * @since UNRELEASED
   */
  private static spawnEnv(token: Lib_Wrangler_Runner_SpawnEnv_Token, accountId?: Lib_Wrangler_Runner_SpawnEnv_AccountId): Lib_Wrangler_Runner_SpawnEnv_Returns {
    const env: Lib_Wrangler_Runner_SpawnEnv_Env = { ...process.env };

    Reflect.deleteProperty(env, 'BSL_TOKEN_PEPPER');

    if (token !== undefined && token !== '') {
      Reflect.set(env, 'CLOUDFLARE_API_TOKEN', token);
    }

    if (accountId !== undefined && accountId !== '') {
      Reflect.set(env, 'CLOUDFLARE_ACCOUNT_ID', accountId);
    }

    return env;
  }
}
