import type {
  Shared_CloudflareAccount,
  Shared_CloudflareD1CreateOutcome,
  Shared_CloudflareD1Database,
  Shared_CloudflareD1RestoreOutcome,
  Shared_CloudflareD1Result,
  Shared_CloudflareD1Statement,
  Shared_CloudflareWorkerDomain,
  Shared_CloudflareZone,
} from '../shared.d.ts';
import type {
  Lib_Schema_CloudflareAccounts,
  Lib_Schema_CloudflareD1Database,
  Lib_Schema_CloudflareD1Databases,
  Lib_Schema_CloudflareD1QueryResults,
  Lib_Schema_CloudflareEnvelope,
  Lib_Schema_CloudflareTokenVerify,
  Lib_Schema_CloudflareWorkerDeployment,
  Lib_Schema_CloudflareWorkerDeployments,
  Lib_Schema_CloudflareWorkerDomains,
  Lib_Schema_CloudflareWorkerSecrets,
  Lib_Schema_CloudflareWorkerSettings,
  Lib_Schema_CloudflareWorkersSubdomain,
  Lib_Schema_CloudflareZone,
  Lib_Schema_CloudflareZones,
} from './schema.d.ts';

/**
 * Lib - Cloudflare - Runner - Create D1 Database.
 *
 * @since UNRELEASED
 */
export type Lib_Cloudflare_Runner_CreateD1Database_Token = string;

export type Lib_Cloudflare_Runner_CreateD1Database_AccountId = string;

export type Lib_Cloudflare_Runner_CreateD1Database_Name = string;

export type Lib_Cloudflare_Runner_CreateD1Database_Returns = Promise<Shared_CloudflareD1CreateOutcome>;

export type Lib_Cloudflare_Runner_CreateD1Database_Path = string;

export type Lib_Cloudflare_Runner_CreateD1Database_Sent_Status = number;

export type Lib_Cloudflare_Runner_CreateD1Database_Sent_Envelope = { [Key in keyof Lib_Schema_CloudflareEnvelope]: Lib_Schema_CloudflareEnvelope[Key] };

export type Lib_Cloudflare_Runner_CreateD1Database_Sent = {
  status: Lib_Cloudflare_Runner_CreateD1Database_Sent_Status;
  envelope: Lib_Cloudflare_Runner_CreateD1Database_Sent_Envelope;
};

export type Lib_Cloudflare_Runner_CreateD1Database_ErrorDetails = string;

export type Lib_Cloudflare_Runner_CreateD1Database_Database = { [Key in keyof Lib_Schema_CloudflareD1Database]: Lib_Schema_CloudflareD1Database[Key] };

/**
 * Lib - Cloudflare - Runner - Delete D1 Database.
 *
 * @since UNRELEASED
 */
export type Lib_Cloudflare_Runner_DeleteD1Database_Token = string;

export type Lib_Cloudflare_Runner_DeleteD1Database_AccountId = string;

export type Lib_Cloudflare_Runner_DeleteD1Database_DatabaseId = string;

export type Lib_Cloudflare_Runner_DeleteD1Database_Returns = Promise<'deleted' | 'missing'>;

export type Lib_Cloudflare_Runner_DeleteD1Database_Path = string;

export type Lib_Cloudflare_Runner_DeleteD1Database_Sent_Status = number;

export type Lib_Cloudflare_Runner_DeleteD1Database_Sent_Envelope = { [Key in keyof Lib_Schema_CloudflareEnvelope]: Lib_Schema_CloudflareEnvelope[Key] };

export type Lib_Cloudflare_Runner_DeleteD1Database_Sent = {
  status: Lib_Cloudflare_Runner_DeleteD1Database_Sent_Status;
  envelope: Lib_Cloudflare_Runner_DeleteD1Database_Sent_Envelope;
};

/**
 * Lib - Cloudflare - Runner - Describe Errors.
 *
 * @since UNRELEASED
 */
export type Lib_Cloudflare_Runner_DescribeErrors_Envelope = { [Key in keyof Lib_Schema_CloudflareEnvelope]: Lib_Schema_CloudflareEnvelope[Key] };

