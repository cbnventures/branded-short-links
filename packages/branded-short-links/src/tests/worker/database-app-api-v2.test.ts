import {
  afterEach, describe, expect, it, vi,
} from 'vitest';

import { randomIdPattern } from '../../lib/regex.js';
import { hashAccessKey } from '../../worker/access-keys.js';
import { resetSignInBlocks } from '../../worker/api-v2.js';
import { resetNotificationRateLimits } from '../../worker/notify.js';
import { createDatabaseHarness, insertToken } from './local-d1.js';

import type {
  Tests_Worker_DatabaseAppApiV2_AdminKey,
  Tests_Worker_DatabaseAppApiV2_AsAdmin_Body,
  Tests_Worker_DatabaseAppApiV2_AsAdmin_Headers,
  Tests_Worker_DatabaseAppApiV2_AsAdmin_IfMatch,
  Tests_Worker_DatabaseAppApiV2_AsAdmin_Init,
  Tests_Worker_DatabaseAppApiV2_AsAdmin_Method,
  Tests_Worker_DatabaseAppApiV2_AsAdmin_Returns,
  Tests_Worker_DatabaseAppApiV2_EditorKey,
  Tests_Worker_DatabaseAppApiV2_SeedHarness_Harness,
  Tests_Worker_DatabaseAppApiV2_SeedHarness_Returns,
  Tests_Worker_DatabaseAppApiV2_V2Clicks_AnswersZeroFilledDailyBuckets_Buckets,
  Tests_Worker_DatabaseAppApiV2_V2Clicks_AnswersZeroFilledDailyBuckets_Harness,
  Tests_Worker_DatabaseAppApiV2_V2Clicks_AnswersZeroFilledDailyBuckets_Json,
  Tests_Worker_DatabaseAppApiV2_V2Clicks_AnswersZeroFilledDailyBuckets_Statuses,
  Tests_Worker_DatabaseAppApiV2_V2Errors_Answers503DailyLimitWithTheNextUtcMidnight_Harness,
  Tests_Worker_DatabaseAppApiV2_V2Errors_Answers503DailyLimitWithTheNextUtcMidnight_Json,
  Tests_Worker_DatabaseAppApiV2_V2Errors_Answers503DailyLimitWithTheNextUtcMidnight_Response,
  Tests_Worker_DatabaseAppApiV2_V2Errors_Answers503SchemaOutdatedForAnOlderSchema_ErrorJson,
  Tests_Worker_DatabaseAppApiV2_V2Errors_Answers503SchemaOutdatedForAnOlderSchema_Harness,
  Tests_Worker_DatabaseAppApiV2_V2Errors_Answers503SchemaOutdatedForAnOlderSchema_Jsons,
  Tests_Worker_DatabaseAppApiV2_V2Errors_Answers503SchemaOutdatedForAnOlderSchema_Responses,
  Tests_Worker_DatabaseAppApiV2_V2Links_ChecksIfMatchAndIssuesANewRandomEtagOnEveryWrite_FirstJson,
  Tests_Worker_DatabaseAppApiV2_V2Links_ChecksIfMatchAndIssuesANewRandomEtagOnEveryWrite_Harness,
  Tests_Worker_DatabaseAppApiV2_V2Links_ChecksIfMatchAndIssuesANewRandomEtagOnEveryWrite_Statuses,
  Tests_Worker_DatabaseAppApiV2_V2Links_CreatesLinksAndRefusesTakenOrReservedShortcodes_Created,
  Tests_Worker_DatabaseAppApiV2_V2Links_CreatesLinksAndRefusesTakenOrReservedShortcodes_CreatedJson,
  Tests_Worker_DatabaseAppApiV2_V2Links_CreatesLinksAndRefusesTakenOrReservedShortcodes_ErrorJson,
  Tests_Worker_DatabaseAppApiV2_V2Links_CreatesLinksAndRefusesTakenOrReservedShortcodes_Errors,
  Tests_Worker_DatabaseAppApiV2_V2Links_CreatesLinksAndRefusesTakenOrReservedShortcodes_Harness,
  Tests_Worker_DatabaseAppApiV2_V2Links_CreatesLinksAndRefusesTakenOrReservedShortcodes_Responses,
  Tests_Worker_DatabaseAppApiV2_V2Links_DeletesALinkWithItsClickCounts_ClickRows,
  Tests_Worker_DatabaseAppApiV2_V2Links_DeletesALinkWithItsClickCounts_Harness,
  Tests_Worker_DatabaseAppApiV2_V2Links_DeletesALinkWithItsClickCounts_Statuses,
  Tests_Worker_DatabaseAppApiV2_V2Links_ForgetsTheCachedRedirectOfAnEditedLink_Harness,
  Tests_Worker_DatabaseAppApiV2_V2Links_ForgetsTheCachedRedirectOfAnEditedLink_Redirect,
  Tests_Worker_DatabaseAppApiV2_V2Links_ListsLinksWithIdEtagAndSevenDayClicks_Harness,
  Tests_Worker_DatabaseAppApiV2_V2Links_ListsLinksWithIdEtagAndSevenDayClicks_Json,
  Tests_Worker_DatabaseAppApiV2_V2Links_ListsLinksWithIdEtagAndSevenDayClicks_Today,
  Tests_Worker_DatabaseAppApiV2_V2Session_AnswersModeRoleAndDeploymentAndV1AdvertisesV2_Harness,
  Tests_Worker_DatabaseAppApiV2_V2Session_AnswersModeRoleAndDeploymentAndV1AdvertisesV2_SessionJson,
  Tests_Worker_DatabaseAppApiV2_V2Session_AnswersModeRoleAndDeploymentAndV1AdvertisesV2_V1Json,
  Tests_Worker_DatabaseAppApiV2_V2Settings_ValidatesAndAppliesSettingsInThisIsolateRightAway_ErrorJson,
  Tests_Worker_DatabaseAppApiV2_V2Settings_ValidatesAndAppliesSettingsInThisIsolateRightAway_Errors,
  Tests_Worker_DatabaseAppApiV2_V2Settings_ValidatesAndAppliesSettingsInThisIsolateRightAway_Harness,
  Tests_Worker_DatabaseAppApiV2_V2Settings_ValidatesAndAppliesSettingsInThisIsolateRightAway_Json,
  Tests_Worker_DatabaseAppApiV2_V2Settings_ValidatesAndAppliesSettingsInThisIsolateRightAway_Redirects,
  Tests_Worker_DatabaseAppApiV2_V2Settings_ValidatesAndAppliesSettingsInThisIsolateRightAway_Response,
  Tests_Worker_DatabaseAppApiV2_V2Tokens_CreatesTokensThatSignInAndRevokesThem_CreatedJson,
  Tests_Worker_DatabaseAppApiV2_V2Tokens_CreatesTokensThatSignInAndRevokesThem_Harness,
  Tests_Worker_DatabaseAppApiV2_V2Tokens_CreatesTokensThatSignInAndRevokesThem_ListJson,
  Tests_Worker_DatabaseAppApiV2_V2Tokens_CreatesTokensThatSignInAndRevokesThem_SessionJson,
  Tests_Worker_DatabaseAppApiV2_V2Tokens_CreatesTokensThatSignInAndRevokesThem_Statuses,
  Tests_Worker_DatabaseAppApiV2_V2Tokens_NeverRevokesTheLastAdmin_Harness,
  Tests_Worker_DatabaseAppApiV2_V2Tokens_NeverRevokesTheLastAdmin_Json,
  Tests_Worker_DatabaseAppApiV2_V2Tokens_NeverRevokesTheLastAdmin_Response,
  Tests_Worker_DatabaseAppApiV2_V2Trackers_KeepsAStoredSecretThatAPatchLeavesOut_Harness,
  Tests_Worker_DatabaseAppApiV2_V2Trackers_KeepsAStoredSecretThatAPatchLeavesOut_Json,
  Tests_Worker_DatabaseAppApiV2_V2Trackers_KeepsAStoredSecretThatAPatchLeavesOut_StoredConfig,
  Tests_Worker_DatabaseAppApiV2_V2Trackers_KeepsAStoredSecretThatAPatchLeavesOut_StoredRows,
  Tests_Worker_DatabaseAppApiV2_ViewerKey,
  Tests_Worker_DatabaseAppApiV2_WorkersDevMode_BuildsEveryAddressFromTheWorkersDevHostTheRequestReached_Authorization,
  Tests_Worker_DatabaseAppApiV2_WorkersDevMode_BuildsEveryAddressFromTheWorkersDevHostTheRequestReached_Harness,
  Tests_Worker_DatabaseAppApiV2_WorkersDevMode_BuildsEveryAddressFromTheWorkersDevHostTheRequestReached_LinksJson,
  Tests_Worker_DatabaseAppApiV2_WorkersDevMode_BuildsEveryAddressFromTheWorkersDevHostTheRequestReached_SessionJson,
  Tests_Worker_DatabaseAppApiV2_WorkersDevMode_BuildsEveryAddressFromTheWorkersDevHostTheRequestReached_V1Json,
} from '../../types/tests/worker/database-app-api-v2.test.d.ts';

