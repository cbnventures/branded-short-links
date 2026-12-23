import type {
  Lib_WorkerApi_Runner_Send_Blocked,
  Lib_WorkerApi_Runner_Send_Body,
  Lib_WorkerApi_Runner_Send_ContentType,
  Lib_WorkerApi_Runner_Send_Credentials,
  Lib_WorkerApi_Runner_Send_Headers,
  Lib_WorkerApi_Runner_Send_Host,
  Lib_WorkerApi_Runner_Send_Request,
  Lib_WorkerApi_Runner_Send_Response,
  Lib_WorkerApi_Runner_Send_Returns,
  Lib_WorkerApi_Runner_Send_Text,
  Lib_WorkerApi_Runner_Send_Token,
} from '../types/lib/worker-api.d.ts';

/**
 * Lib - Worker API.
 *
 * Project-owned adapter for the CLI's calls to a deployed Worker's v2 app API, so the
 * rest of the CLI never calls fetch for it and tests replace one class.
 *
 * @since UNRELEASED
 */
export class Runner {
  /**
   * Lib - Worker API - Send.
   *
   * Sends one v2 request signed in with the terminal's access token, and returns the status,
   * the ETag, the JSON body (else undefined), and whether Cloudflare blocked it before the
   * Worker. A network failure or a redirect throws; redirects are never followed.
   *
   * @param {Lib_WorkerApi_Runner_Send_Host}       host       - Host.
   * @param {Lib_WorkerApi_Runner_Send_Token}      token      - Token.
   * @param {Lib_WorkerApi_Runner_Send_Request}    request    - Request.
   *
   * @returns {Lib_WorkerApi_Runner_Send_Returns}
   *
   * @since UNRELEASED
   */
  public static async send(host: Lib_WorkerApi_Runner_Send_Host, token: Lib_WorkerApi_Runner_Send_Token, request: Lib_WorkerApi_Runner_Send_Request): Lib_WorkerApi_Runner_Send_Returns {
    const credentials: Lib_WorkerApi_Runner_Send_Credentials = Buffer.from(`${token['name']}:${token['key']}`).toString('base64');
    const headers: Lib_WorkerApi_Runner_Send_Headers = {
      Authorization: `Basic ${credentials}`,
      ...((request['body'] !== undefined) ? { 'Content-Type': 'application/json' } : {}),
      ...((request['ifMatch'] !== undefined) ? { 'If-Match': request['ifMatch'] } : {}),
    };
    let response: Lib_WorkerApi_Runner_Send_Response = undefined;

    try {
      response = await fetch(`https://${host}/__bsl/v2${request['path']}`, {
        method: request['method'],
        headers,

        // A followed redirect would send the key and the body, tracker secrets included, to another address.
        redirect: 'manual',
        ...((request['body'] !== undefined) ? { body: JSON.stringify(request['body']) } : {}),
      });
    } catch {
      throw new Error(`Couldn't reach the Worker at https://${host}. Check your connection, then try again.`);
    }

    if (response['status'] >= 300 && response['status'] < 400) {
      throw new Error(`The Worker at https://${host} answered with a redirect, so the request wasn't sent on. Check the base domain in config.json, or the Worker's workers.dev address.`);
    }

    const text: Lib_WorkerApi_Runner_Send_Text = await response.text();
    let body: Lib_WorkerApi_Runner_Send_Body = undefined;

    try {
      body = (text === '') ? undefined : JSON.parse(text);
    } catch {
      body = undefined;
    }

    // Cloudflare's own block and challenge pages are HTML; the Worker always answers with JSON.
    const contentType: Lib_WorkerApi_Runner_Send_ContentType = (response['headers'].get('Content-Type') ?? '').toLowerCase();
    const blocked: Lib_WorkerApi_Runner_Send_Blocked = response['status'] === 403 && (
      response['headers'].has('cf-mitigated') === true
      || contentType.includes('text/html') === true
    );

    return {
      status: response['status'],
      etag: response['headers'].get('ETag') ?? undefined,
      body,
      blocked,
    };
  }
}
