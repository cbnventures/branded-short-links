import { envLinePattern } from './regex.js';

import type {
  Lib_EnvLine_IsValueTail_Returns,
  Lib_EnvLine_IsValueTail_Tail,
  Lib_EnvLine_IsValueTail_TrimmedTail,
  Lib_EnvLine_ParseEnvLine_Line,
  Lib_EnvLine_ParseEnvLine_Match,
  Lib_EnvLine_ParseEnvLine_Returns,
  Lib_EnvLine_ParseEnvLine_TrimmedLine,
  Lib_EnvLine_ParseEnvLine_Value,
  Lib_EnvLine_ParseEnvValue_ClosingIndex,
  Lib_EnvLine_ParseEnvValue_Escaped,
  Lib_EnvLine_ParseEnvValue_Position,
  Lib_EnvLine_ParseEnvValue_RawValue,
  Lib_EnvLine_ParseEnvValue_Result,
  Lib_EnvLine_ParseEnvValue_Returns,
  Lib_EnvLine_ParseEnvValue_TrimmedValue,
} from '../types/lib/env-line.d.ts';

/**
 * Lib - Env Line - Is Value Tail.
 *
 * Reports whether the text after a closing quote is empty or a comment, so a quoted
 * value followed by stray text is rejected, as in Nova's Bootstrap.loadEnv.
 *
 * @param {Lib_EnvLine_IsValueTail_Tail} tail - Tail.
 *
 * @returns {Lib_EnvLine_IsValueTail_Returns}
 *
 * @since UNRELEASED
 */
function isValueTail(tail: Lib_EnvLine_IsValueTail_Tail): Lib_EnvLine_IsValueTail_Returns {
  const trimmedTail: Lib_EnvLine_IsValueTail_TrimmedTail = tail.trim();

  return trimmedTail === '' || trimmedTail.startsWith('#') === true;
}

/**
 * Lib - Env Line - Parse Env Value.
 *
 * Unquotes a .env value as Nova's Bootstrap.loadEnv does: double quotes unescape \\ and \",
 * single quotes are literal, an unquoted value stays as written. A "# comment" may
 * follow a closing quote only; an open quote or other trailing text gives undefined.
 *
 * @param {Lib_EnvLine_ParseEnvValue_RawValue} rawValue - Raw value.
 *
 * @returns {Lib_EnvLine_ParseEnvValue_Returns}
 *
 * @since UNRELEASED
 */
function parseEnvValue(rawValue: Lib_EnvLine_ParseEnvValue_RawValue): Lib_EnvLine_ParseEnvValue_Returns {
  const trimmedValue: Lib_EnvLine_ParseEnvValue_TrimmedValue = rawValue.trim();

  if (trimmedValue.startsWith('\'') === true) {
    const closingIndex: Lib_EnvLine_ParseEnvValue_ClosingIndex = trimmedValue.indexOf('\'', 1);

    if (closingIndex < 0 || isValueTail(trimmedValue.slice(closingIndex + 1)) === false) {
      return undefined;
    }

    return trimmedValue.slice(1, closingIndex);
  }

  if (trimmedValue.startsWith('"') === false) {
    return trimmedValue;
  }

  let result: Lib_EnvLine_ParseEnvValue_Result = '';
  let escaped: Lib_EnvLine_ParseEnvValue_Escaped = false;
  let position: Lib_EnvLine_ParseEnvValue_Position = 1;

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
 * Lib - Env Line - Parse Env Line.
 *
 * Reads the key and value from one .env line exactly as Nova's Bootstrap.loadEnv does,
 * so the token reader and the loader never disagree. Blank lines, comments, lines
 * starting with "export ", and malformed values give undefined.
 *
 * @param {Lib_EnvLine_ParseEnvLine_Line} line - Line.
 *
 * @returns {Lib_EnvLine_ParseEnvLine_Returns}
 *
 * @since UNRELEASED
 */
function parseEnvLine(line: Lib_EnvLine_ParseEnvLine_Line): Lib_EnvLine_ParseEnvLine_Returns {
  const trimmedLine: Lib_EnvLine_ParseEnvLine_TrimmedLine = line.trim();

  if (trimmedLine === '' || trimmedLine.startsWith('#') === true) {
    return undefined;
  }

  const match: Lib_EnvLine_ParseEnvLine_Match = trimmedLine.match(envLinePattern);

  if (match === null) {
    return undefined;
  }

  const value: Lib_EnvLine_ParseEnvLine_Value = parseEnvValue(match[2] ?? '');

  if (value === undefined) {
    return undefined;
  }

  return {
    key: match[1] ?? '',
    value,
  };
}

export {
  parseEnvLine,
};
