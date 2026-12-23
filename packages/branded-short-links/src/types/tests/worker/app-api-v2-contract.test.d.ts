import type { Tests_Worker_LocalD1_CreateConfigHarness_Returns, Tests_Worker_LocalD1_CreateDatabaseHarness_Returns } from './local-d1.d.ts';

/**
 * Tests - Worker - App API V2 Contract.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AppApiV2Contract_DatabaseKeys = Record<'admin' | 'editor' | 'spare' | 'terminal' | 'viewer', string>;

export type Tests_Worker_AppApiV2Contract_ConfigKey = string;

export type Tests_Worker_AppApiV2Contract_TrackerSecrets = Record<'facebookStored' | 'ga4' | 'ntfy' | 'plainToken' | 'plainUrlToken' | 'posthog' | 'proxyToken' | 'proxyUrlPassword', string>;

export type Tests_Worker_AppApiV2Contract_ContractRoutes_Item_Method = string;

export type Tests_Worker_AppApiV2Contract_ContractRoutes_Item_Path = string;

export type Tests_Worker_AppApiV2Contract_ContractRoutes_Item_Body = Record<string, unknown>;

export type Tests_Worker_AppApiV2Contract_ContractRoutes_Item_IfMatch = string;

export type Tests_Worker_AppApiV2Contract_ContractRoutes_Item_Roles = Array<'admin' | 'editor' | 'viewer'>;

export type Tests_Worker_AppApiV2Contract_ContractRoutes_Item_Success = number;

export type Tests_Worker_AppApiV2Contract_ContractRoutes_Item_ContentWrite = boolean;

export type Tests_Worker_AppApiV2Contract_ContractRoutes_Item = {
  method: Tests_Worker_AppApiV2Contract_ContractRoutes_Item_Method;
  path: Tests_Worker_AppApiV2Contract_ContractRoutes_Item_Path;
  body?: Tests_Worker_AppApiV2Contract_ContractRoutes_Item_Body;
  ifMatch?: Tests_Worker_AppApiV2Contract_ContractRoutes_Item_IfMatch;
  roles: Tests_Worker_AppApiV2Contract_ContractRoutes_Item_Roles;
  success: Tests_Worker_AppApiV2Contract_ContractRoutes_Item_Success;
  contentWrite: Tests_Worker_AppApiV2Contract_ContractRoutes_Item_ContentWrite;
};

export type Tests_Worker_AppApiV2Contract_ContractRoutes = Tests_Worker_AppApiV2Contract_ContractRoutes_Item[];

export type Tests_Worker_AppApiV2Contract_ConfigModeConfig = Record<string, unknown>;

/**
 * Tests - Worker - App API V2 Contract - Basic Auth.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AppApiV2Contract_BasicAuth_Name = string;

export type Tests_Worker_AppApiV2Contract_BasicAuth_Key = string;

export type Tests_Worker_AppApiV2Contract_BasicAuth_Returns = string;

/**
 * Tests - Worker - App API V2 Contract - Route Init.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AppApiV2Contract_RouteInit_Route_Method = string;

export type Tests_Worker_AppApiV2Contract_RouteInit_Route_Path = string;

export type Tests_Worker_AppApiV2Contract_RouteInit_Route_Body = Record<string, unknown> | undefined;

export type Tests_Worker_AppApiV2Contract_RouteInit_Route_IfMatch = string | undefined;

export type Tests_Worker_AppApiV2Contract_RouteInit_Route_Roles = Array<'admin' | 'editor' | 'viewer'>;

export type Tests_Worker_AppApiV2Contract_RouteInit_Route_Success = number;

export type Tests_Worker_AppApiV2Contract_RouteInit_Route_ContentWrite = boolean;

export type Tests_Worker_AppApiV2Contract_RouteInit_Route = {
  method: Tests_Worker_AppApiV2Contract_RouteInit_Route_Method;
  path: Tests_Worker_AppApiV2Contract_RouteInit_Route_Path;
  body?: Tests_Worker_AppApiV2Contract_RouteInit_Route_Body;
  ifMatch?: Tests_Worker_AppApiV2Contract_RouteInit_Route_IfMatch;
  roles: Tests_Worker_AppApiV2Contract_RouteInit_Route_Roles;
  success: Tests_Worker_AppApiV2Contract_RouteInit_Route_Success;
  contentWrite: Tests_Worker_AppApiV2Contract_RouteInit_Route_ContentWrite;
};

export type Tests_Worker_AppApiV2Contract_RouteInit_Authorization = string | undefined;

export type Tests_Worker_AppApiV2Contract_RouteInit_Returns = RequestInit;

export type Tests_Worker_AppApiV2Contract_RouteInit_Headers = Record<string, string>;

export type Tests_Worker_AppApiV2Contract_RouteInit_Init = RequestInit;

/**
 * Tests - Worker - App API V2 Contract - Seed Database Worker.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AppApiV2Contract_SeedDatabaseWorker_Returns = Promise<Tests_Worker_LocalD1_CreateDatabaseHarness_Returns>;

export type Tests_Worker_AppApiV2Contract_SeedDatabaseWorker_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

/**
 * Tests - Worker - App API V2 Contract - V2 Binding Errors.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AppApiV2Contract_V2BindingErrors_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_AppApiV2Contract_V2BindingErrors_Env = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns['env'] & {};

export type Tests_Worker_AppApiV2Contract_V2BindingErrors_Response = Response;

export type Tests_Worker_AppApiV2Contract_V2BindingErrors_Json = Record<string, unknown>;

/**
 * Tests - Worker - App API V2 Contract - V2 Contract Matrix.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AppApiV2Contract_V2ContractMatrix_Allowed = boolean;

export type Tests_Worker_AppApiV2Contract_V2ContractMatrix_ExpectedStatus = string;

export type Tests_Worker_AppApiV2Contract_V2ContractMatrix_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_AppApiV2Contract_V2ContractMatrix_Response = Response;

export type Tests_Worker_AppApiV2Contract_V2ContractMatrix_Json = Record<string, unknown>;

export type Tests_Worker_AppApiV2Contract_V2ContractMatrix_UnauthenticatedHarness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_AppApiV2Contract_V2ContractMatrix_UnauthenticatedResponse = Response;

export type Tests_Worker_AppApiV2Contract_V2ContractMatrix_UnauthenticatedJson = Record<string, unknown>;

export type Tests_Worker_AppApiV2Contract_V2ContractMatrix_ConfigModeAnswer = string;

export type Tests_Worker_AppApiV2Contract_V2ContractMatrix_ConfigModeHarness = Tests_Worker_LocalD1_CreateConfigHarness_Returns & {};

export type Tests_Worker_AppApiV2Contract_V2ContractMatrix_ConfigModeResponse = Response;

export type Tests_Worker_AppApiV2Contract_V2ContractMatrix_ConfigModeJson = Record<string, unknown>;

export type Tests_Worker_AppApiV2Contract_V2ContractMatrix_UnauthenticatedConfigHarness = Tests_Worker_LocalD1_CreateConfigHarness_Returns & {};

export type Tests_Worker_AppApiV2Contract_V2ContractMatrix_UnauthenticatedConfigResponse = Response;

export type Tests_Worker_AppApiV2Contract_V2ContractMatrix_UnauthenticatedConfigJson = Record<string, unknown>;

export type Tests_Worker_AppApiV2Contract_V2ContractMatrix_PausedStates_Item_Label = string;

export type Tests_Worker_AppApiV2Contract_V2ContractMatrix_PausedStates_Item_Database = 'auth' | 'content';

export type Tests_Worker_AppApiV2Contract_V2ContractMatrix_PausedStates_Item_Key = string;

export type Tests_Worker_AppApiV2Contract_V2ContractMatrix_PausedStates_Item_Value = string;

export type Tests_Worker_AppApiV2Contract_V2ContractMatrix_PausedStates_Item_Reason = string;

export type Tests_Worker_AppApiV2Contract_V2ContractMatrix_PausedStates_Item = {
  label: Tests_Worker_AppApiV2Contract_V2ContractMatrix_PausedStates_Item_Label;
  database: Tests_Worker_AppApiV2Contract_V2ContractMatrix_PausedStates_Item_Database;
  key: Tests_Worker_AppApiV2Contract_V2ContractMatrix_PausedStates_Item_Key;
  value: Tests_Worker_AppApiV2Contract_V2ContractMatrix_PausedStates_Item_Value;
  reason: Tests_Worker_AppApiV2Contract_V2ContractMatrix_PausedStates_Item_Reason;
};

export type Tests_Worker_AppApiV2Contract_V2ContractMatrix_PausedStates = Tests_Worker_AppApiV2Contract_V2ContractMatrix_PausedStates_Item[];

export type Tests_Worker_AppApiV2Contract_V2ContractMatrix_PausedHarness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_AppApiV2Contract_V2ContractMatrix_PausedResponse = Response;

export type Tests_Worker_AppApiV2Contract_V2ContractMatrix_PausedJson = Record<string, unknown>;

/**
 * Tests - Worker - App API V2 Contract - V2 Contract Matrix - Keeps Reads And Token Writes Working While Content Writes Are Paused.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AppApiV2Contract_V2ContractMatrix_KeepsReadsAndTokenWritesWorkingWhileContentWritesArePaused_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_AppApiV2Contract_V2ContractMatrix_KeepsReadsAndTokenWritesWorkingWhileContentWritesArePaused_Statuses = number[];

/**
 * Tests - Worker - App API V2 Contract - V2 Interleaved Writes.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AppApiV2Contract_V2InterleavedWrites_Interleavings_Item_Label = string;

export type Tests_Worker_AppApiV2Contract_V2InterleavedWrites_Interleavings_Item_Method = string;

export type Tests_Worker_AppApiV2Contract_V2InterleavedWrites_Interleavings_Item_Path = string;

export type Tests_Worker_AppApiV2Contract_V2InterleavedWrites_Interleavings_Item_Body = Record<string, unknown>;

export type Tests_Worker_AppApiV2Contract_V2InterleavedWrites_Interleavings_Item_IfMatch = string;

export type Tests_Worker_AppApiV2Contract_V2InterleavedWrites_Interleavings_Item_Database = 'auth' | 'content';

export type Tests_Worker_AppApiV2Contract_V2InterleavedWrites_Interleavings_Item_Fragment = string;

export type Tests_Worker_AppApiV2Contract_V2InterleavedWrites_Interleavings_Item_Sql = string;

export type Tests_Worker_AppApiV2Contract_V2InterleavedWrites_Interleavings_Item_Status = number;

export type Tests_Worker_AppApiV2Contract_V2InterleavedWrites_Interleavings_Item_Error = string;

export type Tests_Worker_AppApiV2Contract_V2InterleavedWrites_Interleavings_Item = {
  label: Tests_Worker_AppApiV2Contract_V2InterleavedWrites_Interleavings_Item_Label;
  method: Tests_Worker_AppApiV2Contract_V2InterleavedWrites_Interleavings_Item_Method;
  path: Tests_Worker_AppApiV2Contract_V2InterleavedWrites_Interleavings_Item_Path;
  body?: Tests_Worker_AppApiV2Contract_V2InterleavedWrites_Interleavings_Item_Body;
  ifMatch?: Tests_Worker_AppApiV2Contract_V2InterleavedWrites_Interleavings_Item_IfMatch;
  database: Tests_Worker_AppApiV2Contract_V2InterleavedWrites_Interleavings_Item_Database;
  fragment: Tests_Worker_AppApiV2Contract_V2InterleavedWrites_Interleavings_Item_Fragment;
  sql: Tests_Worker_AppApiV2Contract_V2InterleavedWrites_Interleavings_Item_Sql;
  status: Tests_Worker_AppApiV2Contract_V2InterleavedWrites_Interleavings_Item_Status;
  error: Tests_Worker_AppApiV2Contract_V2InterleavedWrites_Interleavings_Item_Error;
};

export type Tests_Worker_AppApiV2Contract_V2InterleavedWrites_Interleavings = Tests_Worker_AppApiV2Contract_V2InterleavedWrites_Interleavings_Item[];

export type Tests_Worker_AppApiV2Contract_V2InterleavedWrites_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_AppApiV2Contract_V2InterleavedWrites_Response = Response;

export type Tests_Worker_AppApiV2Contract_V2InterleavedWrites_Json = Record<string, unknown>;

/**
 * Tests - Worker - App API V2 Contract - V2 Never Returns Secrets - Config Mode Never Returns Access Keys Or Tracker Secrets.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_ConfigModeNeverReturnsAccessKeysOrTrackerSecrets_ConfigHarness = Tests_Worker_LocalD1_CreateConfigHarness_Returns & {};

export type Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_ConfigModeNeverReturnsAccessKeysOrTrackerSecrets_Outputs = string[];

export type Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_ConfigModeNeverReturnsAccessKeysOrTrackerSecrets_Response = Response;

export type Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_ConfigModeNeverReturnsAccessKeysOrTrackerSecrets_V1Response = Response;

/**
 * Tests - Worker - App API V2 Contract - V2 Never Returns Secrets - Database Mode Never Returns Keys Hashes The Pepper The Terminal Key Or Tracker Secrets.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_ForbiddenValues = string[];

export type Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_Outputs = string[];

export type Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_Statuses = string[];

export type Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_ExpectedStatuses = string[];

export type Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_SweepHarness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_Response = Response;

export type Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_Rejected = Response;

export type Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_V1Response = Response;

export type Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_TrackersJson_Trackers = Array<Record<string, unknown>>;

export type Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_TrackersJson = {
  trackers: Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_TrackersJson_Trackers;
};

export type Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_Hints = unknown[][];

export type Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_CreatedJson = Record<string, unknown>;

export type Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_CreatedKey = string;

export type Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_CreatedKeyHash = string;

export type Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_CreatedOutputs = string[];
