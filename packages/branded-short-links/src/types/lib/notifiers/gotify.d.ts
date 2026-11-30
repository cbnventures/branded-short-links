import type {
  Shared_NotificationPayload,
  Shared_NotificationRequest,
  Shared_NotifierSendOptions,
} from '../../shared.d.ts';
import type { Lib_Schema_GotifyNotifierConfig } from '../schema.d.ts';

/**
 * Lib - Notifiers - Gotify - Runner - Build Request.
 *
 * @since 2.2.0
 */
export type Lib_Notifiers_Gotify_Runner_BuildRequest_Payload = Shared_NotificationPayload;

export type Lib_Notifiers_Gotify_Runner_BuildRequest_Returns = Shared_NotificationRequest;

/**
 * Lib - Notifiers - Gotify - Runner - Constructor.
 *
 * @since 2.2.0
 */
export type Lib_Notifiers_Gotify_Runner_Constructor_Config = Lib_Schema_GotifyNotifierConfig;

/**
 * Lib - Notifiers - Gotify - Runner - Send.
 *
 * @since 2.2.0
 */
export type Lib_Notifiers_Gotify_Runner_Send_Payload = Shared_NotificationPayload;

export type Lib_Notifiers_Gotify_Runner_Send_Options = Shared_NotifierSendOptions;

export type Lib_Notifiers_Gotify_Runner_Send_Returns = Promise<void>;
