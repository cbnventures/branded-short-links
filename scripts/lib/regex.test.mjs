import { describe, expect, it } from 'vitest';

import { PATTERN_LINE_BREAK } from './regex.mjs';

/**
 * Lib - Regex - Regex.
 *
 * A .env saved on Windows may use CRLF, so the line break pattern the token
 * reader uses must split both endings without leaving a carriage return behind.
 *
 * @since UNRELEASED
 */
describe('Regex', () => {
  it('splits LF and CRLF output into the same lines', () => {
    const lines = [
      'CLOUDFLARE_API_TOKEN=token',
      'OTHER_VAR=value',
      '',
    ];

    expect(lines.join('\r\n').split(PATTERN_LINE_BREAK)).toEqual(lines);

    expect(lines.join('\n').split(PATTERN_LINE_BREAK)).toEqual(lines);

    return;
  });

  return;
});
