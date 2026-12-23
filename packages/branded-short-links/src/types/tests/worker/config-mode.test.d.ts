import type { Worker_Index_CreateWorker_Returns } from '../../worker/index.d.ts';
import type { Tests_Worker_LocalD1_CreateRecordingCtx_Returns } from './local-d1.d.ts';

/**
 * Tests - Worker - Config Mode - Create Worker - Answers Key Changed For A Recently Replaced Key On Both App Apis.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_ConfigMode_CreateWorker_AnswersKeyChangedForARecentlyReplacedKeyOnBothAppAPIs_Recorder = Tests_Worker_LocalD1_CreateRecordingCtx_Returns & {};

export type Tests_Worker_ConfigMode_CreateWorker_AnswersKeyChangedForARecentlyReplacedKeyOnBothAppAPIs_Today = string;

export type Tests_Worker_ConfigMode_CreateWorker_AnswersKeyChangedForARecentlyReplacedKeyOnBothAppAPIs_Worker = Worker_Index_CreateWorker_Returns & {};

export type Tests_Worker_ConfigMode_CreateWorker_AnswersKeyChangedForARecentlyReplacedKeyOnBothAppAPIs_Responses = Response[];

export type Tests_Worker_ConfigMode_CreateWorker_AnswersKeyChangedForARecentlyReplacedKeyOnBothAppAPIs_Reasons = unknown[];

/**
 * Tests - Worker - Config Mode - Create Worker - Keeps Config Mode When The Mode Is Config And Has No Cron Work.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_ConfigMode_CreateWorker_KeepsConfigModeWhenTheModeIsConfigAndHasNoCronWork_Recorder = Tests_Worker_LocalD1_CreateRecordingCtx_Returns & {};

export type Tests_Worker_ConfigMode_CreateWorker_KeepsConfigModeWhenTheModeIsConfigAndHasNoCronWork_Worker = Worker_Index_CreateWorker_Returns & {};

export type Tests_Worker_ConfigMode_CreateWorker_KeepsConfigModeWhenTheModeIsConfigAndHasNoCronWork_Response = Response;

/**
 * Tests - Worker - Config Mode - Handle App Links Request - Adds The Invalid Credentials Reason To A 401.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_ConfigMode_HandleAppLinksRequest_AddsTheInvalidCredentialsReasonToA401_Response = Response;

export type Tests_Worker_ConfigMode_HandleAppLinksRequest_AddsTheInvalidCredentialsReasonToA401_ErrorJson = Record<string, string>;

/**
 * Tests - Worker - Config Mode - Handle Request - Answers Unknown Reserved Paths With A Json 404 And No Notification.
 *
 * @since UNRELEASED
 */
export type Tests_Worker_ConfigMode_HandleRequest_AnswersUnknownReservedPathsWithAJson404AndNoNotification_Recorder = Tests_Worker_LocalD1_CreateRecordingCtx_Returns & {};

export type Tests_Worker_ConfigMode_HandleRequest_AnswersUnknownReservedPathsWithAJson404AndNoNotification_Responses = Response[];
