import { getDeployHint } from '../commands/config-io.js';
import {
  addDatabaseLink,
  addDatabaseTracker,
  editDatabaseLink,
  editDatabaseTracker,
  getDatabaseSettings,
  listDatabaseLinks,
  listDatabaseTrackers,
  removeDatabaseLink,
  removeDatabaseTracker,
  setDatabaseSettings,
} from '../commands/database-content.js';
import {
  addLink,
  editLink,
  getFallbackUrl,
  getRootPage,
  listLinks,
  removeLink,
  setFallbackUrl,
  setRootPage,
} from '../commands/links.js';
import {
  addTracker,
  editTracker,
  listTrackers,
  removeTracker,
  replaceTracker,
} from '../commands/trackers.js';
import { readLinkStorage } from './database.js';

import type {
  Cli_Menu_ContentStore_AddMenuLink_ConfigPath,
  Cli_Menu_ContentStore_AddMenuLink_Link,
  Cli_Menu_ContentStore_AddMenuLink_Returns,
  Cli_Menu_ContentStore_EditMenuLink_ConfigPath,
  Cli_Menu_ContentStore_EditMenuLink_Link,
  Cli_Menu_ContentStore_EditMenuLink_Returns,
  Cli_Menu_ContentStore_EditMenuLink_Updates,
  Cli_Menu_ContentStore_EditMenuTracker_ConfigPath,
  Cli_Menu_ContentStore_EditMenuTracker_Returns,
  Cli_Menu_ContentStore_EditMenuTracker_Tracker,
  Cli_Menu_ContentStore_EditMenuTracker_Updates,
  Cli_Menu_ContentStore_GetMenuFallbackUrl_ConfigPath,
  Cli_Menu_ContentStore_GetMenuFallbackUrl_Returns,
  Cli_Menu_ContentStore_GetMenuRootPage_ConfigPath,
  Cli_Menu_ContentStore_GetMenuRootPage_Returns,
  Cli_Menu_ContentStore_ListMenuLinks_ConfigPath,
  Cli_Menu_ContentStore_ListMenuLinks_Returns,
  Cli_Menu_ContentStore_ListMenuTrackers_ConfigPath,
  Cli_Menu_ContentStore_ListMenuTrackers_Returns,
  Cli_Menu_ContentStore_RemovedNote_ConfigPath,
  Cli_Menu_ContentStore_RemovedNote_Returns,
  Cli_Menu_ContentStore_RemoveMenuLink_ConfigPath,
  Cli_Menu_ContentStore_RemoveMenuLink_Link,
  Cli_Menu_ContentStore_RemoveMenuLink_Returns,
  Cli_Menu_ContentStore_RemoveMenuTracker_ConfigPath,
  Cli_Menu_ContentStore_RemoveMenuTracker_Returns,
  Cli_Menu_ContentStore_RemoveMenuTracker_Tracker,
  Cli_Menu_ContentStore_RequireLoaded_Item,
  Cli_Menu_ContentStore_RequireLoaded_Returns,
  Cli_Menu_ContentStore_SaveMenuTracker_ConfigPath,
  Cli_Menu_ContentStore_SaveMenuTracker_Replacing,
  Cli_Menu_ContentStore_SaveMenuTracker_Returns,
  Cli_Menu_ContentStore_SaveMenuTracker_Tracker,
  Cli_Menu_ContentStore_SetMenuFallbackUrl_ConfigPath,
  Cli_Menu_ContentStore_SetMenuFallbackUrl_Returns,
  Cli_Menu_ContentStore_SetMenuFallbackUrl_Url,
  Cli_Menu_ContentStore_SetMenuRootPage_ConfigPath,
  Cli_Menu_ContentStore_SetMenuRootPage_Enabled,
  Cli_Menu_ContentStore_SetMenuRootPage_Returns,
} from '../../types/cli/menu/content-store.d.ts';

/**
 * CLI - Menu - Content Store - Add Menu Link.
 *
 * Adds a link to config.json, or to the live Worker in Database mode. Config mode needs a
 * deploy before the link works.
 *
 * @param {Cli_Menu_ContentStore_AddMenuLink_ConfigPath} configPath - Config path.
 * @param {Cli_Menu_ContentStore_AddMenuLink_Link}       link       - Link.
 *
 * @returns {Cli_Menu_ContentStore_AddMenuLink_Returns}
 *
 * @since UNRELEASED
 */
