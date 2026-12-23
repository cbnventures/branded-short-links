import {
  appAccessUsernamePattern,
  compactAccessKeyPattern,
  memorableAccessKeyPattern,
  randomAccessKeyPattern,
} from '../lib/regex.js';

import type {
  Worker_AccessKeys_ConstantTimeEqual_Encoder,
  Worker_AccessKeys_ConstantTimeEqual_Left,
  Worker_AccessKeys_ConstantTimeEqual_LeftDigest,
  Worker_AccessKeys_ConstantTimeEqual_Returns,
  Worker_AccessKeys_ConstantTimeEqual_Right,
  Worker_AccessKeys_ConstantTimeEqual_RightDigest,
  Worker_AccessKeys_CreateAccessKey_Base64,
  Worker_AccessKeys_CreateAccessKey_Bytes,
  Worker_AccessKeys_CreateAccessKey_Returns,
  Worker_AccessKeys_CreateRandomId_Alphabet,
  Worker_AccessKeys_CreateRandomId_Bytes,
  Worker_AccessKeys_CreateRandomId_Returns,
  Worker_AccessKeys_HashAccessKey_AccessKey,
  Worker_AccessKeys_HashAccessKey_Digest,
  Worker_AccessKeys_HashAccessKey_Encoder,
  Worker_AccessKeys_HashAccessKey_Key,
  Worker_AccessKeys_HashAccessKey_Pepper,
  Worker_AccessKeys_HashAccessKey_Returns,
  Worker_AccessKeys_IsAccessKeyFormat_AccessKey,
  Worker_AccessKeys_IsAccessKeyFormat_Returns,
  Worker_AccessKeys_IsLegacyAccessKeyFormat_AccessKey,
  Worker_AccessKeys_IsLegacyAccessKeyFormat_Returns,
  Worker_AccessKeys_ParseBasicCredentials_Authorization,
  Worker_AccessKeys_ParseBasicCredentials_DecodedCredentials,
  Worker_AccessKeys_ParseBasicCredentials_Request,
  Worker_AccessKeys_ParseBasicCredentials_Returns,
  Worker_AccessKeys_ParseBasicCredentials_SeparatorIndex,
  Worker_AccessKeys_ParseBasicCredentials_Username,
  Worker_AccessKeys_TimingSafeBytesEqual_Difference,
  Worker_AccessKeys_TimingSafeBytesEqual_Left,
  Worker_AccessKeys_TimingSafeBytesEqual_NativeTimingSafeEqual,
  Worker_AccessKeys_TimingSafeBytesEqual_Returns,
  Worker_AccessKeys_TimingSafeBytesEqual_Right,
} from '../types/worker/access-keys.d.ts';

/**
 * Worker - Access Keys - Timing Safe Bytes Equal.
 *
 * Compares two digests of the same size with the Workers runtime's timingSafeEqual.
 * The loop below runs only where that is missing, such as Node test runs.
 *
 * @param {Worker_AccessKeys_TimingSafeBytesEqual_Left}  left  - Left.
 * @param {Worker_AccessKeys_TimingSafeBytesEqual_Right} right - Right.
 *
 * @returns {Worker_AccessKeys_TimingSafeBytesEqual_Returns}
 *
 * @since UNRELEASED
 */
function timingSafeBytesEqual(left: Worker_AccessKeys_TimingSafeBytesEqual_Left, right: Worker_AccessKeys_TimingSafeBytesEqual_Right): Worker_AccessKeys_TimingSafeBytesEqual_Returns {
  // Callers pass fixed-size digests, so a size difference reveals nothing secret.
  if (left['byteLength'] !== right['byteLength']) {
    return false;
  }

  const nativeTimingSafeEqual: Worker_AccessKeys_TimingSafeBytesEqual_NativeTimingSafeEqual = Reflect.get(crypto['subtle'], 'timingSafeEqual');

  if (typeof nativeTimingSafeEqual === 'function') {
    return crypto['subtle'].timingSafeEqual(left, right);
  }

  let difference: Worker_AccessKeys_TimingSafeBytesEqual_Difference = 0;

  for (let index = 0; index < left['byteLength']; index += 1) {
    difference += Math.abs((left[index] ?? 0) - (right[index] ?? 0));
  }

  return difference === 0;
}

