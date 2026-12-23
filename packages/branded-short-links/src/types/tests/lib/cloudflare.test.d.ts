import type { MockInstance } from 'vitest';

import type {
  Shared_CloudflareAccount,
  Shared_CloudflareD1CreateOutcome,
  Shared_CloudflareD1Database,
  Shared_CloudflareD1Result,
  Shared_CloudflareWorkerDomain,
  Shared_CloudflareZone,
} from '../../shared.d.ts';

/**
 * Tests - Lib - Cloudflare - Client - Accepts An Account Token That The User Endpoint Rejects.
 *
 * @since UNRELEASED
 */
export type Tests_Lib_Cloudflare_Client_AcceptsAnAccountTokenThatTheUserEndpointRejects_FetchSpy = MockInstance<typeof fetch>;

export type Tests_Lib_Cloudflare_Client_AcceptsAnAccountTokenThatTheUserEndpointRejects_Url = string;

/**
 * Tests - Lib - Cloudflare - Client - Accepts A User Token Without Checking Any Account.
 *
 * @since UNRELEASED
 */
export type Tests_Lib_Cloudflare_Client_AcceptsAUserTokenWithoutCheckingAnyAccount_FetchSpy = MockInstance<typeof fetch>;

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
 * Tests - Lib - Cloudflare - Client - Rejects A Token That Cloudflare Reports As Not Active.
 *
 * @since UNRELEASED
 */
export type Tests_Lib_Cloudflare_Client_RejectsATokenThatCloudflareReportsAsNotActive_FetchSpy = MockInstance<typeof fetch>;

/**
 * Tests - Lib - Cloudflare - Client - Rejects A Token That Neither The User Nor Any Account Endpoint Accepts.
 *
 * @since UNRELEASED
 */
export type Tests_Lib_Cloudflare_Client_RejectsATokenThatNeitherTheUserNorAnyAccountEndpointAccepts_FetchSpy = MockInstance<typeof fetch>;

/**
 * Tests - Lib - Cloudflare - Client - Treats A Token Check That Cannot Reach Cloudflare As Invalid.
 *
 * @since 2.2.0
 */
export type Tests_Lib_Cloudflare_Client_TreatsATokenCheckThatCannotReachCloudflareAsInvalid_Valid = boolean;

/**
 * Tests - Lib - Cloudflare - Cloudflare Error.
 *
 * @since UNRELEASED
 */
export type Tests_Lib_Cloudflare_CloudflareError_Status = number;

export type Tests_Lib_Cloudflare_CloudflareError_Code = number;

export type Tests_Lib_Cloudflare_CloudflareError_Message = string;

export type Tests_Lib_Cloudflare_CloudflareError_Returns = Response;

/**
 * Tests - Lib - Cloudflare - Cloudflare Response.
 *
 * @since 2.2.0
 */
export type Tests_Lib_Cloudflare_CloudflareResponse_Result = unknown;

export type Tests_Lib_Cloudflare_CloudflareResponse_Success = boolean;

export type Tests_Lib_Cloudflare_CloudflareResponse_Returns = Response;

/**
 * Tests - Lib - Cloudflare - Database Mode - Checks The D1 Permission Only For Database Mode.
 *
 * @since UNRELEASED
 */
export type Tests_Lib_Cloudflare_DatabaseMode_ChecksTheD1PermissionOnlyForDatabaseMode_FetchSpy = MockInstance<typeof fetch>;

/**
 * Tests - Lib - Cloudflare - Database Mode - Creates A D1 Database Or Reports The Account Database Limit.
 *
 * @since UNRELEASED
 */
export type Tests_Lib_Cloudflare_DatabaseMode_CreatesAD1DatabaseOrReportsTheAccountDatabaseLimit_FetchSpy = MockInstance<typeof fetch>;

export type Tests_Lib_Cloudflare_DatabaseMode_CreatesAD1DatabaseOrReportsTheAccountDatabaseLimit_Created = Shared_CloudflareD1CreateOutcome;

export type Tests_Lib_Cloudflare_DatabaseMode_CreatesAD1DatabaseOrReportsTheAccountDatabaseLimit_Request = RequestInit;

/**
 * Tests - Lib - Cloudflare - Database Mode - Deletes A D1 Database And Treats A Missing One As Gone.
 *
 * @since UNRELEASED
 */
export type Tests_Lib_Cloudflare_DatabaseMode_DeletesAD1DatabaseAndTreatsAMissingOneAsGone_FetchSpy = MockInstance<typeof fetch>;

/**
 * Tests - Lib - Cloudflare - Database Mode - Finds A D1 Database By Its Exact Name.
 *
 * @since UNRELEASED
 */
export type Tests_Lib_Cloudflare_DatabaseMode_FindsAD1DatabaseByItsExactName_FetchSpy = MockInstance<typeof fetch>;

export type Tests_Lib_Cloudflare_DatabaseMode_FindsAD1DatabaseByItsExactName_Database = Shared_CloudflareD1Database | undefined;

