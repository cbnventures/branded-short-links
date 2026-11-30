import {
  afterEach, describe, expect, it, vi,
} from 'vitest';

import { configSchema } from '../../lib/schema.js';
import { createWorker } from '../../worker/index.js';

import type {
  Tests_Worker_Index_CreateMockCtx_Opaque,
  Tests_Worker_Index_CreateMockCtx_Returns,
  Tests_Worker_Index_CreateWorker_RedirectsAKnownShortcodeWhenTheConfigIsValid_Ctx,
  Tests_Worker_Index_CreateWorker_RedirectsAKnownShortcodeWhenTheConfigIsValid_Location,
  Tests_Worker_Index_CreateWorker_RedirectsAKnownShortcodeWhenTheConfigIsValid_MockFetchFn,
  Tests_Worker_Index_CreateWorker_RedirectsAKnownShortcodeWhenTheConfigIsValid_Request,
  Tests_Worker_Index_CreateWorker_RedirectsAKnownShortcodeWhenTheConfigIsValid_Response,
  Tests_Worker_Index_CreateWorker_RedirectsAKnownShortcodeWhenTheConfigIsValid_Worker,
  Tests_Worker_Index_CreateWorker_Returns500WhenTheConfigIsInvalid_Body,
  Tests_Worker_Index_CreateWorker_Returns500WhenTheConfigIsInvalid_ContentType,
  Tests_Worker_Index_CreateWorker_Returns500WhenTheConfigIsInvalid_Ctx,
  Tests_Worker_Index_CreateWorker_Returns500WhenTheConfigIsInvalid_ExpectedBody,
  Tests_Worker_Index_CreateWorker_Returns500WhenTheConfigIsInvalid_InfoSpy,
  Tests_Worker_Index_CreateWorker_Returns500WhenTheConfigIsInvalid_Request,
  Tests_Worker_Index_CreateWorker_Returns500WhenTheConfigIsInvalid_Response,
  Tests_Worker_Index_CreateWorker_Returns500WhenTheConfigIsInvalid_Worker,
  Tests_Worker_Index_CreateWorker_ServesThePrivateLinksApiFromTheBundledAppAccess_Body,
  Tests_Worker_Index_CreateWorker_ServesThePrivateLinksApiFromTheBundledAppAccess_Ctx,
  Tests_Worker_Index_CreateWorker_ServesThePrivateLinksApiFromTheBundledAppAccess_Request,
  Tests_Worker_Index_CreateWorker_ServesThePrivateLinksApiFromTheBundledAppAccess_Response,
  Tests_Worker_Index_CreateWorker_ServesThePrivateLinksApiFromTheBundledAppAccess_Worker,
  Tests_Worker_Index_CreateWorker_ValidatesTheConfigOnceInsteadOfOnEveryRequest_Ctx,
  Tests_Worker_Index_CreateWorker_ValidatesTheConfigOnceInsteadOfOnEveryRequest_FirstResponse,
  Tests_Worker_Index_CreateWorker_ValidatesTheConfigOnceInsteadOfOnEveryRequest_SafeParseSpy,
  Tests_Worker_Index_CreateWorker_ValidatesTheConfigOnceInsteadOfOnEveryRequest_SecondResponse,
  Tests_Worker_Index_CreateWorker_ValidatesTheConfigOnceInsteadOfOnEveryRequest_Worker,
  Tests_Worker_Index_MockConfig,
} from '../../types/tests/worker/index.test.d.ts';

const mockConfig: Tests_Worker_Index_MockConfig = {
  settings: {
    worker_name: 'test-worker',
    base_domain: 'bsl.example.com',
    show_response_output: false,
  },
  links: {
    root_page: true,
    fallback_url: 'https://example.com',
    items: [
      {
        shortcode: '/gh',
        http_response: 302,
        redirect_url: 'https://github.com/example',
      },
      {
        shortcode: '/docs',
        http_response: 301,
        redirect_url: 'https://docs.example.com',
      },
    ],
  },
  trackers: [{
    name: 'ga4',
    type: 'ga4',
    measurement_id: 'G-XXXXXXXXXX',
    api_secret: 'secret123',
  }],
  app_access: {
    users: [{
      username: 'mobile',
      access_key: 'alpha-bravo-charlie-delta-echo',
    }],
  },
};

function createMockCtx(): Tests_Worker_Index_CreateMockCtx_Returns {
  return {
    waitUntil: vi.fn(),
    passThroughOnException: vi.fn(),
    props: {},
    tracing: { enterSpan: vi.fn() },
  } as Tests_Worker_Index_CreateMockCtx_Opaque as Tests_Worker_Index_CreateMockCtx_Returns;
}

