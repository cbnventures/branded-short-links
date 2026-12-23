import {
  existsSync, readdirSync, readFileSync, writeFileSync,
} from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { Logger } from '@cbnventures/nova/toolkit';
import { vi } from 'vitest';

import { Runner as CloudflareClient } from '../../../lib/cloudflare.js';
import { Runner as PublicDnsAdapter } from '../../../lib/public-dns.js';
import { Runner as WorkerApiClient } from '../../../lib/worker-api.js';
import { Runner as WorkerSessionClient } from '../../../lib/worker-session.js';
import { Runner as WranglerAdapter } from '../../../lib/wrangler.js';
import { createWorker } from '../../../worker/index.js';
import {
  createMemoryCache,
  createRecordingCtx,
  createSqlite,
  wrapSqlite,
} from '../../worker/local-d1.js';

import type {
  Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_ApiResponse,
  Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_ApiText,
  Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_AppliedRows,
  Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_AuthDatabase,
  Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_BeforeBatch,
  Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_BoundIds,
  Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_BundledConfigPath,
  Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_ContentDatabase,
  Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Database,
  Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Databases,
  Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_DelayedWrites,
  Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Failure,
  Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Failures,
  Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Fake,
  Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Id,
  Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_LostAnswers,
  Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_MemoryCache,
  Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_MigrationsDir,
  Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Pepper,
  Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Recorder,
  Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Response,
  Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_RestoredDatabase,
  Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns,
  Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_SessionBody,
  Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_SessionResponse,
  Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Snapshot,
  Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_SnapshotDatabase,
  Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Sqlite,
  Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_TargetDatabase,
  Tests_Cli_Commands_DatabaseFake_ReadTables_Returns,
  Tests_Cli_Commands_DatabaseFake_ReadTables_Sqlite,
  Tests_Cli_Commands_DatabaseFake_ReadTables_TableName,
  Tests_Cli_Commands_DatabaseFake_ReadTables_Tables,
  Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Database,
  Tests_Cli_Commands_DatabaseFake_RunFakeBatch_DatabaseId,
  Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Fake,
  Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Message,
  Tests_Cli_Commands_DatabaseFake_RunFakeBatch_NormalizedSql,
  Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Prepared,
  Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Results,
  Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Returns,
  Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Statements,
  Tests_Cli_Commands_DatabaseFake_SilenceOutput_Lines,
  Tests_Cli_Commands_DatabaseFake_SilenceOutput_Returns,
  Tests_Cli_Commands_DatabaseFake_WriteJson_Path,
  Tests_Cli_Commands_DatabaseFake_WriteJson_Returns,
  Tests_Cli_Commands_DatabaseFake_WriteJson_Value,
  Tests_Cli_Commands_DatabaseFake_WriteTables_Columns,
  Tests_Cli_Commands_DatabaseFake_WriteTables_Returns,
  Tests_Cli_Commands_DatabaseFake_WriteTables_Sqlite,
  Tests_Cli_Commands_DatabaseFake_WriteTables_Tables,
  Tests_Cli_Commands_DatabaseFake_WriteTables_Value,
} from '../../../types/tests/cli/commands/database-fake.d.ts';

/**
 * Tests - CLI - Commands - Database Fake - Create Cloudflare Fake.
 *
 * Replaces the Cloudflare API client and the Wrangler adapter with an in-memory
 * account: D1 databases on SQLite, one Worker with its bindings, deployments, and
 * secrets. Nothing reaches Cloudflare.
 *
 * @returns {Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns}
 *
 * @since UNRELEASED
 */
