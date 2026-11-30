/**
 * Shared - Notification Email Message.
 *
 * @since 2.2.0
 */
export type Shared_NotificationEmailMessage_From = string;

export type Shared_NotificationEmailMessage_To = string;

export type Shared_NotificationEmailMessage_Subject = string;

export type Shared_NotificationEmailMessage_Text = string;

export type Shared_NotificationEmailMessage = {
  from: Shared_NotificationEmailMessage_From;
  to: Shared_NotificationEmailMessage_To;
  subject: Shared_NotificationEmailMessage_Subject;
  text: Shared_NotificationEmailMessage_Text;
};

/**
 * Shared - Notification Event.
 *
 * @since 2.2.0
 */
export type Shared_NotificationEvent = 'app-sign-in-rejected' | 'unknown-short-link' | 'config-error' | 'tracker-failed';

/**
 * Shared - Notification Payload.
 *
 * @since 2.2.0
 */
export type Shared_NotificationPayload_Version = 1;

export type Shared_NotificationPayload_App = 'branded-short-links';

export type Shared_NotificationPayload_Event = Shared_NotificationEvent | 'test';

export type Shared_NotificationPayload_Title = string;

export type Shared_NotificationPayload_Message = string;

export type Shared_NotificationPayload_Priority = number;

export type Shared_NotificationPayload_Tag = string;

export type Shared_NotificationPayload_Tags = Shared_NotificationPayload_Tag[];

export type Shared_NotificationPayload_OccurredAt = string;

export type Shared_NotificationPayload_Details_Path = string;

export type Shared_NotificationPayload_Details_Shortcode = string | undefined;

export type Shared_NotificationPayload_Details_TrackerName = string | undefined;

export type Shared_NotificationPayload_Details_TrackerType = string | undefined;

export type Shared_NotificationPayload_Details_Error = string | undefined;

export type Shared_NotificationPayload_Details_Suppressed = number;

export type Shared_NotificationPayload_Details = {
  path: Shared_NotificationPayload_Details_Path;
  shortcode?: Shared_NotificationPayload_Details_Shortcode;
  trackerName?: Shared_NotificationPayload_Details_TrackerName;
  trackerType?: Shared_NotificationPayload_Details_TrackerType;
  error?: Shared_NotificationPayload_Details_Error;
  suppressed: Shared_NotificationPayload_Details_Suppressed;
};

export type Shared_NotificationPayload = {
  version: Shared_NotificationPayload_Version;
  app: Shared_NotificationPayload_App;
  event: Shared_NotificationPayload_Event;
  title: Shared_NotificationPayload_Title;
  message: Shared_NotificationPayload_Message;
  priority: Shared_NotificationPayload_Priority;
  tags: Shared_NotificationPayload_Tags;
  occurredAt: Shared_NotificationPayload_OccurredAt;
  details: Shared_NotificationPayload_Details;
};

/**
 * Shared - Notification Request.
 *
 * @since 2.2.0
 */
export type Shared_NotificationRequest_Url = string;

export type Shared_NotificationRequest_Method = 'POST' | 'PUT';

export type Shared_NotificationRequest_Headers = Record<string, string>;

export type Shared_NotificationRequest_Body = string;

export type Shared_NotificationRequest = {
  url: Shared_NotificationRequest_Url;
  method: Shared_NotificationRequest_Method;
  headers: Shared_NotificationRequest_Headers;
  body: Shared_NotificationRequest_Body;
};

/**
 * Shared - Notifier Email Sender.
 *
 * @since 2.2.0
 */
export type Shared_NotifierEmailSender_Send = (message: Shared_NotificationEmailMessage) => Promise<unknown>;

export type Shared_NotifierEmailSender = {
  send: Shared_NotifierEmailSender_Send;
};

/**
 * Shared - Notifier Send Options.
 *
 * @since 2.2.0
 */
export type Shared_NotifierSendOptions_Signal = AbortSignal;

export type Shared_NotifierSendOptions_EmailSender = Shared_NotifierEmailSender | undefined;

export type Shared_NotifierSendOptions = {
  signal: Shared_NotifierSendOptions_Signal;
  emailSender: Shared_NotifierSendOptions_EmailSender;
};

/**
 * Shared - Notifier.
 *
 * @since 2.2.0
 */
export type Shared_Notifier_Send = (payload: Shared_NotificationPayload, options: Shared_NotifierSendOptions) => Promise<void>;

export type Shared_Notifier = {
  send: Shared_Notifier_Send;
};

/**
 * Shared - HTTP Notifier.
 *
 * @since 2.2.0
 */
export type Shared_HttpNotifier_BuildRequest = (payload: Shared_NotificationPayload) => Shared_NotificationRequest;

export type Shared_HttpNotifier = Shared_Notifier & {
  buildRequest: Shared_HttpNotifier_BuildRequest;
};

/**
 * Shared - Cloudflare Zone.
 *
 * @since 2.2.0
 */
export type Shared_CloudflareZone_ZoneId = string;

export type Shared_CloudflareZone_AccountId = string;

export type Shared_CloudflareZone_ZoneName = string;

export type Shared_CloudflareZone = {
  zoneId: Shared_CloudflareZone_ZoneId;
  accountId: Shared_CloudflareZone_AccountId;
  zoneName: Shared_CloudflareZone_ZoneName;
};

/**
 * Shared - Cloudflare Worker Domain.
 *
 * @since 2.2.0
 */
export type Shared_CloudflareWorkerDomain_Hostname = string;

export type Shared_CloudflareWorkerDomain_WorkerName = string;

export type Shared_CloudflareWorkerDomain = {
  hostname: Shared_CloudflareWorkerDomain_Hostname;
  workerName: Shared_CloudflareWorkerDomain_WorkerName;
};

/**
 * Shared - Public DNS Record.
 *
 * @since 2.2.0
 */
export type Shared_PublicDnsRecord_Type = string;

export type Shared_PublicDnsRecord_Name = string;

export type Shared_PublicDnsRecord_Content = string | undefined;

export type Shared_PublicDnsRecord = {
  type: Shared_PublicDnsRecord_Type;
  name: Shared_PublicDnsRecord_Name;
  content: Shared_PublicDnsRecord_Content;
};
