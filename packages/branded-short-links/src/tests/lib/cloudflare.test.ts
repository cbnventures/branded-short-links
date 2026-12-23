import {
  afterEach, describe, expect, it, vi,
} from 'vitest';

import { Runner as CloudflareClient } from '../../lib/cloudflare.js';

import type {
  Tests_Lib_Cloudflare_Client_AcceptsAnAccountTokenThatTheUserEndpointRejects_FetchSpy,
  Tests_Lib_Cloudflare_Client_AcceptsAnAccountTokenThatTheUserEndpointRejects_Url,
  Tests_Lib_Cloudflare_Client_AcceptsAUserTokenWithoutCheckingAnyAccount_FetchSpy,
  Tests_Lib_Cloudflare_Client_FindsTheZoneAndSendsTheTokenAsABearerToken_FetchSpy,
  Tests_Lib_Cloudflare_Client_FindsTheZoneAndSendsTheTokenAsABearerToken_Zone,
  Tests_Lib_Cloudflare_Client_ListsTheWorkerCustomDomains_Domains,
  Tests_Lib_Cloudflare_Client_NamesEachMissingPermission_Missing,
  Tests_Lib_Cloudflare_Client_RejectsATokenThatCloudflareReportsAsNotActive_FetchSpy,
  Tests_Lib_Cloudflare_Client_RejectsATokenThatNeitherTheUserNorAnyAccountEndpointAccepts_FetchSpy,
  Tests_Lib_Cloudflare_Client_TreatsATokenCheckThatCannotReachCloudflareAsInvalid_Valid,
  Tests_Lib_Cloudflare_CloudflareError_Code,
  Tests_Lib_Cloudflare_CloudflareError_Message,
  Tests_Lib_Cloudflare_CloudflareError_Returns,
  Tests_Lib_Cloudflare_CloudflareError_Status,
  Tests_Lib_Cloudflare_CloudflareResponse_Result,
  Tests_Lib_Cloudflare_CloudflareResponse_Returns,
  Tests_Lib_Cloudflare_CloudflareResponse_Success,
  Tests_Lib_Cloudflare_DatabaseMode_ChecksTheD1PermissionOnlyForDatabaseMode_FetchSpy,
  Tests_Lib_Cloudflare_DatabaseMode_CreatesAD1DatabaseOrReportsTheAccountDatabaseLimit_Created,
  Tests_Lib_Cloudflare_DatabaseMode_CreatesAD1DatabaseOrReportsTheAccountDatabaseLimit_FetchSpy,
  Tests_Lib_Cloudflare_DatabaseMode_CreatesAD1DatabaseOrReportsTheAccountDatabaseLimit_Request,
  Tests_Lib_Cloudflare_DatabaseMode_DeletesAD1DatabaseAndTreatsAMissingOneAsGone_FetchSpy,
  Tests_Lib_Cloudflare_DatabaseMode_FindsAD1DatabaseByItsExactName_Database,
  Tests_Lib_Cloudflare_DatabaseMode_FindsAD1DatabaseByItsExactName_FetchSpy,
  Tests_Lib_Cloudflare_DatabaseMode_ListsAndSavesWorkerSecretsByName_FetchSpy,
  Tests_Lib_Cloudflare_DatabaseMode_ListsAndSavesWorkerSecretsByName_Request,
  Tests_Lib_Cloudflare_DatabaseMode_ReadsTheLatestDeploymentOfAWorker_FetchSpy,
  Tests_Lib_Cloudflare_DatabaseMode_ReadsWhichD1DatabasesTheDeployedWorkerBinds_DatabaseIds,
  Tests_Lib_Cloudflare_DatabaseMode_RestoresAD1DatabaseToATimeAndSeparatesRefusalsFromUncertainFailures_FetchSpy,
  Tests_Lib_Cloudflare_DatabaseMode_RunsStatementsAsOneBatchAndReturnsTheirRowsAndChanges_FetchSpy,
  Tests_Lib_Cloudflare_DatabaseMode_RunsStatementsAsOneBatchAndReturnsTheirRowsAndChanges_Request,
  Tests_Lib_Cloudflare_DatabaseMode_RunsStatementsAsOneBatchAndReturnsTheirRowsAndChanges_Results,
  Tests_Lib_Cloudflare_WorkersDev_ChecksOnlyAccountPermissionsWithoutAZone_FetchSpy,
  Tests_Lib_Cloudflare_WorkersDev_ListsTheAccountsTheTokenCanReach_Accounts,
  Tests_Lib_Cloudflare_WorkersDev_ListsTheAccountsTheTokenCanReach_FetchSpy,
  Tests_Lib_Cloudflare_WorkersDev_ReadsEveryPageOfAccounts_Accounts,
  Tests_Lib_Cloudflare_WorkersDev_ReadsEveryPageOfAccounts_FetchSpy,
  Tests_Lib_Cloudflare_WorkersDev_ReadsEveryPageOfAccounts_FirstPage,
  Tests_Lib_Cloudflare_WorkersDev_ReadsTheAccountWorkersDevSubdomain_FetchSpy,
  Tests_Lib_Cloudflare_WorkersDev_RefusesAWorkersDevSubdomainThatIsNotADNSLabel_Lookup,
  Tests_Lib_Cloudflare_WorkersDev_StopsAtTheTotalPageCountAndRefusesAListThatNeverEnds_FetchSpy,
  Tests_Lib_Cloudflare_WorkersDev_StopsAtTheTotalPageCountAndRefusesAListThatNeverEnds_FullPage,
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
 * Tests - Lib - Cloudflare - Error.
 *
 * Builds a failed Cloudflare v4 envelope with one error and an HTTP status, so a
 * test can answer as a missing resource or a refused request.
 *
 * @param {Tests_Lib_Cloudflare_CloudflareError_Status}  status  - Status.
 * @param {Tests_Lib_Cloudflare_CloudflareError_Code}    code    - Code.
 * @param {Tests_Lib_Cloudflare_CloudflareError_Message} message - Message.
 *
 * @returns {Tests_Lib_Cloudflare_CloudflareError_Returns}
 *
 * @since UNRELEASED
 */
function cloudflareError(status: Tests_Lib_Cloudflare_CloudflareError_Status, code: Tests_Lib_Cloudflare_CloudflareError_Code, message: Tests_Lib_Cloudflare_CloudflareError_Message): Tests_Lib_Cloudflare_CloudflareError_Returns {
  return new Response(JSON.stringify({
    success: false,
    errors: [{
      code,
      message,
    }],
    result: null,
  }), {
    status,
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
    vi.spyOn(globalThis, 'fetch').mockImplementationOnce(async () => cloudflareResponse({ status: 'active' })).mockRejectedValue(new Error('network down'));

    const valid: Tests_Lib_Cloudflare_Client_TreatsATokenCheckThatCannotReachCloudflareAsInvalid_Valid = await CloudflareClient.verifyToken('token');

    expect(valid).toBe(true);

    await expect(CloudflareClient.verifyToken('token')).resolves.toBe(false);

    return;
  });

  it('accepts a user token without checking any account', async () => {
    const fetchSpy: Tests_Lib_Cloudflare_Client_AcceptsAUserTokenWithoutCheckingAnyAccount_FetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => cloudflareResponse({ status: 'active' }));

    await expect(CloudflareClient.verifyToken('token')).resolves.toBe(true);

    expect(fetchSpy.mock.calls.map((call) => String(call[0]))).toEqual(['https://api.cloudflare.com/client/v4/user/tokens/verify']);

    return;
  });

  it('accepts an account token that the user endpoint rejects', async () => {
    const fetchSpy: Tests_Lib_Cloudflare_Client_AcceptsAnAccountTokenThatTheUserEndpointRejects_FetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url: Tests_Lib_Cloudflare_Client_AcceptsAnAccountTokenThatTheUserEndpointRejects_Url = String(input);

      if (url.includes('/accounts?') === true) {
        return cloudflareResponse([
          {
            id: 'account-a',
            name: 'Account A',
          },
          {
            id: 'account/b',
            name: 'Account B',
          },
        ]);
      }

      return cloudflareResponse({ status: 'active' }, url.endsWith('/accounts/account%2Fb/tokens/verify'));
    });

    await expect(CloudflareClient.verifyToken('token')).resolves.toBe(true);

    expect(fetchSpy.mock.calls.map((call) => String(call[0]))).toEqual([
      'https://api.cloudflare.com/client/v4/user/tokens/verify',
      'https://api.cloudflare.com/client/v4/accounts?page=1&per_page=50',
      'https://api.cloudflare.com/client/v4/accounts/account-a/tokens/verify',
      'https://api.cloudflare.com/client/v4/accounts/account%2Fb/tokens/verify',
    ]);

    return;
  });

  it('rejects a token that neither the user nor any account endpoint accepts', async () => {
    const fetchSpy: Tests_Lib_Cloudflare_Client_RejectsATokenThatNeitherTheUserNorAnyAccountEndpointAccepts_FetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      if (String(input).includes('/accounts?') === true) {
        return cloudflareResponse([{
          id: 'account-a',
          name: 'Account A',
        }]);
      }

      return cloudflareResponse(null, false);
    });

    await expect(CloudflareClient.verifyToken('token')).resolves.toBe(false);

    expect(fetchSpy.mock.calls.map((call) => String(call[0]))).toEqual([
      'https://api.cloudflare.com/client/v4/user/tokens/verify',
      'https://api.cloudflare.com/client/v4/accounts?page=1&per_page=50',
      'https://api.cloudflare.com/client/v4/accounts/account-a/tokens/verify',
    ]);

    fetchSpy.mockRestore();

    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => cloudflareResponse(null, false));

    await expect(CloudflareClient.verifyToken('token')).resolves.toBe(false);

    return;
  });

  it('rejects a token that cloudflare reports as not active', async () => {
    const fetchSpy: Tests_Lib_Cloudflare_Client_RejectsATokenThatCloudflareReportsAsNotActive_FetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      if (String(input).includes('/accounts?') === true) {
        return cloudflareResponse([]);
      }

      return cloudflareResponse({ status: 'disabled' });
    });

    await expect(CloudflareClient.verifyToken('token')).resolves.toBe(false);

    expect(fetchSpy.mock.calls.map((call) => String(call[0]))).toEqual([
      'https://api.cloudflare.com/client/v4/user/tokens/verify',
      'https://api.cloudflare.com/client/v4/accounts?page=1&per_page=50',
    ]);

    return;
  });

  return;
});

