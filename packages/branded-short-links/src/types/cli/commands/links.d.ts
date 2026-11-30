import type {
  Lib_Schema_Config,
  Lib_Schema_LinkItemConfig,
  Lib_Schema_LinksConfig_FallbackUrl,
  Lib_Schema_LinksConfig_Items,
  Lib_Schema_LinksConfig_RootPage,
} from '../../lib/schema.d.ts';

/**
 * CLI - Commands - Links.
 *
 * @since 2.0.0
 */
export type Cli_Commands_Links_AddLink_ConfigPath = string;

export type Cli_Commands_Links_AddLink_Item = Lib_Schema_LinkItemConfig;

export type Cli_Commands_Links_AddLink_Returns = void;

export type Cli_Commands_Links_AddLink_Config_Settings = Lib_Schema_Config['settings'];

export type Cli_Commands_Links_AddLink_Config_Links = Lib_Schema_Config['links'];

export type Cli_Commands_Links_AddLink_Config_Trackers = Lib_Schema_Config['trackers'];

export type Cli_Commands_Links_AddLink_Config = {
  settings: Cli_Commands_Links_AddLink_Config_Settings;
  links: Cli_Commands_Links_AddLink_Config_Links;
  trackers: Cli_Commands_Links_AddLink_Config_Trackers;
};

export type Cli_Commands_Links_AddLink_Parsed_Shortcode = string;

export type Cli_Commands_Links_AddLink_Parsed_HttpResponse = 301 | 302 | 303 | 307 | 308;

export type Cli_Commands_Links_AddLink_Parsed_RedirectUrl = string;

export type Cli_Commands_Links_AddLink_Parsed = {
  shortcode: Cli_Commands_Links_AddLink_Parsed_Shortcode;
  http_response: Cli_Commands_Links_AddLink_Parsed_HttpResponse;
  redirect_url: Cli_Commands_Links_AddLink_Parsed_RedirectUrl;
};

/**
 * CLI - Commands - Links.
 *
 * @since 2.0.0
 */
export type Cli_Commands_Links_EditLink_ConfigPath = string;

export type Cli_Commands_Links_EditLink_Shortcode = string;

export type Cli_Commands_Links_EditLink_Updates = Partial<Lib_Schema_LinkItemConfig>;

export type Cli_Commands_Links_EditLink_Returns = void;

export type Cli_Commands_Links_EditLink_Config_Settings = Lib_Schema_Config['settings'];

export type Cli_Commands_Links_EditLink_Config_Links = Lib_Schema_Config['links'];

export type Cli_Commands_Links_EditLink_Config_Trackers = Lib_Schema_Config['trackers'];

export type Cli_Commands_Links_EditLink_Config = {
  settings: Cli_Commands_Links_EditLink_Config_Settings;
  links: Cli_Commands_Links_EditLink_Config_Links;
  trackers: Cli_Commands_Links_EditLink_Config_Trackers;
};

export type Cli_Commands_Links_EditLink_Index = number;

export type Cli_Commands_Links_EditLink_Parsed_Shortcode = string;

export type Cli_Commands_Links_EditLink_Parsed_HttpResponse = 301 | 302 | 303 | 307 | 308;

export type Cli_Commands_Links_EditLink_Parsed_RedirectUrl = string;

export type Cli_Commands_Links_EditLink_Parsed = {
  shortcode: Cli_Commands_Links_EditLink_Parsed_Shortcode;
  http_response: Cli_Commands_Links_EditLink_Parsed_HttpResponse;
  redirect_url: Cli_Commands_Links_EditLink_Parsed_RedirectUrl;
};

export type Cli_Commands_Links_EditLink_Duplicate = boolean;

/**
 * CLI - Commands - Links.
 *
 * @since 2.0.0
 */
export type Cli_Commands_Links_GetFallbackUrl_ConfigPath = string;

export type Cli_Commands_Links_GetFallbackUrl_Returns = Lib_Schema_LinksConfig_FallbackUrl;

export type Cli_Commands_Links_GetFallbackUrl_Config_Settings = Lib_Schema_Config['settings'];

export type Cli_Commands_Links_GetFallbackUrl_Config_Links = Lib_Schema_Config['links'];

export type Cli_Commands_Links_GetFallbackUrl_Config_Trackers = Lib_Schema_Config['trackers'];

export type Cli_Commands_Links_GetFallbackUrl_Config = {
  settings: Cli_Commands_Links_GetFallbackUrl_Config_Settings;
  links: Cli_Commands_Links_GetFallbackUrl_Config_Links;
  trackers: Cli_Commands_Links_GetFallbackUrl_Config_Trackers;
};

/**
 * CLI - Commands - Links - Get Root Page.
 *
 * @since 2.2.0
 */
