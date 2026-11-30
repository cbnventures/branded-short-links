import type {
  Shared_NotificationPayload,
  Shared_NotificationRequest,
  Shared_NotifierSendOptions,
} from '../../shared.d.ts';
import type { Lib_Schema_PushoverNotifierConfig } from '../schema.d.ts';

/**
 * Lib - Notifiers - Pushover - Runner - Build Request.
 *
 * @since 2.2.0
 */
export type Lib_Notifiers_Pushover_Runner_BuildRequest_Payload = Shared_NotificationPayload;

export type Lib_Notifiers_Pushover_Runner_BuildRequest_Returns = Shared_NotificationRequest;

/**
 * Lib - Notifiers - Pushover - Runner - Constructor.
 *
 * @since 2.2.0
 */
export type Lib_Notifiers_Pushover_Runner_Constructor_Config = Lib_Schema_PushoverNotifierConfig;

/**
 * Lib - Notifiers - Pushover - Runner - Send.
 *
 * @since 2.2.0
 */
export type Lib_Notifiers_Pushover_Runner_Send_Payload = Shared_NotificationPayload;

export type Lib_Notifiers_Pushover_Runner_Send_Options = Shared_NotifierSendOptions;

export type Lib_Notifiers_Pushover_Runner_Send_Returns = Promise<void>;
