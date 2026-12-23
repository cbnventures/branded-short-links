import { createHmac } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

import { vi } from 'vitest';

import { createWorker } from '../../worker/index.js';

import type {
  Tests_Worker_LocalD1_CreateConfigHarness_RawConfig,
  Tests_Worker_LocalD1_CreateConfigHarness_Recorder,
  Tests_Worker_LocalD1_CreateConfigHarness_Returns,
  Tests_Worker_LocalD1_CreateConfigHarness_Worker,
  Tests_Worker_LocalD1_CreateDatabaseHarness_Auth,
  Tests_Worker_LocalD1_CreateDatabaseHarness_Content,
  Tests_Worker_LocalD1_CreateDatabaseHarness_Env,
  Tests_Worker_LocalD1_CreateDatabaseHarness_MemoryCache,
  Tests_Worker_LocalD1_CreateDatabaseHarness_Notifiers,
  Tests_Worker_LocalD1_CreateDatabaseHarness_Origin,
  Tests_Worker_LocalD1_CreateDatabaseHarness_Recorder,
  Tests_Worker_LocalD1_CreateDatabaseHarness_Returns,
  Tests_Worker_LocalD1_CreateDatabaseHarness_Worker,
  Tests_Worker_LocalD1_CreateDatabaseHarness_WorkersDev,
  Tests_Worker_LocalD1_CreateLocalD1_Directory,
  Tests_Worker_LocalD1_CreateLocalD1_Opaque,
  Tests_Worker_LocalD1_CreateLocalD1_Returns,
  Tests_Worker_LocalD1_CreateLocalD1_Role,
  Tests_Worker_LocalD1_CreateLocalD1_Sqlite,
  Tests_Worker_LocalD1_CreateMemoryCache_Entries,
  Tests_Worker_LocalD1_CreateMemoryCache_Methods,
  Tests_Worker_LocalD1_CreateMemoryCache_Opaque,
  Tests_Worker_LocalD1_CreateMemoryCache_Puts,
  Tests_Worker_LocalD1_CreateMemoryCache_Returns,
  Tests_Worker_LocalD1_CreateRecordingCtx_Methods,
  Tests_Worker_LocalD1_CreateRecordingCtx_Opaque,
  Tests_Worker_LocalD1_CreateRecordingCtx_Promises,
  Tests_Worker_LocalD1_CreateRecordingCtx_Returns,
  Tests_Worker_LocalD1_CreateSqlite_Opaque,
  Tests_Worker_LocalD1_CreateSqlite_Returns,
  Tests_Worker_LocalD1_CreateStatement_Context,
  Tests_Worker_LocalD1_CreateStatement_Params,
  Tests_Worker_LocalD1_CreateStatement_Returns,
  Tests_Worker_LocalD1_CreateStatement_Sql,
  Tests_Worker_LocalD1_ExecuteSql_Context,
  Tests_Worker_LocalD1_ExecuteSql_NormalizedSql,
  Tests_Worker_LocalD1_ExecuteSql_Params,
  Tests_Worker_LocalD1_ExecuteSql_Returns,
  Tests_Worker_LocalD1_ExecuteSql_RunResult,
  Tests_Worker_LocalD1_ExecuteSql_Sql,
  Tests_Worker_LocalD1_ExecuteSql_Statement,
  Tests_Worker_LocalD1_InsertLink_Id,
  Tests_Worker_LocalD1_InsertLink_Returns,
  Tests_Worker_LocalD1_InsertLink_Sqlite,
  Tests_Worker_LocalD1_InsertLink_Values,
  Tests_Worker_LocalD1_InsertToken_Returns,
  Tests_Worker_LocalD1_InsertToken_Sqlite,
  Tests_Worker_LocalD1_InsertToken_Values,
  Tests_Worker_LocalD1_Interleave_Binding,
  Tests_Worker_LocalD1_Interleave_Callback,
  Tests_Worker_LocalD1_Interleave_Database,
  Tests_Worker_LocalD1_Interleave_Done,
  Tests_Worker_LocalD1_Interleave_Fragment,
  Tests_Worker_LocalD1_Interleave_OriginalBatch,
  Tests_Worker_LocalD1_Interleave_Returns,
  Tests_Worker_LocalD1_Interleave_WrappedBatch,
  Tests_Worker_LocalD1_RunBatch_Context,
  Tests_Worker_LocalD1_RunBatch_Results,
  Tests_Worker_LocalD1_RunBatch_Returns,
  Tests_Worker_LocalD1_RunBatch_Statements,
  Tests_Worker_LocalD1_StampMarkers_Returns,
  Tests_Worker_LocalD1_StampMarkers_Role,
  Tests_Worker_LocalD1_StampMarkers_Sqlite,
  Tests_Worker_LocalD1_StampMarkers_WorkerName,
  Tests_Worker_LocalD1_WrapSqlite_Binding,
  Tests_Worker_LocalD1_WrapSqlite_Failures,
  Tests_Worker_LocalD1_WrapSqlite_Opaque,
  Tests_Worker_LocalD1_WrapSqlite_Queries,
  Tests_Worker_LocalD1_WrapSqlite_Returns,
  Tests_Worker_LocalD1_WrapSqlite_Sqlite,
} from '../../types/tests/worker/local-d1.d.ts';

