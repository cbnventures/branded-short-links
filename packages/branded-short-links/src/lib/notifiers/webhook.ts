import { Runner as HttpDelivery } from './http.js';

import type {
  Lib_Notifiers_Webhook_Runner_BuildRequest_BearerHeaders,
  Lib_Notifiers_Webhook_Runner_BuildRequest_Payload,
  Lib_Notifiers_Webhook_Runner_BuildRequest_Returns,
  Lib_Notifiers_Webhook_Runner_Constructor_Config,
  Lib_Notifiers_Webhook_Runner_Send_Options,
  Lib_Notifiers_Webhook_Runner_Send_Payload,
  Lib_Notifiers_Webhook_Runner_Send_Returns,
} from '../../types/lib/notifiers/webhook.d.ts';
import type { Shared_HttpNotifier } from '../../types/shared.d.ts';

/**
 * Lib - Notifiers - Webhook.
 *
 * Webhook notifier, also used for Reverse Proxy for ntfy. Posts the whole
 * versioned payload as JSON, with an optional bearer token.
 *
 * @since 2.2.0
 */
export class Runner implements Shared_HttpNotifier {
  /**
   * Lib - Notifiers - Webhook - Config.
   *
   * The notifier's settings from the config file, kept so every
   * message it sends uses the same service details.
   *
   * @private
   *
   * @since 2.2.0
   */
  readonly #config: Lib_Notifiers_Webhook_Runner_Constructor_Config;

  /**
   * Lib - Notifiers - Webhook - Constructor.
   *
   * Stores the notifier's settings once, so building a request
   * never has to read the config file again.
   *
   * @param {Lib_Notifiers_Webhook_Runner_Constructor_Config} config - Config.
   *
   * @since 2.2.0
   */
  public constructor(config: Lib_Notifiers_Webhook_Runner_Constructor_Config) {
    this.#config = config;

    return;
  }

  /**
   * Lib - Notifiers - Webhook - Build Request.
   *
   * Builds the JSON webhook request for one payload. Kept apart from
   * send so the request can be checked without a network call.
   *
   * @param {Lib_Notifiers_Webhook_Runner_BuildRequest_Payload} payload - Payload.
   *
   * @returns {Lib_Notifiers_Webhook_Runner_BuildRequest_Returns}
   *
   * @since 2.2.0
   */
  public buildRequest(payload: Lib_Notifiers_Webhook_Runner_BuildRequest_Payload): Lib_Notifiers_Webhook_Runner_BuildRequest_Returns {
    const bearerHeaders: Lib_Notifiers_Webhook_Runner_BuildRequest_BearerHeaders = (this.#config['token'] !== undefined) ? { Authorization: `Bearer ${this.#config['token']}` } : {};

    return {
      url: this.#config['url'],
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...bearerHeaders,
      },
      body: JSON.stringify(payload),
    };
  }

  /**
   * Lib - Notifiers - Webhook - Send.
   *
   * Sends one payload to the webhook through the shared HTTP delivery,
   * which turns a refusal into a short, secret-free error.
   *
   * @param {Lib_Notifiers_Webhook_Runner_Send_Payload} payload - Payload.
   * @param {Lib_Notifiers_Webhook_Runner_Send_Options} options - Options.
   *
   * @returns {Lib_Notifiers_Webhook_Runner_Send_Returns}
   *
   * @since 2.2.0
   */
  public async send(payload: Lib_Notifiers_Webhook_Runner_Send_Payload, options: Lib_Notifiers_Webhook_Runner_Send_Options): Lib_Notifiers_Webhook_Runner_Send_Returns {
    await HttpDelivery.send(this.buildRequest(payload), options['signal']);

    return;
  }
}
