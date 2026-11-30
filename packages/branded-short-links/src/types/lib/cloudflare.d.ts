import type { Shared_CloudflareWorkerDomain, Shared_CloudflareZone } from '../shared.d.ts';
import type {
  Lib_Schema_CloudflareEnvelope,
  Lib_Schema_CloudflareWorkerDomains,
  Lib_Schema_CloudflareZone,
  Lib_Schema_CloudflareZones,
} from './schema.d.ts';

/**
 * Lib - Cloudflare - Runner - Find Missing Permissions.
 *
 * @since 2.2.0
 */
export type Lib_Cloudflare_Runner_FindMissingPermissions_Token = string;

export type Lib_Cloudflare_Runner_FindMissingPermissions_ZoneId = string;

export type Lib_Cloudflare_Runner_FindMissingPermissions_AccountId = string;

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
 * Lib - Cloudflare - Runner - Has Permission.
 *
 * @since 2.2.0
 */
export type Lib_Cloudflare_Runner_HasPermission_Token = string;

export type Lib_Cloudflare_Runner_HasPermission_Path = string;

export type Lib_Cloudflare_Runner_HasPermission_Returns = Promise<boolean>;

export type Lib_Cloudflare_Runner_HasPermission_Envelope = { [Key in keyof Lib_Schema_CloudflareEnvelope]: Lib_Schema_CloudflareEnvelope[Key] };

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
 * Lib - Cloudflare - Runner - Verify Token.
 *
 * @since 2.2.0
 */
export type Lib_Cloudflare_Runner_VerifyToken_Token = string;

export type Lib_Cloudflare_Runner_VerifyToken_Returns = Promise<boolean>;

export type Lib_Cloudflare_Runner_VerifyToken_Envelope = { [Key in keyof Lib_Schema_CloudflareEnvelope]: Lib_Schema_CloudflareEnvelope[Key] };
