import {
  configSchema,
  notifiersSchema,
} from '../lib/schema.js';
import { createDatabaseWorker } from './database-handlers.js';
import { handleRequest } from './handlers.js';
import { sendEventNotification } from './notify.js';

import type {
  Worker_Index_CreateWorker_ConfigErrorNotifiers,
  Worker_Index_CreateWorker_Fetch_Ctx,
  Worker_Index_CreateWorker_Fetch_Env,
  Worker_Index_CreateWorker_Fetch_NotificationPromise,
  Worker_Index_CreateWorker_Fetch_Request,
  Worker_Index_CreateWorker_Fetch_RequestUrl,
  Worker_Index_CreateWorker_Fetch_Returns,
  Worker_Index_CreateWorker_IsDatabaseMode,
  Worker_Index_CreateWorker_NotifiersResult,
  Worker_Index_CreateWorker_RawConfig,
  Worker_Index_CreateWorker_RawConfigRecord,
  Worker_Index_CreateWorker_RawNotifiers,
  Worker_Index_CreateWorker_RawSettings,
  Worker_Index_CreateWorker_Result,
  Worker_Index_CreateWorker_Returns,
  Worker_Index_CreateWorker_Scheduled_Returns,
} from '../types/worker/index.d.ts';

/**
 * Worker - Create Worker.
 *
 * Builds the Worker handlers around the config bundled at deploy time. The config is
 * validated once when the Worker starts instead of on every request.
 *
 * @param {Worker_Index_CreateWorker_RawConfig} rawConfig - Raw config.
 *
 * @returns {Worker_Index_CreateWorker_Returns}
 *
 * @since 2.2.0
 */
function createWorker(rawConfig: Worker_Index_CreateWorker_RawConfig): Worker_Index_CreateWorker_Returns {
  const rawConfigRecord: Worker_Index_CreateWorker_RawConfigRecord = (typeof rawConfig === 'object' && rawConfig !== null) ? rawConfig as Worker_Index_CreateWorker_RawConfigRecord : {};
  const rawNotifiers: Worker_Index_CreateWorker_RawNotifiers = rawConfigRecord['notifiers'];
  const notifiersResult: Worker_Index_CreateWorker_NotifiersResult = notifiersSchema.safeParse(rawNotifiers);
  const configErrorNotifiers: Worker_Index_CreateWorker_ConfigErrorNotifiers = (notifiersResult['success'] === true) ? notifiersResult['data'] : [];
  const rawSettings: Worker_Index_CreateWorker_RawSettings = rawConfigRecord['settings'];
  const isDatabaseMode: Worker_Index_CreateWorker_IsDatabaseMode = (
    typeof rawSettings === 'object'
    && rawSettings !== null
    && Reflect.get(rawSettings, 'mode') === 'database'
  );

  // Database mode keeps links, trackers, and app access in D1. Config mode below is unchanged.
  if (isDatabaseMode === true) {
    return createDatabaseWorker(rawConfig, configErrorNotifiers);
  }

  const result: Worker_Index_CreateWorker_Result = configSchema.safeParse(rawConfig);

  return {
    async fetch(
      request: Worker_Index_CreateWorker_Fetch_Request,
      env: Worker_Index_CreateWorker_Fetch_Env,
      ctx: Worker_Index_CreateWorker_Fetch_Ctx,
    ): Worker_Index_CreateWorker_Fetch_Returns {
      if (result['success'] === false) {
        console.info(JSON.stringify(result['error']['issues']));

        const requestUrl: Worker_Index_CreateWorker_Fetch_RequestUrl = new URL(request['url']);
        const notificationPromise: Worker_Index_CreateWorker_Fetch_NotificationPromise = sendEventNotification(configErrorNotifiers, 'config-error', {
          path: requestUrl['pathname'],
          error: 'Invalid configuration',
        }, env['BRANDED_SHORT_LINKS_EMAIL']);

        ctx.waitUntil(notificationPromise);

        return new Response(JSON.stringify({
          status: 'error',
          message: 'Invalid configuration',
        }, null, 2), {
          status: 500,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      return handleRequest(request, result['data'], ctx, env['BRANDED_SHORT_LINKS_EMAIL'], env['BSL_SIGN_IN_RATE_LIMIT'], env['BSL_TOKEN_PEPPER']);
    },
    async scheduled(): Worker_Index_CreateWorker_Scheduled_Returns {
      // Config mode has no cron work; only Database mode prunes old records.
      return;
    },
  };
}

export {
  createWorker,
};