export type Lib_Cloudflare_Runner_DescribeErrors_Returns = string;

/**
 * Lib - Cloudflare - Runner - Find D1 Database.
 *
 * @since UNRELEASED
 */
export type Lib_Cloudflare_Runner_FindD1Database_Token = string;

export type Lib_Cloudflare_Runner_FindD1Database_AccountId = string;

export type Lib_Cloudflare_Runner_FindD1Database_Name = string;

export type Lib_Cloudflare_Runner_FindD1Database_Returns = Promise<Shared_CloudflareD1Database | undefined>;

export type Lib_Cloudflare_Runner_FindD1Database_Path = string;

export type Lib_Cloudflare_Runner_FindD1Database_Envelope = { [Key in keyof Lib_Schema_CloudflareEnvelope]: Lib_Schema_CloudflareEnvelope[Key] };

export type Lib_Cloudflare_Runner_FindD1Database_Databases = { [Key in keyof Lib_Schema_CloudflareD1Databases]: Lib_Schema_CloudflareD1Databases[Key] };

export type Lib_Cloudflare_Runner_FindD1Database_Database = Lib_Schema_CloudflareD1Database | undefined;

/**
 * Lib - Cloudflare - Runner - Find Missing Permissions.
 *
 * @since 2.2.0
 */
export type Lib_Cloudflare_Runner_FindMissingPermissions_Token = string;

export type Lib_Cloudflare_Runner_FindMissingPermissions_ZoneId = string | undefined;

export type Lib_Cloudflare_Runner_FindMissingPermissions_AccountId = string;

export type Lib_Cloudflare_Runner_FindMissingPermissions_IncludeDatabase = boolean;

export type Lib_Cloudflare_Runner_FindMissingPermissions_Returns = Promise<Lib_Cloudflare_Runner_FindMissingPermissions_Missing>;

export type Lib_Cloudflare_Runner_FindMissingPermissions_Probe_Permission = string;

export type Lib_Cloudflare_Runner_FindMissingPermissions_Probe_Path = string;

export type Lib_Cloudflare_Runner_FindMissingPermissions_Probe = {
  permission: Lib_Cloudflare_Runner_FindMissingPermissions_Probe_Permission;
  path: Lib_Cloudflare_Runner_FindMissingPermissions_Probe_Path;
};

export type Lib_Cloudflare_Runner_FindMissingPermissions_Probes = Lib_Cloudflare_Runner_FindMissingPermissions_Probe[];

export type Lib_Cloudflare_Runner_FindMissingPermissions_Permission = string;

export type Lib_Cloudflare_Runner_FindMissingPermissions_Missing = Lib_Cloudflare_Runner_FindMissingPermissions_Permission[];

/**
 * Lib - Cloudflare - Runner - Find Zone.
 *
 * @since 2.2.0
 */
export type Lib_Cloudflare_Runner_FindZone_Token = string;

export type Lib_Cloudflare_Runner_FindZone_Name = string;

export type Lib_Cloudflare_Runner_FindZone_Returns = Promise<Shared_CloudflareZone | undefined>;

export type Lib_Cloudflare_Runner_FindZone_Envelope = { [Key in keyof Lib_Schema_CloudflareEnvelope]: Lib_Schema_CloudflareEnvelope[Key] };

export type Lib_Cloudflare_Runner_FindZone_Zones = { [Key in keyof Lib_Schema_CloudflareZones]: Lib_Schema_CloudflareZones[Key] };

export type Lib_Cloudflare_Runner_FindZone_FirstZone = Lib_Schema_CloudflareZone | undefined;

/**
 * Lib - Cloudflare - Runner - Get Latest Deployment Id.
 *
 * @since UNRELEASED
 */
export type Lib_Cloudflare_Runner_GetLatestDeploymentId_Token = string;

export type Lib_Cloudflare_Runner_GetLatestDeploymentId_AccountId = string;

