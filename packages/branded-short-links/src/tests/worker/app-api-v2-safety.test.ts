import {
  afterEach, describe, expect, it, vi,
} from 'vitest';

import { hashAccessKey } from '../../worker/access-keys.js';
import { countSignInBlocks, recordFailedSignIn, resetSignInBlocks } from '../../worker/api-v2.js';
import { createWorker } from '../../worker/index.js';
import { resetNotificationRateLimits } from '../../worker/notify.js';
import { createDatabaseHarness, createRecordingCtx, insertToken } from './local-d1.js';

import type {
  Tests_Worker_AppApiV2Safety_AdminKey,
  Tests_Worker_AppApiV2Safety_ConfigRequest_Address,
  Tests_Worker_AppApiV2Safety_ConfigRequest_Key,
  Tests_Worker_AppApiV2Safety_ConfigRequest_Limit,
  Tests_Worker_AppApiV2Safety_ConfigRequest_Path,
  Tests_Worker_AppApiV2Safety_ConfigRequest_Returns,
  Tests_Worker_AppApiV2Safety_ConfigRequest_Worker,
  Tests_Worker_AppApiV2Safety_EditorKey,
  Tests_Worker_AppApiV2Safety_NeverSettles_Returns,
  Tests_Worker_AppApiV2Safety_RequestFrom_Address,
  Tests_Worker_AppApiV2Safety_RequestFrom_Env,
  Tests_Worker_AppApiV2Safety_RequestFrom_Harness,
  Tests_Worker_AppApiV2Safety_RequestFrom_Key,
  Tests_Worker_AppApiV2Safety_RequestFrom_Path,
  Tests_Worker_AppApiV2Safety_RequestFrom_Returns,
  Tests_Worker_AppApiV2Safety_SeedHarness_Harness,
  Tests_Worker_AppApiV2Safety_SeedHarness_Notifiers,
  Tests_Worker_AppApiV2Safety_SeedHarness_Returns,
  Tests_Worker_AppApiV2Safety_SignedIn_Body,
  Tests_Worker_AppApiV2Safety_SignedIn_Headers,
  Tests_Worker_AppApiV2Safety_SignedIn_IfMatch,
  Tests_Worker_AppApiV2Safety_SignedIn_Init,
  Tests_Worker_AppApiV2Safety_SignedIn_Key,
  Tests_Worker_AppApiV2Safety_SignedIn_Method,
  Tests_Worker_AppApiV2Safety_SignedIn_Name,
  Tests_Worker_AppApiV2Safety_SignedIn_Returns,
  Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_Answers412ToAnEtagFromBeforeARestore_Harness,
  Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_Answers412ToAnEtagFromBeforeARestore_ListJson,
  Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_Answers412ToAnEtagFromBeforeARestore_Statuses,
  Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_Answers412ToAnEtagFromBeforeARestore_TrackersJson,
  Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_Answers412ToAWeakEtag_Harness,
  Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_Answers412ToAWeakEtag_Statuses,
  Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_RequiresIfMatchToDeleteALinkOrTracker_ErrorJson,
  Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_RequiresIfMatchToDeleteALinkOrTracker_Errors,
  Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_RequiresIfMatchToDeleteALinkOrTracker_Harness,
  Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_RequiresIfMatchToDeleteALinkOrTracker_Responses,
  Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_RequiresIfMatchToDeleteALinkOrTracker_RowCounts,
  Tests_Worker_AppApiV2Safety_V2RestoreBarrier_PausesContentWritesBeforeReadingTheContentSchema_ErrorJson,
  Tests_Worker_AppApiV2Safety_V2RestoreBarrier_PausesContentWritesBeforeReadingTheContentSchema_Harness,
  Tests_Worker_AppApiV2Safety_V2RestoreBarrier_PausesContentWritesBeforeReadingTheContentSchema_Response,
  Tests_Worker_AppApiV2Safety_V2RestoreBarrier_PausesContentWritesBeforeReadingTheContentSchema_Results,
  Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheFallbackUrlFromTheSettingsAlreadyInMemory_Harness,
  Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheFallbackUrlFromTheSettingsAlreadyInMemory_Json,
  Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheFallbackUrlFromTheSettingsAlreadyInMemory_QueryCount,
  Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheSessionWithoutTheContentDatabaseBinding_Env,
  Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheSessionWithoutTheContentDatabaseBinding_Harness,
  Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheSessionWithoutTheContentDatabaseBinding_Json,
  Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheSessionWithoutTheContentDatabaseBinding_Response,
  Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheSessionWithoutWaitingForASlowContentDatabase_HangingStatement,
  Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheSessionWithoutWaitingForASlowContentDatabase_Harness,
  Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheSessionWithoutWaitingForASlowContentDatabase_Outcome,
  Tests_Worker_AppApiV2Safety_V2SignInBookkeeping_AnswersTheSessionWithoutTheContentDatabase_Harness,
  Tests_Worker_AppApiV2Safety_V2SignInBookkeeping_AnswersTheSessionWithoutTheContentDatabase_OutageJson,
  Tests_Worker_AppApiV2Safety_V2SignInBookkeeping_AnswersTheSessionWithoutTheContentDatabase_OutdatedResponse,
  Tests_Worker_AppApiV2Safety_V2SignInBookkeeping_MarksATokenUsedOnlyAfterItsRoleIsAllowed_AfterRows,
  Tests_Worker_AppApiV2Safety_V2SignInBookkeeping_MarksATokenUsedOnlyAfterItsRoleIsAllowed_Allowed,
  Tests_Worker_AppApiV2Safety_V2SignInBookkeeping_MarksATokenUsedOnlyAfterItsRoleIsAllowed_BeforeRows,
  Tests_Worker_AppApiV2Safety_V2SignInBookkeeping_MarksATokenUsedOnlyAfterItsRoleIsAllowed_Forbidden,
  Tests_Worker_AppApiV2Safety_V2SignInBookkeeping_MarksATokenUsedOnlyAfterItsRoleIsAllowed_Harness,
  Tests_Worker_AppApiV2Safety_V2SignInRateLimit_KeepsTheIsolateBlockListBounded_FullCount,
  Tests_Worker_AppApiV2Safety_V2SignInRateLimit_KeepsTheIsolateBlockListBounded_SignInRateLimit,
  Tests_Worker_AppApiV2Safety_V2SignInRateLimit_LetsACorrectKeyInFromABlockedAddress_Env,
  Tests_Worker_AppApiV2Safety_V2SignInRateLimit_LetsACorrectKeyInFromABlockedAddress_Harness,
  Tests_Worker_AppApiV2Safety_V2SignInRateLimit_LetsACorrectKeyInFromABlockedAddress_Limit,
  Tests_Worker_AppApiV2Safety_V2SignInRateLimit_LetsACorrectKeyInFromABlockedAddress_LimitProcedure,
  Tests_Worker_AppApiV2Safety_V2SignInRateLimit_LetsACorrectKeyInFromABlockedAddress_Statuses,
  Tests_Worker_AppApiV2Safety_V2SignInRateLimit_LetsACorrectKeyInFromABlockedAddress_V1Rejected,
  Tests_Worker_AppApiV2Safety_V2SignInRateLimit_LetsACorrectKeyInFromABlockedAddressInConfigMode_Limit,
  Tests_Worker_AppApiV2Safety_V2SignInRateLimit_LetsACorrectKeyInFromABlockedAddressInConfigMode_LimitProcedure,
  Tests_Worker_AppApiV2Safety_V2SignInRateLimit_LetsACorrectKeyInFromABlockedAddressInConfigMode_Statuses,
  Tests_Worker_AppApiV2Safety_V2SignInRateLimit_LetsACorrectKeyInFromABlockedAddressInConfigMode_Worker,
  Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesMadeWithAnOldPepper_Created,
  Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesMadeWithAnOldPepper_CreatedJson,
  Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesMadeWithAnOldPepper_Harness,
  Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesMadeWithAnOldPepper_Revoked,
  Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesMadeWithAnOldPepper_RevokedJson,
  Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesWhileACliCommandHoldsTheLock_AfterExpiry,
  Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesWhileACliCommandHoldsTheLock_Created,
  Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesWhileACliCommandHoldsTheLock_CreatedJson,
  Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesWhileACliCommandHoldsTheLock_Harness,
  Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesWhileACliCommandHoldsTheLock_Revoked,
  Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesWhileACliCommandHoldsTheLock_RevokedJson,
  Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesWhileACliCommandHoldsTheLock_TokenRows,
  Tests_Worker_AppApiV2Safety_V2TokenChanges_SendsTokenCreatedWithTheNameAndRoleButNeverTheKey_Bodies,
  Tests_Worker_AppApiV2Safety_V2TokenChanges_SendsTokenCreatedWithTheNameAndRoleButNeverTheKey_CreatedJson,
  Tests_Worker_AppApiV2Safety_V2TokenChanges_SendsTokenCreatedWithTheNameAndRoleButNeverTheKey_CreatedKey,
  Tests_Worker_AppApiV2Safety_V2TokenChanges_SendsTokenCreatedWithTheNameAndRoleButNeverTheKey_Harness,
  Tests_Worker_AppApiV2Safety_V2TokenChanges_SendsTokenCreatedWithTheNameAndRoleButNeverTheKey_MockFetchFn,
  Tests_Worker_AppApiV2Safety_V2TrackerAnswers_AnswersOnlyTheKnownFieldsOfEveryTrackerType_Harness,
  Tests_Worker_AppApiV2Safety_V2TrackerAnswers_AnswersOnlyTheKnownFieldsOfEveryTrackerType_Json,
  Tests_Worker_AppApiV2Safety_V2TrackerAnswers_AnswersOnlyTheKnownFieldsOfEveryTrackerType_Text,
  Tests_Worker_AppApiV2Safety_V2TrackerAnswers_AnswersOnlyTheKnownFieldsOfEveryTrackerType_TrackerRows,
  Tests_Worker_AppApiV2Safety_V2TrackerAnswers_NeverAnswersAUrlPathThatHoldsACredential_Created,
  Tests_Worker_AppApiV2Safety_V2TrackerAnswers_NeverAnswersAUrlPathThatHoldsACredential_CreatedText,
  Tests_Worker_AppApiV2Safety_V2TrackerAnswers_NeverAnswersAUrlPathThatHoldsACredential_Harness,
  Tests_Worker_AppApiV2Safety_V2TrackerAnswers_NeverAnswersAUrlPathThatHoldsACredential_Listed,
  Tests_Worker_AppApiV2Safety_V2TrackerAnswers_NeverAnswersAUrlPathThatHoldsACredential_ListedText,
  Tests_Worker_AppApiV2Safety_ViewerKey,
} from '../../types/tests/worker/app-api-v2-safety.test.d.ts';

