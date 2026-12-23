import {
  afterEach, describe, expect, it, vi,
} from 'vitest';

import { randomAccessKeyPattern } from '../../lib/regex.js';
import { hashAccessKey } from '../../worker/access-keys.js';
import { resetSignInBlocks } from '../../worker/api-v2.js';
import { resetNotificationRateLimits } from '../../worker/notify.js';
import {
  createConfigHarness, createDatabaseHarness, insertToken, interleave,
} from './local-d1.js';

import type {
  Tests_Worker_AppApiV2Contract_BasicAuth_Key,
  Tests_Worker_AppApiV2Contract_BasicAuth_Name,
  Tests_Worker_AppApiV2Contract_BasicAuth_Returns,
  Tests_Worker_AppApiV2Contract_ConfigKey,
  Tests_Worker_AppApiV2Contract_ConfigModeConfig,
  Tests_Worker_AppApiV2Contract_ContractRoutes,
  Tests_Worker_AppApiV2Contract_DatabaseKeys,
  Tests_Worker_AppApiV2Contract_RouteInit_Authorization,
  Tests_Worker_AppApiV2Contract_RouteInit_Headers,
  Tests_Worker_AppApiV2Contract_RouteInit_Init,
  Tests_Worker_AppApiV2Contract_RouteInit_Returns,
  Tests_Worker_AppApiV2Contract_RouteInit_Route,
  Tests_Worker_AppApiV2Contract_SeedDatabaseWorker_Harness,
  Tests_Worker_AppApiV2Contract_SeedDatabaseWorker_Returns,
  Tests_Worker_AppApiV2Contract_TrackerSecrets,
  Tests_Worker_AppApiV2Contract_V2BindingErrors_Env,
  Tests_Worker_AppApiV2Contract_V2BindingErrors_Harness,
  Tests_Worker_AppApiV2Contract_V2BindingErrors_Json,
  Tests_Worker_AppApiV2Contract_V2BindingErrors_Response,
  Tests_Worker_AppApiV2Contract_V2ContractMatrix_Allowed,
  Tests_Worker_AppApiV2Contract_V2ContractMatrix_ConfigModeAnswer,
  Tests_Worker_AppApiV2Contract_V2ContractMatrix_ConfigModeHarness,
  Tests_Worker_AppApiV2Contract_V2ContractMatrix_ConfigModeJson,
  Tests_Worker_AppApiV2Contract_V2ContractMatrix_ConfigModeResponse,
  Tests_Worker_AppApiV2Contract_V2ContractMatrix_ExpectedStatus,
  Tests_Worker_AppApiV2Contract_V2ContractMatrix_Harness,
  Tests_Worker_AppApiV2Contract_V2ContractMatrix_Json,
  Tests_Worker_AppApiV2Contract_V2ContractMatrix_KeepsReadsAndTokenWritesWorkingWhileContentWritesArePaused_Harness,
  Tests_Worker_AppApiV2Contract_V2ContractMatrix_KeepsReadsAndTokenWritesWorkingWhileContentWritesArePaused_Statuses,
  Tests_Worker_AppApiV2Contract_V2ContractMatrix_PausedHarness,
  Tests_Worker_AppApiV2Contract_V2ContractMatrix_PausedJson,
  Tests_Worker_AppApiV2Contract_V2ContractMatrix_PausedResponse,
  Tests_Worker_AppApiV2Contract_V2ContractMatrix_PausedStates,
  Tests_Worker_AppApiV2Contract_V2ContractMatrix_Response,
  Tests_Worker_AppApiV2Contract_V2ContractMatrix_UnauthenticatedConfigHarness,
  Tests_Worker_AppApiV2Contract_V2ContractMatrix_UnauthenticatedConfigJson,
  Tests_Worker_AppApiV2Contract_V2ContractMatrix_UnauthenticatedConfigResponse,
  Tests_Worker_AppApiV2Contract_V2ContractMatrix_UnauthenticatedHarness,
  Tests_Worker_AppApiV2Contract_V2ContractMatrix_UnauthenticatedJson,
  Tests_Worker_AppApiV2Contract_V2ContractMatrix_UnauthenticatedResponse,
  Tests_Worker_AppApiV2Contract_V2InterleavedWrites_Harness,
  Tests_Worker_AppApiV2Contract_V2InterleavedWrites_Interleavings,
  Tests_Worker_AppApiV2Contract_V2InterleavedWrites_Json,
  Tests_Worker_AppApiV2Contract_V2InterleavedWrites_Response,
  Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_ConfigModeNeverReturnsAccessKeysOrTrackerSecrets_ConfigHarness,
  Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_ConfigModeNeverReturnsAccessKeysOrTrackerSecrets_Outputs,
  Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_ConfigModeNeverReturnsAccessKeysOrTrackerSecrets_Response,
  Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_ConfigModeNeverReturnsAccessKeysOrTrackerSecrets_V1Response,
  Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_CreatedJson,
  Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_CreatedKey,
  Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_CreatedKeyHash,
  Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_CreatedOutputs,
  Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_ExpectedStatuses,
  Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_ForbiddenValues,
  Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_Harness,
  Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_Hints,
  Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_Outputs,
  Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_Rejected,
  Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_Response,
  Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_Statuses,
  Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_SweepHarness,
  Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_TrackersJson,
  Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_V1Response,
} from '../../types/tests/worker/app-api-v2-contract.test.d.ts';