async function addMenuLink(configPath: Cli_Menu_ContentStore_AddMenuLink_ConfigPath, link: Cli_Menu_ContentStore_AddMenuLink_Link): Cli_Menu_ContentStore_AddMenuLink_Returns {
  if (readLinkStorage(configPath) === 'database') {
    await addDatabaseLink(configPath, link);

    return;
  }

  addLink(configPath, link);

  return;
}

/**
 * CLI - Menu - Content Store - Edit Menu Link.
 *
 * Changes a link. In Database mode the change carries the ETag the link was loaded
 * with, and false means it changed elsewhere and nothing was saved.
 *
 * @param {Cli_Menu_ContentStore_EditMenuLink_ConfigPath} configPath - Config path.
 * @param {Cli_Menu_ContentStore_EditMenuLink_Link}       link       - Link.
 * @param {Cli_Menu_ContentStore_EditMenuLink_Updates}    updates    - Updates.
 *
 * @returns {Cli_Menu_ContentStore_EditMenuLink_Returns}
 *
 * @since UNRELEASED
 */
async function editMenuLink(configPath: Cli_Menu_ContentStore_EditMenuLink_ConfigPath, link: Cli_Menu_ContentStore_EditMenuLink_Link, updates: Cli_Menu_ContentStore_EditMenuLink_Updates): Cli_Menu_ContentStore_EditMenuLink_Returns {
  if (readLinkStorage(configPath) === 'database') {
    return editDatabaseLink(configPath, {
      ...link,
      ...requireLoaded(link),
    }, updates);
  }

  editLink(configPath, link['shortcode'], updates);

  return true;
}

/**
 * CLI - Menu - Content Store - Edit Menu Tracker.
 *
 * Changes a tracker. In Database mode a field still showing the kept-value placeholder
 * keeps its stored value, and false means it changed elsewhere and nothing was saved.
 *
 * @param {Cli_Menu_ContentStore_EditMenuTracker_ConfigPath} configPath - Config path.
 * @param {Cli_Menu_ContentStore_EditMenuTracker_Tracker}    tracker    - Tracker.
 * @param {Cli_Menu_ContentStore_EditMenuTracker_Updates}    updates    - Updates.
 *
 * @returns {Cli_Menu_ContentStore_EditMenuTracker_Returns}
 *
 * @since UNRELEASED
 */
async function editMenuTracker(configPath: Cli_Menu_ContentStore_EditMenuTracker_ConfigPath, tracker: Cli_Menu_ContentStore_EditMenuTracker_Tracker, updates: Cli_Menu_ContentStore_EditMenuTracker_Updates): Cli_Menu_ContentStore_EditMenuTracker_Returns {
  if (readLinkStorage(configPath) === 'database') {
    return editDatabaseTracker(configPath, {
      ...tracker,
      ...requireLoaded(tracker),
    }, updates);
  }

  editTracker(configPath, tracker['name'], updates);

  return true;
}

/**
 * CLI - Menu - Content Store - Get Menu Fallback URL.
 *
 * Reads the fallback URL from config.json, or from the live Worker in Database mode. No
 * fallback URL gives undefined.
 *
 * @param {Cli_Menu_ContentStore_GetMenuFallbackUrl_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Menu_ContentStore_GetMenuFallbackUrl_Returns}
 *
 * @since UNRELEASED
 */
async function getMenuFallbackUrl(configPath: Cli_Menu_ContentStore_GetMenuFallbackUrl_ConfigPath): Cli_Menu_ContentStore_GetMenuFallbackUrl_Returns {
  if (readLinkStorage(configPath) === 'database') {
    return (await getDatabaseSettings(configPath))['fallback_url'];
  }

  return getFallbackUrl(configPath);
}

/**
 * CLI - Menu - Content Store - Get Menu Root Page.
 *
 * Reads the root page setting from config.json, or from the live Worker in Database
 * mode.
 *
 * @param {Cli_Menu_ContentStore_GetMenuRootPage_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Menu_ContentStore_GetMenuRootPage_Returns}
 *
 * @since UNRELEASED
 */
async function getMenuRootPage(configPath: Cli_Menu_ContentStore_GetMenuRootPage_ConfigPath): Cli_Menu_ContentStore_GetMenuRootPage_Returns {
  if (readLinkStorage(configPath) === 'database') {
    return (await getDatabaseSettings(configPath))['root_page'];
  }

  return getRootPage(configPath);
}