/*
 * Reviewer fixes for the M2 app API: ETags that never survive a restore, token changes fenced
 * against the CLI lock and the pepper, failed-only sign-in limits, the restore barrier order,
 * allowlisted tracker answers, the token-created notification, and sign-in bookkeeping.
 */
const viewerKey: Tests_Worker_AppApiV2Safety_ViewerKey = `bsl_${'v'.repeat(43)}`;

const editorKey: Tests_Worker_AppApiV2Safety_EditorKey = `bsl_${'e'.repeat(43)}`;

const adminKey: Tests_Worker_AppApiV2Safety_AdminKey = `bsl_${'a'.repeat(43)}`;

async function seedHarness(notifiers: Tests_Worker_AppApiV2Safety_SeedHarness_Notifiers = []): Tests_Worker_AppApiV2Safety_SeedHarness_Returns {
  const harness: Tests_Worker_AppApiV2Safety_SeedHarness_Harness = createDatabaseHarness(notifiers);

  for (const token of [
    [
      'token-viewer',
      'viewer-phone',
      'viewer',
      viewerKey,
    ],
    [
      'token-editor',
      'editor-phone',
      'editor',
      editorKey,
    ],
    [
      'token-admin',
      'admin-phone',
      'admin',
      adminKey,
    ],
  ] as const) {
    insertToken(harness['auth']['sqlite'], {
      id: token[0],
      name: token[1],
      role: token[2],
      key_hash: await hashAccessKey('test-pepper', token[3]),
      last_used_on: null,
      revoked_at: null,
      replaced_by: null,
    });
  }

  harness['content']['sqlite'].prepare('INSERT INTO links (id, shortcode, redirect_url, http_response, created_at, updated_at, etag) VALUES (?, ?, ?, ?, 0, 0, ?)').run('link1', '/gh', 'https://github.com/example', 302, 'etag-link1');

  harness['content']['sqlite'].prepare('INSERT INTO trackers (id, name, type, config, position, created_at, updated_at, etag) VALUES (?, ?, ?, ?, ?, 0, 0, ?)').run('tracker1', 'analytics', 'ga4', JSON.stringify({
    measurement_id: 'G-TEST',
    api_secret: 'ga4-secret-1234',
  }), 0, 'etag-tracker1');

  return harness;
}