/*
 * The M2 exit check: every v2 route for every role in both modes, plus paused content writes,
 * and a scan that no access key, key hash, pepper, or tracker secret ever leaves the Worker.
 */
const databaseKeys: Tests_Worker_AppApiV2Contract_DatabaseKeys = {
  viewer: `bsl_${'v'.repeat(43)}`,
  editor: `bsl_${'e'.repeat(43)}`,
  admin: `bsl_${'a'.repeat(43)}`,
  spare: `bsl_${'s'.repeat(43)}`,
  terminal: `bsl_${'t'.repeat(43)}`,
};

const configKey: Tests_Worker_AppApiV2Contract_ConfigKey = `bsl_${'c'.repeat(43)}`;

const trackerSecrets: Tests_Worker_AppApiV2Contract_TrackerSecrets = {
  ga4: 'ga4-secret-value-abcd',
  ntfy: 'tk_ntfysecretvalue_wxyz',
  posthog: 'phc_posthogsecretvalue_9876',
  proxyToken: 'proxy-secret-value-5555',
  proxyUrlPassword: 'proxy-url-password-6666',
  plainToken: 'plain-secret-value-7777',
  plainUrlToken: 'plain-url-token-8888',
  facebookStored: 'facebook-stored-value-9999',
};

const contractRoutes: Tests_Worker_AppApiV2Contract_ContractRoutes = [
  {
    method: 'GET',
    path: '/__bsl/v2/session',
    roles: [
      'viewer',
      'editor',
      'admin',
    ],
    success: 200,
    contentWrite: false,
  },
  {
    method: 'GET',
    path: '/__bsl/v2/links',
    roles: [
      'viewer',
      'editor',
      'admin',
    ],
    success: 200,
    contentWrite: false,
  },
  {
    method: 'POST',
    path: '/__bsl/v2/links',
    body: {
      shortcode: '/new',
      redirect_url: 'https://example.com/new',
      http_response: 302,
    },
    roles: [
      'editor',
      'admin',
    ],
    success: 201,
    contentWrite: true,
  },
  {
    method: 'PATCH',
    path: '/__bsl/v2/links/link1',
    body: { redirect_url: 'https://example.com/changed' },
    ifMatch: 'etag-link1',
    roles: [
      'editor',
      'admin',
    ],
    success: 200,
    contentWrite: true,
  },
  {
    method: 'DELETE',
    path: '/__bsl/v2/links/link1',
    ifMatch: 'etag-link1',
    roles: [
      'editor',
      'admin',
    ],
    success: 204,
    contentWrite: true,
  },
  {
    method: 'GET',
    path: '/__bsl/v2/links/link1/clicks?days=7',
    roles: [
      'viewer',
      'editor',
      'admin',
    ],
    success: 200,
    contentWrite: false,
  },
  {
    method: 'GET',
    path: '/__bsl/v2/trackers',
    roles: ['admin'],
    success: 200,
    contentWrite: false,
  },
  {
    method: 'POST',
    path: '/__bsl/v2/trackers',
    body: {
      type: 'facebook',
      name: 'pixel',
      pixel_id: '1234567890',
    },
    roles: ['admin'],
    success: 201,
    contentWrite: true,
  },
  {
    method: 'PATCH',
    path: '/__bsl/v2/trackers/tracker1',
    body: { measurement_id: 'G-CHANGED' },
    ifMatch: 'etag-tracker1',
    roles: ['admin'],
    success: 200,
    contentWrite: true,
  },
  {
    method: 'DELETE',
    path: '/__bsl/v2/trackers/tracker1',
    ifMatch: 'etag-tracker1',
    roles: ['admin'],
    success: 204,
    contentWrite: true,
  },
  {
    method: 'GET',
    path: '/__bsl/v2/tokens',
    roles: ['admin'],
    success: 200,
    contentWrite: false,
  },
  {
    method: 'POST',
    path: '/__bsl/v2/tokens',
    body: {
      name: 'new-phone',
      role: 'viewer',
    },
    roles: ['admin'],
    success: 201,
    contentWrite: false,
  },
  {
    method: 'DELETE',
    path: '/__bsl/v2/tokens/token-spare',
    roles: ['admin'],
    success: 204,
    contentWrite: false,
  },
  {
    method: 'GET',
    path: '/__bsl/v2/settings',
    roles: [
      'viewer',
      'editor',
      'admin',
    ],
    success: 200,
    contentWrite: false,
  },
  {
    method: 'PATCH',
    path: '/__bsl/v2/settings',
    body: { root_page: false },
    roles: ['admin'],
    success: 200,
    contentWrite: true,
  },
];

