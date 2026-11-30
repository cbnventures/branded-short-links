import type {
  Shared_NotificationEmailMessage,
  Shared_NotificationPayload,
  Shared_NotifierSendOptions,
} from '../../shared.d.ts';
import type { Lib_Schema_EmailNotifierConfig } from '../schema.d.ts';

/**
 * Lib - Notifiers - Email - Runner - Build Message.
 *
 * @since 2.2.0
 */
export type Lib_Notifiers_Email_Runner_BuildMessage_Payload = Shared_NotificationPayload;

export type Lib_Notifiers_Email_Runner_BuildMessage_Returns = Shared_NotificationEmailMessage;

/**
 * Lib - Notifiers - Email - Runner - Constructor.
 *
 * @since 2.2.0
 */
export type Lib_Notifiers_Email_Runner_Constructor_Config = Lib_Schema_EmailNotifierConfig;

/**
 * Lib - Notifiers - Email - Runner - Send.
 *
 * @since 2.2.0
 */
export type Lib_Notifiers_Email_Runner_Send_Payload = Shared_NotificationPayload;

export type Lib_Notifiers_Email_Runner_Send_Options = Shared_NotifierSendOptions;

export type Lib_Notifiers_Email_Runner_Send_Returns = Promise<void>;
