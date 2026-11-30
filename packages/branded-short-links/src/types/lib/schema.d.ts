import type { Shared_NotificationEvent } from '../shared.d.ts';

/**
 * Lib - Schema.
 *
 * @since 2.0.0
 */
export type Lib_Schema_SettingsConfig_WorkerName = string;

export type Lib_Schema_SettingsConfig_BaseDomain = string;

export type Lib_Schema_SettingsConfig_ShowResponseOutput = boolean;

export type Lib_Schema_SettingsConfig = {
  worker_name: Lib_Schema_SettingsConfig_WorkerName;
  base_domain: Lib_Schema_SettingsConfig_BaseDomain;
  show_response_output: Lib_Schema_SettingsConfig_ShowResponseOutput;
};

export type Lib_Schema_LinkItemConfig_Shortcode = string;

export type Lib_Schema_LinkItemConfig_HttpResponse = 301 | 302 | 303 | 307 | 308;

export type Lib_Schema_LinkItemConfig_RedirectUrl = string;

export type Lib_Schema_LinkItemConfig = {
  shortcode: Lib_Schema_LinkItemConfig_Shortcode;
  http_response: Lib_Schema_LinkItemConfig_HttpResponse;
  redirect_url: Lib_Schema_LinkItemConfig_RedirectUrl;
};

export type Lib_Schema_LinksConfig_RootPage = boolean;

export type Lib_Schema_LinksConfig_FallbackUrl = string | undefined;

export type Lib_Schema_LinksConfig_Items = Lib_Schema_LinkItemConfig[];

export type Lib_Schema_LinksConfig = {
  root_page?: Lib_Schema_LinksConfig_RootPage;
  fallback_url?: Lib_Schema_LinksConfig_FallbackUrl;
  items: Lib_Schema_LinksConfig_Items;
};

export type Lib_Schema_AppAccessUserConfig_Username = string;

export type Lib_Schema_AppAccessUserConfig_AccessKey = string;

export type Lib_Schema_AppAccessUserConfig = {
  username: Lib_Schema_AppAccessUserConfig_Username;
  access_key: Lib_Schema_AppAccessUserConfig_AccessKey;
};

export type Lib_Schema_AppAccessConfig_Users = Lib_Schema_AppAccessUserConfig[];

export type Lib_Schema_AppAccessConfig = {
  users: Lib_Schema_AppAccessConfig_Users;
};

export type Lib_Schema_NotifierEvents = readonly [
  Shared_NotificationEvent,
  Shared_NotificationEvent,
  Shared_NotificationEvent,
  Shared_NotificationEvent,
];

export type Lib_Schema_AppriseNotifierConfig_Type = 'apprise';

export type Lib_Schema_AppriseNotifierConfig_Name = string;

export type Lib_Schema_AppriseNotifierConfig_Url = string;

export type Lib_Schema_AppriseNotifierConfig_Urls = string | undefined;

export type Lib_Schema_AppriseNotifierConfig_Events = Shared_NotificationEvent[] | undefined;

export type Lib_Schema_AppriseNotifierConfig = {
  type: Lib_Schema_AppriseNotifierConfig_Type;
  name: Lib_Schema_AppriseNotifierConfig_Name;
  url: Lib_Schema_AppriseNotifierConfig_Url;
  urls?: Lib_Schema_AppriseNotifierConfig_Urls;
  events?: Lib_Schema_AppriseNotifierConfig_Events;
};

export type Lib_Schema_DiscordNotifierConfig_Type = 'discord';

export type Lib_Schema_DiscordNotifierConfig_Name = string;

export type Lib_Schema_DiscordNotifierConfig_WebhookUrl = string;

export type Lib_Schema_DiscordNotifierConfig_Events = Shared_NotificationEvent[] | undefined;

export type Lib_Schema_DiscordNotifierConfig = {
  type: Lib_Schema_DiscordNotifierConfig_Type;
  name: Lib_Schema_DiscordNotifierConfig_Name;
  webhook_url: Lib_Schema_DiscordNotifierConfig_WebhookUrl;
  events?: Lib_Schema_DiscordNotifierConfig_Events;
};

