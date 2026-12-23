import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { PATTERN_ENV_LINE, PATTERN_LINE_BREAK } from './regex.mjs';

/**
 * Lib - Env File - Is Value Tail.
 *
 * Reports whether the text after a closing quote is empty or a comment, as in
 * Nova's Bootstrap.loadEnv, so a quoted value followed by stray text is rejected.
 *
 * @param {string} tail - Tail.
 *
 * @returns {boolean}
 *
 * @since UNRELEASED
 */
function isValueTail(tail) {
  const trimmedTail = tail.trim();

  return trimmedTail === '' || trimmedTail.startsWith('#') === true;
}

/**
 * Lib - Env File - Parse Env Value.
 *
 * Unquotes a .env value as Nova's Bootstrap.loadEnv does: double quotes unescape \\ and \",
 * single quotes are literal, an unquoted value stays as written. A "# comment" may
 * follow a closing quote only; an open quote or other trailing text gives undefined.
 *
 * @param {string} rawValue - Raw value.
 *
 * @returns {string | undefined}
 *
 * @since UNRELEASED
 */
function parseEnvValue(rawValue) {
  const trimmedValue = rawValue.trim();

  if (trimmedValue.startsWith('\'') === true) {
    const closingIndex = trimmedValue.indexOf('\'', 1);

    if (closingIndex < 0 || isValueTail(trimmedValue.slice(closingIndex + 1)) === false) {
      return undefined;
    }

    return trimmedValue.slice(1, closingIndex);
  }

  if (trimmedValue.startsWith('"') === false) {
    return trimmedValue;
  }

  let result = '';
  let escaped = false;
  let position = 1;

  for (const character of trimmedValue.slice(1)) {
    position += character.length;

    if (escaped === true) {
      result += (character === '\\' || character === '"') ? character : `\\${character}`;

      escaped = false;

      continue;
    }

    if (character === '\\') {
      escaped = true;

      continue;
    }

    if (character === '"') {
      return (isValueTail(trimmedValue.slice(position)) === true) ? result : undefined;
    }

    result += character;
  }

  return undefined;
}

/**
 * Lib - Env File - Read Env File Value.
 *
 * Reads one key from a .env file as Nova's Bootstrap.loadEnv does: blank, comment,
 * "export ", and malformed lines are skipped, and the first valid line wins. A missing
 * or empty value is undefined; a value of only spaces is kept.
 *
 * @param {string} envPath - Env path.
 * @param {string} key     - Key.
 *
 * @returns {string | undefined}
 *
 * @since UNRELEASED
 */
function readEnvFileValue(envPath, key) {
  if (existsSync(envPath) === false) {
    return undefined;
  }

  for (const line of readFileSync(envPath, 'utf-8').split(PATTERN_LINE_BREAK)) {
    const trimmedLine = line.trim();

    if (trimmedLine === '' || trimmedLine.startsWith('#') === true) {
      continue;
    }

    const match = trimmedLine.match(PATTERN_ENV_LINE);

    if (match === null || match[1] !== key) {
      continue;
    }

    const value = parseEnvValue(match[2] ?? '');

    if (value === undefined) {
      continue;
    }

    return (value !== '') ? value : undefined;
  }

  return undefined;
}

/**
 * Lib - Env File - Read Token Beside Config.
 *
 * Reads CLOUDFLARE_API_TOKEN from the .env in the same folder as the chosen
 * config.json, then from the shell, so a Worker never borrows another folder's token.
 *
 * @param {string}                             configPath - Config path.
 * @param {Record<string, string | undefined>} env        - Env.
 *
 * @returns {string | undefined}
 *
 * @since UNRELEASED
 */
export function readTokenBesideConfig(configPath, env) {
  const fileToken = readEnvFileValue(join(dirname(configPath), '.env'), 'CLOUDFLARE_API_TOKEN');

  if (fileToken !== undefined) {
    return fileToken;
  }

  const shellToken = env['CLOUDFLARE_API_TOKEN'];

  return (shellToken !== undefined && shellToken.trim() !== '') ? shellToken.trim() : undefined;
}

/**
 * Lib - Env File - Read Account ID Beside Config.
 *
 * Reads CLOUDFLARE_ACCOUNT_ID from the .env in the same folder as the chosen
 * config.json, then from the shell, for a Worker that has no base domain.
 *
 * @param {string}                             configPath - Config path.
 * @param {Record<string, string | undefined>} env        - Env.
 *
 * @returns {string | undefined}
 *
 * @since UNRELEASED
 */
export function readAccountIdBesideConfig(configPath, env) {
  const fileAccountId = readEnvFileValue(join(dirname(configPath), '.env'), 'CLOUDFLARE_ACCOUNT_ID');

  if (fileAccountId !== undefined) {
    return fileAccountId;
  }

  const shellAccountId = env['CLOUDFLARE_ACCOUNT_ID'];

  return (shellAccountId !== undefined && shellAccountId.trim() !== '') ? shellAccountId.trim() : undefined;
}

/**
 * Lib - Env File - Build Wrangler Env.
 *
 * Copies the env for a Wrangler child with the token read beside config.json and the
 * Worker's account ID, so Wrangler never needs the /memberships lookup (Memberships Read).
 * Each is set only when it has a value, and baseEnv itself is never changed.
 *
 * @param {Record<string, string | undefined>} baseEnv     - Base env.
 * @param {string | undefined}                 token       - Token.
 * @param {string | undefined}                 [accountId] - Account id.
 *
 * @returns {Record<string, string | undefined>}
 *
 * @since UNRELEASED
 */
export function buildWranglerEnv(baseEnv, token, accountId) {
  return {
    ...baseEnv,
    ...((token === undefined || token === '') ? {} : { CLOUDFLARE_API_TOKEN: token }),
    ...((accountId === undefined || accountId === '') ? {} : { CLOUDFLARE_ACCOUNT_ID: accountId }),
  };
}

/**
 * Lib - Env File - Build Wrangler Dev Env.
 *
 * The buildWranglerEnv copy for wrangler dev, with CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV
 * off, so wrangler dev doesn't bind the worker .env (API token and BSL_TOKEN_PEPPER)
 * into the local Worker. A .dev.vars file still works.
 *
 * @param {Record<string, string | undefined>} baseEnv - Base env.
 * @param {string | undefined}                 token   - Token.
 *
 * @returns {Record<string, string | undefined>}
 *
 * @since UNRELEASED
 */
export function buildWranglerDevEnv(baseEnv, token) {
  return {
    ...buildWranglerEnv(baseEnv, token),
    CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV: 'false',
  };
}
