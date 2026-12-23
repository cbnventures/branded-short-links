import { EventEmitter } from 'node:events';
import { existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { createTailDir, removeTailDir, removeTailDirOnClose } from './tail-dir.mjs';

/**
 * Lib - Tail Dir - Tail Dir.
 *
 * Every restart of wrangler tail gets a fresh throwaway folder, so each one is removed
 * when its tail process closes or when Ctrl+C stops the script.
 *
 * @since UNRELEASED
 */
describe('Tail dir', () => {
  it('creates a throwaway folder holding only the script name', () => {
    const tailDir = createTailDir('bsl-worker');

    try {
      expect(dirname(tailDir)).toBe(tmpdir());

      expect(readFileSync(join(tailDir, 'wrangler.toml'), 'utf-8')).toBe('name = "bsl-worker"\n');
    } finally {
      removeTailDir(tailDir);
    }

    return;
  });

  it('removes the folder when the tail process closes', () => {
    const child = new EventEmitter();
    const tailDir = createTailDir('bsl-worker');

    removeTailDirOnClose(child, tailDir);

    expect(existsSync(tailDir)).toBe(true);

    child.emit('close', 1);

    expect(existsSync(tailDir)).toBe(false);

    return;
  });

  it('removes the folder on shutdown and again without an error', () => {
    const child = new EventEmitter();
    const tailDir = createTailDir('bsl-worker');

    removeTailDirOnClose(child, tailDir);

    // Ctrl+C removes the folder first; the tail process may close after that.
    removeTailDir(tailDir);

    expect(existsSync(tailDir)).toBe(false);

    expect(() => removeTailDir(tailDir)).not.toThrow();

    expect(() => child.emit('close', 0)).not.toThrow();

    expect(() => removeTailDir(undefined)).not.toThrow();

    return;
  });

  return;
});
