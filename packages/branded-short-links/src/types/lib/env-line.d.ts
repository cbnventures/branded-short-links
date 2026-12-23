/**
 * Lib - Env Line - Is Value Tail.
 *
 * @since UNRELEASED
 */
export type Lib_EnvLine_IsValueTail_Tail = string;

export type Lib_EnvLine_IsValueTail_Returns = boolean;

export type Lib_EnvLine_IsValueTail_TrimmedTail = string;

/**
 * Lib - Env Line - Parse Env Line.
 *
 * @since UNRELEASED
 */
export type Lib_EnvLine_ParseEnvLine_Line = string;

export type Lib_EnvLine_ParseEnvLine_Returns_Key = string;

export type Lib_EnvLine_ParseEnvLine_Returns_Value = string;

export type Lib_EnvLine_ParseEnvLine_Returns = {
  key: Lib_EnvLine_ParseEnvLine_Returns_Key;
  value: Lib_EnvLine_ParseEnvLine_Returns_Value;
} | undefined;

export type Lib_EnvLine_ParseEnvLine_TrimmedLine = string;

export type Lib_EnvLine_ParseEnvLine_Match = RegExpMatchArray | null;

export type Lib_EnvLine_ParseEnvLine_Value = string | undefined;

/**
 * Lib - Env Line - Parse Env Value.
 *
 * @since UNRELEASED
 */
export type Lib_EnvLine_ParseEnvValue_RawValue = string;

export type Lib_EnvLine_ParseEnvValue_Returns = string | undefined;

export type Lib_EnvLine_ParseEnvValue_TrimmedValue = string;

export type Lib_EnvLine_ParseEnvValue_ClosingIndex = number;

export type Lib_EnvLine_ParseEnvValue_Result = string;

export type Lib_EnvLine_ParseEnvValue_Escaped = boolean;

export type Lib_EnvLine_ParseEnvValue_Position = number;
