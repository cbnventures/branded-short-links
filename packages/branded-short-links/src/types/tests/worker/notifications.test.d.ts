import type { MockInstance, vi } from 'vitest';

import type { Lib_Schema_Config } from '../../lib/schema.d.ts';

/**
 * Tests - Worker - Notifications.
 *
 * @since 2.2.0
 */
export type Tests_Worker_Notifications_FetchMock = ReturnType<typeof vi.fn>;

export type Tests_Worker_Notifications_MockConfig = Lib_Schema_Config & {};

/**
 * Tests - Worker - Notifications - Create Mock Ctx.
 *
 * @since 2.2.0
 */
export type Tests_Worker_Notifications_CreateMockCtx_Returns = [ExecutionContext, Promise<unknown>[]];

export type Tests_Worker_Notifications_CreateMockCtx_Pending = Promise<unknown>[];

export type Tests_Worker_Notifications_CreateMockCtx_Ctx = ExecutionContext;

export type Tests_Worker_Notifications_CreateMockCtx_Promise = Promise<unknown>;

export type Tests_Worker_Notifications_CreateMockCtx_Opaque = unknown;

/**
 * Tests - Worker - Notifications - Notification Payload At.
 *
 * @since 2.2.0
 */
export type Tests_Worker_Notifications_NotificationPayloadAt_Index = number;

export type Tests_Worker_Notifications_NotificationPayloadAt_Returns = Record<string, unknown>;

export type Tests_Worker_Notifications_NotificationPayloadAt_Call = unknown[];

export type Tests_Worker_Notifications_NotificationPayloadAt_Options = unknown;

export type Tests_Worker_Notifications_NotificationPayloadAt_Body = unknown;

/**
 * Tests - Worker - Notifications - Run Request.
 *
 * @since 2.2.0
 */
export type Tests_Worker_Notifications_RunRequest_Config = Lib_Schema_Config & {};

export type Tests_Worker_Notifications_RunRequest_Url = string;

export type Tests_Worker_Notifications_RunRequest_Init = RequestInit | undefined;

export type Tests_Worker_Notifications_RunRequest_Returns = Promise<Response>;

export type Tests_Worker_Notifications_RunRequest_MockCtx = [ExecutionContext, Promise<unknown>[]];

export type Tests_Worker_Notifications_RunRequest_Response = Response;

/**
 * Tests - Worker - Notifications - Run Worker Request.
 *
 * @since 2.2.0
 */
export type Tests_Worker_Notifications_RunWorkerRequest_RawConfig = unknown;

export type Tests_Worker_Notifications_RunWorkerRequest_Url = string;

export type Tests_Worker_Notifications_RunWorkerRequest_Returns = Promise<Response>;

export type Tests_Worker_Notifications_RunWorkerRequest_MockCtx = [ExecutionContext, Promise<unknown>[]];

export type Tests_Worker_Notifications_RunWorkerRequest_Response = Response;

/**
 * Tests - Worker - Notifications - Worker Notifications - Does Not Notify On An Ordinary Successful Short Link Click.
 *
 * @since 2.2.0
 */
export type Tests_Worker_Notifications_WorkerNotifications_DoesNotNotifyOnAnOrdinarySuccessfulShortLinkClick_Returns = Promise<void>;

/**
 * Tests - Worker - Notifications - Worker Notifications - Fires App Sign In Rejected On An Unauthorized App Request.
 *
 * @since 2.2.0
 */
export type Tests_Worker_Notifications_WorkerNotifications_FiresAppSignInRejectedOnAnUnauthorizedAppRequest_Returns = Promise<void>;

/**
 * Tests - Worker - Notifications - Worker Notifications - Fires Config Error When The Worker Returns 500.
 *
 * @since 2.2.0
 */
export type Tests_Worker_Notifications_WorkerNotifications_FiresConfigErrorWhenTheWorkerReturns500_Returns = Promise<void>;

/**
 * Tests - Worker - Notifications - Worker Notifications - Fires Tracker Failed With Tracker Context When Delivery Rejects.
 *
 * @since 2.2.0
 */
export type Tests_Worker_Notifications_WorkerNotifications_FiresTrackerFailedWithTrackerContextWhenDeliveryRejects_Returns = Promise<void>;

/**
 * Tests - Worker - Notifications - Worker Notifications - Fires Unknown Short Link On The Branded HTML 404 Path.
 *
 * @since 2.2.0
 */
export type Tests_Worker_Notifications_WorkerNotifications_FiresUnknownShortLinkOnTheBrandedHTML404Path_Returns = Promise<void>;

/**
 * Tests - Worker - Notifications - Worker Notifications - Fires Unknown Short Link On The JSON Root 404 Path.
 *
 * @since 2.2.0
 */
export type Tests_Worker_Notifications_WorkerNotifications_FiresUnknownShortLinkOnTheJSONRoot404Path_Returns = Promise<void>;

/**
 * Tests - Worker - Notifications - Worker Notifications - Includes The Suppressed Count In The Next Eligible Notification.
 *
 * @since 2.2.0
 */
export type Tests_Worker_Notifications_WorkerNotifications_IncludesTheSuppressedCountInTheNextEligibleNotification_Returns = Promise<void>;

/**
 * Tests - Worker - Notifications - Worker Notifications - Logs Notifier Failures Without Recursive Notification.
 *
 * @since 2.2.0
 */
export type Tests_Worker_Notifications_WorkerNotifications_LogsNotifierFailuresWithoutRecursiveNotification_WarnSpy = MockInstance;

/**
 * Tests - Worker - Notifications - Worker Notifications - Rate Limits Visitor Controlled Events Per Isolate.
 *
 * @since 2.2.0
 */
export type Tests_Worker_Notifications_WorkerNotifications_RateLimitsVisitorControlledEventsPerIsolate_Returns = Promise<void>;

/**
 * Tests - Worker - Notifications - Worker Notifications - Respects Each Notifier Event Filter.
 *
 * @since 2.2.0
 */
export type Tests_Worker_Notifications_WorkerNotifications_RespectsEachNotifierEventFilter_Returns = Promise<void>;