export type Lib_Schema_EmailNotifierConfig_Type = 'email';

export type Lib_Schema_EmailNotifierConfig_Name = string;

export type Lib_Schema_EmailNotifierConfig_From = string;

export type Lib_Schema_EmailNotifierConfig_To = string;

export type Lib_Schema_EmailNotifierConfig_Events = Shared_NotificationEvent[] | undefined;

export type Lib_Schema_EmailNotifierConfig = {
  type: Lib_Schema_EmailNotifierConfig_Type;
  name: Lib_Schema_EmailNotifierConfig_Name;
  from: Lib_Schema_EmailNotifierConfig_From;
  to: Lib_Schema_EmailNotifierConfig_To;
  events?: Lib_Schema_EmailNotifierConfig_Events;
};

export type Lib_Schema_GotifyNotifierConfig_Type = 'gotify';

export type Lib_Schema_GotifyNotifierConfig_Name = string;

export type Lib_Schema_GotifyNotifierConfig_Url = string;

export type Lib_Schema_GotifyNotifierConfig_Token = string;

export type Lib_Schema_GotifyNotifierConfig_Events = Shared_NotificationEvent[] | undefined;

export type Lib_Schema_GotifyNotifierConfig = {
  type: Lib_Schema_GotifyNotifierConfig_Type;
  name: Lib_Schema_GotifyNotifierConfig_Name;
  url: Lib_Schema_GotifyNotifierConfig_Url;
  token: Lib_Schema_GotifyNotifierConfig_Token;
  events?: Lib_Schema_GotifyNotifierConfig_Events;
};

export type Lib_Schema_MatrixNotifierConfig_Type = 'matrix';

export type Lib_Schema_MatrixNotifierConfig_Name = string;

export type Lib_Schema_MatrixNotifierConfig_HomeserverUrl = string;

export type Lib_Schema_MatrixNotifierConfig_RoomId = string;

export type Lib_Schema_MatrixNotifierConfig_AccessToken = string;

export type Lib_Schema_MatrixNotifierConfig_Events = Shared_NotificationEvent[] | undefined;

export type Lib_Schema_MatrixNotifierConfig = {
  type: Lib_Schema_MatrixNotifierConfig_Type;
  name: Lib_Schema_MatrixNotifierConfig_Name;
  homeserver_url: Lib_Schema_MatrixNotifierConfig_HomeserverUrl;
  room_id: Lib_Schema_MatrixNotifierConfig_RoomId;
  access_token: Lib_Schema_MatrixNotifierConfig_AccessToken;
  events?: Lib_Schema_MatrixNotifierConfig_Events;
};

export type Lib_Schema_NtfyNotifierConfig_Type = 'ntfy';

export type Lib_Schema_NtfyNotifierConfig_Name = string;

export type Lib_Schema_NtfyNotifierConfig_Server = string;

export type Lib_Schema_NtfyNotifierConfig_Topic = string;

export type Lib_Schema_NtfyNotifierConfig_Token = string;

export type Lib_Schema_NtfyNotifierConfig_Events = Shared_NotificationEvent[] | undefined;

export type Lib_Schema_NtfyNotifierConfig = {
  type: Lib_Schema_NtfyNotifierConfig_Type;
  name: Lib_Schema_NtfyNotifierConfig_Name;
  server: Lib_Schema_NtfyNotifierConfig_Server;
  topic: Lib_Schema_NtfyNotifierConfig_Topic;
  token: Lib_Schema_NtfyNotifierConfig_Token;
  events?: Lib_Schema_NtfyNotifierConfig_Events;
};

export type Lib_Schema_NtfyReverseProxyNotifierConfig_Type = 'ntfy-reverse-proxy';

export type Lib_Schema_NtfyReverseProxyNotifierConfig_Name = string;

export type Lib_Schema_NtfyReverseProxyNotifierConfig_Url = string;

export type Lib_Schema_NtfyReverseProxyNotifierConfig_Token = string | undefined;

export type Lib_Schema_NtfyReverseProxyNotifierConfig_Events = Shared_NotificationEvent[] | undefined;

