import {
  afterEach, describe, expect, it, vi,
} from 'vitest';

import { isDailyLimitError } from '../../worker/database-handlers.js';
import { resetNotificationRateLimits } from '../../worker/notify.js';
import { createDatabaseHarness, insertLink, insertToken } from './local-d1.js';

import type {
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_AnswersOtherMethodsWith405WithoutReadingD1_Harness,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_AnswersOtherMethodsWith405WithoutReadingD1_Response,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_AnswersReservedPathsWithAJson404AndNoNotification_Harness,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_AnswersReservedPathsWithAJson404AndNoNotification_Responses,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_DeletesTheCachedAnswerAfterD1ReportsTheLinkIsGone_Harness,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_DeletesTheCachedAnswerAfterD1ReportsTheLinkIsGone_MissResponse,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_DeletesTheCachedAnswerAfterD1ReportsTheLinkIsGone_OutageResponse,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_FallsBackToTheFallbackUrlWhenD1FailsWithNothingCached_Harness,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_FallsBackToTheFallbackUrlWhenD1FailsWithNothingCached_Response,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_FiresTrackersStoredInTheContentDatabase_Harness,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_FiresTrackersStoredInTheContentDatabase_MockFetchFn,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_FlushesAQuietBurstOfClicksAtMostEvery20Seconds_Harness,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_FlushesAQuietBurstOfClicksAtMostEvery20Seconds_Rows,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_KeepsRedirectingAndCountingWhileEditsArePaused_Harness,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_KeepsRedirectingAndCountingWhileEditsArePaused_Response,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_KeepsRedirectingAndCountingWhileEditsArePaused_Rows,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_KeepsRedirectingFromAnOwnedContentDatabaseWithAnOlderSchemaVersion_Harness,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_KeepsRedirectingFromAnOwnedContentDatabaseWithAnOlderSchemaVersion_Response,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_KeepsTrackersAndSettingsFor60SecondsButNeverCachesLinks_Harness,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_KeepsTrackersAndSettingsFor60SecondsButNeverCachesLinks_Locations,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_NeverAnswers5xxWhenD1FailsBeforeAnySettingsWereRead_Harness,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_NeverAnswers5xxWhenD1FailsBeforeAnySettingsWereRead_Response,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_NeverPrunesADatabaseWhoseMarkersBelongToAnotherWorkerOrRole_Harness,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_NeverPrunesADatabaseWhoseMarkersBelongToAnotherWorkerOrRole_Now,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_PausesClickCountingAfterADailyLimitErrorUntilUtcMidnight_Harness,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_PausesClickCountingAfterADailyLimitErrorUntilUtcMidnight_Rows,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_PrunesOldClickCountsAndReplacementRecordsOnTheCron_ClickDays,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_PrunesOldClickCountsAndReplacementRecordsOnTheCron_Harness,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_PrunesOldClickCountsAndReplacementRecordsOnTheCron_Now,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_PrunesOldClickCountsAndReplacementRecordsOnTheCron_TokenIds,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_PutsACachedAnswerAtMostOnceAnHourPerShortcode_Harness,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_RedirectsAShortcodeWithoutTouchingTheAuthDatabase_Harness,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_RedirectsAShortcodeWithoutTouchingTheAuthDatabase_Response,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_RedirectsHeadRequestsWithoutCountingThemAsClicks_Harness,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_RedirectsHeadRequestsWithoutCountingThemAsClicks_HeadResponse,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_RedirectsHeadRequestsWithoutCountingThemAsClicks_Rows,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_RedirectsHeadRequestsWithoutCountingThemAsClicks_Upserts,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_RedirectsUnknownPathsToTheStoredFallbackUrl_Harness,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_RedirectsUnknownPathsToTheStoredFallbackUrl_Response,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_RedirectsWithoutTheAuthDatabaseOrPepperButAnswersTheAppApiWith500_AppResponse,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_RedirectsWithoutTheAuthDatabaseOrPepperButAnswersTheAppApiWith500_Harness,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_RedirectsWithoutTheAuthDatabaseOrPepperButAnswersTheAppApiWith500_RedirectResponse,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_SendsADatabaseErrorNotificationInsteadOfAnUnknownShortLinkNotification_Harness,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_SendsADatabaseErrorNotificationInsteadOfAnUnknownShortLinkNotification_MockFetchFn,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_SendsADatabaseErrorNotificationInsteadOfAnUnknownShortLinkNotification_Responses,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_SendsAtMostOneDatabaseErrorNotificationEvery10MinutesPerIsolate_CallCounts,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_SendsAtMostOneDatabaseErrorNotificationEvery10MinutesPerIsolate_Harness,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_SendsAtMostOneDatabaseErrorNotificationEvery10MinutesPerIsolate_MockFetchFn,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_ServesTheCachedAnswerWhenD1Fails_Harness,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_ServesTheCachedAnswerWhenD1Fails_Response,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_ServesTheLandingPageAtTheRootWhenNoFallbackIsStored_Harness,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_ServesTheLandingPageAtTheRootWhenNoFallbackIsStored_Response,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_ServesTheNotFoundPageAndNotifiesWhenTheContentDatabaseBindingIsMissing_ConsoleInfoSpy,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_ServesTheNotFoundPageAndNotifiesWhenTheContentDatabaseBindingIsMissing_Harness,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_ServesTheNotFoundPageAndNotifiesWhenTheContentDatabaseBindingIsMissing_MockFetchFn,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_ServesTheNotFoundPageAndNotifiesWhenTheContentDatabaseBindingIsMissing_NotificationDetails,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_ServesTheNotFoundPageAndNotifiesWhenTheContentDatabaseBindingIsMissing_Response,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_SkipsClicksForLinksDeletedBeforeTheFlush_Harness,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_SkipsClicksForLinksDeletedBeforeTheFlush_Rows,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_TreatsAContentDatabaseOwnedByAnotherWorkerAsUnavailable_Harness,
  Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_TreatsAContentDatabaseOwnedByAnotherWorkerAsUnavailable_Response,
  Tests_Worker_DatabaseHandlers_IsDailyLimitError_MatchesOnlyTheD1DailyRowReadAndWriteLimitErrors_Matches,
  Tests_Worker_DatabaseHandlers_IsDailyLimitError_MatchesOnlyTheD1DailyRowReadAndWriteLimitErrors_NearMisses,
} from '../../types/tests/worker/database-handlers.test.d.ts';

