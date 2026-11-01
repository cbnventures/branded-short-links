import type { MockInstance, vi } from 'vitest';

import type { Lib_Schema_Config } from '../../lib/schema.d.ts';
import type { Worker_Index_CreateWorker_Returns } from '../../worker/index.d.ts';

/**
 * Tests - Worker - Index.
 *
 * @since 2.0.0
 */
export type Tests_Worker_Index_MockConfig_Settings = Lib_Schema_Config['settings'];

export type Tests_Worker_Index_MockConfig_Links = Lib_Schema_Config['links'];

export type Tests_Worker_Index_MockConfig_Trackers = Lib_Schema_Config['trackers'];

export type Tests_Worker_Index_MockConfig_AppAccess = Lib_Schema_Config['app_access'];

export type Tests_Worker_Index_MockConfig = {
  settings: Tests_Worker_Index_MockConfig_Settings;
  links: Tests_Worker_Index_MockConfig_Links;
  trackers: Tests_Worker_Index_MockConfig_Trackers;
  app_access?: Tests_Worker_Index_MockConfig_AppAccess;
};

/**
 * Tests - Worker - Index - Create Mock Ctx.
 *
 * @since 2.0.0
 */
export type Tests_Worker_Index_CreateMockCtx_Returns = ExecutionContext;

export type Tests_Worker_Index_CreateMockCtx_Opaque = unknown;

/**
 * Tests - Worker - Index - Create Worker - Redirects A Known Shortcode When The Config Is Valid.
 *
 * @since 2.1.2
 */
export type Tests_Worker_Index_CreateWorker_RedirectsAKnownShortcodeWhenTheConfigIsValid_MockFetchFn = ReturnType<typeof vi.fn>;

export type Tests_Worker_Index_CreateWorker_RedirectsAKnownShortcodeWhenTheConfigIsValid_Worker = Worker_Index_CreateWorker_Returns & {};

export type Tests_Worker_Index_CreateWorker_RedirectsAKnownShortcodeWhenTheConfigIsValid_Request = Request;

export type Tests_Worker_Index_CreateWorker_RedirectsAKnownShortcodeWhenTheConfigIsValid_Ctx = ExecutionContext;

export type Tests_Worker_Index_CreateWorker_RedirectsAKnownShortcodeWhenTheConfigIsValid_Response = Response;

export type Tests_Worker_Index_CreateWorker_RedirectsAKnownShortcodeWhenTheConfigIsValid_Location = string | null;

/**
 * Tests - Worker - Index - Create Worker - Returns 500 When The Config Is Invalid.
 *
 * @since 2.1.2
 */
export type Tests_Worker_Index_CreateWorker_Returns500WhenTheConfigIsInvalid_InfoSpy = MockInstance;

export type Tests_Worker_Index_CreateWorker_Returns500WhenTheConfigIsInvalid_Worker = Worker_Index_CreateWorker_Returns & {};

export type Tests_Worker_Index_CreateWorker_Returns500WhenTheConfigIsInvalid_Request = Request;

export type Tests_Worker_Index_CreateWorker_Returns500WhenTheConfigIsInvalid_Ctx = ExecutionContext;

export type Tests_Worker_Index_CreateWorker_Returns500WhenTheConfigIsInvalid_Response = Response;

export type Tests_Worker_Index_CreateWorker_Returns500WhenTheConfigIsInvalid_ContentType = string | null;

export type Tests_Worker_Index_CreateWorker_Returns500WhenTheConfigIsInvalid_Body = string;

export type Tests_Worker_Index_CreateWorker_Returns500WhenTheConfigIsInvalid_ExpectedBody = string;

/**
 * Tests - Worker - Index - Create Worker - Serves The Private Links Api From The Bundled App Access.
 *
 * @since 2.1.2
 */
export type Tests_Worker_Index_CreateWorker_ServesThePrivateLinksApiFromTheBundledAppAccess_Worker = Worker_Index_CreateWorker_Returns & {};

export type Tests_Worker_Index_CreateWorker_ServesThePrivateLinksApiFromTheBundledAppAccess_Request = Request;

export type Tests_Worker_Index_CreateWorker_ServesThePrivateLinksApiFromTheBundledAppAccess_Ctx = ExecutionContext;

export type Tests_Worker_Index_CreateWorker_ServesThePrivateLinksApiFromTheBundledAppAccess_Response = Response;

export type Tests_Worker_Index_CreateWorker_ServesThePrivateLinksApiFromTheBundledAppAccess_Body = string;

/**
 * Tests - Worker - Index - Create Worker - Validates The Config Once Instead Of On Every Request.
 *
 * @since 2.1.2
 */
export type Tests_Worker_Index_CreateWorker_ValidatesTheConfigOnceInsteadOfOnEveryRequest_SafeParseSpy = MockInstance;

export type Tests_Worker_Index_CreateWorker_ValidatesTheConfigOnceInsteadOfOnEveryRequest_Worker = Worker_Index_CreateWorker_Returns & {};

export type Tests_Worker_Index_CreateWorker_ValidatesTheConfigOnceInsteadOfOnEveryRequest_Ctx = ExecutionContext;

export type Tests_Worker_Index_CreateWorker_ValidatesTheConfigOnceInsteadOfOnEveryRequest_FirstResponse = Response;

export type Tests_Worker_Index_CreateWorker_ValidatesTheConfigOnceInsteadOfOnEveryRequest_SecondResponse = Response;