/**
 * Tests - Lib - Cloudflare - Database Mode.
 *
 * @since UNRELEASED
 */
describe('database mode', () => {
  it('finds a d1 database by its exact name', async () => {
    const fetchSpy: Tests_Lib_Cloudflare_DatabaseMode_FindsAD1DatabaseByItsExactName_FetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementationOnce(async () => cloudflareResponse([
      {
        uuid: 'id-old',
        name: 'bsl-db-old',
      },
      {
        uuid: 'id-content',
        name: 'bsl-db',
      },
    ])).mockImplementationOnce(async () => cloudflareResponse([]));

    const database: Tests_Lib_Cloudflare_DatabaseMode_FindsAD1DatabaseByItsExactName_Database = await CloudflareClient.findD1Database('token', 'account-id', 'bsl-db');

    expect(database).toEqual({
      id: 'id-content',
      name: 'bsl-db',
    });

    expect(String(fetchSpy.mock.calls[0]![0])).toBe('https://api.cloudflare.com/client/v4/accounts/account-id/d1/database?name=bsl-db');

    await expect(CloudflareClient.findD1Database('token', 'account-id', 'bsl-auth')).resolves.toBeUndefined();

    return;
  });

  it('creates a d1 database or reports the account database limit', async () => {
    const fetchSpy: Tests_Lib_Cloudflare_DatabaseMode_CreatesAD1DatabaseOrReportsTheAccountDatabaseLimit_FetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementationOnce(async () => cloudflareResponse({
      uuid: 'id-new',
      name: 'bsl-db',
    })).mockImplementationOnce(async () => cloudflareError(400, 7406, 'You have reached the maximum number of D1 databases for this account.')).mockImplementationOnce(async () => cloudflareError(403, 10000, 'Authentication error'));

    const created: Tests_Lib_Cloudflare_DatabaseMode_CreatesAD1DatabaseOrReportsTheAccountDatabaseLimit_Created = await CloudflareClient.createD1Database('token', 'account-id', 'bsl-db');
    const request: Tests_Lib_Cloudflare_DatabaseMode_CreatesAD1DatabaseOrReportsTheAccountDatabaseLimit_Request = fetchSpy.mock.calls[0]![1]!;

    expect(created).toEqual({
      status: 'created',
      id: 'id-new',
    });

    expect(request['method']).toBe('POST');

    expect(JSON.parse(String(request['body']))).toEqual({ name: 'bsl-db' });

    await expect(CloudflareClient.createD1Database('token', 'account-id', 'bsl-db')).resolves.toEqual({ status: 'limit' });

    await expect(CloudflareClient.createD1Database('token', 'account-id', 'bsl-db')).rejects.toThrow('10000: Authentication error');

    return;
  });

  it('runs statements as one batch and returns their rows and changes', async () => {
    const fetchSpy: Tests_Lib_Cloudflare_DatabaseMode_RunsStatementsAsOneBatchAndReturnsTheirRowsAndChanges_FetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementationOnce(async () => cloudflareResponse([
      {
        results: [{ value: 'content' }],
        success: true,
        meta: { changes: 0 },
      },
      {
        results: [],
        success: true,
        meta: { changes: 2 },
      },
    ])).mockImplementationOnce(async () => cloudflareError(400, 7500, 'Exceeded daily D1 free tier row write limit'));

    const results: Tests_Lib_Cloudflare_DatabaseMode_RunsStatementsAsOneBatchAndReturnsTheirRowsAndChanges_Results = await CloudflareClient.runD1Batch('token', 'account-id', 'id-content', [
      {
        sql: 'SELECT value FROM meta WHERE key = ?1',
        params: ['bsl_role'],
      },
      {
        sql: 'DELETE FROM links',
        params: [],
      },
    ]);
    const request: Tests_Lib_Cloudflare_DatabaseMode_RunsStatementsAsOneBatchAndReturnsTheirRowsAndChanges_Request = fetchSpy.mock.calls[0]![1]!;

    expect(String(fetchSpy.mock.calls[0]![0])).toBe('https://api.cloudflare.com/client/v4/accounts/account-id/d1/database/id-content/query');

    expect(JSON.parse(String(request['body']))).toEqual({
      batch: [
        {
          sql: 'SELECT value FROM meta WHERE key = ?1',
          params: ['bsl_role'],
        },
        {
          sql: 'DELETE FROM links',
          params: [],
        },
      ],
    });

    expect(results).toEqual([
      {
        results: [{ value: 'content' }],
        changes: 0,
      },
      {
        results: [],
        changes: 2,
      },
    ]);

    await expect(CloudflareClient.runD1Batch('token', 'account-id', 'id-content', [])).rejects.toThrow('Exceeded daily D1 free tier row write limit');

    return;
  });

  it('deletes a d1 database and treats a missing one as gone', async () => {
    const fetchSpy: Tests_Lib_Cloudflare_DatabaseMode_DeletesAD1DatabaseAndTreatsAMissingOneAsGone_FetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementationOnce(async () => cloudflareResponse(null)).mockImplementationOnce(async () => cloudflareError(404, 7404, 'The database could not be found.'));

    await expect(CloudflareClient.deleteD1Database('token', 'account-id', 'id-content')).resolves.toBe('deleted');

    await expect(CloudflareClient.deleteD1Database('token', 'account-id', 'id-content')).resolves.toBe('missing');

    expect(fetchSpy).toHaveBeenCalledTimes(2);

    return;
  });

  it('reads which d1 databases the deployed worker binds', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementationOnce(async () => cloudflareResponse({
      bindings: [
        {
          type: 'd1',
          name: 'BSL_DB',
          id: 'id-content',
        },
        {
          type: 'secret_text',
          name: 'BSL_TOKEN_PEPPER',
        },
      ],
    })).mockImplementationOnce(async () => cloudflareError(404, 10007, 'This Worker does not exist on your account.'));

    const databaseIds: Tests_Lib_Cloudflare_DatabaseMode_ReadsWhichD1DatabasesTheDeployedWorkerBinds_DatabaseIds = await CloudflareClient.getWorkerDatabaseIds('token', 'account-id', 'bsl');

    expect(databaseIds).toEqual(['id-content']);

    await expect(CloudflareClient.getWorkerDatabaseIds('token', 'account-id', 'bsl')).resolves.toBeUndefined();

    return;
  });

  it('restores a d1 database to a time and separates refusals from uncertain failures', async () => {
    const fetchSpy: Tests_Lib_Cloudflare_DatabaseMode_RestoresAD1DatabaseToATimeAndSeparatesRefusalsFromUncertainFailures_FetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementationOnce(async () => cloudflareResponse({ bookmark: 'bookmark-1' })).mockImplementationOnce(async () => cloudflareError(400, 7500, 'Timestamp is outside the Time Travel window.')).mockImplementationOnce(async () => cloudflareError(500, 7500, 'Internal error'));

    await expect(CloudflareClient.restoreD1Database('token', 'account-id', 'id-content', '2026-12-06T14:00:00.000Z')).resolves.toEqual({
      status: 'restored',
      details: undefined,
    });

    expect(String(Reflect.get(fetchSpy['mock']['calls'][0] ?? [], 0))).toContain('/accounts/account-id/d1/database/id-content/time_travel/restore?timestamp=2026-12-06T14%3A00%3A00.000Z');

    await expect(CloudflareClient.restoreD1Database('token', 'account-id', 'id-content', '2026-12-06T14:00:00.000Z')).resolves.toEqual({
      status: 'rejected',
      details: '7500: Timestamp is outside the Time Travel window.',
    });

    await expect(CloudflareClient.restoreD1Database('token', 'account-id', 'id-content', '2026-12-06T14:00:00.000Z')).rejects.toThrow('7500: Internal error');

    return;
  });

  it('reads the latest deployment of a worker', async () => {
    const fetchSpy: Tests_Lib_Cloudflare_DatabaseMode_ReadsTheLatestDeploymentOfAWorker_FetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementationOnce(async () => cloudflareResponse({
      deployments: [
        { id: 'deployment-2' },
        { id: 'deployment-1' },
      ],
    })).mockImplementationOnce(async () => cloudflareError(404, 10007, 'This Worker does not exist on your account.')).mockImplementationOnce(async () => cloudflareError(500, 10013, 'Internal error'));

    await expect(CloudflareClient.getLatestDeploymentId('token', 'account-id', 'bsl')).resolves.toBe('deployment-2');

    await expect(CloudflareClient.getLatestDeploymentId('token', 'account-id', 'bsl')).resolves.toBeUndefined();

    await expect(CloudflareClient.getLatestDeploymentId('token', 'account-id', 'bsl')).rejects.toThrow('10013: Internal error');

    expect(fetchSpy).toHaveBeenCalledTimes(3);

    return;
  });

  it('lists and saves worker secrets by name', async () => {
    const fetchSpy: Tests_Lib_Cloudflare_DatabaseMode_ListsAndSavesWorkerSecretsByName_FetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementationOnce(async () => cloudflareResponse([{
      name: 'BSL_TOKEN_PEPPER',
      type: 'secret_text',
    }])).mockImplementationOnce(async () => cloudflareError(404, 10007, 'This Worker does not exist on your account.')).mockImplementationOnce(async () => cloudflareResponse(null)).mockImplementationOnce(async () => cloudflareError(404, 10007, 'This Worker does not exist on your account.'));

    await expect(CloudflareClient.listWorkerSecretNames('token', 'account-id', 'bsl')).resolves.toEqual(['BSL_TOKEN_PEPPER']);

    await expect(CloudflareClient.listWorkerSecretNames('token', 'account-id', 'bsl')).resolves.toEqual([]);

    await expect(CloudflareClient.putWorkerSecret('token', 'account-id', 'bsl', 'BSL_TOKEN_PEPPER', 'pepper-value')).resolves.toBe('saved');

    const request: Tests_Lib_Cloudflare_DatabaseMode_ListsAndSavesWorkerSecretsByName_Request = fetchSpy.mock.calls[2]![1]!;

    expect(request['method']).toBe('PUT');

    expect(JSON.parse(String(request['body']))).toEqual({
      name: 'BSL_TOKEN_PEPPER',
      text: 'pepper-value',
      type: 'secret_text',
    });

    await expect(CloudflareClient.putWorkerSecret('token', 'account-id', 'bsl', 'BSL_TOKEN_PEPPER', 'pepper-value')).resolves.toBe('missing_worker');

    return;
  });

  it('checks the d1 permission only for database mode', async () => {
    const fetchSpy: Tests_Lib_Cloudflare_DatabaseMode_ChecksTheD1PermissionOnlyForDatabaseMode_FetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => cloudflareResponse([], String(input).includes('/d1/database') === false));

    await expect(CloudflareClient.findMissingPermissions('token', 'zone-id', 'account-id')).resolves.toEqual([]);

    expect(fetchSpy.mock.calls.some((call) => String(call[0]).includes('/d1/database'))).toBe(false);

    await expect(CloudflareClient.findMissingPermissions('token', 'zone-id', 'account-id', true)).resolves.toEqual(['Account > D1 > Edit']);

    return;
  });

  return;
});

