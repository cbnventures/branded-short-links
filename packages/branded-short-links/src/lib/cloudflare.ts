import { d1DatabaseLimitErrorPattern, dnsLabelPattern } from './regex.js';
import {
  cloudflareAccountsSchema,
  cloudflareD1DatabasesSchema,
  cloudflareD1QueryResultsSchema,
  cloudflareEnvelopeSchema,
  cloudflareTokenVerifySchema,
  cloudflareWorkerDeploymentsSchema,
  cloudflareWorkerDomainsSchema,
  cloudflareWorkerSecretsSchema,
  cloudflareWorkerSettingsSchema,
  cloudflareWorkersSubdomainSchema,
  cloudflareZonesSchema,
} from './schema.js';

import type {
  Lib_Cloudflare_Runner_CreateD1Database_AccountId,
  Lib_Cloudflare_Runner_CreateD1Database_Database,
  Lib_Cloudflare_Runner_CreateD1Database_ErrorDetails,
  Lib_Cloudflare_Runner_CreateD1Database_Name,
  Lib_Cloudflare_Runner_CreateD1Database_Path,
  Lib_Cloudflare_Runner_CreateD1Database_Returns,
  Lib_Cloudflare_Runner_CreateD1Database_Sent,
  Lib_Cloudflare_Runner_CreateD1Database_Token,
  Lib_Cloudflare_Runner_DeleteD1Database_AccountId,
  Lib_Cloudflare_Runner_DeleteD1Database_DatabaseId,
  Lib_Cloudflare_Runner_DeleteD1Database_Path,
  Lib_Cloudflare_Runner_DeleteD1Database_Returns,
  Lib_Cloudflare_Runner_DeleteD1Database_Sent,
  Lib_Cloudflare_Runner_DeleteD1Database_Token,
  Lib_Cloudflare_Runner_DescribeErrors_Envelope,
  Lib_Cloudflare_Runner_DescribeErrors_Returns,
  Lib_Cloudflare_Runner_FindD1Database_AccountId,
  Lib_Cloudflare_Runner_FindD1Database_Database,
  Lib_Cloudflare_Runner_FindD1Database_Databases,
  Lib_Cloudflare_Runner_FindD1Database_Envelope,
  Lib_Cloudflare_Runner_FindD1Database_Name,
  Lib_Cloudflare_Runner_FindD1Database_Path,
  Lib_Cloudflare_Runner_FindD1Database_Returns,
  Lib_Cloudflare_Runner_FindD1Database_Token,
  Lib_Cloudflare_Runner_FindMissingPermissions_AccountId,
  Lib_Cloudflare_Runner_FindMissingPermissions_IncludeDatabase,
  Lib_Cloudflare_Runner_FindMissingPermissions_Missing,
  Lib_Cloudflare_Runner_FindMissingPermissions_Probes,
  Lib_Cloudflare_Runner_FindMissingPermissions_Returns,
  Lib_Cloudflare_Runner_FindMissingPermissions_Token,
  Lib_Cloudflare_Runner_FindMissingPermissions_ZoneId,
  Lib_Cloudflare_Runner_FindZone_Envelope,
  Lib_Cloudflare_Runner_FindZone_FirstZone,
  Lib_Cloudflare_Runner_FindZone_Name,
  Lib_Cloudflare_Runner_FindZone_Returns,
  Lib_Cloudflare_Runner_FindZone_Token,
  Lib_Cloudflare_Runner_FindZone_Zones,
  Lib_Cloudflare_Runner_GetLatestDeploymentId_AccountId,
  Lib_Cloudflare_Runner_GetLatestDeploymentId_Deployments,
  Lib_Cloudflare_Runner_GetLatestDeploymentId_Latest,
  Lib_Cloudflare_Runner_GetLatestDeploymentId_Path,
  Lib_Cloudflare_Runner_GetLatestDeploymentId_Returns,
  Lib_Cloudflare_Runner_GetLatestDeploymentId_Sent,
  Lib_Cloudflare_Runner_GetLatestDeploymentId_Token,
  Lib_Cloudflare_Runner_GetLatestDeploymentId_WorkerName,
  Lib_Cloudflare_Runner_GetWorkerDatabaseIds_AccountId,
  Lib_Cloudflare_Runner_GetWorkerDatabaseIds_DatabaseIds,
  Lib_Cloudflare_Runner_GetWorkerDatabaseIds_Path,
  Lib_Cloudflare_Runner_GetWorkerDatabaseIds_Returns,
  Lib_Cloudflare_Runner_GetWorkerDatabaseIds_Sent,
  Lib_Cloudflare_Runner_GetWorkerDatabaseIds_Settings,
  Lib_Cloudflare_Runner_GetWorkerDatabaseIds_Token,
  Lib_Cloudflare_Runner_GetWorkerDatabaseIds_WorkerName,
  Lib_Cloudflare_Runner_GetWorkersSubdomain_AccountId,
  Lib_Cloudflare_Runner_GetWorkersSubdomain_Path,
  Lib_Cloudflare_Runner_GetWorkersSubdomain_Result,
  Lib_Cloudflare_Runner_GetWorkersSubdomain_Returns,
  Lib_Cloudflare_Runner_GetWorkersSubdomain_Sent,
  Lib_Cloudflare_Runner_GetWorkersSubdomain_Subdomain,
  Lib_Cloudflare_Runner_GetWorkersSubdomain_Token,
  Lib_Cloudflare_Runner_HasPermission_Envelope,
  Lib_Cloudflare_Runner_HasPermission_Path,
  Lib_Cloudflare_Runner_HasPermission_Returns,
  Lib_Cloudflare_Runner_HasPermission_Token,
  Lib_Cloudflare_Runner_IsActiveToken_Envelope,
  Lib_Cloudflare_Runner_IsActiveToken_Path,
  Lib_Cloudflare_Runner_IsActiveToken_Returns,
  Lib_Cloudflare_Runner_IsActiveToken_Token,
  Lib_Cloudflare_Runner_IsActiveToken_Verified,
  Lib_Cloudflare_Runner_ListAccounts_Returns,
  Lib_Cloudflare_Runner_ListAccounts_Token,
  Lib_Cloudflare_Runner_ListWorkerDomains_AccountId,
  Lib_Cloudflare_Runner_ListWorkerDomains_Domains,
  Lib_Cloudflare_Runner_ListWorkerDomains_Envelope,
  Lib_Cloudflare_Runner_ListWorkerDomains_ErrorDetails,
  Lib_Cloudflare_Runner_ListWorkerDomains_Path,
  Lib_Cloudflare_Runner_ListWorkerDomains_Returns,
  Lib_Cloudflare_Runner_ListWorkerDomains_Token,
  Lib_Cloudflare_Runner_ListWorkerDomains_ZoneId,
  Lib_Cloudflare_Runner_ListWorkerSecretNames_AccountId,
  Lib_Cloudflare_Runner_ListWorkerSecretNames_Path,
  Lib_Cloudflare_Runner_ListWorkerSecretNames_Returns,
  Lib_Cloudflare_Runner_ListWorkerSecretNames_Secrets,
  Lib_Cloudflare_Runner_ListWorkerSecretNames_Sent,
  Lib_Cloudflare_Runner_ListWorkerSecretNames_Token,
  Lib_Cloudflare_Runner_ListWorkerSecretNames_WorkerName,
  Lib_Cloudflare_Runner_PutWorkerSecret_AccountId,
  Lib_Cloudflare_Runner_PutWorkerSecret_Name,
  Lib_Cloudflare_Runner_PutWorkerSecret_Path,
  Lib_Cloudflare_Runner_PutWorkerSecret_Returns,
  Lib_Cloudflare_Runner_PutWorkerSecret_Sent,
  Lib_Cloudflare_Runner_PutWorkerSecret_Token,
  Lib_Cloudflare_Runner_PutWorkerSecret_Value,
  Lib_Cloudflare_Runner_PutWorkerSecret_WorkerName,
  Lib_Cloudflare_Runner_Read_Path,
  Lib_Cloudflare_Runner_Read_Response,
  Lib_Cloudflare_Runner_Read_ResponseData,
  Lib_Cloudflare_Runner_Read_Returns,
  Lib_Cloudflare_Runner_Read_Token,
  Lib_Cloudflare_Runner_ReadAccountPages_Accounts,
  Lib_Cloudflare_Runner_ReadAccountPages_Envelope,
  Lib_Cloudflare_Runner_ReadAccountPages_HasMore,
  Lib_Cloudflare_Runner_ReadAccountPages_Page,
  Lib_Cloudflare_Runner_ReadAccountPages_PageAccounts,
  Lib_Cloudflare_Runner_ReadAccountPages_Path,
  Lib_Cloudflare_Runner_ReadAccountPages_Returns,
  Lib_Cloudflare_Runner_ReadAccountPages_Token,
  Lib_Cloudflare_Runner_ReadAccountPages_TotalPages,
  Lib_Cloudflare_Runner_RestoreD1Database_AccountId,
  Lib_Cloudflare_Runner_RestoreD1Database_DatabaseId,
  Lib_Cloudflare_Runner_RestoreD1Database_ErrorDetails,
  Lib_Cloudflare_Runner_RestoreD1Database_Path,
  Lib_Cloudflare_Runner_RestoreD1Database_Returns,
  Lib_Cloudflare_Runner_RestoreD1Database_Sent,
  Lib_Cloudflare_Runner_RestoreD1Database_Timestamp,
  Lib_Cloudflare_Runner_RestoreD1Database_Token,
  Lib_Cloudflare_Runner_RunD1Batch_AccountId,
  Lib_Cloudflare_Runner_RunD1Batch_DatabaseId,
  Lib_Cloudflare_Runner_RunD1Batch_Path,
  Lib_Cloudflare_Runner_RunD1Batch_QueryResults,
  Lib_Cloudflare_Runner_RunD1Batch_Returns,
  Lib_Cloudflare_Runner_RunD1Batch_Sent,
  Lib_Cloudflare_Runner_RunD1Batch_Statements,
  Lib_Cloudflare_Runner_RunD1Batch_Token,
  Lib_Cloudflare_Runner_Send_Body,
  Lib_Cloudflare_Runner_Send_Headers,
  Lib_Cloudflare_Runner_Send_Method,
  Lib_Cloudflare_Runner_Send_Path,
  Lib_Cloudflare_Runner_Send_Response,
  Lib_Cloudflare_Runner_Send_ResponseData,
  Lib_Cloudflare_Runner_Send_Returns,
  Lib_Cloudflare_Runner_Send_Token,
  Lib_Cloudflare_Runner_VerifyToken_Accounts,
  Lib_Cloudflare_Runner_VerifyToken_Returns,
  Lib_Cloudflare_Runner_VerifyToken_Token,
} from '../types/lib/cloudflare.d.ts';

