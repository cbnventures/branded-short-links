import type { Lib_Schema_NotifierConfig } from '../../lib/schema.d.ts';
import type { Worker_Index_CreateWorker_Returns } from '../../worker/index.d.ts';

/**
 * Tests - Worker - Local D1 - Create Config Harness.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_LocalD1_CreateConfigHarness_RawConfig = unknown;

export type Tests_Worker_LocalD1_CreateConfigHarness_Returns_Recorder_Promises = Promise<unknown>[];

export type Tests_Worker_LocalD1_CreateConfigHarness_Returns_Recorder_Ctx = ExecutionContext;

export type Tests_Worker_LocalD1_CreateConfigHarness_Returns_Recorder_Settle = () => Promise<void>;

export type Tests_Worker_LocalD1_CreateConfigHarness_Returns_Recorder = {
  promises: Tests_Worker_LocalD1_CreateConfigHarness_Returns_Recorder_Promises;
  ctx: Tests_Worker_LocalD1_CreateConfigHarness_Returns_Recorder_Ctx;
  settle: Tests_Worker_LocalD1_CreateConfigHarness_Returns_Recorder_Settle;
};

export type Tests_Worker_LocalD1_CreateConfigHarness_Returns_Request = (path: string, init?: RequestInit) => Promise<Response>;

export type Tests_Worker_LocalD1_CreateConfigHarness_Returns = {
  recorder: Tests_Worker_LocalD1_CreateConfigHarness_Returns_Recorder;
  request: Tests_Worker_LocalD1_CreateConfigHarness_Returns_Request;
};

export type Tests_Worker_LocalD1_CreateConfigHarness_Recorder = Tests_Worker_LocalD1_CreateConfigHarness_Returns_Recorder & {};

export type Tests_Worker_LocalD1_CreateConfigHarness_Worker = Worker_Index_CreateWorker_Returns & {};

/**
 * Tests - Worker - Local D1 - Create Database Harness.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_LocalD1_CreateDatabaseHarness_Notifiers = Lib_Schema_NotifierConfig[];

export type Tests_Worker_LocalD1_CreateDatabaseHarness_WorkersDev = boolean;

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Content_Sqlite_Prepare_Statement_Run_Result_Changes = number | bigint;

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Auth_Sqlite_Prepare_Statement_Run_Result_Changes = number | bigint;

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Content_Sqlite_Prepare_Statement_Run_Result = {
  changes: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Content_Sqlite_Prepare_Statement_Run_Result_Changes;
};

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Auth_Sqlite_Prepare_Statement_Run_Result = {
  changes: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Auth_Sqlite_Prepare_Statement_Run_Result_Changes;
};

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Content_Sqlite_Prepare_Statement_All = (...params: Array<null | number | string>) => Record<string, unknown>[];

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Content_Sqlite_Prepare_Statement_Run = (...params: Array<null | number | string>) => Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Content_Sqlite_Prepare_Statement_Run_Result;

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Auth_Sqlite_Prepare_Statement_All = (...params: Array<null | number | string>) => Record<string, unknown>[];

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Auth_Sqlite_Prepare_Statement_Run = (...params: Array<null | number | string>) => Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Auth_Sqlite_Prepare_Statement_Run_Result;

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Content_Sqlite_Prepare_Statement = {
  all: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Content_Sqlite_Prepare_Statement_All;
  run: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Content_Sqlite_Prepare_Statement_Run;
};

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Auth_Sqlite_Prepare_Statement = {
  all: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Auth_Sqlite_Prepare_Statement_All;
  run: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Auth_Sqlite_Prepare_Statement_Run;
};

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Content_Sqlite_Exec = (sql: string) => void;

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Content_Sqlite_Prepare = (sql: string) => Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Content_Sqlite_Prepare_Statement;

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Auth_Sqlite_Exec = (sql: string) => void;

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Auth_Sqlite_Prepare = (sql: string) => Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Auth_Sqlite_Prepare_Statement;

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Content_Binding = D1Database;

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Content_Sqlite = {
  exec: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Content_Sqlite_Exec;
  prepare: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Content_Sqlite_Prepare;
};

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Content_Queries = string[];

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Content_FailOn = (fragment: string, message: string) => void;

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Content_ClearFailures = () => void;

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Auth_Binding = D1Database;

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Auth_Sqlite = {
  exec: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Auth_Sqlite_Exec;
  prepare: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Auth_Sqlite_Prepare;
};

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Auth_Queries = string[];

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Auth_FailOn = (fragment: string, message: string) => void;

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Auth_ClearFailures = () => void;

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Recorder_Promises = Promise<unknown>[];

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Recorder_Ctx = ExecutionContext;

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Recorder_Settle = () => Promise<void>;

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_MemoryCache_Entries = Map<string, string>;

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_MemoryCache_Puts = string[];

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_MemoryCache_Cache = Cache;

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Env_BslDb = D1Database;

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Env_BslAuthDb = D1Database;

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Env_BslTokenPepper = string;

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Content = {
  binding: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Content_Binding;
  sqlite: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Content_Sqlite;
  queries: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Content_Queries;
  failOn: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Content_FailOn;
  clearFailures: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Content_ClearFailures;
};

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Auth = {
  binding: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Auth_Binding;
  sqlite: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Auth_Sqlite;
  queries: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Auth_Queries;
  failOn: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Auth_FailOn;
  clearFailures: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Auth_ClearFailures;
};

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Recorder = {
  promises: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Recorder_Promises;
  ctx: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Recorder_Ctx;
  settle: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Recorder_Settle;
};

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_MemoryCache = {
  entries: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_MemoryCache_Entries;
  puts: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_MemoryCache_Puts;
  cache: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_MemoryCache_Cache;
};

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Env = {
  BSL_DB?: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Env_BslDb;
  BSL_AUTH_DB?: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Env_BslAuthDb;
  BSL_TOKEN_PEPPER?: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Env_BslTokenPepper;
};

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Worker = Worker_Index_CreateWorker_Returns & {};

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Request = (path: string, init?: RequestInit) => Promise<Response>;

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Returns = {
  content: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Content;
  auth: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Auth;
  recorder: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Recorder;
  memoryCache: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_MemoryCache;
  env: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Env;
  worker: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Worker;
  request: Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Request;
};

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Content = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Content & {};

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Auth = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Auth & {};

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Recorder = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Recorder & {};

export type Tests_Worker_LocalD1_CreateDatabaseHarness_MemoryCache = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_MemoryCache & {};

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Env = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns_Env & {};

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Origin = string;

export type Tests_Worker_LocalD1_CreateDatabaseHarness_Worker = Worker_Index_CreateWorker_Returns & {};

/**
 * Tests - Worker - Local D1 - Create Local D1.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_LocalD1_CreateLocalD1_Role = 'auth' | 'content';

export type Tests_Worker_LocalD1_CreateLocalD1_Returns_Binding = D1Database;

export type Tests_Worker_LocalD1_CreateLocalD1_Returns_Sqlite_Exec = (sql: string) => void;

export type Tests_Worker_LocalD1_CreateLocalD1_Returns_Sqlite_Prepare_Statement_All = (...params: Array<null | number | string>) => Record<string, unknown>[];

export type Tests_Worker_LocalD1_CreateLocalD1_Returns_Sqlite_Prepare_Statement_Run_Result_Changes = number | bigint;

export type Tests_Worker_LocalD1_CreateLocalD1_Returns_Sqlite_Prepare_Statement_Run_Result = {
  changes: Tests_Worker_LocalD1_CreateLocalD1_Returns_Sqlite_Prepare_Statement_Run_Result_Changes;
};

export type Tests_Worker_LocalD1_CreateLocalD1_Returns_Sqlite_Prepare_Statement_Run = (...params: Array<null | number | string>) => Tests_Worker_LocalD1_CreateLocalD1_Returns_Sqlite_Prepare_Statement_Run_Result;

export type Tests_Worker_LocalD1_CreateLocalD1_Returns_Sqlite_Prepare_Statement = {
  all: Tests_Worker_LocalD1_CreateLocalD1_Returns_Sqlite_Prepare_Statement_All;
  run: Tests_Worker_LocalD1_CreateLocalD1_Returns_Sqlite_Prepare_Statement_Run;
};

export type Tests_Worker_LocalD1_CreateLocalD1_Returns_Sqlite_Prepare = (sql: string) => Tests_Worker_LocalD1_CreateLocalD1_Returns_Sqlite_Prepare_Statement;

export type Tests_Worker_LocalD1_CreateLocalD1_Returns_Sqlite = {
  exec: Tests_Worker_LocalD1_CreateLocalD1_Returns_Sqlite_Exec;
  prepare: Tests_Worker_LocalD1_CreateLocalD1_Returns_Sqlite_Prepare;
};

export type Tests_Worker_LocalD1_CreateLocalD1_Returns_Queries = string[];

export type Tests_Worker_LocalD1_CreateLocalD1_Returns_FailOn = (fragment: string, message: string) => void;

export type Tests_Worker_LocalD1_CreateLocalD1_Returns_ClearFailures = () => void;

export type Tests_Worker_LocalD1_CreateLocalD1_Returns = {
  binding: Tests_Worker_LocalD1_CreateLocalD1_Returns_Binding;
  sqlite: Tests_Worker_LocalD1_CreateLocalD1_Returns_Sqlite;
  queries: Tests_Worker_LocalD1_CreateLocalD1_Returns_Queries;
  failOn: Tests_Worker_LocalD1_CreateLocalD1_Returns_FailOn;
  clearFailures: Tests_Worker_LocalD1_CreateLocalD1_Returns_ClearFailures;
};

export type Tests_Worker_LocalD1_CreateLocalD1_Sqlite = Tests_Worker_LocalD1_CreateLocalD1_Returns_Sqlite & {};

export type Tests_Worker_LocalD1_CreateLocalD1_Opaque = unknown;

export type Tests_Worker_LocalD1_CreateLocalD1_Directory = string;

/**
 * Tests - Worker - Local D1 - Create Memory Cache.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_LocalD1_CreateMemoryCache_Returns_Entries = Map<string, string>;

export type Tests_Worker_LocalD1_CreateMemoryCache_Returns_Puts = string[];

export type Tests_Worker_LocalD1_CreateMemoryCache_Returns_Cache = Cache;

export type Tests_Worker_LocalD1_CreateMemoryCache_Returns = {
  entries: Tests_Worker_LocalD1_CreateMemoryCache_Returns_Entries;
  puts: Tests_Worker_LocalD1_CreateMemoryCache_Returns_Puts;
  cache: Tests_Worker_LocalD1_CreateMemoryCache_Returns_Cache;
};

export type Tests_Worker_LocalD1_CreateMemoryCache_Entries = Map<string, string>;

export type Tests_Worker_LocalD1_CreateMemoryCache_Puts = string[];

export type Tests_Worker_LocalD1_CreateMemoryCache_Methods_Match = (key: string) => Promise<Response | undefined>;

export type Tests_Worker_LocalD1_CreateMemoryCache_Methods_Put = (key: string, response: Response) => Promise<void>;

export type Tests_Worker_LocalD1_CreateMemoryCache_Methods_Delete = (key: string) => Promise<boolean>;

export type Tests_Worker_LocalD1_CreateMemoryCache_Methods = {
  match: Tests_Worker_LocalD1_CreateMemoryCache_Methods_Match;
  put: Tests_Worker_LocalD1_CreateMemoryCache_Methods_Put;
  delete: Tests_Worker_LocalD1_CreateMemoryCache_Methods_Delete;
};

export type Tests_Worker_LocalD1_CreateMemoryCache_Opaque = unknown;

/**
 * Tests - Worker - Local D1 - Create Recording Ctx.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_LocalD1_CreateRecordingCtx_Returns_Promises = Promise<unknown>[];

export type Tests_Worker_LocalD1_CreateRecordingCtx_Returns_Ctx = ExecutionContext;

export type Tests_Worker_LocalD1_CreateRecordingCtx_Returns_Settle = () => Promise<void>;

export type Tests_Worker_LocalD1_CreateRecordingCtx_Returns = {
  promises: Tests_Worker_LocalD1_CreateRecordingCtx_Returns_Promises;
  ctx: Tests_Worker_LocalD1_CreateRecordingCtx_Returns_Ctx;
  settle: Tests_Worker_LocalD1_CreateRecordingCtx_Returns_Settle;
};

export type Tests_Worker_LocalD1_CreateRecordingCtx_Promises = Promise<unknown>[];

export type Tests_Worker_LocalD1_CreateRecordingCtx_Methods_WaitUntil = (promise: Promise<unknown>) => void;

export type Tests_Worker_LocalD1_CreateRecordingCtx_Methods_PassThroughOnException = () => void;

export type Tests_Worker_LocalD1_CreateRecordingCtx_Methods_Props = Record<string, unknown>;

export type Tests_Worker_LocalD1_CreateRecordingCtx_Methods = {
  waitUntil: Tests_Worker_LocalD1_CreateRecordingCtx_Methods_WaitUntil;
  passThroughOnException: Tests_Worker_LocalD1_CreateRecordingCtx_Methods_PassThroughOnException;
  props: Tests_Worker_LocalD1_CreateRecordingCtx_Methods_Props;
};

export type Tests_Worker_LocalD1_CreateRecordingCtx_Opaque = unknown;

/**
 * Tests - Worker - Local D1 - Create Sqlite.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_LocalD1_CreateSqlite_Returns_Exec = (sql: string) => void;

export type Tests_Worker_LocalD1_CreateSqlite_Returns_Prepare_Statement_All = (...params: Array<null | number | string>) => Record<string, unknown>[];

export type Tests_Worker_LocalD1_CreateSqlite_Returns_Prepare_Statement_Run_Result_Changes = number | bigint;

export type Tests_Worker_LocalD1_CreateSqlite_Returns_Prepare_Statement_Run_Result = {
  changes: Tests_Worker_LocalD1_CreateSqlite_Returns_Prepare_Statement_Run_Result_Changes;
};

export type Tests_Worker_LocalD1_CreateSqlite_Returns_Prepare_Statement_Run = (...params: Array<null | number | string>) => Tests_Worker_LocalD1_CreateSqlite_Returns_Prepare_Statement_Run_Result;

export type Tests_Worker_LocalD1_CreateSqlite_Returns_Prepare_Statement = {
  all: Tests_Worker_LocalD1_CreateSqlite_Returns_Prepare_Statement_All;
  run: Tests_Worker_LocalD1_CreateSqlite_Returns_Prepare_Statement_Run;
};

export type Tests_Worker_LocalD1_CreateSqlite_Returns_Prepare = (sql: string) => Tests_Worker_LocalD1_CreateSqlite_Returns_Prepare_Statement;

export type Tests_Worker_LocalD1_CreateSqlite_Returns = {
  exec: Tests_Worker_LocalD1_CreateSqlite_Returns_Exec;
  prepare: Tests_Worker_LocalD1_CreateSqlite_Returns_Prepare;
};

export type Tests_Worker_LocalD1_CreateSqlite_Opaque = unknown;

/**
 * Tests - Worker - Local D1 - Create Statement.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_LocalD1_CreateStatement_Context_Sqlite_Exec = (sql: string) => void;

export type Tests_Worker_LocalD1_CreateStatement_Context_Sqlite_Prepare_Statement_All = (...params: Array<null | number | string>) => Record<string, unknown>[];

export type Tests_Worker_LocalD1_CreateStatement_Context_Sqlite_Prepare_Statement_Run_Result_Changes = number | bigint;

export type Tests_Worker_LocalD1_CreateStatement_Context_Sqlite_Prepare_Statement_Run_Result = {
  changes: Tests_Worker_LocalD1_CreateStatement_Context_Sqlite_Prepare_Statement_Run_Result_Changes;
};

export type Tests_Worker_LocalD1_CreateStatement_Context_Sqlite_Prepare_Statement_Run = (...params: Array<null | number | string>) => Tests_Worker_LocalD1_CreateStatement_Context_Sqlite_Prepare_Statement_Run_Result;

export type Tests_Worker_LocalD1_CreateStatement_Context_Sqlite_Prepare_Statement = {
  all: Tests_Worker_LocalD1_CreateStatement_Context_Sqlite_Prepare_Statement_All;
  run: Tests_Worker_LocalD1_CreateStatement_Context_Sqlite_Prepare_Statement_Run;
};

export type Tests_Worker_LocalD1_CreateStatement_Context_Sqlite_Prepare = (sql: string) => Tests_Worker_LocalD1_CreateStatement_Context_Sqlite_Prepare_Statement;

export type Tests_Worker_LocalD1_CreateStatement_Context_Sqlite = {
  exec: Tests_Worker_LocalD1_CreateStatement_Context_Sqlite_Exec;
  prepare: Tests_Worker_LocalD1_CreateStatement_Context_Sqlite_Prepare;
};

export type Tests_Worker_LocalD1_CreateStatement_Context_Failures = Map<string, string>;

export type Tests_Worker_LocalD1_CreateStatement_Context_Queries = string[];

export type Tests_Worker_LocalD1_CreateStatement_Context = {
  sqlite: Tests_Worker_LocalD1_CreateStatement_Context_Sqlite;
  failures: Tests_Worker_LocalD1_CreateStatement_Context_Failures;
  queries: Tests_Worker_LocalD1_CreateStatement_Context_Queries;
};

export type Tests_Worker_LocalD1_CreateStatement_Sql = string;

export type Tests_Worker_LocalD1_CreateStatement_Params = Array<null | number | string>;

export type Tests_Worker_LocalD1_CreateStatement_Returns_Sql = string;

export type Tests_Worker_LocalD1_CreateStatement_Returns_Params = Array<null | number | string>;

export type Tests_Worker_LocalD1_CreateStatement_Returns_Bind = (first?: null | number | string | undefined, second?: null | number | string | undefined, third?: null | number | string | undefined, fourth?: null | number | string | undefined, fifth?: null | number | string | undefined, sixth?: null | number | string | undefined, seventh?: null | number | string | undefined, eighth?: null | number | string | undefined) => Tests_Worker_LocalD1_CreateStatement_Returns;

export type Tests_Worker_LocalD1_CreateStatement_Returns_First = () => Promise<Record<string, unknown> | null>;

export type Tests_Worker_LocalD1_CreateStatement_Returns_All_Result_Results = Record<string, unknown>[];

export type Tests_Worker_LocalD1_CreateStatement_Returns_All_Result_Success = boolean;

export type Tests_Worker_LocalD1_CreateStatement_Returns_All_Result_Meta_Changes = number;

export type Tests_Worker_LocalD1_CreateStatement_Returns_All_Result_Meta = {
  changes: Tests_Worker_LocalD1_CreateStatement_Returns_All_Result_Meta_Changes;
};

export type Tests_Worker_LocalD1_CreateStatement_Returns_All_Result = {
  results: Tests_Worker_LocalD1_CreateStatement_Returns_All_Result_Results;
  success: Tests_Worker_LocalD1_CreateStatement_Returns_All_Result_Success;
  meta: Tests_Worker_LocalD1_CreateStatement_Returns_All_Result_Meta;
};

export type Tests_Worker_LocalD1_CreateStatement_Returns_All = () => Promise<Tests_Worker_LocalD1_CreateStatement_Returns_All_Result>;

export type Tests_Worker_LocalD1_CreateStatement_Returns_Run_Result_Results = Record<string, unknown>[];

export type Tests_Worker_LocalD1_CreateStatement_Returns_Run_Result_Success = boolean;

export type Tests_Worker_LocalD1_CreateStatement_Returns_Run_Result_Meta_Changes = number;

export type Tests_Worker_LocalD1_CreateStatement_Returns_Run_Result_Meta = {
  changes: Tests_Worker_LocalD1_CreateStatement_Returns_Run_Result_Meta_Changes;
};

export type Tests_Worker_LocalD1_CreateStatement_Returns_Run_Result = {
  results: Tests_Worker_LocalD1_CreateStatement_Returns_Run_Result_Results;
  success: Tests_Worker_LocalD1_CreateStatement_Returns_Run_Result_Success;
  meta: Tests_Worker_LocalD1_CreateStatement_Returns_Run_Result_Meta;
};

export type Tests_Worker_LocalD1_CreateStatement_Returns_Run = () => Promise<Tests_Worker_LocalD1_CreateStatement_Returns_Run_Result>;

export type Tests_Worker_LocalD1_CreateStatement_Returns = {
  sql: Tests_Worker_LocalD1_CreateStatement_Returns_Sql;
  params: Tests_Worker_LocalD1_CreateStatement_Returns_Params;
  bind: Tests_Worker_LocalD1_CreateStatement_Returns_Bind;
  first: Tests_Worker_LocalD1_CreateStatement_Returns_First;
  all: Tests_Worker_LocalD1_CreateStatement_Returns_All;
  run: Tests_Worker_LocalD1_CreateStatement_Returns_Run;
};

/**
 * Tests - Worker - Local D1 - Execute Sql.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_LocalD1_ExecuteSql_Context_Sqlite_Exec = (sql: string) => void;

export type Tests_Worker_LocalD1_ExecuteSql_Context_Sqlite_Prepare_Statement_All = (...params: Array<null | number | string>) => Record<string, unknown>[];

export type Tests_Worker_LocalD1_ExecuteSql_Context_Sqlite_Prepare_Statement_Run_Result_Changes = number | bigint;

export type Tests_Worker_LocalD1_ExecuteSql_Context_Sqlite_Prepare_Statement_Run_Result = {
  changes: Tests_Worker_LocalD1_ExecuteSql_Context_Sqlite_Prepare_Statement_Run_Result_Changes;
};

export type Tests_Worker_LocalD1_ExecuteSql_Context_Sqlite_Prepare_Statement_Run = (...params: Array<null | number | string>) => Tests_Worker_LocalD1_ExecuteSql_Context_Sqlite_Prepare_Statement_Run_Result;

export type Tests_Worker_LocalD1_ExecuteSql_Context_Sqlite_Prepare_Statement = {
  all: Tests_Worker_LocalD1_ExecuteSql_Context_Sqlite_Prepare_Statement_All;
  run: Tests_Worker_LocalD1_ExecuteSql_Context_Sqlite_Prepare_Statement_Run;
};

export type Tests_Worker_LocalD1_ExecuteSql_Context_Sqlite_Prepare = (sql: string) => Tests_Worker_LocalD1_ExecuteSql_Context_Sqlite_Prepare_Statement;

export type Tests_Worker_LocalD1_ExecuteSql_Context_Sqlite = {
  exec: Tests_Worker_LocalD1_ExecuteSql_Context_Sqlite_Exec;
  prepare: Tests_Worker_LocalD1_ExecuteSql_Context_Sqlite_Prepare;
};

export type Tests_Worker_LocalD1_ExecuteSql_Context_Failures = Map<string, string>;

export type Tests_Worker_LocalD1_ExecuteSql_Context_Queries = string[];

export type Tests_Worker_LocalD1_ExecuteSql_Context = {
  sqlite: Tests_Worker_LocalD1_ExecuteSql_Context_Sqlite;
  failures: Tests_Worker_LocalD1_ExecuteSql_Context_Failures;
  queries: Tests_Worker_LocalD1_ExecuteSql_Context_Queries;
};

export type Tests_Worker_LocalD1_ExecuteSql_Sql = string;

export type Tests_Worker_LocalD1_ExecuteSql_Params = Array<null | number | string>;

export type Tests_Worker_LocalD1_ExecuteSql_Returns_Results = Record<string, unknown>[];

export type Tests_Worker_LocalD1_ExecuteSql_Returns_Success = boolean;

export type Tests_Worker_LocalD1_ExecuteSql_Returns_Meta_Changes = number;

export type Tests_Worker_LocalD1_ExecuteSql_Returns_Meta = {
  changes: Tests_Worker_LocalD1_ExecuteSql_Returns_Meta_Changes;
};

export type Tests_Worker_LocalD1_ExecuteSql_Returns = {
  results: Tests_Worker_LocalD1_ExecuteSql_Returns_Results;
  success: Tests_Worker_LocalD1_ExecuteSql_Returns_Success;
  meta: Tests_Worker_LocalD1_ExecuteSql_Returns_Meta;
};

export type Tests_Worker_LocalD1_ExecuteSql_Statement = Tests_Worker_LocalD1_ExecuteSql_Context_Sqlite_Prepare_Statement & {};

export type Tests_Worker_LocalD1_ExecuteSql_NormalizedSql = string;

export type Tests_Worker_LocalD1_ExecuteSql_RunResult = Tests_Worker_LocalD1_ExecuteSql_Context_Sqlite_Prepare_Statement_Run_Result & {};

/**
 * Tests - Worker - Local D1 - Insert Link.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_LocalD1_InsertLink_Sqlite_Prepare_Statement_Run = (...params: Array<null | number | string>) => unknown;

export type Tests_Worker_LocalD1_InsertLink_Sqlite_Prepare_Statement = {
  run: Tests_Worker_LocalD1_InsertLink_Sqlite_Prepare_Statement_Run;
};

export type Tests_Worker_LocalD1_InsertLink_Sqlite_Prepare = (sql: string) => Tests_Worker_LocalD1_InsertLink_Sqlite_Prepare_Statement;

export type Tests_Worker_LocalD1_InsertLink_Sqlite = {
  prepare: Tests_Worker_LocalD1_InsertLink_Sqlite_Prepare;
};

export type Tests_Worker_LocalD1_InsertLink_Values_Shortcode = string;

export type Tests_Worker_LocalD1_InsertLink_Values_RedirectUrl = string;

export type Tests_Worker_LocalD1_InsertLink_Values_HttpResponse = number;

export type Tests_Worker_LocalD1_InsertLink_Values = {
  shortcode: Tests_Worker_LocalD1_InsertLink_Values_Shortcode;
  redirect_url: Tests_Worker_LocalD1_InsertLink_Values_RedirectUrl;
  http_response: Tests_Worker_LocalD1_InsertLink_Values_HttpResponse;
};

export type Tests_Worker_LocalD1_InsertLink_Returns = string;

export type Tests_Worker_LocalD1_InsertLink_Id = string;

/**
 * Tests - Worker - Local D1 - Insert Token.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_LocalD1_InsertToken_Sqlite_Prepare_Statement_Run = (...params: Array<null | number | string>) => unknown;

export type Tests_Worker_LocalD1_InsertToken_Sqlite_Prepare_Statement = {
  run: Tests_Worker_LocalD1_InsertToken_Sqlite_Prepare_Statement_Run;
};

export type Tests_Worker_LocalD1_InsertToken_Sqlite_Prepare = (sql: string) => Tests_Worker_LocalD1_InsertToken_Sqlite_Prepare_Statement;

export type Tests_Worker_LocalD1_InsertToken_Sqlite = {
  prepare: Tests_Worker_LocalD1_InsertToken_Sqlite_Prepare;
};

export type Tests_Worker_LocalD1_InsertToken_Values_Id = string;

export type Tests_Worker_LocalD1_InsertToken_Values_Name = string;

export type Tests_Worker_LocalD1_InsertToken_Values_Role = 'admin' | 'editor' | 'viewer';

export type Tests_Worker_LocalD1_InsertToken_Values_KeyHash = string;

export type Tests_Worker_LocalD1_InsertToken_Values_LastUsedOn = string | null;

export type Tests_Worker_LocalD1_InsertToken_Values_RevokedAt = number | null;

export type Tests_Worker_LocalD1_InsertToken_Values_ReplacedBy = string | null;

export type Tests_Worker_LocalD1_InsertToken_Values = {
  id: Tests_Worker_LocalD1_InsertToken_Values_Id;
  name: Tests_Worker_LocalD1_InsertToken_Values_Name;
  role: Tests_Worker_LocalD1_InsertToken_Values_Role;
  key_hash: Tests_Worker_LocalD1_InsertToken_Values_KeyHash;
  last_used_on: Tests_Worker_LocalD1_InsertToken_Values_LastUsedOn;
  revoked_at: Tests_Worker_LocalD1_InsertToken_Values_RevokedAt;
  replaced_by: Tests_Worker_LocalD1_InsertToken_Values_ReplacedBy;
};

export type Tests_Worker_LocalD1_InsertToken_Returns = void;

/**
 * Tests - Worker - Local D1 - Interleave.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_LocalD1_Interleave_Database_Binding = D1Database;

export type Tests_Worker_LocalD1_Interleave_Database = {
  binding: Tests_Worker_LocalD1_Interleave_Database_Binding;
};

export type Tests_Worker_LocalD1_Interleave_Fragment = string;

export type Tests_Worker_LocalD1_Interleave_Callback = () => void;

export type Tests_Worker_LocalD1_Interleave_Returns = void;

export type Tests_Worker_LocalD1_Interleave_Binding = D1Database;

export type Tests_Worker_LocalD1_Interleave_OriginalBatch = (statements: D1PreparedStatement[]) => Promise<D1Result[]>;

export type Tests_Worker_LocalD1_Interleave_Done = boolean;

export type Tests_Worker_LocalD1_Interleave_WrappedBatch_Statements = D1PreparedStatement[];

export type Tests_Worker_LocalD1_Interleave_WrappedBatch_Returns = Promise<D1Result[]>;

export type Tests_Worker_LocalD1_Interleave_WrappedBatch = (statements: Tests_Worker_LocalD1_Interleave_WrappedBatch_Statements) => Tests_Worker_LocalD1_Interleave_WrappedBatch_Returns;

/**
 * Tests - Worker - Local D1 - Run Batch.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_LocalD1_RunBatch_Context_Sqlite_Exec = (sql: string) => void;

export type Tests_Worker_LocalD1_RunBatch_Context_Sqlite_Prepare_Statement_All = (...params: Array<null | number | string>) => Record<string, unknown>[];

export type Tests_Worker_LocalD1_RunBatch_Context_Sqlite_Prepare_Statement_Run_Result_Changes = number | bigint;

export type Tests_Worker_LocalD1_RunBatch_Context_Sqlite_Prepare_Statement_Run_Result = {
  changes: Tests_Worker_LocalD1_RunBatch_Context_Sqlite_Prepare_Statement_Run_Result_Changes;
};

export type Tests_Worker_LocalD1_RunBatch_Context_Sqlite_Prepare_Statement_Run = (...params: Array<null | number | string>) => Tests_Worker_LocalD1_RunBatch_Context_Sqlite_Prepare_Statement_Run_Result;

export type Tests_Worker_LocalD1_RunBatch_Context_Sqlite_Prepare_Statement = {
  all: Tests_Worker_LocalD1_RunBatch_Context_Sqlite_Prepare_Statement_All;
  run: Tests_Worker_LocalD1_RunBatch_Context_Sqlite_Prepare_Statement_Run;
};

export type Tests_Worker_LocalD1_RunBatch_Context_Sqlite_Prepare = (sql: string) => Tests_Worker_LocalD1_RunBatch_Context_Sqlite_Prepare_Statement;

export type Tests_Worker_LocalD1_RunBatch_Context_Sqlite = {
  exec: Tests_Worker_LocalD1_RunBatch_Context_Sqlite_Exec;
  prepare: Tests_Worker_LocalD1_RunBatch_Context_Sqlite_Prepare;
};

export type Tests_Worker_LocalD1_RunBatch_Context_Failures = Map<string, string>;

export type Tests_Worker_LocalD1_RunBatch_Context_Queries = string[];

export type Tests_Worker_LocalD1_RunBatch_Context = {
  sqlite: Tests_Worker_LocalD1_RunBatch_Context_Sqlite;
  failures: Tests_Worker_LocalD1_RunBatch_Context_Failures;
  queries: Tests_Worker_LocalD1_RunBatch_Context_Queries;
};

export type Tests_Worker_LocalD1_RunBatch_Statements_Item_Sql = string;

export type Tests_Worker_LocalD1_RunBatch_Statements_Item_Params = Array<null | number | string>;

export type Tests_Worker_LocalD1_RunBatch_Statements_Item = {
  sql: Tests_Worker_LocalD1_RunBatch_Statements_Item_Sql;
  params: Tests_Worker_LocalD1_RunBatch_Statements_Item_Params;
};

export type Tests_Worker_LocalD1_RunBatch_Statements = Tests_Worker_LocalD1_RunBatch_Statements_Item[];

export type Tests_Worker_LocalD1_RunBatch_Returns_Item_Results = Record<string, unknown>[];

export type Tests_Worker_LocalD1_RunBatch_Returns_Item_Success = boolean;

export type Tests_Worker_LocalD1_RunBatch_Returns_Item_Meta_Changes = number;

export type Tests_Worker_LocalD1_RunBatch_Returns_Item_Meta = {
  changes: Tests_Worker_LocalD1_RunBatch_Returns_Item_Meta_Changes;
};

export type Tests_Worker_LocalD1_RunBatch_Returns_Item = {
  results: Tests_Worker_LocalD1_RunBatch_Returns_Item_Results;
  success: Tests_Worker_LocalD1_RunBatch_Returns_Item_Success;
  meta: Tests_Worker_LocalD1_RunBatch_Returns_Item_Meta;
};

export type Tests_Worker_LocalD1_RunBatch_Returns = Tests_Worker_LocalD1_RunBatch_Returns_Item[];

export type Tests_Worker_LocalD1_RunBatch_Results_Item_Results = Record<string, unknown>[];

export type Tests_Worker_LocalD1_RunBatch_Results_Item_Success = boolean;

export type Tests_Worker_LocalD1_RunBatch_Results_Item_Meta_Changes = number;

export type Tests_Worker_LocalD1_RunBatch_Results_Item_Meta = {
  changes: Tests_Worker_LocalD1_RunBatch_Results_Item_Meta_Changes;
};

export type Tests_Worker_LocalD1_RunBatch_Results_Item = {
  results: Tests_Worker_LocalD1_RunBatch_Results_Item_Results;
  success: Tests_Worker_LocalD1_RunBatch_Results_Item_Success;
  meta: Tests_Worker_LocalD1_RunBatch_Results_Item_Meta;
};

export type Tests_Worker_LocalD1_RunBatch_Results = Tests_Worker_LocalD1_RunBatch_Results_Item[];

/**
 * Tests - Worker - Local D1 - Stamp Markers.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_LocalD1_StampMarkers_Sqlite_Prepare_Statement_Run = (...params: Array<null | number | string>) => unknown;

export type Tests_Worker_LocalD1_StampMarkers_Sqlite_Prepare_Statement = {
  run: Tests_Worker_LocalD1_StampMarkers_Sqlite_Prepare_Statement_Run;
};

export type Tests_Worker_LocalD1_StampMarkers_Sqlite_Prepare = (sql: string) => Tests_Worker_LocalD1_StampMarkers_Sqlite_Prepare_Statement;

export type Tests_Worker_LocalD1_StampMarkers_Sqlite = {
  prepare: Tests_Worker_LocalD1_StampMarkers_Sqlite_Prepare;
};

export type Tests_Worker_LocalD1_StampMarkers_Role = 'auth' | 'content';

export type Tests_Worker_LocalD1_StampMarkers_WorkerName = string;

export type Tests_Worker_LocalD1_StampMarkers_Returns = void;

/**
 * Tests - Worker - Local D1 - Wrap Sqlite.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_LocalD1_WrapSqlite_Sqlite = Tests_Worker_LocalD1_WrapSqlite_Returns_Sqlite & {};

export type Tests_Worker_LocalD1_WrapSqlite_Returns_Binding = D1Database;

export type Tests_Worker_LocalD1_WrapSqlite_Returns_Sqlite_Exec = (sql: string) => void;

export type Tests_Worker_LocalD1_WrapSqlite_Returns_Sqlite_Prepare_Statement_All = (...params: Array<null | number | string>) => Record<string, unknown>[];

export type Tests_Worker_LocalD1_WrapSqlite_Returns_Sqlite_Prepare_Statement_Run_Result_Changes = number | bigint;

export type Tests_Worker_LocalD1_WrapSqlite_Returns_Sqlite_Prepare_Statement_Run_Result = {
  changes: Tests_Worker_LocalD1_WrapSqlite_Returns_Sqlite_Prepare_Statement_Run_Result_Changes;
};

export type Tests_Worker_LocalD1_WrapSqlite_Returns_Sqlite_Prepare_Statement_Run = (...params: Array<null | number | string>) => Tests_Worker_LocalD1_WrapSqlite_Returns_Sqlite_Prepare_Statement_Run_Result;

export type Tests_Worker_LocalD1_WrapSqlite_Returns_Sqlite_Prepare_Statement = {
  all: Tests_Worker_LocalD1_WrapSqlite_Returns_Sqlite_Prepare_Statement_All;
  run: Tests_Worker_LocalD1_WrapSqlite_Returns_Sqlite_Prepare_Statement_Run;
};

export type Tests_Worker_LocalD1_WrapSqlite_Returns_Sqlite_Prepare = (sql: string) => Tests_Worker_LocalD1_WrapSqlite_Returns_Sqlite_Prepare_Statement;

export type Tests_Worker_LocalD1_WrapSqlite_Returns_Sqlite = {
  exec: Tests_Worker_LocalD1_WrapSqlite_Returns_Sqlite_Exec;
  prepare: Tests_Worker_LocalD1_WrapSqlite_Returns_Sqlite_Prepare;
};

export type Tests_Worker_LocalD1_WrapSqlite_Returns_Queries = string[];

export type Tests_Worker_LocalD1_WrapSqlite_Returns_FailOn = (fragment: string, message: string) => void;

export type Tests_Worker_LocalD1_WrapSqlite_Returns_ClearFailures = () => void;

export type Tests_Worker_LocalD1_WrapSqlite_Returns = {
  binding: Tests_Worker_LocalD1_WrapSqlite_Returns_Binding;
  sqlite: Tests_Worker_LocalD1_WrapSqlite_Returns_Sqlite;
  queries: Tests_Worker_LocalD1_WrapSqlite_Returns_Queries;
  failOn: Tests_Worker_LocalD1_WrapSqlite_Returns_FailOn;
  clearFailures: Tests_Worker_LocalD1_WrapSqlite_Returns_ClearFailures;
};

export type Tests_Worker_LocalD1_WrapSqlite_Failures = Map<string, string>;

export type Tests_Worker_LocalD1_WrapSqlite_Queries = string[];

export type Tests_Worker_LocalD1_WrapSqlite_Binding_Prepare = (sql: string) => unknown;

export type Tests_Worker_LocalD1_WrapSqlite_Binding_Batch_Statements_Item_Sql = string;

export type Tests_Worker_LocalD1_WrapSqlite_Binding_Batch_Statements_Item_Params = Array<null | number | string>;

export type Tests_Worker_LocalD1_WrapSqlite_Binding_Batch_Statements_Item = {
  sql: Tests_Worker_LocalD1_WrapSqlite_Binding_Batch_Statements_Item_Sql;
  params: Tests_Worker_LocalD1_WrapSqlite_Binding_Batch_Statements_Item_Params;
};

export type Tests_Worker_LocalD1_WrapSqlite_Binding_Batch_Statements = Tests_Worker_LocalD1_WrapSqlite_Binding_Batch_Statements_Item[];

export type Tests_Worker_LocalD1_WrapSqlite_Binding_Batch = (statements: Tests_Worker_LocalD1_WrapSqlite_Binding_Batch_Statements) => Promise<unknown>;

export type Tests_Worker_LocalD1_WrapSqlite_Binding = {
  prepare: Tests_Worker_LocalD1_WrapSqlite_Binding_Prepare;
  batch: Tests_Worker_LocalD1_WrapSqlite_Binding_Batch;
};

export type Tests_Worker_LocalD1_WrapSqlite_Opaque = unknown;