function executeSql(context: Tests_Worker_LocalD1_ExecuteSql_Context, sql: Tests_Worker_LocalD1_ExecuteSql_Sql, params: Tests_Worker_LocalD1_ExecuteSql_Params): Tests_Worker_LocalD1_ExecuteSql_Returns {
  context['queries'].push(sql);

  // A failure registered for a fragment of the SQL (or for every query with '') is thrown like a D1 error.
  for (const failure of context['failures']) {
    if (failure[0] === '' || sql.includes(failure[0]) === true) {
      throw new Error(failure[1]);
    }
  }

  const statement: Tests_Worker_LocalD1_ExecuteSql_Statement = context['sqlite'].prepare(sql);
  const normalizedSql: Tests_Worker_LocalD1_ExecuteSql_NormalizedSql = sql.trimStart().toUpperCase();

  // Reads are told apart by their SQL, because StatementSync.columns() needs Node 22.16 or later.
  if (
    normalizedSql.startsWith('SELECT') === true
    || normalizedSql.startsWith('WITH') === true
    || normalizedSql.includes(' RETURNING ') === true
  ) {
    return {
      results: statement.all(...params).map((row) => ({ ...row })),
      success: true,
      meta: {
        changes: 0,
      },
    };
  }

  const runResult: Tests_Worker_LocalD1_ExecuteSql_RunResult = statement.run(...params);

  return {
    results: [],
    success: true,
    meta: {
      changes: Number(runResult['changes']),
    },
  };
}

function createStatement(context: Tests_Worker_LocalD1_CreateStatement_Context, sql: Tests_Worker_LocalD1_CreateStatement_Sql, params: Tests_Worker_LocalD1_CreateStatement_Params): Tests_Worker_LocalD1_CreateStatement_Returns {
  return {
    sql,
    params,
    bind: (first, second, third, fourth, fifth, sixth, seventh, eighth) => createStatement(context, sql, [
      first,
      second,
      third,
      fourth,
      fifth,
      sixth,
      seventh,
      eighth,
    ].filter((value) => value !== undefined)),
    first: async () => executeSql(context, sql, params)['results'][0] ?? null,
    all: async () => executeSql(context, sql, params),
    run: async () => executeSql(context, sql, params),
  };
}

function runBatch(context: Tests_Worker_LocalD1_RunBatch_Context, statements: Tests_Worker_LocalD1_RunBatch_Statements): Tests_Worker_LocalD1_RunBatch_Returns {
  context['sqlite'].exec('BEGIN');

  try {
    const results: Tests_Worker_LocalD1_RunBatch_Results = statements.map((statement) => executeSql(context, statement['sql'], statement['params']));

    context['sqlite'].exec('COMMIT');

    return results;
  } catch (error) {
    context['sqlite'].exec('ROLLBACK');

    throw error;
  }
}

function createLocalD1(role: Tests_Worker_LocalD1_CreateLocalD1_Role): Tests_Worker_LocalD1_CreateLocalD1_Returns {
  const sqlite: Tests_Worker_LocalD1_CreateLocalD1_Sqlite = new DatabaseSync(':memory:') as Tests_Worker_LocalD1_CreateLocalD1_Opaque as Tests_Worker_LocalD1_CreateLocalD1_Sqlite;
  const directory: Tests_Worker_LocalD1_CreateLocalD1_Directory = fileURLToPath(new URL(`../../../migrations/${role}/`, import.meta.url)['href']);

  // Apply the shipped migrations for this database, in file-name order, as Wrangler does.
  for (const fileName of readdirSync(directory).sort()) {
    sqlite.exec(readFileSync(join(directory, fileName), 'utf-8'));
  }

  return wrapSqlite(sqlite);
}

