import {
  configSchema,
  notifiersSchema,
} from '../lib/schema.js';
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
  Worker_Index_CreateWorker_NotifiersResult,
  Worker_Index_CreateWorker_RawConfig,
  Worker_Index_CreateWorker_RawConfigRecord,
  Worker_Index_CreateWorker_RawNotifiers,
  Worker_Index_CreateWorker_Result,
  Worker_Index_CreateWorker_Returns,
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
  const result: Worker_Index_CreateWorker_Result = configSchema.safeParse(rawConfig);
  const rawConfigRecord: Worker_Index_CreateWorker_RawConfigRecord = (typeof rawConfig === 'object' && rawConfig !== null) ? rawConfig as Worker_Index_CreateWorker_RawConfigRecord : {};
  const rawNotifiers: Worker_Index_CreateWorker_RawNotifiers = rawConfigRecord['notifiers'];
  const notifiersResult: Worker_Index_CreateWorker_NotifiersResult = notifiersSchema.safeParse(rawNotifiers);
  const configErrorNotifiers: Worker_Index_CreateWorker_ConfigErrorNotifiers = (notifiersResult['success'] === true) ? notifiersResult['data'] : [];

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

      return handleRequest(request, result['data'], ctx, env['BRANDED_SHORT_LINKS_EMAIL']);
    },
  };
}

export {
  createWorker,
};
