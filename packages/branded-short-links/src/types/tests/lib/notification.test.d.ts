import type { Lib_Schema_EmailNotifierConfig, Lib_Schema_NotifierConfig } from '../../lib/schema.d.ts';
import type { Shared_NotificationPayload } from '../../shared.d.ts';

/**
 * Tests - Lib - Notification.
 *
 * @since 2.2.0
 */
export type Tests_Lib_Notification_Payload = Shared_NotificationPayload & {};

export type Tests_Lib_Notification_HttpNotifiers = Array<Exclude<Lib_Schema_NotifierConfig, Lib_Schema_EmailNotifierConfig> & {}>;

/**
 * Tests - Lib - Notification - Notification Formatting - Builds A Versioned Operational Payload With Useful Context.
 *
 * @since 2.2.0
 */
export type Tests_Lib_Notification_NotificationFormatting_BuildsAVersionedOperationalPayloadWithUsefulContext_Returns = void;

/**
 * Tests - Lib - Notification - Notification Formatting - Builds A Versioned Test Payload.
 *
 * @since 2.2.0
 */
export type Tests_Lib_Notification_NotificationFormatting_BuildsAVersionedTestPayload_Returns = void;

/**
 * Tests - Lib - Notification - Notification Formatting - Formats Each HTTP Notifier For Its Service.
 *
 * @since 2.2.0
 */
export type Tests_Lib_Notification_NotificationFormatting_FormatsEachHTTPNotifierForItsService_Returns = void;

/**
 * Tests - Lib - Notification - Notification Formatting - Formats Email Through The Cloudflare Binding Shape.
 *
 * @since 2.2.0
 */
export type Tests_Lib_Notification_NotificationFormatting_FormatsEmailThroughTheCloudflareBindingShape_Returns = void;

/**
 * Tests - Lib - Notification - Notification Formatting - Names A Created Access Token And Its Role.
 *
 * @since UNRELEASED
 */
export type Tests_Lib_Notification_NotificationFormatting_NamesACreatedAccessTokenAndItsRole_Returns = void;