/**
 * Lib - Cloudflare - API Base.
 *
 * Base URL for the Cloudflare v4 REST API that deploy uses for the token, the
 * zone, permission checks, and the Worker's custom domains.
 *
 * @since 2.2.0
 */
const CLOUDFLARE_API_BASE = 'https://api.cloudflare.com/client/v4';

/**
 * Lib - Cloudflare - Accounts Per Page.
 *
 * How many accounts listAccounts asks Cloudflare for at a time; a page with fewer
 * is the last one.
 *
 * @since UNRELEASED
 */
const accountsPerPage = 50;

/**
 * Lib - Cloudflare - Accounts Max Pages.
 *
 * The most account pages listAccounts reads, so a list that never ends can't keep the
 * CLI waiting.
 *
 * @since UNRELEASED
 */
const accountsMaxPages = 100;

/**
 * Lib - Cloudflare.
 *
 * Client for the Cloudflare APIs deploy uses. URLs, the auth header, and response
 * shapes stay here, and deploy only sees Branded Short Links-owned shapes.
 *
 * @since 2.2.0
 */
export class Runner {
  /**
   * Lib - Cloudflare - Create D1 Database.
   *
   * Creates a D1 database with the given name and returns its ID. When the account
   * has reached its database limit, says so instead of throwing.
   *
   * @param {Lib_Cloudflare_Runner_CreateD1Database_Token}     token     - Token.
   * @param {Lib_Cloudflare_Runner_CreateD1Database_AccountId} accountId - Account id.
   * @param {Lib_Cloudflare_Runner_CreateD1Database_Name}      name      - Name.
   *
   * @returns {Lib_Cloudflare_Runner_CreateD1Database_Returns}
   *
   * @since UNRELEASED
   */
  public static async createD1Database(token: Lib_Cloudflare_Runner_CreateD1Database_Token, accountId: Lib_Cloudflare_Runner_CreateD1Database_AccountId, name: Lib_Cloudflare_Runner_CreateD1Database_Name): Lib_Cloudflare_Runner_CreateD1Database_Returns {
    const path: Lib_Cloudflare_Runner_CreateD1Database_Path = `/accounts/${accountId}/d1/database`;
    const sent: Lib_Cloudflare_Runner_CreateD1Database_Sent = await Runner.send(token, 'POST', path, { name });

    if (sent['envelope']['success'] === false) {
      const errorDetails: Lib_Cloudflare_Runner_CreateD1Database_ErrorDetails = Runner.describeErrors(sent['envelope']);

      if (d1DatabaseLimitErrorPattern.test(errorDetails.toLowerCase()) === true) {
        return {
          status: 'limit',
        };
      }

      throw new Error(`Cloudflare API POST ${path} failed: ${errorDetails}`);
    }

    const database: Lib_Cloudflare_Runner_CreateD1Database_Database = cloudflareD1DatabasesSchema.element.parse(sent['envelope']['result']);

    return {
      status: 'created',
      id: database['uuid'],
    };
  }