function createCloudflareFake(): Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns {
  const databases: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Databases = new Map();
  const failures: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Failures = new Map();
  const beforeBatch: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_BeforeBatch = new Map();
  const lostAnswers: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_LostAnswers = new Set();
  const delayedWrites: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_DelayedWrites = new Set();
  const fake: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Fake = {
    databases,
    failures,
    beforeBatch,
    lostAnswers,
    delayedWrites,
    pendingWrites: [],
    worker: {
      exists: false,
      boundIds: [],
      deployments: [],
      secrets: new Map(),
      bundledConfig: undefined,
    },
    deployMode: 'success',
    databaseLimit: 10,
    calls: [],
    snapshots: new Map(),
    timeTravelMode: 'success',
    sessionChecks: 0,
    sessionFailures: 0,
    waits: [],
    apiCalls: [],
    takeSnapshot: (name, at) => {
      const snapshotDatabase: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_SnapshotDatabase = fake.findByName(name);

      if (snapshotDatabase === undefined) {
        throw new Error(`${name} does not exist.`);
      }

      fake['snapshots'].set(`${snapshotDatabase['id']}@${new Date(at).toISOString()}`, readTables(snapshotDatabase['sqlite']));

      return;
    },
    addDatabase: (name) => {
      const id: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Id = `id-${name}`;
      const sqlite: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Sqlite = createSqlite();

      databases.set(id, {
        id,
        name,
        sqlite,
        applied: [],
      });

      return databases.get(id)!;
    },
    findByName: (name) => [...databases.values()].find((database) => database['name'] === name),
    request: async (path, init) => {
      const memoryCache: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_MemoryCache = createMemoryCache();
      const recorder: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Recorder = createRecordingCtx();
      const contentDatabase: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_ContentDatabase = databases.get(fake['worker']['boundIds'][0] ?? '');
      const authDatabase: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_AuthDatabase = databases.get(fake['worker']['boundIds'][1] ?? '');
      const pepper: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Pepper = fake['worker']['secrets'].get('BSL_TOKEN_PEPPER');

      vi.stubGlobal('caches', { default: memoryCache['cache'] });

      const response: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Response = await createWorker(fake['worker']['bundledConfig']).fetch(new Request(`https://go.example.com${path}`, init), {
        ...((contentDatabase === undefined) ? {} : { BSL_DB: wrapSqlite(contentDatabase['sqlite'])['binding'] }),
        ...((authDatabase === undefined) ? {} : { BSL_AUTH_DB: wrapSqlite(authDatabase['sqlite'])['binding'] }),
        ...((pepper === undefined) ? {} : { BSL_TOKEN_PEPPER: pepper }),
      }, recorder['ctx']);

      await recorder.settle();

      return response;
    },
  };

  vi.spyOn(CloudflareClient, 'verifyToken').mockResolvedValue(true);

  vi.spyOn(CloudflareClient, 'findZone').mockResolvedValue({
    zoneId: 'zone-1',
    accountId: 'account-1',
    zoneName: 'example.com',
  });

  vi.spyOn(CloudflareClient, 'findMissingPermissions').mockResolvedValue([]);

  vi.spyOn(CloudflareClient, 'listWorkerDomains').mockResolvedValue([]);

  vi.spyOn(PublicDnsAdapter, 'findPendingRecords').mockResolvedValue([]);

  vi.spyOn(CloudflareClient, 'findD1Database').mockImplementation(async (_token, _accountId, name) => {
    const database: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Database = fake.findByName(name);

    return (database === undefined) ? undefined : {
      id: database['id'],
      name: database['name'],
    };
  });

  vi.spyOn(CloudflareClient, 'createD1Database').mockImplementation(async (_token, _accountId, name) => {
    if (databases['size'] >= fake['databaseLimit']) {
      return { status: 'limit' };
    }

    fake['calls'].push(`create ${name}`);

    return {
      status: 'created',
      id: fake.addDatabase(name)['id'],
    };
  });

  vi.spyOn(CloudflareClient, 'deleteD1Database').mockImplementation(async (_token, _accountId, databaseId) => {
    fake['calls'].push(`delete ${databaseId}`);

    return (databases.delete(databaseId) === true) ? 'deleted' : 'missing';
  });

  vi.spyOn(CloudflareClient, 'runD1Batch').mockImplementation(async (_token, _accountId, databaseId, statements) => runFakeBatch(fake, databaseId, statements));

  vi.spyOn(CloudflareClient, 'getWorkerDatabaseIds').mockImplementation(async () => ((fake['worker']['exists'] === true) ? [...fake['worker']['boundIds']] : undefined));

  vi.spyOn(CloudflareClient, 'getLatestDeploymentId').mockImplementation(async () => {
    if (fake['deployMode'] === 'unknown' && fake['worker']['deployments']['length'] > 0) {
      throw new Error('Cloudflare API GET /deployments failed: 10013: Internal error');
    }

    return fake['worker']['deployments'].at(-1);
  });

  vi.spyOn(CloudflareClient, 'listWorkerSecretNames').mockImplementation(async () => [...fake['worker']['secrets'].keys()]);

  vi.spyOn(CloudflareClient, 'putWorkerSecret').mockImplementation(async (_token, _accountId, _workerName, name, value) => {
    if (fake['worker']['exists'] === false) {
      return 'missing_worker';
    }

    fake['worker']['secrets'].set(name, value);

    return 'saved';
  });

  vi.spyOn(WranglerAdapter, 'applyMigrations').mockImplementation((_accountId, target) => {
    const targetDatabase: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_TargetDatabase = databases.get(target['id']);

    if (targetDatabase === undefined) {
      throw new Error(`Applying the migrations to "${target['name']}" failed.`);
    }

    // A failure registered as "migrate <name>" makes the next migration of that database fail once.
    if (fake['failures'].has(`migrate ${target['name']}`) === true) {
      const failure: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Failure = fake['failures'].get(`migrate ${target['name']}`) ?? '';

      fake['failures'].delete(`migrate ${target['name']}`);

      throw new Error(failure);
    }

    fake['calls'].push(`migrate ${target['name']}`);

    // Wrangler records applied migrations in d1_migrations and skips them on the next run.
    targetDatabase['sqlite'].exec('CREATE TABLE IF NOT EXISTS d1_migrations (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE, applied_at TEXT)');

    // Always the migrations in this checkout, never a copy in an older build folder.
    const migrationsDir: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_MigrationsDir = fileURLToPath(new URL(`../../../../migrations/${basename(target['migrationsDir'])}/`, import.meta.url)['href']);

    for (const fileName of readdirSync(migrationsDir).sort()) {
      const appliedRows: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_AppliedRows = targetDatabase['sqlite'].prepare(`SELECT name FROM d1_migrations WHERE name = '${fileName}'`).all();

      if (appliedRows['length'] === 0) {
        targetDatabase['sqlite'].exec(readFileSync(join(migrationsDir, fileName), 'utf-8'));

        targetDatabase['sqlite'].exec(`INSERT INTO d1_migrations (name, applied_at) VALUES ('${fileName}', datetime('now'))`);
      }
    }

    return;
  });

  vi.spyOn(CloudflareClient, 'restoreD1Database').mockImplementation(async (_token, _accountId, databaseId, timestamp) => {
    const restoredDatabase: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_RestoredDatabase = databases.get(databaseId);
    const snapshot: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Snapshot = fake['snapshots'].get(`${databaseId}@${timestamp}`);

    fake['calls'].push(`restore ${databaseId}`);

    if (fake['timeTravelMode'] === 'rejected') {
      return {
        status: 'rejected',
        details: '7500: Timestamp is outside the Time Travel window.',
      };
    }

    if (restoredDatabase === undefined || snapshot === undefined) {
      throw new Error(`Cloudflare API POST /time_travel/restore failed: 7500: Nothing to restore at ${timestamp}.`);
    }

    // "uncertain" loses the answer before the rewind happens; "uncertain-applied" loses it after.
    if (fake['timeTravelMode'] !== 'uncertain') {
      writeTables(restoredDatabase['sqlite'], snapshot);
    }

    if (fake['timeTravelMode'] !== 'success') {
      throw new Error('fetch failed');
    }

    return {
      status: 'restored',
      details: undefined,
    };
  });

  vi.spyOn(WorkerSessionClient, 'checkAdminSession').mockImplementation(async (_baseDomain, name, key) => {
    Reflect.set(fake, 'sessionChecks', fake['sessionChecks'] + 1);

    if (fake['sessionChecks'] <= fake['sessionFailures']) {
      return false;
    }

    const sessionResponse: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_SessionResponse = await fake.request('/__bsl/v2/session', {
      headers: { Authorization: `Basic ${btoa(`${name}:${key}`)}` },
    });
    const sessionBody: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_SessionBody = await sessionResponse.json();

    return (
      sessionResponse['status'] === 200
      && Reflect.get(Object(sessionBody), 'token_name') === name
      && Reflect.get(Object(sessionBody), 'role') === 'admin'
    );
  });

  // The CLI's v2 calls reach the deployed fake Worker, as fetch would reach the real one.
  vi.spyOn(WorkerApiClient, 'send').mockImplementation(async (_baseDomain, token, request) => {
    fake['apiCalls'].push(`${request['method']} ${request['path']}`);

    const apiResponse: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_ApiResponse = await fake.request(`/__bsl/v2${request['path']}`, {
      method: request['method'],
      headers: {
        Authorization: `Basic ${btoa(`${token['name']}:${token['key']}`)}`,
        ...((request['body'] !== undefined) ? { 'Content-Type': 'application/json' } : {}),
        ...((request['ifMatch'] !== undefined) ? { 'If-Match': request['ifMatch'] } : {}),
      },
      ...((request['body'] !== undefined) ? { body: JSON.stringify(request['body']) } : {}),
    });
    const apiText: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_ApiText = await apiResponse.text();

    return {
      status: apiResponse['status'],
      etag: apiResponse['headers'].get('ETag') ?? undefined,
      body: (apiText === '') ? undefined : JSON.parse(apiText),
      blocked: false,
    };
  });

  vi.spyOn(WorkerSessionClient, 'wait').mockImplementation(async (milliseconds) => {
    fake['waits'].push(milliseconds);

    return;
  });

  vi.spyOn(WranglerAdapter, 'deploy').mockImplementation((tomlPath) => {
    fake['calls'].push('deploy');

    if (fake['deployMode'] === 'fail') {
      return false;
    }

    const boundIds: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_BoundIds = readFileSync(tomlPath, 'utf-8')
      .split('\n')
      .filter((line) => line.startsWith('database_id = ') === true)
      .map((line) => JSON.parse(line.slice('database_id = '.length)));
    const bundledConfigPath: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_BundledConfigPath = join(dirname(tomlPath), '.wrangler', 'branded-short-links', 'config.json');

    Reflect.set(fake['worker'], 'exists', true);
    Reflect.set(fake['worker'], 'boundIds', boundIds);
    Reflect.set(fake['worker'], 'bundledConfig', (existsSync(bundledConfigPath) === true) ? JSON.parse(readFileSync(bundledConfigPath, 'utf-8')) : undefined);

    fake['worker']['deployments'].push(`deployment-${String(fake['worker']['deployments']['length'] + 1)}`);

    return true;
  });

  return fake;
}

