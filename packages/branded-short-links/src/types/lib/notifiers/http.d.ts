import type { Shared_NotificationRequest } from '../../shared.d.ts';

/**
 * Lib - Notifiers - HTTP - Runner - Send.
 *
 * @since 2.2.0
 */
export type Lib_Notifiers_Http_Runner_Send_Request = Shared_NotificationRequest;

export type Lib_Notifiers_Http_Runner_Send_Signal = AbortSignal;

export type Lib_Notifiers_Http_Runner_Send_Returns = Promise<void>;

export type Lib_Notifiers_Http_Runner_Send_Response = Response | undefined;

/**
 * Lib - Notifiers - HTTP - Runner - Trim Trailing Slashes.
 *
 * @since 2.2.0
 */
export type Lib_Notifiers_Http_Runner_TrimTrailingSlashes_Value = string;

export type Lib_Notifiers_Http_Runner_TrimTrailingSlashes_Returns = string;

export type Lib_Notifiers_Http_Runner_TrimTrailingSlashes_Trimmed = string;
