import { createHash, createHmac } from 'node:crypto';

import { describe, expect, it } from 'vitest';

import { handleAppLinksRequest } from '../../worker/app-api.js';
import { handleRequest } from '../../worker/handlers.js';
import { createWorker } from '../../worker/index.js';
import { createRecordingCtx } from './local-d1.js';

import type {
  Tests_Worker_ConfigMode_CreateWorker_AnswersKeyChangedForARecentlyReplacedKeyOnBothAppAPIs_Reasons,
  Tests_Worker_ConfigMode_CreateWorker_AnswersKeyChangedForARecentlyReplacedKeyOnBothAppAPIs_Recorder,
  Tests_Worker_ConfigMode_CreateWorker_AnswersKeyChangedForARecentlyReplacedKeyOnBothAppAPIs_Responses,
  Tests_Worker_ConfigMode_CreateWorker_AnswersKeyChangedForARecentlyReplacedKeyOnBothAppAPIs_Today,
  Tests_Worker_ConfigMode_CreateWorker_AnswersKeyChangedForARecentlyReplacedKeyOnBothAppAPIs_Worker,
  Tests_Worker_ConfigMode_CreateWorker_KeepsConfigModeWhenTheModeIsConfigAndHasNoCronWork_Recorder,
  Tests_Worker_ConfigMode_CreateWorker_KeepsConfigModeWhenTheModeIsConfigAndHasNoCronWork_Response,
  Tests_Worker_ConfigMode_CreateWorker_KeepsConfigModeWhenTheModeIsConfigAndHasNoCronWork_Worker,
  Tests_Worker_ConfigMode_HandleAppLinksRequest_AddsTheInvalidCredentialsReasonToA401_ErrorJson,
  Tests_Worker_ConfigMode_HandleAppLinksRequest_AddsTheInvalidCredentialsReasonToA401_Response,
  Tests_Worker_ConfigMode_HandleRequest_AnswersUnknownReservedPathsWithAJson404AndNoNotification_Recorder,
  Tests_Worker_ConfigMode_HandleRequest_AnswersUnknownReservedPathsWithAJson404AndNoNotification_Responses,
} from '../../types/tests/worker/config-mode.test.d.ts';

describe('handleRequest', () => {
  it('answers unknown reserved paths with a json 404 and no notification', async () => {
    const recorder: Tests_Worker_ConfigMode_HandleRequest_AnswersUnknownReservedPathsWithAJson404AndNoNotification_Recorder = createRecordingCtx();
    const responses: Tests_Worker_ConfigMode_HandleRequest_AnswersUnknownReservedPathsWithAJson404AndNoNotification_Responses = await Promise.all([
      '/__bsl/v2/session',
      '/__BSL/LINKS',
      '/__bsl',
    ].map(async (path) => handleRequest(new Request(`https://go.example.com${path}`), {
      settings: {
        worker_name: 'test-worker',
        base_domain: 'go.example.com',
        show_response_output: false,
      },
      links: {
        items: [],
      },
      trackers: [],
      notifiers: [],
    }, recorder['ctx'])));

    expect(responses.map((response) => response['status'])).toEqual([
      404,
      404,
      404,
    ]);

    expect(responses.map((response) => response['headers'].get('Content-Type'))).toEqual([
      'application/json',
      'application/json',
      'application/json',
    ]);

    expect(recorder['promises']).toHaveLength(0);

    return;
  });

  return;
});

describe('handleAppLinksRequest', () => {
  it('adds the invalid credentials reason to a 401', async () => {
    const response: Tests_Worker_ConfigMode_HandleAppLinksRequest_AddsTheInvalidCredentialsReasonToA401_Response = await handleAppLinksRequest(new Request('https://go.example.com/__bsl/links', {
      headers: { Authorization: `Basic ${btoa('mobile:alpha-bravo-charlie-delta-echx')}` },
    }), {
      settings: {
        worker_name: 'test-worker',
        base_domain: 'go.example.com',
        show_response_output: false,
      },
      links: {
        items: [],
      },
      trackers: [],
      app_access: {
        users: [{
          username: 'mobile',
          access_key: 'alpha-bravo-charlie-delta-echo',
        }],
      },
    });
    const errorJson: Tests_Worker_ConfigMode_HandleAppLinksRequest_AddsTheInvalidCredentialsReasonToA401_ErrorJson = await response.json();

    expect(response['status']).toBe(401);

    expect(response['headers'].get('WWW-Authenticate')).toBe('Basic realm="Branded Short Links", charset="UTF-8"');

    expect(errorJson).toEqual({
      status: 'error',
      message: 'Unauthorized',
      reason: 'invalid_credentials',
    });

    return;
  });

  return;
});