/**
 * CLI - Menu - Content Store - List Menu Links.
 *
 * Lists the links from config.json, or from the live Worker in Database mode, where
 * each link also carries the ID and ETag it was loaded with.
 *
 * @param {Cli_Menu_ContentStore_ListMenuLinks_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Menu_ContentStore_ListMenuLinks_Returns}
 *
 * @since UNRELEASED
 */
async function listMenuLinks(configPath: Cli_Menu_ContentStore_ListMenuLinks_ConfigPath): Cli_Menu_ContentStore_ListMenuLinks_Returns {
  if (readLinkStorage(configPath) === 'database') {
    return listDatabaseLinks(configPath);
  }

  return listLinks(configPath);
}

/**
 * CLI - Menu - Content Store - List Menu Trackers.
 *
 * Lists the trackers from config.json, or from the live Worker in Database mode, where
 * stored secrets and URLs show as the kept-value placeholder.
 *
 * @param {Cli_Menu_ContentStore_ListMenuTrackers_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Menu_ContentStore_ListMenuTrackers_Returns}
 *
 * @since UNRELEASED
 */
async function listMenuTrackers(configPath: Cli_Menu_ContentStore_ListMenuTrackers_ConfigPath): Cli_Menu_ContentStore_ListMenuTrackers_Returns {
  if (readLinkStorage(configPath) === 'database') {
    return listDatabaseTrackers(configPath);
  }

  return listTrackers(configPath);
}

/**
 * CLI - Menu - Content Store - Removed Note.
 *
 * What follows "removed." in the menu: Config mode needs a deploy; Database mode changed
 * the live Worker already.
 *
 * @param {Cli_Menu_ContentStore_RemovedNote_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Menu_ContentStore_RemovedNote_Returns}
 *
 * @since UNRELEASED
 */
function removedNote(configPath: Cli_Menu_ContentStore_RemovedNote_ConfigPath): Cli_Menu_ContentStore_RemovedNote_Returns {
  return (readLinkStorage(configPath) === 'database') ? '' : ` ${getDeployHint(configPath)}`;
}

/**
 * CLI - Menu - Content Store - Remove Menu Link.
 *
 * Removes a link. In Database mode false means it changed elsewhere and nothing was
 * removed.
 *
 * @param {Cli_Menu_ContentStore_RemoveMenuLink_ConfigPath} configPath - Config path.
 * @param {Cli_Menu_ContentStore_RemoveMenuLink_Link}       link       - Link.
 *
 * @returns {Cli_Menu_ContentStore_RemoveMenuLink_Returns}
 *
 * @since UNRELEASED
 */
async function removeMenuLink(configPath: Cli_Menu_ContentStore_RemoveMenuLink_ConfigPath, link: Cli_Menu_ContentStore_RemoveMenuLink_Link): Cli_Menu_ContentStore_RemoveMenuLink_Returns {
  if (readLinkStorage(configPath) === 'database') {
    return removeDatabaseLink(configPath, {
      ...link,
      ...requireLoaded(link),
    });
  }

  removeLink(configPath, link['shortcode']);

  return true;
}

/**
 * CLI - Menu - Content Store - Remove Menu Tracker.
 *
 * Removes a tracker. In Database mode false means it changed elsewhere and nothing was
 * removed.
 *
 * @param {Cli_Menu_ContentStore_RemoveMenuTracker_ConfigPath} configPath - Config path.
 * @param {Cli_Menu_ContentStore_RemoveMenuTracker_Tracker}    tracker    - Tracker.
 *
 * @returns {Cli_Menu_ContentStore_RemoveMenuTracker_Returns}
 *
 * @since UNRELEASED
 */
async function removeMenuTracker(configPath: Cli_Menu_ContentStore_RemoveMenuTracker_ConfigPath, tracker: Cli_Menu_ContentStore_RemoveMenuTracker_Tracker): Cli_Menu_ContentStore_RemoveMenuTracker_Returns {
  if (readLinkStorage(configPath) === 'database') {
    return removeDatabaseTracker(configPath, {
      ...tracker,
      ...requireLoaded(tracker),
    });
  }

  removeTracker(configPath, tracker['name']);

  return true;
}

/**
 * CLI - Menu - Content Store - Require Loaded.
 *
 * Returns the ID and ETag a Database-mode item was loaded with. An item without them
 * didn't come from the Worker, so it can't be changed safely.
 *
 * @param {Cli_Menu_ContentStore_RequireLoaded_Item} item - Item.
 *
 * @returns {Cli_Menu_ContentStore_RequireLoaded_Returns}
 *
 * @since UNRELEASED
 */