export type Lib_Cloudflare_Runner_GetLatestDeploymentId_WorkerName = string;

export type Lib_Cloudflare_Runner_GetLatestDeploymentId_Returns = Promise<string | undefined>;

export type Lib_Cloudflare_Runner_GetLatestDeploymentId_Path = string;

export type Lib_Cloudflare_Runner_GetLatestDeploymentId_Sent_Status = number;

export type Lib_Cloudflare_Runner_GetLatestDeploymentId_Sent_Envelope = { [Key in keyof Lib_Schema_CloudflareEnvelope]: Lib_Schema_CloudflareEnvelope[Key] };

export type Lib_Cloudflare_Runner_GetLatestDeploymentId_Sent = {
  status: Lib_Cloudflare_Runner_GetLatestDeploymentId_Sent_Status;
  envelope: Lib_Cloudflare_Runner_GetLatestDeploymentId_Sent_Envelope;
};

export type Lib_Cloudflare_Runner_GetLatestDeploymentId_Deployments = { [Key in keyof Lib_Schema_CloudflareWorkerDeployments]: Lib_Schema_CloudflareWorkerDeployments[Key] };

export type Lib_Cloudflare_Runner_GetLatestDeploymentId_Latest = Lib_Schema_CloudflareWorkerDeployment | undefined;

/**
 * Lib - Cloudflare - Runner - Get Worker Database Ids.
 *
 * @since UNRELEASED
 */
export type Lib_Cloudflare_Runner_GetWorkerDatabaseIds_Token = string;

export type Lib_Cloudflare_Runner_GetWorkerDatabaseIds_AccountId = string;

export type Lib_Cloudflare_Runner_GetWorkerDatabaseIds_WorkerName = string;

export type Lib_Cloudflare_Runner_GetWorkerDatabaseIds_Returns = Promise<string[] | undefined>;

export type Lib_Cloudflare_Runner_GetWorkerDatabaseIds_Path = string;

export type Lib_Cloudflare_Runner_GetWorkerDatabaseIds_Sent_Status = number;

export type Lib_Cloudflare_Runner_GetWorkerDatabaseIds_Sent_Envelope = { [Key in keyof Lib_Schema_CloudflareEnvelope]: Lib_Schema_CloudflareEnvelope[Key] };

export type Lib_Cloudflare_Runner_GetWorkerDatabaseIds_Sent = {
  status: Lib_Cloudflare_Runner_GetWorkerDatabaseIds_Sent_Status;
  envelope: Lib_Cloudflare_Runner_GetWorkerDatabaseIds_Sent_Envelope;
};

export type Lib_Cloudflare_Runner_GetWorkerDatabaseIds_Settings = { [Key in keyof Lib_Schema_CloudflareWorkerSettings]: Lib_Schema_CloudflareWorkerSettings[Key] };

export type Lib_Cloudflare_Runner_GetWorkerDatabaseIds_DatabaseIds = string[];

/**
 * Lib - Cloudflare - Runner - Get Workers Subdomain.
 *
 * @since UNRELEASED
 */
export type Lib_Cloudflare_Runner_GetWorkersSubdomain_Token = string;

export type Lib_Cloudflare_Runner_GetWorkersSubdomain_AccountId = string;

export type Lib_Cloudflare_Runner_GetWorkersSubdomain_Returns = Promise<string | undefined>;

export type Lib_Cloudflare_Runner_GetWorkersSubdomain_Path = string;

export type Lib_Cloudflare_Runner_GetWorkersSubdomain_Sent_Status = number;

export type Lib_Cloudflare_Runner_GetWorkersSubdomain_Sent_Envelope = { [Key in keyof Lib_Schema_CloudflareEnvelope]: Lib_Schema_CloudflareEnvelope[Key] };

export type Lib_Cloudflare_Runner_GetWorkersSubdomain_Sent = {
  status: Lib_Cloudflare_Runner_GetWorkersSubdomain_Sent_Status;
  envelope: Lib_Cloudflare_Runner_GetWorkersSubdomain_Sent_Envelope;
};

