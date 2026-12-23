import type { vi } from 'vitest';

import type { Worker_DatabaseAppApi_BuildLinksBody_Returns } from '../../worker/database-app-api.d.ts';
import type { Tests_Worker_LocalD1_CreateDatabaseHarness_Returns } from './local-d1.d.ts';

/**
 * Tests - Worker - Database App API - Handle Database App Links Request - Answers Key Changed For A Legacy Config Mode Key But Never Signs One In.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_AnswersKeyChangedForALegacyConfigModeKeyButNeverSignsOneIn_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_AnswersKeyChangedForALegacyConfigModeKeyButNeverSignsOneIn_MemorableKey = string;

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_AnswersKeyChangedForALegacyConfigModeKeyButNeverSignsOneIn_CompactKey = string;

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_AnswersKeyChangedForALegacyConfigModeKeyButNeverSignsOneIn_Responses = Response[];

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_AnswersKeyChangedForALegacyConfigModeKeyButNeverSignsOneIn_ErrorJsons = Array<Record<string, string>>;

/**
 * Tests - Worker - Database App API - Handle Database App Links Request - Answers Key Changed For A Replacement Record Within 90 Days.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_AnswersKeyChangedForAReplacementRecordWithin90Days_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_AnswersKeyChangedForAReplacementRecordWithin90Days_OldKey = string;

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_AnswersKeyChangedForAReplacementRecordWithin90Days_NewKey = string;

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_AnswersKeyChangedForAReplacementRecordWithin90Days_Response = Response;

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_AnswersKeyChangedForAReplacementRecordWithin90Days_ErrorJson = Record<string, string>;

/**
 * Tests - Worker - Database App API - Handle Database App Links Request - Keeps Answering While A Restore Is Pending.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_KeepsAnsweringWhileARestoreIsPending_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_KeepsAnsweringWhileARestoreIsPending_Key = string;

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_KeepsAnsweringWhileARestoreIsPending_Response = Response;

/**
 * Tests - Worker - Database App API - Handle Database App Links Request - Reads Sign In From The Auth Database And Links From The Content Database.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ReadsSignInFromTheAuthDatabaseAndLinksFromTheContentDatabase_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ReadsSignInFromTheAuthDatabaseAndLinksFromTheContentDatabase_Key = string;

/**
 * Tests - Worker - Database App API - Handle Database App Links Request - Records The Last Used Day At Most Once A Day.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_RecordsTheLastUsedDayAtMostOnceADay_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_RecordsTheLastUsedDayAtMostOnceADay_Key = string;

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_RecordsTheLastUsedDayAtMostOnceADay_Rows = Record<string, unknown>[];

/**
 * Tests - Worker - Database App API - Handle Database App Links Request - Rejects A Wrong Key With 401 And Invalid Credentials.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_RejectsAWrongKeyWith401AndInvalidCredentials_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_RejectsAWrongKeyWith401AndInvalidCredentials_Responses = Response[];

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_RejectsAWrongKeyWith401AndInvalidCredentials_ErrorJsons = Array<Record<string, string>>;

/**
 * Tests - Worker - Database App API - Handle Database App Links Request - Returns 404 When There Are No Active Tokens.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns404WhenThereAreNoActiveTokens_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns404WhenThereAreNoActiveTokens_Key = string;

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns404WhenThereAreNoActiveTokens_Response = Response;

/**
 * Tests - Worker - Database App API - Handle Database App Links Request - Returns 405 With Allow For Write Methods And An Empty Body For Head.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns405WithAllowForWriteMethodsAndAnEmptyBodyForHead_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns405WithAllowForWriteMethodsAndAnEmptyBodyForHead_Key = string;

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns405WithAllowForWriteMethodsAndAnEmptyBodyForHead_PostResponse = Response;

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns405WithAllowForWriteMethodsAndAnEmptyBodyForHead_HeadResponse = Response;

/**
 * Tests - Worker - Database App API - Handle Database App Links Request - Returns 500 When The Auth Database Belongs To Another Worker.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WhenTheAuthDatabaseBelongsToAnotherWorker_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WhenTheAuthDatabaseBelongsToAnotherWorker_Key = string;

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WhenTheAuthDatabaseBelongsToAnotherWorker_Response = Response;

/**
 * Tests - Worker - Database App API - Handle Database App Links Request - Returns 500 When The Auth Database Schema Is Older Than The App Api Needs.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WhenTheAuthDatabaseSchemaIsOlderThanTheAppApiNeeds_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WhenTheAuthDatabaseSchemaIsOlderThanTheAppApiNeeds_Key = string;

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WhenTheAuthDatabaseSchemaIsOlderThanTheAppApiNeeds_Response = Response;

/**
 * Tests - Worker - Database App API - Handle Database App Links Request - Returns 500 Without A Cached Fallback When The Auth Database Fails.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WithoutACachedFallbackWhenTheAuthDatabaseFails_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WithoutACachedFallbackWhenTheAuthDatabaseFails_Key = string;

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WithoutACachedFallbackWhenTheAuthDatabaseFails_FirstResponse = Response;

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WithoutACachedFallbackWhenTheAuthDatabaseFails_SecondResponse = Response;

/**
 * Tests - Worker - Database App API - Handle Database App Links Request - Returns 500 Without The Cached Body When The Content Database Fails Its Ownership Or Schema Check.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WithoutTheCachedBodyWhenTheContentDatabaseFailsItsOwnershipOrSchemaCheck_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WithoutTheCachedBodyWhenTheContentDatabaseFailsItsOwnershipOrSchemaCheck_Key = string;

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WithoutTheCachedBodyWhenTheContentDatabaseFailsItsOwnershipOrSchemaCheck_Statuses = number[];

/**
 * Tests - Worker - Database App API - Handle Database App Links Request - Sends A Database Error Notification Naming The Auth Database When It Fails.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheAuthDatabaseWhenItFails_MockFetchFn = ReturnType<typeof vi.fn>;

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheAuthDatabaseWhenItFails_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheAuthDatabaseWhenItFails_Key = string;

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheAuthDatabaseWhenItFails_Response = Response;

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheAuthDatabaseWhenItFails_Json = unknown;

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheAuthDatabaseWhenItFails_NotificationDetails = unknown[];

/**
 * Tests - Worker - Database App API - Handle Database App Links Request - Sends A Database Error Notification Naming The Content Database When It Fails.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheContentDatabaseWhenItFails_MockFetchFn = ReturnType<typeof vi.fn>;

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheContentDatabaseWhenItFails_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheContentDatabaseWhenItFails_Key = string;

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheContentDatabaseWhenItFails_Response = Response;

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheContentDatabaseWhenItFails_Json = unknown;

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheContentDatabaseWhenItFails_NotificationDetails = unknown[];

/**
 * Tests - Worker - Database App API - Handle Database App Links Request - Serves Api Version 1 Links With Numeric Http Responses And No Trackers.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ServesApiVersion1LinksWithNumericHttpResponsesAndNoTrackers_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ServesApiVersion1LinksWithNumericHttpResponsesAndNoTrackers_Key = string;

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ServesApiVersion1LinksWithNumericHttpResponsesAndNoTrackers_Response = Response;

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ServesApiVersion1LinksWithNumericHttpResponsesAndNoTrackers_Json = Worker_DatabaseAppApi_BuildLinksBody_Returns & {};

/**
 * Tests - Worker - Database App API - Handle Database App Links Request - Serves The Cached Body For That Key When The Content Database Fails After Sign In.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ServesTheCachedBodyForThatKeyWhenTheContentDatabaseFailsAfterSignIn_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ServesTheCachedBodyForThatKeyWhenTheContentDatabaseFailsAfterSignIn_Key = string;

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ServesTheCachedBodyForThatKeyWhenTheContentDatabaseFailsAfterSignIn_OtherKey = string;

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ServesTheCachedBodyForThatKeyWhenTheContentDatabaseFailsAfterSignIn_FirstBody = string;

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ServesTheCachedBodyForThatKeyWhenTheContentDatabaseFailsAfterSignIn_SecondResponse = Response;

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ServesTheCachedBodyForThatKeyWhenTheContentDatabaseFailsAfterSignIn_OtherResponse = Response;

/**
 * Tests - Worker - Database App API - Handle Database App Links Request - Shares The Database Error Rate Limit With Redirects.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SharesTheDatabaseErrorRateLimitWithRedirects_MockFetchFn = ReturnType<typeof vi.fn>;

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SharesTheDatabaseErrorRateLimitWithRedirects_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SharesTheDatabaseErrorRateLimitWithRedirects_Key = string;

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SharesTheDatabaseErrorRateLimitWithRedirects_Statuses = number[];

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SharesTheDatabaseErrorRateLimitWithRedirects_NotificationDetails = unknown[][];

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SharesTheDatabaseErrorRateLimitWithRedirects_Details = Record<string, unknown>;

/**
 * Tests - Worker - Database App API - Handle Database App Links Request - Signs In With A Trimmed And Lowercased Username.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SignsInWithATrimmedAndLowercasedUsername_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SignsInWithATrimmedAndLowercasedUsername_Key = string;

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SignsInWithATrimmedAndLowercasedUsername_Response = Response;

/**
 * Tests - Worker - Database App API - Handle Database App Links Request - Treats Old Replacement Records And Deliberate Revokes As Invalid Credentials.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_TreatsOldReplacementRecordsAndDeliberateRevokesAsInvalidCredentials_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_TreatsOldReplacementRecordsAndDeliberateRevokesAsInvalidCredentials_ExpiredKey = string;

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_TreatsOldReplacementRecordsAndDeliberateRevokesAsInvalidCredentials_RevokedKey = string;

export type Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_TreatsOldReplacementRecordsAndDeliberateRevokesAsInvalidCredentials_ErrorJsons = Array<Record<string, string>>;
