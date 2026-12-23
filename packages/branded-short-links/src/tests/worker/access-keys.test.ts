import { createHmac } from 'node:crypto';

import {
  afterEach, describe, expect, it, vi,
} from 'vitest';

import {
  constantTimeEqual,
  createRandomId,
  hashAccessKey,
  isAccessKeyFormat,
  parseBasicCredentials,
} from '../../worker/access-keys.js';

import type {
  Tests_Worker_AccessKeys_ConstantTimeEqual_ComparesWholeStringsOfAnyLength_Results,
  Tests_Worker_AccessKeys_ConstantTimeEqual_UsesTheWorkersTimingSafeEqualOnFixedSizeDigests_MockTimingSafeEqualFn,
  Tests_Worker_AccessKeys_ConstantTimeEqual_UsesTheWorkersTimingSafeEqualOnFixedSizeDigests_Result,
  Tests_Worker_AccessKeys_CreateRandomId_EtagsIssuedAfterARestoreNeverEqualRestoredEtags_AfterRestore,
  Tests_Worker_AccessKeys_CreateRandomId_EtagsIssuedAfterARestoreNeverEqualRestoredEtags_Restored,
  Tests_Worker_AccessKeys_CreateRandomId_ReturnsDistinctBase32IdsWithAtLeast128Bits_Alphabet,
  Tests_Worker_AccessKeys_CreateRandomId_ReturnsDistinctBase32IdsWithAtLeast128Bits_Ids,
  Tests_Worker_AccessKeys_HashAccessKey_MatchesHmacSha256WithThePepperAsHex_Expected,
  Tests_Worker_AccessKeys_HashAccessKey_MatchesHmacSha256WithThePepperAsHex_Hash,
  Tests_Worker_AccessKeys_HashAccessKey_MatchesHmacSha256WithThePepperAsHex_Key,
  Tests_Worker_AccessKeys_HashAccessKey_MatchesHmacSha256WithThePepperAsHex_OtherPepperHash,
  Tests_Worker_AccessKeys_IsAccessKeyFormat_AcceptsOnlyTheBslKeyFormat_Key,
  Tests_Worker_AccessKeys_ParseBasicCredentials_RejectsUnusableHeaders_Results,
  Tests_Worker_AccessKeys_ParseBasicCredentials_TrimsAndLowercasesTheUsername_Credentials,
} from '../../types/tests/worker/access-keys.test.d.ts';

describe('constantTimeEqual', () => {
  afterEach(() => {
    Reflect.deleteProperty(crypto['subtle'], 'timingSafeEqual');

    return;
  });

  it('compares whole strings of any length', async () => {
    const results: Tests_Worker_AccessKeys_ConstantTimeEqual_ComparesWholeStringsOfAnyLength_Results = await Promise.all([
      constantTimeEqual('abc', 'abc'),
      constantTimeEqual('abc', 'abd'),
      constantTimeEqual('abc', 'abcd'),
      constantTimeEqual('', ''),
      constantTimeEqual('abc', 'abc '),
    ]);

    expect(results).toEqual([
      true,
      false,
      false,
      true,
      false,
    ]);

    return;
  });

  it('uses the workers timing safe equal on fixed size digests', async () => {
    const mockTimingSafeEqualFn: Tests_Worker_AccessKeys_ConstantTimeEqual_UsesTheWorkersTimingSafeEqualOnFixedSizeDigests_MockTimingSafeEqualFn = vi.fn().mockReturnValue(true);

    Reflect.set(crypto['subtle'], 'timingSafeEqual', mockTimingSafeEqualFn);

    const result: Tests_Worker_AccessKeys_ConstantTimeEqual_UsesTheWorkersTimingSafeEqualOnFixedSizeDigests_Result = await constantTimeEqual('short', 'a much longer string');

    expect(result).toBe(true);

    expect(mockTimingSafeEqualFn).toHaveBeenCalledTimes(1);

    expect(mockTimingSafeEqualFn['mock']['calls'].flat().map((digest) => digest['byteLength'])).toEqual([
      32,
      32,
    ]);

    return;
  });

  return;
});