  /**
   * Lib - Cloudflare - Delete D1 Database.
   *
   * Deletes a D1 database by ID. A database that is already gone counts as done,
   * so a delete that stopped halfway can be run again.
   *
   * @param {Lib_Cloudflare_Runner_DeleteD1Database_Token}      token      - Token.
   * @param {Lib_Cloudflare_Runner_DeleteD1Database_AccountId}  accountId  - Account id.
   * @param {Lib_Cloudflare_Runner_DeleteD1Database_DatabaseId} databaseId - Database id.
   *
   * @returns {Lib_Cloudflare_Runner_DeleteD1Database_Returns}
   *
   * @since UNRELEASED
   */
  public static async deleteD1Database(token: Lib_Cloudflare_Runner_DeleteD1Database_Token, accountId: Lib_Cloudflare_Runner_DeleteD1Database_AccountId, databaseId: Lib_Cloudflare_Runner_DeleteD1Database_DatabaseId): Lib_Cloudflare_Runner_DeleteD1Database_Returns {
    const path: Lib_Cloudflare_Runner_DeleteD1Database_Path = `/accounts/${accountId}/d1/database/${databaseId}`;
    const sent: Lib_Cloudflare_Runner_DeleteD1Database_Sent = await Runner.send(token, 'DELETE', path, undefined);

    if (sent['status'] === 404) {
      return 'missing';
    }

    if (sent['envelope']['success'] === false) {
      throw new Error(`Cloudflare API DELETE ${path} failed: ${Runner.describeErrors(sent['envelope'])}`);
    }

    return 'deleted';
  }

  /**
   * Lib - Cloudflare - Find D1 Database.
   *
   * Looks up a D1 database by its exact name and returns its ID, or undefined when
   * the account has none by that name. A failed request throws.
   *
   * @param {Lib_Cloudflare_Runner_FindD1Database_Token}     token     - Token.
   * @param {Lib_Cloudflare_Runner_FindD1Database_AccountId} accountId - Account id.
   * @param {Lib_Cloudflare_Runner_FindD1Database_Name}      name      - Name.
   *
   * @returns {Lib_Cloudflare_Runner_FindD1Database_Returns}
   *
   * @since UNRELEASED
   */
  public static async findD1Database(token: Lib_Cloudflare_Runner_FindD1Database_Token, accountId: Lib_Cloudflare_Runner_FindD1Database_AccountId, name: Lib_Cloudflare_Runner_FindD1Database_Name): Lib_Cloudflare_Runner_FindD1Database_Returns {
    const path: Lib_Cloudflare_Runner_FindD1Database_Path = `/accounts/${accountId}/d1/database?name=${encodeURIComponent(name)}`;
    const envelope: Lib_Cloudflare_Runner_FindD1Database_Envelope = await Runner.read(token, path);

    if (envelope['success'] === false) {
      throw new Error(`Cloudflare API GET ${path} failed: ${Runner.describeErrors(envelope)}`);
    }

    // The name filter can match more than one database, so only an exact match counts.
    const databases: Lib_Cloudflare_Runner_FindD1Database_Databases = cloudflareD1DatabasesSchema.parse(envelope['result']);
    const database: Lib_Cloudflare_Runner_FindD1Database_Database = databases.find((candidate) => candidate['name'] === name);

    if (database === undefined) {
      return undefined;
    }

    return {
      id: database['uuid'],
      name: database['name'],
    };
  }

