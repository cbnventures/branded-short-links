import { describe, expect, it } from 'vitest';

import {
  contentWriteFence,
  flushClickCounts,
  hasRequiredSchema,
  isOwnedDatabase,
  parseSettingRows,
  parseTrackerRows,
  prepareSettingWrite,
  runFencedContentWrite,
} from '../../worker/database.js';
import { createLocalD1, insertLink } from './local-d1.js';

import type {
  Tests_Worker_Database_FlushClickCounts_AddsClicksOnlyForLinksThatStillExist_Content,
  Tests_Worker_Database_FlushClickCounts_AddsClicksOnlyForLinksThatStillExist_Rows,
  Tests_Worker_Database_HasRequiredSchema_NeedsSchemaVersion1OrLater_Results,
  Tests_Worker_Database_IsOwnedDatabase_ChecksOnlyTheRoleAndWorkerMarkers_Meta,
  Tests_Worker_Database_Migrations_CreateSeparateContentAndAuthSchemas_Auth,
  Tests_Worker_Database_Migrations_CreateSeparateContentAndAuthSchemas_AuthTables,
  Tests_Worker_Database_Migrations_CreateSeparateContentAndAuthSchemas_Content,
  Tests_Worker_Database_Migrations_CreateSeparateContentAndAuthSchemas_ContentTables,
  Tests_Worker_Database_Migrations_KeepAKeyHintOnlyWhileTheKeyItCameFromIsStored_Auth,
  Tests_Worker_Database_Migrations_KeepAKeyHintOnlyWhileTheKeyItCameFromIsStored_ReadHintSql,
  Tests_Worker_Database_Migrations_KeepTokenNamesUniqueAmongActiveTokensOnly_Auth,
  Tests_Worker_Database_Migrations_KeepTokenNamesUniqueAmongActiveTokensOnly_InsertToken,
  Tests_Worker_Database_Migrations_RejectUnknownSettingKeys_Content,
  Tests_Worker_Database_ParseSettingRows_ReadsValidatedSettingsWithDefaults_Results,
  Tests_Worker_Database_ParseTrackerRows_SkipsRowsThatFailTheTrackerSchema_Trackers,
  Tests_Worker_Database_RunFencedContentWrite_AppliesWritesWhenNothingIsPaused_Content,
  Tests_Worker_Database_RunFencedContentWrite_AppliesWritesWhenNothingIsPaused_Result,
  Tests_Worker_Database_RunFencedContentWrite_ClassifiesANoOpFromThePausedFlagReadInTheSameBatch_Content,
  Tests_Worker_Database_RunFencedContentWrite_ClassifiesANoOpFromThePausedFlagReadInTheSameBatch_Opaque,
  Tests_Worker_Database_RunFencedContentWrite_ClassifiesANoOpFromThePausedFlagReadInTheSameBatch_PausingBinding,
  Tests_Worker_Database_RunFencedContentWrite_ClassifiesANoOpFromThePausedFlagReadInTheSameBatch_Result,
  Tests_Worker_Database_RunFencedContentWrite_ClassifiesANoOpFromThePausedFlagReadInTheSameBatch_Results,
  Tests_Worker_Database_RunFencedContentWrite_RefusesWritesWhileARestoreIsPendingInTheAuthDatabase_Content,
  Tests_Worker_Database_RunFencedContentWrite_RefusesWritesWhileARestoreIsPendingInTheAuthDatabase_Result,
  Tests_Worker_Database_RunFencedContentWrite_ReportsPausedWithTheFlagReasonWhenTheFenceBlocksAWrite_Content,
  Tests_Worker_Database_RunFencedContentWrite_ReportsPausedWithTheFlagReasonWhenTheFenceBlocksAWrite_Result,
  Tests_Worker_Database_RunFencedContentWrite_ReportsPausedWithTheFlagReasonWhenTheFenceBlocksAWrite_Rows,
  Tests_Worker_Database_RunFencedContentWrite_ReportsUnchangedWhenAFencedWriteMatchesNoRow_Content,
  Tests_Worker_Database_RunFencedContentWrite_ReportsUnchangedWhenAFencedWriteMatchesNoRow_Result,
} from '../../types/tests/worker/database.test.d.ts';

