/**
 * Lib - Regex - Pattern Global Props Interface.
 *
 * Matches the `interface GlobalProps { ... }` block that wrangler emits into the
 * generated worker-configuration.d.ts so generate-wrangler-types can strip it.
 *
 * @since 2.0.0
 */
export const PATTERN_GLOBAL_PROPS_INTERFACE = /\tinterface GlobalProps \{[^}]*\}\n/;

/**
 * Lib - Regex - Pattern Env Line.
 *
 * Splits a trimmed KEY=VALUE line from a .env file into the key and the raw value,
 * with the same key rule as Nova's Bootstrap.loadEnv, so "export KEY=" lines never match.
 *
 * @since UNRELEASED
 */
export const PATTERN_ENV_LINE = /^([A-Z_][A-Z0-9_]*)=([\s\S]*)$/;

/**
 * Lib - Regex - Pattern Line Break.
 *
 * Matches an LF or CRLF line break so a .env file splits into the same lines
 * that Nova's Bootstrap.loadEnv reads, whichever line endings it was saved with.
 *
 * @since UNRELEASED
 */
export const PATTERN_LINE_BREAK = /\r?\n/;

/**
 * Lib - Regex - Pattern Plain Command Argument.
 *
 * Matches a command argument made only of word characters and the flag, path,
 * and name punctuation that the Windows command shell reads literally.
 *
 * @since 0.0.0
 */
export const PATTERN_PLAIN_COMMAND_ARGUMENT = /^[\w./:=@-]+$/;

/**
 * Lib - Regex - Pattern Temp File Random Part.
 *
 * Matches the 12 hex characters writePrivateFile puts in its temporary file
 * names, so the stale temp sweep only ever removes its own leftovers.
 *
 * @since UNRELEASED
 */
export const PATTERN_TEMP_FILE_RANDOM_PART = /^[0-9a-f]{12}$/;

/**
 * Lib - Regex - Pattern Cloudflare Account ID.
 *
 * Matches a Cloudflare account ID: 32 hex characters, checked before CLOUDFLARE_ACCOUNT_ID
 * is compared with the accounts the token reaches.
 *
 * @since UNRELEASED
 */
export const PATTERN_CLOUDFLARE_ACCOUNT_ID = /^[0-9a-fA-F]{32}$/;