  /**
   * Lib - Cloudflare - Find Missing Permissions.
   *
   * Reads one endpoint per permission group deploy needs and names each group the
   * token can't reach. Database mode also needs D1, and a Worker without a zone
   * skips the zone groups. A failed probe counts as missing.
   *
   * @param {Lib_Cloudflare_Runner_FindMissingPermissions_Token}           token             - Token.
   * @param {Lib_Cloudflare_Runner_FindMissingPermissions_ZoneId}          zoneId            - Zone id.
   * @param {Lib_Cloudflare_Runner_FindMissingPermissions_AccountId}       accountId         - Account id.
   * @param {Lib_Cloudflare_Runner_FindMissingPermissions_IncludeDatabase} [includeDatabase] - Include database.
   *
   * @returns {Lib_Cloudflare_Runner_FindMissingPermissions_Returns}
   *
   * @since 2.2.0
   */
  public static async findMissingPermissions(token: Lib_Cloudflare_Runner_FindMissingPermissions_Token, zoneId: Lib_Cloudflare_Runner_FindMissingPermissions_ZoneId, accountId: Lib_Cloudflare_Runner_FindMissingPermissions_AccountId, includeDatabase: Lib_Cloudflare_Runner_FindMissingPermissions_IncludeDatabase = false): Lib_Cloudflare_Runner_FindMissingPermissions_Returns {
    const probes: Lib_Cloudflare_Runner_FindMissingPermissions_Probes = [
      {
        permission: 'Account > Workers Scripts > Edit',
        path: `/accounts/${accountId}/workers/scripts`,
      },

      // A workers.dev Worker has no zone, so only the account permissions apply.
      ...((zoneId === undefined) ? [] : [
        {
          permission: 'Zone > Workers Routes > Edit',
          path: `/zones/${zoneId}/workers/routes`,
        },
        {
          // Required because the zone has email routing enabled (shared with ntfy-reverse-proxy).
          permission: 'Zone > Email Routing Rules > Edit',
          path: `/zones/${zoneId}/email/routing/rules`,
        },
      ]),
      ...((includeDatabase === true) ? [{
        permission: 'Account > D1 > Edit',
        path: `/accounts/${accountId}/d1/database`,
      }] : []),
    ];
    const missing: Lib_Cloudflare_Runner_FindMissingPermissions_Missing = [];

    for (const probe of probes) {
      if (await Runner.hasPermission(token, probe['path']) === false) {
        missing.push(probe['permission']);
      }
    }

    return missing;
  }

  /**
   * Lib - Cloudflare - Find Zone.
   *
   * Looks up a zone by exact name and returns its IDs and name, or undefined when
   * Cloudflare has no such zone for the token. A failed request throws.
   *
   * @param {Lib_Cloudflare_Runner_FindZone_Token} token - Token.
   * @param {Lib_Cloudflare_Runner_FindZone_Name}  name  - Name.
   *
   * @returns {Lib_Cloudflare_Runner_FindZone_Returns}
   *
   * @since 2.2.0
   */
  public static async findZone(token: Lib_Cloudflare_Runner_FindZone_Token, name: Lib_Cloudflare_Runner_FindZone_Name): Lib_Cloudflare_Runner_FindZone_Returns {
    const envelope: Lib_Cloudflare_Runner_FindZone_Envelope = await Runner.read(token, `/zones?name=${name}`);

    if (envelope['success'] === false) {
      return undefined;
    }

    const zones: Lib_Cloudflare_Runner_FindZone_Zones = cloudflareZonesSchema.parse(envelope['result']);
    const firstZone: Lib_Cloudflare_Runner_FindZone_FirstZone = zones[0];

    if (firstZone === undefined) {
      return undefined;
    }

    return {
      zoneId: firstZone['id'],
      accountId: firstZone['account']['id'],
      zoneName: firstZone['name'],
    };
  }

  /**
   * Lib - Cloudflare - Get Latest Deployment ID.
   *
   * Reads the ID of a Worker's newest deployment, or undefined when the Worker
   * doesn't exist yet. Any other failure throws, so the answer is never a guess.
   *
   * @param {Lib_Cloudflare_Runner_GetLatestDeploymentId_Token}      token      - Token.
   * @param {Lib_Cloudflare_Runner_GetLatestDeploymentId_AccountId}  accountId  - Account id.
   * @param {Lib_Cloudflare_Runner_GetLatestDeploymentId_WorkerName} workerName - Worker name.
   *
   * @returns {Lib_Cloudflare_Runner_GetLatestDeploymentId_Returns}
   *
   * @since UNRELEASED
   */
  public static async getLatestDeploymentId(token: Lib_Cloudflare_Runner_GetLatestDeploymentId_Token, accountId: Lib_Cloudflare_Runner_GetLatestDeploymentId_AccountId, workerName: Lib_Cloudflare_Runner_GetLatestDeploymentId_WorkerName): Lib_Cloudflare_Runner_GetLatestDeploymentId_Returns {
    const path: Lib_Cloudflare_Runner_GetLatestDeploymentId_Path = `/accounts/${accountId}/workers/scripts/${workerName}/deployments`;
    const sent: Lib_Cloudflare_Runner_GetLatestDeploymentId_Sent = await Runner.send(token, 'GET', path, undefined);

    if (sent['status'] === 404) {
      return undefined;
    }

    if (sent['envelope']['success'] === false) {
      throw new Error(`Cloudflare API GET ${path} failed: ${Runner.describeErrors(sent['envelope'])}`);
    }

    const deployments: Lib_Cloudflare_Runner_GetLatestDeploymentId_Deployments = cloudflareWorkerDeploymentsSchema.parse(sent['envelope']['result']);
    const latest: Lib_Cloudflare_Runner_GetLatestDeploymentId_Latest = deployments['deployments'][0];

    return (latest === undefined) ? undefined : latest['id'];
  }

