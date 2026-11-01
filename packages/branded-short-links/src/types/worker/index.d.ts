import type { z } from 'zod';

import type { Lib_Schema_Config } from '../lib/schema.d.ts';

/**
 * Worker - Index - Create Worker.
 *
 * @since 2.1.2
 */
export type Worker_Index_CreateWorker_RawConfig = unknown;

export type Worker_Index_CreateWorker_Returns_FetchRequest = Request;

export type Worker_Index_CreateWorker_Returns_FetchEnv = unknown;

export type Worker_Index_CreateWorker_Returns_FetchCtx = ExecutionContext;

export type Worker_Index_CreateWorker_Returns_FetchReturns = Promise<Response>;

export type Worker_Index_CreateWorker_Returns_Fetch = (request: Worker_Index_CreateWorker_Returns_FetchRequest, env: Worker_Index_CreateWorker_Returns_FetchEnv, ctx: Worker_Index_CreateWorker_Returns_FetchCtx) => Worker_Index_CreateWorker_Returns_FetchReturns;

export type Worker_Index_CreateWorker_Returns = {
  fetch: Worker_Index_CreateWorker_Returns_Fetch;
};

export type Worker_Index_CreateWorker_Result = z.ZodSafeParseResult<Lib_Schema_Config>;

/**
 * Worker - Index - Create Worker - Fetch.
 *
 * @since 2.1.2
 */
export type Worker_Index_CreateWorker_Fetch_Request = Request;

export type Worker_Index_CreateWorker_Fetch_Env = unknown;

export type Worker_Index_CreateWorker_Fetch_Ctx = ExecutionContext;

export type Worker_Index_CreateWorker_Fetch_Returns = Promise<Response>;
