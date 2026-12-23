/**
 * Lib - Item - App Name.
 *
 * Application identifier used for resolving the XDG
 * config directory and environment file paths.
 *
 * @since 2.0.0
 */
const APP_NAME = 'branded-short-links';

/**
 * Lib - Item - App Links API Path.
 *
 * Reserved path used by private native clients to retrieve the deployment's
 * configured branded links.
 *
 * @since 2.1.0
 */
const APP_LINKS_API_PATH = '/__bsl/links';

/**
 * Lib - Item - Config File Name.
 *
 * Standard configuration filename stored in the working directory, XDG root
 * config folder, or named per-worker XDG subfolders.
 *
 * @since UNRELEASED
 */
const CONFIG_FILE_NAME = 'config.json';

/**
 * Lib - Item - Default Worker Folder.
 *
 * Default named XDG worker subdirectory used when seeding first-run configs
 * or migrating legacy un-namespaced root files.
 *
 * @since UNRELEASED
 */
const DEFAULT_WORKER_FOLDER = 'default';

/**
 * Lib - Item - Legacy Root Config Entries.
 *
 * Root-level files and directories moved into a named worker subdirectory
 * when migrating legacy un-namespaced XDG configurations.
 *
 * @since UNRELEASED
 */
const legacyRootConfigEntries = [
  CONFIG_FILE_NAME,
  '.env',
  'wrangler.toml',
  '.wrangler',
] as const;

/**
 * Lib - Item - Worker Folder Name Rule.
 *
 * Plain-language rule shown when a worker folder name is rejected, matching
 * the 64-character limit and Windows reserved names that Nova Bootstrap enforces.
 *
 * @since UNRELEASED
 */
const workerFolderNameRule = 'Use 1 to 64 lowercase letters, digits, hyphens, or underscores, starting with a letter or digit. Windows reserved names such as "con" or "nul" aren\'t allowed.';

export {
  APP_LINKS_API_PATH,
  APP_NAME,
  CONFIG_FILE_NAME,
  DEFAULT_WORKER_FOLDER,
  legacyRootConfigEntries,
  workerFolderNameRule,
};