function basicAuth(name: Tests_Worker_AppApiV2Contract_BasicAuth_Name, key: Tests_Worker_AppApiV2Contract_BasicAuth_Key): Tests_Worker_AppApiV2Contract_BasicAuth_Returns {
  return `Basic ${btoa(`${name}:${key}`)}`;
}

function routeInit(route: Tests_Worker_AppApiV2Contract_RouteInit_Route, authorization: Tests_Worker_AppApiV2Contract_RouteInit_Authorization): Tests_Worker_AppApiV2Contract_RouteInit_Returns {
  const headers: Tests_Worker_AppApiV2Contract_RouteInit_Headers = {};

  if (authorization !== undefined) {
    Reflect.set(headers, 'Authorization', authorization);
  }

  if (route['ifMatch'] !== undefined) {
    Reflect.set(headers, 'If-Match', `"${route['ifMatch']}"`);
  }

  if (route['body'] !== undefined) {
    Reflect.set(headers, 'Content-Type', 'application/json');
  }

  const init: Tests_Worker_AppApiV2Contract_RouteInit_Init = {
    method: route['method'],
    headers,
  };

  if (route['body'] !== undefined) {
    Reflect.set(init, 'body', JSON.stringify(route['body']));
  }

  return init;
}

async function seedDatabaseWorker(): Tests_Worker_AppApiV2Contract_SeedDatabaseWorker_Returns {
  const harness: Tests_Worker_AppApiV2Contract_SeedDatabaseWorker_Harness = createDatabaseHarness();

  for (const role of [
    'viewer',
    'editor',
    'admin',
  ] as const) {
    insertToken(harness['auth']['sqlite'], {
      id: `token-${role}`,
      name: `${role}-phone`,
      role,
      key_hash: await hashAccessKey('test-pepper', databaseKeys[role]),
      last_used_on: null,
      revoked_at: null,
      replaced_by: null,
    });
  }

  // The terminal's own Admin token, which the CLI keeps in config.json as cli_access.
  insertToken(harness['auth']['sqlite'], {
    id: 'token-terminal',
    name: 'build-box',
    role: 'admin',
    key_hash: await hashAccessKey('test-pepper', databaseKeys['terminal']),
    last_used_on: null,
    revoked_at: null,
    replaced_by: null,
  });

  insertToken(harness['auth']['sqlite'], {
    id: 'token-spare',
    name: 'spare-phone',
    role: 'viewer',
    key_hash: await hashAccessKey('test-pepper', databaseKeys['spare']),
    last_used_on: null,
    revoked_at: null,
    replaced_by: null,
  });

  harness['content']['sqlite'].prepare('INSERT INTO links (id, shortcode, redirect_url, http_response, created_at, updated_at, etag) VALUES (?, ?, ?, ?, 0, 0, ?)').run('link1', '/gh', 'https://github.com/example', 302, 'etag-link1');

  harness['content']['sqlite'].prepare('INSERT INTO trackers (id, name, type, config, position, created_at, updated_at, etag) VALUES (?, ?, ?, ?, ?, 0, 0, ?)').run('tracker1', 'analytics', 'ga4', JSON.stringify({
    measurement_id: 'G-TEST',
    api_secret: trackerSecrets['ga4'],
  }), 0, 'etag-tracker1');

  harness['content']['sqlite'].prepare('INSERT INTO trackers (id, name, type, config, position, created_at, updated_at, etag) VALUES (?, ?, ?, ?, ?, 0, 0, ?)').run('tracker2', 'push', 'ntfy', JSON.stringify({
    server: 'https://ntfy.example.com',
    topic: 'clicks',
    token: trackerSecrets['ntfy'],
  }), 1, 'etag-tracker2');

  harness['content']['sqlite'].prepare('INSERT INTO trackers (id, name, type, config, position, created_at, updated_at, etag) VALUES (?, ?, ?, ?, ?, 0, 0, ?)').run('tracker3', 'product', 'posthog', JSON.stringify({
    host: 'https://eu.posthog.example.com',
    api_key: trackerSecrets['posthog'],
  }), 2, 'etag-tracker3');

  // Every tracker type, with credentials in endpoint URLs and a stored field outside the Facebook schema.
  harness['content']['sqlite'].prepare('INSERT INTO trackers (id, name, type, config, position, created_at, updated_at, etag) VALUES (?, ?, ?, ?, ?, 0, 0, ?)').run('tracker4', 'pixel-seed', 'facebook', JSON.stringify({
    pixel_id: '1111111111',
    access_token: trackerSecrets['facebookStored'],
  }), 3, 'etag-tracker4');

  harness['content']['sqlite'].prepare('INSERT INTO trackers (id, name, type, config, position, created_at, updated_at, etag) VALUES (?, ?, ?, ?, ?, 0, 0, ?)').run('tracker5', 'proxy', 'ntfy-reverse-proxy', JSON.stringify({
    url: `https://proxy-user:${trackerSecrets['proxyUrlPassword']}@proxy.example.com/hook`,
    token: trackerSecrets['proxyToken'],
  }), 4, 'etag-tracker5');

  harness['content']['sqlite'].prepare('INSERT INTO trackers (id, name, type, config, position, created_at, updated_at, etag) VALUES (?, ?, ?, ?, ?, 0, 0, ?)').run('tracker6', 'plain', 'plain-text', JSON.stringify({
    url: `https://plain.example.com/hook?token=${trackerSecrets['plainUrlToken']}`,
    token: trackerSecrets['plainToken'],
  }), 5, 'etag-tracker6');

  harness['content']['sqlite'].prepare('INSERT INTO click_counts (link_id, day, clicks) VALUES (?, ?, ?)').run('link1', new Date().toISOString().slice(0, 10), 3);

  return harness;
}

