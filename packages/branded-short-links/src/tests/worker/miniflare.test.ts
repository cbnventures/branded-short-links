import { createHmac } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  afterAll, beforeAll, describe, expect, it,
} from 'vitest';

import { generateAccessKey } from '../../cli/commands/access.js';

import type {
  Tests_Worker_Miniflare_CurrentWorker_Returns,
  Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ActiveKey,
  Tests_Worker_Miniflare_DatabaseModeOnMiniflare_AdminKey,
  Tests_Worker_Miniflare_DatabaseModeOnMiniflare_AnswersTheV1ErrorsTheOldAppsExpect_ErrorJsons,
  Tests_Worker_Miniflare_DatabaseModeOnMiniflare_AnswersTheV1ErrorsTheOldAppsExpect_HeadResponse,
  Tests_Worker_Miniflare_DatabaseModeOnMiniflare_AnswersTheV1ErrorsTheOldAppsExpect_PostResponse,
  Tests_Worker_Miniflare_DatabaseModeOnMiniflare_AnswersTheV1ErrorsTheOldAppsExpect_RejectedResponses,
  Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ApplyD1MigrationsToSeparateDatabases_AuthTables,
  Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ApplyD1MigrationsToSeparateDatabases_ContentTables,
  Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ApplyD1MigrationsToSeparateDatabases_Env,
  Tests_Worker_Miniflare_DatabaseModeOnMiniflare_EntryPath,
  Tests_Worker_Miniflare_DatabaseModeOnMiniflare_Env,
  Tests_Worker_Miniflare_DatabaseModeOnMiniflare_IsolatedEnv,
  Tests_Worker_Miniflare_DatabaseModeOnMiniflare_LegacyKey,
  Tests_Worker_Miniflare_DatabaseModeOnMiniflare_PreviousEnv,
  Tests_Worker_Miniflare_DatabaseModeOnMiniflare_PrunesOldClickCountsOnTheCronOnlyWhileTheMarkersMatch_Env,
  Tests_Worker_Miniflare_DatabaseModeOnMiniflare_PrunesOldClickCountsOnTheCronOnlyWhileTheMarkersMatch_OldDayCounts,
  Tests_Worker_Miniflare_DatabaseModeOnMiniflare_RedirectsFromD1AndCountsOnlyGetRequests_Clicks,
  Tests_Worker_Miniflare_DatabaseModeOnMiniflare_RedirectsFromD1AndCountsOnlyGetRequests_Env,
  Tests_Worker_Miniflare_DatabaseModeOnMiniflare_RedirectsFromD1AndCountsOnlyGetRequests_GetResponse,
  Tests_Worker_Miniflare_DatabaseModeOnMiniflare_RedirectsFromD1AndCountsOnlyGetRequests_HeadResponse,
  Tests_Worker_Miniflare_DatabaseModeOnMiniflare_Returns404WhenNoTokenIsActive_Env,
  Tests_Worker_Miniflare_DatabaseModeOnMiniflare_Returns404WhenNoTokenIsActive_Response,
  Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ServesTheV1LinksApiFromD1_Json,
  Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ServesTheV1LinksApiFromD1_Response,
  Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ServesTheV2ApiFromD1_AdminAuthorization,
  Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ServesTheV2ApiFromD1_Changed,
  Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ServesTheV2ApiFromD1_Created,
  Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ServesTheV2ApiFromD1_CreatedJson,
  Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ServesTheV2ApiFromD1_Redirect,
  Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ServesTheV2ApiFromD1_SessionJson,
  Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ServesTheV2ApiFromD1_ViewerPost,
  Tests_Worker_Miniflare_DatabaseModeOnMiniflare_Wrangler,
  Tests_Worker_Miniflare_HarnessWorker,
  Tests_Worker_Miniflare_HashKey_Key,
  Tests_Worker_Miniflare_HashKey_Returns,
  Tests_Worker_Miniflare_IsShippedTable_Name,
  Tests_Worker_Miniflare_IsShippedTable_Returns,
  Tests_Worker_Miniflare_PackageDir,
  Tests_Worker_Miniflare_Pepper,
  Tests_Worker_Miniflare_ReadNewClicks_AttemptsLeft,
  Tests_Worker_Miniflare_ReadNewClicks_Clicks,
  Tests_Worker_Miniflare_ReadNewClicks_Database,
  Tests_Worker_Miniflare_ReadNewClicks_Returns,
  Tests_Worker_Miniflare_ReadNewClicks_Row,
  Tests_Worker_Miniflare_Server,
  Tests_Worker_Miniflare_TempDir,
  Tests_Worker_Miniflare_WorkerConfig,
} from '../../types/tests/worker/miniflare.test.d.ts';