  /**
   * Lib - Cloudflare - Get Worker Database Ids.
   *
   * Reads the IDs of the D1 databases the deployed Worker binds, or undefined when
   * the Worker doesn't exist. Any other failure throws.
   *
   * @param {Lib_Cloudflare_Runner_GetWorkerDatabaseIds_Token}      token      - Token.
   * @param {Lib_Cloudflare_Runner_GetWorkerDatabaseIds_AccountId}  accountId  - Account id.
   * @param {Lib_Cloudflare_Runner_GetWorkerDatabaseIds_WorkerName} workerName - Worker name.
   *
   * @returns {Lib_Cloudflare_Runner_GetWorkerDatabaseIds_Returns}
   *
   * @since UNRELEASED
   */
  public static async getWorkerDatabaseIds(token: Lib_Cloudflare_Runner_GetWorkerDatabaseIds_Token, accountId: Lib_Cloudflare_Runner_GetWorkerDatabaseIds_AccountId, workerName: Lib_Cloudflare_Runner_GetWorkerDatabaseIds_WorkerName): Lib_Cloudflare_Runner_GetWorkerDatabaseIds_Returns {
    const path: Lib_Cloudflare_Runner_GetWorkerDatabaseIds_Path = `/accounts/${accountId}/workers/scripts/${workerName}/settings`;
    const sent: Lib_Cloudflare_Runner_GetWorkerDatabaseIds_Sent = await Runner.send(token, 'GET', path, undefined);

    if (sent['status'] === 404) {
      return undefined;
    }

    if (sent['envelope']['success'] === false) {
      throw new Error(`Cloudflare API GET ${path} failed: ${Runner.describeErrors(sent['envelope'])}`);
    }

    const settings: Lib_Cloudflare_Runner_GetWorkerDatabaseIds_Settings = cloudflareWorkerSettingsSchema.parse(sent['envelope']['result']);
    const databaseIds: Lib_Cloudflare_Runner_GetWorkerDatabaseIds_DatabaseIds = [];

    for (const binding of settings['bindings'] ?? []) {
      if (binding['type'] === 'd1' && binding['id'] !== undefined) {
        databaseIds.push(binding['id']);
      }
    }

    return databaseIds;
  }

  /**
   * Lib - Cloudflare - Get Workers Subdomain.
   *
   * Reads the account's workers.dev subdomain, or undefined when the account hasn't
   * chosen one yet. Any other failure throws.
   *
   * @param {Lib_Cloudflare_Runner_GetWorkersSubdomain_Token}     token     - Token.
   * @param {Lib_Cloudflare_Runner_GetWorkersSubdomain_AccountId} accountId - Account id.
   *
   * @returns {Lib_Cloudflare_Runner_GetWorkersSubdomain_Returns}
   *
   * @since UNRELEASED
   */
  public static async getWorkersSubdomain(token: Lib_Cloudflare_Runner_GetWorkersSubdomain_Token, accountId: Lib_Cloudflare_Runner_GetWorkersSubdomain_AccountId): Lib_Cloudflare_Runner_GetWorkersSubdomain_Returns {
    const path: Lib_Cloudflare_Runner_GetWorkersSubdomain_Path = `/accounts/${encodeURIComponent(accountId)}/workers/subdomain`;
    const sent: Lib_Cloudflare_Runner_GetWorkersSubdomain_Sent = await Runner.send(token, 'GET', path, undefined);

    // 10007 is Cloudflare's "no workers.dev subdomain yet" answer.
    if (
      sent['status'] === 404
      || (sent['envelope']['errors'] ?? []).some((error) => error['code'] === 10007) === true
    ) {
      return undefined;
    }

    if (sent['envelope']['success'] === false) {
      throw new Error(`Cloudflare API GET ${path} failed: ${Runner.describeErrors(sent['envelope'])}`);
    }

    const result: Lib_Cloudflare_Runner_GetWorkersSubdomain_Result = cloudflareWorkersSubdomainSchema.parse(sent['envelope']['result']);
    const subdomain: Lib_Cloudflare_Runner_GetWorkersSubdomain_Subdomain = result['subdomain'];

    if (
      subdomain === undefined
      || subdomain === null
      || subdomain === ''
    ) {
      return undefined;
    }

    // The subdomain goes into a URL and a message, so anything but one DNS label is refused.
    if (dnsLabelPattern.test(subdomain) === false) {
      throw new Error(`Cloudflare API GET ${path} returned a workers.dev subdomain that could not be read.`);
    }

    return subdomain;
  }

  /**
   * Lib - Cloudflare - List Accounts.
   *
   * Reads every page of accounts the API token can reach, as each ID and name. Throws
   * with Cloudflare's error details when it can't.
   *
   * @param {Lib_Cloudflare_Runner_ListAccounts_Token} token - Token.
   *
   * @returns {Lib_Cloudflare_Runner_ListAccounts_Returns}
   *
   * @since UNRELEASED
   */
  public static async listAccounts(token: Lib_Cloudflare_Runner_ListAccounts_Token): Lib_Cloudflare_Runner_ListAccounts_Returns {
    return Runner.readAccountPages(token, 1);
  }

  /**
   * Lib - Cloudflare - List Worker Domains.
   *
   * Reads the zone's Workers custom domains as each hostname and the Worker it
   * belongs to. Throws with Cloudflare's error details when it can't.
   *
   * @param {Lib_Cloudflare_Runner_ListWorkerDomains_Token}     token     - Token.
   * @param {Lib_Cloudflare_Runner_ListWorkerDomains_AccountId} accountId - Account id.
   * @param {Lib_Cloudflare_Runner_ListWorkerDomains_ZoneId}    zoneId    - Zone id.
   *
   * @returns {Lib_Cloudflare_Runner_ListWorkerDomains_Returns}
   *
   * @since 2.2.0
   */
  public static async listWorkerDomains(token: Lib_Cloudflare_Runner_ListWorkerDomains_Token, accountId: Lib_Cloudflare_Runner_ListWorkerDomains_AccountId, zoneId: Lib_Cloudflare_Runner_ListWorkerDomains_ZoneId): Lib_Cloudflare_Runner_ListWorkerDomains_Returns {
    const path: Lib_Cloudflare_Runner_ListWorkerDomains_Path = `/accounts/${accountId}/workers/domains?zone_id=${zoneId}`;
    const envelope: Lib_Cloudflare_Runner_ListWorkerDomains_Envelope = await Runner.read(token, path);

    if (envelope['success'] === false) {
      const errorDetails: Lib_Cloudflare_Runner_ListWorkerDomains_ErrorDetails = (envelope['errors'] ?? []).map((error) => `${String(error['code'])}: ${error['message']}`).join(', ');

      throw new Error(`Cloudflare API GET ${path} failed: ${errorDetails}`);
    }

    const domains: Lib_Cloudflare_Runner_ListWorkerDomains_Domains = cloudflareWorkerDomainsSchema.parse(envelope['result']);

    return domains.map((domain) => ({
      hostname: domain['hostname'],
      workerName: domain['service'],
    }));
  }

