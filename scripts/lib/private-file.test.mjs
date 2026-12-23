import {
  lstatSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  symlinkSync,
  utimesSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';

import { writePrivateFile } from './private-file.mjs';

/**
 * Lib - Private File - Private File.
 *
 * The bundled config.json copy that wrangler dev reads holds the same access keys
 * as the worker's config.json, so it is written in one step and readable only by
 * its owner.
 *
 * @since UNRELEASED
 */
describe('Private file', () => {
  let tempRoot = '';

  beforeEach(() => {
    tempRoot = mkdtempSync(join(tmpdir(), 'bsl-private-file-test-'));

    return;
  });

  afterEach(() => {
    rmSync(tempRoot, {
      recursive: true,
      force: true,
    });

    return;
  });

  it('writes the file with 0600 and replaces a wider one', () => {
    const filePath = join(tempRoot, 'config.json');

    writeFileSync(filePath, 'old', { mode: parseInt('644', 8) });

    writePrivateFile(filePath, '{"links":{}}\n');

    expect(readFileSync(filePath, 'utf-8')).toBe('{"links":{}}\n');

    if (process.platform !== 'win32') {
      expect(statSync(filePath).mode.toString(8).slice(-3)).toBe('600');
    }

    expect(readdirSync(tempRoot)).toEqual(['config.json']);

    return;
  });

  it('sweeps stale temp files and keeps look-alike names', () => {
    const filePath = join(tempRoot, 'config.json');
    const staleTime = new Date(Date.now() - (60 * 60 * 1000));

    for (const name of [
      '.config.json.aaaaaaaaaaaa.tmp',
      '.config.json.not-our-name.tmp',
      '.config.json.ABCDEF012345.tmp',
      '.config.json.aaaaaaaaaaaa.tmp.bak',
      'x.config.json.aaaaaaaaaaaa.tmp',
      '.other.json.bbbbbbbbbbbb.tmp',
      'notes.tmp',
    ]) {
      writeFileSync(join(tempRoot, name), 'leftover');
      utimesSync(join(tempRoot, name), staleTime, staleTime);
    }

    writeFileSync(join(tempRoot, '.config.json.cccccccccccc.tmp'), 'in progress');

    writePrivateFile(filePath, '{}\n');

    expect(readdirSync(tempRoot).sort()).toEqual([
      '.config.json.ABCDEF012345.tmp',
      '.config.json.aaaaaaaaaaaa.tmp.bak',
      '.config.json.cccccccccccc.tmp',
      '.config.json.not-our-name.tmp',
      '.other.json.bbbbbbbbbbbb.tmp',
      'config.json',
      'notes.tmp',
      'x.config.json.aaaaaaaaaaaa.tmp',
    ]);

    return;
  });

  it('never follows or removes a symlink named like a temp file', () => {
    const filePath = join(tempRoot, 'config.json');
    const targetPath = join(tempRoot, 'old-target.txt');
    const linkPath = join(tempRoot, '.config.json.dddddddddddd.tmp');
    const staleTime = new Date(Date.now() - (60 * 60 * 1000));

    writeFileSync(targetPath, 'keep me');
    utimesSync(targetPath, staleTime, staleTime);
    symlinkSync(targetPath, linkPath);

    writePrivateFile(filePath, '{}\n');

    expect(lstatSync(linkPath).isSymbolicLink()).toBe(true);

    expect(readFileSync(targetPath, 'utf-8')).toBe('keep me');

    return;
  });

  return;
});