// Runs the real Worker bundle in workerd with real local D1, through Wrangler's test harness, on a localhost port.
const packageDir: Tests_Worker_Miniflare_PackageDir = fileURLToPath(new URL('../../../', import.meta.url)['href']);

const pepper: Tests_Worker_Miniflare_Pepper = 'miniflare-pepper';

const workerConfig: Tests_Worker_Miniflare_WorkerConfig = {
  settings: {
    worker_name: 'test-worker',
    base_domain: 'go.example.com',
    show_response_output: false,
    mode: 'database',
  },
  notifiers: [],
};

let tempDir: Tests_Worker_Miniflare_TempDir = undefined;

let server: Tests_Worker_Miniflare_Server = undefined;

let harnessWorker: Tests_Worker_Miniflare_HarnessWorker = undefined;

function hashKey(key: Tests_Worker_Miniflare_HashKey_Key): Tests_Worker_Miniflare_HashKey_Returns {
  return createHmac('sha256', pepper).update(key).digest('hex');
}

function isShippedTable(name: Tests_Worker_Miniflare_IsShippedTable_Name): Tests_Worker_Miniflare_IsShippedTable_Returns {
  // D1 adds its own tables (_cf_*, d1_migrations, sqlite_*); only the shipped schema is compared.
  return (
    name.startsWith('_') === false
    && name.startsWith('d1_') === false
    && name.startsWith('sqlite_') === false
  );
}

async function readNewClicks(database: Tests_Worker_Miniflare_ReadNewClicks_Database, attemptsLeft: Tests_Worker_Miniflare_ReadNewClicks_AttemptsLeft): Tests_Worker_Miniflare_ReadNewClicks_Returns {
  const row: Tests_Worker_Miniflare_ReadNewClicks_Row = await database.prepare('SELECT COALESCE(SUM(clicks), 0) AS clicks FROM click_counts WHERE day <> \'2020-01-01\'').first();
  const clicks: Tests_Worker_Miniflare_ReadNewClicks_Clicks = Number((row === null) ? 0 : row['clicks']);

  // A GET flushes in waitUntil after the response, so the count is polled briefly.
  if (clicks > 0 || attemptsLeft <= 1) {
    return clicks;
  }

  await new Promise((resolvePromise) => {
    setTimeout(resolvePromise, 100);

    return;
  });

  return readNewClicks(database, attemptsLeft - 1);
}

function currentWorker(): Tests_Worker_Miniflare_CurrentWorker_Returns {
  if (harnessWorker === undefined) {
    throw new Error('The Wrangler test harness did not start.');
  }

  return harnessWorker;
}

