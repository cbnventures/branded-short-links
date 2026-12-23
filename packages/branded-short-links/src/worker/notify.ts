import { buildEventNotification, NOTIFICATION_TIMEOUT_MILLISECONDS } from '../lib/notification.js';
import { Runner as NotifierRegistry } from '../lib/notifiers/registry.js';
import { notifierEvents } from '../lib/schema.js';

import type {
  Worker_Notify_DatabaseErrorRateLimitMilliseconds,
  Worker_Notify_NotificationRateLimits,
  Worker_Notify_ResetNotificationRateLimits_Returns,
  Worker_Notify_RunWithTimeout_Controller,
  Worker_Notify_RunWithTimeout_Operation,
  Worker_Notify_RunWithTimeout_Returns,
  Worker_Notify_RunWithTimeout_Timeout,
  Worker_Notify_RunWithTimeout_TimeoutId,
  Worker_Notify_SendEventNotification_CurrentRateLimit,
  Worker_Notify_SendEventNotification_Details,
  Worker_Notify_SendEventNotification_Elapsed,
  Worker_Notify_SendEventNotification_EmailBinding,
  Worker_Notify_SendEventNotification_Event,
  Worker_Notify_SendEventNotification_Events,
  Worker_Notify_SendEventNotification_Notifiers,
  Worker_Notify_SendEventNotification_OccurredAt,
  Worker_Notify_SendEventNotification_Payload,
  Worker_Notify_SendEventNotification_RateLimitMilliseconds,
  Worker_Notify_SendEventNotification_Returns,
  Worker_Notify_SendEventNotification_SelectedNotifiers,
  Worker_Notify_SendEventNotification_Suppressed,
  Worker_Notify_SendNotification_Controller,
  Worker_Notify_SendNotification_EmailBinding,
  Worker_Notify_SendNotification_Notifier,
  Worker_Notify_SendNotification_Operation,
  Worker_Notify_SendNotification_Payload,
  Worker_Notify_SendNotification_Returns,
  Worker_Notify_SendNotifications_EmailBinding,
  Worker_Notify_SendNotifications_ErrorMessage,
  Worker_Notify_SendNotifications_Notifier,
  Worker_Notify_SendNotifications_Notifiers,
  Worker_Notify_SendNotifications_Payload,
  Worker_Notify_SendNotifications_Reason,
  Worker_Notify_SendNotifications_Requests,
  Worker_Notify_SendNotifications_Result,
  Worker_Notify_SendNotifications_Results,
  Worker_Notify_SendNotifications_Returns,
} from '../types/worker/notify.d.ts';

/**
 * Worker - Notify - Notification Rate Limit Milliseconds.
 *
 * Defines the isolate-local quiet period for visitor-controlled operational
 * events so repeated hostile or mistaken requests cannot fan out unbounded.
 *
 * @since 2.2.0
 */
const NOTIFICATION_RATE_LIMIT_MILLISECONDS = 60_000;

/**
 * Worker - Notify - Database Error Rate Limit Milliseconds.
 *
 * One database-error alert per isolate every 10 minutes, so a D1 outage that fails
 * every redirect cannot flood a notifier. Suppressed alerts are counted.
 *
 * @since UNRELEASED
 */
const databaseErrorRateLimitMilliseconds: Worker_Notify_DatabaseErrorRateLimitMilliseconds = 600_000;

/**
 * Worker - Notify - Notification Rate Limits.
 *
 * Stores the most recent alert and suppressed count for each limited event in
 * this Worker isolate; Cloudflare may create independent isolates as needed.
 *
 * @since 2.2.0
 */
const notificationRateLimits: Worker_Notify_NotificationRateLimits = new Map();

/**
 * Worker - Notify - Reset Notification Rate Limits.
 *
 * Clears isolate-local limiter state for deterministic Worker tests. Runtime
 * code never needs to call this because a fresh isolate starts empty.
 *
 * @returns {Worker_Notify_ResetNotificationRateLimits_Returns}
 *
 * @since 2.2.0
 */
