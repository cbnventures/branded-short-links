import {
  afterEach, describe, expect, it, vi,
} from 'vitest';

import { hashAccessKey } from '../../worker/access-keys.js';
import { resetNotificationRateLimits } from '../../worker/notify.js';
import { createDatabaseHarness, insertLink, insertToken } from './local-d1.js';

import type {
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_AnswersKeyChangedForALegacyConfigModeKeyButNeverSignsOneIn_CompactKey,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_AnswersKeyChangedForALegacyConfigModeKeyButNeverSignsOneIn_ErrorJsons,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_AnswersKeyChangedForALegacyConfigModeKeyButNeverSignsOneIn_Harness,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_AnswersKeyChangedForALegacyConfigModeKeyButNeverSignsOneIn_MemorableKey,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_AnswersKeyChangedForALegacyConfigModeKeyButNeverSignsOneIn_Responses,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_AnswersKeyChangedForAReplacementRecordWithin90Days_ErrorJson,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_AnswersKeyChangedForAReplacementRecordWithin90Days_Harness,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_AnswersKeyChangedForAReplacementRecordWithin90Days_NewKey,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_AnswersKeyChangedForAReplacementRecordWithin90Days_OldKey,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_AnswersKeyChangedForAReplacementRecordWithin90Days_Response,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_KeepsAnsweringWhileARestoreIsPending_Harness,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_KeepsAnsweringWhileARestoreIsPending_Key,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_KeepsAnsweringWhileARestoreIsPending_Response,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ReadsSignInFromTheAuthDatabaseAndLinksFromTheContentDatabase_Harness,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ReadsSignInFromTheAuthDatabaseAndLinksFromTheContentDatabase_Key,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_RecordsTheLastUsedDayAtMostOnceADay_Harness,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_RecordsTheLastUsedDayAtMostOnceADay_Key,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_RecordsTheLastUsedDayAtMostOnceADay_Rows,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_RejectsAWrongKeyWith401AndInvalidCredentials_ErrorJsons,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_RejectsAWrongKeyWith401AndInvalidCredentials_Harness,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_RejectsAWrongKeyWith401AndInvalidCredentials_Responses,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns404WhenThereAreNoActiveTokens_Harness,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns404WhenThereAreNoActiveTokens_Key,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns404WhenThereAreNoActiveTokens_Response,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns405WithAllowForWriteMethodsAndAnEmptyBodyForHead_Harness,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns405WithAllowForWriteMethodsAndAnEmptyBodyForHead_HeadResponse,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns405WithAllowForWriteMethodsAndAnEmptyBodyForHead_Key,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns405WithAllowForWriteMethodsAndAnEmptyBodyForHead_PostResponse,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WhenTheAuthDatabaseBelongsToAnotherWorker_Harness,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WhenTheAuthDatabaseBelongsToAnotherWorker_Key,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WhenTheAuthDatabaseBelongsToAnotherWorker_Response,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WhenTheAuthDatabaseSchemaIsOlderThanTheAppApiNeeds_Harness,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WhenTheAuthDatabaseSchemaIsOlderThanTheAppApiNeeds_Key,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WhenTheAuthDatabaseSchemaIsOlderThanTheAppApiNeeds_Response,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WithoutACachedFallbackWhenTheAuthDatabaseFails_FirstResponse,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WithoutACachedFallbackWhenTheAuthDatabaseFails_Harness,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WithoutACachedFallbackWhenTheAuthDatabaseFails_Key,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WithoutACachedFallbackWhenTheAuthDatabaseFails_SecondResponse,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WithoutTheCachedBodyWhenTheContentDatabaseFailsItsOwnershipOrSchemaCheck_Harness,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WithoutTheCachedBodyWhenTheContentDatabaseFailsItsOwnershipOrSchemaCheck_Key,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WithoutTheCachedBodyWhenTheContentDatabaseFailsItsOwnershipOrSchemaCheck_Statuses,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheAuthDatabaseWhenItFails_Harness,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheAuthDatabaseWhenItFails_Json,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheAuthDatabaseWhenItFails_Key,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheAuthDatabaseWhenItFails_MockFetchFn,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheAuthDatabaseWhenItFails_NotificationDetails,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheAuthDatabaseWhenItFails_Response,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheContentDatabaseWhenItFails_Harness,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheContentDatabaseWhenItFails_Json,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheContentDatabaseWhenItFails_Key,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheContentDatabaseWhenItFails_MockFetchFn,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheContentDatabaseWhenItFails_NotificationDetails,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheContentDatabaseWhenItFails_Response,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ServesApiVersion1LinksWithNumericHttpResponsesAndNoTrackers_Harness,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ServesApiVersion1LinksWithNumericHttpResponsesAndNoTrackers_Json,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ServesApiVersion1LinksWithNumericHttpResponsesAndNoTrackers_Key,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ServesApiVersion1LinksWithNumericHttpResponsesAndNoTrackers_Response,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ServesTheCachedBodyForThatKeyWhenTheContentDatabaseFailsAfterSignIn_FirstBody,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ServesTheCachedBodyForThatKeyWhenTheContentDatabaseFailsAfterSignIn_Harness,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ServesTheCachedBodyForThatKeyWhenTheContentDatabaseFailsAfterSignIn_Key,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ServesTheCachedBodyForThatKeyWhenTheContentDatabaseFailsAfterSignIn_OtherKey,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ServesTheCachedBodyForThatKeyWhenTheContentDatabaseFailsAfterSignIn_OtherResponse,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ServesTheCachedBodyForThatKeyWhenTheContentDatabaseFailsAfterSignIn_SecondResponse,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SharesTheDatabaseErrorRateLimitWithRedirects_Details,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SharesTheDatabaseErrorRateLimitWithRedirects_Harness,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SharesTheDatabaseErrorRateLimitWithRedirects_Key,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SharesTheDatabaseErrorRateLimitWithRedirects_MockFetchFn,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SharesTheDatabaseErrorRateLimitWithRedirects_NotificationDetails,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SharesTheDatabaseErrorRateLimitWithRedirects_Statuses,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SignsInWithATrimmedAndLowercasedUsername_Harness,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SignsInWithATrimmedAndLowercasedUsername_Key,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SignsInWithATrimmedAndLowercasedUsername_Response,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_TreatsOldReplacementRecordsAndDeliberateRevokesAsInvalidCredentials_ErrorJsons,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_TreatsOldReplacementRecordsAndDeliberateRevokesAsInvalidCredentials_ExpiredKey,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_TreatsOldReplacementRecordsAndDeliberateRevokesAsInvalidCredentials_Harness,
  Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_TreatsOldReplacementRecordsAndDeliberateRevokesAsInvalidCredentials_RevokedKey,
} from '../../types/tests/worker/database-app-api.test.d.ts';