describe('migrations', () => {
  it('create separate content and auth schemas', () => {
    const content: Tests_Worker_Database_Migrations_CreateSeparateContentAndAuthSchemas_Content = createLocalD1('content');
    const auth: Tests_Worker_Database_Migrations_CreateSeparateContentAndAuthSchemas_Auth = createLocalD1('auth');
    const contentTables: Tests_Worker_Database_Migrations_CreateSeparateContentAndAuthSchemas_ContentTables = content['sqlite'].prepare('SELECT name FROM sqlite_master WHERE type = \'table\' ORDER BY name').all();
    const authTables: Tests_Worker_Database_Migrations_CreateSeparateContentAndAuthSchemas_AuthTables = auth['sqlite'].prepare('SELECT name FROM sqlite_master WHERE type = \'table\' ORDER BY name').all();

    expect(contentTables.map((row) => row['name'])).toEqual([
      'click_counts',
      'links',
      'meta',
      'settings',
      'trackers',
    ]);

    expect(authTables.map((row) => row['name'])).toEqual([
      'locks',
      'meta',
      'tokens',
    ]);

    expect(content['sqlite'].prepare('SELECT value FROM meta WHERE key = ?').all('schema_version')).toEqual([{ value: '1' }]);

    // Auth migration 3 keeps the last 4 characters of each key, so the auth database is at version 3.
    expect(auth['sqlite'].prepare('SELECT value FROM meta WHERE key = ?').all('schema_version')).toEqual([{ value: '3' }]);

    return;
  });

  it('keep token names unique among active tokens only', () => {
    const auth: Tests_Worker_Database_Migrations_KeepTokenNamesUniqueAmongActiveTokensOnly_Auth = createLocalD1('auth');
    const insertToken: Tests_Worker_Database_Migrations_KeepTokenNamesUniqueAmongActiveTokensOnly_InsertToken = auth['sqlite'].prepare('INSERT INTO tokens (id, name, role, key_hash, created_at, revoked_at) VALUES (?, ?, ?, ?, 0, ?)');

    insertToken.run('revoked', 'jane-phone', 'viewer', 'a', 1);

    insertToken.run('active', 'jane-phone', 'viewer', 'b', null);

    expect(() => insertToken.run('duplicate', 'jane-phone', 'admin', 'c', null)).toThrow();

    expect(() => insertToken.run('bad-role', 'other', 'owner', 'd', null)).toThrow();

    return;
  });

  it('keep a key hint only while the key it came from is stored', () => {
    const auth: Tests_Worker_Database_Migrations_KeepAKeyHintOnlyWhileTheKeyItCameFromIsStored_Auth = createLocalD1('auth');
    const readHintSql: Tests_Worker_Database_Migrations_KeepAKeyHintOnlyWhileTheKeyItCameFromIsStored_ReadHintSql = 'SELECT key_hint FROM tokens WHERE id = ?';

    auth['sqlite'].prepare('INSERT INTO tokens (id, name, role, key_hash, created_at, key_hint) VALUES (?, ?, ?, ?, 0, ?)').run('phone', 'jane-phone', 'viewer', 'hash-1', 'abcd');

    // A writer that stores the new ending with the new hash keeps it.
    auth['sqlite'].prepare('UPDATE tokens SET key_hash = ?, key_hint = ? WHERE id = ?').run('hash-2', 'wxyz', 'phone');

    expect(auth['sqlite'].prepare(readHintSql).all('phone')).toEqual([{ key_hint: 'wxyz' }]);

    // An older writer that changes only the hash clears the ending, so a stale one is never shown.
    auth['sqlite'].prepare('UPDATE tokens SET key_hash = ? WHERE id = ?').run('hash-3', 'phone');

    expect(auth['sqlite'].prepare(readHintSql).all('phone')).toEqual([{ key_hint: null }]);

    // Other changes leave the ending alone.
    auth['sqlite'].prepare('UPDATE tokens SET key_hash = ?, key_hint = ? WHERE id = ?').run('hash-4', 'efgh', 'phone');

    auth['sqlite'].prepare('UPDATE tokens SET last_used_on = ?, role = ? WHERE id = ?').run('2026-12-23', 'editor', 'phone');

    expect(auth['sqlite'].prepare(readHintSql).all('phone')).toEqual([{ key_hint: 'efgh' }]);

    // An older writer that inserts without the column leaves no ending.
    auth['sqlite'].prepare('INSERT INTO tokens (id, name, role, key_hash, created_at) VALUES (?, ?, ?, ?, 0)').run('tablet', 'jane-tablet', 'viewer', 'hash-5');

    expect(auth['sqlite'].prepare(readHintSql).all('tablet')).toEqual([{ key_hint: null }]);

    expect(() => auth['sqlite'].prepare('UPDATE tokens SET key_hint = ? WHERE id = ?').run('abcde', 'tablet')).toThrow();

    return;
  });

  it('reject unknown setting keys', () => {
    const content: Tests_Worker_Database_Migrations_RejectUnknownSettingKeys_Content = createLocalD1('content');

    expect(() => content['sqlite'].prepare('INSERT INTO settings (key, value) VALUES (?, ?)').run('worker_name', 'x')).toThrow();

    expect(() => content['sqlite'].prepare('INSERT INTO links (id, shortcode, redirect_url, http_response, created_at, updated_at, etag) VALUES (?, ?, ?, ?, 0, 0, ?)').run('l', '/x', 'https://x.example', 200, 'e')).toThrow();

    return;
  });

  return;
});