const viewerKey: Tests_Worker_DatabaseAppApiV2_ViewerKey = `bsl_${'v'.repeat(43)}`;

const editorKey: Tests_Worker_DatabaseAppApiV2_EditorKey = `bsl_${'e'.repeat(43)}`;

const adminKey: Tests_Worker_DatabaseAppApiV2_AdminKey = `bsl_${'a'.repeat(43)}`;

async function seedHarness(): Tests_Worker_DatabaseAppApiV2_SeedHarness_Returns {
  const harness: Tests_Worker_DatabaseAppApiV2_SeedHarness_Harness = createDatabaseHarness();

  insertToken(harness['auth']['sqlite'], {
    id: 'token-viewer',
    name: 'viewer-phone',
    role: 'viewer',
    key_hash: await hashAccessKey('test-pepper', viewerKey),
    last_used_on: null,
    revoked_at: null,
    replaced_by: null,
  });

  insertToken(harness['auth']['sqlite'], {
    id: 'token-editor',
    name: 'editor-phone',
    role: 'editor',
    key_hash: await hashAccessKey('test-pepper', editorKey),
    last_used_on: null,
    revoked_at: null,
    replaced_by: null,
  });

  insertToken(harness['auth']['sqlite'], {
    id: 'token-admin',
    name: 'admin-phone',
    role: 'admin',
    key_hash: await hashAccessKey('test-pepper', adminKey),
    last_used_on: null,
    revoked_at: null,
    replaced_by: null,
  });

  harness['content']['sqlite'].prepare('INSERT INTO links (id, shortcode, redirect_url, http_response, created_at, updated_at, etag) VALUES (?, ?, ?, ?, 0, 0, ?)').run('link1', '/gh', 'https://github.com/example', 302, 'etag-link1');

  return harness;
}