describe('createDatabaseWorker', () => {
  afterEach(() => {
    resetNotificationRateLimits();

    vi.useRealTimers();

    vi.unstubAllGlobals();

    vi.restoreAllMocks();

    return;
  });

  it('redirects a shortcode without touching the auth database', async () => {
    const harness: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_RedirectsAShortcodeWithoutTouchingTheAuthDatabase_Harness = createDatabaseHarness();

    insertLink(harness['content']['sqlite'], {
      shortcode: '/gh',
      redirect_url: 'https://github.com/example',
      http_response: 302,
    });

    harness['auth'].failOn('', 'D1_ERROR: the auth database is down');

    const response: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_RedirectsAShortcodeWithoutTouchingTheAuthDatabase_Response = await harness.request('/gh/');

    expect(response['status']).toBe(302);

    expect(response['headers'].get('Location')).toBe('https://github.com/example');

    expect(harness['auth']['queries']).toEqual([]);

    expect(harness['content']['queries']).toContain('SELECT id, redirect_url, http_response FROM links WHERE shortcode = ?1');

    return;
  });

  it('fires trackers stored in the content database', async () => {
    const harness: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_FiresTrackersStoredInTheContentDatabase_Harness = createDatabaseHarness();
    const mockFetchFn: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_FiresTrackersStoredInTheContentDatabase_MockFetchFn = vi.fn().mockResolvedValue(new Response('ok'));

    vi.stubGlobal('fetch', mockFetchFn);

    insertLink(harness['content']['sqlite'], {
      shortcode: '/gh',
      redirect_url: 'https://github.com/example',
      http_response: 302,
    });

    harness['content']['sqlite'].prepare('INSERT INTO trackers (id, name, type, config, position, created_at, updated_at, etag) VALUES (?, ?, ?, ?, 0, 0, 0, ?)').run('tracker-1', 'ga4', 'ga4', JSON.stringify({
      measurement_id: 'G-XXXXXXXXXX',
      api_secret: 'secret123',
    }), 'etag-tracker-1');

    harness['content']['sqlite'].prepare('INSERT INTO trackers (id, name, type, config, position, created_at, updated_at, etag) VALUES (?, ?, ?, ?, 1, 0, 0, ?)').run('tracker-2', 'broken', 'ga4', 'not json', 'etag-tracker-2');

    await harness.request('/gh');

    await harness['recorder'].settle();

    expect(mockFetchFn).toHaveBeenCalledTimes(1);

    expect(JSON.stringify(mockFetchFn.mock.calls)).toContain('google-analytics.com');

    return;
  });

  it('redirects unknown paths to the stored fallback url', async () => {
    const harness: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_RedirectsUnknownPathsToTheStoredFallbackUrl_Harness = createDatabaseHarness();

    harness['content']['sqlite'].prepare('INSERT INTO settings (key, value) VALUES (?, ?)').run('fallback_url', 'https://example.com');

    const response: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_RedirectsUnknownPathsToTheStoredFallbackUrl_Response = await harness.request('/nope?x=1');

    expect(response['status']).toBe(301);

    expect(response['headers'].get('Location')).toBe('https://example.com/nope?x=1');

    return;
  });

  it('serves the landing page at the root when no fallback is stored', async () => {
    const harness: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_ServesTheLandingPageAtTheRootWhenNoFallbackIsStored_Harness = createDatabaseHarness();
    const response: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_ServesTheLandingPageAtTheRootWhenNoFallbackIsStored_Response = await harness.request('/');

    expect(response['status']).toBe(200);

    expect(response['headers'].get('Content-Type')).toContain('text/html');

    expect(harness['content']['queries'].some((query) => query.includes('FROM links'))).toBe(false);

    return;
  });

  it('answers reserved paths with a json 404 and no notification', async () => {
    const harness: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_AnswersReservedPathsWithAJson404AndNoNotification_Harness = createDatabaseHarness();
    const responses: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_AnswersReservedPathsWithAJson404AndNoNotification_Responses = await Promise.all([
      harness.request('/__bsl/unknown'),
      harness.request('/__BSL/v2/session'),
      harness.request('/__bsl'),
    ]);

    expect(responses.map((response) => response['status'])).toEqual([
      404,
      404,
      404,
    ]);

    expect(await Promise.all(responses.map(async (response) => response.json()))).toEqual(Array.from({ length: 3 }, () => ({
      status: 'error',
      message: 'Not found',
    })));

    expect(harness['recorder']['promises']).toHaveLength(0);

    expect(harness['content']['queries']).toEqual([]);

    return;
  });

  it('answers other methods with 405 without reading d1', async () => {
    const harness: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_AnswersOtherMethodsWith405WithoutReadingD1_Harness = createDatabaseHarness();
    const response: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_AnswersOtherMethodsWith405WithoutReadingD1_Response = await harness.request('/gh', { method: 'POST' });

    expect(response['status']).toBe(405);

    expect(response['headers'].get('Allow')).toBe('GET, HEAD');

    expect(harness['content']['queries']).toEqual([]);

    return;
  });

  it('keeps trackers and settings for 60 seconds but never caches links', async () => {
    vi.useFakeTimers({
      toFake: [
        'Date',
        'setTimeout',
        'clearTimeout',
      ],
    });

    vi.setSystemTime(Date.UTC(2026, 11, 7, 12));

    const harness: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_KeepsTrackersAndSettingsFor60SecondsButNeverCachesLinks_Harness = createDatabaseHarness();
    const locations: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_KeepsTrackersAndSettingsFor60SecondsButNeverCachesLinks_Locations = [];

    insertLink(harness['content']['sqlite'], {
      shortcode: '/gh',
      redirect_url: 'https://github.com/one',
      http_response: 302,
    });

    harness['content']['sqlite'].prepare('INSERT INTO settings (key, value) VALUES (?, ?)').run('fallback_url', 'https://old.example.com');

    locations.push((await harness.request('/gh'))['headers'].get('Location'));

    locations.push((await harness.request('/nope'))['headers'].get('Location'));

    harness['content']['sqlite'].prepare('UPDATE links SET redirect_url = ? WHERE shortcode = ?').run('https://github.com/two', '/gh');

    harness['content']['sqlite'].prepare('UPDATE settings SET value = ? WHERE key = ?').run('https://new.example.com', 'fallback_url');

    locations.push((await harness.request('/gh'))['headers'].get('Location'));

    locations.push((await harness.request('/nope'))['headers'].get('Location'));

    vi.setSystemTime(Date.UTC(2026, 11, 7, 12, 1, 1));

    locations.push((await harness.request('/nope'))['headers'].get('Location'));

    expect(locations).toEqual([
      'https://github.com/one',
      'https://old.example.com/nope',
      'https://github.com/two',
      'https://old.example.com/nope',
      'https://new.example.com/nope',
    ]);

    return;
  });

  it('flushes a quiet burst of clicks at most every 20 seconds', async () => {
    vi.useFakeTimers({
      toFake: [
        'Date',
        'setTimeout',
        'clearTimeout',
      ],
    });

    vi.setSystemTime(Date.UTC(2026, 11, 7, 12));

    const harness: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_FlushesAQuietBurstOfClicksAtMostEvery20Seconds_Harness = createDatabaseHarness();

    insertLink(harness['content']['sqlite'], {
      shortcode: '/gh',
      redirect_url: 'https://github.com/example',
      http_response: 302,
    });

    await harness.request('/gh');

    await harness['recorder'].settle();

    await harness.request('/gh');

    await harness.request('/gh');

    const rows: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_FlushesAQuietBurstOfClicksAtMostEvery20Seconds_Rows = [harness['content']['sqlite'].prepare('SELECT clicks FROM click_counts').all()];

    // No later redirect arrives: the deferred flush alone has to write the burst.
    await vi.advanceTimersByTimeAsync(20000);

    await harness['recorder'].settle();

    rows.push(harness['content']['sqlite'].prepare('SELECT clicks FROM click_counts').all());

    await vi.advanceTimersByTimeAsync(5000);

    await harness.request('/gh');

    await vi.advanceTimersByTimeAsync(14000);

    rows.push(harness['content']['sqlite'].prepare('SELECT clicks FROM click_counts').all());

    await vi.advanceTimersByTimeAsync(1000);

    await harness['recorder'].settle();

    rows.push(harness['content']['sqlite'].prepare('SELECT clicks FROM click_counts').all());

    expect(rows).toEqual([
      [{ clicks: 1 }],
      [{ clicks: 3 }],
      [{ clicks: 3 }],
      [{ clicks: 4 }],
    ]);

    expect(harness['content']['queries'].filter((query) => query.includes('INSERT INTO click_counts'))).toHaveLength(3);

    return;
  });

  it('redirects head requests without counting them as clicks', async () => {
    const harness: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_RedirectsHeadRequestsWithoutCountingThemAsClicks_Harness = createDatabaseHarness();

    insertLink(harness['content']['sqlite'], {
      shortcode: '/gh',
      redirect_url: 'https://github.com/example',
      http_response: 302,
    });

    const headResponse: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_RedirectsHeadRequestsWithoutCountingThemAsClicks_HeadResponse = await harness.request('/gh', { method: 'HEAD' });

    await harness['recorder'].settle();

    const rows: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_RedirectsHeadRequestsWithoutCountingThemAsClicks_Rows = [harness['content']['sqlite'].prepare('SELECT clicks FROM click_counts').all()];
    const upserts: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_RedirectsHeadRequestsWithoutCountingThemAsClicks_Upserts = [harness['content']['queries'].filter((query) => query.includes('INSERT INTO click_counts'))['length']];

    await harness.request('/gh');

    await harness['recorder'].settle();

    rows.push(harness['content']['sqlite'].prepare('SELECT clicks FROM click_counts').all());

    upserts.push(harness['content']['queries'].filter((query) => query.includes('INSERT INTO click_counts'))['length']);

    expect(headResponse['status']).toBe(302);

    expect(headResponse['headers'].get('Location')).toBe('https://github.com/example');

    expect(rows).toEqual([
      [],
      [{ clicks: 1 }],
    ]);

    expect(upserts).toEqual([
      0,
      1,
    ]);

    return;
  });

  it('skips clicks for links deleted before the flush', async () => {
    vi.useFakeTimers({
      toFake: [
        'Date',
        'setTimeout',
        'clearTimeout',
      ],
    });

    vi.setSystemTime(Date.UTC(2026, 11, 7, 12));

    const harness: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_SkipsClicksForLinksDeletedBeforeTheFlush_Harness = createDatabaseHarness();

    insertLink(harness['content']['sqlite'], {
      shortcode: '/old',
      redirect_url: 'https://old.example.com',
      http_response: 302,
    });

    insertLink(harness['content']['sqlite'], {
      shortcode: '/new',
      redirect_url: 'https://new.example.com',
      http_response: 302,
    });

    await harness.request('/new');

    await harness['recorder'].settle();

    await harness.request('/old');

    await harness.request('/new');

    harness['content']['sqlite'].prepare('DELETE FROM links WHERE shortcode = ?').run('/old');

    await vi.advanceTimersByTimeAsync(20000);

    await harness['recorder'].settle();

    const rows: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_SkipsClicksForLinksDeletedBeforeTheFlush_Rows = harness['content']['sqlite'].prepare('SELECT link_id, clicks FROM click_counts ORDER BY link_id').all();

    expect(rows).toEqual([{
      link_id: 'link-/new',
      clicks: 2,
    }]);

    return;
  });

  it('pauses click counting after a daily limit error until utc midnight', async () => {
    vi.useFakeTimers({
      toFake: [
        'Date',
        'setTimeout',
        'clearTimeout',
      ],
    });

    vi.setSystemTime(Date.UTC(2026, 11, 7, 12));

    const harness: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_PausesClickCountingAfterADailyLimitErrorUntilUtcMidnight_Harness = createDatabaseHarness();

    insertLink(harness['content']['sqlite'], {
      shortcode: '/gh',
      redirect_url: 'https://github.com/example',
      http_response: 302,
    });

    harness['content'].failOn('INSERT INTO click_counts', 'D1_ERROR: Your account has exceeded D1\'s free tier daily row write limit');

    await harness.request('/gh');

    await harness['recorder'].settle();

    harness['content'].clearFailures();

    vi.setSystemTime(Date.UTC(2026, 11, 7, 23, 59, 59));

    await harness.request('/gh');

    await harness['recorder'].settle();

    const rows: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_PausesClickCountingAfterADailyLimitErrorUntilUtcMidnight_Rows = [harness['content']['sqlite'].prepare('SELECT day, clicks FROM click_counts').all()];

    vi.setSystemTime(Date.UTC(2026, 11, 8, 0, 0, 1));

    await harness.request('/gh');

    await harness['recorder'].settle();

    rows.push(harness['content']['sqlite'].prepare('SELECT day, clicks FROM click_counts').all());

    expect(rows).toEqual([
      [],
      [{
        day: '2026-12-08',
        clicks: 1,
      }],
    ]);

    return;
  });

  it('keeps redirecting and counting while edits are paused', async () => {
    const harness: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_KeepsRedirectingAndCountingWhileEditsArePaused_Harness = createDatabaseHarness();

    insertLink(harness['content']['sqlite'], {
      shortcode: '/gh',
      redirect_url: 'https://github.com/example',
      http_response: 302,
    });

    harness['content']['sqlite'].prepare('INSERT INTO meta (key, value) VALUES (?, ?)').run('content_writes_paused', 'restore');

    harness['auth']['sqlite'].prepare('INSERT INTO meta (key, value) VALUES (?, ?)').run('restore_pending', '{}');

    const response: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_KeepsRedirectingAndCountingWhileEditsArePaused_Response = await harness.request('/gh');

    await harness['recorder'].settle();

    const rows: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_KeepsRedirectingAndCountingWhileEditsArePaused_Rows = harness['content']['sqlite'].prepare('SELECT clicks FROM click_counts').all();

    expect(response['status']).toBe(302);

    expect(rows).toEqual([{ clicks: 1 }]);

    return;
  });

  it('serves the cached answer when d1 fails', async () => {
    const harness: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_ServesTheCachedAnswerWhenD1Fails_Harness = createDatabaseHarness();

    insertLink(harness['content']['sqlite'], {
      shortcode: '/gh',
      redirect_url: 'https://github.com/example',
      http_response: 307,
    });

    await harness.request('/gh');

    await harness['recorder'].settle();

    harness['content'].failOn('', 'D1_ERROR: Network connection lost.');

    const response: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_ServesTheCachedAnswerWhenD1Fails_Response = await harness.request('/gh');

    expect(response['status']).toBe(307);

    expect(response['headers'].get('Location')).toBe('https://github.com/example');

    return;
  });

  it('puts a cached answer at most once an hour per shortcode', async () => {
    vi.useFakeTimers({
      toFake: [
        'Date',
        'setTimeout',
        'clearTimeout',
      ],
    });

    vi.setSystemTime(Date.UTC(2026, 11, 7, 12));

    const harness: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_PutsACachedAnswerAtMostOnceAnHourPerShortcode_Harness = createDatabaseHarness();

    insertLink(harness['content']['sqlite'], {
      shortcode: '/gh',
      redirect_url: 'https://github.com/example',
      http_response: 302,
    });

    await harness.request('/gh');

    await harness.request('/gh');

    vi.setSystemTime(Date.UTC(2026, 11, 7, 12, 59));

    await harness.request('/gh');

    await harness['recorder'].settle();

    expect(harness['memoryCache']['puts']).toEqual(['https://go.example.com/__bsl/cache/redirect%2Fgh']);

    vi.setSystemTime(Date.UTC(2026, 11, 7, 13, 0, 1));

    await harness.request('/gh');

    await harness['recorder'].settle();

    expect(harness['memoryCache']['puts']).toHaveLength(2);

    return;
  });

  it('falls back to the fallback url when d1 fails with nothing cached', async () => {
    const harness: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_FallsBackToTheFallbackUrlWhenD1FailsWithNothingCached_Harness = createDatabaseHarness();

    harness['content']['sqlite'].prepare('INSERT INTO settings (key, value) VALUES (?, ?)').run('fallback_url', 'https://example.com');

    await harness.request('/warm-up');

    harness['content'].failOn('', 'D1_ERROR: Network connection lost.');

    const response: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_FallsBackToTheFallbackUrlWhenD1FailsWithNothingCached_Response = await harness.request('/gh');

    expect(response['status']).toBe(301);

    expect(response['headers'].get('Location')).toBe('https://example.com/gh');

    return;
  });

  it('never answers 5xx when d1 fails before any settings were read', async () => {
    const harness: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_NeverAnswers5xxWhenD1FailsBeforeAnySettingsWereRead_Harness = createDatabaseHarness();

    harness['content'].failOn('', 'D1_ERROR: Network connection lost.');

    const response: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_NeverAnswers5xxWhenD1FailsBeforeAnySettingsWereRead_Response = await harness.request('/gh');

    expect(response['status']).toBe(404);

    return;
  });

  it('treats a content database owned by another worker as unavailable', async () => {
    const harness: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_TreatsAContentDatabaseOwnedByAnotherWorkerAsUnavailable_Harness = createDatabaseHarness();

    insertLink(harness['content']['sqlite'], {
      shortcode: '/gh',
      redirect_url: 'https://github.com/example',
      http_response: 302,
    });

    harness['content']['sqlite'].prepare('UPDATE meta SET value = ? WHERE key = ?').run('another-worker', 'bsl_worker');

    const response: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_TreatsAContentDatabaseOwnedByAnotherWorkerAsUnavailable_Response = await harness.request('/gh');

    expect(response['status']).toBe(404);

    expect(response['headers'].get('Location')).toBeNull();

    return;
  });

  it('redirects without the auth database or pepper but answers the app api with 500', async () => {
    const harness: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_RedirectsWithoutTheAuthDatabaseOrPepperButAnswersTheAppApiWith500_Harness = createDatabaseHarness();

    insertLink(harness['content']['sqlite'], {
      shortcode: '/gh',
      redirect_url: 'https://github.com/example',
      http_response: 302,
    });

    const redirectResponse: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_RedirectsWithoutTheAuthDatabaseOrPepperButAnswersTheAppApiWith500_RedirectResponse = await harness['worker'].fetch(new Request('https://go.example.com/gh'), {
      BSL_DB: harness['content']['binding'],
    }, harness['recorder']['ctx']);
    const appResponse: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_RedirectsWithoutTheAuthDatabaseOrPepperButAnswersTheAppApiWith500_AppResponse = await harness['worker'].fetch(new Request('https://go.example.com/__bsl/links'), {
      BSL_DB: harness['content']['binding'],
      BSL_AUTH_DB: harness['auth']['binding'],
    }, harness['recorder']['ctx']);

    expect(redirectResponse['status']).toBe(302);

    expect(redirectResponse['headers'].get('Location')).toBe('https://github.com/example');

    expect(appResponse['status']).toBe(500);

    expect(await appResponse.json()).toEqual({
      status: 'error',
      message: 'Invalid configuration',
    });

    return;
  });

  it('serves the not found page and notifies when the content database binding is missing', async () => {
    const mockFetchFn: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_ServesTheNotFoundPageAndNotifiesWhenTheContentDatabaseBindingIsMissing_MockFetchFn = vi.fn().mockImplementation(async () => new Response('ok'));
    const consoleInfoSpy: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_ServesTheNotFoundPageAndNotifiesWhenTheContentDatabaseBindingIsMissing_ConsoleInfoSpy = vi.spyOn(console, 'info').mockImplementation(() => undefined);

    vi.stubGlobal('fetch', mockFetchFn);

    const harness: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_ServesTheNotFoundPageAndNotifiesWhenTheContentDatabaseBindingIsMissing_Harness = createDatabaseHarness([{
      type: 'webhook',
      name: 'operations',
      url: 'https://hooks.example.com/operations',
      events: ['database-error'],
    }]);
    const response: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_ServesTheNotFoundPageAndNotifiesWhenTheContentDatabaseBindingIsMissing_Response = await harness['worker'].fetch(new Request('https://go.example.com/gh'), {
      BSL_AUTH_DB: harness['auth']['binding'],
      BSL_TOKEN_PEPPER: 'test-pepper',
    }, harness['recorder']['ctx']);

    await harness['recorder'].settle();

    const notificationDetails: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_ServesTheNotFoundPageAndNotifiesWhenTheContentDatabaseBindingIsMissing_NotificationDetails = mockFetchFn.mock.calls.map((call) => Reflect.get(JSON.parse(String(Reflect.get(call[1], 'body'))), 'details'));

    expect(response['status']).toBe(404);

    expect(notificationDetails).toEqual([{
      path: '/gh',
      error: 'Content database (BSL_DB): Error: The BSL_DB binding is missing',
      suppressed: 0,
    }]);

    expect(consoleInfoSpy).toHaveBeenCalledWith(JSON.stringify({
      event: 'database-binding-missing',
      binding: 'BSL_DB',
    }));

    consoleInfoSpy.mockRestore();

    return;
  });

  it('keeps redirecting from an owned content database with an older schema version', async () => {
    const harness: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_KeepsRedirectingFromAnOwnedContentDatabaseWithAnOlderSchemaVersion_Harness = createDatabaseHarness();

    insertLink(harness['content']['sqlite'], {
      shortcode: '/gh',
      redirect_url: 'https://github.com/example',
      http_response: 302,
    });

    harness['content']['sqlite'].prepare('DELETE FROM meta WHERE key = ?').run('schema_version');

    const response: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_KeepsRedirectingFromAnOwnedContentDatabaseWithAnOlderSchemaVersion_Response = await harness.request('/gh');

    expect(response['status']).toBe(302);

    expect(response['headers'].get('Location')).toBe('https://github.com/example');

    return;
  });

  it('deletes the cached answer after d1 reports the link is gone', async () => {
    const harness: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_DeletesTheCachedAnswerAfterD1ReportsTheLinkIsGone_Harness = createDatabaseHarness();

    insertLink(harness['content']['sqlite'], {
      shortcode: '/gh',
      redirect_url: 'https://github.com/example',
      http_response: 302,
    });

    await harness.request('/gh');

    await harness['recorder'].settle();

    harness['content']['sqlite'].prepare('DELETE FROM links WHERE shortcode = ?').run('/gh');

    const missResponse: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_DeletesTheCachedAnswerAfterD1ReportsTheLinkIsGone_MissResponse = await harness.request('/gh');

    await harness['recorder'].settle();

    harness['content'].failOn('', 'D1_ERROR: Network connection lost.');

    const outageResponse: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_DeletesTheCachedAnswerAfterD1ReportsTheLinkIsGone_OutageResponse = await harness.request('/gh');

    expect(missResponse['status']).toBe(404);

    expect(harness['memoryCache']['entries'].has('https://go.example.com/__bsl/cache/redirect%2Fgh')).toBe(false);

    expect(outageResponse['status']).toBe(404);

    expect(outageResponse['headers'].get('Location')).toBeNull();

    return;
  });

  it('sends a database error notification instead of an unknown short link notification', async () => {
    const mockFetchFn: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_SendsADatabaseErrorNotificationInsteadOfAnUnknownShortLinkNotification_MockFetchFn = vi.fn().mockImplementation(async () => new Response('ok'));

    vi.stubGlobal('fetch', mockFetchFn);

    const harness: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_SendsADatabaseErrorNotificationInsteadOfAnUnknownShortLinkNotification_Harness = createDatabaseHarness([{
      type: 'webhook',
      name: 'operations',
      url: 'https://hooks.example.com/operations',
      events: [
        'database-error',
        'unknown-short-link',
      ],
    }]);

    harness['content'].failOn('', 'D1_ERROR: Network connection lost.');

    const responses: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_SendsADatabaseErrorNotificationInsteadOfAnUnknownShortLinkNotification_Responses = [
      await harness.request('/gh'),
      await harness.request('/other'),
    ];

    await harness['recorder'].settle();

    expect(responses.map((response) => response['status'])).toEqual([
      404,
      404,
    ]);

    expect(mockFetchFn).toHaveBeenCalledTimes(1);

    expect(JSON.stringify(mockFetchFn.mock.calls)).toContain('database-error');

    expect(JSON.stringify(mockFetchFn.mock.calls)).not.toContain('unknown-short-link');

    return;
  });

  it('sends at most one database error notification every 10 minutes per isolate', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });

    vi.setSystemTime(Date.UTC(2026, 11, 7, 12));

    const mockFetchFn: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_SendsAtMostOneDatabaseErrorNotificationEvery10MinutesPerIsolate_MockFetchFn = vi.fn().mockImplementation(async () => new Response('ok'));

    vi.stubGlobal('fetch', mockFetchFn);

    const harness: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_SendsAtMostOneDatabaseErrorNotificationEvery10MinutesPerIsolate_Harness = createDatabaseHarness([{
      type: 'webhook',
      name: 'operations',
      url: 'https://hooks.example.com/operations',
      events: ['database-error'],
    }]);
    const callCounts: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_SendsAtMostOneDatabaseErrorNotificationEvery10MinutesPerIsolate_CallCounts = [];

    harness['content'].failOn('', 'D1_ERROR: Network connection lost.');

    for (const minute of [
      0,
      5,
      9,
      10,
      15,
    ]) {
      vi.setSystemTime(Date.UTC(2026, 11, 7, 12, minute, 1));

      await harness.request('/gh');

      await harness['recorder'].settle();

      callCounts.push(mockFetchFn.mock.calls['length']);
    }

    expect(callCounts).toEqual([
      1,
      1,
      1,
      2,
      2,
    ]);

    return;
  });

  it('prunes old click counts and replacement records on the cron', async () => {
    const harness: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_PrunesOldClickCountsAndReplacementRecordsOnTheCron_Harness = createDatabaseHarness();
    const now: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_PrunesOldClickCountsAndReplacementRecordsOnTheCron_Now = Date.UTC(2026, 11, 7, 3);

    insertLink(harness['content']['sqlite'], {
      shortcode: '/gh',
      redirect_url: 'https://github.com/example',
      http_response: 302,
    });

    for (const day of [
      '2025-11-01',
      '2025-11-02',
      '2026-12-06',
    ]) {
      harness['content']['sqlite'].prepare('INSERT INTO click_counts (link_id, day, clicks) VALUES (?, ?, 1)').run('link-/gh', day);
    }

    insertToken(harness['auth']['sqlite'], {
      id: 'expired-replacement',
      name: 'jane-phone',
      role: 'viewer',
      key_hash: 'a',
      last_used_on: null,
      revoked_at: now - (91 * 86400000),
      replaced_by: 'active',
    });

    insertToken(harness['auth']['sqlite'], {
      id: 'recent-replacement',
      name: 'jane-phone',
      role: 'viewer',
      key_hash: 'b',
      last_used_on: null,
      revoked_at: now - (89 * 86400000),
      replaced_by: 'active',
    });

    insertToken(harness['auth']['sqlite'], {
      id: 'old-revoke',
      name: 'old-phone',
      role: 'viewer',
      key_hash: 'c',
      last_used_on: null,
      revoked_at: now - (200 * 86400000),
      replaced_by: null,
    });

    insertToken(harness['auth']['sqlite'], {
      id: 'active',
      name: 'jane-phone',
      role: 'viewer',
      key_hash: 'd',
      last_used_on: null,
      revoked_at: null,
      replaced_by: null,
    });

    await harness['worker'].scheduled({
      scheduledTime: now,
      cron: '0 3 * * *',
      noRetry: () => undefined,
    }, harness['env'], harness['recorder']['ctx']);

    await harness['recorder'].settle();

    const clickDays: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_PrunesOldClickCountsAndReplacementRecordsOnTheCron_ClickDays = harness['content']['sqlite'].prepare('SELECT day FROM click_counts ORDER BY day').all();
    const tokenIds: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_PrunesOldClickCountsAndReplacementRecordsOnTheCron_TokenIds = harness['auth']['sqlite'].prepare('SELECT id FROM tokens ORDER BY id').all();

    expect(clickDays).toEqual([
      { day: '2025-11-02' },
      { day: '2026-12-06' },
    ]);

    expect(tokenIds).toEqual([
      { id: 'active' },
      { id: 'old-revoke' },
      { id: 'recent-replacement' },
    ]);

    return;
  });

  it('never prunes a database whose markers belong to another worker or role', async () => {
    const harness: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_NeverPrunesADatabaseWhoseMarkersBelongToAnotherWorkerOrRole_Harness = createDatabaseHarness();
    const now: Tests_Worker_DatabaseHandlers_CreateDatabaseWorker_NeverPrunesADatabaseWhoseMarkersBelongToAnotherWorkerOrRole_Now = Date.UTC(2026, 11, 7, 3);

    insertLink(harness['content']['sqlite'], {
      shortcode: '/gh',
      redirect_url: 'https://github.com/example',
      http_response: 302,
    });

    harness['content']['sqlite'].prepare('INSERT INTO click_counts (link_id, day, clicks) VALUES (?, ?, 1)').run('link-/gh', '2025-01-01');

    insertToken(harness['auth']['sqlite'], {
      id: 'expired-replacement',
      name: 'jane-phone',
      role: 'viewer',
      key_hash: 'a',
      last_used_on: null,
      revoked_at: now - (200 * 86400000),
      replaced_by: 'active',
    });

    harness['content']['sqlite'].prepare('UPDATE meta SET value = ? WHERE key = ?').run('another-worker', 'bsl_worker');

    harness['auth']['sqlite'].prepare('UPDATE meta SET value = ? WHERE key = ?').run('content', 'bsl_role');

    await harness['worker'].scheduled({
      scheduledTime: now,
      cron: '0 3 * * *',
      noRetry: () => undefined,
    }, harness['env'], harness['recorder']['ctx']);

    await harness['recorder'].settle();

    expect(harness['content']['sqlite'].prepare('SELECT day FROM click_counts').all()).toEqual([{ day: '2025-01-01' }]);

    expect(harness['auth']['sqlite'].prepare('SELECT id FROM tokens').all()).toEqual([{ id: 'expired-replacement' }]);

    return;
  });

  return;
});

