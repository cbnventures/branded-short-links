import {
  afterEach, beforeEach, describe, expect, it, vi,
} from 'vitest';

import { APP_LINKS_API_PATH } from '../../lib/item.js';
import { handleRequest } from '../../worker/handlers.js';
import { createWorker } from '../../worker/index.js';
import {
  resetNotificationRateLimits,
  sendEventNotification,
} from '../../worker/notify.js';

import type {
  Tests_Worker_Notifications_CreateMockCtx_Ctx,
  Tests_Worker_Notifications_CreateMockCtx_Opaque,
  Tests_Worker_Notifications_CreateMockCtx_Pending,
  Tests_Worker_Notifications_CreateMockCtx_Promise,
  Tests_Worker_Notifications_CreateMockCtx_Returns,
  Tests_Worker_Notifications_FetchMock,
  Tests_Worker_Notifications_MockConfig,
  Tests_Worker_Notifications_NotificationPayloadAt_Body,
  Tests_Worker_Notifications_NotificationPayloadAt_Call,
  Tests_Worker_Notifications_NotificationPayloadAt_Index,
  Tests_Worker_Notifications_NotificationPayloadAt_Options,
  Tests_Worker_Notifications_NotificationPayloadAt_Returns,
  Tests_Worker_Notifications_RunRequest_Config,
  Tests_Worker_Notifications_RunRequest_Init,
  Tests_Worker_Notifications_RunRequest_MockCtx,
  Tests_Worker_Notifications_RunRequest_Response,
  Tests_Worker_Notifications_RunRequest_Returns,
  Tests_Worker_Notifications_RunRequest_Url,
  Tests_Worker_Notifications_RunWorkerRequest_MockCtx,
  Tests_Worker_Notifications_RunWorkerRequest_RawConfig,
  Tests_Worker_Notifications_RunWorkerRequest_Response,
  Tests_Worker_Notifications_RunWorkerRequest_Returns,
  Tests_Worker_Notifications_RunWorkerRequest_Url,
  Tests_Worker_Notifications_WorkerNotifications_LogsNotifierFailuresWithoutRecursiveNotification_WarnSpy,
} from '../../types/tests/worker/notifications.test.d.ts';

let fetchMock: Tests_Worker_Notifications_FetchMock = vi.fn();

const mockConfig: Tests_Worker_Notifications_MockConfig = {
  settings: {
    worker_name: 'test-worker',
    base_domain: 'go.example.com',
    show_response_output: false,
  },
  links: {
    root_page: true,
    items: [{
      shortcode: '/docs',
      http_response: 302,
      redirect_url: 'https://docs.example.com',
    }],
  },
  trackers: [],
  notifiers: [{
    type: 'webhook',
    name: 'operations',
    url: 'https://hooks.example.com/operations',
  }],
  app_access: {
    users: [{
      username: 'mobile',
      access_key: 'alpha-bravo-charlie-delta-echo',
    }],
  },
};

function createMockCtx(): Tests_Worker_Notifications_CreateMockCtx_Returns {
  const pending: Tests_Worker_Notifications_CreateMockCtx_Pending = [];
  const ctx: Tests_Worker_Notifications_CreateMockCtx_Ctx = {
    waitUntil: (promise: Tests_Worker_Notifications_CreateMockCtx_Promise) => {
      pending.push(promise);

      return;
    },
    passThroughOnException: vi.fn(),
    props: {},
    tracing: { enterSpan: vi.fn() },
  } as Tests_Worker_Notifications_CreateMockCtx_Opaque as Tests_Worker_Notifications_CreateMockCtx_Ctx;

  return [
    ctx,
    pending,
  ];
}

function notificationPayloadAt(index: Tests_Worker_Notifications_NotificationPayloadAt_Index): Tests_Worker_Notifications_NotificationPayloadAt_Returns {
  const call: Tests_Worker_Notifications_NotificationPayloadAt_Call = fetchMock.mock.calls[index] ?? [];
  const options: Tests_Worker_Notifications_NotificationPayloadAt_Options = call[1];

  if (typeof options !== 'object' || options === null) {
    throw new Error('Notification request options are missing.');
  }

  const body: Tests_Worker_Notifications_NotificationPayloadAt_Body = Reflect.get(options, 'body');

  return JSON.parse(String(body));
}

async function runRequest(config: Tests_Worker_Notifications_RunRequest_Config, url: Tests_Worker_Notifications_RunRequest_Url, init?: Tests_Worker_Notifications_RunRequest_Init): Tests_Worker_Notifications_RunRequest_Returns {
  const mockCtx: Tests_Worker_Notifications_RunRequest_MockCtx = createMockCtx();
  const response: Tests_Worker_Notifications_RunRequest_Response = await handleRequest(new Request(url, init), config, mockCtx[0]);

  await Promise.all(mockCtx[1]);

  return response;
}

async function runWorkerRequest(rawConfig: Tests_Worker_Notifications_RunWorkerRequest_RawConfig, url: Tests_Worker_Notifications_RunWorkerRequest_Url): Tests_Worker_Notifications_RunWorkerRequest_Returns {
  const mockCtx: Tests_Worker_Notifications_RunWorkerRequest_MockCtx = createMockCtx();
  const response: Tests_Worker_Notifications_RunWorkerRequest_Response = await createWorker(rawConfig).fetch(new Request(url), {}, mockCtx[0]);

  await Promise.all(mockCtx[1]);

  return response;
}