function asAdmin(method: Tests_Worker_DatabaseAppApiV2_AsAdmin_Method, body?: Tests_Worker_DatabaseAppApiV2_AsAdmin_Body, ifMatch?: Tests_Worker_DatabaseAppApiV2_AsAdmin_IfMatch): Tests_Worker_DatabaseAppApiV2_AsAdmin_Returns {
  const headers: Tests_Worker_DatabaseAppApiV2_AsAdmin_Headers = { Authorization: `Basic ${btoa(`admin-phone:${adminKey}`)}` };

  if (ifMatch !== undefined) {
    Reflect.set(headers, 'If-Match', `"${ifMatch}"`);
  }

  const init: Tests_Worker_DatabaseAppApiV2_AsAdmin_Init = {
    method,
    headers,
  };

  if (body !== undefined) {
    Reflect.set(init, 'body', JSON.stringify(body));
  }

  return init;
}

describe('v2 session', () => {
  afterEach(() => {
    vi.unstubAllGlobals();

    resetNotificationRateLimits();

    resetSignInBlocks();

    return;
  });

  it('answers mode, role and deployment, and v1 advertises v2', async () => {
    const harness: Tests_Worker_DatabaseAppApiV2_V2Session_AnswersModeRoleAndDeploymentAndV1AdvertisesV2_Harness = await seedHarness();
    const sessionJson: Tests_Worker_DatabaseAppApiV2_V2Session_AnswersModeRoleAndDeploymentAndV1AdvertisesV2_SessionJson = await (await harness.request('/__bsl/v2/session', { headers: { Authorization: `Basic ${btoa(`Editor-Phone:${editorKey}`)}` } })).json();
    const v1Json: Tests_Worker_DatabaseAppApiV2_V2Session_AnswersModeRoleAndDeploymentAndV1AdvertisesV2_V1Json = await (await harness.request('/__bsl/links', { headers: { Authorization: `Basic ${btoa(`viewer-phone:${viewerKey}`)}` } })).json();

    expect(sessionJson).toEqual({
      api_version: 2,
      mode: 'database',
      role: 'editor',
      token_name: 'editor-phone',
      deployment: {
        name: 'test-worker',
        base_url: 'https://go.example.com',
        fallback_url: null,
        mode: 'database',
        api_v2: true,
      },
    });

    expect(v1Json['deployment']).toEqual({
      name: 'test-worker',
      base_url: 'https://go.example.com',
      fallback_url: null,
      mode: 'database',
      api_v2: true,
    });

    return;
  });

  return;
});

