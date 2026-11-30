import type {
  Shared_NotificationPayload,
  Shared_NotificationRequest,
  Shared_NotifierSendOptions,
} from '../../shared.d.ts';
import type { Lib_Schema_SlackNotifierConfig } from '../schema.d.ts';

/**
 * Lib - Notifiers - Slack - Runner - Build Request.
 *
 * @since 2.2.0
 */
export type Lib_Notifiers_Slack_Runner_BuildRequest_Payload = Shared_NotificationPayload;

export type Lib_Notifiers_Slack_Runner_BuildRequest_Returns = Shared_NotificationRequest;

/**
 * Lib - Notifiers - Slack - Runner - Constructor.
 *
 * @since 2.2.0
 */
export type Lib_Notifiers_Slack_Runner_Constructor_Config = Lib_Schema_SlackNotifierConfig;

/**
 * Lib - Notifiers - Slack - Runner - Escape Slack.
 *
 * @since 2.2.0
 */
export type Lib_Notifiers_Slack_Runner_EscapeSlack_Value = string;

export type Lib_Notifiers_Slack_Runner_EscapeSlack_Returns = string;

/**
 * Lib - Notifiers - Slack - Runner - Send.
 *
 * @since 2.2.0
 */
export type Lib_Notifiers_Slack_Runner_Send_Payload = Shared_NotificationPayload;

export type Lib_Notifiers_Slack_Runner_Send_Options = Shared_NotifierSendOptions;

export type Lib_Notifiers_Slack_Runner_Send_Returns = Promise<void>;