describe('flushClickCounts', () => {
  it('adds clicks only for links that still exist', async () => {
    const content: Tests_Worker_Database_FlushClickCounts_AddsClicksOnlyForLinksThatStillExist_Content = createLocalD1('content');

    insertLink(content['sqlite'], {
      shortcode: '/gh',
      redirect_url: 'https://github.com/example',
      http_response: 302,
    });

    await flushClickCounts(content['binding'], [
      {
        linkId: 'link-/gh',
        day: '2026-12-07',
        clicks: 2,
      },
      {
        linkId: 'link-deleted',
        day: '2026-12-07',
        clicks: 5,
      },
    ]);

    await flushClickCounts(content['binding'], [{
      linkId: 'link-/gh',
      day: '2026-12-07',
      clicks: 3,
    }]);

    const rows: Tests_Worker_Database_FlushClickCounts_AddsClicksOnlyForLinksThatStillExist_Rows = content['sqlite'].prepare('SELECT link_id, day, clicks FROM click_counts').all();

    expect(rows).toEqual([{
      link_id: 'link-/gh',
      day: '2026-12-07',
      clicks: 5,
    }]);

    return;
  });

  return;
});

describe('runFencedContentWrite', () => {
  it('applies writes when nothing is paused', async () => {
    const content: Tests_Worker_Database_RunFencedContentWrite_AppliesWritesWhenNothingIsPaused_Content = createLocalD1('content');
    const result: Tests_Worker_Database_RunFencedContentWrite_AppliesWritesWhenNothingIsPaused_Result = await runFencedContentWrite(content['binding'], [prepareSettingWrite(content['binding'], 'fallback_url', 'https://example.com')], false);

    expect(result).toEqual({
      status: 'applied',
      reason: null,
    });

    expect(content['sqlite'].prepare('SELECT key, value FROM settings').all()).toEqual([{
      key: 'fallback_url',
      value: 'https://example.com',
    }]);

    return;
  });

  it('reports paused with the flag reason when the fence blocks a write', async () => {
    const content: Tests_Worker_Database_RunFencedContentWrite_ReportsPausedWithTheFlagReasonWhenTheFenceBlocksAWrite_Content = createLocalD1('content');

    content['sqlite'].prepare('INSERT INTO meta (key, value) VALUES (?, ?)').run('content_writes_paused', 'disable');

    const result: Tests_Worker_Database_RunFencedContentWrite_ReportsPausedWithTheFlagReasonWhenTheFenceBlocksAWrite_Result = await runFencedContentWrite(content['binding'], [prepareSettingWrite(content['binding'], 'root_page', 'false')], false);
    const rows: Tests_Worker_Database_RunFencedContentWrite_ReportsPausedWithTheFlagReasonWhenTheFenceBlocksAWrite_Rows = content['sqlite'].prepare('SELECT key FROM settings').all();

    expect(result).toEqual({
      status: 'paused',
      reason: 'disable',
    });

    expect(rows).toEqual([]);

    return;
  });

  it('refuses writes while a restore is pending in the auth database', async () => {
    const content: Tests_Worker_Database_RunFencedContentWrite_RefusesWritesWhileARestoreIsPendingInTheAuthDatabase_Content = createLocalD1('content');
    const result: Tests_Worker_Database_RunFencedContentWrite_RefusesWritesWhileARestoreIsPendingInTheAuthDatabase_Result = await runFencedContentWrite(content['binding'], [prepareSettingWrite(content['binding'], 'root_page', 'false')], true);

    expect(result).toEqual({
      status: 'paused',
      reason: 'restore',
    });

    expect(content['queries']).toEqual([]);

    return;
  });

  it('classifies a no op from the paused flag read in the same batch', async () => {
    const content: Tests_Worker_Database_RunFencedContentWrite_ClassifiesANoOpFromThePausedFlagReadInTheSameBatch_Content = createLocalD1('content');
    const pausingBinding: Tests_Worker_Database_RunFencedContentWrite_ClassifiesANoOpFromThePausedFlagReadInTheSameBatch_PausingBinding = {
      prepare: (sql) => content['binding'].prepare(sql),
      batch: async (statements) => {
        const results: Tests_Worker_Database_RunFencedContentWrite_ClassifiesANoOpFromThePausedFlagReadInTheSameBatch_Results = await content['binding'].batch(statements);

        // An edit pause that lands right after the batch must not change how the batch is reported.
        content['sqlite'].prepare('INSERT INTO meta (key, value) VALUES (?, ?)').run('content_writes_paused', 'disable');

        return results;
      },
    };
    const result: Tests_Worker_Database_RunFencedContentWrite_ClassifiesANoOpFromThePausedFlagReadInTheSameBatch_Result = await runFencedContentWrite(pausingBinding as Tests_Worker_Database_RunFencedContentWrite_ClassifiesANoOpFromThePausedFlagReadInTheSameBatch_Opaque as D1Database, [content['binding'].prepare(`UPDATE links SET redirect_url = ?2 WHERE id = ?1 AND ${contentWriteFence}`).bind('missing', 'https://example.com')], false);

    expect(result).toEqual({
      status: 'unchanged',
      reason: null,
    });

    return;
  });

  it('reports unchanged when a fenced write matches no row', async () => {
    const content: Tests_Worker_Database_RunFencedContentWrite_ReportsUnchangedWhenAFencedWriteMatchesNoRow_Content = createLocalD1('content');
    const result: Tests_Worker_Database_RunFencedContentWrite_ReportsUnchangedWhenAFencedWriteMatchesNoRow_Result = await runFencedContentWrite(content['binding'], [content['binding'].prepare(`UPDATE links SET redirect_url = ?2 WHERE id = ?1 AND ${contentWriteFence}`).bind('missing', 'https://example.com')], false);

    expect(result).toEqual({
      status: 'unchanged',
      reason: null,
    });

    return;
  });

  return;
});