/**
 * Tests - Lib - Cloudflare - Dev.
 *
 * @since UNRELEASED
 */
describe('workers.dev', () => {
  it('lists the accounts the token can reach', async () => {
    const fetchSpy: Tests_Lib_Cloudflare_WorkersDev_ListsTheAccountsTheTokenCanReach_FetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementationOnce(async () => cloudflareResponse([
      {
        id: 'account-1',
        name: 'Personal',
      },
      {
        id: 'account-2',
        name: 'Company',
      },
    ])).mockImplementationOnce(async () => cloudflareResponse(null, false));

    const accounts: Tests_Lib_Cloudflare_WorkersDev_ListsTheAccountsTheTokenCanReach_Accounts = await CloudflareClient.listAccounts('token');

    expect(accounts).toEqual([
      {
        id: 'account-1',
        name: 'Personal',
      },
      {
        id: 'account-2',
        name: 'Company',
      },
    ]);

    expect(String(fetchSpy.mock.calls[0]![0])).toBe('https://api.cloudflare.com/client/v4/accounts?page=1&per_page=50');

    await expect(CloudflareClient.listAccounts('token')).rejects.toThrow('10000: Authentication error');

    return;
  });

  it('reads every page of accounts', async () => {
    const firstPage: Tests_Lib_Cloudflare_WorkersDev_ReadsEveryPageOfAccounts_FirstPage = Array.from({ length: 50 }, (_value, index) => ({
      id: `account-${String(index)}`,
      name: `Account ${String(index)}`,
    }));
    const fetchSpy: Tests_Lib_Cloudflare_WorkersDev_ReadsEveryPageOfAccounts_FetchSpy = vi.spyOn(globalThis, 'fetch')
      .mockImplementationOnce(async () => cloudflareResponse(firstPage))
      .mockImplementationOnce(async () => cloudflareResponse([{
        id: 'account-50',
        name: 'Account 50',
      }]));

    const accounts: Tests_Lib_Cloudflare_WorkersDev_ReadsEveryPageOfAccounts_Accounts = await CloudflareClient.listAccounts('token');

    expect(accounts).toHaveLength(51);

    expect(String(fetchSpy.mock.calls[1]![0])).toBe('https://api.cloudflare.com/client/v4/accounts?page=2&per_page=50');

    return;
  });

  it('stops at the total page count and refuses a list that never ends', async () => {
    const fullPage: Tests_Lib_Cloudflare_WorkersDev_StopsAtTheTotalPageCountAndRefusesAListThatNeverEnds_FullPage = Array.from({ length: 50 }, (_value, index) => ({
      id: `account-${String(index)}`,
      name: `Account ${String(index)}`,
    }));
    const fetchSpy: Tests_Lib_Cloudflare_WorkersDev_StopsAtTheTotalPageCountAndRefusesAListThatNeverEnds_FetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response(JSON.stringify({
      success: true,
      errors: [],
      result: fullPage,
      result_info: { total_pages: 1 },
    }), { headers: { 'Content-Type': 'application/json' } }));

    await expect(CloudflareClient.listAccounts('token')).resolves.toHaveLength(50);

    expect(fetchSpy).toHaveBeenCalledOnce();

    fetchSpy.mockImplementation(async () => cloudflareResponse(fullPage));

    await expect(CloudflareClient.listAccounts('token')).rejects.toThrow('Stopped listing Cloudflare accounts after 100 pages because the list did not end.');

    return;
  });

  it('refuses a workers.dev subdomain that is not a DNS label', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementationOnce(async () => cloudflareResponse({ subdomain: 'evil.example.com/x' }));

    const lookup: Tests_Lib_Cloudflare_WorkersDev_RefusesAWorkersDevSubdomainThatIsNotADNSLabel_Lookup = CloudflareClient.getWorkersSubdomain('token', 'account-id');

    await expect(lookup).rejects.toThrow('returned a workers.dev subdomain that could not be read.');

    return;
  });

  it('reads the account workers.dev subdomain', async () => {
    const fetchSpy: Tests_Lib_Cloudflare_WorkersDev_ReadsTheAccountWorkersDevSubdomain_FetchSpy = vi.spyOn(globalThis, 'fetch')
      .mockImplementationOnce(async () => cloudflareResponse({ subdomain: 'acme' }))
      .mockImplementationOnce(async () => cloudflareError(404, 10007, 'workers.api.error.not_found'))
      .mockImplementationOnce(async () => cloudflareResponse({ subdomain: '' }))
      .mockImplementationOnce(async () => cloudflareError(400, 10007, 'This account does not have a workers.dev subdomain'))
      .mockImplementationOnce(async () => cloudflareError(403, 10000, 'Authentication error'));

    await expect(CloudflareClient.getWorkersSubdomain('token', 'account-id')).resolves.toBe('acme');

    expect(String(fetchSpy.mock.calls[0]![0])).toBe('https://api.cloudflare.com/client/v4/accounts/account-id/workers/subdomain');

    await expect(CloudflareClient.getWorkersSubdomain('token', 'account-id')).resolves.toBeUndefined();

    await expect(CloudflareClient.getWorkersSubdomain('token', 'account-id')).resolves.toBeUndefined();

    await expect(CloudflareClient.getWorkersSubdomain('token', 'account-id')).resolves.toBeUndefined();

    await expect(CloudflareClient.getWorkersSubdomain('token', 'account-id')).rejects.toThrow('10000: Authentication error');

    return;
  });

  it('checks only account permissions without a zone', async () => {
    const fetchSpy: Tests_Lib_Cloudflare_WorkersDev_ChecksOnlyAccountPermissionsWithoutAZone_FetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => cloudflareResponse([]));

    await expect(CloudflareClient.findMissingPermissions('token', undefined, 'account-id', true)).resolves.toEqual([]);

    expect(fetchSpy.mock.calls.map((call) => String(call[0]))).toEqual([
      'https://api.cloudflare.com/client/v4/accounts/account-id/workers/scripts',
      'https://api.cloudflare.com/client/v4/accounts/account-id/d1/database',
    ]);

    return;
  });

  return;
});
