import { Runner as HttpDelivery } from './http.js';

import type {
  Lib_Notifiers_NtfyReverseProxy_Runner_BuildRequest_BearerHeaders,
  Lib_Notifiers_NtfyReverseProxy_Runner_BuildRequest_Payload,
  Lib_Notifiers_NtfyReverseProxy_Runner_BuildRequest_Returns,
  Lib_Notifiers_NtfyReverseProxy_Runner_Constructor_Config,
  Lib_Notifiers_NtfyReverseProxy_Runner_Send_Options,
  Lib_Notifiers_NtfyReverseProxy_Runner_Send_Payload,
  Lib_Notifiers_NtfyReverseProxy_Runner_Send_Returns,
} from '../../types/lib/notifiers/ntfy-reverse-proxy.d.ts';
import type { Shared_HttpNotifier } from '../../types/shared.d.ts';

/**
 * Lib - Notifiers - Ntfy Reverse Proxy.
 *
 * Reverse Proxy for ntfy notifier. Posts the whole versioned payload as JSON to
 * the proxy's context URL, with an optional bearer token.
 *
 * @since 2.2.0
 */
export class Runner implements Shared_HttpNotifier {
  /**
   * Lib - Notifiers - Ntfy Reverse Proxy - Config.
   *
   * The notifier's settings from the config file, kept so every
   * message it sends uses the same service details.
   *
   * @private
   *
   * @since 2.2.0
   */
  readonly #config: Lib_Notifiers_NtfyReverseProxy_Runner_Constructor_Config;

  /**
   * Lib - Notifiers - Ntfy Reverse Proxy - Constructor.
   *
   * Stores the notifier's settings once, so building a request
   * never has to read the config file again.
   *
   * @param {Lib_Notifiers_NtfyReverseProxy_Runner_Constructor_Config} config - Config.
   *
   * @since 2.2.0
   */
  public constructor(config: Lib_Notifiers_NtfyReverseProxy_Runner_Constructor_Config) {
    this.#config = config;

    return;
  }

  /**
   * Lib - Notifiers - Ntfy Reverse Proxy - Build Request.
   *
   * Builds the JSON request the proxy reads for one payload. Kept apart
   * from send so the request can be checked without a network call.
   *
   * @param {Lib_Notifiers_NtfyReverseProxy_Runner_BuildRequest_Payload} payload - Payload.
   *
   * @returns {Lib_Notifiers_NtfyReverseProxy_Runner_BuildRequest_Returns}
   *
   * @since 2.2.0
   */
  public buildRequest(payload: Lib_Notifiers_NtfyReverseProxy_Runner_BuildRequest_Payload): Lib_Notifiers_NtfyReverseProxy_Runner_BuildRequest_Returns {
    const bearerHeaders: Lib_Notifiers_NtfyReverseProxy_Runner_BuildRequest_BearerHeaders = (this.#config['token'] !== undefined) ? { Authorization: `Bearer ${this.#config['token']}` } : {};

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
   * Lib - Notifiers - Ntfy Reverse Proxy - Send.
   *
   * Sends one payload to Reverse Proxy for ntfy through the shared HTTP
   * delivery, which turns a refusal into a short, secret-free error.
   *
   * @param {Lib_Notifiers_NtfyReverseProxy_Runner_Send_Payload} payload - Payload.
   * @param {Lib_Notifiers_NtfyReverseProxy_Runner_Send_Options} options - Options.
   *
   * @returns {Lib_Notifiers_NtfyReverseProxy_Runner_Send_Returns}
   *
   * @since 2.2.0
   */
  public async send(payload: Lib_Notifiers_NtfyReverseProxy_Runner_Send_Payload, options: Lib_Notifiers_NtfyReverseProxy_Runner_Send_Options): Lib_Notifiers_NtfyReverseProxy_Runner_Send_Returns {
    await HttpDelivery.send(this.buildRequest(payload), options['signal']);

    return;
  }
}