const configModeConfig: Tests_Worker_AppApiV2Contract_ConfigModeConfig = {
  settings: {
    worker_name: 'test-worker',
    base_domain: 'go.example.com',
    show_response_output: false,
  },
  links: {
    root_page: true,
    items: [{
      shortcode: '/gh',
      http_response: 302,
      redirect_url: 'https://github.com/example',
    }],
  },
  trackers: [{
    type: 'ga4',
    name: 'analytics',
    measurement_id: 'G-TEST',
    api_secret: trackerSecrets['ga4'],
  }],
  notifiers: [],
  app_access: {
    users: [{
      username: 'config-phone',
      access_key: configKey,
    }],
  },
};

describe('v2 contract matrix', () => {
  afterEach(() => {
    vi.unstubAllGlobals();

    vi.restoreAllMocks();

    resetNotificationRateLimits();

    resetSignInBlocks();

    return;
  });

  for (const route of contractRoutes) {
    for (const role of [
      'viewer',
      'editor',
      'admin',
    ] as const) {
      const allowed: Tests_Worker_AppApiV2Contract_V2ContractMatrix_Allowed = route['roles'].includes(role);

      const expectedStatus: Tests_Worker_AppApiV2Contract_V2ContractMatrix_ExpectedStatus = (allowed === true) ? String(route['success']) : '403';

      it(`database mode: ${route['method']} ${route['path']} as ${role} answers ${expectedStatus}`, async () => {
        const harness: Tests_Worker_AppApiV2Contract_V2ContractMatrix_Harness = await seedDatabaseWorker();

        // A forbidden role must be refused before any content read or write.
        if (allowed === false) {
          harness['content'].failOn('', 'D1_ERROR: the content database must not be touched');
        }

        const response: Tests_Worker_AppApiV2Contract_V2ContractMatrix_Response = await harness.request(route['path'], routeInit(route, basicAuth(`${role}-phone`, databaseKeys[role])));
        const json: Tests_Worker_AppApiV2Contract_V2ContractMatrix_Json = (response['status'] === 204) ? {} : await response.json();

        expect(response['status']).toBe((allowed === true) ? route['success'] : 403);

        expect(response['headers'].get('Cache-Control')).toBe('private, no-store');

        if (allowed === false) {
          expect(json['error']).toBe('forbidden_role');
        }

        return;
      });
    }

    it(`database mode: ${route['method']} ${route['path']} without credentials answers 401`, async () => {
      const unauthenticatedHarness: Tests_Worker_AppApiV2Contract_V2ContractMatrix_UnauthenticatedHarness = await seedDatabaseWorker();
      const unauthenticatedResponse: Tests_Worker_AppApiV2Contract_V2ContractMatrix_UnauthenticatedResponse = await unauthenticatedHarness.request(route['path'], routeInit(route, undefined));
      const unauthenticatedJson: Tests_Worker_AppApiV2Contract_V2ContractMatrix_UnauthenticatedJson = await unauthenticatedResponse.json();

      expect(unauthenticatedResponse['status']).toBe(401);

      expect(unauthenticatedResponse['headers'].get('WWW-Authenticate')).toBe('Basic realm="Branded Short Links", charset="UTF-8"');

      expect(unauthenticatedJson['reason']).toBe('invalid_credentials');

      return;
    });

    const configModeAnswer: Tests_Worker_AppApiV2Contract_V2ContractMatrix_ConfigModeAnswer = (route['path'] === '/__bsl/v2/session') ? '200' : '409 config_mode';

    it(`config mode: ${route['method']} ${route['path']} answers ${configModeAnswer}`, async () => {
      const configModeHarness: Tests_Worker_AppApiV2Contract_V2ContractMatrix_ConfigModeHarness = createConfigHarness(configModeConfig);
      const configModeResponse: Tests_Worker_AppApiV2Contract_V2ContractMatrix_ConfigModeResponse = await configModeHarness.request(route['path'], routeInit(route, basicAuth('config-phone', configKey)));
      const configModeJson: Tests_Worker_AppApiV2Contract_V2ContractMatrix_ConfigModeJson = await configModeResponse.json();

      expect(configModeResponse['headers'].get('Cache-Control')).toBe('private, no-store');

      if (route['path'] === '/__bsl/v2/session') {
        expect(configModeResponse['status']).toBe(200);

        expect(configModeJson['mode']).toBe('config');

        expect(configModeJson['role']).toBe('viewer');

        return;
      }

      expect(configModeResponse['status']).toBe(409);

      expect(configModeJson['error']).toBe('config_mode');

      return;
    });

    it(`config mode: ${route['method']} ${route['path']} without credentials answers 401`, async () => {
      const unauthenticatedConfigHarness: Tests_Worker_AppApiV2Contract_V2ContractMatrix_UnauthenticatedConfigHarness = createConfigHarness(configModeConfig);
      const unauthenticatedConfigResponse: Tests_Worker_AppApiV2Contract_V2ContractMatrix_UnauthenticatedConfigResponse = await unauthenticatedConfigHarness.request(route['path'], routeInit(route, basicAuth('config-phone', `bsl_${'x'.repeat(43)}`)));
      const unauthenticatedConfigJson: Tests_Worker_AppApiV2Contract_V2ContractMatrix_UnauthenticatedConfigJson = await unauthenticatedConfigResponse.json();

      expect(unauthenticatedConfigResponse['status']).toBe(401);

      expect(unauthenticatedConfigJson['reason']).toBe('invalid_credentials');

      return;
    });
  }

  const pausedStates: Tests_Worker_AppApiV2Contract_V2ContractMatrix_PausedStates = [
    {
      label: 'content flag restore',
      database: 'content',
      key: 'content_writes_paused',
      value: 'restore',
      reason: 'restore',
    },
    {
      label: 'content flag disable',
      database: 'content',
      key: 'content_writes_paused',
      value: 'disable',
      reason: 'disable',
    },
    {
      label: 'auth restore_pending barrier',
      database: 'auth',
      key: 'restore_pending',
      value: '{"id":"restore-1"}',
      reason: 'restore',
    },
  ];

  for (const pausedState of pausedStates) {
    for (const route of contractRoutes.filter((contractRoute) => contractRoute['contentWrite'] === true)) {
      it(`paused (${pausedState['label']}): ${route['method']} ${route['path']} as admin answers 409 content_writes_paused`, async () => {
        const pausedHarness: Tests_Worker_AppApiV2Contract_V2ContractMatrix_PausedHarness = await seedDatabaseWorker();

        pausedHarness[pausedState['database']]['sqlite'].prepare('INSERT INTO meta (key, value) VALUES (?, ?)').run(pausedState['key'], pausedState['value']);

        const pausedResponse: Tests_Worker_AppApiV2Contract_V2ContractMatrix_PausedResponse = await pausedHarness.request(route['path'], routeInit(route, basicAuth('admin-phone', databaseKeys['admin'])));
        const pausedJson: Tests_Worker_AppApiV2Contract_V2ContractMatrix_PausedJson = await pausedResponse.json();

        expect(pausedResponse['status']).toBe(409);

        expect(pausedJson['error']).toBe('content_writes_paused');

        expect(pausedJson['reason']).toBe(pausedState['reason']);

        return;
      });
    }
  }

  it('keeps reads and token writes working while content writes are paused', async () => {
    const harness: Tests_Worker_AppApiV2Contract_V2ContractMatrix_KeepsReadsAndTokenWritesWorkingWhileContentWritesArePaused_Harness = await seedDatabaseWorker();
    const statuses: Tests_Worker_AppApiV2Contract_V2ContractMatrix_KeepsReadsAndTokenWritesWorkingWhileContentWritesArePaused_Statuses = [];

    harness['content']['sqlite'].prepare('INSERT INTO meta (key, value) VALUES (?, ?)').run('content_writes_paused', 'disable');

    harness['auth']['sqlite'].prepare('INSERT INTO meta (key, value) VALUES (?, ?)').run('restore_pending', '{"id":"restore-1"}');

    for (const route of contractRoutes.filter((contractRoute) => contractRoute['contentWrite'] === false)) {
      statuses.push((await harness.request(route['path'], routeInit(route, basicAuth('admin-phone', databaseKeys['admin']))))['status']);
    }

    expect(statuses).toEqual(contractRoutes.filter((contractRoute) => contractRoute['contentWrite'] === false).map((contractRoute) => contractRoute['success']));

    return;
  });

  return;
});

