import {
  cloudflareEnvelopeSchema,
  cloudflareWorkerDomainsSchema,
  cloudflareZonesSchema,
} from './schema.js';

import type {
  Lib_Cloudflare_Runner_FindMissingPermissions_AccountId,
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
  Lib_Cloudflare_Runner_HasPermission_Envelope,
  Lib_Cloudflare_Runner_HasPermission_Path,
  Lib_Cloudflare_Runner_HasPermission_Returns,
  Lib_Cloudflare_Runner_HasPermission_Token,
  Lib_Cloudflare_Runner_ListWorkerDomains_AccountId,
  Lib_Cloudflare_Runner_ListWorkerDomains_Domains,
  Lib_Cloudflare_Runner_ListWorkerDomains_Envelope,
  Lib_Cloudflare_Runner_ListWorkerDomains_ErrorDetails,
  Lib_Cloudflare_Runner_ListWorkerDomains_Path,
  Lib_Cloudflare_Runner_ListWorkerDomains_Returns,
  Lib_Cloudflare_Runner_ListWorkerDomains_Token,
  Lib_Cloudflare_Runner_ListWorkerDomains_ZoneId,
  Lib_Cloudflare_Runner_Read_Path,
  Lib_Cloudflare_Runner_Read_Response,
  Lib_Cloudflare_Runner_Read_ResponseData,
  Lib_Cloudflare_Runner_Read_Returns,
  Lib_Cloudflare_Runner_Read_Token,
  Lib_Cloudflare_Runner_VerifyToken_Envelope,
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
 * Lib - Cloudflare.
 *
 * Client for the Cloudflare APIs deploy uses. URLs, the auth header, and response
 * shapes stay here, and deploy only sees Branded Short Links-owned shapes.
 *
 * @since 2.2.0
 */
export class Runner {
  /**
   * Lib - Cloudflare - Find Missing Permissions.
   *
   * Reads one endpoint per permission group deploy needs and names each group the
   * token can't reach. Any failure on a probe counts as a missing permission.
   *
   * @param {Lib_Cloudflare_Runner_FindMissingPermissions_Token}     token     - Token.
   * @param {Lib_Cloudflare_Runner_FindMissingPermissions_ZoneId}    zoneId    - Zone id.
   * @param {Lib_Cloudflare_Runner_FindMissingPermissions_AccountId} accountId - Account id.
   *
   * @returns {Lib_Cloudflare_Runner_FindMissingPermissions_Returns}
   *
   * @since 2.2.0
   */
  public static async findMissingPermissions(token: Lib_Cloudflare_Runner_FindMissingPermissions_Token, zoneId: Lib_Cloudflare_Runner_FindMissingPermissions_ZoneId, accountId: Lib_Cloudflare_Runner_FindMissingPermissions_AccountId): Lib_Cloudflare_Runner_FindMissingPermissions_Returns {
    const probes: Lib_Cloudflare_Runner_FindMissingPermissions_Probes = [
      {
        permission: 'Account > Workers Scripts > Edit',
        path: `/accounts/${accountId}/workers/scripts`,
      },
      {
        permission: 'Zone > Workers Routes > Edit',
        path: `/zones/${zoneId}/workers/routes`,
      },
      {
        // Required because the zone has email routing enabled (shared with ntfy-reverse-proxy).
        permission: 'Zone > Email Routing Rules > Edit',
        path: `/zones/${zoneId}/email/routing/rules`,
      },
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
   * Lib - Cloudflare - Verify Token.
   *
   * Calls the token verify endpoint and reports whether Cloudflare accepts the
   * token. Network and parsing failures count as an invalid token.
   *
   * @param {Lib_Cloudflare_Runner_VerifyToken_Token} token - Token.
   *
   * @returns {Lib_Cloudflare_Runner_VerifyToken_Returns}
   *
   * @since 2.2.0
   */
  public static async verifyToken(token: Lib_Cloudflare_Runner_VerifyToken_Token): Lib_Cloudflare_Runner_VerifyToken_Returns {
    try {
      const envelope: Lib_Cloudflare_Runner_VerifyToken_Envelope = await Runner.read(token, '/user/tokens/verify');

      return envelope['success'];
    } catch {
      return false;
    }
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
}