  /**
   * Lib - Cloudflare - List Worker Secret Names.
   *
   * Reads the names of a Worker's secrets; Cloudflare never returns their values.
   * A Worker that doesn't exist yet has none.
   *
   * @param {Lib_Cloudflare_Runner_ListWorkerSecretNames_Token}      token      - Token.
   * @param {Lib_Cloudflare_Runner_ListWorkerSecretNames_AccountId}  accountId  - Account id.
   * @param {Lib_Cloudflare_Runner_ListWorkerSecretNames_WorkerName} workerName - Worker name.
   *
   * @returns {Lib_Cloudflare_Runner_ListWorkerSecretNames_Returns}
   *
   * @since UNRELEASED
   */
  public static async listWorkerSecretNames(token: Lib_Cloudflare_Runner_ListWorkerSecretNames_Token, accountId: Lib_Cloudflare_Runner_ListWorkerSecretNames_AccountId, workerName: Lib_Cloudflare_Runner_ListWorkerSecretNames_WorkerName): Lib_Cloudflare_Runner_ListWorkerSecretNames_Returns {
    const path: Lib_Cloudflare_Runner_ListWorkerSecretNames_Path = `/accounts/${accountId}/workers/scripts/${workerName}/secrets`;
    const sent: Lib_Cloudflare_Runner_ListWorkerSecretNames_Sent = await Runner.send(token, 'GET', path, undefined);

    if (sent['status'] === 404) {
      return [];
    }

    if (sent['envelope']['success'] === false) {
      throw new Error(`Cloudflare API GET ${path} failed: ${Runner.describeErrors(sent['envelope'])}`);
    }

    const secrets: Lib_Cloudflare_Runner_ListWorkerSecretNames_Secrets = cloudflareWorkerSecretsSchema.parse(sent['envelope']['result']);

    return secrets.map((secret) => secret['name']);
  }

  /**
   * Lib - Cloudflare - Put Worker Secret.
   *
   * Uploads one secret to a Worker. A Worker that doesn't exist yet is reported, so
   * the caller can upload again once the first deploy created it.
   *
   * @param {Lib_Cloudflare_Runner_PutWorkerSecret_Token}      token      - Token.
   * @param {Lib_Cloudflare_Runner_PutWorkerSecret_AccountId}  accountId  - Account id.
   * @param {Lib_Cloudflare_Runner_PutWorkerSecret_WorkerName} workerName - Worker name.
   * @param {Lib_Cloudflare_Runner_PutWorkerSecret_Name}       name       - Name.
   * @param {Lib_Cloudflare_Runner_PutWorkerSecret_Value}      value      - Value.
   *
   * @returns {Lib_Cloudflare_Runner_PutWorkerSecret_Returns}
   *
   * @since UNRELEASED
   */
  public static async putWorkerSecret(token: Lib_Cloudflare_Runner_PutWorkerSecret_Token, accountId: Lib_Cloudflare_Runner_PutWorkerSecret_AccountId, workerName: Lib_Cloudflare_Runner_PutWorkerSecret_WorkerName, name: Lib_Cloudflare_Runner_PutWorkerSecret_Name, value: Lib_Cloudflare_Runner_PutWorkerSecret_Value): Lib_Cloudflare_Runner_PutWorkerSecret_Returns {
    const path: Lib_Cloudflare_Runner_PutWorkerSecret_Path = `/accounts/${accountId}/workers/scripts/${workerName}/secrets`;
    const sent: Lib_Cloudflare_Runner_PutWorkerSecret_Sent = await Runner.send(token, 'PUT', path, {
      name,
      text: value,
      type: 'secret_text',
    });

    if (sent['status'] === 404) {
      return 'missing_worker';
    }

    if (sent['envelope']['success'] === false) {
      throw new Error(`Cloudflare API PUT ${path} failed: ${Runner.describeErrors(sent['envelope'])}`);
    }

    return 'saved';
  }

  /**
   * Lib - Cloudflare - Restore D1 Database.
   *
   * Rewinds a D1 database to a point in time with Time Travel. A refusal, such as a time
   * outside the window, is returned; an answer that leaves the outcome unknown throws.
   *
   * @param {Lib_Cloudflare_Runner_RestoreD1Database_Token}      token      - Token.
   * @param {Lib_Cloudflare_Runner_RestoreD1Database_AccountId}  accountId  - Account id.
   * @param {Lib_Cloudflare_Runner_RestoreD1Database_DatabaseId} databaseId - Database id.
   * @param {Lib_Cloudflare_Runner_RestoreD1Database_Timestamp}  timestamp  - Timestamp.
   *
   * @returns {Lib_Cloudflare_Runner_RestoreD1Database_Returns}
   *
   * @since UNRELEASED
   */
  public static async restoreD1Database(token: Lib_Cloudflare_Runner_RestoreD1Database_Token, accountId: Lib_Cloudflare_Runner_RestoreD1Database_AccountId, databaseId: Lib_Cloudflare_Runner_RestoreD1Database_DatabaseId, timestamp: Lib_Cloudflare_Runner_RestoreD1Database_Timestamp): Lib_Cloudflare_Runner_RestoreD1Database_Returns {
    const path: Lib_Cloudflare_Runner_RestoreD1Database_Path = `/accounts/${accountId}/d1/database/${databaseId}/time_travel/restore?timestamp=${encodeURIComponent(timestamp)}`;
    const sent: Lib_Cloudflare_Runner_RestoreD1Database_Sent = await Runner.send(token, 'POST', path, undefined);

    if (sent['envelope']['success'] === true) {
      return {
        status: 'restored',
        details: undefined,
      };
    }

    const errorDetails: Lib_Cloudflare_Runner_RestoreD1Database_ErrorDetails = Runner.describeErrors(sent['envelope']);

    // A server error may still finish the restore later, so it isn't reported as a refusal.
    if (sent['status'] >= 500) {
      throw new Error(`Cloudflare API POST ${path} failed: ${errorDetails}`);
    }

    return {
      status: 'rejected',
      details: errorDetails,
    };
  }