function resetNotificationRateLimits(): Worker_Notify_ResetNotificationRateLimits_Returns {
  notificationRateLimits.clear();

  return;
}

/**
 * Worker - Notify - Run With Timeout.
 *
 * Bounds one notifier operation and aborts HTTP work when its deadline passes,
 * allowing independent notification services to settle without hanging.
 *
 * @param {Worker_Notify_RunWithTimeout_Operation}  operation  - Operation.
 * @param {Worker_Notify_RunWithTimeout_Controller} controller - Controller.
 *
 * @returns {Worker_Notify_RunWithTimeout_Returns}
 *
 * @since 2.2.0
 */
async function runWithTimeout(operation: Worker_Notify_RunWithTimeout_Operation, controller: Worker_Notify_RunWithTimeout_Controller): Worker_Notify_RunWithTimeout_Returns {
  let timeoutId: Worker_Notify_RunWithTimeout_TimeoutId = undefined;
  const timeout: Worker_Notify_RunWithTimeout_Timeout = new Promise((resolvePromise) => {
    timeoutId = setTimeout(() => {
      controller.abort();

      resolvePromise();

      return;
    }, NOTIFICATION_TIMEOUT_MILLISECONDS);

    return;
  });

  try {
    await Promise.race([
      operation,
      timeout,
    ]);

    if (controller.signal.aborted === true) {
      throw new Error(`Notification timed out after ${String(NOTIFICATION_TIMEOUT_MILLISECONDS)} milliseconds.`);
    }
  } finally {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
    }
  }

  return;
}

/**
 * Worker - Notify - Send Event Notification.
 *
 * Filters notifiers by event, applies isolate-local protection to visitor-
 * controlled events and database errors, and fans one payload out.
 *
 * @param {Worker_Notify_SendEventNotification_Notifiers}    notifiers    - Notifiers.
 * @param {Worker_Notify_SendEventNotification_Event}        event        - Event.
 * @param {Worker_Notify_SendEventNotification_Details}      details      - Details.
 * @param {Worker_Notify_SendEventNotification_EmailBinding} emailBinding - Email binding.
 * @param {Worker_Notify_SendEventNotification_OccurredAt}   [occurredAt] - Occurred at.
 *
 * @returns {Worker_Notify_SendEventNotification_Returns}
 *
 * @since 2.2.0
 */
async function sendEventNotification(notifiers: Worker_Notify_SendEventNotification_Notifiers, event: Worker_Notify_SendEventNotification_Event, details: Worker_Notify_SendEventNotification_Details, emailBinding?: Worker_Notify_SendEventNotification_EmailBinding, occurredAt: Worker_Notify_SendEventNotification_OccurredAt = Date.now()): Worker_Notify_SendEventNotification_Returns {
  const selectedNotifiers: Worker_Notify_SendEventNotification_SelectedNotifiers = notifiers.filter((notifier) => {
    const events: Worker_Notify_SendEventNotification_Events = notifier['events'] ?? notifierEvents;

    return events.some((notifierEvent) => notifierEvent === event);
  });

  if (selectedNotifiers.length === 0) {
    return;
  }

  let suppressed: Worker_Notify_SendEventNotification_Suppressed = 0;
  const rateLimitMilliseconds: Worker_Notify_SendEventNotification_RateLimitMilliseconds = (event === 'database-error') ? databaseErrorRateLimitMilliseconds : NOTIFICATION_RATE_LIMIT_MILLISECONDS;

  if (
    event === 'app-sign-in-rejected'
    || event === 'unknown-short-link'
    || event === 'database-error'
  ) {
    const currentRateLimit: Worker_Notify_SendEventNotification_CurrentRateLimit = notificationRateLimits.get(event);

    if (currentRateLimit !== undefined) {
      const elapsed: Worker_Notify_SendEventNotification_Elapsed = occurredAt - currentRateLimit['sentAt'];

      if (elapsed < rateLimitMilliseconds) {
        Reflect.set(currentRateLimit, 'suppressed', currentRateLimit['suppressed'] + 1);

        return;
      }

      suppressed = currentRateLimit['suppressed'];
    }

    notificationRateLimits.set(event, {
      sentAt: occurredAt,
      suppressed: 0,
    });
  }

  const payload: Worker_Notify_SendEventNotification_Payload = buildEventNotification(event, details, occurredAt, suppressed);

  await sendNotifications(selectedNotifiers, payload, emailBinding);

  return;
}

