import type { Shared_CliAccessToken, Shared_WorkerApiRequest, Shared_WorkerApiResult } from '../shared.d.ts';

/**
 * Lib - Worker API - Runner - Send.
 *
 * @since UNRELEASED
 */
export type Lib_WorkerApi_Runner_Send_Host = string;

export type Lib_WorkerApi_Runner_Send_Token = Shared_CliAccessToken & {};

export type Lib_WorkerApi_Runner_Send_Request = Shared_WorkerApiRequest & {};

export type Lib_WorkerApi_Runner_Send_Returns = Promise<Shared_WorkerApiResult>;

export type Lib_WorkerApi_Runner_Send_Credentials = string;

export type Lib_WorkerApi_Runner_Send_Headers = Record<string, string>;

export type Lib_WorkerApi_Runner_Send_Response = Response | undefined;

export type Lib_WorkerApi_Runner_Send_Text = string;

export type Lib_WorkerApi_Runner_Send_Body = unknown;

export type Lib_WorkerApi_Runner_Send_ContentType = string;

export type Lib_WorkerApi_Runner_Send_Blocked = boolean;