describe('createRandomId', () => {
  it('returns distinct base32 ids with at least 128 bits', () => {
    const alphabet: Tests_Worker_AccessKeys_CreateRandomId_ReturnsDistinctBase32IdsWithAtLeast128Bits_Alphabet = 'abcdefghijklmnopqrstuvwxyz234567';
    const ids: Tests_Worker_AccessKeys_CreateRandomId_ReturnsDistinctBase32IdsWithAtLeast128Bits_Ids = Array.from({ length: 2000 }, () => createRandomId());

    expect(new Set(ids).size).toBe(2000);

    expect(ids.every((id) => id.length === 26 && Array.from(id).every((character) => alphabet.includes(character)))).toBe(true);

    return;
  });

  it('etags issued after a restore never equal restored etags', () => {
    // A restore brings back rows with the ETags they had at the restore point.
    const restored: Tests_Worker_AccessKeys_CreateRandomId_EtagsIssuedAfterARestoreNeverEqualRestoredEtags_Restored = new Set(Array.from({ length: 1000 }, () => createRandomId()));
    const afterRestore: Tests_Worker_AccessKeys_CreateRandomId_EtagsIssuedAfterARestoreNeverEqualRestoredEtags_AfterRestore = Array.from({ length: 1000 }, () => createRandomId());

    expect(afterRestore.some((etag) => restored.has(etag))).toBe(false);

    expect(afterRestore.every((etag) => Number.isNaN(Number(etag)))).toBe(true);

    return;
  });

  return;
});

describe('hashAccessKey', () => {
  it('matches hmac sha256 with the pepper as hex', async () => {
    const key: Tests_Worker_AccessKeys_HashAccessKey_MatchesHmacSha256WithThePepperAsHex_Key = `bsl_${'A'.repeat(43)}`;
    const hash: Tests_Worker_AccessKeys_HashAccessKey_MatchesHmacSha256WithThePepperAsHex_Hash = await hashAccessKey('test-pepper', key);
    const expected: Tests_Worker_AccessKeys_HashAccessKey_MatchesHmacSha256WithThePepperAsHex_Expected = createHmac('sha256', 'test-pepper').update(key).digest('hex');
    const otherPepperHash: Tests_Worker_AccessKeys_HashAccessKey_MatchesHmacSha256WithThePepperAsHex_OtherPepperHash = await hashAccessKey('other-pepper', key);

    expect(hash).toBe(expected);

    expect(otherPepperHash).not.toBe(hash);

    return;
  });

  return;
});

describe('isAccessKeyFormat', () => {
  it('accepts only the bsl key format', () => {
    const key: Tests_Worker_AccessKeys_IsAccessKeyFormat_AcceptsOnlyTheBslKeyFormat_Key = `bsl_${'a1_-'.repeat(10)}abc`;

    expect(isAccessKeyFormat(key)).toBe(true);

    expect(isAccessKeyFormat('alpha-bravo-charlie-delta-echo')).toBe(false);

    expect(isAccessKeyFormat(`${key}x`)).toBe(false);

    return;
  });

  return;
});

describe('parseBasicCredentials', () => {
  it('trims and lowercases the username', () => {
    const credentials: Tests_Worker_AccessKeys_ParseBasicCredentials_TrimsAndLowercasesTheUsername_Credentials = parseBasicCredentials(new Request('https://go.example.com/__bsl/links', {
      headers: {
        Authorization: `Basic ${btoa('  Jane-Phone :key:with:colons')}`,
      },
    }));

    expect(credentials).toEqual({
      username: 'jane-phone',
      accessKey: 'key:with:colons',
    });

    return;
  });

  it('rejects unusable headers', () => {
    const results: Tests_Worker_AccessKeys_ParseBasicCredentials_RejectsUnusableHeaders_Results = [
      undefined,
      'Bearer abc',
      'Basic %%%',
      `Basic ${btoa('no-separator')}`,
      `Basic ${btoa(':missing-user')}`,
      `Basic ${btoa('bad user:key')}`,
    ].map((authorization) => parseBasicCredentials(new Request('https://go.example.com/__bsl/links', {
      headers: (authorization === undefined) ? {} : { Authorization: authorization },
    })));

    expect(results.every((result) => result === undefined)).toBe(true);

    return;
  });

  return;
});
