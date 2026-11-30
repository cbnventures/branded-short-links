import type { MockInstance } from 'vitest';

import type { Shared_CloudflareWorkerDomain, Shared_CloudflareZone } from '../../shared.d.ts';

/**
 * Tests - Lib - Cloudflare - Client - Finds The Zone And Sends The Token As A Bearer Token.
 *
 * @since 2.2.0
 */
export type Tests_Lib_Cloudflare_Client_FindsTheZoneAndSendsTheTokenAsABearerToken_FetchSpy = MockInstance<typeof fetch>;

export type Tests_Lib_Cloudflare_Client_FindsTheZoneAndSendsTheTokenAsABearerToken_Zone = Shared_CloudflareZone | undefined;

/**
 * Tests - Lib - Cloudflare - Client - Lists The Worker Custom Domains.
 *
 * @since 2.2.0
 */
export type Tests_Lib_Cloudflare_Client_ListsTheWorkerCustomDomains_Domains = Shared_CloudflareWorkerDomain[];

/**
 * Tests - Lib - Cloudflare - Client - Names Each Missing Permission.
 *
 * @since 2.2.0
 */
export type Tests_Lib_Cloudflare_Client_NamesEachMissingPermission_Missing = string[];

/**
 * Tests - Lib - Cloudflare - Client - Treats A Token Check That Cannot Reach Cloudflare As Invalid.
 *
 * @since 2.2.0
 */
export type Tests_Lib_Cloudflare_Client_TreatsATokenCheckThatCannotReachCloudflareAsInvalid_Valid = boolean;

/**
 * Tests - Lib - Cloudflare - Cloudflare Response.
 *
 * @since 2.2.0
 */
export type Tests_Lib_Cloudflare_CloudflareResponse_Result = unknown;

export type Tests_Lib_Cloudflare_CloudflareResponse_Success = boolean;

export type Tests_Lib_Cloudflare_CloudflareResponse_Returns = Response;
