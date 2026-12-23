import type {
  Shared_CloudflareD1Result,
  Shared_CloudflareD1Statement,
  Shared_PendingFakeWrite,
} from '../../../shared.d.ts';
import type {
  Tests_Worker_LocalD1_CreateMemoryCache_Returns,
  Tests_Worker_LocalD1_CreateRecordingCtx_Returns,
  Tests_Worker_LocalD1_WrapSqlite_Sqlite,
} from '../../worker/local-d1.d.ts';

/**
 * Tests - CLI - Commands - Database Fake - Create Cloudflare Fake.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Database_Id = string;

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Database_Name = string;

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Database_Sqlite = Tests_Worker_LocalD1_WrapSqlite_Sqlite & {};

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Database_Applied = string[];

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Database = {
  id: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Database_Id;
  name: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Database_Name;
  sqlite: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Database_Sqlite;
  applied: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Database_Applied;
};

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Databases = Map<string, Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Database>;

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Failures = Map<string, string>;

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_BeforeBatch = Map<string, () => void>;

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_LostAnswers = Set<string>;

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_DelayedWrites = Set<string>;

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_PendingWrites = Shared_PendingFakeWrite[];

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Worker_Exists = boolean;

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Worker_BoundIds = string[];

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Worker_Deployments = string[];

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Worker_Secrets = Map<string, string>;

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Worker_BundledConfig = unknown;

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Worker = {
  exists: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Worker_Exists;
  boundIds: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Worker_BoundIds;
  deployments: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Worker_Deployments;
  secrets: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Worker_Secrets;
  bundledConfig: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Worker_BundledConfig;
};

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_DeployMode = 'success' | 'fail' | 'unknown';

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_DatabaseLimit = number;

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Calls = string[];

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Snapshots = Map<string, Map<string, Record<string, unknown>[]>>;

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_TimeTravelMode = 'success' | 'rejected' | 'uncertain' | 'uncertain-applied';

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_SessionChecks = number;

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_SessionFailures = number;

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Waits = number[];

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_ApiCalls = string[];

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_TakeSnapshot = (name: string, at: string) => void;

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_AddDatabase = (name: string) => Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Database;

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_FindByName = (name: string) => Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Database | undefined;

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Request = (path: string, init?: RequestInit) => Promise<Response>;

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns = {
  databases: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Databases;
  failures: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Failures;
  beforeBatch: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_BeforeBatch;
  lostAnswers: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_LostAnswers;
  delayedWrites: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_DelayedWrites;
  pendingWrites: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_PendingWrites;
  worker: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Worker;
  deployMode: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_DeployMode;
  databaseLimit: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_DatabaseLimit;
  calls: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Calls;
  snapshots: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Snapshots;
  timeTravelMode: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_TimeTravelMode;
  sessionChecks: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_SessionChecks;
  sessionFailures: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_SessionFailures;
  waits: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Waits;
  apiCalls: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_ApiCalls;
  takeSnapshot: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_TakeSnapshot;
  addDatabase: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_AddDatabase;
  findByName: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_FindByName;
  request: Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Request;
};

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Databases = Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Databases & {};

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Failures = Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Failures & {};

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_BeforeBatch = Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_BeforeBatch & {};

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_LostAnswers = Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_LostAnswers & {};

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_DelayedWrites = Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_DelayedWrites & {};

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Fake = Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns & {};

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_SnapshotDatabase = Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Database | undefined;

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Id = string;

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Sqlite = Tests_Worker_LocalD1_WrapSqlite_Sqlite & {};

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_MemoryCache = Tests_Worker_LocalD1_CreateMemoryCache_Returns & {};

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Recorder = Tests_Worker_LocalD1_CreateRecordingCtx_Returns & {};

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_ContentDatabase = Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Database | undefined;

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_AuthDatabase = Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Database | undefined;

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Pepper = string | undefined;

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Response = Response;

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Database = Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Database | undefined;

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_TargetDatabase = Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Database | undefined;

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Failure = string;

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_MigrationsDir = string;

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_AppliedRows = Record<string, unknown>[];

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_RestoredDatabase = Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Returns_Database | undefined;

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_Snapshot = Map<string, Record<string, unknown>[]> | undefined;

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_SessionResponse = Response;

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_SessionBody = unknown;

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_ApiResponse = Response;

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_ApiText = string;

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_BoundIds = string[];

export type Tests_Cli_Commands_DatabaseFake_CreateCloudflareFake_BundledConfigPath = string;

/**
 * Tests - CLI - Commands - Database Fake - Read Tables.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseFake_ReadTables_Sqlite = Tests_Worker_LocalD1_WrapSqlite_Sqlite & {};

export type Tests_Cli_Commands_DatabaseFake_ReadTables_Returns = Map<string, Record<string, unknown>[]>;

export type Tests_Cli_Commands_DatabaseFake_ReadTables_Tables = Map<string, Record<string, unknown>[]>;

export type Tests_Cli_Commands_DatabaseFake_ReadTables_TableName = string;

/**
 * Tests - CLI - Commands - Database Fake - Run Fake Batch.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Fake_Databases_Database_Sqlite = Tests_Worker_LocalD1_WrapSqlite_Sqlite & {};

export type Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Fake_Databases_Database = {
  sqlite: Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Fake_Databases_Database_Sqlite;
};

export type Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Fake_Databases = Map<string, Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Fake_Databases_Database>;

export type Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Fake_Failures = Map<string, string>;

export type Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Fake_BeforeBatch = Map<string, () => void>;

export type Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Fake_LostAnswers = Set<string>;

export type Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Fake_DelayedWrites = Set<string>;

export type Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Fake_PendingWrites = Shared_PendingFakeWrite[];

export type Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Fake = {
  databases: Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Fake_Databases;
  failures: Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Fake_Failures;
  beforeBatch: Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Fake_BeforeBatch;
  lostAnswers: Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Fake_LostAnswers;
  delayedWrites: Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Fake_DelayedWrites;
  pendingWrites: Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Fake_PendingWrites;
};

export type Tests_Cli_Commands_DatabaseFake_RunFakeBatch_DatabaseId = string;

export type Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Statements = Shared_CloudflareD1Statement[];

export type Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Returns = Promise<Shared_CloudflareD1Result[]>;

export type Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Database = Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Fake_Databases_Database | undefined;

export type Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Results = Shared_CloudflareD1Result[];

export type Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Prepared = ReturnType<Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Fake_Databases_Database_Sqlite['prepare']>;

export type Tests_Cli_Commands_DatabaseFake_RunFakeBatch_NormalizedSql = string;

export type Tests_Cli_Commands_DatabaseFake_RunFakeBatch_Message = string;

/**
 * Tests - CLI - Commands - Database Fake - Silence Output.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseFake_SilenceOutput_Returns = () => string;

export type Tests_Cli_Commands_DatabaseFake_SilenceOutput_Lines = string[];

/**
 * Tests - CLI - Commands - Database Fake - Write Json.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseFake_WriteJson_Path = string;

export type Tests_Cli_Commands_DatabaseFake_WriteJson_Value = unknown;

export type Tests_Cli_Commands_DatabaseFake_WriteJson_Returns = void;

/**
 * Tests - CLI - Commands - Database Fake - Write Tables.
 *
 * @since UNRELEASED
 */
export type Tests_Cli_Commands_DatabaseFake_WriteTables_Sqlite = Tests_Worker_LocalD1_WrapSqlite_Sqlite & {};

export type Tests_Cli_Commands_DatabaseFake_WriteTables_Tables = Map<string, Record<string, unknown>[]>;

export type Tests_Cli_Commands_DatabaseFake_WriteTables_Returns = void;

export type Tests_Cli_Commands_DatabaseFake_WriteTables_Columns = string[];

export type Tests_Cli_Commands_DatabaseFake_WriteTables_Value = null | number | string;