function signedIn(name: Tests_Worker_AppApiV2Safety_SignedIn_Name, key: Tests_Worker_AppApiV2Safety_SignedIn_Key, method: Tests_Worker_AppApiV2Safety_SignedIn_Method, body?: Tests_Worker_AppApiV2Safety_SignedIn_Body, ifMatch?: Tests_Worker_AppApiV2Safety_SignedIn_IfMatch): Tests_Worker_AppApiV2Safety_SignedIn_Returns {
  const headers: Tests_Worker_AppApiV2Safety_SignedIn_Headers = { Authorization: `Basic ${btoa(`${name}:${key}`)}` };

  // The If-Match header is sent exactly as given, so a test can send a weak or unquoted value.
  if (ifMatch !== undefined) {
    Reflect.set(headers, 'If-Match', ifMatch);
  }

  const init: Tests_Worker_AppApiV2Safety_SignedIn_Init = {
    method,
    headers,
  };

  if (body !== undefined) {
    Reflect.set(init, 'body', JSON.stringify(body));
  }

  return init;
}

async function neverSettles(): Tests_Worker_AppApiV2Safety_NeverSettles_Returns {
  return new Promise(() => {
    return;
  });
}

async function requestFrom(harness: Tests_Worker_AppApiV2Safety_RequestFrom_Harness, env: Tests_Worker_AppApiV2Safety_RequestFrom_Env, path: Tests_Worker_AppApiV2Safety_RequestFrom_Path, address: Tests_Worker_AppApiV2Safety_RequestFrom_Address, key: Tests_Worker_AppApiV2Safety_RequestFrom_Key): Tests_Worker_AppApiV2Safety_RequestFrom_Returns {
  return harness['worker'].fetch(new Request(`https://go.example.com${path}`, {
    headers: {
      'Authorization': `Basic ${btoa(`admin-phone:${key}`)}`,
      'CF-Connecting-IP': address,
    },
  }), env, harness['recorder']['ctx']);
}

async function configRequest(worker: Tests_Worker_AppApiV2Safety_ConfigRequest_Worker, limit: Tests_Worker_AppApiV2Safety_ConfigRequest_Limit, path: Tests_Worker_AppApiV2Safety_ConfigRequest_Path, address: Tests_Worker_AppApiV2Safety_ConfigRequest_Address, key: Tests_Worker_AppApiV2Safety_ConfigRequest_Key): Tests_Worker_AppApiV2Safety_ConfigRequest_Returns {
  return worker.fetch(new Request(`https://go.example.com${path}`, {
    headers: {
      'Authorization': `Basic ${btoa(`config-phone:${key}`)}`,
      'CF-Connecting-IP': address,
    },
  }), { BSL_SIGN_IN_RATE_LIMIT: { limit } }, createRecordingCtx()['ctx']);
}

