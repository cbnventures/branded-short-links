import { randomBytes } from 'node:crypto';

import { describe, expect, it } from 'vitest';

import { formatKeyHint, getKeyHint } from '../../lib/key-hint.js';

import type {
  Tests_Lib_KeyHint_FormatKeyHint_NeverShowsMoreThanTheLast4Characters_Formatted,
  Tests_Lib_KeyHint_FormatKeyHint_NeverShowsMoreThanTheLast4Characters_Hint,
  Tests_Lib_KeyHint_FormatKeyHint_NeverShowsMoreThanTheLast4Characters_Key,
  Tests_Lib_KeyHint_GetKeyHint_ReturnsTheLast4CharactersOfABslKey_Filler,
} from '../../types/tests/lib/key-hint.test.d.ts';

/**
 * Tests - Lib - Key Hint - Get Key Hint.
 *
 * @since UNRELEASED
 */
describe('getKeyHint', () => {
  it('returns the last 4 characters of a bsl_ key', () => {
    const filler: Tests_Lib_KeyHint_GetKeyHint_ReturnsTheLast4CharactersOfABslKey_Filler = 'A'.repeat(39);

    expect(getKeyHint(`bsl_${filler}Xy7Q`)).toBe('Xy7Q');

    expect(getKeyHint(`bsl_${filler}B-_k`)).toBe('B-_k');

    return;
  });

  it('returns nothing for old short keys and other values', () => {
    expect(getKeyHint('apple-banana-cherry-delta-eagle')).toBeUndefined();

    expect(getKeyHint('ABCD-EFGH-JKMN-PQRS-TVWX')).toBeUndefined();

    expect(getKeyHint('bsl_short')).toBeUndefined();

    expect(getKeyHint('')).toBeUndefined();

    return;
  });

  return;
});

/**
 * Tests - Lib - Key Hint - Format Key Hint.
 *
 * @since UNRELEASED
 */
describe('formatKeyHint', () => {
  it('masks everything but the stored ending', () => {
    expect(formatKeyHint('abcd')).toBe('bsl_…abcd');

    return;
  });

  it('never shows more than the last 4 characters', () => {
    for (let round = 0; round < 50; round += 1) {
      const key: Tests_Lib_KeyHint_FormatKeyHint_NeverShowsMoreThanTheLast4Characters_Key = `bsl_${randomBytes(32).toString('base64url')}`;
      const hint: Tests_Lib_KeyHint_FormatKeyHint_NeverShowsMoreThanTheLast4Characters_Hint = getKeyHint(key);
      const formatted: Tests_Lib_KeyHint_FormatKeyHint_NeverShowsMoreThanTheLast4Characters_Formatted = formatKeyHint(hint ?? '');

      expect(hint).toBe(key.slice(-4));

      expect(formatted).toBe(`bsl_…${key.slice(-4)}`);

      expect(formatted).not.toContain(key.slice(-5));

      expect(formatted.includes(key)).toBe(false);
    }

    return;
  });

  return;
});
