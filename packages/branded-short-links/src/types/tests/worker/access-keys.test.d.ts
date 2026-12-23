import type { Mock } from 'vitest';

import type { Worker_AccessKeys_ParseBasicCredentials_Returns } from '../../worker/access-keys.d.ts';

/**
 * Tests - Worker - Access Keys - Constant Time Equal - Compares Whole Strings Of Any Length.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AccessKeys_ConstantTimeEqual_ComparesWholeStringsOfAnyLength_Results = Array<unknown>;

/**
 * Tests - Worker - Access Keys - Constant Time Equal - Uses The Workers Timing Safe Equal On Fixed Size Digests.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AccessKeys_ConstantTimeEqual_UsesTheWorkersTimingSafeEqualOnFixedSizeDigests_MockTimingSafeEqualFn = Mock<(left: Uint8Array, right: Uint8Array) => boolean>;

export type Tests_Worker_AccessKeys_ConstantTimeEqual_UsesTheWorkersTimingSafeEqualOnFixedSizeDigests_Result = boolean;

/**
 * Tests - Worker - Access Keys - Create Random Id - Etags Issued After A Restore Never Equal Restored Etags.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AccessKeys_CreateRandomId_EtagsIssuedAfterARestoreNeverEqualRestoredEtags_Restored = Set<string>;

export type Tests_Worker_AccessKeys_CreateRandomId_EtagsIssuedAfterARestoreNeverEqualRestoredEtags_AfterRestore = string[];

/**
 * Tests - Worker - Access Keys - Create Random Id - Returns Distinct Base32 Ids With At Least 128 Bits.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AccessKeys_CreateRandomId_ReturnsDistinctBase32IdsWithAtLeast128Bits_Alphabet = string;

export type Tests_Worker_AccessKeys_CreateRandomId_ReturnsDistinctBase32IdsWithAtLeast128Bits_Ids = string[];

/**
 * Tests - Worker - Access Keys - Hash Access Key - Matches Hmac Sha256 With The Pepper As Hex.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AccessKeys_HashAccessKey_MatchesHmacSha256WithThePepperAsHex_Key = string;

export type Tests_Worker_AccessKeys_HashAccessKey_MatchesHmacSha256WithThePepperAsHex_Hash = string;

export type Tests_Worker_AccessKeys_HashAccessKey_MatchesHmacSha256WithThePepperAsHex_Expected = string;

export type Tests_Worker_AccessKeys_HashAccessKey_MatchesHmacSha256WithThePepperAsHex_OtherPepperHash = string;

/**
 * Tests - Worker - Access Keys - Is Access Key Format - Accepts Only The Bsl Key Format.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AccessKeys_IsAccessKeyFormat_AcceptsOnlyTheBslKeyFormat_Key = string;

/**
 * Tests - Worker - Access Keys - Parse Basic Credentials - Rejects Unusable Headers.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AccessKeys_ParseBasicCredentials_RejectsUnusableHeaders_Results = Array<unknown>;

/**
 * Tests - Worker - Access Keys - Parse Basic Credentials - Trims And Lowercases The Username.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_AccessKeys_ParseBasicCredentials_TrimsAndLowercasesTheUsername_Credentials = Worker_AccessKeys_ParseBasicCredentials_Returns | undefined;
