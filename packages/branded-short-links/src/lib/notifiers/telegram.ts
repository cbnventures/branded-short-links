import { Runner as HttpDelivery } from './http.js';

import type {
  Lib_Notifiers_Telegram_Runner_BuildRequest_Payload,
  Lib_Notifiers_Telegram_Runner_BuildRequest_Returns,
  Lib_Notifiers_Telegram_Runner_Constructor_Config,
  Lib_Notifiers_Telegram_Runner_Send_Options,
  Lib_Notifiers_Telegram_Runner_Send_Payload,
  Lib_Notifiers_Telegram_Runner_Send_Returns,
} from '../../types/lib/notifiers/telegram.d.ts';
import type { Shared_HttpNotifier } from '../../types/shared.d.ts';

/**
 * Lib - Notifiers - Telegram.
 *
 * Telegram notifier. Sends the title and message to a chat through the Bot
 * API's sendMessage method with link previews off.
 *
 * @since 2.2.0
 */
export class Runner implements Shared_HttpNotifier {
  /**
   * Lib - Notifiers - Telegram - Config.
   *
   * The notifier's settings from the config file, kept so every
   * message it sends uses the same service details.
   *
   * @private
   *
   * @since 2.2.0
   */
  readonly #config: Lib_Notifiers_Telegram_Runner_Constructor_Config;

  /**
   * Lib - Notifiers - Telegram - Constructor.
   *
   * Stores the notifier's settings once, so building a request
   * never has to read the config file again.
   *
   * @param {Lib_Notifiers_Telegram_Runner_Constructor_Config} config - Config.
   *
   * @since 2.2.0
   */
  public constructor(config: Lib_Notifiers_Telegram_Runner_Constructor_Config) {
    this.#config = config;

    return;
  }

  /**
   * Lib - Notifiers - Telegram - Build Request.
   *
   * Builds the Telegram sendMessage request for one payload. Kept apart
   * from send so the request can be checked without a network call.
   *
   * @param {Lib_Notifiers_Telegram_Runner_BuildRequest_Payload} payload - Payload.
   *
   * @returns {Lib_Notifiers_Telegram_Runner_BuildRequest_Returns}
   *
   * @since 2.2.0
   */
  public buildRequest(payload: Lib_Notifiers_Telegram_Runner_BuildRequest_Payload): Lib_Notifiers_Telegram_Runner_BuildRequest_Returns {
    return {
      url: `https://api.telegram.org/bot${this.#config['bot_token']}/sendMessage`,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: this.#config['chat_id'],
        text: [
          payload['title'],
          '',
          payload['message'],
        ].join('\n'),
        link_preview_options: { is_disabled: true },
      }),
    };
  }

  /**
   * Lib - Notifiers - Telegram - Send.
   *
   * Sends one payload to Telegram through the shared HTTP delivery, which
   * turns a refusal into a short, secret-free error.
   *
   * @param {Lib_Notifiers_Telegram_Runner_Send_Payload} payload - Payload.
   * @param {Lib_Notifiers_Telegram_Runner_Send_Options} options - Options.
   *
   * @returns {Lib_Notifiers_Telegram_Runner_Send_Returns}
   *
   * @since 2.2.0
   */
  public async send(payload: Lib_Notifiers_Telegram_Runner_Send_Payload, options: Lib_Notifiers_Telegram_Runner_Send_Options): Lib_Notifiers_Telegram_Runner_Send_Returns {
    await HttpDelivery.send(this.buildRequest(payload), options['signal']);

    return;
  }
}