export type Lib_Schema_NtfyReverseProxyNotifierConfig = {
  type: Lib_Schema_NtfyReverseProxyNotifierConfig_Type;
  name: Lib_Schema_NtfyReverseProxyNotifierConfig_Name;
  url: Lib_Schema_NtfyReverseProxyNotifierConfig_Url;
  token?: Lib_Schema_NtfyReverseProxyNotifierConfig_Token;
  events?: Lib_Schema_NtfyReverseProxyNotifierConfig_Events;
};

export type Lib_Schema_PushoverNotifierConfig_Type = 'pushover';

export type Lib_Schema_PushoverNotifierConfig_Name = string;

export type Lib_Schema_PushoverNotifierConfig_UserKey = string;

export type Lib_Schema_PushoverNotifierConfig_AppToken = string;

export type Lib_Schema_PushoverNotifierConfig_Events = Shared_NotificationEvent[] | undefined;

export type Lib_Schema_PushoverNotifierConfig = {
  type: Lib_Schema_PushoverNotifierConfig_Type;
  name: Lib_Schema_PushoverNotifierConfig_Name;
  user_key: Lib_Schema_PushoverNotifierConfig_UserKey;
  app_token: Lib_Schema_PushoverNotifierConfig_AppToken;
  events?: Lib_Schema_PushoverNotifierConfig_Events;
};

export type Lib_Schema_SlackNotifierConfig_Type = 'slack';

export type Lib_Schema_SlackNotifierConfig_Name = string;

export type Lib_Schema_SlackNotifierConfig_WebhookUrl = string;

export type Lib_Schema_SlackNotifierConfig_Events = Shared_NotificationEvent[] | undefined;

export type Lib_Schema_SlackNotifierConfig = {
  type: Lib_Schema_SlackNotifierConfig_Type;
  name: Lib_Schema_SlackNotifierConfig_Name;
  webhook_url: Lib_Schema_SlackNotifierConfig_WebhookUrl;
  events?: Lib_Schema_SlackNotifierConfig_Events;
};

export type Lib_Schema_TelegramNotifierConfig_Type = 'telegram';

export type Lib_Schema_TelegramNotifierConfig_Name = string;

export type Lib_Schema_TelegramNotifierConfig_BotToken = string;

export type Lib_Schema_TelegramNotifierConfig_ChatId = string;

export type Lib_Schema_TelegramNotifierConfig_Events = Shared_NotificationEvent[] | undefined;

export type Lib_Schema_TelegramNotifierConfig = {
  type: Lib_Schema_TelegramNotifierConfig_Type;
  name: Lib_Schema_TelegramNotifierConfig_Name;
  bot_token: Lib_Schema_TelegramNotifierConfig_BotToken;
  chat_id: Lib_Schema_TelegramNotifierConfig_ChatId;
  events?: Lib_Schema_TelegramNotifierConfig_Events;
};

export type Lib_Schema_WebhookNotifierConfig_Type = 'webhook';

export type Lib_Schema_WebhookNotifierConfig_Name = string;

export type Lib_Schema_WebhookNotifierConfig_Url = string;

export type Lib_Schema_WebhookNotifierConfig_Token = string | undefined;

export type Lib_Schema_WebhookNotifierConfig_Events = Shared_NotificationEvent[] | undefined;

export type Lib_Schema_WebhookNotifierConfig = {
  type: Lib_Schema_WebhookNotifierConfig_Type;
  name: Lib_Schema_WebhookNotifierConfig_Name;
  url: Lib_Schema_WebhookNotifierConfig_Url;
  token?: Lib_Schema_WebhookNotifierConfig_Token;
  events?: Lib_Schema_WebhookNotifierConfig_Events;
};

export type Lib_Schema_NotifierConfig = Lib_Schema_AppriseNotifierConfig | Lib_Schema_DiscordNotifierConfig | Lib_Schema_EmailNotifierConfig | Lib_Schema_GotifyNotifierConfig | Lib_Schema_MatrixNotifierConfig | Lib_Schema_NtfyNotifierConfig | Lib_Schema_NtfyReverseProxyNotifierConfig | Lib_Schema_PushoverNotifierConfig | Lib_Schema_SlackNotifierConfig | Lib_Schema_TelegramNotifierConfig | Lib_Schema_WebhookNotifierConfig;