describe('workers.dev mode', () => {
  afterEach(() => {
    vi.unstubAllGlobals();

    resetNotificationRateLimits();

    resetSignInBlocks();

    return;
  });

  it('builds every address from the workers.dev host the request reached', async () => {
    const harness: Tests_Worker_DatabaseAppApiV2_WorkersDevMode_BuildsEveryAddressFromTheWorkersDevHostTheRequestReached_Harness = createDatabaseHarness([], true);

    insertToken(harness['auth']['sqlite'], {
      id: 'token-viewer',
      name: 'viewer-phone',
      role: 'viewer',
      key_hash: await hashAccessKey('test-pepper', viewerKey),
      last_used_on: null,
      revoked_at: null,
      replaced_by: null,
    });

    harness['content']['sqlite'].prepare('INSERT INTO links (id, shortcode, redirect_url, http_response, created_at, updated_at, etag) VALUES (?, ?, ?, ?, 0, 0, ?)').run('link1', '/gh', 'https://github.com/example', 302, 'etag-link1');

    const authorization: Tests_Worker_DatabaseAppApiV2_WorkersDevMode_BuildsEveryAddressFromTheWorkersDevHostTheRequestReached_Authorization = { Authorization: `Basic ${btoa(`viewer-phone:${viewerKey}`)}` };
    const sessionJson: Tests_Worker_DatabaseAppApiV2_WorkersDevMode_BuildsEveryAddressFromTheWorkersDevHostTheRequestReached_SessionJson = await (await harness.request('/__bsl/v2/session', { headers: authorization })).json();
    const linksJson: Tests_Worker_DatabaseAppApiV2_WorkersDevMode_BuildsEveryAddressFromTheWorkersDevHostTheRequestReached_LinksJson = await (await harness.request('/__bsl/v2/links', { headers: authorization })).json();
    const v1Json: Tests_Worker_DatabaseAppApiV2_WorkersDevMode_BuildsEveryAddressFromTheWorkersDevHostTheRequestReached_V1Json = await (await harness.request('/__bsl/links', { headers: authorization })).json();

    expect(sessionJson['deployment']['base_url']).toBe('https://test-worker.acme.workers.dev');

    expect(linksJson['links'][0]!['branded_url']).toBe('https://test-worker.acme.workers.dev/gh');

    expect(v1Json['deployment']['base_url']).toBe('https://test-worker.acme.workers.dev');

    expect(v1Json['links'][0]!['branded_url']).toBe('https://test-worker.acme.workers.dev/gh');

    return;
  });

  return;
});

