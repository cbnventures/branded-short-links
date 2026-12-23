import type {
  Lib_Notification_BuildEventNotification_Details,
  Lib_Notification_BuildEventNotification_Event,
  Lib_Notification_BuildEventNotification_Message,
  Lib_Notification_BuildEventNotification_MessageLines,
  Lib_Notification_BuildEventNotification_OccurredAt,
  Lib_Notification_BuildEventNotification_OccurredAtIso,
  Lib_Notification_BuildEventNotification_Returns,
  Lib_Notification_BuildEventNotification_Suppressed,
  Lib_Notification_BuildEventNotification_Tags,
  Lib_Notification_BuildEventNotification_Title,
  Lib_Notification_BuildTestNotification_OccurredAt,
  Lib_Notification_BuildTestNotification_Returns,
} from '../types/lib/notification.d.ts';

/**
 * Lib - Notification - Timeout Milliseconds.
 *
 * Bounds each best-effort delivery independently so one slow endpoint cannot
 * keep the Worker's background notification fan-out open indefinitely.
 *
 * @since 2.2.0
 */
const NOTIFICATION_TIMEOUT_MILLISECONDS = 10_000;

/**
 * Lib - Notification - Build Event Notification.
 *
 * Creates the versioned operational payload shared by every notifier service.
 * The human-readable message repeats the stable event and useful context.
 *
 * @param {Lib_Notification_BuildEventNotification_Event}      event      - Event.
 * @param {Lib_Notification_BuildEventNotification_Details}    details    - Details.
 * @param {Lib_Notification_BuildEventNotification_OccurredAt} occurredAt - Occurred at.
 * @param {Lib_Notification_BuildEventNotification_Suppressed} suppressed - Suppressed.
 *
 * @returns {Lib_Notification_BuildEventNotification_Returns}
 *
 * @since 2.2.0
 */
function buildEventNotification(event: Lib_Notification_BuildEventNotification_Event, details: Lib_Notification_BuildEventNotification_Details, occurredAt: Lib_Notification_BuildEventNotification_OccurredAt, suppressed: Lib_Notification_BuildEventNotification_Suppressed = 0): Lib_Notification_BuildEventNotification_Returns {
  let title: Lib_Notification_BuildEventNotification_Title = 'Branded Short Links operational event';

  switch (event) {
    case 'app-sign-in-rejected': {
      title = 'Branded Short Links rejected an app sign-in';

      break;
    }

    case 'unknown-short-link': {
      title = 'Branded Short Links received an unknown short link';

      break;
    }

    case 'config-error': {
      title = 'Branded Short Links could not load its config';

      break;
    }

    case 'tracker-failed': {
      title = 'Branded Short Links tracker delivery failed';

      break;
    }

    case 'database-error': {
      title = 'Branded Short Links could not read its database';

      break;
    }

    case 'token-created': {
      title = 'Branded Short Links created an access token';

      break;
    }

    case 'test': {
      title = 'Branded Short Links test notification';

      break;
    }

    default: {
      break;
    }
  }

  const occurredAtIso: Lib_Notification_BuildEventNotification_OccurredAtIso = new Date(occurredAt).toISOString();
  const messageLines: Lib_Notification_BuildEventNotification_MessageLines = [
    `Event: ${event}`,
    `Path: ${details['path']}`,
  ];

  if (details['shortcode'] !== undefined) {
    messageLines.push(`Short code: ${details['shortcode']}`);
  }

  if (details['trackerName'] !== undefined) {
    messageLines.push(`Tracker: ${details['trackerName']}`);
  }

  if (details['trackerType'] !== undefined) {
    messageLines.push(`Tracker type: ${details['trackerType']}`);
  }

  if (details['tokenName'] !== undefined && details['tokenRole'] !== undefined) {
    messageLines.push(`Access token ${details['tokenName']} (${details['tokenRole']}) was created`);
  }

  if (details['error'] !== undefined) {
    messageLines.push(`Error: ${details['error']}`);
  }

  messageLines.push(`Time: ${occurredAtIso}`);

  if (suppressed > 0) {
    messageLines.push(`Suppressed since the previous notification: ${String(suppressed)}`);
  }

  const message: Lib_Notification_BuildEventNotification_Message = messageLines.join('\n');
  const tags: Lib_Notification_BuildEventNotification_Tags = (event === 'test') ? ['test'] : [
    'warning',
    event,
  ];

  return {
    version: 1,
    app: 'branded-short-links',
    event,
    title,
    message,
    priority: 3,
    tags,
    occurredAt: occurredAtIso,
    details: {
      path: details['path'],
      ...((details['shortcode'] === undefined) ? {} : { shortcode: details['shortcode'] }),
      ...((details['trackerName'] === undefined) ? {} : { trackerName: details['trackerName'] }),
      ...((details['trackerType'] === undefined) ? {} : { trackerType: details['trackerType'] }),
      ...((details['tokenName'] === undefined) ? {} : { tokenName: details['tokenName'] }),
      ...((details['tokenRole'] === undefined) ? {} : { tokenRole: details['tokenRole'] }),
      ...((details['error'] === undefined) ? {} : { error: details['error'] }),
      suppressed,
    },
  };
}

/**
 * Lib - Notification - Build Test Notification.
 *
 * Creates deterministic example content for the CLI test command without
 * referring to a real request, short code, or tracker failure.
 *
 * @param {Lib_Notification_BuildTestNotification_OccurredAt} [occurredAt] - Occurred at.
 *
 * @returns {Lib_Notification_BuildTestNotification_Returns}
 *
 * @since 2.2.0
 */
function buildTestNotification(occurredAt: Lib_Notification_BuildTestNotification_OccurredAt = Date.now()): Lib_Notification_BuildTestNotification_Returns {
  return buildEventNotification('test', { path: '/test' }, occurredAt);
}

export {
  NOTIFICATION_TIMEOUT_MILLISECONDS,
  buildEventNotification,
  buildTestNotification,
};
