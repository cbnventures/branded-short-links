import type { Lib_Schema_NotifierConfig } from '../lib/schema.d.ts';
import type {
  Shared_NotificationEvent,
  Shared_NotificationPayload,
  Shared_NotificationPayload_Details,
} from '../shared.d.ts';

/**
 * Worker - Notify - Rate Limit Milliseconds.
 *
 * @since 2.2.0
 */
/**
 * Worker - Notify - Database Error Rate Limit Milliseconds.
 *
 * @since UNRELEASED
 */
export type Worker_Notify_DatabaseErrorRateLimitMilliseconds = number;

/**
 * Worker - Notify - Rate Limits.
 *
 * @since 2.2.0
 */
export type Worker_Notify_NotificationRateLimits_State_SentAt = number;

export type Worker_Notify_NotificationRateLimits_State_Suppressed = number;

export type Worker_Notify_NotificationRateLimits_State = {
  sentAt: Worker_Notify_NotificationRateLimits_State_SentAt;
  suppressed: Worker_Notify_NotificationRateLimits_State_Suppressed;
};

export type Worker_Notify_NotificationRateLimits = Map<Shared_NotificationEvent, Worker_Notify_NotificationRateLimits_State>;

/**
 * Worker - Notify - Reset Notification Rate Limits.
 *
 * @since 2.2.0
 */
export type Worker_Notify_ResetNotificationRateLimits_Returns = void;

/**
 * Worker - Notify - Run With Timeout.
 *
 * @since 2.2.0
 */
export type Worker_Notify_RunWithTimeout_Operation = Promise<unknown>;

export type Worker_Notify_RunWithTimeout_Controller = AbortController;

export type Worker_Notify_RunWithTimeout_Returns = Promise<void>;

export type Worker_Notify_RunWithTimeout_TimeoutId = ReturnType<typeof setTimeout> | undefined;

export type Worker_Notify_RunWithTimeout_Timeout = Promise<void>;

/**
 * Worker - Notify - Send Event Notification.
 *
 * @since 2.2.0
 */
export type Worker_Notify_SendEventNotification_Notifiers = Lib_Schema_NotifierConfig[];

export type Worker_Notify_SendEventNotification_Event = Shared_NotificationEvent;

export type Worker_Notify_SendEventNotification_Details = Omit<Shared_NotificationPayload_Details, 'suppressed'>;

export type Worker_Notify_SendEventNotification_EmailBinding = SendEmail | undefined;

export type Worker_Notify_SendEventNotification_OccurredAt = number | undefined;

export type Worker_Notify_SendEventNotification_Returns = Promise<void>;

export type Worker_Notify_SendEventNotification_SelectedNotifiers = Array<Lib_Schema_NotifierConfig & {}>;

export type Worker_Notify_SendEventNotification_Events = Shared_NotificationEvent[] | readonly Shared_NotificationEvent[];

export type Worker_Notify_SendEventNotification_Suppressed = number;

export type Worker_Notify_SendEventNotification_RateLimitMilliseconds = number;

export type Worker_Notify_SendEventNotification_CurrentRateLimit_SentAt = number;

export type Worker_Notify_SendEventNotification_CurrentRateLimit_Suppressed = number;

export type Worker_Notify_SendEventNotification_CurrentRateLimit = {
  sentAt: Worker_Notify_SendEventNotification_CurrentRateLimit_SentAt;
  suppressed: Worker_Notify_SendEventNotification_CurrentRateLimit_Suppressed;
} | undefined;

export type Worker_Notify_SendEventNotification_Elapsed = number;

export type Worker_Notify_SendEventNotification_Payload = Shared_NotificationPayload;

/**
 * Worker - Notify - Send Notification.
 *
 * @since 2.2.0
 */
export type Worker_Notify_SendNotification_Notifier = Lib_Schema_NotifierConfig;

export type Worker_Notify_SendNotification_Payload = Shared_NotificationPayload;

export type Worker_Notify_SendNotification_EmailBinding = SendEmail | undefined;

export type Worker_Notify_SendNotification_Returns = Promise<void>;

export type Worker_Notify_SendNotification_Controller = AbortController;

export type Worker_Notify_SendNotification_Operation = Promise<void>;

/**
 * Worker - Notify - Send Notifications.
 *
 * @since 2.2.0
 */
export type Worker_Notify_SendNotifications_Notifiers = Lib_Schema_NotifierConfig[];

export type Worker_Notify_SendNotifications_Payload = Shared_NotificationPayload;

export type Worker_Notify_SendNotifications_EmailBinding = SendEmail | undefined;

export type Worker_Notify_SendNotifications_Returns = Promise<void>;

export type Worker_Notify_SendNotifications_Request = Promise<void>;

export type Worker_Notify_SendNotifications_Requests = Worker_Notify_SendNotifications_Request[];

export type Worker_Notify_SendNotifications_Results = PromiseSettledResult<void>[];

export type Worker_Notify_SendNotifications_Result = PromiseSettledResult<void> | undefined;

export type Worker_Notify_SendNotifications_Notifier = Lib_Schema_NotifierConfig | undefined;

export type Worker_Notify_SendNotifications_Reason = unknown;

export type Worker_Notify_SendNotifications_ErrorMessage = string;