export type Lib_Schema_NotifierConfig_Type = Lib_Schema_NotifierConfig['type'];

export type Lib_Schema_Ga4TrackerConfig_Name = string;

export type Lib_Schema_Ga4TrackerConfig_Type = 'ga4';

export type Lib_Schema_Ga4TrackerConfig_MeasurementId = string;

export type Lib_Schema_Ga4TrackerConfig_ApiSecret = string;

export type Lib_Schema_Ga4TrackerConfig = {
  name: Lib_Schema_Ga4TrackerConfig_Name;
  type: Lib_Schema_Ga4TrackerConfig_Type;
  measurement_id: Lib_Schema_Ga4TrackerConfig_MeasurementId;
  api_secret: Lib_Schema_Ga4TrackerConfig_ApiSecret;
};

export type Lib_Schema_FacebookTrackerConfig_Name = string;

export type Lib_Schema_FacebookTrackerConfig_Type = 'facebook';

export type Lib_Schema_FacebookTrackerConfig_PixelId = string;

export type Lib_Schema_FacebookTrackerConfig = {
  name: Lib_Schema_FacebookTrackerConfig_Name;
  type: Lib_Schema_FacebookTrackerConfig_Type;
  pixel_id: Lib_Schema_FacebookTrackerConfig_PixelId;
};

export type Lib_Schema_NtfyTrackerConfig_Name = string;

export type Lib_Schema_NtfyTrackerConfig_Type = 'ntfy';

export type Lib_Schema_NtfyTrackerConfig_Server = string;

export type Lib_Schema_NtfyTrackerConfig_Topic = string;

export type Lib_Schema_NtfyTrackerConfig_Token = string;

export type Lib_Schema_NtfyTrackerConfig = {
  name: Lib_Schema_NtfyTrackerConfig_Name;
  type: Lib_Schema_NtfyTrackerConfig_Type;
  server: Lib_Schema_NtfyTrackerConfig_Server;
  topic: Lib_Schema_NtfyTrackerConfig_Topic;
  token: Lib_Schema_NtfyTrackerConfig_Token;
};

export type Lib_Schema_NtfyReverseProxyTrackerConfig_Name = string;

export type Lib_Schema_NtfyReverseProxyTrackerConfig_Type = 'ntfy-reverse-proxy';

export type Lib_Schema_NtfyReverseProxyTrackerConfig_Url = string;

export type Lib_Schema_NtfyReverseProxyTrackerConfig_Token = string | undefined;

export type Lib_Schema_NtfyReverseProxyTrackerConfig = {
  name: Lib_Schema_NtfyReverseProxyTrackerConfig_Name;
  type: Lib_Schema_NtfyReverseProxyTrackerConfig_Type;
  url: Lib_Schema_NtfyReverseProxyTrackerConfig_Url;
  token?: Lib_Schema_NtfyReverseProxyTrackerConfig_Token;
};

export type Lib_Schema_PosthogTrackerConfig_Name = string;

export type Lib_Schema_PosthogTrackerConfig_Type = 'posthog';

export type Lib_Schema_PosthogTrackerConfig_Host = string;

export type Lib_Schema_PosthogTrackerConfig_ApiKey = string;

export type Lib_Schema_PosthogTrackerConfig = {
  name: Lib_Schema_PosthogTrackerConfig_Name;
  type: Lib_Schema_PosthogTrackerConfig_Type;
  host: Lib_Schema_PosthogTrackerConfig_Host;
  api_key: Lib_Schema_PosthogTrackerConfig_ApiKey;
};

export type Lib_Schema_PlainTextTrackerConfig_Name = string;

export type Lib_Schema_PlainTextTrackerConfig_Type = 'plain-text';

export type Lib_Schema_PlainTextTrackerConfig_Url = string;

export type Lib_Schema_PlainTextTrackerConfig_Token = string | undefined;

export type Lib_Schema_PlainTextTrackerConfig = {
  name: Lib_Schema_PlainTextTrackerConfig_Name;
  type: Lib_Schema_PlainTextTrackerConfig_Type;
  url: Lib_Schema_PlainTextTrackerConfig_Url;
  token?: Lib_Schema_PlainTextTrackerConfig_Token;
};