/**
 * Tests - CLI - Commands - Database Fake - Read Tables.
 *
 * Copies every row of every table, so Time Travel can put a database back to this
 * moment later.
 *
 * @param {Tests_Cli_Commands_DatabaseFake_ReadTables_Sqlite} sqlite - Sqlite.
 *
 * @returns {Tests_Cli_Commands_DatabaseFake_ReadTables_Returns}
 *
 * @since UNRELEASED
 */
function readTables(sqlite: Tests_Cli_Commands_DatabaseFake_ReadTables_Sqlite): Tests_Cli_Commands_DatabaseFake_ReadTables_Returns {
  const tables: Tests_Cli_Commands_DatabaseFake_ReadTables_Tables = new Map();

  for (const row of sqlite.prepare('SELECT name FROM sqlite_master WHERE type = \'table\' AND name NOT LIKE \'sqlite_%\'').all()) {
    const tableName: Tests_Cli_Commands_DatabaseFake_ReadTables_TableName = String(row['name']);

    tables.set(tableName, sqlite.prepare(`SELECT * FROM ${tableName}`).all().map((tableRow) => ({ ...tableRow })));
  }

  return tables;
}

/**
 * Tests - CLI - Commands - Database Fake - Run Fake Batch.
 *
 * Runs statements as one transaction on a fake database, as D1's query API does,
 * and fails it like Cloudflare when a registered fragment appears.
 *
 * @param {Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Fake}       fake       - Fake.
 * @param {Tests_Cli_Commands_DatabaseFake_RunFakeBatch_DatabaseId} databaseId - Database id.
 * @param {Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Statements} statements - Statements.
 *
 * @returns {Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Returns}
 *
 * @since UNRELEASED
 */