describe('Worker notifications', () => {
  beforeEach(() => {
    resetNotificationRateLimits();

    fetchMock = vi.fn().mockResolvedValue(new Response('accepted', { status: 202 }));

    vi.stubGlobal('fetch', fetchMock);

    return;
  });

  afterEach(() => {
    vi.restoreAllMocks();

    return;
  });

  it('fires app-sign-in-rejected on an unauthorized app request', async () => {
    await expect(runRequest(mockConfig, `https://go.example.com${APP_LINKS_API_PATH}`, {
      headers: { Authorization: `Basic ${btoa('mobile:wrong-key')}` },
    })).resolves.toMatchObject({ status: 401 });

    expect(fetchMock).toHaveBeenCalledTimes(1);

    expect(notificationPayloadAt(0)).toMatchObject({
      event: 'app-sign-in-rejected',
      details: { path: APP_LINKS_API_PATH },
    });

    return;
  });

  it('fires unknown-short-link on the branded HTML 404 path', async () => {
    await expect(runRequest(mockConfig, 'https://go.example.com/missing')).resolves.toMatchObject({ status: 404 });

    expect(notificationPayloadAt(0)).toMatchObject({
      event: 'unknown-short-link',
      details: {
        path: '/missing',
        shortcode: '/missing',
      },
    });

    return;
  });

  it('fires unknown-short-link on the JSON root 404 path', async () => {
    await expect(runRequest({
      ...mockConfig,
      links: {
        root_page: false,
        items: mockConfig['links']['items'],
      },
    }, 'https://go.example.com/')).resolves.toMatchObject({ status: 404 });

    expect(notificationPayloadAt(0)).toMatchObject({
      event: 'unknown-short-link',
      details: {
        path: '/',
        shortcode: '/',
      },
    });

    return;
  });

  it('fires config-error when the Worker returns 500', async () => {
    await expect(runWorkerRequest({
      ...mockConfig,
      links: { items: 'invalid' },
    }, 'https://go.example.com/docs')).resolves.toMatchObject({ status: 500 });

    expect(notificationPayloadAt(0)).toMatchObject({
      event: 'config-error',
      details: {
        path: '/docs',
        error: 'Invalid configuration',
      },
    });

    return;
  });

  it('fires tracker-failed with tracker context when delivery rejects', async () => {
    fetchMock.mockImplementation((input) => {
      if (String(input).includes('tracker.example.com') === true) {
        return Promise.reject(new Error('tracker unavailable'));
      }

      return Promise.resolve(new Response('accepted', { status: 202 }));
    });

    await expect(runRequest({
      ...mockConfig,
      trackers: [{
        type: 'plain-text',
        name: 'click webhook',
        url: 'https://tracker.example.com/clicks',
      }],
    }, 'https://go.example.com/docs')).resolves.toMatchObject({ status: 302 });

    expect(notificationPayloadAt(1)).toMatchObject({
      event: 'tracker-failed',
      details: {
        path: '/docs',
        shortcode: '/docs',
        trackerName: 'click webhook',
        trackerType: 'plain-text',
        error: 'Error: tracker unavailable',
      },
    });

    return;
  });

  it('does not notify on an ordinary successful short-link click', async () => {
    await expect(runRequest(mockConfig, 'https://go.example.com/docs')).resolves.toMatchObject({ status: 302 });

    expect(fetchMock).not.toHaveBeenCalled();

    return;
  });

  it('respects each notifier event filter', async () => {
    await expect(runRequest({
      ...mockConfig,
      notifiers: [{
        ...mockConfig['notifiers']![0]!,
        events: ['tracker-failed'],
      }],
    }, 'https://go.example.com/missing')).resolves.toMatchObject({ status: 404 });

    expect(fetchMock).not.toHaveBeenCalled();

    return;
  });

  it('rate limits visitor-controlled events per isolate', async () => {
    await runRequest(mockConfig, 'https://go.example.com/first-missing');
    await runRequest(mockConfig, 'https://go.example.com/second-missing');

    expect(fetchMock).toHaveBeenCalledTimes(1);

    return;
  });

  it('includes the suppressed count in the next eligible notification', async () => {
    await sendEventNotification(mockConfig['notifiers']!, 'unknown-short-link', {
      path: '/one',
      shortcode: '/one',
    }, undefined, 0);
    await sendEventNotification(mockConfig['notifiers']!, 'unknown-short-link', {
      path: '/two',
      shortcode: '/two',
    }, undefined, 30_000);
    await sendEventNotification(mockConfig['notifiers']!, 'unknown-short-link', {
      path: '/three',
      shortcode: '/three',
    }, undefined, 60_000);

    expect(fetchMock).toHaveBeenCalledTimes(2);

    expect(notificationPayloadAt(1)).toMatchObject({
      details: {
        path: '/three',
        suppressed: 1,
      },
    });

    return;
  });

  it('logs notifier failures without recursive notification', async () => {
    fetchMock.mockRejectedValue(new Error('notifier unavailable'));

    const warnSpy: Tests_Worker_Notifications_WorkerNotifications_LogsNotifierFailuresWithoutRecursiveNotification_WarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    await expect(runRequest(mockConfig, 'https://go.example.com/missing')).resolves.toMatchObject({ status: 404 });

    expect(fetchMock).toHaveBeenCalledTimes(1);

    expect(warnSpy).toHaveBeenCalledWith('Notifier "operations" (webhook) failed: request failed.');

    return;
  });

  return;
});
