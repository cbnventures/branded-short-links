import type {
  Lib_Notifiers_Email_Runner_BuildMessage_Payload,
  Lib_Notifiers_Email_Runner_BuildMessage_Returns,
  Lib_Notifiers_Email_Runner_Constructor_Config,
  Lib_Notifiers_Email_Runner_Send_Options,
  Lib_Notifiers_Email_Runner_Send_Payload,
  Lib_Notifiers_Email_Runner_Send_Returns,
} from '../../types/lib/notifiers/email.d.ts';
import type { Shared_Notifier } from '../../types/shared.d.ts';

/**
 * Lib - Notifiers - Email.
 *
 * Email notifier. Hands the message to Cloudflare's send_email binding, which
 * only a deployed Worker has, so it never builds an HTTP request.
 *
 * @since 2.2.0
 */
export class Runner implements Shared_Notifier {
  /**
   * Lib - Notifiers - Email - Config.
   *
   * The notifier's settings from the config file, kept so every
   * message it sends uses the same service details.
   *
   * @private
   *
   * @since 2.2.0
   */
  readonly #config: Lib_Notifiers_Email_Runner_Constructor_Config;

  /**
   * Lib - Notifiers - Email - Constructor.
   *
   * Stores the notifier's settings once, so building a message
   * never has to read the config file again.
   *
   * @param {Lib_Notifiers_Email_Runner_Constructor_Config} config - Config.
   *
   * @since 2.2.0
   */
  public constructor(config: Lib_Notifiers_Email_Runner_Constructor_Config) {
    this.#config = config;

    return;
  }

  /**
   * Lib - Notifiers - Email - Build Message.
   *
   * Converts one payload to the structured message accepted by Cloudflare's
   * send_email binding.
   *
   * @param {Lib_Notifiers_Email_Runner_BuildMessage_Payload} payload - Payload.
   *
   * @returns {Lib_Notifiers_Email_Runner_BuildMessage_Returns}
   *
   * @since 2.2.0
   */
  public buildMessage(payload: Lib_Notifiers_Email_Runner_BuildMessage_Payload): Lib_Notifiers_Email_Runner_BuildMessage_Returns {
    return {
      from: this.#config['from'],
      to: this.#config['to'],
      subject: payload['title'],
      text: payload['message'],
    };
  }

  /**
   * Lib - Notifiers - Email - Send.
   *
   * Sends one payload through the send_email binding, and throws when the binding
   * is missing or Cloudflare refuses the message.
   *
   * @param {Lib_Notifiers_Email_Runner_Send_Payload} payload - Payload.
   * @param {Lib_Notifiers_Email_Runner_Send_Options} options - Options.
   *
   * @returns {Lib_Notifiers_Email_Runner_Send_Returns}
   *
   * @since 2.2.0
   */
  public async send(payload: Lib_Notifiers_Email_Runner_Send_Payload, options: Lib_Notifiers_Email_Runner_Send_Options): Lib_Notifiers_Email_Runner_Send_Returns {
    if (options['emailSender'] === undefined) {
      throw new Error('The BRANDED_SHORT_LINKS_EMAIL send_email binding is not configured.');
    }

    try {
      await options['emailSender'].send(this.buildMessage(payload));
    } catch {
      throw new Error('delivery failed.');
    }

    return;
  }
}