describe('createWorker', () => {
  it('keeps config mode when the mode is config and has no cron work', async () => {
    const recorder: Tests_Worker_ConfigMode_CreateWorker_KeepsConfigModeWhenTheModeIsConfigAndHasNoCronWork_Recorder = createRecordingCtx();
    const worker: Tests_Worker_ConfigMode_CreateWorker_KeepsConfigModeWhenTheModeIsConfigAndHasNoCronWork_Worker = createWorker({
      settings: {
        worker_name: 'test-worker',
        base_domain: 'go.example.com',
        show_response_output: false,
        mode: 'config',
      },
      links: {
        items: [{
          shortcode: '/gh',
          http_response: 302,
          redirect_url: 'https://github.com/example',
        }],
      },
      trackers: [],
      notifiers: [],
    });
    const response: Tests_Worker_ConfigMode_CreateWorker_KeepsConfigModeWhenTheModeIsConfigAndHasNoCronWork_Response = await worker.fetch(new Request('https://go.example.com/gh'), {}, recorder['ctx']);

    expect(response['status']).toBe(302);

    await worker.scheduled({
      scheduledTime: 0,
      cron: '0 3 * * *',
      noRetry: () => undefined,
    }, {}, recorder['ctx']);

    expect(recorder['promises']).toHaveLength(1);

    return;
  });

  it('answers key changed for a recently replaced key on both app APIs', async () => {
    const recorder: Tests_Worker_ConfigMode_CreateWorker_AnswersKeyChangedForARecentlyReplacedKeyOnBothAppAPIs_Recorder = createRecordingCtx();
    const today: Tests_Worker_ConfigMode_CreateWorker_AnswersKeyChangedForARecentlyReplacedKeyOnBothAppAPIs_Today = new Date().toISOString().slice(0, 10);
    const worker: Tests_Worker_ConfigMode_CreateWorker_AnswersKeyChangedForARecentlyReplacedKeyOnBothAppAPIs_Worker = createWorker({
      settings: {
        worker_name: 'test-worker',
        base_domain: 'go.example.com',
        show_response_output: false,
        mode: 'config',
      },
      links: { items: [] },
      trackers: [],
      notifiers: [],
      app_access: {
        users: [
          {
            username: 'phone',
            access_key: `bsl_${'a'.repeat(43)}`,
            replaced_key_hash: `sha256:${createHash('sha256').update('abandon-ability-able-about-above').digest('hex')}`,
            replaced_at: today,
          },
          {
            username: 'tablet',
            access_key: `bsl_${'b'.repeat(43)}`,
            replaced_key_hash: `hmac:${createHmac('sha256', 'test-pepper').update(`bsl_${'c'.repeat(43)}`).digest('hex')}`,
            replaced_at: today,
          },
          {
            username: 'laptop',
            access_key: `bsl_${'d'.repeat(43)}`,
            replaced_key_hash: `sha256:${createHash('sha256').update('ABCD-EFGH-JKMN-PQRS-TVWX').digest('hex')}`,
            replaced_at: '2020-01-01',
          },
        ],
      },
    });
    const responses: Tests_Worker_ConfigMode_CreateWorker_AnswersKeyChangedForARecentlyReplacedKeyOnBothAppAPIs_Responses = await Promise.all([
      [
        '/__bsl/links',
        'phone:abandon-ability-able-about-above',
      ],
      [
        '/__bsl/v2/session',
        `tablet:bsl_${'c'.repeat(43)}`,
      ],
      [
        '/__bsl/v2/session',
        'laptop:ABCD-EFGH-JKMN-PQRS-TVWX',
      ],
      [
        '/__bsl/links',
        'phone:abandon-ability-able-about-abovx',
      ],
    ].map(async (entry) => worker.fetch(new Request(`https://go.example.com${entry[0] ?? ''}`, {
      headers: { Authorization: `Basic ${btoa(entry[1] ?? '')}` },
    }), { BSL_TOKEN_PEPPER: 'test-pepper' }, recorder['ctx'])));
    const reasons: Tests_Worker_ConfigMode_CreateWorker_AnswersKeyChangedForARecentlyReplacedKeyOnBothAppAPIs_Reasons = await Promise.all(responses.map(async (response) => Reflect.get(Object(await response.json()), 'reason')));

    expect(responses.map((response) => response['status'])).toEqual([
      401,
      401,
      401,
      401,
    ]);

    expect(reasons).toEqual([
      'key_changed',
      'key_changed',
      'invalid_credentials',
      'invalid_credentials',
    ]);

    return;
  });

  return;
});