/**
 * Worker - Access Keys - Constant Time Equal.
 *
 * Compares the SHA-256 digests of two strings with timingSafeEqual, so the time taken
 * does not reveal how much of a submitted username or key was correct.
 *
 * @param {Worker_AccessKeys_ConstantTimeEqual_Left}  left  - Left.
 * @param {Worker_AccessKeys_ConstantTimeEqual_Right} right - Right.
 *
 * @returns {Worker_AccessKeys_ConstantTimeEqual_Returns}
 *
 * @since UNRELEASED
 */
async function constantTimeEqual(left: Worker_AccessKeys_ConstantTimeEqual_Left, right: Worker_AccessKeys_ConstantTimeEqual_Right): Worker_AccessKeys_ConstantTimeEqual_Returns {
  const encoder: Worker_AccessKeys_ConstantTimeEqual_Encoder = new TextEncoder();
  const leftDigest: Worker_AccessKeys_ConstantTimeEqual_LeftDigest = await crypto['subtle'].digest('SHA-256', encoder.encode(left));
  const rightDigest: Worker_AccessKeys_ConstantTimeEqual_RightDigest = await crypto['subtle'].digest('SHA-256', encoder.encode(right));

  return timingSafeBytesEqual(new Uint8Array(leftDigest), new Uint8Array(rightDigest));
}

/**
 * Worker - Access Keys - Create Access Key.
 *
 * Returns a new access key in the one bsl_ format: 32 random bytes as base64url,
 * the same format the CLI creates.
 *
 * @returns {Worker_AccessKeys_CreateAccessKey_Returns}
 *
 * @since UNRELEASED
 */
function createAccessKey(): Worker_AccessKeys_CreateAccessKey_Returns {
  const bytes: Worker_AccessKeys_CreateAccessKey_Bytes = crypto.getRandomValues(new Uint8Array(32));
  const base64: Worker_AccessKeys_CreateAccessKey_Base64 = btoa(String.fromCharCode(...bytes));

  return `bsl_${base64.replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')}`;
}

/**
 * Worker - Access Keys - Create Random ID.
 *
 * Returns 130 random bits as lowercase base32, used for row IDs and ETags so a value
 * issued after a restore can never equal one the restore brings back.
 *
 * @returns {Worker_AccessKeys_CreateRandomId_Returns}
 *
 * @since UNRELEASED
 */
function createRandomId(): Worker_AccessKeys_CreateRandomId_Returns {
  const alphabet: Worker_AccessKeys_CreateRandomId_Alphabet = 'abcdefghijklmnopqrstuvwxyz234567';
  const bytes: Worker_AccessKeys_CreateRandomId_Bytes = crypto.getRandomValues(new Uint8Array(26));

  // Each byte picks one of 32 characters evenly (256 is a multiple of 32): 26 × 5 = 130 bits.
  return Array.from(bytes, (byte) => alphabet.charAt(byte % 32)).join('');
}

/**
 * Worker - Access Keys - Hash Access Key.
 *
 * Returns HMAC-SHA-256 of the access key keyed with the token pepper, as lowercase
 * hex, which is the only form an access key is ever stored in.
 *
 * @param {Worker_AccessKeys_HashAccessKey_Pepper}    pepper    - Pepper.
 * @param {Worker_AccessKeys_HashAccessKey_AccessKey} accessKey - Access key.
 *
 * @returns {Worker_AccessKeys_HashAccessKey_Returns}
 *
 * @since UNRELEASED
 */
