import type {
  Shared_NotificationPayload,
  Shared_NotificationRequest,
  Shared_NotifierSendOptions,
} from '../../shared.d.ts';
import type { Lib_Schema_NtfyNotifierConfig } from '../schema.d.ts';

/**
 * Lib - Notifiers - Ntfy - Runner - Build Request.
 *
 * @since 2.2.0
 */
export type Lib_Notifiers_Ntfy_Runner_BuildRequest_Payload = Shared_NotificationPayload;

export type Lib_Notifiers_Ntfy_Runner_BuildRequest_Returns = Shared_NotificationRequest;

/**
 * Lib - Notifiers - Ntfy - Runner - Constructor.
 *
 * @since 2.2.0
 */
export type Lib_Notifiers_Ntfy_Runner_Constructor_Config = Lib_Schema_NtfyNotifierConfig;

/**
 * Lib - Notifiers - Ntfy - Runner - Send.
 *
 * @since 2.2.0
 */
export type Lib_Notifiers_Ntfy_Runner_Send_Payload = Shared_NotificationPayload;

export type Lib_Notifiers_Ntfy_Runner_Send_Options = Shared_NotifierSendOptions;

export type Lib_Notifiers_Ntfy_Runner_Send_Returns = Promise<void>;