describe('v2 never returns secrets', () => {
  afterEach(() => {
    vi.unstubAllGlobals();

    vi.restoreAllMocks();

    resetNotificationRateLimits();

    resetSignInBlocks();

    return;
  });

  it('database mode never returns keys, hashes, the pepper, the terminal key, or tracker secrets', async () => {
    const harness: Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_Harness = await seedDatabaseWorker();
    const forbiddenValues: Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_ForbiddenValues = [
      'test-pepper',
      await hashAccessKey('test-pepper', 'bsl-pepper-check'),
      ...Object.values(trackerSecrets),
      ...Object.values(databaseKeys),
      ...(await Promise.all(Object.values(databaseKeys).map(async (key) => hashAccessKey('test-pepper', key)))),
    ];
    const outputs: Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_Outputs = [];
    const statuses: Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_Statuses = [];
    const expectedStatuses: Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_ExpectedStatuses = [];

    // Every route, as every role, each on its own Worker so deletes really delete; then failed sign-ins and v1.
    for (const route of contractRoutes) {
      for (const role of [
        'viewer',
        'editor',
        'admin',
      ] as const) {
        const sweepHarness: Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_SweepHarness = await seedDatabaseWorker();
        const response: Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_Response = await sweepHarness.request(route['path'], routeInit(route, basicAuth(`${role}-phone`, databaseKeys[role])));

        statuses.push(`${route['method']} ${route['path']} as ${role}: ${String(response['status'])}`);

        expectedStatuses.push(`${route['method']} ${route['path']} as ${role}: ${String((route['roles'].includes(role) === true) ? route['success'] : 403)}`);

        outputs.push([
          JSON.stringify([...response['headers'].entries()]),
          await response.text(),
        ].join('\n'));
      }

      const rejected: Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_Rejected = await harness.request(route['path'], routeInit(route, basicAuth('admin-phone', databaseKeys['viewer'])));

      outputs.push([
        JSON.stringify([...rejected['headers'].entries()]),
        await rejected.text(),
      ].join('\n'));
    }

    const v1Response: Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_V1Response = await harness.request('/__bsl/links', { headers: { Authorization: basicAuth('admin-phone', databaseKeys['admin']) } });

    outputs.push([
      JSON.stringify([...v1Response['headers'].entries()]),
      await v1Response.text(),
    ].join('\n'));

    expect(statuses).toEqual(expectedStatuses);

    for (const output of outputs) {
      for (const forbiddenValue of forbiddenValues) {
        expect(output).not.toContain(forbiddenValue);
      }
    }

    // Secret tracker fields read as set, with only the last four characters as a hint.
    const trackersJson: Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_TrackersJson = await (await harness.request('/__bsl/v2/trackers', { headers: { Authorization: basicAuth('admin-phone', databaseKeys['admin']) } })).json();

    // Facebook trackers have no secret field.
    const hints: Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_Hints = trackersJson['trackers'].filter((tracker) => tracker['type'] !== 'facebook').map((tracker) => [
      tracker['name'],
      (
        tracker['api_secret']
        ?? tracker['token']
        ?? tracker['api_key']
      ),
    ]);

    expect(hints).toEqual([
      [
        'analytics',
        {
          set: true,
          hint: '…abcd',
        },
      ],
      [
        'push',
        {
          set: true,
          hint: '…wxyz',
        },
      ],
      [
        'product',
        {
          set: true,
          hint: '…9876',
        },
      ],
      [
        'proxy',
        {
          set: true,
          hint: '…5555',
        },
      ],
      [
        'plain',
        {
          set: true,
          hint: '…7777',
        },
      ],
    ]);

    // A new token's key is shown once, on its own POST answer, and never again.
    const createdJson: Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_CreatedJson = await (await harness.request('/__bsl/v2/tokens', routeInit({
      method: 'POST',
      path: '/__bsl/v2/tokens',
      body: {
        name: 'tablet',
        role: 'editor',
      },
      roles: ['admin'],
      success: 201,
      contentWrite: false,
    }, basicAuth('admin-phone', databaseKeys['admin'])))).json();
    const createdKey: Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_CreatedKey = String(createdJson['key']);
    const createdKeyHash: Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_CreatedKeyHash = await hashAccessKey('test-pepper', createdKey);
    const createdOutputs: Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_DatabaseModeNeverReturnsKeysHashesThePepperTheTerminalKeyOrTrackerSecrets_CreatedOutputs = [
      await (await harness.request('/__bsl/v2/tokens', { headers: { Authorization: basicAuth('admin-phone', databaseKeys['admin']) } })).text(),
      await (await harness.request('/__bsl/v2/session', { headers: { Authorization: basicAuth('tablet', createdKey) } })).text(),
    ];

    expect(createdKey).toMatch(randomAccessKeyPattern);

    for (const createdOutput of createdOutputs) {
      expect(createdOutput).not.toContain(createdKey);

      expect(createdOutput).not.toContain(createdKeyHash);
    }

    return;
  });

  it('config mode never returns access keys or tracker secrets', async () => {
    const configHarness: Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_ConfigModeNeverReturnsAccessKeysOrTrackerSecrets_ConfigHarness = createConfigHarness(configModeConfig);
    const outputs: Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_ConfigModeNeverReturnsAccessKeysOrTrackerSecrets_Outputs = [];

    for (const route of contractRoutes) {
      const response: Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_ConfigModeNeverReturnsAccessKeysOrTrackerSecrets_Response = await configHarness.request(route['path'], routeInit(route, basicAuth('config-phone', configKey)));

      outputs.push([
        JSON.stringify([...response['headers'].entries()]),
        await response.text(),
      ].join('\n'));
    }

    const v1Response: Tests_Worker_AppApiV2Contract_V2NeverReturnsSecrets_ConfigModeNeverReturnsAccessKeysOrTrackerSecrets_V1Response = await configHarness.request('/__bsl/links', { headers: { Authorization: basicAuth('config-phone', configKey) } });

    outputs.push([
      JSON.stringify([...v1Response['headers'].entries()]),
      await v1Response.text(),
    ].join('\n'));

    for (const output of outputs) {
      expect(output).not.toContain(configKey);

      expect(output).not.toContain(trackerSecrets['ga4']);
    }

    return;
  });

  return;
});