  /**
   * Lib - Cloudflare - Run D1 Batch.
   *
   * Sends statements to a D1 database as one batch and returns each statement's
   * rows and changed-row count. A failed batch throws with Cloudflare's message.
   *
   * @param {Lib_Cloudflare_Runner_RunD1Batch_Token}      token      - Token.
   * @param {Lib_Cloudflare_Runner_RunD1Batch_AccountId}  accountId  - Account id.
   * @param {Lib_Cloudflare_Runner_RunD1Batch_DatabaseId} databaseId - Database id.
   * @param {Lib_Cloudflare_Runner_RunD1Batch_Statements} statements - Statements.
   *
   * @returns {Lib_Cloudflare_Runner_RunD1Batch_Returns}
   *
   * @since UNRELEASED
   */
  public static async runD1Batch(token: Lib_Cloudflare_Runner_RunD1Batch_Token, accountId: Lib_Cloudflare_Runner_RunD1Batch_AccountId, databaseId: Lib_Cloudflare_Runner_RunD1Batch_DatabaseId, statements: Lib_Cloudflare_Runner_RunD1Batch_Statements): Lib_Cloudflare_Runner_RunD1Batch_Returns {
    const path: Lib_Cloudflare_Runner_RunD1Batch_Path = `/accounts/${accountId}/d1/database/${databaseId}/query`;
    const sent: Lib_Cloudflare_Runner_RunD1Batch_Sent = await Runner.send(token, 'POST', path, { batch: statements });

    if (sent['envelope']['success'] === false) {
      throw new Error(`Cloudflare API POST ${path} failed: ${Runner.describeErrors(sent['envelope'])}`);
    }

    const queryResults: Lib_Cloudflare_Runner_RunD1Batch_QueryResults = cloudflareD1QueryResultsSchema.parse(sent['envelope']['result']);

    return queryResults.map((queryResult) => ({
      results: queryResult['results'] ?? [],
      changes: (queryResult['meta'] === null || queryResult['meta'] === undefined) ? 0 : queryResult['meta']['changes'] ?? 0,
    }));
  }

  /**
   * Lib - Cloudflare - Verify Token.
   *
   * Reports whether Cloudflare accepts the token. User tokens verify at
   * /user/tokens/verify; account-owned tokens verify at the endpoint of an account
   * they belong to. Network and parsing failures count as an invalid token.
   *
   * @param {Lib_Cloudflare_Runner_VerifyToken_Token} token - Token.
   *
   * @returns {Lib_Cloudflare_Runner_VerifyToken_Returns}
   *
   * @since 2.2.0
   */
  public static async verifyToken(token: Lib_Cloudflare_Runner_VerifyToken_Token): Lib_Cloudflare_Runner_VerifyToken_Returns {
    if (await Runner.isActiveToken(token, '/user/tokens/verify') === true) {
      return true;
    }

    let accounts: Lib_Cloudflare_Runner_VerifyToken_Accounts = [];

    try {
      accounts = await Runner.listAccounts(token);
    } catch {
      return false;
    }

    for (const account of accounts) {
      if (await Runner.isActiveToken(token, `/accounts/${encodeURIComponent(account['id'])}/tokens/verify`) === true) {
        return true;
      }
    }

    return false;
  }

  /**
   * Lib - Cloudflare - Describe Errors.
   *
   * Joins an envelope's errors as code and message pairs, the way every failed
   * call reports them.
   *
   * @param {Lib_Cloudflare_Runner_DescribeErrors_Envelope} envelope - Envelope.
   *
   * @private
   *
   * @returns {Lib_Cloudflare_Runner_DescribeErrors_Returns}
   *
   * @since UNRELEASED
   */
  private static describeErrors(envelope: Lib_Cloudflare_Runner_DescribeErrors_Envelope): Lib_Cloudflare_Runner_DescribeErrors_Returns {
    return (envelope['errors'] ?? []).map((error) => `${String(error['code'])}: ${error['message']}`).join(', ');
  }

  /**
   * Lib - Cloudflare - Read Account Pages.
   *
   * Reads the accounts from the given page onward, stopping at Cloudflare's page count
   * (or a short page without one) and after 100 pages at most. A refused page throws.
   *
   * @param {Lib_Cloudflare_Runner_ReadAccountPages_Token} token - Token.
   * @param {Lib_Cloudflare_Runner_ReadAccountPages_Page}  page  - Page.
   *
   * @private
   *
   * @returns {Lib_Cloudflare_Runner_ReadAccountPages_Returns}
   *
   * @since UNRELEASED
   */
  private static async readAccountPages(token: Lib_Cloudflare_Runner_ReadAccountPages_Token, page: Lib_Cloudflare_Runner_ReadAccountPages_Page): Lib_Cloudflare_Runner_ReadAccountPages_Returns {
    if (page > accountsMaxPages) {
      throw new Error(`Stopped listing Cloudflare accounts after ${String(accountsMaxPages)} pages because the list did not end.`);
    }

    const path: Lib_Cloudflare_Runner_ReadAccountPages_Path = `/accounts?page=${String(page)}&per_page=${String(accountsPerPage)}`;
    const envelope: Lib_Cloudflare_Runner_ReadAccountPages_Envelope = await Runner.read(token, path);

    if (envelope['success'] === false) {
      throw new Error(`Cloudflare API GET ${path} failed: ${Runner.describeErrors(envelope)}`);
    }

    const pageAccounts: Lib_Cloudflare_Runner_ReadAccountPages_PageAccounts = cloudflareAccountsSchema.parse(envelope['result']);
    const accounts: Lib_Cloudflare_Runner_ReadAccountPages_Accounts = pageAccounts.map((account) => ({
      id: account['id'],
      name: account['name'],
    }));
    const totalPages: Lib_Cloudflare_Runner_ReadAccountPages_TotalPages = (envelope['result_info'] === undefined || envelope['result_info'] === null) ? undefined : envelope['result_info']['total_pages'];
    const hasMore: Lib_Cloudflare_Runner_ReadAccountPages_HasMore = (totalPages !== undefined) ? page < totalPages : pageAccounts['length'] >= accountsPerPage;

    if (hasMore === false) {
      return accounts;
    }

    return [
      ...accounts,
      ...(await Runner.readAccountPages(token, page + 1)),
    ];
  }