describe('database mode on miniflare', () => {
  const activeKey: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ActiveKey = generateAccessKey();
  const legacyKey: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_LegacyKey = 'abandon-ability-able-about-above';
  const adminKey: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_AdminKey = generateAccessKey();
  const previousEnv: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_PreviousEnv = new Map();

  beforeAll(async () => {
    tempDir = mkdtempSync(join(tmpdir(), 'bsl-miniflare-'));

    const entryPath: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_EntryPath = join(tempDir, 'entry.ts');

    // The entry mirrors a deployed Worker: the real createWorker with a Database-mode config bundled in.
    writeFileSync(entryPath, [
      `import { createWorker } from ${JSON.stringify(join(packageDir, 'src', 'worker', 'index.ts'))};`,
      `export default createWorker(${JSON.stringify(workerConfig)});`,
      '',
    ].join('\n'));

    // Every place Wrangler keeps state (home, config, cache, registry, logs) points into the temporary directory.
    const isolatedEnv: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_IsolatedEnv = {
      HOME: join(tempDir, 'home'),
      XDG_CONFIG_HOME: join(tempDir, 'config'),
      XDG_CACHE_HOME: join(tempDir, 'cache'),
      WRANGLER_CACHE_DIR: join(tempDir, 'cache', 'wrangler'),
      WRANGLER_LOG_PATH: join(tempDir, 'logs'),
      WRANGLER_REGISTRY_PATH: join(tempDir, 'registry'),
      WRANGLER_SEND_ERROR_REPORTS: 'false',
      WRANGLER_SEND_METRICS: 'false',
      WRANGLER_WRITE_LOGS: 'false',
    };

    Object.keys(isolatedEnv).forEach((name) => {
      previousEnv.set(name, process.env[name]);

      Reflect.set(process.env, name, Reflect.get(isolatedEnv, name));

      return;
    });

    // Imported only now, so Wrangler reads the paths above when it starts.
    const wrangler: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_Wrangler = await import('wrangler');

    server = wrangler.createTestHarness({
      root: tempDir,
      workers: [{
        config: {
          name: 'test-worker',
          main: entryPath,
          compatibility_date: '2026-01-01',
          compatibility_flags: ['nodejs_compat'],
          d1_databases: [
            {
              binding: 'BSL_DB',
              database_name: 'content',
              database_id: 'content',
              migrations_dir: join(packageDir, 'migrations', 'content'),
            },
            {
              binding: 'BSL_AUTH_DB',
              database_name: 'auth',
              database_id: 'auth',
              migrations_dir: join(packageDir, 'migrations', 'auth'),
            },
          ],
          vars: { BSL_TOKEN_PEPPER: pepper },
        },
      }],
    });

    await server.listen();

    harnessWorker = server.getWorker();

    await harnessWorker.applyD1Migrations('BSL_DB');

    await harnessWorker.applyD1Migrations('BSL_AUTH_DB');

    const env: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_Env = await harnessWorker.getEnv();

    await env['BSL_DB'].batch([
      env['BSL_DB'].prepare('INSERT INTO meta (key, value) VALUES (\'bsl_role\', \'content\'), (\'bsl_worker\', \'test-worker\')'),
      env['BSL_DB'].prepare('INSERT INTO links (id, shortcode, redirect_url, http_response, created_at, updated_at, etag) VALUES (\'link-gh\', \'/gh\', \'https://github.com/example\', 302, 0, 0, \'etag-gh\')'),
      env['BSL_DB'].prepare('INSERT INTO click_counts (link_id, day, clicks) VALUES (\'link-gh\', \'2020-01-01\', 5)'),
    ]);

    await env['BSL_AUTH_DB'].batch([
      env['BSL_AUTH_DB'].prepare('INSERT INTO meta (key, value) VALUES (\'bsl_role\', \'auth\'), (\'bsl_worker\', \'test-worker\')'),
      env['BSL_AUTH_DB'].prepare('INSERT INTO tokens (id, name, role, key_hash, created_at) VALUES (\'token-new\', \'mobile\', \'viewer\', ?1, 0)').bind(hashKey(activeKey)),
      env['BSL_AUTH_DB'].prepare('INSERT INTO tokens (id, name, role, key_hash, created_at) VALUES (\'token-admin\', \'laptop\', \'admin\', ?1, 0)').bind(hashKey(adminKey)),
      env['BSL_AUTH_DB'].prepare('INSERT INTO tokens (id, name, role, key_hash, created_at, revoked_at, replaced_by) VALUES (\'token-legacy\', \'mobile\', \'viewer\', ?1, 0, ?2, \'token-new\')').bind(hashKey(legacyKey), Date.now() - 86400000),
    ]);

    return;
  }, 120000);

  afterAll(async () => {
    if (server !== undefined) {
      await server.close();
    }

    if (tempDir !== undefined) {
      rmSync(tempDir, {
        recursive: true,
        force: true,
      });
    }

    // Wrangler still logs while the process exits, after this hook, so disk logging stays off until then.
    previousEnv.delete('WRANGLER_WRITE_LOGS');

    previousEnv.forEach((value, name) => {
      if (value === undefined) {
        Reflect.deleteProperty(process.env, name);
      } else {
        Reflect.set(process.env, name, value);
      }

      return;
    });

    return;
  });

  it('apply d1 migrations to separate databases', async () => {
    const env: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ApplyD1MigrationsToSeparateDatabases_Env = await currentWorker().getEnv();
    const contentTables: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ApplyD1MigrationsToSeparateDatabases_ContentTables = (await env['BSL_DB'].prepare('SELECT name FROM sqlite_master WHERE type = \'table\' ORDER BY name').all())['results'].map((table) => String(table['name']));
    const authTables: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ApplyD1MigrationsToSeparateDatabases_AuthTables = (await env['BSL_AUTH_DB'].prepare('SELECT name FROM sqlite_master WHERE type = \'table\' ORDER BY name').all())['results'].map((table) => String(table['name']));

    expect(contentTables.filter(isShippedTable)).toEqual([
      'click_counts',
      'links',
      'meta',
      'settings',
      'trackers',
    ]);

    expect(authTables.filter(isShippedTable)).toEqual([
      'locks',
      'meta',
      'tokens',
    ]);

    return;
  });

  it('redirects from d1 and counts only get requests', async () => {
    const headResponse: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_RedirectsFromD1AndCountsOnlyGetRequests_HeadResponse = await currentWorker().fetch('https://go.example.com/gh', {
      method: 'HEAD',
      redirect: 'manual',
    });
    const getResponse: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_RedirectsFromD1AndCountsOnlyGetRequests_GetResponse = await currentWorker().fetch('https://go.example.com/gh', { redirect: 'manual' });
    const env: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_RedirectsFromD1AndCountsOnlyGetRequests_Env = await currentWorker().getEnv();
    const clicks: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_RedirectsFromD1AndCountsOnlyGetRequests_Clicks = await readNewClicks(env['BSL_DB'], 50);

    expect(headResponse['status']).toBe(302);

    expect(getResponse['status']).toBe(302);

    expect(getResponse['headers'].get('Location')).toBe('https://github.com/example');

    expect(clicks).toBe(1);

    return;
  });

  it('serves the v1 links api from d1', async () => {
    const response: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ServesTheV1LinksApiFromD1_Response = await currentWorker().fetch('https://go.example.com/__bsl/links', {
      headers: { Authorization: `Basic ${btoa(`  Mobile :${activeKey}`)}` },
    });
    const json: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ServesTheV1LinksApiFromD1_Json = await response.json();

    expect(response['status']).toBe(200);

    expect(response['headers'].get('Cache-Control')).toBe('private, no-store');

    expect(json).toEqual({
      api_version: 1,
      deployment: {
        name: 'test-worker',
        base_url: 'https://go.example.com',
        fallback_url: null,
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

    return;
  });

  it('answers the v1 errors the old apps expect', async () => {
    const rejectedResponses: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_AnswersTheV1ErrorsTheOldAppsExpect_RejectedResponses = [
      await currentWorker().fetch('https://go.example.com/__bsl/links', { headers: { Authorization: `Basic ${btoa(`mobile:${generateAccessKey()}`)}` } }),
      await currentWorker().fetch('https://go.example.com/__bsl/links', { headers: { Authorization: `Basic ${btoa(`mobile:${legacyKey}`)}` } }),
    ];
    const errorJsons: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_AnswersTheV1ErrorsTheOldAppsExpect_ErrorJsons = await Promise.all(rejectedResponses.map(async (response) => response.json())) as Tests_Worker_Miniflare_DatabaseModeOnMiniflare_AnswersTheV1ErrorsTheOldAppsExpect_ErrorJsons;
    const postResponse: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_AnswersTheV1ErrorsTheOldAppsExpect_PostResponse = await currentWorker().fetch('https://go.example.com/__bsl/links', { method: 'POST' });
    const headResponse: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_AnswersTheV1ErrorsTheOldAppsExpect_HeadResponse = await currentWorker().fetch('https://go.example.com/__bsl/links', {
      method: 'HEAD',
      headers: { Authorization: `Basic ${btoa(`mobile:${activeKey}`)}` },
    });

    expect(rejectedResponses.map((response) => response['status'])).toEqual([
      401,
      401,
    ]);

    expect(rejectedResponses.map((response) => response['headers'].get('WWW-Authenticate'))).toEqual([
      'Basic realm="Branded Short Links", charset="UTF-8"',
      'Basic realm="Branded Short Links", charset="UTF-8"',
    ]);

    expect(errorJsons.map((errorJson) => errorJson['reason'])).toEqual([
      'invalid_credentials',
      'key_changed',
    ]);

    expect(postResponse['status']).toBe(405);

    expect(postResponse['headers'].get('Allow')).toBe('GET, HEAD');

    expect(headResponse['status']).toBe(200);

    expect(await headResponse.text()).toBe('');

    return;
  });

  it('serves the v2 api from d1', async () => {
    const adminAuthorization: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ServesTheV2ApiFromD1_AdminAuthorization = `Basic ${btoa(`laptop:${adminKey}`)}`;
    const sessionJson: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ServesTheV2ApiFromD1_SessionJson = await (await currentWorker().fetch('https://go.example.com/__bsl/v2/session', { headers: { Authorization: adminAuthorization } })).json() as Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ServesTheV2ApiFromD1_SessionJson;
    const created: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ServesTheV2ApiFromD1_Created = await currentWorker().fetch('https://go.example.com/__bsl/v2/links', {
      method: 'POST',
      headers: {
        'Authorization': adminAuthorization,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        shortcode: '/docs',
        redirect_url: 'https://example.com/docs',
        http_response: 301,
      }),
    });
    const createdJson: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ServesTheV2ApiFromD1_CreatedJson = await created.json() as Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ServesTheV2ApiFromD1_CreatedJson;
    const changed: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ServesTheV2ApiFromD1_Changed = await currentWorker().fetch(`https://go.example.com/__bsl/v2/links/${createdJson['link']['id']}`, {
      method: 'PATCH',
      headers: {
        'Authorization': adminAuthorization,
        'Content-Type': 'application/json',
        'If-Match': `"${createdJson['link']['etag']}"`,
      },
      body: JSON.stringify({ redirect_url: 'https://example.com/changed' }),
    });
    const redirect: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ServesTheV2ApiFromD1_Redirect = await currentWorker().fetch('https://go.example.com/docs', { redirect: 'manual' });
    const viewerPost: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_ServesTheV2ApiFromD1_ViewerPost = await currentWorker().fetch('https://go.example.com/__bsl/v2/links', {
      method: 'POST',
      headers: { Authorization: `Basic ${btoa(`mobile:${activeKey}`)}` },
      body: '{}',
    });

    expect(sessionJson['role']).toBe('admin');

    expect(created['status']).toBe(201);

    expect(changed['status']).toBe(200);

    expect(redirect['headers'].get('Location')).toBe('https://example.com/changed');

    // A Viewer is refused before the content database is read.
    expect(viewerPost['status']).toBe(403);

    return;
  });

  it('prunes old click counts on the cron only while the markers match', async () => {
    const env: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_PrunesOldClickCountsOnTheCronOnlyWhileTheMarkersMatch_Env = await currentWorker().getEnv();
    const oldDayCounts: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_PrunesOldClickCountsOnTheCronOnlyWhileTheMarkersMatch_OldDayCounts = [];

    await env['BSL_DB'].prepare('UPDATE meta SET value = \'another-worker\' WHERE key = \'bsl_worker\'').run();

    await currentWorker().scheduled({
      cron: '0 3 * * *',
      scheduledTime: new Date(),
    });

    oldDayCounts.push((await env['BSL_DB'].prepare('SELECT day FROM click_counts WHERE day = \'2020-01-01\'').all())['results']['length']);

    await env['BSL_DB'].prepare('UPDATE meta SET value = \'test-worker\' WHERE key = \'bsl_worker\'').run();

    await currentWorker().scheduled({
      cron: '0 3 * * *',
      scheduledTime: new Date(),
    });

    oldDayCounts.push((await env['BSL_DB'].prepare('SELECT day FROM click_counts WHERE day = \'2020-01-01\'').all())['results']['length']);

    expect(oldDayCounts).toEqual([
      1,
      0,
    ]);

    return;
  });

  it('returns 404 when no token is active', async () => {
    const env: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_Returns404WhenNoTokenIsActive_Env = await currentWorker().getEnv();

    await env['BSL_AUTH_DB'].prepare('UPDATE tokens SET revoked_at = ?1 WHERE revoked_at IS NULL').bind(Date.now()).run();

    const response: Tests_Worker_Miniflare_DatabaseModeOnMiniflare_Returns404WhenNoTokenIsActive_Response = await currentWorker().fetch('https://go.example.com/__bsl/links', {
      headers: { Authorization: `Basic ${btoa(`mobile:${activeKey}`)}` },
    });

    expect(response['status']).toBe(404);

    return;
  });

  return;
});
