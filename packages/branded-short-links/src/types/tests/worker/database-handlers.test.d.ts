import type { vi } from 'vitest';

import type { Tests_Worker_LocalD1_CreateDatabaseHarness_Returns } from './local-d1.d.ts';

/**
 * Tests - Worker - Database Handlers - Create Database Worker - Answers Other Methods With 405 Without Reading D1.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_AnswersOtherMethodsWith405WithoutReadingD1_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_AnswersOtherMethodsWith405WithoutReadingD1_Response = Response;

/**
 * Tests - Worker - Database Handlers - Create Database Worker - Answers Reserved Paths With A Json 404 And No Notification.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_AnswersReservedPathsWithAJson404AndNoNotification_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_AnswersReservedPathsWithAJson404AndNoNotification_Responses = Response[];

/**
 * Tests - Worker - Database Handlers - Create Database Worker - Deletes The Cached Answer After D1 Reports The Link Is Gone.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_DeletesTheCachedAnswerAfterD1ReportsTheLinkIsGone_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_DeletesTheCachedAnswerAfterD1ReportsTheLinkIsGone_MissResponse = Response;

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_DeletesTheCachedAnswerAfterD1ReportsTheLinkIsGone_OutageResponse = Response;

/**
 * Tests - Worker - Database Handlers - Create Database Worker - Falls Back To The Fallback Url When D1 Fails With Nothing Cached.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_FallsBackToTheFallbackUrlWhenD1FailsWithNothingCached_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_FallsBackToTheFallbackUrlWhenD1FailsWithNothingCached_Response = Response;

/**
 * Tests - Worker - Database Handlers - Create Database Worker - Fires Trackers Stored In The Content Database.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_FiresTrackersStoredInTheContentDatabase_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_FiresTrackersStoredInTheContentDatabase_MockFetchFn = ReturnType<typeof vi.fn>;

/**
 * Tests - Worker - Database Handlers - Create Database Worker - Flushes A Quiet Burst Of Clicks At Most Every 20 Seconds.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_FlushesAQuietBurstOfClicksAtMostEvery20Seconds_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_FlushesAQuietBurstOfClicksAtMostEvery20Seconds_Rows = Array<Record<string, unknown>[]>;

/**
 * Tests - Worker - Database Handlers - Create Database Worker - Keeps Redirecting And Counting While Edits Are Paused.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_KeepsRedirectingAndCountingWhileEditsArePaused_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_KeepsRedirectingAndCountingWhileEditsArePaused_Response = Response;

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_KeepsRedirectingAndCountingWhileEditsArePaused_Rows = Record<string, unknown>[];

/**
 * Tests - Worker - Database Handlers - Create Database Worker - Keeps Redirecting From An Owned Content Database With An Older Schema Version.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_KeepsRedirectingFromAnOwnedContentDatabaseWithAnOlderSchemaVersion_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_KeepsRedirectingFromAnOwnedContentDatabaseWithAnOlderSchemaVersion_Response = Response;

/**
 * Tests - Worker - Database Handlers - Create Database Worker - Keeps Trackers And Settings For 60 Seconds But Never Caches Links.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_KeepsTrackersAndSettingsFor60SecondsButNeverCachesLinks_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_KeepsTrackersAndSettingsFor60SecondsButNeverCachesLinks_Locations = Array<string | null>;

/**
 * Tests - Worker - Database Handlers - Create Database Worker - Never Answers 5xx When D1 Fails Before Any Settings Were Read.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_NeverAnswers5xxWhenD1FailsBeforeAnySettingsWereRead_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_NeverAnswers5xxWhenD1FailsBeforeAnySettingsWereRead_Response = Response;

/**
 * Tests - Worker - Database Handlers - Create Database Worker - Never Prunes A Database Whose Markers Belong To Another Worker Or Role.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_NeverPrunesADatabaseWhoseMarkersBelongToAnotherWorkerOrRole_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_NeverPrunesADatabaseWhoseMarkersBelongToAnotherWorkerOrRole_Now = number;

/**
 * Tests - Worker - Database Handlers - Create Database Worker - Pauses Click Counting After A Daily Limit Error Until Utc Midnight.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_PausesClickCountingAfterADailyLimitErrorUntilUtcMidnight_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_PausesClickCountingAfterADailyLimitErrorUntilUtcMidnight_Rows = Array<Record<string, unknown>[]>;

/**
 * Tests - Worker - Database Handlers - Create Database Worker - Prunes Old Click Counts And Replacement Records On The Cron.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_PrunesOldClickCountsAndReplacementRecordsOnTheCron_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_PrunesOldClickCountsAndReplacementRecordsOnTheCron_Now = number;

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_PrunesOldClickCountsAndReplacementRecordsOnTheCron_ClickDays = Record<string, unknown>[];

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_PrunesOldClickCountsAndReplacementRecordsOnTheCron_TokenIds = Record<string, unknown>[];

/**
 * Tests - Worker - Database Handlers - Create Database Worker - Puts A Cached Answer At Most Once An Hour Per Shortcode.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_PutsACachedAnswerAtMostOnceAnHourPerShortcode_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

/**
 * Tests - Worker - Database Handlers - Create Database Worker - Redirects A Shortcode Without Touching The Auth Database.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_RedirectsAShortcodeWithoutTouchingTheAuthDatabase_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_RedirectsAShortcodeWithoutTouchingTheAuthDatabase_Response = Response;

/**
 * Tests - Worker - Database Handlers - Create Database Worker - Redirects Head Requests Without Counting Them As Clicks.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_RedirectsHeadRequestsWithoutCountingThemAsClicks_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_RedirectsHeadRequestsWithoutCountingThemAsClicks_HeadResponse = Response;

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_RedirectsHeadRequestsWithoutCountingThemAsClicks_Rows = Array<Record<string, unknown>[]>;

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_RedirectsHeadRequestsWithoutCountingThemAsClicks_Upserts = number[];

/**
 * Tests - Worker - Database Handlers - Create Database Worker - Redirects Unknown Paths To The Stored Fallback Url.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_RedirectsUnknownPathsToTheStoredFallbackUrl_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_RedirectsUnknownPathsToTheStoredFallbackUrl_Response = Response;

/**
 * Tests - Worker - Database Handlers - Create Database Worker - Redirects Without The Auth Database Or Pepper But Answers The App Api With 500.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_RedirectsWithoutTheAuthDatabaseOrPepperButAnswersTheAppApiWith500_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_RedirectsWithoutTheAuthDatabaseOrPepperButAnswersTheAppApiWith500_RedirectResponse = Response;

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_RedirectsWithoutTheAuthDatabaseOrPepperButAnswersTheAppApiWith500_AppResponse = Response;

/**
 * Tests - Worker - Database Handlers - Create Database Worker - Sends A Database Error Notification Instead Of An Unknown Short Link Notification.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_SendsADatabaseErrorNotificationInsteadOfAnUnknownShortLinkNotification_MockFetchFn = ReturnType<typeof vi.fn>;

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_SendsADatabaseErrorNotificationInsteadOfAnUnknownShortLinkNotification_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_SendsADatabaseErrorNotificationInsteadOfAnUnknownShortLinkNotification_Responses = Response[];

/**
 * Tests - Worker - Database Handlers - Create Database Worker - Sends At Most One Database Error Notification Every 10 Minutes Per Isolate.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_SendsAtMostOneDatabaseErrorNotificationEvery10MinutesPerIsolate_MockFetchFn = ReturnType<typeof vi.fn>;

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_SendsAtMostOneDatabaseErrorNotificationEvery10MinutesPerIsolate_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_SendsAtMostOneDatabaseErrorNotificationEvery10MinutesPerIsolate_CallCounts = number[];

/**
 * Tests - Worker - Database Handlers - Create Database Worker - Serves The Cached Answer When D1 Fails.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_ServesTheCachedAnswerWhenD1Fails_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_ServesTheCachedAnswerWhenD1Fails_Response = Response;

/**
 * Tests - Worker - Database Handlers - Create Database Worker - Serves The Landing Page At The Root When No Fallback Is Stored.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_ServesTheLandingPageAtTheRootWhenNoFallbackIsStored_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_ServesTheLandingPageAtTheRootWhenNoFallbackIsStored_Response = Response;

/**
 * Tests - Worker - Database Handlers - Create Database Worker - Serves The Not Found Page And Notifies When The Content Database Binding Is Missing.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_ServesTheNotFoundPageAndNotifiesWhenTheContentDatabaseBindingIsMissing_MockFetchFn = ReturnType<typeof vi.fn>;

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_ServesTheNotFoundPageAndNotifiesWhenTheContentDatabaseBindingIsMissing_ConsoleInfoSpy = ReturnType<typeof vi.spyOn>;

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_ServesTheNotFoundPageAndNotifiesWhenTheContentDatabaseBindingIsMissing_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_ServesTheNotFoundPageAndNotifiesWhenTheContentDatabaseBindingIsMissing_Response = Response;

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_ServesTheNotFoundPageAndNotifiesWhenTheContentDatabaseBindingIsMissing_NotificationDetails = unknown[];

/**
 * Tests - Worker - Database Handlers - Create Database Worker - Skips Clicks For Links Deleted Before The Flush.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_SkipsClicksForLinksDeletedBeforeTheFlush_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_SkipsClicksForLinksDeletedBeforeTheFlush_Rows = Record<string, unknown>[];

/**
 * Tests - Worker - Database Handlers - Create Database Worker - Treats A Content Database Owned By Another Worker As Unavailable.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_TreatsAContentDatabaseOwnedByAnotherWorkerAsUnavailable_Harness = Tests_Worker_LocalD1_CreateDatabaseHarness_Returns & {};

export type Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_TreatsAContentDatabaseOwnedByAnotherWorkerAsUnavailable_Response = Response;

/**
 * Tests - Worker - Database Handlers - Is Daily Limit Error - Matches Only The D1 Daily Row Read And Write Limit Errors.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_DatabaseHandlers_IsDailyLimitError_MatchesOnlyTheD1DailyRowReadAndWriteLimitErrors_Matches = boolean[];

export type Tests_Worker_DatabaseHandlers_IsDailyLimitError_MatchesOnlyTheD1DailyRowReadAndWriteLimitErrors_NearMisses = boolean[];
