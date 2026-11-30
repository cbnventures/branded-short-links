import { Runner as HttpDelivery } from './http.js';

import type {
  Lib_Notifiers_Ntfy_Runner_BuildRequest_Payload,
  Lib_Notifiers_Ntfy_Runner_BuildRequest_Returns,
  Lib_Notifiers_Ntfy_Runner_Constructor_Config,
  Lib_Notifiers_Ntfy_Runner_Send_Options,
  Lib_Notifiers_Ntfy_Runner_Send_Payload,
  Lib_Notifiers_Ntfy_Runner_Send_Returns,
} from '../../types/lib/notifiers/ntfy.d.ts';
import type { Shared_HttpNotifier } from '../../types/shared.d.ts';

/**
 * Lib - Notifiers - Ntfy.
 *
 * Ntfy notifier. Publishes a JSON message to the server's root with the topic,
 * priority, and tags in the body and an access token as a bearer token.
 *
 * @since 2.2.0
 */
export class Runner implements Shared_HttpNotifier {
  /**
   * Lib - Notifiers - Ntfy - Config.
   *
   * The notifier's settings from the config file, kept so every
   * message it sends uses the same service details.
   *
   * @private
   *
   * @since 2.2.0
   */
  readonly #config: Lib_Notifiers_Ntfy_Runner_Constructor_Config;

  /**
   * Lib - Notifiers - Ntfy - Constructor.
   *
   * Stores the notifier's settings once, so building a request
   * never has to read the config file again.
   *
   * @param {Lib_Notifiers_Ntfy_Runner_Constructor_Config} config - Config.
   *
   * @since 2.2.0
   */
  public constructor(config: Lib_Notifiers_Ntfy_Runner_Constructor_Config) {
    this.#config = config;

    return;
  }

  /**
   * Lib - Notifiers - Ntfy - Build Request.
   *
   * Builds the ntfy JSON publish request for one payload. Kept apart from
   * send so the request can be checked without a network call.
   *
   * @param {Lib_Notifiers_Ntfy_Runner_BuildRequest_Payload} payload - Payload.
   *
   * @returns {Lib_Notifiers_Ntfy_Runner_BuildRequest_Returns}
   *
   * @since 2.2.0
   */
  public buildRequest(payload: Lib_Notifiers_Ntfy_Runner_BuildRequest_Payload): Lib_Notifiers_Ntfy_Runner_BuildRequest_Returns {
    return {
      url: this.#config['server'],
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.#config['token']}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        topic: this.#config['topic'],
        title: payload['title'],
        message: payload['message'],
        priority: payload['priority'],
        tags: payload['tags'],
      }),
    };
  }

  /**
   * Lib - Notifiers - Ntfy - Send.
   *
   * Sends one payload to ntfy through the shared HTTP delivery, which
   * turns a refusal into a short, secret-free error.
   *
   * @param {Lib_Notifiers_Ntfy_Runner_Send_Payload} payload - Payload.
   * @param {Lib_Notifiers_Ntfy_Runner_Send_Options} options - Options.
   *
   * @returns {Lib_Notifiers_Ntfy_Runner_Send_Returns}
   *
   * @since 2.2.0
   */
  public async send(payload: Lib_Notifiers_Ntfy_Runner_Send_Payload, options: Lib_Notifiers_Ntfy_Runner_Send_Options): Lib_Notifiers_Ntfy_Runner_Send_Returns {
    await HttpDelivery.send(this.buildRequest(payload), options['signal']);

    return;
  }
}
