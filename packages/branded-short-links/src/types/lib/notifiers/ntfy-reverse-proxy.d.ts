import type {
  Shared_NotificationPayload,
  Shared_NotificationRequest,
  Shared_NotifierSendOptions,
} from '../../shared.d.ts';
import type { Lib_Schema_NtfyReverseProxyNotifierConfig } from '../schema.d.ts';

/**
 * Lib - Notifiers - Ntfy Reverse Proxy - Runner - Build Request.
 *
 * @since 2.2.0
 */
export type Lib_Notifiers_NtfyReverseProxy_Runner_BuildRequest_Payload = Shared_NotificationPayload;

export type Lib_Notifiers_NtfyReverseProxy_Runner_BuildRequest_Returns = Shared_NotificationRequest;

export type Lib_Notifiers_NtfyReverseProxy_Runner_BuildRequest_BearerHeaders = Record<string, string>;

/**
 * Lib - Notifiers - Ntfy Reverse Proxy - Runner - Constructor.
 *
 * @since 2.2.0
 */
export type Lib_Notifiers_NtfyReverseProxy_Runner_Constructor_Config = Lib_Schema_NtfyReverseProxyNotifierConfig;

/**
 * Lib - Notifiers - Ntfy Reverse Proxy - Runner - Send.
 *
 * @since 2.2.0
 */
export type Lib_Notifiers_NtfyReverseProxy_Runner_Send_Payload = Shared_NotificationPayload;

export type Lib_Notifiers_NtfyReverseProxy_Runner_Send_Options = Shared_NotifierSendOptions;

export type Lib_Notifiers_NtfyReverseProxy_Runner_Send_Returns = Promise<void>;