describe('v2 etags across restores', () => {
  afterEach(() => {
    vi.unstubAllGlobals();

    resetNotificationRateLimits();

    resetSignInBlocks();

    return;
  });

  it('answers 412 to an etag from before a restore', async () => {
    const harness: Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_Answers412ToAnEtagFromBeforeARestore_Harness = await seedHarness();

    // Time Travel brought the rows back with their old ETags; the post-rewind batch wrote a new generation.
    harness['content']['sqlite'].prepare('INSERT INTO meta (key, value) VALUES (?, ?)').run('restore_generation', 'restore-2');

    const statuses: Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_Answers412ToAnEtagFromBeforeARestore_Statuses = [
      (await harness.request('/__bsl/v2/links/link1', signedIn('admin-phone', adminKey, 'PATCH', { redirect_url: 'https://example.com/a' }, '"etag-link1"')))['status'],
      (await harness.request('/__bsl/v2/trackers/tracker1', signedIn('admin-phone', adminKey, 'PATCH', { measurement_id: 'G-NEW' }, '"etag-tracker1"')))['status'],
      (await harness.request('/__bsl/v2/links/link1', signedIn('admin-phone', adminKey, 'DELETE', undefined, '"etag-link1"')))['status'],
      (await harness.request('/__bsl/v2/trackers/tracker1', signedIn('admin-phone', adminKey, 'DELETE', undefined, '"etag-tracker1"')))['status'],
    ];
    const listJson: Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_Answers412ToAnEtagFromBeforeARestore_ListJson = await (await harness.request('/__bsl/v2/links', signedIn('viewer-phone', viewerKey, 'GET'))).json();
    const trackersJson: Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_Answers412ToAnEtagFromBeforeARestore_TrackersJson = await (await harness.request('/__bsl/v2/trackers', signedIn('admin-phone', adminKey, 'GET'))).json();

    statuses.push((await harness.request('/__bsl/v2/links/link1', signedIn('admin-phone', adminKey, 'PATCH', { redirect_url: 'https://example.com/a' }, '"etag-link1.restore-2"')))['status']);

    statuses.push((await harness.request('/__bsl/v2/trackers/tracker1', signedIn('admin-phone', adminKey, 'PATCH', { measurement_id: 'G-NEW' }, '"etag-tracker1.restore-2"')))['status']);

    expect(listJson['links'].map((link) => link['etag'])).toEqual(['etag-link1.restore-2']);

    expect(trackersJson['trackers'].map((tracker) => tracker['etag'])).toEqual(['etag-tracker1.restore-2']);

    expect(statuses).toEqual([
      412,
      412,
      412,
      412,
      200,
      200,
    ]);

    return;
  });

  it('answers 412 to a weak etag', async () => {
    const harness: Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_Answers412ToAWeakEtag_Harness = await seedHarness();
    const statuses: Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_Answers412ToAWeakEtag_Statuses = [
      (await harness.request('/__bsl/v2/links/link1', signedIn('admin-phone', adminKey, 'PATCH', { redirect_url: 'https://example.com/a' }, 'W/"etag-link1"')))['status'],
      (await harness.request('/__bsl/v2/links/link1', signedIn('admin-phone', adminKey, 'DELETE', undefined, 'W/"etag-link1"')))['status'],
      (await harness.request('/__bsl/v2/trackers/tracker1', signedIn('admin-phone', adminKey, 'PATCH', { measurement_id: 'G-NEW' }, 'W/"etag-tracker1"')))['status'],
      (await harness.request('/__bsl/v2/trackers/tracker1', signedIn('admin-phone', adminKey, 'DELETE', undefined, 'W/"etag-tracker1"')))['status'],
      (await harness.request('/__bsl/v2/links/link1', signedIn('admin-phone', adminKey, 'PATCH', { redirect_url: 'https://example.com/a' }, '"etag-link1"')))['status'],
    ];

    expect(statuses).toEqual([
      412,
      412,
      412,
      412,
      200,
    ]);

    return;
  });

  it('requires if-match to delete a link or tracker', async () => {
    const harness: Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_RequiresIfMatchToDeleteALinkOrTracker_Harness = await seedHarness();
    const responses: Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_RequiresIfMatchToDeleteALinkOrTracker_Responses = [
      await harness.request('/__bsl/v2/links/link1', signedIn('admin-phone', adminKey, 'DELETE')),
      await harness.request('/__bsl/v2/trackers/tracker1', signedIn('admin-phone', adminKey, 'DELETE')),
    ];
    const errors: Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_RequiresIfMatchToDeleteALinkOrTracker_Errors = await Promise.all(responses.map(async (response) => {
      const errorJson: Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_RequiresIfMatchToDeleteALinkOrTracker_ErrorJson = await response.json();

      return [
        response['status'],
        errorJson['error'],
      ];
    }));
    const rowCounts: Tests_Worker_AppApiV2Safety_V2EtagsAcrossRestores_RequiresIfMatchToDeleteALinkOrTracker_RowCounts = harness['content']['sqlite'].prepare('SELECT (SELECT COUNT(*) FROM links) AS links, (SELECT COUNT(*) FROM trackers) AS trackers').all();

    expect(errors).toEqual([
      [
        428,
        'if_match_required',
      ],
      [
        428,
        'if_match_required',
      ],
    ]);

    expect(rowCounts).toEqual([{
      links: 1,
      trackers: 1,
    }]);

    return;
  });

  return;
});

describe('v2 token changes', () => {
  afterEach(() => {
    vi.unstubAllGlobals();

    resetNotificationRateLimits();

    resetSignInBlocks();

    return;
  });

  it('refuses token changes while a cli command holds the lock', async () => {
    const harness: Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesWhileACliCommandHoldsTheLock_Harness = await seedHarness();

    harness['auth']['sqlite'].exec('INSERT INTO locks (name, operation_id, expires_at) VALUES (\'worker\', \'operation-1\', unixepoch() + 900)');

    const created: Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesWhileACliCommandHoldsTheLock_Created = await harness.request('/__bsl/v2/tokens', signedIn('admin-phone', adminKey, 'POST', {
      name: 'tablet',
      role: 'editor',
    }));
    const createdJson: Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesWhileACliCommandHoldsTheLock_CreatedJson = await created.json();
    const revoked: Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesWhileACliCommandHoldsTheLock_Revoked = await harness.request('/__bsl/v2/tokens/token-viewer', signedIn('admin-phone', adminKey, 'DELETE'));
    const revokedJson: Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesWhileACliCommandHoldsTheLock_RevokedJson = await revoked.json();
    const tokenRows: Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesWhileACliCommandHoldsTheLock_TokenRows = harness['auth']['sqlite'].prepare('SELECT name, revoked_at FROM tokens ORDER BY name').all();

    // An expired lock no longer holds anything back.
    harness['auth']['sqlite'].exec('UPDATE locks SET expires_at = unixepoch() - 1');

    const afterExpiry: Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesWhileACliCommandHoldsTheLock_AfterExpiry = await harness.request('/__bsl/v2/tokens', signedIn('admin-phone', adminKey, 'POST', {
      name: 'tablet',
      role: 'editor',
    }));

    expect([
      created['status'],
      createdJson['error'],
      Reflect.has(createdJson, 'key'),
    ]).toEqual([
      409,
      'locked',
      false,
    ]);

    expect([
      revoked['status'],
      revokedJson['error'],
    ]).toEqual([
      409,
      'locked',
    ]);

    expect(tokenRows).toEqual([
      {
        name: 'admin-phone',
        revoked_at: null,
      },
      {
        name: 'editor-phone',
        revoked_at: null,
      },
      {
        name: 'viewer-phone',
        revoked_at: null,
      },
    ]);

    expect(afterExpiry['status']).toBe(201);

    return;
  });

  it('refuses token changes made with an old pepper', async () => {
    const harness: Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesMadeWithAnOldPepper_Harness = await seedHarness();

    // The rotate-pepper batch wrote the new pepper's check; this data center still runs with the old pepper.
    harness['auth']['sqlite'].prepare('UPDATE meta SET value = ? WHERE key = ?').run('pepper-check-after-rotation', 'pepper_check');

    const created: Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesMadeWithAnOldPepper_Created = await harness.request('/__bsl/v2/tokens', signedIn('admin-phone', adminKey, 'POST', {
      name: 'tablet',
      role: 'editor',
    }));
    const createdJson: Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesMadeWithAnOldPepper_CreatedJson = await created.json();
    const revoked: Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesMadeWithAnOldPepper_Revoked = await harness.request('/__bsl/v2/tokens/token-viewer', signedIn('admin-phone', adminKey, 'DELETE'));
    const revokedJson: Tests_Worker_AppApiV2Safety_V2TokenChanges_RefusesTokenChangesMadeWithAnOldPepper_RevokedJson = await revoked.json();

    expect([
      created['status'],
      createdJson['error'],
      Reflect.has(createdJson, 'key'),
    ]).toEqual([
      409,
      'locked',
      false,
    ]);

    expect([
      revoked['status'],
      revokedJson['error'],
    ]).toEqual([
      409,
      'locked',
    ]);

    return;
  });

  it('sends token-created with the name and role but never the key', async () => {
    const mockFetchFn: Tests_Worker_AppApiV2Safety_V2TokenChanges_SendsTokenCreatedWithTheNameAndRoleButNeverTheKey_MockFetchFn = vi.fn().mockImplementation(async () => new Response('ok'));

    vi.stubGlobal('fetch', mockFetchFn);

    const harness: Tests_Worker_AppApiV2Safety_V2TokenChanges_SendsTokenCreatedWithTheNameAndRoleButNeverTheKey_Harness = await seedHarness([{
      type: 'webhook',
      name: 'operations',
      url: 'https://hooks.example.com/operations',
      events: ['token-created'],
    }]);
    const createdJson: Tests_Worker_AppApiV2Safety_V2TokenChanges_SendsTokenCreatedWithTheNameAndRoleButNeverTheKey_CreatedJson = await (await harness.request('/__bsl/v2/tokens', signedIn('admin-phone', adminKey, 'POST', {
      name: 'tablet',
      role: 'editor',
    }))).json();
    const createdKey: Tests_Worker_AppApiV2Safety_V2TokenChanges_SendsTokenCreatedWithTheNameAndRoleButNeverTheKey_CreatedKey = String(createdJson['key']);

    await harness['recorder'].settle();

    const bodies: Tests_Worker_AppApiV2Safety_V2TokenChanges_SendsTokenCreatedWithTheNameAndRoleButNeverTheKey_Bodies = mockFetchFn.mock.calls.map((call) => String(Reflect.get(call[1], 'body')));

    expect(bodies).toHaveLength(1);

    expect(bodies[0]).toContain('"event":"token-created"');

    expect(bodies[0]).toContain('Access token tablet (editor) was created');

    expect(bodies[0]).not.toContain(createdKey);

    expect(bodies[0]).not.toContain(await hashAccessKey('test-pepper', createdKey));

    return;
  });

  return;
});

