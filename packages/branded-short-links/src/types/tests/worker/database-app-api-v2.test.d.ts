import type { Tests_Worker_LocalD1_CreateDatabaseHarness_Returns } from './local-d1.d.ts';

/**
 * Tests - Worker - Database App API V2.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApiV2_ViewerKey = string;

export type Tests_Worker_DatabaseAppApiV2_EditorKey = string;

export type Tests_Worker_DatabaseAppApiV2_AdminKey = string;

/**
 * Tests - Worker - Database App API V2 - As Admin.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApiV2_AsAdmin_Method = string;

export type Tests_Worker_DatabaseAppApiV2_AsAdmin_Body = unknown;

export type Tests_Worker_DatabaseAppApiV2_AsAdmin_IfMatch = string;

export type Tests_Worker_DatabaseAppApiV2_AsAdmin_Returns = RequestInit;

export type Tests_Worker_DatabaseAppApiV2_AsAdmin_Headers = Record<string, string>;

export type Tests_Worker_DatabaseAppApiV2_AsAdmin_Init = RequestInit;

/**
 * Tests - Worker - Database App API V2 - Seed Harness.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApiV2_SeedHarness_Returns = Promise<Tests_Worker_LocalD1_CreateDatabaseHarness_Returns>;

export type Tests_Worker_DatabaseAppApiV2_SeedHarness_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

/**
 * Tests - Worker - Database App API V2 - V2 Clicks - Answers Zero Filled Daily Buckets.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApiV2_V2Clicks_AnswersZeroFilledDailyBuckets_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseAppApiV2_V2Clicks_AnswersZeroFilledDailyBuckets_Json_Days = number;

export type Tests_Worker_DatabaseAppApiV2_V2Clicks_AnswersZeroFilledDailyBuckets_Json_Total = number;

export type Tests_Worker_DatabaseAppApiV2_V2Clicks_AnswersZeroFilledDailyBuckets_Json_Buckets_Item_Day = string;

export type Tests_Worker_DatabaseAppApiV2_V2Clicks_AnswersZeroFilledDailyBuckets_Json_Buckets_Item_Clicks = number;

export type Tests_Worker_DatabaseAppApiV2_V2Clicks_AnswersZeroFilledDailyBuckets_Json_Buckets_Item = {
  day: Tests_Worker_DatabaseAppApiV2_V2Clicks_AnswersZeroFilledDailyBuckets_Json_Buckets_Item_Day;
  clicks: Tests_Worker_DatabaseAppApiV2_V2Clicks_AnswersZeroFilledDailyBuckets_Json_Buckets_Item_Clicks;
};

export type Tests_Worker_DatabaseAppApiV2_V2Clicks_AnswersZeroFilledDailyBuckets_Json_Buckets = Tests_Worker_DatabaseAppApiV2_V2Clicks_AnswersZeroFilledDailyBuckets_Json_Buckets_Item[];

export type Tests_Worker_DatabaseAppApiV2_V2Clicks_AnswersZeroFilledDailyBuckets_Json = {
  days: Tests_Worker_DatabaseAppApiV2_V2Clicks_AnswersZeroFilledDailyBuckets_Json_Days;
  total: Tests_Worker_DatabaseAppApiV2_V2Clicks_AnswersZeroFilledDailyBuckets_Json_Total;
  buckets: Tests_Worker_DatabaseAppApiV2_V2Clicks_AnswersZeroFilledDailyBuckets_Json_Buckets;
};

export type Tests_Worker_DatabaseAppApiV2_V2Clicks_AnswersZeroFilledDailyBuckets_Buckets = Tests_Worker_DatabaseAppApiV2_V2Clicks_AnswersZeroFilledDailyBuckets_Json_Buckets;

export type Tests_Worker_DatabaseAppApiV2_V2Clicks_AnswersZeroFilledDailyBuckets_Statuses = number[];

/**
 * Tests - Worker - Database App API V2 - V2 Errors - Answers503 Daily Limit With The Next Utc Midnight.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApiV2_V2Errors_Answers503DailyLimitWithTheNextUtcMidnight_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseAppApiV2_V2Errors_Answers503DailyLimitWithTheNextUtcMidnight_Response = Response;

export type Tests_Worker_DatabaseAppApiV2_V2Errors_Answers503DailyLimitWithTheNextUtcMidnight_Json = Record<string, unknown>;

/**
 * Tests - Worker - Database App API V2 - V2 Errors - Answers503 Schema Outdated For An Older Schema.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApiV2_V2Errors_Answers503SchemaOutdatedForAnOlderSchema_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseAppApiV2_V2Errors_Answers503SchemaOutdatedForAnOlderSchema_Responses = Response[];

export type Tests_Worker_DatabaseAppApiV2_V2Errors_Answers503SchemaOutdatedForAnOlderSchema_Jsons = unknown[][];

export type Tests_Worker_DatabaseAppApiV2_V2Errors_Answers503SchemaOutdatedForAnOlderSchema_ErrorJson = Record<string, unknown>;

/**
 * Tests - Worker - Database App API V2 - V2 Links - Checks If Match And Issues A New Random Etag On Every Write.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApiV2_V2Links_ChecksIfMatchAndIssuesANewRandomEtagOnEveryWrite_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseAppApiV2_V2Links_ChecksIfMatchAndIssuesANewRandomEtagOnEveryWrite_Statuses = number[];

export type Tests_Worker_DatabaseAppApiV2_V2Links_ChecksIfMatchAndIssuesANewRandomEtagOnEveryWrite_FirstJson_Link = Record<string, string>;

export type Tests_Worker_DatabaseAppApiV2_V2Links_ChecksIfMatchAndIssuesANewRandomEtagOnEveryWrite_FirstJson = {
  link: Tests_Worker_DatabaseAppApiV2_V2Links_ChecksIfMatchAndIssuesANewRandomEtagOnEveryWrite_FirstJson_Link;
};

/**
 * Tests - Worker - Database App API V2 - V2 Links - Creates Links And Refuses Taken Or Reserved Shortcodes.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApiV2_V2Links_CreatesLinksAndRefusesTakenOrReservedShortcodes_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseAppApiV2_V2Links_CreatesLinksAndRefusesTakenOrReservedShortcodes_Created = Response;

export type Tests_Worker_DatabaseAppApiV2_V2Links_CreatesLinksAndRefusesTakenOrReservedShortcodes_CreatedJson_Link = Record<string, string>;

export type Tests_Worker_DatabaseAppApiV2_V2Links_CreatesLinksAndRefusesTakenOrReservedShortcodes_CreatedJson = {
  link: Tests_Worker_DatabaseAppApiV2_V2Links_CreatesLinksAndRefusesTakenOrReservedShortcodes_CreatedJson_Link;
};

export type Tests_Worker_DatabaseAppApiV2_V2Links_CreatesLinksAndRefusesTakenOrReservedShortcodes_Responses = Response[];

export type Tests_Worker_DatabaseAppApiV2_V2Links_CreatesLinksAndRefusesTakenOrReservedShortcodes_Errors = unknown[][];

export type Tests_Worker_DatabaseAppApiV2_V2Links_CreatesLinksAndRefusesTakenOrReservedShortcodes_ErrorJson = Record<string, unknown>;

/**
 * Tests - Worker - Database App API V2 - V2 Links - Deletes A Link With Its Click Counts.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApiV2_V2Links_DeletesALinkWithItsClickCounts_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseAppApiV2_V2Links_DeletesALinkWithItsClickCounts_Statuses = number[];

export type Tests_Worker_DatabaseAppApiV2_V2Links_DeletesALinkWithItsClickCounts_ClickRows = unknown[];

/**
 * Tests - Worker - Database App API V2 - V2 Links - Forgets The Cached Redirect Of An Edited Link.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApiV2_V2Links_ForgetsTheCachedRedirectOfAnEditedLink_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseAppApiV2_V2Links_ForgetsTheCachedRedirectOfAnEditedLink_Redirect = Response;

/**
 * Tests - Worker - Database App API V2 - V2 Links - Lists Links With Id Etag And Seven Day Clicks.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApiV2_V2Links_ListsLinksWithIdEtagAndSevenDayClicks_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseAppApiV2_V2Links_ListsLinksWithIdEtagAndSevenDayClicks_Today = string;

export type Tests_Worker_DatabaseAppApiV2_V2Links_ListsLinksWithIdEtagAndSevenDayClicks_Json = Record<string, unknown>;

/**
 * Tests - Worker - Database App API V2 - V2 Session - Answers Mode Role And Deployment And V1 Advertises V2.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApiV2_V2Session_AnswersModeRoleAndDeploymentAndV1AdvertisesV2_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseAppApiV2_V2Session_AnswersModeRoleAndDeploymentAndV1AdvertisesV2_SessionJson = Record<string, unknown>;

export type Tests_Worker_DatabaseAppApiV2_V2Session_AnswersModeRoleAndDeploymentAndV1AdvertisesV2_V1Json = Record<string, unknown>;

/**
 * Tests - Worker - Database App API V2 - V2 Settings - Validates And Applies Settings In This Isolate Right Away.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApiV2_V2Settings_ValidatesAndAppliesSettingsInThisIsolateRightAway_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseAppApiV2_V2Settings_ValidatesAndAppliesSettingsInThisIsolateRightAway_Redirects = number[];

export type Tests_Worker_DatabaseAppApiV2_V2Settings_ValidatesAndAppliesSettingsInThisIsolateRightAway_Errors = unknown[][];

export type Tests_Worker_DatabaseAppApiV2_V2Settings_ValidatesAndAppliesSettingsInThisIsolateRightAway_Response = Response;

export type Tests_Worker_DatabaseAppApiV2_V2Settings_ValidatesAndAppliesSettingsInThisIsolateRightAway_ErrorJson = Record<string, unknown>;

export type Tests_Worker_DatabaseAppApiV2_V2Settings_ValidatesAndAppliesSettingsInThisIsolateRightAway_Json = unknown;

/**
 * Tests - Worker - Database App API V2 - V2 Tokens - Creates Tokens That Sign In And Revokes Them.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApiV2_V2Tokens_CreatesTokensThatSignInAndRevokesThem_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseAppApiV2_V2Tokens_CreatesTokensThatSignInAndRevokesThem_CreatedJson_Token = Record<string, string>;

export type Tests_Worker_DatabaseAppApiV2_V2Tokens_CreatesTokensThatSignInAndRevokesThem_CreatedJson_Key = string;

export type Tests_Worker_DatabaseAppApiV2_V2Tokens_CreatesTokensThatSignInAndRevokesThem_CreatedJson = {
  token: Tests_Worker_DatabaseAppApiV2_V2Tokens_CreatesTokensThatSignInAndRevokesThem_CreatedJson_Token;
  key: Tests_Worker_DatabaseAppApiV2_V2Tokens_CreatesTokensThatSignInAndRevokesThem_CreatedJson_Key;
};

export type Tests_Worker_DatabaseAppApiV2_V2Tokens_CreatesTokensThatSignInAndRevokesThem_SessionJson = Record<string, unknown>;

export type Tests_Worker_DatabaseAppApiV2_V2Tokens_CreatesTokensThatSignInAndRevokesThem_ListJson_Tokens = Array<Record<string, unknown>>;

export type Tests_Worker_DatabaseAppApiV2_V2Tokens_CreatesTokensThatSignInAndRevokesThem_ListJson = {
  tokens: Tests_Worker_DatabaseAppApiV2_V2Tokens_CreatesTokensThatSignInAndRevokesThem_ListJson_Tokens;
};

export type Tests_Worker_DatabaseAppApiV2_V2Tokens_CreatesTokensThatSignInAndRevokesThem_Statuses = number[];

/**
 * Tests - Worker - Database App API V2 - V2 Tokens - Never Revokes The Last Admin.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApiV2_V2Tokens_NeverRevokesTheLastAdmin_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseAppApiV2_V2Tokens_NeverRevokesTheLastAdmin_Response = Response;

export type Tests_Worker_DatabaseAppApiV2_V2Tokens_NeverRevokesTheLastAdmin_Json = Record<string, unknown>;

/**
 * Tests - Worker - Database App API V2 - V2 Trackers - Keeps A Stored Secret That A Patch Leaves Out.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApiV2_V2Trackers_KeepsAStoredSecretThatAPatchLeavesOut_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseAppApiV2_V2Trackers_KeepsAStoredSecretThatAPatchLeavesOut_Json_Tracker = Record<string, unknown>;

export type Tests_Worker_DatabaseAppApiV2_V2Trackers_KeepsAStoredSecretThatAPatchLeavesOut_Json = {
  tracker: Tests_Worker_DatabaseAppApiV2_V2Trackers_KeepsAStoredSecretThatAPatchLeavesOut_Json_Tracker;
};

export type Tests_Worker_DatabaseAppApiV2_V2Trackers_KeepsAStoredSecretThatAPatchLeavesOut_StoredRows = unknown[];

export type Tests_Worker_DatabaseAppApiV2_V2Trackers_KeepsAStoredSecretThatAPatchLeavesOut_StoredConfig = unknown;

/**
 * Tests - Worker - Database App API V2 - Workers Dev Mode - Builds Every Address From The Workers Dev Host The Request Reached.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApiV2_WorkersDevMode_BuildsEveryAddressFromTheWorkersDevHostTheRequestReached_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseAppApiV2_WorkersDevMode_BuildsEveryAddressFromTheWorkersDevHostTheRequestReached_Authorization = Record<string, string>;

export type Tests_Worker_DatabaseAppApiV2_WorkersDevMode_BuildsEveryAddressFromTheWorkersDevHostTheRequestReached_SessionJson_DeploymentBaseUrl = string;

export type Tests_Worker_DatabaseAppApiV2_WorkersDevMode_BuildsEveryAddressFromTheWorkersDevHostTheRequestReached_SessionJson_Deployment = {
  base_url: Tests_Worker_DatabaseAppApiV2_WorkersDevMode_BuildsEveryAddressFromTheWorkersDevHostTheRequestReached_SessionJson_DeploymentBaseUrl;
};

export type Tests_Worker_DatabaseAppApiV2_WorkersDevMode_BuildsEveryAddressFromTheWorkersDevHostTheRequestReached_SessionJson = {
  deployment: Tests_Worker_DatabaseAppApiV2_WorkersDevMode_BuildsEveryAddressFromTheWorkersDevHostTheRequestReached_SessionJson_Deployment;
};

export type Tests_Worker_DatabaseAppApiV2_WorkersDevMode_BuildsEveryAddressFromTheWorkersDevHostTheRequestReached_LinksJson_LinkBrandedUrl = string;

export type Tests_Worker_DatabaseAppApiV2_WorkersDevMode_BuildsEveryAddressFromTheWorkersDevHostTheRequestReached_LinksJson_Link = {
  branded_url: Tests_Worker_DatabaseAppApiV2_WorkersDevMode_BuildsEveryAddressFromTheWorkersDevHostTheRequestReached_LinksJson_LinkBrandedUrl;
};

export type Tests_Worker_DatabaseAppApiV2_WorkersDevMode_BuildsEveryAddressFromTheWorkersDevHostTheRequestReached_LinksJson_Links = Tests_Worker_DatabaseAppApiV2_WorkersDevMode_BuildsEveryAddressFromTheWorkersDevHostTheRequestReached_LinksJson_Link[];

export type Tests_Worker_DatabaseAppApiV2_WorkersDevMode_BuildsEveryAddressFromTheWorkersDevHostTheRequestReached_LinksJson = {
  links: Tests_Worker_DatabaseAppApiV2_WorkersDevMode_BuildsEveryAddressFromTheWorkersDevHostTheRequestReached_LinksJson_Links;
};

export type Tests_Worker_DatabaseAppApiV2_WorkersDevMode_BuildsEveryAddressFromTheWorkersDevHostTheRequestReached_V1Json_DeploymentBaseUrl = string;

export type Tests_Worker_DatabaseAppApiV2_WorkersDevMode_BuildsEveryAddressFromTheWorkersDevHostTheRequestReached_V1Json_Deployment = {
  base_url: Tests_Worker_DatabaseAppApiV2_WorkersDevMode_BuildsEveryAddressFromTheWorkersDevHostTheRequestReached_V1Json_DeploymentBaseUrl;
};

export type Tests_Worker_DatabaseAppApiV2_WorkersDevMode_BuildsEveryAddressFromTheWorkersDevHostTheRequestReached_V1Json_LinkBrandedUrl = string;

export type Tests_Worker_DatabaseAppApiV2_WorkersDevMode_BuildsEveryAddressFromTheWorkersDevHostTheRequestReached_V1Json_Link = {
  branded_url: Tests_Worker_DatabaseAppApiV2_WorkersDevMode_BuildsEveryAddressFromTheWorkersDevHostTheRequestReached_V1Json_LinkBrandedUrl;
};

export type Tests_Worker_DatabaseAppApiV2_WorkersDevMode_BuildsEveryAddressFromTheWorkersDevHostTheRequestReached_V1Json_Links = Tests_Worker_DatabaseAppApiV2_WorkersDevMode_BuildsEveryAddressFromTheWorkersDevHostTheRequestReached_V1Json_Link[];

export type Tests_Worker_DatabaseAppApiV2_WorkersDevMode_BuildsEveryAddressFromTheWorkersDevHostTheRequestReached_V1Json = {
  deployment: Tests_Worker_DatabaseAppApiV2_WorkersDevMode_BuildsEveryAddressFromTheWorkersDevHostTheRequestReached_V1Json_Deployment;
  links: Tests_Worker_DatabaseAppApiV2_WorkersDevMode_BuildsEveryAddressFromTheWorkersDevHostTheRequestReached_V1Json_Links;
};
