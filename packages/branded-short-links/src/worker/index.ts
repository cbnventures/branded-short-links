import { configSchema } from '../lib/schema.js';
import { handleRequest } from './handlers.js';

import type {
  Worker_Index_CreateWorker_Fetch_Ctx,
  Worker_Index_CreateWorker_Fetch_Env,
  Worker_Index_CreateWorker_Fetch_Request,
  Worker_Index_CreateWorker_Fetch_Returns,
  Worker_Index_CreateWorker_RawConfig,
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
 * @since 2.1.2
 */
function createWorker(rawConfig: Worker_Index_CreateWorker_RawConfig): Worker_Index_CreateWorker_Returns {
  const result: Worker_Index_CreateWorker_Result = configSchema.safeParse(rawConfig);

  return {
    async fetch(
      request: Worker_Index_CreateWorker_Fetch_Request,
      _env: Worker_Index_CreateWorker_Fetch_Env,
      ctx: Worker_Index_CreateWorker_Fetch_Ctx,
    ): Worker_Index_CreateWorker_Fetch_Returns {
      if (result['success'] === false) {
        console.info(JSON.stringify(result['error']['issues']));

        return new Response(JSON.stringify({
          status: 'error',
          message: 'Invalid configuration',
        }, null, 2), {
          status: 500,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      return handleRequest(request, result['data'], ctx);
    },
  };
}

export {
  createWorker,
};