async function hashAccessKey(pepper: Worker_AccessKeys_HashAccessKey_Pepper, accessKey: Worker_AccessKeys_HashAccessKey_AccessKey): Worker_AccessKeys_HashAccessKey_Returns {
  const encoder: Worker_AccessKeys_HashAccessKey_Encoder = new TextEncoder();
  const key: Worker_AccessKeys_HashAccessKey_Key = await crypto.subtle.importKey('raw', encoder.encode(pepper), {
    name: 'HMAC',
    hash: 'SHA-256',
  }, false, ['sign']);
  const digest: Worker_AccessKeys_HashAccessKey_Digest = await crypto.subtle.sign('HMAC', key, encoder.encode(accessKey));

  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Worker - Access Keys - Is Access Key Format.
 *
 * Checks that a submitted key has the bsl_ format before it is hashed, so malformed
 * input is rejected without touching the token pepper.
 *
 * @param {Worker_AccessKeys_IsAccessKeyFormat_AccessKey} accessKey - Access key.
 *
 * @returns {Worker_AccessKeys_IsAccessKeyFormat_Returns}
 *
 * @since UNRELEASED
 */
function isAccessKeyFormat(accessKey: Worker_AccessKeys_IsAccessKeyFormat_AccessKey): Worker_AccessKeys_IsAccessKeyFormat_Returns {
  return randomAccessKeyPattern.test(accessKey);
}

/**
 * Worker - Access Keys - Is Legacy Access Key Format.
 *
 * Checks for the memorable and compact Config-mode key formats. Such a key can only
 * match a replacement record and answer key_changed; it never signs in.
 *
 * @param {Worker_AccessKeys_IsLegacyAccessKeyFormat_AccessKey} accessKey - Access key.
 *
 * @returns {Worker_AccessKeys_IsLegacyAccessKeyFormat_Returns}
 *
 * @since UNRELEASED
 */
function isLegacyAccessKeyFormat(accessKey: Worker_AccessKeys_IsLegacyAccessKeyFormat_AccessKey): Worker_AccessKeys_IsLegacyAccessKeyFormat_Returns {
  return memorableAccessKeyPattern.test(accessKey) === true || compactAccessKeyPattern.test(accessKey) === true;
}

/**
 * Worker - Access Keys - Parse Basic Credentials.
 *
 * Reads the HTTP Basic header the apps send, trimming and lowercasing the username
 * as the Config-mode API does. Returns undefined when the header is unusable.
 *
 * @param {Worker_AccessKeys_ParseBasicCredentials_Request} request - Request.
 *
 * @returns {Worker_AccessKeys_ParseBasicCredentials_Returns}
 *
 * @since UNRELEASED
 */
function parseBasicCredentials(request: Worker_AccessKeys_ParseBasicCredentials_Request): Worker_AccessKeys_ParseBasicCredentials_Returns {
  const authorization: Worker_AccessKeys_ParseBasicCredentials_Authorization = request['headers'].get('Authorization');

  if (authorization === null || authorization.toLowerCase().startsWith('basic ') === false) {
    return undefined;
  }

  let decodedCredentials: Worker_AccessKeys_ParseBasicCredentials_DecodedCredentials = undefined;

  try {
    decodedCredentials = atob(authorization.slice(6));
  } catch {
    return undefined;
  }

  const separatorIndex: Worker_AccessKeys_ParseBasicCredentials_SeparatorIndex = decodedCredentials.indexOf(':');

  if (separatorIndex < 1) {
    return undefined;
  }

  const username: Worker_AccessKeys_ParseBasicCredentials_Username = decodedCredentials.slice(0, separatorIndex).trim().toLowerCase();

  if (appAccessUsernamePattern.test(username) === false) {
    return undefined;
  }

  return {
    username,
    accessKey: decodedCredentials.slice(separatorIndex + 1),
  };
}

export {
  constantTimeEqual,
  createAccessKey,
  createRandomId,
  hashAccessKey,
  isAccessKeyFormat,
  isLegacyAccessKeyFormat,
  parseBasicCredentials,
  timingSafeBytesEqual,
};