function createSqlite(): Tests_Worker_LocalD1_CreateSqlite_Returns {
  return new DatabaseSync(':memory:') as Tests_Worker_LocalD1_CreateSqlite_Opaque as Tests_Worker_LocalD1_CreateSqlite_Returns;
}

function wrapSqlite(sqlite: Tests_Worker_LocalD1_WrapSqlite_Sqlite): Tests_Worker_LocalD1_WrapSqlite_Returns {
  const failures: Tests_Worker_LocalD1_WrapSqlite_Failures = new Map();
  const queries: Tests_Worker_LocalD1_WrapSqlite_Queries = [];
  const binding: Tests_Worker_LocalD1_WrapSqlite_Binding = {
    prepare: (sql) => createStatement({
      sqlite,
      failures,
      queries,
    }, sql, []),
    batch: async (statements) => runBatch({
      sqlite,
      failures,
      queries,
    }, statements),
  };

  return {
    binding: binding as Tests_Worker_LocalD1_WrapSqlite_Opaque as D1Database,
    sqlite,
    queries,
    failOn: (fragment, message) => {
      failures.set(fragment, message);

      return;
    },
    clearFailures: () => {
      failures.clear();

      return;
    },
  };
}

function stampMarkers(sqlite: Tests_Worker_LocalD1_StampMarkers_Sqlite, role: Tests_Worker_LocalD1_StampMarkers_Role, workerName: Tests_Worker_LocalD1_StampMarkers_WorkerName): Tests_Worker_LocalD1_StampMarkers_Returns {
  sqlite.prepare('INSERT INTO meta (key, value) VALUES (\'bsl_role\', ?), (\'bsl_worker\', ?)').run(role, workerName);

  return;
}

function insertLink(sqlite: Tests_Worker_LocalD1_InsertLink_Sqlite, values: Tests_Worker_LocalD1_InsertLink_Values): Tests_Worker_LocalD1_InsertLink_Returns {
  const id: Tests_Worker_LocalD1_InsertLink_Id = `link-${values['shortcode']}`;

  sqlite.prepare('INSERT INTO links (id, shortcode, redirect_url, http_response, created_at, updated_at, etag) VALUES (?, ?, ?, ?, 0, 0, ?)').run(id, values['shortcode'], values['redirect_url'], values['http_response'], `etag-${id}`);

  return id;
}

function insertToken(sqlite: Tests_Worker_LocalD1_InsertToken_Sqlite, values: Tests_Worker_LocalD1_InsertToken_Values): Tests_Worker_LocalD1_InsertToken_Returns {
  sqlite.prepare('INSERT INTO tokens (id, name, role, key_hash, created_at, last_used_on, revoked_at, replaced_by) VALUES (?, ?, ?, ?, 0, ?, ?, ?)').run(
    values['id'],
    values['name'],
    values['role'],
    values['key_hash'],
    values['last_used_on'],
    values['revoked_at'],
    values['replaced_by'],
  );

  return;
}

function interleave(database: Tests_Worker_LocalD1_Interleave_Database, fragment: Tests_Worker_LocalD1_Interleave_Fragment, callback: Tests_Worker_LocalD1_Interleave_Callback): Tests_Worker_LocalD1_Interleave_Returns {
  const binding: Tests_Worker_LocalD1_Interleave_Binding = database['binding'];
  const originalBatch: Tests_Worker_LocalD1_Interleave_OriginalBatch = binding.batch.bind(binding);
  let done: Tests_Worker_LocalD1_Interleave_Done = false;

  /**
   * Tests - Worker - Local D1 - Interleave - Wrapped Batch.
   *
   * Runs the callback once, right before the first batch that holds the fragment: a
   * change that lands between a read and a write.
   *
   * @param {Tests_Worker_LocalD1_Interleave_WrappedBatch_Statements} statements - Statements.
   *
   * @returns {Tests_Worker_LocalD1_Interleave_WrappedBatch_Returns}
   *
   * @since UNRELEASED
   */
  const wrappedBatch: Tests_Worker_LocalD1_Interleave_WrappedBatch = async (statements) => {
    if (done === false && statements.some((statement) => String(Reflect.get(statement, 'sql')).includes(fragment) === true) === true) {
      done = true;

      callback();
    }

    return originalBatch(statements);
  };

  Reflect.set(binding, 'batch', wrappedBatch);

  return;
}