describe('v2 links', () => {
  afterEach(() => {
    vi.useRealTimers();

    vi.unstubAllGlobals();

    resetNotificationRateLimits();

    resetSignInBlocks();

    return;
  });

  it('lists links with id, etag and seven-day clicks', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });

    vi.setSystemTime(Date.UTC(2026, 11, 7, 12));

    const harness: Tests_Worker_DatabaseAppApiV2_V2Links_ListsLinksWithIdEtagAndSevenDayClicks_Harness = await seedHarness();
    const today: Tests_Worker_DatabaseAppApiV2_V2Links_ListsLinksWithIdEtagAndSevenDayClicks_Today = '2026-12-07';

    for (const clickRow of [
      [
        today,
        2,
      ],
      [
        '2026-12-01',
        3,
      ],
      [
        '2026-11-30',
        5,
      ],
    ] as const) {
      harness['content']['sqlite'].prepare('INSERT INTO click_counts (link_id, day, clicks) VALUES (?, ?, ?)').run('link1', clickRow[0], clickRow[1]);
    }

    const json: Tests_Worker_DatabaseAppApiV2_V2Links_ListsLinksWithIdEtagAndSevenDayClicks_Json = await (await harness.request('/__bsl/v2/links', { headers: { Authorization: `Basic ${btoa(`viewer-phone:${viewerKey}`)}` } })).json();

    expect(json).toEqual({
      links: [{
        id: 'link1',
        shortcode: '/gh',
        redirect_url: 'https://github.com/example',
        http_response: 302,
        branded_url: 'https://go.example.com/gh',
        etag: 'etag-link1',
        clicks_7d: 5,
      }],
    });

    return;
  });

  it('creates links and refuses taken or reserved shortcodes', async () => {
    const harness: Tests_Worker_DatabaseAppApiV2_V2Links_CreatesLinksAndRefusesTakenOrReservedShortcodes_Harness = await seedHarness();
    const created: Tests_Worker_DatabaseAppApiV2_V2Links_CreatesLinksAndRefusesTakenOrReservedShortcodes_Created = await harness.request('/__bsl/v2/links', asAdmin('POST', {
      shortcode: '/docs',
      redirect_url: 'https://example.com/docs',
      http_response: 301,
    }));
    const createdJson: Tests_Worker_DatabaseAppApiV2_V2Links_CreatesLinksAndRefusesTakenOrReservedShortcodes_CreatedJson = await created.json();
    const responses: Tests_Worker_DatabaseAppApiV2_V2Links_CreatesLinksAndRefusesTakenOrReservedShortcodes_Responses = [
      await harness.request('/__bsl/v2/links', asAdmin('POST', {
        shortcode: '/gh',
        redirect_url: 'https://example.com/other',
        http_response: 302,
      })),
      await harness.request('/__bsl/v2/links', asAdmin('POST', {
        shortcode: '/__BSL/links',
        redirect_url: 'https://example.com/other',
        http_response: 302,
      })),
      await harness.request('/__bsl/v2/links', asAdmin('POST', {
        shortcode: 'no-slash',
        redirect_url: 'https://example.com/other',
        http_response: 302,
      })),
    ];
    const errors: Tests_Worker_DatabaseAppApiV2_V2Links_CreatesLinksAndRefusesTakenOrReservedShortcodes_Errors = await Promise.all(responses.map(async (response) => {
      const errorJson: Tests_Worker_DatabaseAppApiV2_V2Links_CreatesLinksAndRefusesTakenOrReservedShortcodes_ErrorJson = await response.json();

      return [
        response['status'],
        errorJson['error'],
      ];
    }));

    expect(created['status']).toBe(201);

    expect(createdJson['link']['shortcode']).toBe('/docs');

    expect(createdJson['link']['id']).toMatch(randomIdPattern);

    expect(createdJson['link']['etag']).toMatch(randomIdPattern);

    expect(created['headers'].get('ETag')).toBe(`"${createdJson['link']['etag']}"`);

    expect(errors).toEqual([
      [
        409,
        'shortcode_taken',
      ],
      [
        400,
        'reserved_shortcode',
      ],
      [
        400,
        'invalid_request',
      ],
    ]);

    return;
  });

  it('checks if-match and issues a new random etag on every write', async () => {
    const harness: Tests_Worker_DatabaseAppApiV2_V2Links_ChecksIfMatchAndIssuesANewRandomEtagOnEveryWrite_Harness = await seedHarness();
    const statuses: Tests_Worker_DatabaseAppApiV2_V2Links_ChecksIfMatchAndIssuesANewRandomEtagOnEveryWrite_Statuses = [(await harness.request('/__bsl/v2/links/link1', asAdmin('PATCH', { redirect_url: 'https://example.com/a' })))['status']];

    statuses.push((await harness.request('/__bsl/v2/links/link1', asAdmin('PATCH', { redirect_url: 'https://example.com/a' }, 'stale-etag')))['status']);

    const firstJson: Tests_Worker_DatabaseAppApiV2_V2Links_ChecksIfMatchAndIssuesANewRandomEtagOnEveryWrite_FirstJson = await (await harness.request('/__bsl/v2/links/link1', asAdmin('PATCH', { redirect_url: 'https://example.com/a' }, 'etag-link1'))).json();

    // The etag the first save replaced no longer matches, as after another device's save or a restore.
    statuses.push((await harness.request('/__bsl/v2/links/link1', asAdmin('PATCH', { redirect_url: 'https://example.com/b' }, 'etag-link1')))['status']);

    statuses.push((await harness.request('/__bsl/v2/links/missing', asAdmin('PATCH', { redirect_url: 'https://example.com/b' }, 'etag-link1')))['status']);

    expect(firstJson['link']['redirect_url']).toBe('https://example.com/a');

    expect(firstJson['link']['etag']).not.toBe('etag-link1');

    expect(statuses).toEqual([
      428,
      412,
      412,
      404,
    ]);

    return;
  });

  it('deletes a link with its click counts', async () => {
    const harness: Tests_Worker_DatabaseAppApiV2_V2Links_DeletesALinkWithItsClickCounts_Harness = await seedHarness();

    harness['content']['sqlite'].prepare('INSERT INTO click_counts (link_id, day, clicks) VALUES (?, ?, ?)').run('link1', '2026-12-01', 4);

    const statuses: Tests_Worker_DatabaseAppApiV2_V2Links_DeletesALinkWithItsClickCounts_Statuses = [
      (await harness.request('/__bsl/v2/links/link1', asAdmin('DELETE', undefined, 'stale-etag')))['status'],
      (await harness.request('/__bsl/v2/links/link1', asAdmin('DELETE', undefined, 'etag-link1')))['status'],
      (await harness.request('/__bsl/v2/links/link1', asAdmin('DELETE', undefined, 'etag-link1')))['status'],
    ];
    const clickRows: Tests_Worker_DatabaseAppApiV2_V2Links_DeletesALinkWithItsClickCounts_ClickRows = harness['content']['sqlite'].prepare('SELECT * FROM click_counts').all();

    expect(statuses).toEqual([
      412,
      204,
      404,
    ]);

    expect(clickRows).toEqual([]);

    return;
  });

  it('forgets the cached redirect of an edited link', async () => {
    const harness: Tests_Worker_DatabaseAppApiV2_V2Links_ForgetsTheCachedRedirectOfAnEditedLink_Harness = await seedHarness();

    await harness.request('/gh', { redirect: 'manual' });

    await harness['recorder'].settle();

    await harness.request('/__bsl/v2/links/link1', asAdmin('PATCH', { redirect_url: 'https://example.com/moved' }, 'etag-link1'));

    await harness['recorder'].settle();

    // The content database is down: the old cached answer must not come back.
    harness['content'].failOn('', 'D1_ERROR: Network connection lost.');

    const redirect: Tests_Worker_DatabaseAppApiV2_V2Links_ForgetsTheCachedRedirectOfAnEditedLink_Redirect = await harness.request('/gh', { redirect: 'manual' });

    expect(redirect['headers'].get('Location')).not.toBe('https://github.com/example');

    return;
  });

  return;
});

