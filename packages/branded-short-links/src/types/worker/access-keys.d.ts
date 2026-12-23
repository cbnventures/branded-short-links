/**
 * Worker - Access Keys - Constant Time Equal.
 *
 * @since UNRELEASED
 */
export type Worker_AccessKeys_ConstantTimeEqual_Left = string;

export type Worker_AccessKeys_ConstantTimeEqual_Right = string;

export type Worker_AccessKeys_ConstantTimeEqual_Returns = Promise<boolean>;

export type Worker_AccessKeys_ConstantTimeEqual_Encoder = TextEncoder;

export type Worker_AccessKeys_ConstantTimeEqual_LeftDigest = ArrayBuffer;

export type Worker_AccessKeys_ConstantTimeEqual_RightDigest = ArrayBuffer;

/**
 * Worker - Access Keys - Create Access Key.
 *
 * @since UNRELEASED
 */
export type Worker_AccessKeys_CreateAccessKey_Returns = string;

export type Worker_AccessKeys_CreateAccessKey_Bytes = Uint8Array;

export type Worker_AccessKeys_CreateAccessKey_Base64 = string;

/**
 * Worker - Access Keys - Create Random ID.
 *
 * @since UNRELEASED
 */
export type Worker_AccessKeys_CreateRandomId_Returns = string;

export type Worker_AccessKeys_CreateRandomId_Alphabet = string;

export type Worker_AccessKeys_CreateRandomId_Bytes = Uint8Array;

/**
 * Worker - Access Keys - Hash Access Key.
 *
 * @since UNRELEASED
 */
export type Worker_AccessKeys_HashAccessKey_Pepper = string;

export type Worker_AccessKeys_HashAccessKey_AccessKey = string;

export type Worker_AccessKeys_HashAccessKey_Returns = Promise<string>;

export type Worker_AccessKeys_HashAccessKey_Encoder = TextEncoder;

export type Worker_AccessKeys_HashAccessKey_Key = CryptoKey;

export type Worker_AccessKeys_HashAccessKey_Digest = ArrayBuffer;

/**
 * Worker - Access Keys - Is Access Key Format.
 *
 * @since UNRELEASED
 */
export type Worker_AccessKeys_IsAccessKeyFormat_AccessKey = string;

export type Worker_AccessKeys_IsAccessKeyFormat_Returns = boolean;

/**
 * Worker - Access Keys - Is Legacy Access Key Format.
 *
 * @since UNRELEASED
 */
export type Worker_AccessKeys_IsLegacyAccessKeyFormat_AccessKey = string;

export type Worker_AccessKeys_IsLegacyAccessKeyFormat_Returns = boolean;

/**
 * Worker - Access Keys - Parse Basic Credentials.
 *
 * @since UNRELEASED
 */
export type Worker_AccessKeys_ParseBasicCredentials_Request = Request;

export type Worker_AccessKeys_ParseBasicCredentials_Returns_Username = string;

export type Worker_AccessKeys_ParseBasicCredentials_Returns_AccessKey = string;

export type Worker_AccessKeys_ParseBasicCredentials_Returns = {
  username: Worker_AccessKeys_ParseBasicCredentials_Returns_Username;
  accessKey: Worker_AccessKeys_ParseBasicCredentials_Returns_AccessKey;
} | undefined;

export type Worker_AccessKeys_ParseBasicCredentials_Authorization = string | null;

export type Worker_AccessKeys_ParseBasicCredentials_DecodedCredentials = string | undefined;

export type Worker_AccessKeys_ParseBasicCredentials_SeparatorIndex = number;

export type Worker_AccessKeys_ParseBasicCredentials_Username = string;

/**
 * Worker - Access Keys - Timing Safe Bytes Equal.
 *
 * @since UNRELEASED
 */
export type Worker_AccessKeys_TimingSafeBytesEqual_Left = Uint8Array;

export type Worker_AccessKeys_TimingSafeBytesEqual_Right = Uint8Array;

export type Worker_AccessKeys_TimingSafeBytesEqual_Returns = boolean;

export type Worker_AccessKeys_TimingSafeBytesEqual_NativeTimingSafeEqual = unknown;

export type Worker_AccessKeys_TimingSafeBytesEqual_Difference = number;