export type Lib_Cloudflare_Runner_GetWorkersSubdomain_Result = Lib_Schema_CloudflareWorkersSubdomain & {};

export type Lib_Cloudflare_Runner_GetWorkersSubdomain_Subdomain = string | null | undefined;

/**
 * Lib - Cloudflare - Runner - Has Permission.
 *
 * @since 2.2.0
 */
export type Lib_Cloudflare_Runner_HasPermission_Token = string;

export type Lib_Cloudflare_Runner_HasPermission_Path = string;

export type Lib_Cloudflare_Runner_HasPermission_Returns = Promise<boolean>;

export type Lib_Cloudflare_Runner_HasPermission_Envelope = { [Key in keyof Lib_Schema_CloudflareEnvelope]: Lib_Schema_CloudflareEnvelope[Key] };

/**
 * Lib - Cloudflare - Runner - Is Active Token.
 *
 * @since UNRELEASED
 */
export type Lib_Cloudflare_Runner_IsActiveToken_Token = string;

export type Lib_Cloudflare_Runner_IsActiveToken_Path = string;

export type Lib_Cloudflare_Runner_IsActiveToken_Returns = Promise<boolean>;

export type Lib_Cloudflare_Runner_IsActiveToken_Envelope = { [Key in keyof Lib_Schema_CloudflareEnvelope]: Lib_Schema_CloudflareEnvelope[Key] };

export type Lib_Cloudflare_Runner_IsActiveToken_Verified = { [Key in keyof Lib_Schema_CloudflareTokenVerify]: Lib_Schema_CloudflareTokenVerify[Key] };

/**
 * Lib - Cloudflare - Runner - List Accounts.
 *
 * @since UNRELEASED
 */
export type Lib_Cloudflare_Runner_ListAccounts_Token = string;

export type Lib_Cloudflare_Runner_ListAccounts_Returns = Promise<Shared_CloudflareAccount[]>;

/**
 * Lib - Cloudflare - Runner - List Worker Domains.
 *
 * @since 2.2.0
 */
export type Lib_Cloudflare_Runner_ListWorkerDomains_Token = string;

export type Lib_Cloudflare_Runner_ListWorkerDomains_AccountId = string;

export type Lib_Cloudflare_Runner_ListWorkerDomains_ZoneId = string;

export type Lib_Cloudflare_Runner_ListWorkerDomains_Returns = Promise<Shared_CloudflareWorkerDomain[]>;

export type Lib_Cloudflare_Runner_ListWorkerDomains_Path = string;

export type Lib_Cloudflare_Runner_ListWorkerDomains_Envelope = { [Key in keyof Lib_Schema_CloudflareEnvelope]: Lib_Schema_CloudflareEnvelope[Key] };

export type Lib_Cloudflare_Runner_ListWorkerDomains_ErrorDetails = string;

export type Lib_Cloudflare_Runner_ListWorkerDomains_Domains = { [Key in keyof Lib_Schema_CloudflareWorkerDomains]: Lib_Schema_CloudflareWorkerDomains[Key] };

/**
 * Lib - Cloudflare - Runner - List Worker Secret Names.
 *
 * @since UNRELEASED
 */
export type Lib_Cloudflare_Runner_ListWorkerSecretNames_Token = string;

export type Lib_Cloudflare_Runner_ListWorkerSecretNames_AccountId = string;

export type Lib_Cloudflare_Runner_ListWorkerSecretNames_WorkerName = string;

export type Lib_Cloudflare_Runner_ListWorkerSecretNames_Returns = Promise<string[]>;

export type Lib_Cloudflare_Runner_ListWorkerSecretNames_Path = string;

export type Lib_Cloudflare_Runner_ListWorkerSecretNames_Sent_Status = number;

export type Lib_Cloudflare_Runner_ListWorkerSecretNames_Sent_Envelope = { [Key in keyof Lib_Schema_CloudflareEnvelope]: Lib_Schema_CloudflareEnvelope[Key] };