describe('createWorker', () => {
  afterEach(() => {
    vi.restoreAllMocks();

    return;
  });

  it('redirects a known shortcode when the config is valid', async () => {
    const mockFetchFn: Tests_Worker_Index_CreateWorker_RedirectsAKnownShortcodeWhenTheConfigIsValid_MockFetchFn = vi.fn().mockResolvedValue(new Response('ok'));

    vi.stubGlobal('fetch', mockFetchFn);

    const worker: Tests_Worker_Index_CreateWorker_RedirectsAKnownShortcodeWhenTheConfigIsValid_Worker = createWorker(mockConfig);
    const request: Tests_Worker_Index_CreateWorker_RedirectsAKnownShortcodeWhenTheConfigIsValid_Request = new Request('https://bsl.example.com/gh', { method: 'GET' });
    const ctx: Tests_Worker_Index_CreateWorker_RedirectsAKnownShortcodeWhenTheConfigIsValid_Ctx = createMockCtx();
    const response: Tests_Worker_Index_CreateWorker_RedirectsAKnownShortcodeWhenTheConfigIsValid_Response = await worker.fetch(request, {}, ctx);
    const location: Tests_Worker_Index_CreateWorker_RedirectsAKnownShortcodeWhenTheConfigIsValid_Location = response['headers'].get('Location');

    expect(response['status']).toBe(302);

    expect(location).toBe('https://github.com/example');

    return;
  });

  it('returns 500 when the config is invalid', async () => {
    const infoSpy: Tests_Worker_Index_CreateWorker_Returns500WhenTheConfigIsInvalid_InfoSpy = vi.spyOn(console, 'info').mockImplementation(() => undefined);
    const worker: Tests_Worker_Index_CreateWorker_Returns500WhenTheConfigIsInvalid_Worker = createWorker({
      ...mockConfig,
      links: 'not-an-object',
    });
    const request: Tests_Worker_Index_CreateWorker_Returns500WhenTheConfigIsInvalid_Request = new Request('https://bsl.example.com/gh', { method: 'GET' });
    const ctx: Tests_Worker_Index_CreateWorker_Returns500WhenTheConfigIsInvalid_Ctx = createMockCtx();
    const response: Tests_Worker_Index_CreateWorker_Returns500WhenTheConfigIsInvalid_Response = await worker.fetch(request, {}, ctx);
    const contentType: Tests_Worker_Index_CreateWorker_Returns500WhenTheConfigIsInvalid_ContentType = response['headers'].get('Content-Type');
    const body: Tests_Worker_Index_CreateWorker_Returns500WhenTheConfigIsInvalid_Body = await response.text();
    const expectedBody: Tests_Worker_Index_CreateWorker_Returns500WhenTheConfigIsInvalid_ExpectedBody = JSON.stringify({
      status: 'error',
      message: 'Invalid configuration',
    }, null, 2);

    expect(response['status']).toBe(500);

    expect(contentType).toBe('application/json');

    expect(body).toBe(expectedBody);

    expect(infoSpy).toHaveBeenCalledTimes(1);

    return;
  });

  it('validates the config once instead of on every request', async () => {
    const safeParseSpy: Tests_Worker_Index_CreateWorker_ValidatesTheConfigOnceInsteadOfOnEveryRequest_SafeParseSpy = vi.spyOn(configSchema, 'safeParse');
    const worker: Tests_Worker_Index_CreateWorker_ValidatesTheConfigOnceInsteadOfOnEveryRequest_Worker = createWorker(mockConfig);
    const ctx: Tests_Worker_Index_CreateWorker_ValidatesTheConfigOnceInsteadOfOnEveryRequest_Ctx = createMockCtx();
    const firstResponse: Tests_Worker_Index_CreateWorker_ValidatesTheConfigOnceInsteadOfOnEveryRequest_FirstResponse = await worker.fetch(new Request('https://bsl.example.com/'), {}, ctx);
    const secondResponse: Tests_Worker_Index_CreateWorker_ValidatesTheConfigOnceInsteadOfOnEveryRequest_SecondResponse = await worker.fetch(new Request('https://bsl.example.com/unknown'), {}, ctx);

    expect(firstResponse['status']).toBe(200);

    expect(secondResponse['status']).toBe(301);

    expect(safeParseSpy).toHaveBeenCalledTimes(1);

    return;
  });

  it('serves the private links api from the bundled app access', async () => {
    const worker: Tests_Worker_Index_CreateWorker_ServesThePrivateLinksApiFromTheBundledAppAccess_Worker = createWorker(mockConfig);
    const request: Tests_Worker_Index_CreateWorker_ServesThePrivateLinksApiFromTheBundledAppAccess_Request = new Request('https://bsl.example.com/__bsl/links', {
      headers: {
        Authorization: `Basic ${btoa('mobile:alpha-bravo-charlie-delta-echo')}`,
      },
    });
    const ctx: Tests_Worker_Index_CreateWorker_ServesThePrivateLinksApiFromTheBundledAppAccess_Ctx = createMockCtx();
    const response: Tests_Worker_Index_CreateWorker_ServesThePrivateLinksApiFromTheBundledAppAccess_Response = await worker.fetch(request, {}, ctx);
    const body: Tests_Worker_Index_CreateWorker_ServesThePrivateLinksApiFromTheBundledAppAccess_Body = await response.text();

    expect(response['status']).toBe(200);

    expect(body).not.toContain('access_key');

    return;
  });

  return;
});