function runFakeBatch(fake: Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Fake, databaseId: Tests_Cli_Commands_DatabaseFake_RunFakeBatch_DatabaseId, statements: Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Statements): Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Returns {
  const database: Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Database = fake['databases'].get(databaseId);

  if (database === undefined) {
    throw new Error('Cloudflare API POST /query failed: 7404: The database could not be found.');
  }

  for (const statement of statements) {
    // The D1 query API takes params as an array of strings, so anything else is refused here too.
    if (statement['params'].some((param) => typeof param !== 'string') === true) {
      throw new Error('Cloudflare API POST /query failed: 7400: params must be strings.');
    }

    // A one-shot hook runs before the batch whose SQL or params mention its text.
    for (const hook of fake['beforeBatch']) {
      if (`${statement['sql']} ${statement['params'].join(' ')}`.includes(hook[0]) === true) {
        fake['beforeBatch'].delete(hook[0]);

        hook[1]();
      }
    }

    for (const failure of fake['failures']) {
      if (statement['sql'].includes(failure[0]) === true) {
        throw new Error(`Cloudflare API POST /query failed: 7500: ${failure[1]}`);
      }
    }
  }

  // A one-shot delayed write: no answer now, and it commits only after the next batch on this database.
  for (const needle of fake['delayedWrites']) {
    if (statements.some((statement) => statement['sql'].includes(needle)) === true) {
      fake['delayedWrites'].delete(needle);

      fake['pendingWrites'].push({
        databaseId,
        statements,
      });

      throw new Error('fetch failed');
    }
  }

  database['sqlite'].exec('BEGIN');

  let results: Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Results = [];

  try {
    results = statements.map((statement) => {
      const prepared: Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Prepared = database['sqlite'].prepare(statement['sql']);
      const normalizedSql: Tests_Cli_Commands_DatabaseFake_RunFakeBatch_NormalizedSql = statement['sql'].trimStart().toUpperCase();

      if (normalizedSql.startsWith('SELECT') === true) {
        return {
          results: prepared.all(...statement['params']).map((row) => ({ ...row })),
          changes: 0,
        };
      }

      return {
        results: [],
        changes: Number(prepared.run(...statement['params'])['changes']),
      };
    });

    database['sqlite'].exec('COMMIT');
  } catch (error) {
    database['sqlite'].exec('ROLLBACK');

    const message: Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Message = (error instanceof Error) ? error['message'] : String(error);

    throw new Error(`Cloudflare API POST /query failed: 7500: ${message}`);
  }

  for (const pending of fake['pendingWrites'].filter((entry) => entry['databaseId'] === databaseId)) {
    fake['pendingWrites'].splice(fake['pendingWrites'].indexOf(pending), 1);

    // Its own fence decides whether it still changes anything, so a refusal is ignored.
    try {
      void runFakeBatch(fake, pending['databaseId'], pending['statements']);
    } catch {
      // Refused, like a late write whose lock was moved.
    }
  }

  // A one-shot lost answer: the batch committed, but the reply never arrived.
  for (const needle of fake['lostAnswers']) {
    if (statements.some((statement) => statement['sql'].includes(needle)) === true) {
      fake['lostAnswers'].delete(needle);

      throw new Error('fetch failed');
    }
  }

  return Promise.resolve(results);
}