describe('v2 clicks', () => {
  afterEach(() => {
    vi.useRealTimers();

    vi.unstubAllGlobals();

    resetNotificationRateLimits();

    resetSignInBlocks();

    return;
  });

  it('answers zero-filled daily buckets', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });

    vi.setSystemTime(Date.UTC(2026, 11, 7, 12));

    const harness: Tests_Worker_DatabaseAppApiV2_V2Clicks_AnswersZeroFilledDailyBuckets_Harness = await seedHarness();

    harness['content']['sqlite'].prepare('INSERT INTO click_counts (link_id, day, clicks) VALUES (?, ?, ?), (?, ?, ?)').run('link1', '2026-12-07', 2, 'link1', '2026-12-03', 1);

    const json: Tests_Worker_DatabaseAppApiV2_V2Clicks_AnswersZeroFilledDailyBuckets_Json = await (await harness.request('/__bsl/v2/links/link1/clicks?days=7', { headers: { Authorization: `Basic ${btoa(`viewer-phone:${viewerKey}`)}` } })).json();
    const buckets: Tests_Worker_DatabaseAppApiV2_V2Clicks_AnswersZeroFilledDailyBuckets_Buckets = json['buckets'];
    const statuses: Tests_Worker_DatabaseAppApiV2_V2Clicks_AnswersZeroFilledDailyBuckets_Statuses = [
      (await harness.request('/__bsl/v2/links/link1/clicks?days=14', { headers: { Authorization: `Basic ${btoa(`viewer-phone:${viewerKey}`)}` } }))['status'],
      (await harness.request('/__bsl/v2/links/link1/clicks', { headers: { Authorization: `Basic ${btoa(`viewer-phone:${viewerKey}`)}` } }))['status'],
      (await harness.request('/__bsl/v2/links/missing/clicks?days=7', { headers: { Authorization: `Basic ${btoa(`viewer-phone:${viewerKey}`)}` } }))['status'],
    ];

    expect(json['days']).toBe(7);

    expect(json['total']).toBe(3);

    expect(buckets).toEqual([
      {
        day: '2026-12-01',
        clicks: 0,
      },
      {
        day: '2026-12-02',
        clicks: 0,
      },
      {
        day: '2026-12-03',
        clicks: 1,
      },
      {
        day: '2026-12-04',
        clicks: 0,
      },
      {
        day: '2026-12-05',
        clicks: 0,
      },
      {
        day: '2026-12-06',
        clicks: 0,
      },
      {
        day: '2026-12-07',
        clicks: 2,
      },
    ]);

    expect(statuses).toEqual([
      400,
      400,
      404,
    ]);

    return;
  });

  return;
});

describe('v2 trackers', () => {
  afterEach(() => {
    vi.unstubAllGlobals();

    resetNotificationRateLimits();

    resetSignInBlocks();

    return;
  });

  it('keeps a stored secret that a patch leaves out', async () => {
    const harness: Tests_Worker_DatabaseAppApiV2_V2Trackers_KeepsAStoredSecretThatAPatchLeavesOut_Harness = await seedHarness();

    harness['content']['sqlite'].prepare('INSERT INTO trackers (id, name, type, config, position, created_at, updated_at, etag) VALUES (?, ?, ?, ?, ?, 0, 0, ?)').run('tracker1', 'analytics', 'ga4', JSON.stringify({
      measurement_id: 'G-TEST',
      api_secret: 'stored-secret-1a2b',
    }), 0, 'etag-tracker1');

    const json: Tests_Worker_DatabaseAppApiV2_V2Trackers_KeepsAStoredSecretThatAPatchLeavesOut_Json = await (await harness.request('/__bsl/v2/trackers/tracker1', asAdmin('PATCH', { measurement_id: 'G-NEW' }, 'etag-tracker1'))).json();
    const storedRows: Tests_Worker_DatabaseAppApiV2_V2Trackers_KeepsAStoredSecretThatAPatchLeavesOut_StoredRows = harness['content']['sqlite'].prepare('SELECT config FROM trackers WHERE id = ?').all('tracker1');
    const storedConfig: Tests_Worker_DatabaseAppApiV2_V2Trackers_KeepsAStoredSecretThatAPatchLeavesOut_StoredConfig = JSON.parse(String(Reflect.get(storedRows[0] ?? {}, 'config')));

    expect(json['tracker']).toEqual({
      id: 'tracker1',
      etag: json['tracker']['etag'],
      name: 'analytics',
      type: 'ga4',
      position: 0,
      measurement_id: 'G-NEW',
      api_secret: {
        set: true,
        hint: '…1a2b',
      },
    });

    expect(storedConfig).toEqual({
      measurement_id: 'G-NEW',
      api_secret: 'stored-secret-1a2b',
    });

    return;
  });

  return;
});

