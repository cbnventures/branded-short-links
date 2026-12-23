import {
  afterEach, describe, expect, it, vi,
} from 'vitest';

import { Runner as WorkerApiClient } from '../../lib/worker-api.js';

import type {
  Tests_Lib_WorkerApi_Adapter_DoesNotMarkA403FromTheWorkerAsBlocked_Result,
  Tests_Lib_WorkerApi_Adapter_MarksACloudflareChallengeAsBlocked_Result,
  Tests_Lib_WorkerApi_Adapter_MarksACloudflareSecurityPageAsBlocked_Result,
  Tests_Lib_WorkerApi_Adapter_MarksAMixedCaseHTMLSecurityPageAsBlocked_Result,
  Tests_Lib_WorkerApi_Adapter_NeverFollowsARedirect_FetchSpy,
  Tests_Lib_WorkerApi_Adapter_NeverFollowsARedirect_FirstCall,
  Tests_Lib_WorkerApi_Adapter_NeverFollowsARedirect_Init,
  Tests_Lib_WorkerApi_Adapter_NeverFollowsARedirect_Run,
  Tests_Lib_WorkerApi_Adapter_ReturnsTheStatusETagAndJSONBody_Result,
} from '../../types/tests/lib/worker-api.test.d.ts';

afterEach(() => {
  vi.restoreAllMocks();

  return;
});

describe('adapter', () => {
  it('never follows a redirect', async () => {
    const fetchSpy: Tests_Lib_WorkerApi_Adapter_NeverFollowsARedirect_FetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, {
      status: 307,
      headers: { Location: 'https://elsewhere.example.com/__bsl/v2/trackers' },
    }));
    const run: Tests_Lib_WorkerApi_Adapter_NeverFollowsARedirect_Run = WorkerApiClient.send('go.example.com', {
      name: 'build-box',
      key: 'bsl_key',
    }, {
      method: 'POST',
      path: '/trackers',
      body: { api_secret: 'secret' },
    });

    await expect(run).rejects.toThrow('The Worker at https://go.example.com answered with a redirect, so the request wasn\'t sent on. Check the base domain in config.json, or the Worker\'s workers.dev address.');

    const firstCall: Tests_Lib_WorkerApi_Adapter_NeverFollowsARedirect_FirstCall = fetchSpy['mock']['calls'][0];
    const init: Tests_Lib_WorkerApi_Adapter_NeverFollowsARedirect_Init = (firstCall === undefined) ? undefined : firstCall[1];

    expect(fetchSpy).toHaveBeenCalledTimes(1);

    expect(init).toMatchObject({ redirect: 'manual' });

    return;
  });

  it('marks a Cloudflare security page as blocked', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('<!DOCTYPE html><title>Attention Required! | Cloudflare</title>', {
      status: 403,
      headers: { 'Content-Type': 'text/html; charset=UTF-8' },
    }));

    const result: Tests_Lib_WorkerApi_Adapter_MarksACloudflareSecurityPageAsBlocked_Result = await WorkerApiClient.send('go.example.com', {
      name: 'build-box',
      key: 'bsl_key',
    }, {
      method: 'GET',
      path: '/links',
    });

    expect(result).toEqual({
      status: 403,
      etag: undefined,
      body: undefined,
      blocked: true,
    });

    return;
  });

  it('marks a mixed-case HTML security page as blocked', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('<!DOCTYPE html><title>Attention Required! | Cloudflare</title>', {
      status: 403,
      headers: { 'Content-Type': 'Text/HTML; charset=UTF-8' },
    }));

    const result: Tests_Lib_WorkerApi_Adapter_MarksAMixedCaseHTMLSecurityPageAsBlocked_Result = await WorkerApiClient.send('go.example.com', {
      name: 'build-box',
      key: 'bsl_key',
    }, {
      method: 'GET',
      path: '/links',
    });

    expect(result).toEqual({
      status: 403,
      etag: undefined,
      body: undefined,
      blocked: true,
    });

    return;
  });

  it('marks a Cloudflare challenge as blocked', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('', {
      status: 403,
      headers: { 'cf-mitigated': 'challenge' },
    }));

    const result: Tests_Lib_WorkerApi_Adapter_MarksACloudflareChallengeAsBlocked_Result = await WorkerApiClient.send('go.example.com', {
      name: 'build-box',
      key: 'bsl_key',
    }, {
      method: 'GET',
      path: '/links',
    });

    expect(result).toEqual({
      status: 403,
      etag: undefined,
      body: undefined,
      blocked: true,
    });

    return;
  });

  it('does not mark a 403 from the Worker as blocked', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{"error":"forbidden_role"}', {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    }));

    const result: Tests_Lib_WorkerApi_Adapter_DoesNotMarkA403FromTheWorkerAsBlocked_Result = await WorkerApiClient.send('go.example.com', {
      name: 'build-box',
      key: 'bsl_key',
    }, {
      method: 'GET',
      path: '/links',
    });

    expect(result).toEqual({
      status: 403,
      etag: undefined,
      body: { error: 'forbidden_role' },
      blocked: false,
    });

    return;
  });

  it('returns the status, ETag and JSON body', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{"ok":true}', {
      status: 200,
      headers: { ETag: '"abc"' },
    }));

    const result: Tests_Lib_WorkerApi_Adapter_ReturnsTheStatusETagAndJSONBody_Result = await WorkerApiClient.send('go.example.com', {
      name: 'build-box',
      key: 'bsl_key',
    }, {
      method: 'GET',
      path: '/links',
    });

    expect(result).toEqual({
      status: 200,
      etag: '"abc"',
      body: { ok: true },
      blocked: false,
    });

    return;
  });

  return;
});
