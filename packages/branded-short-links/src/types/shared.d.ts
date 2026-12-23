import type {
  Lib_Schema_DatabaseConfig,
  Lib_Schema_LinkItemConfig,
  Lib_Schema_LinksConfig,
  Lib_Schema_TrackerConfig,
} from './lib/schema.d.ts';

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
export type Shared_NotificationEvent = 'app-sign-in-rejected' | 'unknown-short-link' | 'config-error' | 'tracker-failed' | 'database-error' | 'token-created';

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

export type Shared_NotificationPayload_Details_TokenName = string | undefined;

export type Shared_NotificationPayload_Details_TokenRole = string | undefined;

export type Shared_NotificationPayload_Details_Error = string | undefined;

export type Shared_NotificationPayload_Details_Suppressed = number;

export type Shared_NotificationPayload_Details = {
  path: Shared_NotificationPayload_Details_Path;
  shortcode?: Shared_NotificationPayload_Details_Shortcode;
  trackerName?: Shared_NotificationPayload_Details_TrackerName;
  trackerType?: Shared_NotificationPayload_Details_TrackerType;
  tokenName?: Shared_NotificationPayload_Details_TokenName;
  tokenRole?: Shared_NotificationPayload_Details_TokenRole;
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
 * Shared - Cloudflare Account.
 *
 * @since UNRELEASED
 */
export type Shared_CloudflareAccount_Id = string;

export type Shared_CloudflareAccount_Name = string;

export type Shared_CloudflareAccount = {
  id: Shared_CloudflareAccount_Id;
  name: Shared_CloudflareAccount_Name;
};

/**
 * Shared - Public Host Settings.
 *
 * @since UNRELEASED
 */
export type Shared_PublicHostSettings_BaseDomain = string | undefined;

export type Shared_PublicHostSettings = {
  base_domain?: Shared_PublicHostSettings_BaseDomain;
};

/**
 * Shared - Cloudflare Target.
 *
 * @since UNRELEASED
 */
export type Shared_CloudflareTarget_AccountId = string;

export type Shared_CloudflareTarget_Zone = Shared_CloudflareZone | undefined;

export type Shared_CloudflareTarget_PublicHost = string | undefined;

export type Shared_CloudflareTarget = {
  accountId: Shared_CloudflareTarget_AccountId;
  zone: Shared_CloudflareTarget_Zone;
  publicHost: Shared_CloudflareTarget_PublicHost;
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
 * Shared - Cloudflare D1 Database.
 *
 * @since UNRELEASED
 */
export type Shared_CloudflareD1Database_Id = string;

export type Shared_CloudflareD1Database_Name = string;

export type Shared_CloudflareD1Database = {
  id: Shared_CloudflareD1Database_Id;
  name: Shared_CloudflareD1Database_Name;
};

/**
 * Shared - Cloudflare D1 Restore Outcome.
 *
 * @since UNRELEASED
 */
export type Shared_CloudflareD1RestoreOutcome_Status = 'restored' | 'rejected';

export type Shared_CloudflareD1RestoreOutcome_Details = string | undefined;

export type Shared_CloudflareD1RestoreOutcome = {
  status: Shared_CloudflareD1RestoreOutcome_Status;
  details: Shared_CloudflareD1RestoreOutcome_Details;
};

/**
 * Shared - Cloudflare D1 Create Outcome.
 *
 * @since UNRELEASED
 */
export type Shared_CloudflareD1CreateOutcome_Created_Status = 'created';

export type Shared_CloudflareD1CreateOutcome_Created_Id = string;

export type Shared_CloudflareD1CreateOutcome_Created = {
  status: Shared_CloudflareD1CreateOutcome_Created_Status;
  id: Shared_CloudflareD1CreateOutcome_Created_Id;
};

export type Shared_CloudflareD1CreateOutcome_Limit_Status = 'limit';

export type Shared_CloudflareD1CreateOutcome_Limit = {
  status: Shared_CloudflareD1CreateOutcome_Limit_Status;
};

export type Shared_CloudflareD1CreateOutcome = Shared_CloudflareD1CreateOutcome_Created | Shared_CloudflareD1CreateOutcome_Limit;

/**
 * Shared - Cloudflare D1 Statement.
 *
 * @since UNRELEASED
 */
export type Shared_CloudflareD1Statement_Sql = string;

export type Shared_CloudflareD1Statement_Param = string;

export type Shared_CloudflareD1Statement_Params = Shared_CloudflareD1Statement_Param[];

export type Shared_CloudflareD1Statement = {
  sql: Shared_CloudflareD1Statement_Sql;
  params: Shared_CloudflareD1Statement_Params;
};

/**
 * Shared - Cloudflare D1 Result.
 *
 * @since UNRELEASED
 */
export type Shared_CloudflareD1Result_Row = Record<string, unknown>;

export type Shared_CloudflareD1Result_Results = Shared_CloudflareD1Result_Row[];

export type Shared_CloudflareD1Result_Changes = number;

export type Shared_CloudflareD1Result = {
  results: Shared_CloudflareD1Result_Results;
  changes: Shared_CloudflareD1Result_Changes;
};

/**
 * Shared - D1 Migration Target.
 *
 * @since UNRELEASED
 */
export type Shared_D1MigrationTarget_Binding = string;

export type Shared_D1MigrationTarget_Name = string;

export type Shared_D1MigrationTarget_Id = string;

export type Shared_D1MigrationTarget_MigrationsDir = string;

export type Shared_D1MigrationTarget = {
  binding: Shared_D1MigrationTarget_Binding;
  name: Shared_D1MigrationTarget_Name;
  id: Shared_D1MigrationTarget_Id;
  migrationsDir: Shared_D1MigrationTarget_MigrationsDir;
};

/**
 * Shared - Database Ids.
 *
 * @since UNRELEASED
 */
export type Shared_DatabaseIds_ContentId = string;

export type Shared_DatabaseIds_AuthId = string;

export type Shared_DatabaseIds = {
  contentId: Shared_DatabaseIds_ContentId;
  authId: Shared_DatabaseIds_AuthId;
};

/**
 * Shared - Database Names.
 *
 * @since UNRELEASED
 */
export type Shared_DatabaseNames_Content = string;

export type Shared_DatabaseNames_Auth = string;

export type Shared_DatabaseNames = {
  content: Shared_DatabaseNames_Content;
  auth: Shared_DatabaseNames_Auth;
};

/**
 * Shared - Database Remote.
 *
 * @since UNRELEASED
 */
export type Shared_DatabaseRemote_Token = string;

export type Shared_DatabaseRemote_AccountId = string;

export type Shared_DatabaseRemote_ConfigPath = string;

export type Shared_DatabaseRemote = {
  token: Shared_DatabaseRemote_Token;
  accountId: Shared_DatabaseRemote_AccountId;
  configPath?: Shared_DatabaseRemote_ConfigPath;
};

/**
 * Shared - Database State.
 *
 * @since UNRELEASED
 */
export type Shared_DatabaseState_Tables = string[];

export type Shared_DatabaseState_Meta = Record<string, string>;

export type Shared_DatabaseState = {
  tables: Shared_DatabaseState_Tables;
  meta: Shared_DatabaseState_Meta;
};

/**
 * Shared - Database Token.
 *
 * @since UNRELEASED
 */
export type Shared_DatabaseToken_Id = string;

export type Shared_DatabaseToken_Name = string;

export type Shared_DatabaseToken_Role = string;

export type Shared_DatabaseToken_KeyHash = string;

export type Shared_DatabaseToken_Kind = 'app' | 'cli';

export type Shared_DatabaseToken = {
  id: Shared_DatabaseToken_Id;
  name: Shared_DatabaseToken_Name;
  role: Shared_DatabaseToken_Role;
  keyHash: Shared_DatabaseToken_KeyHash;
  kind: Shared_DatabaseToken_Kind;
};

/**
 * Shared - Access Token List.
 *
 * @since UNRELEASED
 */
export type Shared_AccessTokenList_Mode = 'config' | 'database';

export type Shared_AccessTokenList_Row_Username = string;

export type Shared_AccessTokenList_Row_Role = string | undefined;

export type Shared_AccessTokenList_Row_Owner = 'this-computer' | 'another-computer' | undefined;

export type Shared_AccessTokenList_Row_KeyHint = string | undefined;

export type Shared_AccessTokenList_Row_ShortKey = boolean;

export type Shared_AccessTokenList_Row = {
  username: Shared_AccessTokenList_Row_Username;
  role: Shared_AccessTokenList_Row_Role;
  owner: Shared_AccessTokenList_Row_Owner;
  keyHint: Shared_AccessTokenList_Row_KeyHint;
  shortKey: Shared_AccessTokenList_Row_ShortKey;
};

export type Shared_AccessTokenList_Rows = Shared_AccessTokenList_Row[];

export type Shared_AccessTokenList_KeyHintsSaved = boolean;

export type Shared_AccessTokenList = {
  mode: Shared_AccessTokenList_Mode;
  rows: Shared_AccessTokenList_Rows;
  keyHintsSaved: Shared_AccessTokenList_KeyHintsSaved;
};

/**
 * Shared - Content Snapshot.
 *
 * @since UNRELEASED
 */
export type Shared_ContentSnapshot_Links = Lib_Schema_LinksConfig & {};

export type Shared_ContentSnapshot_Trackers = Lib_Schema_TrackerConfig[];

export type Shared_ContentSnapshot = {
  links: Shared_ContentSnapshot_Links;
  trackers: Shared_ContentSnapshot_Trackers;
};

/**
 * Shared - Database Connection.
 *
 * @since UNRELEASED
 */
export type Shared_DatabaseConnection_Token = string;

export type Shared_DatabaseConnection_Target = Shared_CloudflareTarget;

export type Shared_DatabaseConnection_Remote = Shared_DatabaseRemote & {};

export type Shared_DatabaseConnection = {
  token: Shared_DatabaseConnection_Token;
  target: Shared_DatabaseConnection_Target;
  remote: Shared_DatabaseConnection_Remote;
};

/**
 * Shared - Located Database.
 *
 * @since UNRELEASED
 */
export type Shared_LocatedDatabase_Id = string;

export type Shared_LocatedDatabase_Name = string;

export type Shared_LocatedDatabase_State = Shared_DatabaseState & {};

export type Shared_LocatedDatabase = {
  id: Shared_LocatedDatabase_Id;
  name: Shared_LocatedDatabase_Name;
  state: Shared_LocatedDatabase_State;
};

/**
 * Shared - Opened Database Mode.
 *
 * @since UNRELEASED
 */
export type Shared_OpenedDatabaseMode_Settings = Lib_Schema_DatabaseConfig['settings'];

export type Shared_OpenedDatabaseMode_Connection = Shared_DatabaseConnection;

export type Shared_OpenedDatabaseMode_Content = Shared_LocatedDatabase;

export type Shared_OpenedDatabaseMode_Auth = Shared_LocatedDatabase;

export type Shared_OpenedDatabaseMode = {
  settings: Shared_OpenedDatabaseMode_Settings;
  connection: Shared_OpenedDatabaseMode_Connection;
  content: Shared_OpenedDatabaseMode_Content;
  auth: Shared_OpenedDatabaseMode_Auth;
};

/**
 * Shared - Database Operation.
 *
 * @since UNRELEASED
 */
export type Shared_DatabaseOperation_Opened = Shared_OpenedDatabaseMode & {};

export type Shared_DatabaseOperation_OperationId = string;

export type Shared_DatabaseOperation = {
  opened: Shared_DatabaseOperation_Opened;
  operationId: Shared_DatabaseOperation_OperationId;
};

/**
 * Shared - Database Token Lock.
 *
 * @since UNRELEASED
 */
export type Shared_DatabaseTokenLock_Opened = Shared_OpenedDatabaseMode & {};

export type Shared_DatabaseTokenLock_OperationId = string;

export type Shared_DatabaseTokenLock_Pepper = string;

export type Shared_DatabaseTokenLock = {
  opened: Shared_DatabaseTokenLock_Opened;
  operationId: Shared_DatabaseTokenLock_OperationId;
  pepper: Shared_DatabaseTokenLock_Pepper;
};

/**
 * Shared - Replaced Short Keys.
 *
 * @since UNRELEASED
 */
export type Shared_ReplacedShortKeys_BackupPath = string | undefined;

export type Shared_ReplacedShortKeys_NewKeys = Map<string, string>;

export type Shared_ReplacedShortKeys = {
  backupPath: Shared_ReplacedShortKeys_BackupPath;
  newKeys: Shared_ReplacedShortKeys_NewKeys;
};

/**
 * Shared - Database Restore Record.
 *
 * @since UNRELEASED
 */
export type Shared_DatabaseRestoreRecord_Id = string;

export type Shared_DatabaseRestoreRecord_At = string;

export type Shared_DatabaseRestoreRecord_StartedAt = string;

export type Shared_DatabaseRestoreRecord = {
  id: Shared_DatabaseRestoreRecord_Id;
  at: Shared_DatabaseRestoreRecord_At;
  startedAt: Shared_DatabaseRestoreRecord_StartedAt;
};

/**
 * Shared - Located Databases.
 *
 * @since UNRELEASED
 */
export type Shared_LocatedDatabases_Content = Shared_LocatedDatabase | undefined;

export type Shared_LocatedDatabases_Auth = Shared_LocatedDatabase | undefined;

export type Shared_LocatedDatabases = {
  content: Shared_LocatedDatabases_Content;
  auth: Shared_LocatedDatabases_Auth;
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

/**
 * Shared - D1 Click Entry.
 *
 * @since UNRELEASED
 */
export type Shared_D1ClickEntry_LinkId = string;

export type Shared_D1ClickEntry_Day = string;

export type Shared_D1ClickEntry_Clicks = number;

export type Shared_D1ClickEntry = {
  linkId: Shared_D1ClickEntry_LinkId;
  day: Shared_D1ClickEntry_Day;
  clicks: Shared_D1ClickEntry_Clicks;
};

/**
 * Shared - D1 Meta Row.
 *
 * @since UNRELEASED
 */
export type Shared_D1MetaRow_Key = string;

export type Shared_D1MetaRow_Value = string;

export type Shared_D1MetaRow = {
  key: Shared_D1MetaRow_Key;
  value: Shared_D1MetaRow_Value;
};

/**
 * Shared - D1 Setting Row.
 *
 * @since UNRELEASED
 */
export type Shared_D1SettingRow_Key = string;

export type Shared_D1SettingRow_Value = string;

export type Shared_D1SettingRow = {
  key: Shared_D1SettingRow_Key;
  value: Shared_D1SettingRow_Value;
};

/**
 * Shared - D1 Link Row.
 *
 * @since UNRELEASED
 */
export type Shared_D1LinkRow_Id = string;

export type Shared_D1LinkRow_RedirectUrl = string;

export type Shared_D1LinkRow_HttpResponse = number;

export type Shared_D1LinkRow = {
  id: Shared_D1LinkRow_Id;
  redirect_url: Shared_D1LinkRow_RedirectUrl;
  http_response: Shared_D1LinkRow_HttpResponse;
};

/**
 * Shared - D1 Link List Row.
 *
 * @since UNRELEASED
 */
export type Shared_D1LinkListRow_Shortcode = string;

export type Shared_D1LinkListRow_HttpResponse = number;

export type Shared_D1LinkListRow_RedirectUrl = string;

export type Shared_D1LinkListRow = {
  shortcode: Shared_D1LinkListRow_Shortcode;
  http_response: Shared_D1LinkListRow_HttpResponse;
  redirect_url: Shared_D1LinkListRow_RedirectUrl;
};

/**
 * Shared - D1 Tracker Row.
 *
 * @since UNRELEASED
 */
export type Shared_D1TrackerRow_Name = string;

export type Shared_D1TrackerRow_Type = string;

export type Shared_D1TrackerRow_Config = string;

export type Shared_D1TrackerRow = {
  name: Shared_D1TrackerRow_Name;
  type: Shared_D1TrackerRow_Type;
  config: Shared_D1TrackerRow_Config;
};

/**
 * Shared - D1 Token Row.
 *
 * @since UNRELEASED
 */
export type Shared_D1TokenRow_Id = string;

export type Shared_D1TokenRow_Name = string;

export type Shared_D1TokenRow_Role = 'admin' | 'editor' | 'viewer';

export type Shared_D1TokenRow_KeyHash = string;

export type Shared_D1TokenRow_LastUsedOn = string | null;

export type Shared_D1TokenRow_RevokedAt = number | null;

export type Shared_D1TokenRow_ReplacedBy = string | null;

export type Shared_D1TokenRow = {
  id: Shared_D1TokenRow_Id;
  name: Shared_D1TokenRow_Name;
  role: Shared_D1TokenRow_Role;
  key_hash: Shared_D1TokenRow_KeyHash;
  last_used_on: Shared_D1TokenRow_LastUsedOn;
  revoked_at: Shared_D1TokenRow_RevokedAt;
  replaced_by: Shared_D1TokenRow_ReplacedBy;
};

/**
 * Shared - D1 Auth State.
 *
 * @since UNRELEASED
 */
export type Shared_D1AuthState_ActiveTokens = number;

export type Shared_D1AuthState_Tokens = Shared_D1TokenRow[];

export type Shared_D1AuthState_Meta = Shared_D1MetaRow[];

export type Shared_D1AuthState = {
  activeTokens: Shared_D1AuthState_ActiveTokens;
  tokens: Shared_D1AuthState_Tokens;
  meta: Shared_D1AuthState_Meta;
};

/**
 * Shared - D1 Link List.
 *
 * @since UNRELEASED
 */
export type Shared_D1LinkList_Links = Shared_D1LinkListRow[];

export type Shared_D1LinkList_Settings = Shared_D1SettingRow[];

export type Shared_D1LinkList_Meta = Shared_D1MetaRow[];

export type Shared_D1LinkList = {
  links: Shared_D1LinkList_Links;
  settings: Shared_D1LinkList_Settings;
  meta: Shared_D1LinkList_Meta;
};

/**
 * Shared - D1 Redirect Snapshot.
 *
 * @since UNRELEASED
 */
export type Shared_D1RedirectSnapshot_Settings = Shared_D1SettingRow[];

export type Shared_D1RedirectSnapshot_Trackers = Shared_D1TrackerRow[];

export type Shared_D1RedirectSnapshot_Meta = Shared_D1MetaRow[];

export type Shared_D1RedirectSnapshot = {
  settings: Shared_D1RedirectSnapshot_Settings;
  trackers: Shared_D1RedirectSnapshot_Trackers;
  meta: Shared_D1RedirectSnapshot_Meta;
};

/**
 * Shared - D1 Fenced Write Result.
 *
 * @since UNRELEASED
 */
export type Shared_D1FencedWriteResult_Status = 'applied' | 'paused' | 'unchanged';

export type Shared_D1FencedWriteResult_Reason = string | null;

export type Shared_D1FencedWriteResult = {
  status: Shared_D1FencedWriteResult_Status;
  reason: Shared_D1FencedWriteResult_Reason;
};

/**
 * Shared - D1 V2 Link Row.
 *
 * @since UNRELEASED
 */
export type Shared_D1V2LinkRow_Id = string;

export type Shared_D1V2LinkRow_Shortcode = string;

export type Shared_D1V2LinkRow_RedirectUrl = string;

export type Shared_D1V2LinkRow_HttpResponse = number;

export type Shared_D1V2LinkRow_Etag = string;

export type Shared_D1V2LinkRow = {
  id: Shared_D1V2LinkRow_Id;
  shortcode: Shared_D1V2LinkRow_Shortcode;
  redirect_url: Shared_D1V2LinkRow_RedirectUrl;
  http_response: Shared_D1V2LinkRow_HttpResponse;
  etag: Shared_D1V2LinkRow_Etag;
};

/**
 * Shared - D1 V2 Tracker Row.
 *
 * @since UNRELEASED
 */
export type Shared_D1V2TrackerRow_Id = string;

export type Shared_D1V2TrackerRow_Name = string;

export type Shared_D1V2TrackerRow_Type = string;

export type Shared_D1V2TrackerRow_Config = string;

export type Shared_D1V2TrackerRow_Position = number;

export type Shared_D1V2TrackerRow_Etag = string;

export type Shared_D1V2TrackerRow = {
  id: Shared_D1V2TrackerRow_Id;
  name: Shared_D1V2TrackerRow_Name;
  type: Shared_D1V2TrackerRow_Type;
  config: Shared_D1V2TrackerRow_Config;
  position: Shared_D1V2TrackerRow_Position;
  etag: Shared_D1V2TrackerRow_Etag;
};

/**
 * Shared - D1 V2 Token Row.
 *
 * @since UNRELEASED
 */
export type Shared_D1V2TokenRow_Id = string;

export type Shared_D1V2TokenRow_Name = string;

export type Shared_D1V2TokenRow_Role = 'admin' | 'editor' | 'viewer';

export type Shared_D1V2TokenRow_CreatedAt = number;

export type Shared_D1V2TokenRow_LastUsedOn = string | null;

export type Shared_D1V2TokenRow = {
  id: Shared_D1V2TokenRow_Id;
  name: Shared_D1V2TokenRow_Name;
  role: Shared_D1V2TokenRow_Role;
  created_at: Shared_D1V2TokenRow_CreatedAt;
  last_used_on: Shared_D1V2TokenRow_LastUsedOn;
};

/**
 * Shared - D1 Click Day Row.
 *
 * @since UNRELEASED
 */
export type Shared_D1ClickDayRow_Day = string;

export type Shared_D1ClickDayRow_Clicks = number;

export type Shared_D1ClickDayRow = {
  day: Shared_D1ClickDayRow_Day;
  clicks: Shared_D1ClickDayRow_Clicks;
};

/**
 * Shared - D1 Click Total Row.
 *
 * @since UNRELEASED
 */
export type Shared_D1ClickTotalRow_LinkId = string;

export type Shared_D1ClickTotalRow_Clicks = number;

export type Shared_D1ClickTotalRow = {
  link_id: Shared_D1ClickTotalRow_LinkId;
  clicks: Shared_D1ClickTotalRow_Clicks;
};

/**
 * Shared - D1 Write Outcome.
 *
 * @since UNRELEASED
 */
export type Shared_D1WriteOutcome_Status = 'applied' | 'conflict' | 'forbidden' | 'last_admin' | 'locked' | 'not_found' | 'paused' | 'precondition_failed';

export type Shared_D1WriteOutcome_Reason = string | null;

export type Shared_D1WriteOutcome = {
  status: Shared_D1WriteOutcome_Status;
  reason: Shared_D1WriteOutcome_Reason;
};

/**
 * Shared - D1 Sign In Rate Limit.
 *
 * @since UNRELEASED
 */
export type Shared_D1SignInRateLimit_Limit_Options_Key = string;

export type Shared_D1SignInRateLimit_Limit_Options = {
  key: Shared_D1SignInRateLimit_Limit_Options_Key;
};

export type Shared_D1SignInRateLimit_Limit_Outcome_Success = boolean;

export type Shared_D1SignInRateLimit_Limit_Outcome = {
  success: Shared_D1SignInRateLimit_Limit_Outcome_Success;
};

export type Shared_D1SignInRateLimit_Limit = (options: Shared_D1SignInRateLimit_Limit_Options) => Promise<Shared_D1SignInRateLimit_Limit_Outcome>;

export type Shared_D1SignInRateLimit = {
  limit: Shared_D1SignInRateLimit_Limit;
};

/**
 * Shared - D1 User Settings.
 *
 * @since UNRELEASED
 */
export type Shared_D1UserSettings_RootPage = boolean;

export type Shared_D1UserSettings_FallbackUrl = string | undefined;

export type Shared_D1UserSettings = {
  root_page: Shared_D1UserSettings_RootPage;
  fallback_url: Shared_D1UserSettings_FallbackUrl;
};

/**
 * Shared - D1 Bindings.
 *
 * @since UNRELEASED
 */
export type Shared_D1Bindings_Pepper = string;

export type Shared_D1Bindings<Database> = {
  contentDb: Database;
  authDb: Database;
  pepper: Shared_D1Bindings_Pepper;
};

/**
 * Shared - D1 Session Bindings.
 *
 * @since UNRELEASED
 */
export type Shared_D1SessionBindings_Pepper = string;

export type Shared_D1SessionBindings<Database> = {
  contentDb: Database | undefined;
  authDb: Database;
  pepper: Shared_D1SessionBindings_Pepper;
};

/**
 * Shared - D1 Redirect Settings.
 *
 * @since UNRELEASED
 */
export type Shared_D1RedirectSettings_Settings = Shared_D1UserSettings;

export type Shared_D1RedirectSettings_Trackers = Lib_Schema_TrackerConfig[];

export type Shared_D1RedirectSettings = {
  settings: Shared_D1RedirectSettings_Settings;
  trackers: Shared_D1RedirectSettings_Trackers;
};

/**
 * Shared - D1 Isolate State.
 *
 * @since UNRELEASED
 */
export type Shared_D1IsolateState_Snapshot = Shared_D1RedirectSettings | undefined;

export type Shared_D1IsolateState_SnapshotLoadedAt = number;

export type Shared_D1IsolateState_ClickBuffer = Map<string, Shared_D1ClickEntry>;

export type Shared_D1IsolateState_LastFlushAt = number;

export type Shared_D1IsolateState_ClicksPausedUntil = number;

export type Shared_D1IsolateState_FlushPending = boolean;

export type Shared_D1IsolateState_LastCachePutAt = Map<string, number>;

export type Shared_D1IsolateState = {
  snapshot: Shared_D1IsolateState_Snapshot;
  snapshotLoadedAt: Shared_D1IsolateState_SnapshotLoadedAt;
  clickBuffer: Shared_D1IsolateState_ClickBuffer;
  lastFlushAt: Shared_D1IsolateState_LastFlushAt;
  clicksPausedUntil: Shared_D1IsolateState_ClicksPausedUntil;
  flushPending: Shared_D1IsolateState_FlushPending;
  lastCachePutAt: Shared_D1IsolateState_LastCachePutAt;
};

/**
 * Shared - D1 Worker Env.
 *
 * @since UNRELEASED
 */
export type Shared_D1WorkerEnv_BslTokenPepper = string;

export type Shared_D1WorkerEnv_BslSignInRateLimit = Shared_D1SignInRateLimit;

export type Shared_D1WorkerEnv<Database, Email> = {
  BRANDED_SHORT_LINKS_EMAIL?: Email;
  BSL_DB?: Database;
  BSL_AUTH_DB?: Database;
  BSL_TOKEN_PEPPER?: Shared_D1WorkerEnv_BslTokenPepper;
  BSL_SIGN_IN_RATE_LIMIT?: Shared_D1WorkerEnv_BslSignInRateLimit;
};

/**
 * Shared - D1 V2 Route Context.
 *
 * @since UNRELEASED
 */
export type Shared_D1V2RouteContext_Request = Request;

export type Shared_D1V2RouteContext_Config = Lib_Schema_DatabaseConfig;

export type Shared_D1V2RouteContext_Bindings<Database> = Shared_D1Bindings<Database>;

export type Shared_D1V2RouteContext_State = Shared_D1IsolateState;

export type Shared_D1V2RouteContext_EmailBinding<Email> = Email | undefined;

export type Shared_D1V2RouteContext_Token = Shared_D1TokenRow;

export type Shared_D1V2RouteContext_RestorePending = boolean;

export type Shared_D1V2RouteContext_Id = string | undefined;

export type Shared_D1V2RouteContext_Now = number;

export type Shared_D1V2RouteContext<Database, Context, Email> = {
  request: Shared_D1V2RouteContext_Request;
  config: Shared_D1V2RouteContext_Config;
  bindings: Shared_D1V2RouteContext_Bindings<Database>;
  state: Shared_D1V2RouteContext_State;
  ctx: Context;
  emailBinding: Shared_D1V2RouteContext_EmailBinding<Email>;
  token: Shared_D1V2RouteContext_Token;
  restorePending: Shared_D1V2RouteContext_RestorePending;
  id: Shared_D1V2RouteContext_Id;
  now: Shared_D1V2RouteContext_Now;
};

/**
 * Shared - D1 Sign In State.
 *
 * @since UNRELEASED
 */
export type Shared_D1SignInState_Response = Response | undefined;

export type Shared_D1SignInState_AuthState = Shared_D1AuthState | undefined;

export type Shared_D1SignInState = {
  response: Shared_D1SignInState_Response;
  authState: Shared_D1SignInState_AuthState;
};

/**
 * Shared - D1 Verified Credentials.
 *
 * @since UNRELEASED
 */
export type Shared_D1VerifiedCredentials_Response = Response | undefined;

export type Shared_D1VerifiedCredentials_Token = Shared_D1TokenRow | undefined;

export type Shared_D1VerifiedCredentials_KeyHash = string;

export type Shared_D1VerifiedCredentials = {
  response: Shared_D1VerifiedCredentials_Response;
  token: Shared_D1VerifiedCredentials_Token;
  keyHash: Shared_D1VerifiedCredentials_KeyHash;
};

/**
 * Shared - CLI Access Token.
 *
 * @since UNRELEASED
 */
export type Shared_CliAccessToken_Name = string;

export type Shared_CliAccessToken_Key = string;

export type Shared_CliAccessToken = {
  name: Shared_CliAccessToken_Name;
  key: Shared_CliAccessToken_Key;
};

/**
 * Shared - Worker API Request.
 *
 * @since UNRELEASED
 */
export type Shared_WorkerApiRequest_Method = 'DELETE' | 'GET' | 'PATCH' | 'POST';

export type Shared_WorkerApiRequest_Path = string;

export type Shared_WorkerApiRequest_Body = Record<string, unknown> | undefined;

export type Shared_WorkerApiRequest_IfMatch = string | undefined;

export type Shared_WorkerApiRequest = {
  method: Shared_WorkerApiRequest_Method;
  path: Shared_WorkerApiRequest_Path;
  body?: Shared_WorkerApiRequest_Body;
  ifMatch?: Shared_WorkerApiRequest_IfMatch;
};

/**
 * Shared - Worker API Result.
 *
 * @since UNRELEASED
 */
export type Shared_WorkerApiResult_Status = number;

export type Shared_WorkerApiResult_Etag = string | undefined;

export type Shared_WorkerApiResult_Body = unknown;

export type Shared_WorkerApiResult_Blocked = boolean;

export type Shared_WorkerApiResult = {
  status: Shared_WorkerApiResult_Status;
  etag: Shared_WorkerApiResult_Etag;
  body: Shared_WorkerApiResult_Body;
  blocked: Shared_WorkerApiResult_Blocked;
};

/**
 * Shared - Database Link.
 *
 * @since UNRELEASED
 */
export type Shared_DatabaseLink_Id = string;

export type Shared_DatabaseLink_Etag = string;

export type Shared_DatabaseLink = Lib_Schema_LinkItemConfig & {
  id: Shared_DatabaseLink_Id;
  etag: Shared_DatabaseLink_Etag;
};

/**
 * Shared - Database Tracker.
 *
 * @since UNRELEASED
 */
export type Shared_DatabaseTracker_Id = string;

export type Shared_DatabaseTracker_Etag = string;

export type Shared_DatabaseTracker = Lib_Schema_TrackerConfig & {
  id: Shared_DatabaseTracker_Id;
  etag: Shared_DatabaseTracker_Etag;
};

/**
 * Shared - Menu Link.
 *
 * @since UNRELEASED
 */
export type Shared_MenuLink_Id = string | undefined;

export type Shared_MenuLink_Etag = string | undefined;

export type Shared_MenuLink = Lib_Schema_LinkItemConfig & {
  id?: Shared_MenuLink_Id;
  etag?: Shared_MenuLink_Etag;
};

/**
 * Shared - Menu Tracker.
 *
 * @since UNRELEASED
 */
export type Shared_MenuTracker_Id = string | undefined;

export type Shared_MenuTracker_Etag = string | undefined;

export type Shared_MenuTracker = Lib_Schema_TrackerConfig & {
  id?: Shared_MenuTracker_Id;
  etag?: Shared_MenuTracker_Etag;
};

/**
 * Shared - Content HTTP Response.
 *
 * @since UNRELEASED
 */
export type Shared_ContentHttpResponse = 301 | 302 | 303 | 307 | 308;

/**
 * Shared - Content Tracker Type.
 *
 * @since UNRELEASED
 */
export type Shared_ContentTrackerType = 'ga4' | 'facebook' | 'ntfy' | 'ntfy-reverse-proxy' | 'plain-text' | 'posthog';

/**
 * Shared - Content Link Options.
 *
 * @since UNRELEASED
 */
export type Shared_ContentLinkOptions_RedirectUrl = string | undefined;

export type Shared_ContentLinkOptions_HttpResponse = string | undefined;

export type Shared_ContentLinkOptions = {
  redirectUrl?: Shared_ContentLinkOptions_RedirectUrl;
  httpResponse?: Shared_ContentLinkOptions_HttpResponse;
};

/**
 * Shared - Content Tracker Options.
 *
 * @since UNRELEASED
 */
export type Shared_ContentTrackerOptions_Value = string | undefined;

export type Shared_ContentTrackerOptions = Record<string, Shared_ContentTrackerOptions_Value> & {
  type?: Shared_ContentTrackerOptions_Value;
};

/**
 * Shared - Content Tracker Field Rule.
 *
 * @since UNRELEASED
 */
export type Shared_ContentTrackerFieldRule_Field = string;

export type Shared_ContentTrackerFieldRule_Option = string;

export type Shared_ContentTrackerFieldRule_Flag = string;

export type Shared_ContentTrackerFieldRule_Rule = 'required' | 'https' | 'ntfy-token' | 'optional';

export type Shared_ContentTrackerFieldRule_Missing = string;

export type Shared_ContentTrackerFieldRule = {
  field: Shared_ContentTrackerFieldRule_Field;
  option: Shared_ContentTrackerFieldRule_Option;
  flag: Shared_ContentTrackerFieldRule_Flag;
  rule: Shared_ContentTrackerFieldRule_Rule;
  missing: Shared_ContentTrackerFieldRule_Missing;
};

/**
 * Shared - Fenced Read.
 *
 * @since UNRELEASED
 */
export type Shared_FencedRead_Held = boolean;

export type Shared_FencedRead_OperationId = string;

export type Shared_FencedRead_Results = Shared_CloudflareD1Result[];

export type Shared_FencedRead = {
  held: Shared_FencedRead_Held;
  operationId: Shared_FencedRead_OperationId;
  results: Shared_FencedRead_Results;
};

/**
 * Shared - Pending Fake Write.
 *
 * @since UNRELEASED
 */
export type Shared_PendingFakeWrite_DatabaseId = string;

export type Shared_PendingFakeWrite_Statements = Shared_CloudflareD1Statement[];

export type Shared_PendingFakeWrite = {
  databaseId: Shared_PendingFakeWrite_DatabaseId;
  statements: Shared_PendingFakeWrite_Statements;
};

/**
 * Shared - Lost Rewind.
 *
 * @since UNRELEASED
 */
export type Shared_LostRewind_Probe = string;

export type Shared_LostRewind_SentAt = number;

export type Shared_LostRewind_Landed = boolean;

export type Shared_LostRewind = {
  probe: Shared_LostRewind_Probe;
  sentAt: Shared_LostRewind_SentAt;
  landed: Shared_LostRewind_Landed;
};

/**
 * Shared - Worker Folder Migration.
 *
 * @since UNRELEASED
 */
export type Shared_WorkerFolderMigration_TargetPath = string;

export type Shared_WorkerFolderMigration_Moved = string[];

export type Shared_WorkerFolderMigration_Skipped = string[];

export type Shared_WorkerFolderMigration_Missing = string[];

export type Shared_WorkerFolderMigration_TakenEntries = string[];

export type Shared_WorkerFolderMigration = {
  targetPath: Shared_WorkerFolderMigration_TargetPath;
  moved: Shared_WorkerFolderMigration_Moved;
  skipped: Shared_WorkerFolderMigration_Skipped;
  missing: Shared_WorkerFolderMigration_Missing;
  takenEntries: Shared_WorkerFolderMigration_TakenEntries;
};