/**
 * Tests - CLI - Commands - Database Fake - Silence Output.
 *
 * Captures everything written to the terminal and the logger, so tests can read the
 * output in order without printing it.
 *
 * @returns {Tests_Cli_Commands_DatabaseFake_SilenceOutput_Returns}
 *
 * @since UNRELEASED
 */
function silenceOutput(): Tests_Cli_Commands_DatabaseFake_SilenceOutput_Returns {
  const lines: Tests_Cli_Commands_DatabaseFake_SilenceOutput_Lines = [];

  vi.spyOn(process.stdout, 'write').mockImplementation((chunk) => {
    lines.push(String(chunk));

    return true;
  });

  for (const level of [
    'info',
    'warn',
    'error',
  ] as const) {
    vi.spyOn(Logger, level).mockImplementation((message) => {
      lines.push(`[${level}] ${String(message)}\n`);

      return;
    });
  }

  return () => lines.join('');
}

/**
 * Tests - CLI - Commands - Database Fake - Write JSON.
 *
 * Writes a value as pretty JSON, the way config files are written.
 *
 * @param {Tests_Cli_Commands_DatabaseFake_WriteJson_Path}  path  - Path.
 * @param {Tests_Cli_Commands_DatabaseFake_WriteJson_Value} value - Value.
 *
 * @returns {Tests_Cli_Commands_DatabaseFake_WriteJson_Returns}
 *
 * @since UNRELEASED
 */