describe('v2 sign-in rate limit', () => {
  afterEach(() => {
    vi.unstubAllGlobals();

    resetNotificationRateLimits();

    resetSignInBlocks();

    return;
  });

  it('lets a correct key in from a blocked address', async () => {
    const harness: Tests_Worker_AppApiV2Safety_V2SignInRateLimit_LetsACorrectKeyInFromABlockedAddress_Harness = await seedHarness();
    const limit: Tests_Worker_AppApiV2Safety_V2SignInRateLimit_LetsACorrectKeyInFromABlockedAddress_Limit = vi.fn<Tests_Worker_AppApiV2Safety_V2SignInRateLimit_LetsACorrectKeyInFromABlockedAddress_LimitProcedure>(async () => ({ success: false }));
    const env: Tests_Worker_AppApiV2Safety_V2SignInRateLimit_LetsACorrectKeyInFromABlockedAddress_Env = {
      ...harness['env'],
      BSL_SIGN_IN_RATE_LIMIT: { limit },
    };
    const statuses: Tests_Worker_AppApiV2Safety_V2SignInRateLimit_LetsACorrectKeyInFromABlockedAddress_Statuses = [
      (await requestFrom(harness, env, '/__bsl/v2/session', '203.0.113.7', `bsl_${'x'.repeat(43)}`))['status'],
      (await requestFrom(harness, env, '/__bsl/v2/session', '203.0.113.7', adminKey))['status'],
      (await requestFrom(harness, env, '/__bsl/links', '203.0.113.7', adminKey))['status'],
      (await requestFrom(harness, env, '/__bsl/v2/session', '203.0.113.7', `bsl_${'x'.repeat(43)}`))['status'],
    ];
    const v1Rejected: Tests_Worker_AppApiV2Safety_V2SignInRateLimit_LetsACorrectKeyInFromABlockedAddress_V1Rejected = await requestFrom(harness, env, '/__bsl/links', '203.0.113.7', `bsl_${'x'.repeat(43)}`);

    expect(statuses).toEqual([
      401,
      200,
      200,
      401,
    ]);

    expect(v1Rejected['status']).toBe(401);

    expect(v1Rejected['headers'].get('WWW-Authenticate')).toBe('Basic realm="Branded Short Links", charset="UTF-8"');

    // Only the first failure is counted: the address is blocked after it, so later failures are not sent again.
    expect(limit).toHaveBeenCalledTimes(1);

    return;
  });

  it('lets a correct key in from a blocked address in config mode', async () => {
    const limit: Tests_Worker_AppApiV2Safety_V2SignInRateLimit_LetsACorrectKeyInFromABlockedAddressInConfigMode_Limit = vi.fn<Tests_Worker_AppApiV2Safety_V2SignInRateLimit_LetsACorrectKeyInFromABlockedAddressInConfigMode_LimitProcedure>(async () => ({ success: false }));
    const worker: Tests_Worker_AppApiV2Safety_V2SignInRateLimit_LetsACorrectKeyInFromABlockedAddressInConfigMode_Worker = createWorker({
      settings: {
        worker_name: 'test-worker',
        base_domain: 'go.example.com',
        show_response_output: false,
      },
      links: {
        root_page: true,
        items: [],
      },
      trackers: [],
      notifiers: [],
      app_access: {
        users: [{
          username: 'config-phone',
          access_key: adminKey,
        }],
      },
    });

    const statuses: Tests_Worker_AppApiV2Safety_V2SignInRateLimit_LetsACorrectKeyInFromABlockedAddressInConfigMode_Statuses = [
      (await configRequest(worker, limit, '/__bsl/links', '203.0.113.7', `bsl_${'x'.repeat(43)}`))['status'],
      (await configRequest(worker, limit, '/__bsl/links', '203.0.113.7', adminKey))['status'],
      (await configRequest(worker, limit, '/__bsl/v2/session', '203.0.113.7', adminKey))['status'],
      (await configRequest(worker, limit, '/__bsl/v2/session', '203.0.113.7', `bsl_${'x'.repeat(43)}`))['status'],
    ];

    expect(statuses).toEqual([
      401,
      200,
      200,
      401,
    ]);

    expect(limit).toHaveBeenCalledTimes(1);

    return;
  });

  it('keeps the isolate block list bounded', async () => {
    const signInRateLimit: Tests_Worker_AppApiV2Safety_V2SignInRateLimit_KeepsTheIsolateBlockListBounded_SignInRateLimit = {
      limit: async () => ({ success: false }),
    };

    await Promise.all(Array.from({ length: 10050 }, async (_value, index) => recordFailedSignIn(signInRateLimit, new Request('https://go.example.com/__bsl/v2/session', {
      headers: { 'CF-Connecting-IP': `10.${String(Math.floor(index / 65536))}.${String(Math.floor(index / 256) % 256)}.${String(index % 256)}` },
    }), 1000)));

    const fullCount: Tests_Worker_AppApiV2Safety_V2SignInRateLimit_KeepsTheIsolateBlockListBounded_FullCount = countSignInBlocks();

    // Once every block has ended, the next failure prunes them all.
    await recordFailedSignIn(signInRateLimit, new Request('https://go.example.com/__bsl/v2/session', {
      headers: { 'CF-Connecting-IP': '192.0.2.1' },
    }), 1000 + 60001);

    expect(fullCount).toBe(10000);

    expect(countSignInBlocks()).toBe(1);

    return;
  });

  return;
});