describe('v2 tokens', () => {
  afterEach(() => {
    vi.unstubAllGlobals();

    resetNotificationRateLimits();

    resetSignInBlocks();

    return;
  });

  it('creates tokens that sign in, and revokes them', async () => {
    const harness: Tests_Worker_DatabaseAppApiV2_V2Tokens_CreatesTokensThatSignInAndRevokesThem_Harness = await seedHarness();
    const createdJson: Tests_Worker_DatabaseAppApiV2_V2Tokens_CreatesTokensThatSignInAndRevokesThem_CreatedJson = await (await harness.request('/__bsl/v2/tokens', asAdmin('POST', {
      name: 'tablet',
      role: 'editor',
    }))).json();
    const sessionJson: Tests_Worker_DatabaseAppApiV2_V2Tokens_CreatesTokensThatSignInAndRevokesThem_SessionJson = await (await harness.request('/__bsl/v2/session', { headers: { Authorization: `Basic ${btoa(`tablet:${createdJson['key']}`)}` } })).json();
    const listJson: Tests_Worker_DatabaseAppApiV2_V2Tokens_CreatesTokensThatSignInAndRevokesThem_ListJson = await (await harness.request('/__bsl/v2/tokens', asAdmin('GET'))).json();
    const statuses: Tests_Worker_DatabaseAppApiV2_V2Tokens_CreatesTokensThatSignInAndRevokesThem_Statuses = [
      (await harness.request('/__bsl/v2/tokens', asAdmin('POST', {
        name: 'tablet',
        role: 'viewer',
      })))['status'],
      (await harness.request('/__bsl/v2/tokens', asAdmin('POST', {
        name: 'Not Valid',
        role: 'viewer',
      })))['status'],
      (await harness.request('/__bsl/v2/tokens', asAdmin('POST', {
        name: 'other',
        role: 'owner',
      })))['status'],
      (await harness.request(`/__bsl/v2/tokens/${createdJson['token']['id']}`, asAdmin('DELETE')))['status'],
      (await harness.request('/__bsl/v2/session', { headers: { Authorization: `Basic ${btoa(`tablet:${createdJson['key']}`)}` } }))['status'],
      (await harness.request(`/__bsl/v2/tokens/${createdJson['token']['id']}`, asAdmin('DELETE')))['status'],
    ];

    expect(createdJson['token']['name']).toBe('tablet');

    expect(createdJson['token']['role']).toBe('editor');

    expect(sessionJson['role']).toBe('editor');

    // The auth database keeps only the last 4 characters of the new key; the API never returns them.
    expect(harness['auth']['sqlite'].prepare('SELECT key_hint FROM tokens WHERE id = ?').all(String(createdJson['token']['id']))).toEqual([{ key_hint: String(createdJson['key']).slice(-4) }]);

    expect(Object.keys(createdJson['token']).includes('key_hint')).toBe(false);

    expect(listJson['tokens'].map((token) => token['name'])).toEqual([
      'admin-phone',
      'editor-phone',
      'tablet',
      'viewer-phone',
    ]);

    expect(Object.keys(listJson['tokens'][0] ?? {}).sort()).toEqual([
      'created_at',
      'id',
      'last_used_on',
      'name',
      'role',
    ]);

    expect(statuses).toEqual([
      409,
      400,
      400,
      204,
      401,
      404,
    ]);

    return;
  });

  it('never revokes the last admin', async () => {
    const harness: Tests_Worker_DatabaseAppApiV2_V2Tokens_NeverRevokesTheLastAdmin_Harness = await seedHarness();
    const response: Tests_Worker_DatabaseAppApiV2_V2Tokens_NeverRevokesTheLastAdmin_Response = await harness.request('/__bsl/v2/tokens/token-admin', asAdmin('DELETE'));
    const json: Tests_Worker_DatabaseAppApiV2_V2Tokens_NeverRevokesTheLastAdmin_Json = await response.json();

    expect(response['status']).toBe(409);

    expect(json['error']).toBe('last_admin');

    return;
  });

  return;
});

