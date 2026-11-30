import { Runner as HttpDelivery } from './http.js';

import type {
  Lib_Notifiers_Slack_Runner_BuildRequest_Payload,
  Lib_Notifiers_Slack_Runner_BuildRequest_Returns,
  Lib_Notifiers_Slack_Runner_Constructor_Config,
  Lib_Notifiers_Slack_Runner_EscapeSlack_Returns,
  Lib_Notifiers_Slack_Runner_EscapeSlack_Value,
  Lib_Notifiers_Slack_Runner_Send_Options,
  Lib_Notifiers_Slack_Runner_Send_Payload,
  Lib_Notifiers_Slack_Runner_Send_Returns,
} from '../../types/lib/notifiers/slack.d.ts';
import type { Shared_HttpNotifier } from '../../types/shared.d.ts';

/**
 * Lib - Notifiers - Slack.
 *
 * Slack notifier. Posts a bold title and the message to an incoming webhook,
 * with Slack's reserved characters escaped.
 *
 * @since 2.2.0
 */
export class Runner implements Shared_HttpNotifier {
  /**
   * Lib - Notifiers - Slack - Config.
   *
   * The notifier's settings from the config file, kept so every
   * message it sends uses the same service details.
   *
   * @private
   *
   * @since 2.2.0
   */
  readonly #config: Lib_Notifiers_Slack_Runner_Constructor_Config;

  /**
   * Lib - Notifiers - Slack - Constructor.
   *
   * Stores the notifier's settings once, so building a request
   * never has to read the config file again.
   *
   * @param {Lib_Notifiers_Slack_Runner_Constructor_Config} config - Config.
   *
   * @since 2.2.0
   */
  public constructor(config: Lib_Notifiers_Slack_Runner_Constructor_Config) {
    this.#config = config;

    return;
  }

  /**
   * Lib - Notifiers - Slack - Build Request.
   *
   * Builds the Slack incoming webhook request for one payload. Kept apart
   * from send so the request can be checked without a network call.
   *
   * @param {Lib_Notifiers_Slack_Runner_BuildRequest_Payload} payload - Payload.
   *
   * @returns {Lib_Notifiers_Slack_Runner_BuildRequest_Returns}
   *
   * @since 2.2.0
   */
  public buildRequest(payload: Lib_Notifiers_Slack_Runner_BuildRequest_Payload): Lib_Notifiers_Slack_Runner_BuildRequest_Returns {
    return {
      url: this.#config['webhook_url'],
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: [
          `*${Runner.escapeSlack(payload['title'])}*`,
          Runner.escapeSlack(payload['message']),
        ].join('\n'),
      }),
    };
  }

  /**
   * Lib - Notifiers - Slack - Send.
   *
   * Sends one payload to Slack through the shared HTTP delivery, which
   * turns a refusal into a short, secret-free error.
   *
   * @param {Lib_Notifiers_Slack_Runner_Send_Payload} payload - Payload.
   * @param {Lib_Notifiers_Slack_Runner_Send_Options} options - Options.
   *
   * @returns {Lib_Notifiers_Slack_Runner_Send_Returns}
   *
   * @since 2.2.0
   */
  public async send(payload: Lib_Notifiers_Slack_Runner_Send_Payload, options: Lib_Notifiers_Slack_Runner_Send_Options): Lib_Notifiers_Slack_Runner_Send_Returns {
    await HttpDelivery.send(this.buildRequest(payload), options['signal']);

    return;
  }

  /**
   * Lib - Notifiers - Slack - Escape Slack.
   *
   * Escapes the three characters Slack reserves in message text so event context
   * remains literal after Slack applies its automatic formatting.
   *
   * @param {Lib_Notifiers_Slack_Runner_EscapeSlack_Value} value - Value.
   *
   * @private
   *
   * @returns {Lib_Notifiers_Slack_Runner_EscapeSlack_Returns}
   *
   * @since 2.2.0
   */
  private static escapeSlack(value: Lib_Notifiers_Slack_Runner_EscapeSlack_Value): Lib_Notifiers_Slack_Runner_EscapeSlack_Returns {
    return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  }
}