describe('v2 binding errors', () => {
  afterEach(() => {
    vi.unstubAllGlobals();

    vi.restoreAllMocks();

    resetNotificationRateLimits();

    resetSignInBlocks();

    return;
  });

  for (const missingBinding of [
    'BSL_DB',
    'BSL_AUTH_DB',
    'BSL_TOKEN_PEPPER',
  ] as const) {
    for (const route of contractRoutes) {
      // The session is the auth-only probe, so it alone still answers without the content database (see the safety tests).
      if (missingBinding === 'BSL_DB' && route['path'] === '/__bsl/v2/session') {
        continue;
      }

      it(`without ${missingBinding}: ${route['method']} ${route['path']} answers 500 configuration_error`, async () => {
        const harness: Tests_Worker_AppApiV2Contract_V2BindingErrors_Harness = await seedDatabaseWorker();
        const env: Tests_Worker_AppApiV2Contract_V2BindingErrors_Env = { ...harness['env'] };

        Reflect.deleteProperty(env, missingBinding);

        const response: Tests_Worker_AppApiV2Contract_V2BindingErrors_Response = await harness['worker'].fetch(new Request(`https://go.example.com${route['path']}`, routeInit(route, basicAuth('admin-phone', databaseKeys['admin']))), env, harness['recorder']['ctx']);
        const json: Tests_Worker_AppApiV2Contract_V2BindingErrors_Json = await response.json();

        expect(response['status']).toBe(500);

        expect(json['status']).toBe('error');

        expect(json['error']).toBe('configuration_error');

        expect(response['headers'].get('Cache-Control')).toBe('private, no-store');

        return;
      });
    }
  }

  return;
});

