import type {
  Shared_NotificationPayload,
  Shared_NotificationPayload_Details,
  Shared_NotificationPayload_Event,
} from '../shared.d.ts';

/**
 * Lib - Notification - Build Event Notification.
 *
 * @since 2.2.0
 */
export type Lib_Notification_BuildEventNotification_Event = Shared_NotificationPayload_Event;

export type Lib_Notification_BuildEventNotification_Details = Omit<Shared_NotificationPayload_Details, 'suppressed'>;

export type Lib_Notification_BuildEventNotification_OccurredAt = number;

export type Lib_Notification_BuildEventNotification_Suppressed = number;

export type Lib_Notification_BuildEventNotification_Returns = Shared_NotificationPayload;

export type Lib_Notification_BuildEventNotification_Title = string;

export type Lib_Notification_BuildEventNotification_OccurredAtIso = string;

export type Lib_Notification_BuildEventNotification_MessageLine = string;

export type Lib_Notification_BuildEventNotification_MessageLines = Lib_Notification_BuildEventNotification_MessageLine[];

export type Lib_Notification_BuildEventNotification_Message = string;

export type Lib_Notification_BuildEventNotification_Tags = string[];

/**
 * Lib - Notification - Build Test Notification.
 *
 * @since 2.2.0
 */
export type Lib_Notification_BuildTestNotification_OccurredAt = number | undefined;

export type Lib_Notification_BuildTestNotification_Returns = Shared_NotificationPayload;
