import type {
  Lib_WorkerSession_Runner_CheckAdminSession_Body,
  Lib_WorkerSession_Runner_CheckAdminSession_Credentials,
  Lib_WorkerSession_Runner_CheckAdminSession_Host,
  Lib_WorkerSession_Runner_CheckAdminSession_Key,
  Lib_WorkerSession_Runner_CheckAdminSession_Name,
  Lib_WorkerSession_Runner_CheckAdminSession_Response,
  Lib_WorkerSession_Runner_CheckAdminSession_Returns,
  Lib_WorkerSession_Runner_Wait_Milliseconds,
  Lib_WorkerSession_Runner_Wait_Returns,
} from '../types/lib/worker-session.d.ts';

/**
 * Lib - Worker Session.
 *
 * Project-owned adapter for the CLI's calls to a deployed Worker's session route, so
 * the rest of the CLI never calls fetch for it and tests replace one class.
 *
 * @since UNRELEASED
 */
export class Runner {
  /**
   * Lib - Worker Session - Check Admin Session.
   *
   * Signs in to the Worker's session route with a name and access key, and tells whether
   * the Worker answered with that token as an Admin. Any failure counts as no.
   *
   * @param {Lib_WorkerSession_Runner_CheckAdminSession_Host}       host       - Host.
   * @param {Lib_WorkerSession_Runner_CheckAdminSession_Name}       name       - Name.
   * @param {Lib_WorkerSession_Runner_CheckAdminSession_Key}        key        - Key.
   *
   * @returns {Lib_WorkerSession_Runner_CheckAdminSession_Returns}
   *
   * @since UNRELEASED
   */
  public static async checkAdminSession(host: Lib_WorkerSession_Runner_CheckAdminSession_Host, name: Lib_WorkerSession_Runner_CheckAdminSession_Name, key: Lib_WorkerSession_Runner_CheckAdminSession_Key): Lib_WorkerSession_Runner_CheckAdminSession_Returns {
    const credentials: Lib_WorkerSession_Runner_CheckAdminSession_Credentials = Buffer.from(`${name}:${key}`).toString('base64');

    try {
      const response: Lib_WorkerSession_Runner_CheckAdminSession_Response = await fetch(`https://${host}/__bsl/v2/session`, {
        headers: { Authorization: `Basic ${credentials}` },

        // Never send the key on to wherever a redirect points.
        redirect: 'manual',
      });

      if (response['status'] !== 200) {
        return false;
      }

      const body: Lib_WorkerSession_Runner_CheckAdminSession_Body = await response.json();

      return (
        typeof body === 'object'
        && body !== null
        && Reflect.get(body, 'token_name') === name
        && Reflect.get(body, 'role') === 'admin'
      );
    } catch {
      return false;
    }
  }

  /**
   * Lib - Worker Session - Wait.
   *
   * Waits before the next session check, so a new Worker secret has time to reach more
   * data centers.
   *
   * @param {Lib_WorkerSession_Runner_Wait_Milliseconds} milliseconds - Milliseconds.
   *
   * @returns {Lib_WorkerSession_Runner_Wait_Returns}
   *
   * @since UNRELEASED
   */
  public static async wait(milliseconds: Lib_WorkerSession_Runner_Wait_Milliseconds): Lib_WorkerSession_Runner_Wait_Returns {
    await new Promise((resolvePromise) => {
      setTimeout(resolvePromise, milliseconds);

      return;
    });

    return;
  }
}
