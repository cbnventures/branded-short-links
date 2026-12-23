import type { MockInstance } from 'vitest';

import type { Shared_WorkerApiResult } from '../../shared.d.ts';

/**
 * Tests - Lib - Worker API - Adapter - Does Not Mark A 403 From The Worker As Blocked.
 *
 * @since 2.3.0
 */
export type Tests_Lib_WorkerApi_Adapter_DoesNotMarkA403FromTheWorkerAsBlocked_Result = Shared_WorkerApiResult & {};

/**
 * Tests - Lib - Worker API - Adapter - Marks A Cloudflare Challenge As Blocked.
 *
 * @since 2.3.0
 */
export type Tests_Lib_WorkerApi_Adapter_MarksACloudflareChallengeAsBlocked_Result = Shared_WorkerApiResult & {};

/**
 * Tests - Lib - Worker API - Adapter - Marks A Cloudflare Security Page As Blocked.
 *
 * @since 2.3.0
 */
export type Tests_Lib_WorkerApi_Adapter_MarksACloudflareSecurityPageAsBlocked_Result = Shared_WorkerApiResult & {};

/**
 * Tests - Lib - Worker API - Adapter - Marks A Mixed Case HTML Security Page As Blocked.
 *
 * @since 2.3.0
 */
export type Tests_Lib_WorkerApi_Adapter_MarksAMixedCaseHTMLSecurityPageAsBlocked_Result = Shared_WorkerApiResult & {};

/**
 * Tests - Lib - Worker API - Adapter - Never Follows A Redirect.
 *
 * @since 2.3.0
 */
export type Tests_Lib_WorkerApi_Adapter_NeverFollowsARedirect_FetchSpy = MockInstance<typeof fetch>;

export type Tests_Lib_WorkerApi_Adapter_NeverFollowsARedirect_Run = Promise<Shared_WorkerApiResult>;

export type Tests_Lib_WorkerApi_Adapter_NeverFollowsARedirect_FirstCall = Parameters<typeof fetch> | undefined;

export type Tests_Lib_WorkerApi_Adapter_NeverFollowsARedirect_Init = RequestInit | undefined;

/**
 * Tests - Lib - Worker API - Adapter - Returns The Status E Tag And JSON Body.
 *
 * @since 2.3.0
 */
export type Tests_Lib_WorkerApi_Adapter_ReturnsTheStatusETagAndJSONBody_Result = Shared_WorkerApiResult & {};