export type Cli_Commands_Links_GetRootPage_ConfigPath = string;

export type Cli_Commands_Links_GetRootPage_Returns = Lib_Schema_LinksConfig_RootPage;

export type Cli_Commands_Links_GetRootPage_Config_Settings = Lib_Schema_Config['settings'];

export type Cli_Commands_Links_GetRootPage_Config_Links = Lib_Schema_Config['links'];

export type Cli_Commands_Links_GetRootPage_Config_Trackers = Lib_Schema_Config['trackers'];

export type Cli_Commands_Links_GetRootPage_Config = {
  settings: Cli_Commands_Links_GetRootPage_Config_Settings;
  links: Cli_Commands_Links_GetRootPage_Config_Links;
  trackers: Cli_Commands_Links_GetRootPage_Config_Trackers;
};

/**
 * CLI - Commands - Links.
 *
 * @since 2.0.0
 */
export type Cli_Commands_Links_ListLinks_ConfigPath = string;

export type Cli_Commands_Links_ListLinks_Returns = Lib_Schema_LinksConfig_Items;

export type Cli_Commands_Links_ListLinks_Config_Settings = Lib_Schema_Config['settings'];

export type Cli_Commands_Links_ListLinks_Config_Links = Lib_Schema_Config['links'];

export type Cli_Commands_Links_ListLinks_Config_Trackers = Lib_Schema_Config['trackers'];

export type Cli_Commands_Links_ListLinks_Config = {
  settings: Cli_Commands_Links_ListLinks_Config_Settings;
  links: Cli_Commands_Links_ListLinks_Config_Links;
  trackers: Cli_Commands_Links_ListLinks_Config_Trackers;
};

/**
 * CLI - Commands - Links.
 *
 * @since 2.0.0
 */
export type Cli_Commands_Links_RemoveLink_ConfigPath = string;

export type Cli_Commands_Links_RemoveLink_Shortcode = string;

export type Cli_Commands_Links_RemoveLink_Returns = void;

export type Cli_Commands_Links_RemoveLink_Config_Settings = Lib_Schema_Config['settings'];

export type Cli_Commands_Links_RemoveLink_Config_Links = Lib_Schema_Config['links'];

export type Cli_Commands_Links_RemoveLink_Config_Trackers = Lib_Schema_Config['trackers'];

export type Cli_Commands_Links_RemoveLink_Config = {
  settings: Cli_Commands_Links_RemoveLink_Config_Settings;
  links: Cli_Commands_Links_RemoveLink_Config_Links;
  trackers: Cli_Commands_Links_RemoveLink_Config_Trackers;
};

export type Cli_Commands_Links_RemoveLink_Filtered = Lib_Schema_Config['links']['items'];

/**
 * CLI - Commands - Links.
 *
 * @since 2.0.0
 */
export type Cli_Commands_Links_SetFallbackUrl_ConfigPath = string;

export type Cli_Commands_Links_SetFallbackUrl_Url = Lib_Schema_LinksConfig_FallbackUrl;

export type Cli_Commands_Links_SetFallbackUrl_Returns = void;

export type Cli_Commands_Links_SetFallbackUrl_Config_Settings = Lib_Schema_Config['settings'];

export type Cli_Commands_Links_SetFallbackUrl_Config_Links = Lib_Schema_Config['links'];

export type Cli_Commands_Links_SetFallbackUrl_Config_Trackers = Lib_Schema_Config['trackers'];

export type Cli_Commands_Links_SetFallbackUrl_Config = {
  settings: Cli_Commands_Links_SetFallbackUrl_Config_Settings;
  links: Cli_Commands_Links_SetFallbackUrl_Config_Links;
  trackers: Cli_Commands_Links_SetFallbackUrl_Config_Trackers;
};

/**
 * CLI - Commands - Links - Set Root Page.
 *
 * @since 2.2.0
 */
export type Cli_Commands_Links_SetRootPage_ConfigPath = string;

export type Cli_Commands_Links_SetRootPage_Enabled = Lib_Schema_LinksConfig_RootPage;

export type Cli_Commands_Links_SetRootPage_Returns = void;

export type Cli_Commands_Links_SetRootPage_Config_Settings = Lib_Schema_Config['settings'];

export type Cli_Commands_Links_SetRootPage_Config_Links = Lib_Schema_Config['links'];

export type Cli_Commands_Links_SetRootPage_Config_Trackers = Lib_Schema_Config['trackers'];

export type Cli_Commands_Links_SetRootPage_Config = {
  settings: Cli_Commands_Links_SetRootPage_Config_Settings;
  links: Cli_Commands_Links_SetRootPage_Config_Links;
  trackers: Cli_Commands_Links_SetRootPage_Config_Trackers;
};