describe('v2 interleaved writes', () => {
  afterEach(() => {
    vi.unstubAllGlobals();

    vi.restoreAllMocks();

    resetNotificationRateLimits();

    resetSignInBlocks();

    return;
  });

  // Each change lands after the Worker read the row or signed the caller in, and before its write.
  const interleavings: Tests_Worker_AppApiV2Contract_V2InterleavedWrites_Interleavings = [
    {
      label: 'another device saves the link',
      method: 'PATCH',
      path: '/__bsl/v2/links/link1',
      body: { redirect_url: 'https://example.com/changed' },
      ifMatch: 'etag-link1',
      database: 'content',
      fragment: 'UPDATE OR IGNORE links',
      sql: 'UPDATE links SET etag = \'etag-other\' WHERE id = \'link1\'',
      status: 412,
      error: 'precondition_failed',
    },
    {
      label: 'a restore finishes',
      method: 'PATCH',
      path: '/__bsl/v2/links/link1',
      body: { redirect_url: 'https://example.com/changed' },
      ifMatch: 'etag-link1',
      database: 'content',
      fragment: 'UPDATE OR IGNORE links',
      sql: 'INSERT INTO meta (key, value) VALUES (\'restore_generation\', \'restore-9\')',
      status: 412,
      error: 'precondition_failed',
    },
    {
      label: 'content writes pause',
      method: 'PATCH',
      path: '/__bsl/v2/links/link1',
      body: { redirect_url: 'https://example.com/changed' },
      ifMatch: 'etag-link1',
      database: 'content',
      fragment: 'UPDATE OR IGNORE links',
      sql: 'INSERT INTO meta (key, value) VALUES (\'content_writes_paused\', \'disable\')',
      status: 409,
      error: 'content_writes_paused',
    },
    {
      label: 'another device deletes the link',
      method: 'DELETE',
      path: '/__bsl/v2/links/link1',
      ifMatch: 'etag-link1',
      database: 'content',
      fragment: 'DELETE FROM links',
      sql: 'DELETE FROM links WHERE id = \'link1\'',
      status: 404,
      error: 'not_found',
    },
    {
      label: 'a restore finishes',
      method: 'PATCH',
      path: '/__bsl/v2/trackers/tracker1',
      body: { measurement_id: 'G-CHANGED' },
      ifMatch: 'etag-tracker1',
      database: 'content',
      fragment: 'UPDATE OR IGNORE trackers',
      sql: 'INSERT INTO meta (key, value) VALUES (\'restore_generation\', \'restore-9\')',
      status: 412,
      error: 'precondition_failed',
    },
    {
      label: 'a cli command takes the lock',
      method: 'POST',
      path: '/__bsl/v2/tokens',
      body: {
        name: 'new-phone',
        role: 'viewer',
      },
      database: 'auth',
      fragment: 'INSERT INTO tokens',
      sql: 'INSERT INTO locks (name, operation_id, expires_at) VALUES (\'worker\', \'operation-1\', unixepoch() + 900)',
      status: 409,
      error: 'locked',
    },
    {
      label: 'the caller is revoked',
      method: 'POST',
      path: '/__bsl/v2/tokens',
      body: {
        name: 'new-phone',
        role: 'viewer',
      },
      database: 'auth',
      fragment: 'INSERT INTO tokens',
      sql: 'UPDATE tokens SET revoked_at = 1 WHERE id = \'token-admin\'',
      status: 403,
      error: 'forbidden_role',
    },
    {
      label: 'the pepper is rotated',
      method: 'POST',
      path: '/__bsl/v2/tokens',
      body: {
        name: 'new-phone',
        role: 'viewer',
      },
      database: 'auth',
      fragment: 'INSERT INTO tokens',
      sql: 'UPDATE meta SET value = \'pepper-check-after-rotation\' WHERE key = \'pepper_check\'',
      status: 409,
      error: 'locked',
    },
    {
      label: 'a cli command takes the lock',
      method: 'DELETE',
      path: '/__bsl/v2/tokens/token-spare',
      database: 'auth',
      fragment: 'UPDATE tokens SET revoked_at',
      sql: 'INSERT INTO locks (name, operation_id, expires_at) VALUES (\'worker\', \'operation-1\', unixepoch() + 900)',
      status: 409,
      error: 'locked',
    },
  ];

  for (const interleaving of interleavings) {
    it(`${interleaving['method']} ${interleaving['path']} when ${interleaving['label']} mid-request answers ${String(interleaving['status'])} ${interleaving['error']}`, async () => {
      const harness: Tests_Worker_AppApiV2Contract_V2InterleavedWrites_Harness = await seedDatabaseWorker();

      interleave(harness[interleaving['database']], interleaving['fragment'], () => {
        harness[interleaving['database']]['sqlite'].exec(interleaving['sql']);

        return;
      });

      const response: Tests_Worker_AppApiV2Contract_V2InterleavedWrites_Response = await harness.request(interleaving['path'], routeInit({
        method: interleaving['method'],
        path: interleaving['path'],
        body: interleaving['body'],
        ifMatch: interleaving['ifMatch'],
        roles: ['admin'],
        success: interleaving['status'],
        contentWrite: false,
      }, basicAuth('admin-phone', databaseKeys['admin'])));
      const json: Tests_Worker_AppApiV2Contract_V2InterleavedWrites_Json = await response.json();

      expect(response['status']).toBe(interleaving['status']);

      expect(json['error']).toBe(interleaving['error']);

      // A refused token write never shows a key.
      expect(Reflect.has(json, 'key')).toBe(false);

      return;
    });
  }

  return;
});