describe('isOwnedDatabase', () => {
  it('checks only the role and worker markers', () => {
    const meta: Tests_Worker_Database_IsOwnedDatabase_ChecksOnlyTheRoleAndWorkerMarkers_Meta = [
      {
        key: 'bsl_role',
        value: 'content',
      },
      {
        key: 'bsl_worker',
        value: 'test-worker',
      },
      {
        key: 'schema_version',
        value: '1',
      },
    ];

    expect(isOwnedDatabase(meta, 'content', 'test-worker')).toBe(true);

    expect(isOwnedDatabase(meta, 'auth', 'test-worker')).toBe(false);

    expect(isOwnedDatabase(meta, 'content', 'other-worker')).toBe(false);

    expect(isOwnedDatabase(meta.slice(0, 2), 'content', 'test-worker')).toBe(true);

    expect(isOwnedDatabase(meta.slice(1), 'content', 'test-worker')).toBe(false);

    return;
  });

  return;
});

describe('hasRequiredSchema', () => {
  it('needs schema version 1 or later', () => {
    const results: Tests_Worker_Database_HasRequiredSchema_NeedsSchemaVersion1OrLater_Results = [
      [{
        key: 'schema_version',
        value: '1',
      }],
      [{
        key: 'schema_version',
        value: '2',
      }],
      [{
        key: 'schema_version',
        value: '0',
      }],
      [{
        key: 'schema_version',
        value: 'one',
      }],
      [],
    ].map((meta) => hasRequiredSchema(meta));

    expect(results).toEqual([
      true,
      true,
      false,
      false,
      false,
    ]);

    return;
  });

  return;
});

describe('parseSettingRows', () => {
  it('reads validated settings with defaults', () => {
    const results: Tests_Worker_Database_ParseSettingRows_ReadsValidatedSettingsWithDefaults_Results = [
      parseSettingRows([]),
      parseSettingRows([
        {
          key: 'root_page',
          value: 'false',
        },
        {
          key: 'fallback_url',
          value: 'https://example.com',
        },
      ]),
      parseSettingRows([{
        key: 'fallback_url',
        value: 'not a url',
      }]),
    ];

    expect(results).toEqual([
      {
        root_page: true,
        fallback_url: undefined,
      },
      {
        root_page: false,
        fallback_url: 'https://example.com',
      },
      {
        root_page: true,
        fallback_url: undefined,
      },
    ]);

    return;
  });

  return;
});

describe('parseTrackerRows', () => {
  it('skips rows that fail the tracker schema', () => {
    const trackers: Tests_Worker_Database_ParseTrackerRows_SkipsRowsThatFailTheTrackerSchema_Trackers = parseTrackerRows([
      {
        name: 'ga4',
        type: 'ga4',
        config: '{"measurement_id":"G-X","api_secret":"secret","name":"ignored"}',
      },
      {
        name: 'missing-secret',
        type: 'ga4',
        config: '{"measurement_id":"G-X"}',
      },
      {
        name: 'not-json',
        type: 'ga4',
        config: '{',
      },
    ]);

    expect(trackers).toEqual([{
      name: 'ga4',
      type: 'ga4',
      measurement_id: 'G-X',
      api_secret: 'secret',
    }]);

    return;
  });

  return;
});