function writeJson(path: Tests_Cli_Commands_DatabaseFake_WriteJson_Path, value: Tests_Cli_Commands_DatabaseFake_WriteJson_Value): Tests_Cli_Commands_DatabaseFake_WriteJson_Returns {
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`);

  return;
}

/**
 * Tests - CLI - Commands - Database Fake - Write Tables.
 *
 * Puts every table back to a copy that readTables made, the way Time Travel rewinds a
 * database, including the list of applied migrations.
 *
 * @param {Tests_Cli_Commands_DatabaseFake_WriteTables_Sqlite} sqlite - Sqlite.
 * @param {Tests_Cli_Commands_DatabaseFake_WriteTables_Tables} tables - Tables.
 *
 * @returns {Tests_Cli_Commands_DatabaseFake_WriteTables_Returns}
 *
 * @since UNRELEASED
 */
function writeTables(sqlite: Tests_Cli_Commands_DatabaseFake_WriteTables_Sqlite, tables: Tests_Cli_Commands_DatabaseFake_WriteTables_Tables): Tests_Cli_Commands_DatabaseFake_WriteTables_Returns {
  sqlite.exec('PRAGMA foreign_keys = OFF');

  for (const table of tables) {
    sqlite.exec(`DELETE FROM ${table[0]}`);

    for (const row of table[1]) {
      const columns: Tests_Cli_Commands_DatabaseFake_WriteTables_Columns = Object.keys(row);

      sqlite.prepare(`INSERT INTO ${table[0]} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`).run(...columns.map((column) => row[column] as Tests_Cli_Commands_DatabaseFake_WriteTables_Value));
    }
  }

  sqlite.exec('PRAGMA foreign_keys = ON');

  return;
}

export {
  createCloudflareFake,
  silenceOutput,
  writeJson,
};
