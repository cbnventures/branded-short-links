import { Runner as HttpDelivery } from './http.js';

import type {
  Lib_Notifiers_Apprise_Runner_BuildRequest_Payload,
  Lib_Notifiers_Apprise_Runner_BuildRequest_Returns,
  Lib_Notifiers_Apprise_Runner_Constructor_Config,
  Lib_Notifiers_Apprise_Runner_Send_Options,
  Lib_Notifiers_Apprise_Runner_Send_Payload,
  Lib_Notifiers_Apprise_Runner_Send_Returns,
} from '../../types/lib/notifiers/apprise.d.ts';
import type { Shared_HttpNotifier } from '../../types/shared.d.ts';

/**
 * Lib - Notifiers - Apprise.
 *
 * Apprise notifier. Posts the title and message to an Apprise API endpoint,
 * with the optional Apprise URLs that pick where it forwards them.
 *
 * @since 2.2.0
 */
export class Runner implements Shared_HttpNotifier {
  /**
   * Lib - Notifiers - Apprise - Config.
   *
   * The notifier's settings from the config file, kept so every
   * message it sends uses the same service details.
   *
   * @private
   *
   * @since 2.2.0
   */
  readonly #config: Lib_Notifiers_Apprise_Runner_Constructor_Config;

  /**
   * Lib - Notifiers - Apprise - Constructor.
   *
   * Stores the notifier's settings once, so building a request
   * never has to read the config file again.
   *
   * @param {Lib_Notifiers_Apprise_Runner_Constructor_Config} config - Config.
   *
   * @since 2.2.0
   */
  public constructor(config: Lib_Notifiers_Apprise_Runner_Constructor_Config) {
    this.#config = config;

    return;
  }

  /**
   * Lib - Notifiers - Apprise - Build Request.
   *
   * Builds the Apprise notify request for one payload. Kept apart from
   * send so the request can be checked without a network call.
   *
   * @param {Lib_Notifiers_Apprise_Runner_BuildRequest_Payload} payload - Payload.
   *
   * @returns {Lib_Notifiers_Apprise_Runner_BuildRequest_Returns}
   *
   * @since 2.2.0
   */
  public buildRequest(payload: Lib_Notifiers_Apprise_Runner_BuildRequest_Payload): Lib_Notifiers_Apprise_Runner_BuildRequest_Returns {
    return {
      url: this.#config['url'],
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        body: payload['message'],
        title: payload['title'],
        type: 'info',
        ...((this.#config['urls'] === undefined) ? {} : { urls: this.#config['urls'] }),
      }),
    };
  }

  /**
   * Lib - Notifiers - Apprise - Send.
   *
   * Sends one payload to Apprise through the shared HTTP delivery, which
   * turns a refusal into a short, secret-free error.
   *
   * @param {Lib_Notifiers_Apprise_Runner_Send_Payload} payload - Payload.
   * @param {Lib_Notifiers_Apprise_Runner_Send_Options} options - Options.
   *
   * @returns {Lib_Notifiers_Apprise_Runner_Send_Returns}
   *
   * @since 2.2.0
   */
  public async send(payload: Lib_Notifiers_Apprise_Runner_Send_Payload, options: Lib_Notifiers_Apprise_Runner_Send_Options): Lib_Notifiers_Apprise_Runner_Send_Returns {
    await HttpDelivery.send(this.buildRequest(payload), options['signal']);

    return;
  }
}