function requireLoaded(item: Cli_Menu_ContentStore_RequireLoaded_Item): Cli_Menu_ContentStore_RequireLoaded_Returns {
  if (item['id'] === undefined || item['etag'] === undefined) {
    throw new Error('This item wasn\'t loaded from the Worker. Open the list again, then try again.');
  }

  return {
    id: item['id'],
    etag: item['etag'],
  };
}

/**
 * CLI - Menu - Content Store - Save Menu Tracker.
 *
 * Adds a tracker, or replaces one whose type changed. In Database mode a replacement
 * starts from no stored fields, and false means the tracker changed elsewhere.
 *
 * @param {Cli_Menu_ContentStore_SaveMenuTracker_ConfigPath} configPath  - Config path.
 * @param {Cli_Menu_ContentStore_SaveMenuTracker_Tracker}    tracker     - Tracker.
 * @param {Cli_Menu_ContentStore_SaveMenuTracker_Replacing}  [replacing] - Replacing.
 *
 * @returns {Cli_Menu_ContentStore_SaveMenuTracker_Returns}
 *
 * @since UNRELEASED
 */
async function saveMenuTracker(configPath: Cli_Menu_ContentStore_SaveMenuTracker_ConfigPath, tracker: Cli_Menu_ContentStore_SaveMenuTracker_Tracker, replacing?: Cli_Menu_ContentStore_SaveMenuTracker_Replacing): Cli_Menu_ContentStore_SaveMenuTracker_Returns {
  if (readLinkStorage(configPath) === 'database') {
    if (replacing === undefined) {
      await addDatabaseTracker(configPath, tracker);

      return true;
    }

    return editDatabaseTracker(configPath, {
      ...replacing,
      ...requireLoaded(replacing),
    }, {
      ...tracker,
    });
  }

  if (replacing === undefined) {
    addTracker(configPath, tracker);
  } else {
    replaceTracker(configPath, replacing['name'], tracker);
  }

  return true;
}

/**
 * CLI - Menu - Content Store - Set Menu Fallback URL.
 *
 * Sets or clears the fallback URL in config.json, or on the live Worker in Database
 * mode.
 *
 * @param {Cli_Menu_ContentStore_SetMenuFallbackUrl_ConfigPath} configPath - Config path.
 * @param {Cli_Menu_ContentStore_SetMenuFallbackUrl_Url}        url        - Url.
 *
 * @returns {Cli_Menu_ContentStore_SetMenuFallbackUrl_Returns}
 *
 * @since UNRELEASED
 */
async function setMenuFallbackUrl(configPath: Cli_Menu_ContentStore_SetMenuFallbackUrl_ConfigPath, url: Cli_Menu_ContentStore_SetMenuFallbackUrl_Url): Cli_Menu_ContentStore_SetMenuFallbackUrl_Returns {
  if (readLinkStorage(configPath) === 'database') {
    await setDatabaseSettings(configPath, { fallback_url: url ?? null });

    return;
  }

  setFallbackUrl(configPath, url);

  return;
}

/**
 * CLI - Menu - Content Store - Set Menu Root Page.
 *
 * Turns the root page on or off in config.json, or on the live Worker in Database
 * mode.
 *
 * @param {Cli_Menu_ContentStore_SetMenuRootPage_ConfigPath} configPath - Config path.
 * @param {Cli_Menu_ContentStore_SetMenuRootPage_Enabled}    enabled    - Enabled.
 *
 * @returns {Cli_Menu_ContentStore_SetMenuRootPage_Returns}
 *
 * @since UNRELEASED
 */
async function setMenuRootPage(configPath: Cli_Menu_ContentStore_SetMenuRootPage_ConfigPath, enabled: Cli_Menu_ContentStore_SetMenuRootPage_Enabled): Cli_Menu_ContentStore_SetMenuRootPage_Returns {
  if (readLinkStorage(configPath) === 'database') {
    await setDatabaseSettings(configPath, { root_page: enabled });

    return;
  }

  setRootPage(configPath, enabled);

  return;
}

export {
  addMenuLink,
  editMenuLink,
  editMenuTracker,
  getMenuFallbackUrl,
  getMenuRootPage,
  listMenuLinks,
  listMenuTrackers,
  removedNote,
  removeMenuLink,
  removeMenuTracker,
  saveMenuTracker,
  setMenuFallbackUrl,
  setMenuRootPage,
};
