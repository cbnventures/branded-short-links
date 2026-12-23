import type { Lib_Schema_LinkItemConfig, Lib_Schema_TrackerConfig } from '../../lib/schema.d.ts';
import type { Shared_MenuLink, Shared_MenuTracker } from '../../shared.d.ts';

/**
 * CLI - Menu - Content Store - Add Menu Link.
 *
 * @since UNRELEASED
 */
export type Cli_Menu_ContentStore_AddMenuLink_ConfigPath = string;

export type Cli_Menu_ContentStore_AddMenuLink_Link = Lib_Schema_LinkItemConfig & {};

export type Cli_Menu_ContentStore_AddMenuLink_Returns = Promise<void>;

/**
 * CLI - Menu - Content Store - Edit Menu Link.
 *
 * @since UNRELEASED
 */
export type Cli_Menu_ContentStore_EditMenuLink_ConfigPath = string;

export type Cli_Menu_ContentStore_EditMenuLink_Link = Shared_MenuLink & {};

export type Cli_Menu_ContentStore_EditMenuLink_Updates = Partial<Lib_Schema_LinkItemConfig>;

export type Cli_Menu_ContentStore_EditMenuLink_Returns = Promise<boolean>;

/**
 * CLI - Menu - Content Store - Edit Menu Tracker.
 *
 * @since UNRELEASED
 */
export type Cli_Menu_ContentStore_EditMenuTracker_ConfigPath = string;

export type Cli_Menu_ContentStore_EditMenuTracker_Tracker = Shared_MenuTracker & {};

export type Cli_Menu_ContentStore_EditMenuTracker_Updates = Partial<Lib_Schema_TrackerConfig>;

export type Cli_Menu_ContentStore_EditMenuTracker_Returns = Promise<boolean>;

/**
 * CLI - Menu - Content Store - Get Menu Fallback URL.
 *
 * @since UNRELEASED
 */
export type Cli_Menu_ContentStore_GetMenuFallbackUrl_ConfigPath = string;

export type Cli_Menu_ContentStore_GetMenuFallbackUrl_Returns = Promise<string | undefined>;

/**
 * CLI - Menu - Content Store - Get Menu Root Page.
 *
 * @since UNRELEASED
 */
export type Cli_Menu_ContentStore_GetMenuRootPage_ConfigPath = string;

export type Cli_Menu_ContentStore_GetMenuRootPage_Returns = Promise<boolean>;

/**
 * CLI - Menu - Content Store - List Menu Links.
 *
 * @since UNRELEASED
 */
export type Cli_Menu_ContentStore_ListMenuLinks_ConfigPath = string;

export type Cli_Menu_ContentStore_ListMenuLinks_Returns = Promise<Shared_MenuLink[]>;

/**
 * CLI - Menu - Content Store - List Menu Trackers.
 *
 * @since UNRELEASED
 */
export type Cli_Menu_ContentStore_ListMenuTrackers_ConfigPath = string;

export type Cli_Menu_ContentStore_ListMenuTrackers_Returns = Promise<Shared_MenuTracker[]>;

/**
 * CLI - Menu - Content Store - Removed Note.
 *
 * @since UNRELEASED
 */
export type Cli_Menu_ContentStore_RemovedNote_ConfigPath = string;

export type Cli_Menu_ContentStore_RemovedNote_Returns = string;

/**
 * CLI - Menu - Content Store - Remove Menu Link.
 *
 * @since UNRELEASED
 */
export type Cli_Menu_ContentStore_RemoveMenuLink_ConfigPath = string;

export type Cli_Menu_ContentStore_RemoveMenuLink_Link = Shared_MenuLink & {};

export type Cli_Menu_ContentStore_RemoveMenuLink_Returns = Promise<boolean>;

/**
 * CLI - Menu - Content Store - Remove Menu Tracker.
 *
 * @since UNRELEASED
 */
export type Cli_Menu_ContentStore_RemoveMenuTracker_ConfigPath = string;

export type Cli_Menu_ContentStore_RemoveMenuTracker_Tracker = Shared_MenuTracker & {};

export type Cli_Menu_ContentStore_RemoveMenuTracker_Returns = Promise<boolean>;

/**
 * CLI - Menu - Content Store - Require Loaded.
 *
 * @since UNRELEASED
 */
export type Cli_Menu_ContentStore_RequireLoaded_Item_Id = string | undefined;

export type Cli_Menu_ContentStore_RequireLoaded_Item_Etag = string | undefined;

export type Cli_Menu_ContentStore_RequireLoaded_Item = {
  id?: Cli_Menu_ContentStore_RequireLoaded_Item_Id;
  etag?: Cli_Menu_ContentStore_RequireLoaded_Item_Etag;
};

export type Cli_Menu_ContentStore_RequireLoaded_Returns_Id = string;

export type Cli_Menu_ContentStore_RequireLoaded_Returns_Etag = string;

export type Cli_Menu_ContentStore_RequireLoaded_Returns = {
  id: Cli_Menu_ContentStore_RequireLoaded_Returns_Id;
  etag: Cli_Menu_ContentStore_RequireLoaded_Returns_Etag;
};

/**
 * CLI - Menu - Content Store - Save Menu Tracker.
 *
 * @since UNRELEASED
 */
export type Cli_Menu_ContentStore_SaveMenuTracker_ConfigPath = string;

export type Cli_Menu_ContentStore_SaveMenuTracker_Tracker = Lib_Schema_TrackerConfig & {};

export type Cli_Menu_ContentStore_SaveMenuTracker_Replacing = Shared_MenuTracker | undefined;

export type Cli_Menu_ContentStore_SaveMenuTracker_Returns = Promise<boolean>;

/**
 * CLI - Menu - Content Store - Set Menu Fallback URL.
 *
 * @since UNRELEASED
 */
export type Cli_Menu_ContentStore_SetMenuFallbackUrl_ConfigPath = string;

export type Cli_Menu_ContentStore_SetMenuFallbackUrl_Url = string | undefined;

export type Cli_Menu_ContentStore_SetMenuFallbackUrl_Returns = Promise<void>;

/**
 * CLI - Menu - Content Store - Set Menu Root Page.
 *
 * @since UNRELEASED
 */
export type Cli_Menu_ContentStore_SetMenuRootPage_ConfigPath = string;

export type Cli_Menu_ContentStore_SetMenuRootPage_Enabled = boolean;

export type Cli_Menu_ContentStore_SetMenuRootPage_Returns = Promise<void>;