describe('handleDatabaseAppLinksRequest', () => {
  afterEach(() => {
    vi.useRealTimers();

    vi.unstubAllGlobals();

    vi.restoreAllMocks();

    resetNotificationRateLimits();

    return;
  });

  it('signs in with a trimmed and lowercased username', async () => {
    const harness: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SignsInWithATrimmedAndLowercasedUsername_Harness = createDatabaseHarness();
    const key: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SignsInWithATrimmedAndLowercasedUsername_Key = `bsl_${'a'.repeat(43)}`;

    insertToken(harness['auth']['sqlite'], {
      id: 'token-1',
      name: 'mobile',
      role: 'viewer',
      key_hash: await hashAccessKey('test-pepper', key),
      last_used_on: null,
      revoked_at: null,
      replaced_by: null,
    });

    const response: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SignsInWithATrimmedAndLowercasedUsername_Response = await harness.request('/__bsl/links', {
      headers: { Authorization: `Basic ${btoa(`  Mobile :${key}`)}` },
    });

    expect(response['status']).toBe(200);

    return;
  });

  it('serves api version 1 links with numeric http responses and no trackers', async () => {
    const harness: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ServesApiVersion1LinksWithNumericHttpResponsesAndNoTrackers_Harness = createDatabaseHarness();
    const key: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ServesApiVersion1LinksWithNumericHttpResponsesAndNoTrackers_Key = `bsl_${'a'.repeat(43)}`;

    insertToken(harness['auth']['sqlite'], {
      id: 'token-1',
      name: 'mobile',
      role: 'admin',
      key_hash: await hashAccessKey('test-pepper', key),
      last_used_on: null,
      revoked_at: null,
      replaced_by: null,
    });

    insertLink(harness['content']['sqlite'], {
      shortcode: '/gh',
      redirect_url: 'https://github.com/example',
      http_response: 302,
    });

    harness['content']['sqlite'].prepare('INSERT INTO settings (key, value) VALUES (?, ?)').run('fallback_url', 'https://example.com');

    harness['content']['sqlite'].prepare('INSERT INTO trackers (id, name, type, config, position, created_at, updated_at, etag) VALUES (?, ?, ?, ?, 0, 0, 0, ?)').run('tracker-1', 'ga4', 'ga4', '{"measurement_id":"G-X","api_secret":"secret"}', 'etag-tracker-1');

    const response: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ServesApiVersion1LinksWithNumericHttpResponsesAndNoTrackers_Response = await harness.request('/__bsl/links', {
      headers: { Authorization: `Basic ${btoa(`mobile:${key}`)}` },
    });
    const json: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ServesApiVersion1LinksWithNumericHttpResponsesAndNoTrackers_Json = await response.json();

    expect(response['headers'].get('Cache-Control')).toBe('private, no-store');

    expect(json).toEqual({
      api_version: 1,
      deployment: {
        name: 'test-worker',
        base_url: 'https://go.example.com',
        fallback_url: 'https://example.com',
        mode: 'database',
        api_v2: true,
      },
      links: [{
        shortcode: '/gh',
        http_response: 302,
        redirect_url: 'https://github.com/example',
        branded_url: 'https://go.example.com/gh',
      }],
    });

    expect(JSON.stringify(json)).not.toContain('secret');

    return;
  });

  it('rejects a wrong key with 401 and invalid credentials', async () => {
    const harness: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_RejectsAWrongKeyWith401AndInvalidCredentials_Harness = createDatabaseHarness();

    insertToken(harness['auth']['sqlite'], {
      id: 'token-1',
      name: 'mobile',
      role: 'viewer',
      key_hash: await hashAccessKey('test-pepper', `bsl_${'a'.repeat(43)}`),
      last_used_on: null,
      revoked_at: null,
      replaced_by: null,
    });

    const responses: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_RejectsAWrongKeyWith401AndInvalidCredentials_Responses = await Promise.all([
      harness.request('/__bsl/links', { headers: { Authorization: `Basic ${btoa(`mobile:bsl_${'b'.repeat(43)}`)}` } }),
      harness.request('/__bsl/links', { headers: { Authorization: `Basic ${btoa(`mobile:${'abandon-ability-able-about-above'}`)}` } }),
      harness.request('/__bsl/links', { headers: { Authorization: `Basic ${btoa(`someone-else:bsl_${'a'.repeat(43)}`)}` } }),
      harness.request('/__bsl/links'),
    ]);
    const errorJsons: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_RejectsAWrongKeyWith401AndInvalidCredentials_ErrorJsons = await Promise.all(responses.map(async (response) => response.json()));

    expect(responses.map((response) => response['status'])).toEqual([
      401,
      401,
      401,
      401,
    ]);

    expect(responses.map((response) => response['headers'].get('WWW-Authenticate'))).toEqual(Array.from({ length: 4 }, () => 'Basic realm="Branded Short Links", charset="UTF-8"'));

    expect(errorJsons.map((errorJson) => errorJson['reason'])).toEqual(Array.from({ length: 4 }, () => 'invalid_credentials'));

    expect(harness['recorder']['promises']).toHaveLength(4);

    return;
  });

  it('answers key changed for a replacement record within 90 days', async () => {
    const harness: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_AnswersKeyChangedForAReplacementRecordWithin90Days_Harness = createDatabaseHarness();
    const oldKey: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_AnswersKeyChangedForAReplacementRecordWithin90Days_OldKey = `bsl_${'o'.repeat(43)}`;
    const newKey: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_AnswersKeyChangedForAReplacementRecordWithin90Days_NewKey = `bsl_${'n'.repeat(43)}`;

    insertToken(harness['auth']['sqlite'], {
      id: 'token-old',
      name: 'mobile',
      role: 'viewer',
      key_hash: await hashAccessKey('test-pepper', oldKey),
      last_used_on: null,
      revoked_at: Date.now() - (10 * 86400000),
      replaced_by: 'token-new',
    });

    insertToken(harness['auth']['sqlite'], {
      id: 'token-new',
      name: 'mobile',
      role: 'viewer',
      key_hash: await hashAccessKey('test-pepper', newKey),
      last_used_on: null,
      revoked_at: null,
      replaced_by: null,
    });

    const response: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_AnswersKeyChangedForAReplacementRecordWithin90Days_Response = await harness.request('/__bsl/links', {
      headers: { Authorization: `Basic ${btoa(`mobile:${oldKey}`)}` },
    });
    const errorJson: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_AnswersKeyChangedForAReplacementRecordWithin90Days_ErrorJson = await response.json();

    expect(response['status']).toBe(401);

    expect(response['headers'].get('WWW-Authenticate')).toBe('Basic realm="Branded Short Links", charset="UTF-8"');

    expect(errorJson).toEqual({
      status: 'error',
      message: 'Unauthorized',
      reason: 'key_changed',
    });

    return;
  });

  it('answers key changed for a legacy config mode key but never signs one in', async () => {
    const harness: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_AnswersKeyChangedForALegacyConfigModeKeyButNeverSignsOneIn_Harness = createDatabaseHarness();
    const memorableKey: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_AnswersKeyChangedForALegacyConfigModeKeyButNeverSignsOneIn_MemorableKey = 'abandon-ability-able-about-above';
    const compactKey: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_AnswersKeyChangedForALegacyConfigModeKeyButNeverSignsOneIn_CompactKey = 'ABCD-EFGH-JKMN-PQRS-TVWX';

    // The import contract: a legacy key is stored only as HMAC-SHA-256(pepper, key exactly as in config.json).
    insertToken(harness['auth']['sqlite'], {
      id: 'token-legacy',
      name: 'mobile',
      role: 'viewer',
      key_hash: await hashAccessKey('test-pepper', memorableKey),
      last_used_on: null,
      revoked_at: Date.now() - (10 * 86400000),
      replaced_by: 'token-new',
    });

    insertToken(harness['auth']['sqlite'], {
      id: 'token-new',
      name: 'mobile',
      role: 'viewer',
      key_hash: await hashAccessKey('test-pepper', compactKey),
      last_used_on: null,
      revoked_at: null,
      replaced_by: null,
    });

    const responses: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_AnswersKeyChangedForALegacyConfigModeKeyButNeverSignsOneIn_Responses = [
      await harness.request('/__bsl/links', { headers: { Authorization: `Basic ${btoa(`mobile:${memorableKey}`)}` } }),
      await harness.request('/__bsl/links', { headers: { Authorization: `Basic ${btoa(`mobile:${compactKey}`)}` } }),
    ];
    const errorJsons: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_AnswersKeyChangedForALegacyConfigModeKeyButNeverSignsOneIn_ErrorJsons = await Promise.all(responses.map(async (response) => response.json()));

    expect(responses.map((response) => response['status'])).toEqual([
      401,
      401,
    ]);

    expect(errorJsons.map((errorJson) => errorJson['reason'])).toEqual([
      'key_changed',
      'invalid_credentials',
    ]);

    return;
  });

  it('treats old replacement records and deliberate revokes as invalid credentials', async () => {
    const harness: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_TreatsOldReplacementRecordsAndDeliberateRevokesAsInvalidCredentials_Harness = createDatabaseHarness();
    const expiredKey: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_TreatsOldReplacementRecordsAndDeliberateRevokesAsInvalidCredentials_ExpiredKey = `bsl_${'e'.repeat(43)}`;
    const revokedKey: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_TreatsOldReplacementRecordsAndDeliberateRevokesAsInvalidCredentials_RevokedKey = `bsl_${'r'.repeat(43)}`;

    insertToken(harness['auth']['sqlite'], {
      id: 'token-expired',
      name: 'mobile',
      role: 'viewer',
      key_hash: await hashAccessKey('test-pepper', expiredKey),
      last_used_on: null,
      revoked_at: Date.now() - (91 * 86400000),
      replaced_by: 'token-active',
    });

    insertToken(harness['auth']['sqlite'], {
      id: 'token-revoked',
      name: 'mobile',
      role: 'viewer',
      key_hash: await hashAccessKey('test-pepper', revokedKey),
      last_used_on: null,
      revoked_at: Date.now() - 86400000,
      replaced_by: null,
    });

    insertToken(harness['auth']['sqlite'], {
      id: 'token-active',
      name: 'mobile',
      role: 'viewer',
      key_hash: await hashAccessKey('test-pepper', `bsl_${'a'.repeat(43)}`),
      last_used_on: null,
      revoked_at: null,
      replaced_by: null,
    });

    const errorJsons: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_TreatsOldReplacementRecordsAndDeliberateRevokesAsInvalidCredentials_ErrorJsons = await Promise.all([
      expiredKey,
      revokedKey,
    ].map(async (key) => (await harness.request('/__bsl/links', {
      headers: { Authorization: `Basic ${btoa(`mobile:${key}`)}` },
    })).json()));

    expect(errorJsons.map((errorJson) => errorJson['reason'])).toEqual([
      'invalid_credentials',
      'invalid_credentials',
    ]);

    return;
  });

  it('returns 404 when there are no active tokens', async () => {
    const harness: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns404WhenThereAreNoActiveTokens_Harness = createDatabaseHarness();
    const key: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns404WhenThereAreNoActiveTokens_Key = `bsl_${'a'.repeat(43)}`;

    insertToken(harness['auth']['sqlite'], {
      id: 'token-1',
      name: 'mobile',
      role: 'viewer',
      key_hash: await hashAccessKey('test-pepper', key),
      last_used_on: null,
      revoked_at: Date.now(),
      replaced_by: null,
    });

    const response: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns404WhenThereAreNoActiveTokens_Response = await harness.request('/__bsl/links', {
      headers: { Authorization: `Basic ${btoa(`mobile:${key}`)}` },
    });

    expect(response['status']).toBe(404);

    expect(response['headers'].get('Cache-Control')).toBe('private, no-store');

    expect(await response.json()).toEqual({
      status: 'error',
      message: 'Not found',
    });

    return;
  });

  it('returns 405 with allow for write methods and an empty body for head', async () => {
    const harness: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns405WithAllowForWriteMethodsAndAnEmptyBodyForHead_Harness = createDatabaseHarness();
    const key: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns405WithAllowForWriteMethodsAndAnEmptyBodyForHead_Key = `bsl_${'a'.repeat(43)}`;

    insertToken(harness['auth']['sqlite'], {
      id: 'token-1',
      name: 'mobile',
      role: 'viewer',
      key_hash: await hashAccessKey('test-pepper', key),
      last_used_on: null,
      revoked_at: null,
      replaced_by: null,
    });

    const postResponse: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns405WithAllowForWriteMethodsAndAnEmptyBodyForHead_PostResponse = await harness.request('/__bsl/links', { method: 'POST' });
    const headResponse: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns405WithAllowForWriteMethodsAndAnEmptyBodyForHead_HeadResponse = await harness.request('/__bsl/links', {
      method: 'HEAD',
      headers: { Authorization: `Basic ${btoa(`mobile:${key}`)}` },
    });

    expect(postResponse['status']).toBe(405);

    expect(postResponse['headers'].get('Allow')).toBe('GET, HEAD');

    expect(headResponse['status']).toBe(200);

    expect(await headResponse.text()).toBe('');

    return;
  });

  it('reads sign in from the auth database and links from the content database', async () => {
    const harness: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ReadsSignInFromTheAuthDatabaseAndLinksFromTheContentDatabase_Harness = createDatabaseHarness();
    const key: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ReadsSignInFromTheAuthDatabaseAndLinksFromTheContentDatabase_Key = `bsl_${'a'.repeat(43)}`;

    insertToken(harness['auth']['sqlite'], {
      id: 'token-1',
      name: 'mobile',
      role: 'viewer',
      key_hash: await hashAccessKey('test-pepper', key),
      last_used_on: null,
      revoked_at: null,
      replaced_by: null,
    });

    await harness.request('/__bsl/links', {
      headers: { Authorization: `Basic ${btoa(`mobile:${key}`)}` },
    });

    expect(harness['auth']['queries'].some((query) => query.includes('FROM tokens'))).toBe(true);

    expect(harness['auth']['queries'].some((query) => query.includes('FROM links'))).toBe(false);

    expect(harness['content']['queries'].some((query) => query.includes('FROM links'))).toBe(true);

    expect(harness['content']['queries'].some((query) => query.includes('tokens'))).toBe(false);

    return;
  });

  it('returns 500 without a cached fallback when the auth database fails', async () => {
    const harness: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WithoutACachedFallbackWhenTheAuthDatabaseFails_Harness = createDatabaseHarness();
    const key: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WithoutACachedFallbackWhenTheAuthDatabaseFails_Key = `bsl_${'a'.repeat(43)}`;

    insertToken(harness['auth']['sqlite'], {
      id: 'token-1',
      name: 'mobile',
      role: 'viewer',
      key_hash: await hashAccessKey('test-pepper', key),
      last_used_on: null,
      revoked_at: null,
      replaced_by: null,
    });

    const firstResponse: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WithoutACachedFallbackWhenTheAuthDatabaseFails_FirstResponse = await harness.request('/__bsl/links', {
      headers: { Authorization: `Basic ${btoa(`mobile:${key}`)}` },
    });

    await harness['recorder'].settle();

    harness['auth'].failOn('', 'D1_ERROR: Your account has exceeded D1\'s free tier daily row read limit');

    const secondResponse: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WithoutACachedFallbackWhenTheAuthDatabaseFails_SecondResponse = await harness.request('/__bsl/links', {
      headers: { Authorization: `Basic ${btoa(`mobile:${key}`)}` },
    });

    expect(firstResponse['status']).toBe(200);

    expect(harness['memoryCache']['entries'].size).toBe(1);

    expect(secondResponse['status']).toBe(500);

    expect(secondResponse['headers'].get('Cache-Control')).toBe('private, no-store');

    return;
  });

  it('serves the cached body for that key when the content database fails after sign in', async () => {
    const harness: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ServesTheCachedBodyForThatKeyWhenTheContentDatabaseFailsAfterSignIn_Harness = createDatabaseHarness();
    const key: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ServesTheCachedBodyForThatKeyWhenTheContentDatabaseFailsAfterSignIn_Key = `bsl_${'a'.repeat(43)}`;
    const otherKey: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ServesTheCachedBodyForThatKeyWhenTheContentDatabaseFailsAfterSignIn_OtherKey = `bsl_${'b'.repeat(43)}`;

    insertToken(harness['auth']['sqlite'], {
      id: 'token-1',
      name: 'mobile',
      role: 'viewer',
      key_hash: await hashAccessKey('test-pepper', key),
      last_used_on: null,
      revoked_at: null,
      replaced_by: null,
    });

    insertToken(harness['auth']['sqlite'], {
      id: 'token-2',
      name: 'tablet',
      role: 'viewer',
      key_hash: await hashAccessKey('test-pepper', otherKey),
      last_used_on: null,
      revoked_at: null,
      replaced_by: null,
    });

    insertLink(harness['content']['sqlite'], {
      shortcode: '/gh',
      redirect_url: 'https://github.com/example',
      http_response: 302,
    });

    const firstBody: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ServesTheCachedBodyForThatKeyWhenTheContentDatabaseFailsAfterSignIn_FirstBody = await (await harness.request('/__bsl/links', {
      headers: { Authorization: `Basic ${btoa(`mobile:${key}`)}` },
    })).text();

    await harness['recorder'].settle();

    harness['content'].failOn('', 'D1_ERROR: Network connection lost.');

    const secondResponse: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ServesTheCachedBodyForThatKeyWhenTheContentDatabaseFailsAfterSignIn_SecondResponse = await harness.request('/__bsl/links', {
      headers: { Authorization: `Basic ${btoa(`mobile:${key}`)}` },
    });
    const otherResponse: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_ServesTheCachedBodyForThatKeyWhenTheContentDatabaseFailsAfterSignIn_OtherResponse = await harness.request('/__bsl/links', {
      headers: { Authorization: `Basic ${btoa(`tablet:${otherKey}`)}` },
    });

    expect(secondResponse['status']).toBe(200);

    expect(secondResponse['headers'].get('Cache-Control')).toBe('private, no-store');

    expect(await secondResponse.text()).toBe(firstBody);

    expect(otherResponse['status']).toBe(500);

    return;
  });

  it('returns 500 without the cached body when the content database fails its ownership or schema check', async () => {
    const harness: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WithoutTheCachedBodyWhenTheContentDatabaseFailsItsOwnershipOrSchemaCheck_Harness = createDatabaseHarness();
    const key: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WithoutTheCachedBodyWhenTheContentDatabaseFailsItsOwnershipOrSchemaCheck_Key = `bsl_${'a'.repeat(43)}`;

    insertToken(harness['auth']['sqlite'], {
      id: 'token-1',
      name: 'mobile',
      role: 'viewer',
      key_hash: await hashAccessKey('test-pepper', key),
      last_used_on: null,
      revoked_at: null,
      replaced_by: null,
    });

    const statuses: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WithoutTheCachedBodyWhenTheContentDatabaseFailsItsOwnershipOrSchemaCheck_Statuses = [(await harness.request('/__bsl/links', { headers: { Authorization: `Basic ${btoa(`mobile:${key}`)}` } }))['status']];

    await harness['recorder'].settle();

    harness['content']['sqlite'].prepare('UPDATE meta SET value = ? WHERE key = ?').run('another-worker', 'bsl_worker');

    statuses.push((await harness.request('/__bsl/links', { headers: { Authorization: `Basic ${btoa(`mobile:${key}`)}` } }))['status']);

    harness['content']['sqlite'].prepare('UPDATE meta SET value = ? WHERE key = ?').run('test-worker', 'bsl_worker');

    harness['content']['sqlite'].prepare('UPDATE meta SET value = ? WHERE key = ?').run('0', 'schema_version');

    statuses.push((await harness.request('/__bsl/links', { headers: { Authorization: `Basic ${btoa(`mobile:${key}`)}` } }))['status']);

    expect(harness['memoryCache']['entries'].size).toBe(1);

    expect(statuses).toEqual([
      200,
      500,
      500,
    ]);

    return;
  });

  it('returns 500 when the auth database schema is older than the app api needs', async () => {
    const harness: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WhenTheAuthDatabaseSchemaIsOlderThanTheAppApiNeeds_Harness = createDatabaseHarness();
    const key: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WhenTheAuthDatabaseSchemaIsOlderThanTheAppApiNeeds_Key = `bsl_${'a'.repeat(43)}`;

    insertToken(harness['auth']['sqlite'], {
      id: 'token-1',
      name: 'mobile',
      role: 'viewer',
      key_hash: await hashAccessKey('test-pepper', key),
      last_used_on: null,
      revoked_at: null,
      replaced_by: null,
    });

    harness['auth']['sqlite'].prepare('DELETE FROM meta WHERE key = ?').run('schema_version');

    const response: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WhenTheAuthDatabaseSchemaIsOlderThanTheAppApiNeeds_Response = await harness.request('/__bsl/links', {
      headers: { Authorization: `Basic ${btoa(`mobile:${key}`)}` },
    });

    expect(response['status']).toBe(500);

    return;
  });

  it('returns 500 when the auth database belongs to another worker', async () => {
    const harness: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WhenTheAuthDatabaseBelongsToAnotherWorker_Harness = createDatabaseHarness();
    const key: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WhenTheAuthDatabaseBelongsToAnotherWorker_Key = `bsl_${'a'.repeat(43)}`;

    insertToken(harness['auth']['sqlite'], {
      id: 'token-1',
      name: 'mobile',
      role: 'viewer',
      key_hash: await hashAccessKey('test-pepper', key),
      last_used_on: null,
      revoked_at: null,
      replaced_by: null,
    });

    harness['auth']['sqlite'].prepare('UPDATE meta SET value = ? WHERE key = ?').run('content', 'bsl_role');

    const response: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_Returns500WhenTheAuthDatabaseBelongsToAnotherWorker_Response = await harness.request('/__bsl/links', {
      headers: { Authorization: `Basic ${btoa(`mobile:${key}`)}` },
    });

    expect(response['status']).toBe(500);

    return;
  });

  it('records the last used day at most once a day', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });

    vi.setSystemTime(Date.UTC(2026, 11, 7, 12));

    const harness: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_RecordsTheLastUsedDayAtMostOnceADay_Harness = createDatabaseHarness();
    const key: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_RecordsTheLastUsedDayAtMostOnceADay_Key = `bsl_${'a'.repeat(43)}`;

    insertToken(harness['auth']['sqlite'], {
      id: 'token-1',
      name: 'mobile',
      role: 'viewer',
      key_hash: await hashAccessKey('test-pepper', key),
      last_used_on: null,
      revoked_at: null,
      replaced_by: null,
    });

    await harness.request('/__bsl/links', { headers: { Authorization: `Basic ${btoa(`mobile:${key}`)}` } });

    await harness['recorder'].settle();

    await harness.request('/__bsl/links', { headers: { Authorization: `Basic ${btoa(`mobile:${key}`)}` } });

    await harness['recorder'].settle();

    const rows: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_RecordsTheLastUsedDayAtMostOnceADay_Rows = harness['auth']['sqlite'].prepare('SELECT last_used_on FROM tokens').all();

    expect(rows).toEqual([{ last_used_on: '2026-12-07' }]);

    expect(harness['auth']['queries'].filter((query) => query.startsWith('UPDATE tokens SET last_used_on'))).toHaveLength(1);

    return;
  });

  it('keeps answering while a restore is pending', async () => {
    const harness: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_KeepsAnsweringWhileARestoreIsPending_Harness = createDatabaseHarness();
    const key: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_KeepsAnsweringWhileARestoreIsPending_Key = `bsl_${'a'.repeat(43)}`;

    insertToken(harness['auth']['sqlite'], {
      id: 'token-1',
      name: 'mobile',
      role: 'viewer',
      key_hash: await hashAccessKey('test-pepper', key),
      last_used_on: null,
      revoked_at: null,
      replaced_by: null,
    });

    harness['auth']['sqlite'].prepare('INSERT INTO meta (key, value) VALUES (?, ?)').run('restore_pending', '{}');

    harness['content']['sqlite'].prepare('INSERT INTO meta (key, value) VALUES (?, ?)').run('content_writes_paused', 'restore');

    const response: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_KeepsAnsweringWhileARestoreIsPending_Response = await harness.request('/__bsl/links', {
      headers: { Authorization: `Basic ${btoa(`mobile:${key}`)}` },
    });

    expect(response['status']).toBe(200);

    return;
  });

  it('sends a database error notification naming the content database when it fails', async () => {
    const mockFetchFn: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheContentDatabaseWhenItFails_MockFetchFn = vi.fn().mockImplementation(async () => new Response('ok'));

    vi.stubGlobal('fetch', mockFetchFn);

    const harness: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheContentDatabaseWhenItFails_Harness = createDatabaseHarness([{
      type: 'webhook',
      name: 'operations',
      url: 'https://hooks.example.com/operations',
      events: ['database-error'],
    }]);
    const key: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheContentDatabaseWhenItFails_Key = `bsl_${'a'.repeat(43)}`;

    insertToken(harness['auth']['sqlite'], {
      id: 'token-1',
      name: 'mobile',
      role: 'viewer',
      key_hash: await hashAccessKey('test-pepper', key),
      last_used_on: null,
      revoked_at: null,
      replaced_by: null,
    });

    harness['content'].failOn('', 'D1_ERROR: Network connection lost.');

    const response: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheContentDatabaseWhenItFails_Response = await harness.request('/__bsl/links', {
      headers: { Authorization: `Basic ${btoa(`mobile:${key}`)}` },
    });
    const json: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheContentDatabaseWhenItFails_Json = await response.json();

    await harness['recorder'].settle();

    const notificationDetails: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheContentDatabaseWhenItFails_NotificationDetails = mockFetchFn.mock.calls.map((call) => Reflect.get(JSON.parse(String(Reflect.get(call[1], 'body'))), 'details'));

    expect(response['status']).toBe(500);

    expect(json).toEqual({
      status: 'error',
      message: 'Internal server error',
    });

    expect(notificationDetails).toEqual([{
      path: '/__bsl/links',
      error: 'Content database (BSL_DB): Error: D1_ERROR: Network connection lost.',
      suppressed: 0,
    }]);

    return;
  });

  it('sends a database error notification naming the auth database when it fails', async () => {
    const mockFetchFn: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheAuthDatabaseWhenItFails_MockFetchFn = vi.fn().mockImplementation(async () => new Response('ok'));

    vi.stubGlobal('fetch', mockFetchFn);

    const harness: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheAuthDatabaseWhenItFails_Harness = createDatabaseHarness([{
      type: 'webhook',
      name: 'operations',
      url: 'https://hooks.example.com/operations',
      events: ['database-error'],
    }]);
    const key: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheAuthDatabaseWhenItFails_Key = `bsl_${'a'.repeat(43)}`;

    insertToken(harness['auth']['sqlite'], {
      id: 'token-1',
      name: 'mobile',
      role: 'viewer',
      key_hash: await hashAccessKey('test-pepper', key),
      last_used_on: null,
      revoked_at: null,
      replaced_by: null,
    });

    harness['auth'].failOn('', 'D1_ERROR: Network connection lost.');

    const response: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheAuthDatabaseWhenItFails_Response = await harness.request('/__bsl/links', {
      headers: { Authorization: `Basic ${btoa(`mobile:${key}`)}` },
    });
    const json: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheAuthDatabaseWhenItFails_Json = await response.json();

    await harness['recorder'].settle();

    const notificationDetails: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SendsADatabaseErrorNotificationNamingTheAuthDatabaseWhenItFails_NotificationDetails = mockFetchFn.mock.calls.map((call) => Reflect.get(JSON.parse(String(Reflect.get(call[1], 'body'))), 'details'));

    expect(response['status']).toBe(500);

    expect(json).toEqual({
      status: 'error',
      message: 'Internal server error',
    });

    expect(notificationDetails).toEqual([{
      path: '/__bsl/links',
      error: 'Auth database (BSL_AUTH_DB): Error: D1_ERROR: Network connection lost.',
      suppressed: 0,
    }]);

    return;
  });

  it('shares the database error rate limit with redirects', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });

    vi.setSystemTime(Date.UTC(2026, 11, 7, 12));

    const mockFetchFn: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SharesTheDatabaseErrorRateLimitWithRedirects_MockFetchFn = vi.fn().mockImplementation(async () => new Response('ok'));

    vi.stubGlobal('fetch', mockFetchFn);

    const harness: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SharesTheDatabaseErrorRateLimitWithRedirects_Harness = createDatabaseHarness([{
      type: 'webhook',
      name: 'operations',
      url: 'https://hooks.example.com/operations',
      events: ['database-error'],
    }]);
    const key: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SharesTheDatabaseErrorRateLimitWithRedirects_Key = `bsl_${'a'.repeat(43)}`;

    insertToken(harness['auth']['sqlite'], {
      id: 'token-1',
      name: 'mobile',
      role: 'viewer',
      key_hash: await hashAccessKey('test-pepper', key),
      last_used_on: null,
      revoked_at: null,
      replaced_by: null,
    });

    harness['content'].failOn('', 'D1_ERROR: Network connection lost.');

    const statuses: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SharesTheDatabaseErrorRateLimitWithRedirects_Statuses = [(await harness.request('/gh'))['status']];

    await harness['recorder'].settle();

    statuses.push((await harness.request('/__bsl/links', { headers: { Authorization: `Basic ${btoa(`mobile:${key}`)}` } }))['status']);

    await harness['recorder'].settle();

    // Ten minutes later the next alert goes out and counts the app API failure it held back.
    vi.setSystemTime(Date.UTC(2026, 11, 7, 12, 10));

    statuses.push((await harness.request('/__bsl/links', { headers: { Authorization: `Basic ${btoa(`mobile:${key}`)}` } }))['status']);

    await harness['recorder'].settle();

    const notificationDetails: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SharesTheDatabaseErrorRateLimitWithRedirects_NotificationDetails = mockFetchFn.mock.calls.map((call) => {
      const details: Tests_Worker_DatabaseAppApi_HandleDatabaseAppLinksRequest_SharesTheDatabaseErrorRateLimitWithRedirects_Details = Reflect.get(JSON.parse(String(Reflect.get(call[1], 'body'))), 'details');

      return [
        Reflect.get(details, 'path'),
        Reflect.get(details, 'suppressed'),
      ];
    });

    expect(statuses).toEqual([
      404,
      500,
      500,
    ]);

    expect(notificationDetails).toEqual([
      [
        '/gh',
        0,
      ],
      [
        '/__bsl/links',
        1,
      ],
    ]);

    return;
  });

  return;
});