export type Lib_Schema_TrackerConfig = Lib_Schema_Ga4TrackerConfig | Lib_Schema_FacebookTrackerConfig | Lib_Schema_NtfyTrackerConfig | Lib_Schema_NtfyReverseProxyTrackerConfig | Lib_Schema_PlainTextTrackerConfig | Lib_Schema_PosthogTrackerConfig;

export type Lib_Schema_Config_Settings = Lib_Schema_SettingsConfig;

export type Lib_Schema_Config_Links = Lib_Schema_LinksConfig;

export type Lib_Schema_Config_Trackers = Lib_Schema_TrackerConfig[];

export type Lib_Schema_Config_Notifiers = Lib_Schema_NotifierConfig[];

export type Lib_Schema_Config_AppAccess = Lib_Schema_AppAccessConfig | undefined;

export type Lib_Schema_Config = {
  settings: Lib_Schema_Config_Settings;
  links: Lib_Schema_Config_Links;
  trackers: Lib_Schema_Config_Trackers;
  notifiers?: Lib_Schema_Config_Notifiers;
  app_access?: Lib_Schema_Config_AppAccess;
};

export type Lib_Schema_CloudflareEnvelopeErrorCode = number;

export type Lib_Schema_CloudflareEnvelopeErrorMessage = string;

export type Lib_Schema_CloudflareEnvelopeError = {
  code: Lib_Schema_CloudflareEnvelopeErrorCode;
  message: Lib_Schema_CloudflareEnvelopeErrorMessage;
};

export type Lib_Schema_CloudflareEnvelopeSuccess = boolean;

export type Lib_Schema_CloudflareEnvelopeErrors = Lib_Schema_CloudflareEnvelopeError[] | null | undefined;

export type Lib_Schema_CloudflareEnvelopeResult = unknown;

export type Lib_Schema_CloudflareEnvelope = {
  success: Lib_Schema_CloudflareEnvelopeSuccess;
  errors?: Lib_Schema_CloudflareEnvelopeErrors;
  result: Lib_Schema_CloudflareEnvelopeResult;
};

export type Lib_Schema_CloudflareZoneId = string;

export type Lib_Schema_CloudflareZoneName = string;

export type Lib_Schema_CloudflareZoneAccountId = string;

export type Lib_Schema_CloudflareZoneAccount = {
  id: Lib_Schema_CloudflareZoneAccountId;
};

export type Lib_Schema_CloudflareZone = {
  id: Lib_Schema_CloudflareZoneId;
  name: Lib_Schema_CloudflareZoneName;
  account: Lib_Schema_CloudflareZoneAccount;
};

export type Lib_Schema_CloudflareZones = Lib_Schema_CloudflareZone[];

export type Lib_Schema_CloudflareWorkerDomainHostname = string;

export type Lib_Schema_CloudflareWorkerDomainService = string;

export type Lib_Schema_CloudflareWorkerDomain = {
  hostname: Lib_Schema_CloudflareWorkerDomainHostname;
  service: Lib_Schema_CloudflareWorkerDomainService;
};

export type Lib_Schema_CloudflareWorkerDomains = Lib_Schema_CloudflareWorkerDomain[];

export type Lib_Schema_DnsOverHttpsAnswerStatus = number;

export type Lib_Schema_DnsOverHttpsAnswerRecordType = number;

export type Lib_Schema_DnsOverHttpsAnswerRecordData = string;

export type Lib_Schema_DnsOverHttpsAnswerRecord = {
  type: Lib_Schema_DnsOverHttpsAnswerRecordType;
  data: Lib_Schema_DnsOverHttpsAnswerRecordData;
};

export type Lib_Schema_DnsOverHttpsAnswerRecords = Lib_Schema_DnsOverHttpsAnswerRecord[] | undefined;

export type Lib_Schema_DnsOverHttpsAnswer = {
  Status: Lib_Schema_DnsOverHttpsAnswerStatus;
  Answer?: Lib_Schema_DnsOverHttpsAnswerRecords;
};
