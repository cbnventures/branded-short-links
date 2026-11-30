import {
  afterEach, describe, expect, it, vi,
} from 'vitest';

import { Runner as CloudflareClient } from '../../lib/cloudflare.js';

import type {
  Tests_Lib_Cloudflare_Client_FindsTheZoneAndSendsTheTokenAsABearerToken_FetchSpy,
  Tests_Lib_Cloudflare_Client_FindsTheZoneAndSendsTheTokenAsABearerToken_Zone,
  Tests_Lib_Cloudflare_Client_ListsTheWorkerCustomDomains_Domains,
  Tests_Lib_Cloudflare_Client_NamesEachMissingPermission_Missing,
  Tests_Lib_Cloudflare_Client_TreatsATokenCheckThatCannotReachCloudflareAsInvalid_Valid,
  Tests_Lib_Cloudflare_CloudflareResponse_Result,
  Tests_Lib_Cloudflare_CloudflareResponse_Returns,
  Tests_Lib_Cloudflare_CloudflareResponse_Success,
} from '../../types/tests/lib/cloudflare.test.d.ts';

afterEach(() => {
  vi.restoreAllMocks();

  return;
});

/**
 * Tests - Lib - Cloudflare - Response.
 *
 * Builds a Cloudflare v4 envelope around a result, so each test only describes
 * the part of the answer the client reads.
 *
 * @param {Tests_Lib_Cloudflare_CloudflareResponse_Result}  result    - Result.
 * @param {Tests_Lib_Cloudflare_CloudflareResponse_Success} [success] - Success.
 *
 * @returns {Tests_Lib_Cloudflare_CloudflareResponse_Returns}
 *
 * @since 2.2.0
 */
function cloudflareResponse(result: Tests_Lib_Cloudflare_CloudflareResponse_Result, success: Tests_Lib_Cloudflare_CloudflareResponse_Success = true): Tests_Lib_Cloudflare_CloudflareResponse_Returns {
  return new Response(JSON.stringify({
    success,
    errors: (success === true) ? [] : [{
      code: 10000,
      message: 'Authentication error',
    }],
    result,
  }), {
    status: (success === true) ? 200 : 403,
    headers: { 'Content-Type': 'application/json' },
  });
}

/**
 * Tests - Lib - Cloudflare - Client.
 *
 * @since 2.2.0
 */
describe('client', () => {
  it('finds the zone and sends the token as a bearer token', async () => {
    const fetchSpy: Tests_Lib_Cloudflare_Client_FindsTheZoneAndSendsTheTokenAsABearerToken_FetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementationOnce(async () => cloudflareResponse([{
      id: 'zone-id',
      name: 'example.com',
      account: { id: 'account-id' },
    }])).mockImplementationOnce(async () => cloudflareResponse([])).mockImplementationOnce(async () => cloudflareResponse(null, false));

    const zone: Tests_Lib_Cloudflare_Client_FindsTheZoneAndSendsTheTokenAsABearerToken_Zone = await CloudflareClient.findZone('token', 'example.com');

    expect(zone).toEqual({
      zoneId: 'zone-id',
      accountId: 'account-id',
      zoneName: 'example.com',
    });

    expect(String(fetchSpy.mock.calls[0]![0])).toBe('https://api.cloudflare.com/client/v4/zones?name=example.com');

    expect(new Headers(fetchSpy.mock.calls[0]![1]!['headers']).get('Authorization')).toBe('Bearer token');

    await expect(CloudflareClient.findZone('token', 'example.org')).resolves.toBeUndefined();

    await expect(CloudflareClient.findZone('token', 'example.net')).resolves.toBeUndefined();

    return;
  });

  it('names each missing permission', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => cloudflareResponse([], String(input).includes('/email/routing/rules') === false));

    const missing: Tests_Lib_Cloudflare_Client_NamesEachMissingPermission_Missing = await CloudflareClient.findMissingPermissions('token', 'zone-id', 'account-id');

    expect(missing).toEqual(['Zone > Email Routing Rules > Edit']);

    return;
  });

  it('lists the worker custom domains', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementationOnce(async () => cloudflareResponse([{
      hostname: 'example.com',
      service: 'bsl',
    }])).mockImplementationOnce(async () => cloudflareResponse(null, false));

    const domains: Tests_Lib_Cloudflare_Client_ListsTheWorkerCustomDomains_Domains = await CloudflareClient.listWorkerDomains('token', 'account-id', 'zone-id');

    expect(domains).toEqual([{
      hostname: 'example.com',
      workerName: 'bsl',
    }]);

    await expect(CloudflareClient.listWorkerDomains('token', 'account-id', 'zone-id')).rejects.toThrow('10000: Authentication error');

    return;
  });

  it('treats a token check that cannot reach cloudflare as invalid', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementationOnce(async () => cloudflareResponse({ status: 'active' })).mockRejectedValueOnce(new Error('network down'));

    const valid: Tests_Lib_Cloudflare_Client_TreatsATokenCheckThatCannotReachCloudflareAsInvalid_Valid = await CloudflareClient.verifyToken('token');

    expect(valid).toBe(true);

    await expect(CloudflareClient.verifyToken('token')).resolves.toBe(false);

    return;
  });

  return;
});