describe('v2 restore barrier', () => {
  afterEach(() => {
    vi.unstubAllGlobals();

    resetNotificationRateLimits();

    resetSignInBlocks();

    return;
  });

  it('pauses content writes before reading the content schema', async () => {
    const harness: Tests_Worker_AppApiV2Safety_V2RestoreBarrier_PausesContentWritesBeforeReadingTheContentSchema_Harness = await seedHarness();

    // The restore rewound the content database to before a migration, and restore_pending still holds.
    harness['auth']['sqlite'].prepare('INSERT INTO meta (key, value) VALUES (?, ?)').run('restore_pending', '{"id":"restore-1"}');

    harness['content']['sqlite'].prepare('UPDATE meta SET value = ? WHERE key = ?').run('0', 'schema_version');

    const results: Tests_Worker_AppApiV2Safety_V2RestoreBarrier_PausesContentWritesBeforeReadingTheContentSchema_Results = await Promise.all([
      harness.request('/__bsl/v2/links', signedIn('editor-phone', editorKey, 'POST', {
        shortcode: '/docs',
        redirect_url: 'https://example.com/docs',
        http_response: 302,
      })),
      harness.request('/__bsl/v2/links/link1', signedIn('editor-phone', editorKey, 'PATCH', { redirect_url: 'https://example.com/a' }, '"etag-link1"')),
      harness.request('/__bsl/v2/settings', signedIn('admin-phone', adminKey, 'PATCH', { root_page: false })),
      harness.request('/__bsl/v2/trackers', signedIn('admin-phone', adminKey, 'POST', {
        type: 'facebook',
        name: 'pixel',
        pixel_id: '1234567890',
      })),
      harness.request('/__bsl/v2/links', signedIn('viewer-phone', viewerKey, 'POST', {
        shortcode: '/docs',
        redirect_url: 'https://example.com/docs',
        http_response: 302,
      })),
      harness.request('/__bsl/v2/links', signedIn('editor-phone', editorKey, 'GET')),
    ].map(async (responsePromise) => {
      const response: Tests_Worker_AppApiV2Safety_V2RestoreBarrier_PausesContentWritesBeforeReadingTheContentSchema_Response = await responsePromise;
      const errorJson: Tests_Worker_AppApiV2Safety_V2RestoreBarrier_PausesContentWritesBeforeReadingTheContentSchema_ErrorJson = await response.json();

      return [
        response['status'],
        errorJson['error'],
        errorJson['reason'] ?? null,
      ];
    }));

    expect(results).toEqual([
      [
        409,
        'content_writes_paused',
        'restore',
      ],
      [
        409,
        'content_writes_paused',
        'restore',
      ],
      [
        409,
        'content_writes_paused',
        'restore',
      ],
      [
        409,
        'content_writes_paused',
        'restore',
      ],
      [
        403,
        'forbidden_role',
        null,
      ],
      [
        503,
        'schema_outdated',
        null,
      ],
    ]);

    return;
  });

  return;
});

