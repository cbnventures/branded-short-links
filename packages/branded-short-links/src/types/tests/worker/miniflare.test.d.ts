import type * as WranglerModule from 'wrangler';
import type { TestHarness, WorkerHandle } from 'wrangler';

import type { Lib_Schema_DatabaseConfig } from '../../lib/schema.d.ts';

/**
 * Tests - Worker - Miniflare.
 *
 * @since UNRELEASED
 */

export type Tests_Worker_Miniflare_PackageDir = string;

export type Tests_Worker_Miniflare_Pepper = string;

export type Tests_Worker_Miniflare_WorkerConfig = Lib_Schema_DatabaseConfig & {};

export type Tests_Worker_Miniflare_TempDir = string | undefined;

export type Tests_Worker_Miniflare_Server = TestHarness | undefined;

export type Tests_Worker_Miniflare_HarnessWorker_Env_BslDb = D1Database;

export type Tests_Worker_Miniflare_HarnessWorker_Env_BslAuthDb = D1Database;

export type Tests_Worker_Miniflare_HarnessWorker_Env = {
  BSL_DB: Tests_Worker_Miniflare_HarnessWorker_Env_BslDb;
  BSL_AUTH_DB: Tests_Worker_Miniflare_HarnessWorker_Env_BslAuthDb;
};

export type Tests_Worker_Miniflare_HarnessWorker = WorkerHandle<Tests_Worker_Miniflare_HarnessWorker_Env> | undefined;

