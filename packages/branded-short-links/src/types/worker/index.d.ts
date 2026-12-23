import type { z } from 'zod';

import type {
  Lib_Schema_Config,
  Lib_Schema_Config_Notifiers,
} from '../lib/schema.d.ts';
import type { Shared_D1WorkerEnv } from '../shared.d.ts';

/**
 * Worker - Index - Create Worker.
 *
 * @since 2.2.0
 */
export type Worker_Index_CreateWorker_RawConfig = unknown;

export type Worker_Index_CreateWorker_Returns_FetchRequest = Request;

export type Worker_Index_CreateWorker_Returns_FetchEnv = Shared_D1WorkerEnv<D1Database, SendEmail>;

export type Worker_Index_CreateWorker_Returns_FetchCtx = ExecutionContext;

export type Worker_Index_CreateWorker_Returns_FetchReturns = Promise<Response>;

export type Worker_Index_CreateWorker_Returns_Fetch = (request: Worker_Index_CreateWorker_Returns_FetchRequest, env: Worker_Index_CreateWorker_Returns_FetchEnv, ctx: Worker_Index_CreateWorker_Returns_FetchCtx) => Worker_Index_CreateWorker_Returns_FetchReturns;

export type Worker_Index_CreateWorker_Returns_ScheduledController = ScheduledController;

export type Worker_Index_CreateWorker_Returns_ScheduledEnv = Shared_D1WorkerEnv<D1Database, SendEmail>;

export type Worker_Index_CreateWorker_Returns_ScheduledCtx = ExecutionContext;

export type Worker_Index_CreateWorker_Returns_ScheduledReturns = Promise<void>;

export type Worker_Index_CreateWorker_Returns_Scheduled = (controller: Worker_Index_CreateWorker_Returns_ScheduledController, env: Worker_Index_CreateWorker_Returns_ScheduledEnv, ctx: Worker_Index_CreateWorker_Returns_ScheduledCtx) => Worker_Index_CreateWorker_Returns_ScheduledReturns;

export type Worker_Index_CreateWorker_Returns = {
  fetch: Worker_Index_CreateWorker_Returns_Fetch;
  scheduled: Worker_Index_CreateWorker_Returns_Scheduled;
};

export type Worker_Index_CreateWorker_RawConfigRecord = Record<string, unknown>;

export type Worker_Index_CreateWorker_RawNotifiers = unknown;

export type Worker_Index_CreateWorker_NotifiersResult = z.ZodSafeParseResult<Lib_Schema_Config_Notifiers>;

export type Worker_Index_CreateWorker_ConfigErrorNotifiers = Array<Lib_Schema_Config_Notifiers[number] & {}>;

export type Worker_Index_CreateWorker_RawSettings = unknown;

export type Worker_Index_CreateWorker_IsDatabaseMode = boolean;

export type Worker_Index_CreateWorker_Result = z.ZodSafeParseResult<Lib_Schema_Config>;

/**
 * Worker - Index - Create Worker - Fetch.
 *
 * @since 2.2.0
 */
export type Worker_Index_CreateWorker_Fetch_Request = Request;

export type Worker_Index_CreateWorker_Fetch_Env = Shared_D1WorkerEnv<D1Database, SendEmail>;

export type Worker_Index_CreateWorker_Fetch_Ctx = ExecutionContext;

export type Worker_Index_CreateWorker_Fetch_Returns = Promise<Response>;

export type Worker_Index_CreateWorker_Fetch_RequestUrl = URL;

export type Worker_Index_CreateWorker_Fetch_NotificationPromise = Promise<void>;

/**
 * Worker - Index - Create Worker - Scheduled.
 *
 * @since UNRELEASED
 */
export type Worker_Index_CreateWorker_Scheduled_Returns = Promise<void>;