function createMemoryCache(): Tests_Worker_LocalD1_CreateMemoryCache_Returns {
  const entries: Tests_Worker_LocalD1_CreateMemoryCache_Entries = new Map();
  const puts: Tests_Worker_LocalD1_CreateMemoryCache_Puts = [];

  return {
    entries,
    puts,
    cache: {
      match: async (key) => ((entries.has(key) === true) ? new Response(entries.get(key)) : undefined),
      put: async (key, response) => {
        puts.push(key);

        entries.set(key, await response.text());

        return;
      },
      delete: async (key) => entries.delete(key),
    } satisfies Tests_Worker_LocalD1_CreateMemoryCache_Methods as Tests_Worker_LocalD1_CreateMemoryCache_Opaque as Cache,
  };
}

function createRecordingCtx(): Tests_Worker_LocalD1_CreateRecordingCtx_Returns {
  const promises: Tests_Worker_LocalD1_CreateRecordingCtx_Promises = [];

  return {
    promises,
    ctx: {
      waitUntil: (promise) => {
        promises.push(promise);

        return;
      },
      passThroughOnException: () => undefined,
      props: {},
    } satisfies Tests_Worker_LocalD1_CreateRecordingCtx_Methods as Tests_Worker_LocalD1_CreateRecordingCtx_Opaque as ExecutionContext,
    settle: async () => {
      while (promises['length'] > 0) {
        // Fake timers never fire on their own, so a deferred click flush would never settle.
        if (vi.isFakeTimers() === true) {
          await vi.runOnlyPendingTimersAsync();
        }

        await Promise.allSettled(promises.splice(0, promises['length']));
      }

      return;
    },
  };
}

function createConfigHarness(rawConfig: Tests_Worker_LocalD1_CreateConfigHarness_RawConfig): Tests_Worker_LocalD1_CreateConfigHarness_Returns {
  const recorder: Tests_Worker_LocalD1_CreateConfigHarness_Recorder = createRecordingCtx();
  const worker: Tests_Worker_LocalD1_CreateConfigHarness_Worker = createWorker(rawConfig);

  return {
    recorder,
    request: async (path, init) => worker.fetch(new Request(`https://go.example.com${path}`, init), {}, recorder['ctx']),
  };
}

function createDatabaseHarness(notifiers: Tests_Worker_LocalD1_CreateDatabaseHarness_Notifiers = [], workersDev: Tests_Worker_LocalD1_CreateDatabaseHarness_WorkersDev = false): Tests_Worker_LocalD1_CreateDatabaseHarness_Returns {
  const content: Tests_Worker_LocalD1_CreateDatabaseHarness_Content = createLocalD1('content');
  const auth: Tests_Worker_LocalD1_CreateDatabaseHarness_Auth = createLocalD1('auth');
  const recorder: Tests_Worker_LocalD1_CreateDatabaseHarness_Recorder = createRecordingCtx();
  const memoryCache: Tests_Worker_LocalD1_CreateDatabaseHarness_MemoryCache = createMemoryCache();
  const env: Tests_Worker_LocalD1_CreateDatabaseHarness_Env = {
    BSL_DB: content['binding'],
    BSL_AUTH_DB: auth['binding'],
    BSL_TOKEN_PEPPER: 'test-pepper',
  };

  // Without a base domain the Worker answers on its workers.dev address only.
  const origin: Tests_Worker_LocalD1_CreateDatabaseHarness_Origin = (workersDev === true) ? 'https://test-worker.acme.workers.dev' : 'https://go.example.com';
  const worker: Tests_Worker_LocalD1_CreateDatabaseHarness_Worker = createWorker({
    settings: {
      worker_name: 'test-worker',
      ...((workersDev === true) ? {} : { base_domain: 'go.example.com' }),
      show_response_output: false,
      mode: 'database',
    },
    notifiers,
  });

  stampMarkers(content['sqlite'], 'content', 'test-worker');

  stampMarkers(auth['sqlite'], 'auth', 'test-worker');

  // The pepper check the CLI writes for this pepper: HMAC-SHA-256(pepper, 'bsl-pepper-check'), as lowercase hex.
  auth['sqlite'].prepare('INSERT INTO meta (key, value) VALUES (\'pepper_check\', ?)').run(createHmac('sha256', 'test-pepper').update('bsl-pepper-check').digest('hex'));

  vi.stubGlobal('caches', { default: memoryCache['cache'] });

  return {
    content,
    auth,
    recorder,
    memoryCache,
    env,
    worker,
    request: async (path, init) => worker.fetch(new Request(`${origin}${path}`, init), env, recorder['ctx']),
  };
}

export {
  createConfigHarness,
  createDatabaseHarness,
  createLocalD1,
  createMemoryCache,
  createRecordingCtx,
  createSqlite,
  insertLink,
  insertToken,
  interleave,
  stampMarkers,
  wrapSqlite,
};