/**
 * Tests - Worker - Miniflare - Current Worker.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_Miniflare_CurrentWorker_Returns_Env_BslDb = D1Database;

export type Tests_Worker_Miniflare_CurrentWorker_Returns_Env_BslAuthDb = D1Database;

export type Tests_Worker_Miniflare_CurrentWorker_Returns_Env = {
  BSL_DB: Tests_Worker_Miniflare_CurrentWorker_Returns_Env_BslDb;
  BSL_AUTH_DB: Tests_Worker_Miniflare_CurrentWorker_Returns_Env_BslAuthDb;
};

export type Tests_Worker_Miniflare_CurrentWorker_Returns = WorkerHandle<Tests_Worker_Miniflare_CurrentWorker_Returns_Env>;

/**
 * Tests - Worker - Miniflare - Database Mode On Miniflare.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ActiveKey = string;

export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_LegacyKey = string;

export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_AdminKey = string;

export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_PreviousEnv = Map<string, string | undefined>;

export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_EntryPath = string;

export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_IsolatedEnv = Record<string, string>;

export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_Wrangler = typeof WranglerModule;

export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_Env_BslDb = D1Database;

export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_Env_BslAuthDb = D1Database;

export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_Env = {
  BSL_DB: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_Env_BslDb;
  BSL_AUTH_DB: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_Env_BslAuthDb;
};

/**
 * Tests - Worker - Miniflare - Database Mode On Miniflare - Answers The V1 Errors The Old Apps Expect.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_AnswersTheV1ErrorsTheOldAppsExpect_RejectedResponses = Array<Awaited<ReturnType<TestHarness['fetch']>>>;

export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_AnswersTheV1ErrorsTheOldAppsExpect_ErrorJsons = Array<Record<string, string>>;

export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_AnswersTheV1ErrorsTheOldAppsExpect_PostResponse = Awaited<ReturnType<TestHarness['fetch']>>;

export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_AnswersTheV1ErrorsTheOldAppsExpect_HeadResponse = Awaited<ReturnType<TestHarness['fetch']>>;

/**
 * Tests - Worker - Miniflare - Database Mode On Miniflare - Apply D1 Migrations To Separate Databases.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ApplyD1MigrationsToSeparateDatabases_Env_BslDb = D1Database;

export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ApplyD1MigrationsToSeparateDatabases_Env_BslAuthDb = D1Database;

export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ApplyD1MigrationsToSeparateDatabases_Env = {
  BSL_DB: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ApplyD1MigrationsToSeparateDatabases_Env_BslDb;
  BSL_AUTH_DB: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ApplyD1MigrationsToSeparateDatabases_Env_BslAuthDb;
};

export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ApplyD1MigrationsToSeparateDatabases_ContentTables = string[];

export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ApplyD1MigrationsToSeparateDatabases_AuthTables = string[];

/**
 * Tests - Worker - Miniflare - Database Mode On Miniflare - Prunes Old Click Counts On The Cron Only While The Markers Match.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_PrunesOldClickCountsOnTheCronOnlyWhileTheMarkersMatch_Env_BslDb = D1Database;

export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_PrunesOldClickCountsOnTheCronOnlyWhileTheMarkersMatch_Env_BslAuthDb = D1Database;

export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_PrunesOldClickCountsOnTheCronOnlyWhileTheMarkersMatch_Env = {
  BSL_DB: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_PrunesOldClickCountsOnTheCronOnlyWhileTheMarkersMatch_Env_BslDb;
  BSL_AUTH_DB: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_PrunesOldClickCountsOnTheCronOnlyWhileTheMarkersMatch_Env_BslAuthDb;
};

export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_PrunesOldClickCountsOnTheCronOnlyWhileTheMarkersMatch_OldDayCounts = number[];

/**
 * Tests - Worker - Miniflare - Database Mode On Miniflare - Redirects From D1 And Counts Only Get Requests.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_RedirectsFromD1AndCountsOnlyGetRequests_HeadResponse = Awaited<ReturnType<TestHarness['fetch']>>;

export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_RedirectsFromD1AndCountsOnlyGetRequests_GetResponse = Awaited<ReturnType<TestHarness['fetch']>>;

export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_RedirectsFromD1AndCountsOnlyGetRequests_Env_BslDb = D1Database;

export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_RedirectsFromD1AndCountsOnlyGetRequests_Env_BslAuthDb = D1Database;

export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_RedirectsFromD1AndCountsOnlyGetRequests_Env = {
  BSL_DB: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_RedirectsFromD1AndCountsOnlyGetRequests_Env_BslDb;
  BSL_AUTH_DB: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_RedirectsFromD1AndCountsOnlyGetRequests_Env_BslAuthDb;
};

export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_RedirectsFromD1AndCountsOnlyGetRequests_Clicks = number;

/**
 * Tests - Worker - Miniflare - Database Mode On Miniflare - Returns 404 When No Token Is Active.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_Returns404WhenNoTokenIsActive_Env_BslDb = D1Database;

export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_Returns404WhenNoTokenIsActive_Env_BslAuthDb = D1Database;

export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_Returns404WhenNoTokenIsActive_Env = {
  BSL_DB: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_Returns404WhenNoTokenIsActive_Env_BslDb;
  BSL_AUTH_DB: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_Returns404WhenNoTokenIsActive_Env_BslAuthDb;
};

export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_Returns404WhenNoTokenIsActive_Response = Awaited<ReturnType<TestHarness['fetch']>>;

/**
 * Tests - Worker - Miniflare - Database Mode On Miniflare - Serves The V1 Links Api From D1.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ServesTheV1LinksApiFromD1_Response = Awaited<ReturnType<TestHarness['fetch']>>;

export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ServesTheV1LinksApiFromD1_Json = unknown;

/**
 * Tests - Worker - Miniflare - Database Mode On Miniflare - Serves The V2 Api From D1.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ServesTheV2ApiFromD1_AdminAuthorization = string;

export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ServesTheV2ApiFromD1_SessionJson = Record<string, unknown>;

export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ServesTheV2ApiFromD1_Created = Awaited<ReturnType<TestHarness['fetch']>>;

export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ServesTheV2ApiFromD1_CreatedJson_Link = Record<string, string>;

export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ServesTheV2ApiFromD1_CreatedJson = {
  link: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ServesTheV2ApiFromD1_CreatedJson_Link;
};

export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ServesTheV2ApiFromD1_Changed = Awaited<ReturnType<TestHarness['fetch']>>;

export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ServesTheV2ApiFromD1_Redirect = Awaited<ReturnType<TestHarness['fetch']>>;

export type Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ServesTheV2ApiFromD1_ViewerPost = Awaited<ReturnType<TestHarness['fetch']>>;

/**
 * Tests - Worker - Miniflare - Hash Key.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_Miniflare_HashKey_Key = string;

export type Tests_Worker_Miniflare_HashKey_Returns = string;

/**
 * Tests - Worker - Miniflare - Is Shipped Table.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_Miniflare_IsShippedTable_Name = string;

export type Tests_Worker_Miniflare_IsShippedTable_Returns = boolean;

/**
 * Tests - Worker - Miniflare - Read New Clicks.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_Miniflare_ReadNewClicks_Database = D1Database;

export type Tests_Worker_Miniflare_ReadNewClicks_AttemptsLeft = number;

export type Tests_Worker_Miniflare_ReadNewClicks_Returns = Promise<number>;

export type Tests_Worker_Miniflare_ReadNewClicks_Row = Record<string, unknown> | null;

export type Tests_Worker_Miniflare_ReadNewClicks_Clicks = number;
