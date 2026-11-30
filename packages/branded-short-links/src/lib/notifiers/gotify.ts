import { Runner as HttpDelivery } from './http.js';

import type {
  Lib_Notifiers_Gotify_Runner_BuildRequest_Payload,
  Lib_Notifiers_Gotify_Runner_BuildRequest_Returns,
  Lib_Notifiers_Gotify_Runner_Constructor_Config,
  Lib_Notifiers_Gotify_Runner_Send_Options,
  Lib_Notifiers_Gotify_Runner_Send_Payload,
  Lib_Notifiers_Gotify_Runner_Send_Returns,
} from '../../types/lib/notifiers/gotify.d.ts';
import type { Shared_HttpNotifier } from '../../types/shared.d.ts';

/**
 * Lib - Notifiers - Gotify.
 *
 * Gotify notifier. Sends the message to the server's message API with the
 * application token in the X-Gotify-Key header.
 *
 * @since 2.2.0
 */
export class Runner implements Shared_HttpNotifier {
  /**
   * Lib - Notifiers - Gotify - Config.
   *
   * The notifier's settings from the config file, kept so every
   * message it sends uses the same service details.
   *
   * @private
   *
   * @since 2.2.0
   */
  readonly #config: Lib_Notifiers_Gotify_Runner_Constructor_Config;

  /**
   * Lib - Notifiers - Gotify - Constructor.
   *
   * Stores the notifier's settings once, so building a request
   * never has to read the config file again.
   *
   * @param {Lib_Notifiers_Gotify_Runner_Constructor_Config} config - Config.
   *
   * @since 2.2.0
   */
  public constructor(config: Lib_Notifiers_Gotify_Runner_Constructor_Config) {
    this.#config = config;

    return;
  }

  /**
   * Lib - Notifiers - Gotify - Build Request.
   *
   * Builds the Gotify message request for one payload. Kept apart from
   * send so the request can be checked without a network call.
   *
   * @param {Lib_Notifiers_Gotify_Runner_BuildRequest_Payload} payload - Payload.
   *
   * @returns {Lib_Notifiers_Gotify_Runner_BuildRequest_Returns}
   *
   * @since 2.2.0
   */
  public buildRequest(payload: Lib_Notifiers_Gotify_Runner_BuildRequest_Payload): Lib_Notifiers_Gotify_Runner_BuildRequest_Returns {
    return {
      url: `${HttpDelivery.trimTrailingSlashes(this.#config['url'])}/message`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Gotify-Key': this.#config['token'],
      },
      body: JSON.stringify({
        message: payload['message'],
        priority: payload['priority'],
        title: payload['title'],
      }),
    };
  }

  /**
   * Lib - Notifiers - Gotify - Send.
   *
   * Sends one payload to Gotify through the shared HTTP delivery, which
   * turns a refusal into a short, secret-free error.
   *
   * @param {Lib_Notifiers_Gotify_Runner_Send_Payload} payload - Payload.
   * @param {Lib_Notifiers_Gotify_Runner_Send_Options} options - Options.
   *
   * @returns {Lib_Notifiers_Gotify_Runner_Send_Returns}
   *
   * @since 2.2.0
   */
  public async send(payload: Lib_Notifiers_Gotify_Runner_Send_Payload, options: Lib_Notifiers_Gotify_Runner_Send_Options): Lib_Notifiers_Gotify_Runner_Send_Returns {
    await HttpDelivery.send(this.buildRequest(payload), options['signal']);

    return;
  }
}