describe('isDailyLimitError', () => {
  it('matches only the d1 daily row read and write limit errors', () => {
    const matches: Tests_Worker_DatabaseHandlers_IsDailyLimitError_MatchesOnlyTheD1DailyRowReadAndWriteLimitErrors_Matches = [
      'D1_ERROR: Your account has reached its daily D1 Free tier row read limit.',
      'D1_ERROR: Your account has reached its daily D1 Free tier row write limit.',
      'Error: Your account has exceeded D1\'s free tier daily row read limit',
      'Error: Your account has exceeded D1\'s free tier daily row write limit',
    ].map((message) => isDailyLimitError(message));
    const nearMisses: Tests_Worker_DatabaseHandlers_IsDailyLimitError_MatchesOnlyTheD1DailyRowReadAndWriteLimitErrors_NearMisses = [
      'free tier',
      'D1_ERROR: You have reached the D1 Free tier storage limit.',
      'Your account has reached its daily Workers Free tier request limit',
      'D1_ERROR: daily row delete limit',
      'D1_ERROR: row read limit',
      'D1_ERROR: Network connection lost.',
    ].map((message) => isDailyLimitError(message));

    expect(matches).toEqual([
      true,
      true,
      true,
      true,
    ]);

    expect(nearMisses).toEqual(Array.from({ length: 6 }, () => false));

    return;
  });

  return;
});