describe('v2 tracker answers', () => {
  afterEach(() => {
    vi.unstubAllGlobals();

    resetNotificationRateLimits();

    resetSignInBlocks();

    return;
  });

  it('answers only the known fields of every tracker type', async () => {
    const harness: Tests_Worker_AppApiV2Safety_V2TrackerAnswers_AnswersOnlyTheKnownFieldsOfEveryTrackerType_Harness = await seedHarness();
    const trackerRows: Tests_Worker_AppApiV2Safety_V2TrackerAnswers_AnswersOnlyTheKnownFieldsOfEveryTrackerType_TrackerRows = [
      [
        'tracker2',
        'pixel',
        'facebook',
        {
          pixel_id: '1234567890',
          access_token: 'leak-facebook',
        },
      ],
      [
        'tracker3',
        'push',
        'ntfy',
        {
          server: 'https://ntfy.example.com',
          topic: 'clicks',
          token: 'tk_ntfy-secret-5678',
          auth: 'leak-ntfy',
        },
      ],
      [
        'tracker4',
        'proxy',
        'ntfy-reverse-proxy',
        { url: 'https://proxy-user:leak-proxy-password@proxy.example.com/hook' },
      ],
      [
        'tracker5',
        'plain',
        'plain-text',
        {
          url: 'https://plain.example.com/hook?token=leak-plain-url',
          token: 'short-tok',
        },
      ],
      [
        'tracker6',
        'product',
        'posthog',
        {
          host: 'https://eu.posthog.example.com',
          api_key: 'phc_posthog-secret-3456',
          personal_api_key: 'leak-posthog',
        },
      ],
    ];

    // Stored fields outside the tracker's schema, as an older or hand-edited row could hold, are never copied.
    harness['content']['sqlite'].prepare('UPDATE trackers SET config = ? WHERE id = ?').run(JSON.stringify({
      measurement_id: 'G-TEST',
      api_secret: 'ga4-secret-1234',
      password: 'leak-ga4',
    }), 'tracker1');

    for (const trackerRow of trackerRows) {
      harness['content']['sqlite'].prepare('INSERT INTO trackers (id, name, type, config, position, created_at, updated_at, etag) VALUES (?, ?, ?, ?, ?, 0, 0, ?)').run(trackerRow[0], trackerRow[1], trackerRow[2], JSON.stringify(trackerRow[3]), trackerRows.indexOf(trackerRow) + 1, `etag-${trackerRow[0]}`);
    }

    const text: Tests_Worker_AppApiV2Safety_V2TrackerAnswers_AnswersOnlyTheKnownFieldsOfEveryTrackerType_Text = await (await harness.request('/__bsl/v2/trackers', signedIn('admin-phone', adminKey, 'GET'))).text();
    const json: Tests_Worker_AppApiV2Safety_V2TrackerAnswers_AnswersOnlyTheKnownFieldsOfEveryTrackerType_Json = JSON.parse(text);

    expect(json['trackers']).toEqual([
      {
        id: 'tracker1',
        etag: 'etag-tracker1',
        name: 'analytics',
        type: 'ga4',
        position: 0,
        measurement_id: 'G-TEST',
        api_secret: {
          set: true,
          hint: '…1234',
        },
      },
      {
        id: 'tracker2',
        etag: 'etag-tracker2',
        name: 'pixel',
        type: 'facebook',
        position: 1,
        pixel_id: '1234567890',
      },
      {
        id: 'tracker3',
        etag: 'etag-tracker3',
        name: 'push',
        type: 'ntfy',
        position: 2,
        server: {
          set: true,
        },
        topic: 'clicks',
        token: {
          set: true,
          hint: '…5678',
        },
      },
      {
        id: 'tracker4',
        etag: 'etag-tracker4',
        name: 'proxy',
        type: 'ntfy-reverse-proxy',
        position: 3,
        url: {
          set: true,
        },
        token: {
          set: false,
        },
      },
      {
        id: 'tracker5',
        etag: 'etag-tracker5',
        name: 'plain',
        type: 'plain-text',
        position: 4,
        url: {
          set: true,
        },
        token: {
          set: true,
        },
      },
      {
        id: 'tracker6',
        etag: 'etag-tracker6',
        name: 'product',
        type: 'posthog',
        position: 5,
        host: {
          set: true,
        },
        api_key: {
          set: true,
          hint: '…3456',
        },
      },
    ]);

    for (const secretValue of [
      'leak-',
      'ga4-secret-1234',
      'tk_ntfy-secret-5678',
      'short-tok',
      'phc_posthog-secret-3456',
      'ntfy.example.com',
      'posthog.example.com',
    ]) {
      expect(text).not.toContain(secretValue);
    }

    return;
  });

  it('never answers a url path that holds a credential', async () => {
    const harness: Tests_Worker_AppApiV2Safety_V2TrackerAnswers_NeverAnswersAUrlPathThatHoldsACredential_Harness = await seedHarness();

    // A webhook URL often is the credential: here the secret sits in the path, with no user name, query, or fragment.
    const created: Tests_Worker_AppApiV2Safety_V2TrackerAnswers_NeverAnswersAUrlPathThatHoldsACredential_Created = await harness.request('/__bsl/v2/trackers', signedIn('admin-phone', adminKey, 'POST', {
      type: 'plain-text',
      name: 'webhook',
      url: 'https://hooks.example.com/services/T000/leak-path-secret',
    }));
    const createdText: Tests_Worker_AppApiV2Safety_V2TrackerAnswers_NeverAnswersAUrlPathThatHoldsACredential_CreatedText = await created.text();
    const listed: Tests_Worker_AppApiV2Safety_V2TrackerAnswers_NeverAnswersAUrlPathThatHoldsACredential_Listed = await harness.request('/__bsl/v2/trackers', signedIn('admin-phone', adminKey, 'GET'));
    const listedText: Tests_Worker_AppApiV2Safety_V2TrackerAnswers_NeverAnswersAUrlPathThatHoldsACredential_ListedText = await listed.text();

    expect([
      created['status'],
      listed['status'],
    ]).toEqual([
      201,
      200,
    ]);

    expect(JSON.parse(createdText)['tracker']['url']).toEqual({ set: true });

    expect(JSON.parse(listedText)['trackers'][1]['url']).toEqual({ set: true });

    for (const answerText of [
      createdText,
      listedText,
    ]) {
      expect(answerText).not.toContain('leak-path-secret');

      expect(answerText).not.toContain('hooks.example.com');
    }

    return;
  });

  return;
});

