import { Runner as HttpDelivery } from './http.js';

import type {
  Lib_Notifiers_Discord_Runner_BuildRequest_Payload,
  Lib_Notifiers_Discord_Runner_BuildRequest_Returns,
  Lib_Notifiers_Discord_Runner_Constructor_Config,
  Lib_Notifiers_Discord_Runner_Send_Options,
  Lib_Notifiers_Discord_Runner_Send_Payload,
  Lib_Notifiers_Discord_Runner_Send_Returns,
} from '../../types/lib/notifiers/discord.d.ts';
import type { Shared_HttpNotifier } from '../../types/shared.d.ts';

/**
 * Lib - Notifiers - Discord.
 *
 * Discord notifier. Posts the title, message, and time to a channel webhook
 * as a single embed.
 *
 * @since 2.2.0
 */
export class Runner implements Shared_HttpNotifier {
  /**
   * Lib - Notifiers - Discord - Config.
   *
   * The notifier's settings from the config file, kept so every
   * message it sends uses the same service details.
   *
   * @private
   *
   * @since 2.2.0
   */
  readonly #config: Lib_Notifiers_Discord_Runner_Constructor_Config;

  /**
   * Lib - Notifiers - Discord - Constructor.
   *
   * Stores the notifier's settings once, so building a request
   * never has to read the config file again.
   *
   * @param {Lib_Notifiers_Discord_Runner_Constructor_Config} config - Config.
   *
   * @since 2.2.0
   */
  public constructor(config: Lib_Notifiers_Discord_Runner_Constructor_Config) {
    this.#config = config;

    return;
  }

  /**
   * Lib - Notifiers - Discord - Build Request.
   *
   * Builds the Discord webhook request for one payload. Kept apart from
   * send so the request can be checked without a network call.
   *
   * @param {Lib_Notifiers_Discord_Runner_BuildRequest_Payload} payload - Payload.
   *
   * @returns {Lib_Notifiers_Discord_Runner_BuildRequest_Returns}
   *
   * @since 2.2.0
   */
  public buildRequest(payload: Lib_Notifiers_Discord_Runner_BuildRequest_Payload): Lib_Notifiers_Discord_Runner_BuildRequest_Returns {
    return {
      url: this.#config['webhook_url'],
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        embeds: [{
          color: 3_113_463,
          description: payload['message'],
          timestamp: payload['occurredAt'],
          title: payload['title'],
        }],
      }),
    };
  }

  /**
   * Lib - Notifiers - Discord - Send.
   *
   * Sends one payload to Discord through the shared HTTP delivery, which
   * turns a refusal into a short, secret-free error.
   *
   * @param {Lib_Notifiers_Discord_Runner_Send_Payload} payload - Payload.
   * @param {Lib_Notifiers_Discord_Runner_Send_Options} options - Options.
   *
   * @returns {Lib_Notifiers_Discord_Runner_Send_Returns}
   *
   * @since 2.2.0
   */
  public async send(payload: Lib_Notifiers_Discord_Runner_Send_Payload, options: Lib_Notifiers_Discord_Runner_Send_Options): Lib_Notifiers_Discord_Runner_Send_Returns {
    await HttpDelivery.send(this.buildRequest(payload), options['signal']);

    return;
  }
}
