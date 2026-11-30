import type {
  Shared_NotificationPayload,
  Shared_NotificationRequest,
  Shared_NotifierSendOptions,
} from '../../shared.d.ts';
import type { Lib_Schema_TelegramNotifierConfig } from '../schema.d.ts';

/**
 * Lib - Notifiers - Telegram - Runner - Build Request.
 *
 * @since 2.2.0
 */
export type Lib_Notifiers_Telegram_Runner_BuildRequest_Payload = Shared_NotificationPayload;

export type Lib_Notifiers_Telegram_Runner_BuildRequest_Returns = Shared_NotificationRequest;

/**
 * Lib - Notifiers - Telegram - Runner - Constructor.
 *
 * @since 2.2.0
 */
export type Lib_Notifiers_Telegram_Runner_Constructor_Config = Lib_Schema_TelegramNotifierConfig;

/**
 * Lib - Notifiers - Telegram - Runner - Send.
 *
 * @since 2.2.0
 */
export type Lib_Notifiers_Telegram_Runner_Send_Payload = Shared_NotificationPayload;

export type Lib_Notifiers_Telegram_Runner_Send_Options = Shared_NotifierSendOptions;

export type Lib_Notifiers_Telegram_Runner_Send_Returns = Promise<void>;