  /**
   * Lib - Cloudflare - Has Permission.
   *
   * Reads one endpoint and reports whether Cloudflare answered with success.
   * Network and parsing failures count as a missing permission.
   *
   * @param {Lib_Cloudflare_Runner_HasPermission_Token} token - Token.
   * @param {Lib_Cloudflare_Runner_HasPermission_Path}  path  - Path.
   *
   * @private
   *
   * @returns {Lib_Cloudflare_Runner_HasPermission_Returns}
   *
   * @since 2.2.0
   */
  private static async hasPermission(token: Lib_Cloudflare_Runner_HasPermission_Token, path: Lib_Cloudflare_Runner_HasPermission_Path): Lib_Cloudflare_Runner_HasPermission_Returns {
    try {
      const envelope: Lib_Cloudflare_Runner_HasPermission_Envelope = await Runner.read(token, path);

      return envelope['success'];
    } catch {
      return false;
    }
  }

  /**
   * Lib - Cloudflare - Is Active Token.
   *
   * Reads one token verify endpoint and reports whether Cloudflare accepts the token
   * and calls it active. Network and parsing failures count as an invalid token.
   *
   * @param {Lib_Cloudflare_Runner_IsActiveToken_Token} token - Token.
   * @param {Lib_Cloudflare_Runner_IsActiveToken_Path}  path  - Path.
   *
   * @private
   *
   * @returns {Lib_Cloudflare_Runner_IsActiveToken_Returns}
   *
   * @since UNRELEASED
   */
  private static async isActiveToken(token: Lib_Cloudflare_Runner_IsActiveToken_Token, path: Lib_Cloudflare_Runner_IsActiveToken_Path): Lib_Cloudflare_Runner_IsActiveToken_Returns {
    try {
      const envelope: Lib_Cloudflare_Runner_IsActiveToken_Envelope = await Runner.read(token, path);

      if (envelope['success'] === false) {
        return false;
      }

      const verified: Lib_Cloudflare_Runner_IsActiveToken_Verified = cloudflareTokenVerifySchema.parse(envelope['result']);

      return verified['status'] === 'active';
    } catch {
      return false;
    }
  }

  /**
   * Lib - Cloudflare - Read.
   *
   * Sends an authenticated GET to the Cloudflare v4 API and returns its validated
   * envelope. A network failure or an answer that isn't an envelope throws.
   *
   * @param {Lib_Cloudflare_Runner_Read_Token} token - Token.
   * @param {Lib_Cloudflare_Runner_Read_Path}  path  - Path.
   *
   * @private
   *
   * @returns {Lib_Cloudflare_Runner_Read_Returns}
   *
   * @since 2.2.0
   */
  private static async read(token: Lib_Cloudflare_Runner_Read_Token, path: Lib_Cloudflare_Runner_Read_Path): Lib_Cloudflare_Runner_Read_Returns {
    const response: Lib_Cloudflare_Runner_Read_Response = await fetch(`${CLOUDFLARE_API_BASE}${path}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const responseData: Lib_Cloudflare_Runner_Read_ResponseData = await response.json();

    return cloudflareEnvelopeSchema.parse(responseData);
  }

  /**
   * Lib - Cloudflare - Send.
   *
   * Sends an authenticated request with an optional JSON body to the Cloudflare v4
   * API and returns the HTTP status with the validated envelope.
   *
   * @param {Lib_Cloudflare_Runner_Send_Token}  token  - Token.
   * @param {Lib_Cloudflare_Runner_Send_Method} method - Method.
   * @param {Lib_Cloudflare_Runner_Send_Path}   path   - Path.
   * @param {Lib_Cloudflare_Runner_Send_Body}   body   - Body.
   *
   * @private
   *
   * @returns {Lib_Cloudflare_Runner_Send_Returns}
   *
   * @since UNRELEASED
   */
  private static async send(token: Lib_Cloudflare_Runner_Send_Token, method: Lib_Cloudflare_Runner_Send_Method, path: Lib_Cloudflare_Runner_Send_Path, body: Lib_Cloudflare_Runner_Send_Body): Lib_Cloudflare_Runner_Send_Returns {
    const headers: Lib_Cloudflare_Runner_Send_Headers = { Authorization: `Bearer ${token}` };

    if (body !== undefined) {
      Reflect.set(headers, 'Content-Type', 'application/json');
    }

    const response: Lib_Cloudflare_Runner_Send_Response = await fetch(`${CLOUDFLARE_API_BASE}${path}`, {
      method,
      headers,
      ...((body === undefined) ? {} : { body: JSON.stringify(body) }),
    });
    const responseData: Lib_Cloudflare_Runner_Send_ResponseData = await response.json();

    return {
      status: response['status'],
      envelope: cloudflareEnvelopeSchema.parse(responseData),
    };
  }
}
