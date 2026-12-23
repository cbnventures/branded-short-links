import { randomAccessKeyPattern } from './regex.js';

import type {
  Lib_KeyHint_FormatKeyHint_Hint,
  Lib_KeyHint_FormatKeyHint_Returns,
  Lib_KeyHint_GetKeyHint_AccessKey,
  Lib_KeyHint_GetKeyHint_Returns,
  Lib_KeyHint_KeyHintLength,
} from '../types/lib/key-hint.d.ts';

/**
 * Lib - Key Hint - Key Hint Length.
 *
 * How many characters from the end of a bsl_ key are kept to tell keys apart. Four
 * characters give away 22 of the key's 256 random bits.
 *
 * @since UNRELEASED
 */
const keyHintLength: Lib_KeyHint_KeyHintLength = 4;

/**
 * Lib - Key Hint - Format Key Hint.
 *
 * Shows a stored ending as a masked key, such as bsl_…abcd, so a list never prints
 * a full key.
 *
 * @param {Lib_KeyHint_FormatKeyHint_Hint} hint - Hint.
 *
 * @returns {Lib_KeyHint_FormatKeyHint_Returns}
 *
 * @since UNRELEASED
 */
function formatKeyHint(hint: Lib_KeyHint_FormatKeyHint_Hint): Lib_KeyHint_FormatKeyHint_Returns {
  return `bsl_…${hint}`;
}

/**
 * Lib - Key Hint - Get Key Hint.
 *
 * The last 4 characters of a bsl_ key, the only part of a key that is ever stored or
 * shown. Old short keys have too little randomness to give any away, so they get none.
 *
 * @param {Lib_KeyHint_GetKeyHint_AccessKey} accessKey - Access key.
 *
 * @returns {Lib_KeyHint_GetKeyHint_Returns}
 *
 * @since UNRELEASED
 */
function getKeyHint(accessKey: Lib_KeyHint_GetKeyHint_AccessKey): Lib_KeyHint_GetKeyHint_Returns {
  if (randomAccessKeyPattern.test(accessKey) === false) {
    return undefined;
  }

  return accessKey.slice(-keyHintLength);
}

export {
  formatKeyHint,
  getKeyHint,
  keyHintLength,
};