export type Lib_Cloudflare_Runner_ListWorkerSecretNames_Sent = {
  status: Lib_Cloudflare_Runner_ListWorkerSecretNames_Sent_Status;
  envelope: Lib_Cloudflare_Runner_ListWorkerSecretNames_Sent_Envelope;
};

export type Lib_Cloudflare_Runner_ListWorkerSecretNames_Secrets = { [Key in keyof Lib_Schema_CloudflareWorkerSecrets]: Lib_Schema_CloudflareWorkerSecrets[Key] };

/**
 * Lib - Cloudflare - Runner - Put Worker Secret.
 *
 * @since UNRELEASED
 */
export type Lib_Cloudflare_Runner_PutWorkerSecret_Token = string;

export type Lib_Cloudflare_Runner_PutWorkerSecret_AccountId = string;

export type Lib_Cloudflare_Runner_PutWorkerSecret_WorkerName = string;

export type Lib_Cloudflare_Runner_PutWorkerSecret_Name = string;

export type Lib_Cloudflare_Runner_PutWorkerSecret_Value = string;

export type Lib_Cloudflare_Runner_PutWorkerSecret_Returns = Promise<'saved' | 'missing_worker'>;

export type Lib_Cloudflare_Runner_PutWorkerSecret_Path = string;

export type Lib_Cloudflare_Runner_PutWorkerSecret_Sent_Status = number;

export type Lib_Cloudflare_Runner_PutWorkerSecret_Sent_Envelope = { [Key in keyof Lib_Schema_CloudflareEnvelope]: Lib_Schema_CloudflareEnvelope[Key] };

export type Lib_Cloudflare_Runner_PutWorkerSecret_Sent = {
  status: Lib_Cloudflare_Runner_PutWorkerSecret_Sent_Status;
  envelope: Lib_Cloudflare_Runner_PutWorkerSecret_Sent_Envelope;
};

/**
 * Lib - Cloudflare - Runner - Read.
 *
 * @since 2.2.0
 */
export type Lib_Cloudflare_Runner_Read_Token = string;

export type Lib_Cloudflare_Runner_Read_Path = string;

export type Lib_Cloudflare_Runner_Read_Returns = Promise<Lib_Schema_CloudflareEnvelope>;

export type Lib_Cloudflare_Runner_Read_Response = Response;

export type Lib_Cloudflare_Runner_Read_ResponseData = unknown;

/**
 * Lib - Cloudflare - Runner - Read Account Pages.
 *
 * @since UNRELEASED
 */
export type Lib_Cloudflare_Runner_ReadAccountPages_Token = string;

export type Lib_Cloudflare_Runner_ReadAccountPages_Page = number;

export type Lib_Cloudflare_Runner_ReadAccountPages_Returns = Promise<Shared_CloudflareAccount[]>;

export type Lib_Cloudflare_Runner_ReadAccountPages_Path = string;

export type Lib_Cloudflare_Runner_ReadAccountPages_Envelope = { [Key in keyof Lib_Schema_CloudflareEnvelope]: Lib_Schema_CloudflareEnvelope[Key] };

export type Lib_Cloudflare_Runner_ReadAccountPages_PageAccounts = { [Key in keyof Lib_Schema_CloudflareAccounts]: Lib_Schema_CloudflareAccounts[Key] };

export type Lib_Cloudflare_Runner_ReadAccountPages_Accounts = Shared_CloudflareAccount[];

export type Lib_Cloudflare_Runner_ReadAccountPages_TotalPages = number | undefined;

export type Lib_Cloudflare_Runner_ReadAccountPages_HasMore = boolean;

/**
 * Lib - Cloudflare - Restore D1 Database.
 *
 * @since UNRELEASED
 */
export type Lib_Cloudflare_Runner_RestoreD1Database_Token = string;

export type Lib_Cloudflare_Runner_RestoreD1Database_AccountId = string;

export type Lib_Cloudflare_Runner_RestoreD1Database_DatabaseId = string;

export type Lib_Cloudflare_Runner_RestoreD1Database_Timestamp = string;