describe('v2 sign-in bookkeeping', () => {
  afterEach(() => {
    vi.useRealTimers();

    vi.unstubAllGlobals();

    resetNotificationRateLimits();

    resetSignInBlocks();

    return;
  });

  it('marks a token used only after its role is allowed', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });

    vi.setSystemTime(Date.UTC(2026, 11, 7, 12));

    const harness: Tests_Worker_AppApiV2Safety_V2SignInBookkeeping_MarksATokenUsedOnlyAfterItsRoleIsAllowed_Harness = await seedHarness();
    const forbidden: Tests_Worker_AppApiV2Safety_V2SignInBookkeeping_MarksATokenUsedOnlyAfterItsRoleIsAllowed_Forbidden = await harness.request('/__bsl/v2/links', signedIn('viewer-phone', viewerKey, 'POST', {
      shortcode: '/docs',
      redirect_url: 'https://example.com/docs',
      http_response: 302,
    }));

    await harness['recorder'].settle();

    const beforeRows: Tests_Worker_AppApiV2Safety_V2SignInBookkeeping_MarksATokenUsedOnlyAfterItsRoleIsAllowed_BeforeRows = harness['auth']['sqlite'].prepare('SELECT last_used_on FROM tokens WHERE id = ?').all('token-viewer');
    const allowed: Tests_Worker_AppApiV2Safety_V2SignInBookkeeping_MarksATokenUsedOnlyAfterItsRoleIsAllowed_Allowed = await harness.request('/__bsl/v2/session', signedIn('viewer-phone', viewerKey, 'GET'));

    await harness['recorder'].settle();

    const afterRows: Tests_Worker_AppApiV2Safety_V2SignInBookkeeping_MarksATokenUsedOnlyAfterItsRoleIsAllowed_AfterRows = harness['auth']['sqlite'].prepare('SELECT last_used_on FROM tokens WHERE id = ?').all('token-viewer');

    expect(forbidden['status']).toBe(403);

    expect(beforeRows).toEqual([{ last_used_on: null }]);

    expect(allowed['status']).toBe(200);

    expect(afterRows).toEqual([{ last_used_on: '2026-12-07' }]);

    return;
  });

  it('answers the session without the content database', async () => {
    const harness: Tests_Worker_AppApiV2Safety_V2SignInBookkeeping_AnswersTheSessionWithoutTheContentDatabase_Harness = await seedHarness();

    // rotate-pepper checks the new Admin key with the session alone, so a content outage must not fail it.
    harness['content'].failOn('', 'D1_ERROR: Network connection lost.');

    const outageJson: Tests_Worker_AppApiV2Safety_V2SignInBookkeeping_AnswersTheSessionWithoutTheContentDatabase_OutageJson = await (await harness.request('/__bsl/v2/session', signedIn('admin-phone', adminKey, 'GET'))).json();

    harness['content'].clearFailures();

    harness['content']['sqlite'].prepare('UPDATE meta SET value = ? WHERE key = ?').run('0', 'schema_version');

    const outdatedResponse: Tests_Worker_AppApiV2Safety_V2SignInBookkeeping_AnswersTheSessionWithoutTheContentDatabase_OutdatedResponse = await harness.request('/__bsl/v2/session', signedIn('admin-phone', adminKey, 'GET'));

    expect(outageJson).toEqual({
      api_version: 2,
      mode: 'database',
      role: 'admin',
      token_name: 'admin-phone',
      deployment: {
        name: 'test-worker',
        base_url: 'https://go.example.com',
        fallback_url: null,
        mode: 'database',
        api_v2: true,
      },
    });

    expect(outdatedResponse['status']).toBe(200);

    return;
  });

  return;
});

describe('v2 session probe', () => {
  afterEach(() => {
    vi.unstubAllGlobals();

    resetNotificationRateLimits();

    resetSignInBlocks();

    return;
  });

  it('answers the session without the content database binding', async () => {
    const harness: Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheSessionWithoutTheContentDatabaseBinding_Harness = await seedHarness();
    const env: Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheSessionWithoutTheContentDatabaseBinding_Env = { ...harness['env'] };

    Reflect.deleteProperty(env, 'BSL_DB');

    const response: Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheSessionWithoutTheContentDatabaseBinding_Response = await harness['worker'].fetch(new Request('https://go.example.com/__bsl/v2/session', signedIn('admin-phone', adminKey, 'GET')), env, harness['recorder']['ctx']);
    const json: Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheSessionWithoutTheContentDatabaseBinding_Json = await response.json();

    expect(response['status']).toBe(200);

    expect([
      json['role'],
      json['token_name'],
      json['deployment']['fallback_url'],
    ]).toEqual([
      'admin',
      'admin-phone',
      null,
    ]);

    return;
  });

  it('answers the session without waiting for a slow content database', async () => {
    const harness: Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheSessionWithoutWaitingForASlowContentDatabase_Harness = await seedHarness();
    const hangingStatement: Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheSessionWithoutWaitingForASlowContentDatabase_HangingStatement = {
      first: neverSettles,
      all: neverSettles,
      run: neverSettles,
      raw: neverSettles,
    };

    // Every content query now waits forever, as a stalled D1 would.
    Reflect.set(hangingStatement, 'bind', () => hangingStatement);

    Reflect.set(harness['content']['binding'], 'prepare', () => hangingStatement);

    Reflect.set(harness['content']['binding'], 'batch', neverSettles);

    const outcome: Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheSessionWithoutWaitingForASlowContentDatabase_Outcome = await Promise.race([
      harness.request('/__bsl/v2/session', signedIn('admin-phone', adminKey, 'GET')).then((response) => response['status']),
      new Promise<string>((resolve) => {
        setTimeout(() => {
          resolve('timed-out');

          return;
        }, 500);

        return;
      }),
    ]);

    expect(outcome).toBe(200);

    return;
  });

  it('answers the fallback url from the settings already in memory', async () => {
    const harness: Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheFallbackUrlFromTheSettingsAlreadyInMemory_Harness = await seedHarness();

    harness['content']['sqlite'].prepare('INSERT INTO settings (key, value) VALUES (?, ?)').run('fallback_url', 'https://example.com/home');

    // A redirect loads the settings into this isolate's 60-second cache.
    await harness.request('/gh', { redirect: 'manual' });

    harness['content'].failOn('', 'D1_ERROR: Network connection lost.');

    const queryCount: Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheFallbackUrlFromTheSettingsAlreadyInMemory_QueryCount = harness['content']['queries']['length'];
    const json: Tests_Worker_AppApiV2Safety_V2SessionProbe_AnswersTheFallbackUrlFromTheSettingsAlreadyInMemory_Json = await (await harness.request('/__bsl/v2/session', signedIn('admin-phone', adminKey, 'GET'))).json();

    expect(json['deployment']['fallback_url']).toBe('https://example.com/home');

    expect(harness['content']['queries']).toHaveLength(queryCount);

    return;
  });

  return;
});