describe('v2 settings', () => {
  afterEach(() => {
    vi.unstubAllGlobals();

    resetNotificationRateLimits();

    resetSignInBlocks();

    return;
  });

  it('validates and applies settings in this isolate right away', async () => {
    const harness: Tests_Worker_DatabaseAppApiV2_V2Settings_ValidatesAndAppliesSettingsInThisIsolateRightAway_Harness = await seedHarness();
    const redirects: Tests_Worker_DatabaseAppApiV2_V2Settings_ValidatesAndAppliesSettingsInThisIsolateRightAway_Redirects = [(await harness.request('/missing', { redirect: 'manual' }))['status']];
    const errors: Tests_Worker_DatabaseAppApiV2_V2Settings_ValidatesAndAppliesSettingsInThisIsolateRightAway_Errors = await Promise.all([
      harness.request('/__bsl/v2/settings', asAdmin('PATCH', { worker_name: 'other' })),
      harness.request('/__bsl/v2/settings', asAdmin('PATCH', { fallback_url: 'not a url' })),
      harness.request('/__bsl/v2/settings', asAdmin('PATCH', { root_page: 'no' })),
    ].map(async (responsePromise) => {
      const response: Tests_Worker_DatabaseAppApiV2_V2Settings_ValidatesAndAppliesSettingsInThisIsolateRightAway_Response = await responsePromise;
      const errorJson: Tests_Worker_DatabaseAppApiV2_V2Settings_ValidatesAndAppliesSettingsInThisIsolateRightAway_ErrorJson = await response.json();

      return [
        response['status'],
        errorJson['error'],
      ];
    }));
    const json: Tests_Worker_DatabaseAppApiV2_V2Settings_ValidatesAndAppliesSettingsInThisIsolateRightAway_Json = await (await harness.request('/__bsl/v2/settings', asAdmin('PATCH', { fallback_url: 'https://example.com/home' }))).json();

    redirects.push((await harness.request('/missing', { redirect: 'manual' }))['status']);

    expect(errors).toEqual([
      [
        400,
        'unknown_setting',
      ],
      [
        400,
        'invalid_request',
      ],
      [
        400,
        'invalid_request',
      ],
    ]);

    expect(json).toEqual({
      settings: {
        fallback_url: 'https://example.com/home',
        root_page: true,
      },
    });

    // The fallback answers with Config mode's 301, so the new setting is live in this isolate.
    expect(redirects).toEqual([
      404,
      301,
    ]);

    return;
  });

  return;
});

describe('v2 errors', () => {
  afterEach(() => {
    vi.useRealTimers();

    vi.unstubAllGlobals();

    resetNotificationRateLimits();

    resetSignInBlocks();

    return;
  });

  it('answers 503 schema_outdated for an older schema', async () => {
    const harness: Tests_Worker_DatabaseAppApiV2_V2Errors_Answers503SchemaOutdatedForAnOlderSchema_Harness = await seedHarness();

    harness['content']['sqlite'].prepare('UPDATE meta SET value = ? WHERE key = ?').run('0', 'schema_version');

    const responses: Tests_Worker_DatabaseAppApiV2_V2Errors_Answers503SchemaOutdatedForAnOlderSchema_Responses = [await harness.request('/__bsl/v2/links', asAdmin('GET'))];

    harness['content']['sqlite'].prepare('UPDATE meta SET value = ? WHERE key = ?').run('1', 'schema_version');

    harness['auth']['sqlite'].prepare('UPDATE meta SET value = ? WHERE key = ?').run('0', 'schema_version');

    responses.push(await harness.request('/__bsl/v2/session', asAdmin('GET')));

    const jsons: Tests_Worker_DatabaseAppApiV2_V2Errors_Answers503SchemaOutdatedForAnOlderSchema_Jsons = await Promise.all(responses.map(async (response) => {
      const errorJson: Tests_Worker_DatabaseAppApiV2_V2Errors_Answers503SchemaOutdatedForAnOlderSchema_ErrorJson = await response.json();

      return [
        response['status'],
        errorJson['error'],
      ];
    }));

    expect(jsons).toEqual([
      [
        503,
        'schema_outdated',
      ],
      [
        503,
        'schema_outdated',
      ],
    ]);

    return;
  });

  it('answers 503 daily_limit with the next utc midnight', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });

    vi.setSystemTime(Date.UTC(2026, 11, 7, 12));

    const harness: Tests_Worker_DatabaseAppApiV2_V2Errors_Answers503DailyLimitWithTheNextUtcMidnight_Harness = await seedHarness();

    harness['content'].failOn('INSERT INTO links', 'D1_ERROR: Your account has exceeded D1\'s free tier daily row write limit');

    const response: Tests_Worker_DatabaseAppApiV2_V2Errors_Answers503DailyLimitWithTheNextUtcMidnight_Response = await harness.request('/__bsl/v2/links', asAdmin('POST', {
      shortcode: '/docs',
      redirect_url: 'https://example.com/docs',
      http_response: 301,
    }));
    const json: Tests_Worker_DatabaseAppApiV2_V2Errors_Answers503DailyLimitWithTheNextUtcMidnight_Json = await response.json();

    expect(response['status']).toBe(503);

    expect(json['error']).toBe('daily_limit');

    expect(json['resets_at']).toBe('2026-12-08T00:00:00.000Z');

    return;
  });

  return;
});
