import { Runner as HttpDelivery } from './http.js';

import type {
  Lib_Notifiers_Pushover_Runner_BuildRequest_Payload,
  Lib_Notifiers_Pushover_Runner_BuildRequest_Returns,
  Lib_Notifiers_Pushover_Runner_Constructor_Config,
  Lib_Notifiers_Pushover_Runner_Send_Options,
  Lib_Notifiers_Pushover_Runner_Send_Payload,
  Lib_Notifiers_Pushover_Runner_Send_Returns,
} from '../../types/lib/notifiers/pushover.d.ts';
import type { Shared_HttpNotifier } from '../../types/shared.d.ts';

/**
 * Lib - Notifiers - Pushover.
 *
 * Pushover notifier. Posts the title and message to the Pushover messages API
 * with the application token and user key.
 *
 * @since 2.2.0
 */
export class Runner implements Shared_HttpNotifier {
  /**
   * Lib - Notifiers - Pushover - Config.
   *
   * The notifier's settings from the config file, kept so every
   * message it sends uses the same service details.
   *
   * @private
   *
   * @since 2.2.0
   */
  readonly #config: Lib_Notifiers_Pushover_Runner_Constructor_Config;

  /**
   * Lib - Notifiers - Pushover - Constructor.
   *
   * Stores the notifier's settings once, so building a request
   * never has to read the config file again.
   *
   * @param {Lib_Notifiers_Pushover_Runner_Constructor_Config} config - Config.
   *
   * @since 2.2.0
   */
  public constructor(config: Lib_Notifiers_Pushover_Runner_Constructor_Config) {
    this.#config = config;

    return;
  }

  /**
   * Lib - Notifiers - Pushover - Build Request.
   *
   * Builds the Pushover message request for one payload. Kept apart from
   * send so the request can be checked without a network call.
   *
   * @param {Lib_Notifiers_Pushover_Runner_BuildRequest_Payload} payload - Payload.
   *
   * @returns {Lib_Notifiers_Pushover_Runner_BuildRequest_Returns}
   *
   * @since 2.2.0
   */
  public buildRequest(payload: Lib_Notifiers_Pushover_Runner_BuildRequest_Payload): Lib_Notifiers_Pushover_Runner_BuildRequest_Returns {
    return {
      url: 'https://api.pushover.net/1/messages.json',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token: this.#config['app_token'],
        user: this.#config['user_key'],
        title: payload['title'],
        message: payload['message'],
        priority: 0,
      }),
    };
  }

  /**
   * Lib - Notifiers - Pushover - Send.
   *
   * Sends one payload to Pushover through the shared HTTP delivery, which
   * turns a refusal into a short, secret-free error.
   *
   * @param {Lib_Notifiers_Pushover_Runner_Send_Payload} payload - Payload.
   * @param {Lib_Notifiers_Pushover_Runner_Send_Options} options - Options.
   *
   * @returns {Lib_Notifiers_Pushover_Runner_Send_Returns}
   *
   * @since 2.2.0
   */
  public async send(payload: Lib_Notifiers_Pushover_Runner_Send_Payload, options: Lib_Notifiers_Pushover_Runner_Send_Options): Lib_Notifiers_Pushover_Runner_Send_Returns {
    await HttpDelivery.send(this.buildRequest(payload), options['signal']);

    return;
  }
}
