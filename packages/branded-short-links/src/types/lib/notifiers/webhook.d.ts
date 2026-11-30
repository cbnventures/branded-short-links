import type {
  Shared_NotificationPayload,
  Shared_NotificationRequest,
  Shared_NotifierSendOptions,
} from '../../shared.d.ts';
import type { Lib_Schema_WebhookNotifierConfig } from '../schema.d.ts';

/**
 * Lib - Notifiers - Webhook - Runner - Build Request.
 *
 * @since 2.2.0
 */
export type Lib_Notifiers_Webhook_Runner_BuildRequest_Payload = Shared_NotificationPayload;

export type Lib_Notifiers_Webhook_Runner_BuildRequest_Returns = Shared_NotificationRequest;

export type Lib_Notifiers_Webhook_Runner_BuildRequest_BearerHeaders = Record<string, string>;

/**
 * Lib - Notifiers - Webhook - Runner - Constructor.
 *
 * @since 2.2.0
 */
export type Lib_Notifiers_Webhook_Runner_Constructor_Config = Lib_Schema_WebhookNotifierConfig;

/**
 * Lib - Notifiers - Webhook - Runner - Send.
 *
 * @since 2.2.0
 */
export type Lib_Notifiers_Webhook_Runner_Send_Payload = Shared_NotificationPayload;

export type Lib_Notifiers_Webhook_Runner_Send_Options = Shared_NotifierSendOptions;

export type Lib_Notifiers_Webhook_Runner_Send_Returns = Promise<void>;