/**
 * Worker - Notify - Send Notification.
 *
 * Sends one notification through its HTTP API or Cloudflare send_email binding
 * and treats non-success HTTP responses as isolated notifier failures.
 *
 * @param {Worker_Notify_SendNotification_Notifier}     notifier     - Notifier.
 * @param {Worker_Notify_SendNotification_Payload}      payload      - Payload.
 * @param {Worker_Notify_SendNotification_EmailBinding} emailBinding - Email binding.
 *
 * @returns {Worker_Notify_SendNotification_Returns}
 *
 * @since 2.2.0
 */
async function sendNotification(notifier: Worker_Notify_SendNotification_Notifier, payload: Worker_Notify_SendNotification_Payload, emailBinding: Worker_Notify_SendNotification_EmailBinding): Worker_Notify_SendNotification_Returns {
  const controller: Worker_Notify_SendNotification_Controller = new AbortController();
  const operation: Worker_Notify_SendNotification_Operation = NotifierRegistry.create(notifier).send(payload, {
    signal: controller.signal,
    emailSender: emailBinding,
  });

  await runWithTimeout(operation, controller);

  return;
}

/**
 * Worker - Notify - Send Notifications.
 *
 * Fans one payload out concurrently with independent timeouts and logs only a
 * notifier's safe name, type, and normalized failure message.
 *
 * @param {Worker_Notify_SendNotifications_Notifiers}    notifiers    - Notifiers.
 * @param {Worker_Notify_SendNotifications_Payload}      payload      - Payload.
 * @param {Worker_Notify_SendNotifications_EmailBinding} emailBinding - Email binding.
 *
 * @returns {Worker_Notify_SendNotifications_Returns}
 *
 * @since 2.2.0
 */
async function sendNotifications(notifiers: Worker_Notify_SendNotifications_Notifiers, payload: Worker_Notify_SendNotifications_Payload, emailBinding?: Worker_Notify_SendNotifications_EmailBinding): Worker_Notify_SendNotifications_Returns {
  const requests: Worker_Notify_SendNotifications_Requests = notifiers.map(async (notifier) => {
    await sendNotification(notifier, payload, emailBinding);

    return;
  });

  const results: Worker_Notify_SendNotifications_Results = await Promise.allSettled(requests);

  for (let resultIndex = 0; resultIndex < results.length; resultIndex += 1) {
    const result: Worker_Notify_SendNotifications_Result = results[resultIndex];
    const notifier: Worker_Notify_SendNotifications_Notifier = notifiers[resultIndex];

    if (
      result === undefined
      || notifier === undefined
      || result['status'] !== 'rejected'
    ) {
      continue;
    }

    const reason: Worker_Notify_SendNotifications_Reason = result['reason'];
    const errorMessage: Worker_Notify_SendNotifications_ErrorMessage = (reason instanceof Error) ? reason.message : 'unknown notifier failure.';

    // eslint-disable-next-line no-console -- Cloudflare failures use warning-level Worker logs.
    console.warn(`Notifier "${notifier['name']}" (${notifier['type']}) failed: ${errorMessage}`);
  }

  return;
}

export {
  NOTIFICATION_RATE_LIMIT_MILLISECONDS,
  resetNotificationRateLimits,
  sendEventNotification,
  sendNotification,
  sendNotifications,
};
