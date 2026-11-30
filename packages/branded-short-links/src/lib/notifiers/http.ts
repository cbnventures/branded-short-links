import type {
  Lib_Notifiers_Http_Runner_Send_Request,
  Lib_Notifiers_Http_Runner_Send_Response,
  Lib_Notifiers_Http_Runner_Send_Returns,
  Lib_Notifiers_Http_Runner_Send_Signal,
  Lib_Notifiers_Http_Runner_TrimTrailingSlashes_Returns,
  Lib_Notifiers_Http_Runner_TrimTrailingSlashes_Trimmed,
  Lib_Notifiers_Http_Runner_TrimTrailingSlashes_Value,
} from '../../types/lib/notifiers/http.d.ts';

/**
 * Lib - Notifiers - HTTP.
 *
 * Delivers a notifier service's request over HTTP and turns failures into short,
 * secret-free messages, so every HTTP notifier reports errors the same way.
 *
 * @since 2.2.0
 */
export class Runner {
  /**
   * Lib - Notifiers - HTTP - Send.
   *
   * Sends one request and throws "request failed." when it can't be sent or
   * "returned HTTP <status>." when the service refuses it. An aborted request returns.
   *
   * @param {Lib_Notifiers_Http_Runner_Send_Request} request - Request.
   * @param {Lib_Notifiers_Http_Runner_Send_Signal}  signal  - Signal.
   *
   * @returns {Lib_Notifiers_Http_Runner_Send_Returns}
   *
   * @since 2.2.0
   */
  public static async send(request: Lib_Notifiers_Http_Runner_Send_Request, signal: Lib_Notifiers_Http_Runner_Send_Signal): Lib_Notifiers_Http_Runner_Send_Returns {
    let response: Lib_Notifiers_Http_Runner_Send_Response = undefined;

    try {
      response = await fetch(request['url'], {
        method: request['method'],
        headers: request['headers'],
        body: request['body'],
        signal,
      });
    } catch {
      // The caller owns the deadline, so an aborted request is reported there.
      if (signal.aborted === true) {
        return;
      }

      throw new Error('request failed.');
    }

    if (response['ok'] === false) {
      throw new Error(`returned HTTP ${String(response['status'])}.`);
    }

    return;
  }

  /**
   * Lib - Notifiers - HTTP - Trim Trailing Slashes.
   *
   * Removes trailing slashes before a fixed service API path is appended while
   * preserving the rest of the configured base URL.
   *
   * @param {Lib_Notifiers_Http_Runner_TrimTrailingSlashes_Value} value - Value.
   *
   * @returns {Lib_Notifiers_Http_Runner_TrimTrailingSlashes_Returns}
   *
   * @since 2.2.0
   */
  public static trimTrailingSlashes(value: Lib_Notifiers_Http_Runner_TrimTrailingSlashes_Value): Lib_Notifiers_Http_Runner_TrimTrailingSlashes_Returns {
    let trimmed: Lib_Notifiers_Http_Runner_TrimTrailingSlashes_Trimmed = value;

    while (trimmed.endsWith('/') === true) {
      trimmed = trimmed.slice(0, -1);
    }

    return trimmed;
  }
}
