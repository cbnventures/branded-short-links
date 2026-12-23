import type { Mock, vi } from 'vitest';

import type { Shared_D1SignInRateLimit, Shared_D1SignInRateLimit_Limit, Shared_D1WorkerEnv } from '../../shared.d.ts';
import type { Worker_Index_CreateWorker_Returns } from '../../worker/index.d.ts';
import type { Tests_Worker_LocalD1_CreateDatabaseHarness_Notifiers, Tests_Worker_LocalD1_CreateDatabaseHarness_Returns } from './local-d1.d.ts';

/**
 * Tests - Worker - App API V2 Safety.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AppApiV2Safety_ViewerKey = string;

export type Tests_Worker_AppApiV2Safety_EditorKey = string;

export type Tests_Worker_AppApiV2Safety_AdminKey = string;

/**
 * Tests - Worker - App API V2 Safety - Config Request.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AppApiV2Safety_ConfigRequest_Worker = Worker_Index_CreateWorker_Returns & {};

export type Tests_Worker_AppApiV2Safety_ConfigRequest_Limit = Shared_D1SignInRateLimit_Limit;

export type Tests_Worker_AppApiV2Safety_ConfigRequest_Path = string;

export type Tests_Worker_AppApiV2Safety_ConfigRequest_Address = string;

export type Tests_Worker_AppApiV2Safety_ConfigRequest_Key = string;

export type Tests_Worker_AppApiV2Safety_ConfigRequest_Returns = Promise<Response>;

/**
 * Tests - Worker - App API V2 Safety - Never Settles.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AppApiV2Safety_NeverSettles_Returns = Promise<unknown>;

/**
 * Tests - Worker - App API V2 Safety - Request From.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AppApiV2Safety_RequestFrom_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_AppApiV2Safety_RequestFrom_Env = Shared_D1WorkerEnv<D1Database, SendEmail>;

export type Tests_Worker_AppApiV2Safety_RequestFrom_Path = string;

export type Tests_Worker_AppApiV2Safety_RequestFrom_Address = string;

export type Tests_Worker_AppApiV2Safety_RequestFrom_Key = string;

export type Tests_Worker_AppApiV2Safety_RequestFrom_Returns = Promise<Response>;

/**
 * Tests - Worker - App API V2 Safety - Seed Harness.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AppApiV2Safety_SeedHarness_Notifiers = Tests_Worker_LocalD1_CreateDatabaseHarness_Notifiers & {};

export type Tests_Worker_AppApiV2Safety_SeedHarness_Returns = Promise<Tests_Worker_LocalD1_CreateDatabaseHarness_Returns>;

export type Tests_Worker_AppApiV2Safety_SeedHarness_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

/**
 * Tests - Worker - App API V2 Safety - Signed In.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AppApiV2Safety_SignedIn_Name = string;

export type Tests_Worker_AppApiV2Safety_SignedIn_Key = string;

export type Tests_Worker_AppApiV2Safety_SignedIn_Method = string;

export type Tests_Worker_AppApiV2Safety_SignedIn_Body = unknown;

export type Tests_Worker_AppApiV2Safety_SignedIn_IfMatch = string;

export type Tests_Worker_AppApiV2Safety_SignedIn_Returns = RequestInit;

export type Tests_Worker_AppApiV2Safety_SignedIn_Headers = Record<string, string>;

export type Tests_Worker_AppApiV2Safety_SignedIn_Init = RequestInit;

/**
 * Tests - Worker - App API V2 Safety - V2 Etags Across Restores - Answers412 To An Etag From Before A Restore.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_Answers412ToAnEtagFromBeforeARestore_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_Answers412ToAnEtagFromBeforeARestore_Statuses = number[];

export type Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_Answers412ToAnEtagFromBeforeARestore_ListJson_Links = Array<Record<string, unknown>>;

export type Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_Answers412ToAnEtagFromBeforeARestore_ListJson = {
  links: Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_Answers412ToAnEtagFromBeforeARestore_ListJson_Links;
};

export type Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_Answers412ToAnEtagFromBeforeARestore_TrackersJson_Trackers = Array<Record<string, unknown>>;

export type Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_Answers412ToAnEtagFromBeforeARestore_TrackersJson = {
  trackers: Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_Answers412ToAnEtagFromBeforeARestore_TrackersJson_Trackers;
};

/**
 * Tests - Worker - App API V2 Safety - V2 Etags Across Restores - Answers412 To A Weak Etag.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_Answers412ToAWeakEtag_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_Answers412ToAWeakEtag_Statuses = number[];

/**
 * Tests - Worker - App API V2 Safety - V2 Etags Across Restores - Requires If Match To Delete A Link Or Tracker.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_RequiresIfMatchToDeleteALinkOrTracker_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_RequiresIfMatchToDeleteALinkOrTracker_Responses = Response[];

export type Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_RequiresIfMatchToDeleteALinkOrTracker_Errors = unknown[][];

export type Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_RequiresIfMatchToDeleteALinkOrTracker_ErrorJson = Record<string, unknown>;

export type Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_RequiresIfMatchToDeleteALinkOrTracker_RowCounts = Record<string, unknown>[];

/**
 * Tests - Worker - App API V2 Safety - V2 Restore Barrier - Pauses Content Writes Before Reading The Content Schema.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AppApiV2Safety_V2RestoreBarrier_PausesContentWritesBeforeReadingTheContentSchema_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_AppApiV2Safety_V2RestoreBarrier_PausesContentWritesBeforeReadingTheContentSchema_Results = unknown[][];

export type Tests_Worker_AppApiV2Safety_V2RestoreBarrier_PausesContentWritesBeforeReadingTheContentSchema_Response = Response;

export type Tests_Worker_AppApiV2Safety_V2RestoreBarrier_PausesContentWritesBeforeReadingTheContentSchema_ErrorJson = Record<string, unknown>;

/**
 * Tests - Worker - App API V2 Safety - V2 Session Probe - Answers The Fallback Url From The Settings Already In Memory.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheFallbackUrlFromTheSettingsAlreadyInMemory_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheFallbackUrlFromTheSettingsAlreadyInMemory_QueryCount = number;

export type Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheFallbackUrlFromTheSettingsAlreadyInMemory_Json_Deployment_FallbackUrl = string | null;

export type Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheFallbackUrlFromTheSettingsAlreadyInMemory_Json_Deployment = {
  fallback_url: Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheFallbackUrlFromTheSettingsAlreadyInMemory_Json_Deployment_FallbackUrl;
};

export type Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheFallbackUrlFromTheSettingsAlreadyInMemory_Json = {
  deployment: Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheFallbackUrlFromTheSettingsAlreadyInMemory_Json_Deployment;
};

/**
 * Tests - Worker - App API V2 Safety - V2 Session Probe - Answers The Session Without The Content Database Binding.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheSessionWithoutTheContentDatabaseBinding_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheSessionWithoutTheContentDatabaseBinding_Env = Shared_D1WorkerEnv<D1Database, SendEmail>;

export type Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheSessionWithoutTheContentDatabaseBinding_Response = Response;

export type Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheSessionWithoutTheContentDatabaseBinding_Json_Role = string;

export type Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheSessionWithoutTheContentDatabaseBinding_Json_TokenName = string;

export type Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheSessionWithoutTheContentDatabaseBinding_Json_Deployment_FallbackUrl = string | null;

export type Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheSessionWithoutTheContentDatabaseBinding_Json_Deployment = {
  fallback_url: Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheSessionWithoutTheContentDatabaseBinding_Json_Deployment_FallbackUrl;
};

export type Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheSessionWithoutTheContentDatabaseBinding_Json = {
  role: Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheSessionWithoutTheContentDatabaseBinding_Json_Role;
  token_name: Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheSessionWithoutTheContentDatabaseBinding_Json_TokenName;
  deployment: Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheSessionWithoutTheContentDatabaseBinding_Json_Deployment;
};

/**
 * Tests - Worker - App API V2 Safety - V2 Session Probe - Answers The Session Without Waiting For A Slow Content Database.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheSessionWithoutWaitingForASlowContentDatabase_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheSessionWithoutWaitingForASlowContentDatabase_HangingStatement = Record<string, unknown>;

export type Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheSessionWithoutWaitingForASlowContentDatabase_Outcome = number | string;

/**
 * Tests - Worker - App API V2 Safety - V2 Sign In Bookkeeping - Answers The Session Without The Content Database.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AppApiV2Safety_V2SignInBookkeeping_AnswersTheSessionWithoutTheContentDatabase_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_AppApiV2Safety_V2SignInBookkeeping_AnswersTheSessionWithoutTheContentDatabase_OutageJson = Record<string, unknown>;

export type Tests_Worker_AppApiV2Safety_V2SignInBookkeeping_AnswersTheSessionWithoutTheContentDatabase_OutdatedResponse = Response;

/**
 * Tests - Worker - App API V2 Safety - V2 Sign In Bookkeeping - Marks A Token Used Only After Its Role Is Allowed.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AppApiV2Safety_V2SignInBookkeeping_MarksATokenUsedOnlyAfterItsRoleIsAllowed_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_AppApiV2Safety_V2SignInBookkeeping_MarksATokenUsedOnlyAfterItsRoleIsAllowed_Forbidden = Response;

export type Tests_Worker_AppApiV2Safety_V2SignInBookkeeping_MarksATokenUsedOnlyAfterItsRoleIsAllowed_BeforeRows = Record<string, unknown>[];

export type Tests_Worker_AppApiV2Safety_V2SignInBookkeeping_MarksATokenUsedOnlyAfterItsRoleIsAllowed_Allowed = Response;

export type Tests_Worker_AppApiV2Safety_V2SignInBookkeeping_MarksATokenUsedOnlyAfterItsRoleIsAllowed_AfterRows = Record<string, unknown>[];

/**
 * Tests - Worker - App API V2 Safety - V2 Sign In Rate Limit - Keeps The Isolate Block List Bounded.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AppApiV2Safety_V2SignInRateLimit_KeepsTheIsolateBlockListBounded_SignInRateLimit = Shared_D1SignInRateLimit;

export type Tests_Worker_AppApiV2Safety_V2SignInRateLimit_KeepsTheIsolateBlockListBounded_FullCount = number;

/**
 * Tests - Worker - App API V2 Safety - V2 Sign In Rate Limit - Lets A Correct Key In From A Blocked Address.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AppApiV2Safety_V2SignInRateLimit_LetsACorrectKeyInFromABlockedAddress_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_AppApiV2Safety_V2SignInRateLimit_LetsACorrectKeyInFromABlockedAddress_Limit = Mock<Tests_Worker_AppApiV2Safety_V2SignInRateLimit_LetsACorrectKeyInFromABlockedAddress_LimitProcedure>;

export type Tests_Worker_AppApiV2Safety_V2SignInRateLimit_LetsACorrectKeyInFromABlockedAddress_LimitProcedure = Shared_D1SignInRateLimit_Limit;

export type Tests_Worker_AppApiV2Safety_V2SignInRateLimit_LetsACorrectKeyInFromABlockedAddress_Env_BslSignInRateLimit = Shared_D1SignInRateLimit;

export type Tests_Worker_AppApiV2Safety_V2SignInRateLimit_LetsACorrectKeyInFromABlockedAddress_Env = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns['env'] & {
  BSL_SIGN_IN_RATE_LIMIT: Tests_Worker_AppApiV2Safety_V2SignInRateLimit_LetsACorrectKeyInFromABlockedAddress_Env_BslSignInRateLimit;
};

export type Tests_Worker_AppApiV2Safety_V2SignInRateLimit_LetsACorrectKeyInFromABlockedAddress_Statuses = number[];

export type Tests_Worker_AppApiV2Safety_V2SignInRateLimit_LetsACorrectKeyInFromABlockedAddress_V1Rejected = Response;

/**
 * Tests - Worker - App API V2 Safety - V2 Sign In Rate Limit - Lets A Correct Key In From A Blocked Address In Config Mode.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AppApiV2Safety_V2SignInRateLimit_LetsACorrectKeyInFromABlockedAddressInConfigMode_Limit = Mock<Tests_Worker_AppApiV2Safety_V2SignInRateLimit_LetsACorrectKeyInFromABlockedAddressInConfigMode_LimitProcedure>;

export type Tests_Worker_AppApiV2Safety_V2SignInRateLimit_LetsACorrectKeyInFromABlockedAddressInConfigMode_LimitProcedure = Shared_D1SignInRateLimit_Limit;

export type Tests_Worker_AppApiV2Safety_V2SignInRateLimit_LetsACorrectKeyInFromABlockedAddressInConfigMode_Worker = Worker_Index_CreateWorker_Returns & {};

export type Tests_Worker_AppApiV2Safety_V2SignInRateLimit_LetsACorrectKeyInFromABlockedAddressInConfigMode_Statuses = number[];

/**
 * Tests - Worker - App API V2 Safety - V2 Token Changes - Refuses Token Changes Made With An Old Pepper.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesMadeWithAnOldPepper_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesMadeWithAnOldPepper_Created = Response;

export type Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesMadeWithAnOldPepper_CreatedJson = Record<string, unknown>;

export type Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesMadeWithAnOldPepper_Revoked = Response;

export type Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesMadeWithAnOldPepper_RevokedJson = Record<string, unknown>;

/**
 * Tests - Worker - App API V2 Safety - V2 Token Changes - Refuses Token Changes While A Cli Command Holds The Lock.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesWhileACliCommandHoldsTheLock_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesWhileACliCommandHoldsTheLock_Created = Response;

export type Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesWhileACliCommandHoldsTheLock_CreatedJson = Record<string, unknown>;

export type Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesWhileACliCommandHoldsTheLock_Revoked = Response;

export type Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesWhileACliCommandHoldsTheLock_RevokedJson = Record<string, unknown>;

export type Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesWhileACliCommandHoldsTheLock_TokenRows = Record<string, unknown>[];

export type Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesWhileACliCommandHoldsTheLock_AfterExpiry = Response;

/**
 * Tests - Worker - App API V2 Safety - V2 Token Changes - Sends Token Created With The Name And Role But Never The Key.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AppApiV2Safety_V2TokenChanges_SendsTokenCreatedWithTheNameAndRoleButNeverTheKey_MockFetchFn = ReturnType<typeof vi.fn>;

export type Tests_Worker_AppApiV2Safety_V2TokenChanges_SendsTokenCreatedWithTheNameAndRoleButNeverTheKey_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_AppApiV2Safety_V2TokenChanges_SendsTokenCreatedWithTheNameAndRoleButNeverTheKey_CreatedJson = Record<string, unknown>;

export type Tests_Worker_AppApiV2Safety_V2TokenChanges_SendsTokenCreatedWithTheNameAndRoleButNeverTheKey_CreatedKey = string;

export type Tests_Worker_AppApiV2Safety_V2TokenChanges_SendsTokenCreatedWithTheNameAndRoleButNeverTheKey_Bodies = string[];

/**
 * Tests - Worker - App API V2 Safety - V2 Tracker Answers - Answers Only The Known Fields Of Every Tracker Type.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AppApiV2Safety_V2TrackerAnswers_AnswersOnlyTheKnownFieldsOfEveryTrackerType_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_AppApiV2Safety_V2TrackerAnswers_AnswersOnlyTheKnownFieldsOfEveryTrackerType_TrackerRows = Array<[string, string, string, Record<string, unknown>]>;

export type Tests_Worker_AppApiV2Safety_V2TrackerAnswers_AnswersOnlyTheKnownFieldsOfEveryTrackerType_Text = string;

export type Tests_Worker_AppApiV2Safety_V2TrackerAnswers_AnswersOnlyTheKnownFieldsOfEveryTrackerType_Json = Record<string, unknown>;

/**
 * Tests - Worker - App API V2 Safety - V2 Tracker Answers - Never Answers A Url Path That Holds A Credential.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AppApiV2Safety_V2TrackerAnswers_NeverAnswersAUrlPathThatHoldsACredential_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_AppApiV2Safety_V2TrackerAnswers_NeverAnswersAUrlPathThatHoldsACredential_Created = Response;

export type Tests_Worker_AppApiV2Safety_V2TrackerAnswers_NeverAnswersAUrlPathThatHoldsACredential_CreatedText = string;

export type Tests_Worker_AppApiV2Safety_V2TrackerAnswers_NeverAnswersAUrlPathThatHoldsACredential_Listed = Response;

export type Tests_Worker_AppApiV2Safety_V2TrackerAnswers_NeverAnswersAUrlPathThatHoldsACredential_ListedText = string;
