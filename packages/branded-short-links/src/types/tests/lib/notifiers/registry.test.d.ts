import type { Mock, MockInstance } from 'vitest';

import type { Shared_NotificationPayload, Shared_Notifier } from '../../../shared.d.ts';

/**
 * Tests - Lib - Notifiers - Registry.
 *
 * @since 2.2.0
 */
export type Tests_Lib_Notifiers_Registry_Payload = Shared_NotificationPayload & {};

/**
 * Tests - Lib - Notifiers - Registry - Registry - Picks The Notifier For The Config Type.
 *
 * @since 2.2.0
 */
export type Tests_Lib_Notifiers_Registry_Registry_PicksTheNotifierForTheConfigType_Notifier = Shared_Notifier & {};

/**
 * Tests - Lib - Notifiers - Registry - Registry - Reports Http Delivery Failures Without Secrets.
 *
 * @since 2.2.0
 */
export type Tests_Lib_Notifiers_Registry_Registry_ReportsHttpDeliveryFailuresWithoutSecrets_Notifier = Shared_Notifier & {};

/**
 * Tests - Lib - Notifiers - Registry - Registry - Sends Email Only Through The Binding.
 *
 * @since 2.2.0
 */
export type Tests_Lib_Notifiers_Registry_Registry_SendsEmailOnlyThroughTheBinding_SenderSend = Mock;

export type Tests_Lib_Notifiers_Registry_Registry_SendsEmailOnlyThroughTheBinding_Sender = {
  send: Tests_Lib_Notifiers_Registry_Registry_SendsEmailOnlyThroughTheBinding_SenderSend;
};

export type Tests_Lib_Notifiers_Registry_Registry_SendsEmailOnlyThroughTheBinding_Notifier = Shared_Notifier & {};

/**
 * Tests - Lib - Notifiers - Registry - Registry - Sends Over Http With The Abort Signal.
 *
 * @since 2.2.0
 */
export type Tests_Lib_Notifiers_Registry_Registry_SendsOverHttpWithTheAbortSignal_FetchSpy = MockInstance<typeof fetch>;

export type Tests_Lib_Notifiers_Registry_Registry_SendsOverHttpWithTheAbortSignal_Controller = AbortController;