/**
 * Tests - Lib - Cloudflare - Database Mode - Lists And Saves Worker Secrets By Name.
 *
 * @since UNRELEASED
 */
export type Tests_Lib_Cloudflare_DatabaseMode_ListsAndSavesWorkerSecretsByName_FetchSpy = MockInstance<typeof fetch>;

export type Tests_Lib_Cloudflare_DatabaseMode_ListsAndSavesWorkerSecretsByName_Request = RequestInit;

/**
 * Tests - Lib - Cloudflare - Database Mode - Reads The Latest Deployment Of A Worker.
 *
 * @since UNRELEASED
 */
export type Tests_Lib_Cloudflare_DatabaseMode_ReadsTheLatestDeploymentOfAWorker_FetchSpy = MockInstance<typeof fetch>;

/**
 * Tests - Lib - Cloudflare - Database Mode - Reads Which D1 Databases The Deployed Worker Binds.
 *
 * @since UNRELEASED
 */
export type Tests_Lib_Cloudflare_DatabaseMode_ReadsWhichD1DatabasesTheDeployedWorkerBinds_DatabaseIds = string[] | undefined;

/**
 * Tests - Lib - Cloudflare - Database Mode - Restores A D1 Database To A Time And Separates Refusals From Uncertain Failures.
 *
 * @since UNRELEASED
 */
export type Tests_Lib_Cloudflare_DatabaseMode_RestoresAD1DatabaseToATimeAndSeparatesRefusalsFromUncertainFailures_FetchSpy = MockInstance<typeof fetch>;

/**
 * Tests - Lib - Cloudflare - Database Mode - Runs Statements As One Batch And Returns Their Rows And Changes.
 *
 * @since UNRELEASED
 */
export type Tests_Lib_Cloudflare_DatabaseMode_RunsStatementsAsOneBatchAndReturnsTheirRowsAndChanges_FetchSpy = MockInstance<typeof fetch>;

export type Tests_Lib_Cloudflare_DatabaseMode_RunsStatementsAsOneBatchAndReturnsTheirRowsAndChanges_Results = Shared_CloudflareD1Result[];

export type Tests_Lib_Cloudflare_DatabaseMode_RunsStatementsAsOneBatchAndReturnsTheirRowsAndChanges_Request = RequestInit;

/**
 * Tests - Lib - Cloudflare - Workers Dev - Checks Only Account Permissions Without A Zone.
 *
 * @since UNRELEASED
 */
export type Tests_Lib_Cloudflare_WorkersDev_ChecksOnlyAccountPermissionsWithoutAZone_FetchSpy = MockInstance<typeof fetch>;

/**
 * Tests - Lib - Cloudflare - Workers Dev - Lists The Accounts The Token Can Reach.
 *
 * @since UNRELEASED
 */
export type Tests_Lib_Cloudflare_WorkersDev_ListsTheAccountsTheTokenCanReach_FetchSpy = MockInstance<typeof fetch>;

export type Tests_Lib_Cloudflare_WorkersDev_ListsTheAccountsTheTokenCanReach_Accounts = Shared_CloudflareAccount[];

/**
 * Tests - Lib - Cloudflare - Workers Dev - Reads Every Page Of Accounts.
 *
 * @since UNRELEASED
 */
export type Tests_Lib_Cloudflare_WorkersDev_ReadsEveryPageOfAccounts_FirstPage = Shared_CloudflareAccount[];

export type Tests_Lib_Cloudflare_WorkersDev_ReadsEveryPageOfAccounts_FetchSpy = MockInstance<typeof fetch>;

export type Tests_Lib_Cloudflare_WorkersDev_ReadsEveryPageOfAccounts_Accounts = Shared_CloudflareAccount[];

/**
 * Tests - Lib - Cloudflare - Workers Dev - Reads The Account Workers Dev Subdomain.
 *
 * @since UNRELEASED
 */
export type Tests_Lib_Cloudflare_WorkersDev_ReadsTheAccountWorkersDevSubdomain_FetchSpy = MockInstance<typeof fetch>;

/**
 * Tests - Lib - Cloudflare - Workers Dev - Refuses A Workers Dev Subdomain That Is Not A DNS Label.
 *
 * @since UNRELEASED
 */
export type Tests_Lib_Cloudflare_WorkersDev_RefusesAWorkersDevSubdomainThatIsNotADNSLabel_Lookup = Promise<string | undefined>;

/**
 * Tests - Lib - Cloudflare - Workers Dev - Stops At The Total Page Count And Refuses A List That Never Ends.
 *
 * @since UNRELEASED
 */
export type Tests_Lib_Cloudflare_WorkersDev_StopsAtTheTotalPageCountAndRefusesAListThatNeverEnds_FullPage = Shared_CloudflareAccount[];

export type Tests_Lib_Cloudflare_WorkersDev_StopsAtTheTotalPageCountAndRefusesAListThatNeverEnds_FetchSpy = MockInstance<typeof fetch>;