export type Lib_Cloudflare_Runner_RestoreD1Database_Returns = Promise<Shared_CloudflareD1RestoreOutcome>;

export type Lib_Cloudflare_Runner_RestoreD1Database_Path = string;

export type Lib_Cloudflare_Runner_RestoreD1Database_Sent_Status = number;

export type Lib_Cloudflare_Runner_RestoreD1Database_Sent_Envelope = { [Key in keyof Lib_Schema_CloudflareEnvelope]: Lib_Schema_CloudflareEnvelope[Key] };

export type Lib_Cloudflare_Runner_RestoreD1Database_Sent = {
  status: Lib_Cloudflare_Runner_RestoreD1Database_Sent_Status;
  envelope: Lib_Cloudflare_Runner_RestoreD1Database_Sent_Envelope;
};

export type Lib_Cloudflare_Runner_RestoreD1Database_ErrorDetails = string;

/**
 * Lib - Cloudflare - Runner - Run D1 Batch.
 *
 * @since UNRELEASED
 */
export type Lib_Cloudflare_Runner_RunD1Batch_Token = string;

export type Lib_Cloudflare_Runner_RunD1Batch_AccountId = string;

export type Lib_Cloudflare_Runner_RunD1Batch_DatabaseId = string;

export type Lib_Cloudflare_Runner_RunD1Batch_Statements = Shared_CloudflareD1Statement[];

export type Lib_Cloudflare_Runner_RunD1Batch_Returns = Promise<Shared_CloudflareD1Result[]>;

export type Lib_Cloudflare_Runner_RunD1Batch_Path = string;

export type Lib_Cloudflare_Runner_RunD1Batch_Sent_Status = number;

export type Lib_Cloudflare_Runner_RunD1Batch_Sent_Envelope = { [Key in keyof Lib_Schema_CloudflareEnvelope]: Lib_Schema_CloudflareEnvelope[Key] };

export type Lib_Cloudflare_Runner_RunD1Batch_Sent = {
  status: Lib_Cloudflare_Runner_RunD1Batch_Sent_Status;
  envelope: Lib_Cloudflare_Runner_RunD1Batch_Sent_Envelope;
};

export type Lib_Cloudflare_Runner_RunD1Batch_QueryResults = { [Key in keyof Lib_Schema_CloudflareD1QueryResults]: Lib_Schema_CloudflareD1QueryResults[Key] };

/**
 * Lib - Cloudflare - Runner - Send.
 *
 * @since UNRELEASED
 */
export type Lib_Cloudflare_Runner_Send_Token = string;

export type Lib_Cloudflare_Runner_Send_Method = 'DELETE' | 'GET' | 'POST' | 'PUT';

export type Lib_Cloudflare_Runner_Send_Path = string;

export type Lib_Cloudflare_Runner_Send_Body = Record<string, unknown> | undefined;

export type Lib_Cloudflare_Runner_Send_Returns_Value_Status = number;

export type Lib_Cloudflare_Runner_Send_Returns_Value_Envelope = Lib_Schema_CloudflareEnvelope;

export type Lib_Cloudflare_Runner_Send_Returns_Value = {
  status: Lib_Cloudflare_Runner_Send_Returns_Value_Status;
  envelope: Lib_Cloudflare_Runner_Send_Returns_Value_Envelope;
};

export type Lib_Cloudflare_Runner_Send_Returns = Promise<Lib_Cloudflare_Runner_Send_Returns_Value>;

export type Lib_Cloudflare_Runner_Send_Headers = Record<string, string>;

export type Lib_Cloudflare_Runner_Send_Response = Response;

export type Lib_Cloudflare_Runner_Send_ResponseData = unknown;

/**
 * Lib - Cloudflare - Runner - Verify Token.
 *
 * @since 2.2.0
 */
export type Lib_Cloudflare_Runner_VerifyToken_Token = string;

export type Lib_Cloudflare_Runner_VerifyToken_Returns = Promise<boolean>;

export type Lib_Cloudflare_Runner_VerifyToken_Accounts = Shared_CloudflareAccount[];
