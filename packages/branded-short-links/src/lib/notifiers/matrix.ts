import { Runner as HttpDelivery } from './http.js';

import type {
  Lib_Notifiers_Matrix_Runner_BuildRequest_Payload,
  Lib_Notifiers_Matrix_Runner_BuildRequest_Returns,
  Lib_Notifiers_Matrix_Runner_BuildRequest_TransactionId,
  Lib_Notifiers_Matrix_Runner_Constructor_Config,
  Lib_Notifiers_Matrix_Runner_Send_Options,
  Lib_Notifiers_Matrix_Runner_Send_Payload,
  Lib_Notifiers_Matrix_Runner_Send_Returns,
} from '../../types/lib/notifiers/matrix.d.ts';
import type { Shared_HttpNotifier } from '../../types/shared.d.ts';

/**
 * Lib - Notifiers - Matrix.
 *
 * Matrix notifier. Puts a text message into a room through the client-server
 * API with a fresh transaction ID for every send.
 *
 * @since 2.2.0
 */
export class Runner implements Shared_HttpNotifier {
  /**
   * Lib - Notifiers - Matrix - Config.
   *
   * The notifier's settings from the config file, kept so every
   * message it sends uses the same service details.
   *
   * @private
   *
   * @since 2.2.0
   */
  readonly #config: Lib_Notifiers_Matrix_Runner_Constructor_Config;

  /**
   * Lib - Notifiers - Matrix - Constructor.
   *
   * Stores the notifier's settings once, so building a request
   * never has to read the config file again.
   *
   * @param {Lib_Notifiers_Matrix_Runner_Constructor_Config} config - Config.
   *
   * @since 2.2.0
   */
  public constructor(config: Lib_Notifiers_Matrix_Runner_Constructor_Config) {
    this.#config = config;

    return;
  }

  /**
   * Lib - Notifiers - Matrix - Build Request.
   *
   * Builds the Matrix room message request for one payload. Kept apart
   * from send so the request can be checked without a network call.
   *
   * @param {Lib_Notifiers_Matrix_Runner_BuildRequest_Payload} payload - Payload.
   *
   * @returns {Lib_Notifiers_Matrix_Runner_BuildRequest_Returns}
   *
   * @since 2.2.0
   */
  public buildRequest(payload: Lib_Notifiers_Matrix_Runner_BuildRequest_Payload): Lib_Notifiers_Matrix_Runner_BuildRequest_Returns {
    const transactionId: Lib_Notifiers_Matrix_Runner_BuildRequest_TransactionId = `${String(Date.now())}-${Math.random().toString(36).slice(2)}`;

    return {
      url: `${HttpDelivery.trimTrailingSlashes(this.#config['homeserver_url'])}/_matrix/client/v3/rooms/${encodeURIComponent(this.#config['room_id'])}/send/m.room.message/${transactionId}`,
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${this.#config['access_token']}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        body: [
          payload['title'],
          payload['message'],
        ].join('\n'),
        msgtype: 'm.text',
      }),
    };
  }

  /**
   * Lib - Notifiers - Matrix - Send.
   *
   * Sends one payload to Matrix through the shared HTTP delivery, which
   * turns a refusal into a short, secret-free error.
   *
   * @param {Lib_Notifiers_Matrix_Runner_Send_Payload} payload - Payload.
   * @param {Lib_Notifiers_Matrix_Runner_Send_Options} options - Options.
   *
   * @returns {Lib_Notifiers_Matrix_Runner_Send_Returns}
   *
   * @since 2.2.0
   */
  public async send(payload: Lib_Notifiers_Matrix_Runner_Send_Payload, options: Lib_Notifiers_Matrix_Runner_Send_Options): Lib_Notifiers_Matrix_Runner_Send_Returns {
    await HttpDelivery.send(this.buildRequest(payload), options['signal']);

    return;
  }
}
