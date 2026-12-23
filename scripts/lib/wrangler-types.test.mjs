import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import {
  afterEach,
  describe,
  expect,
  it,
} from 'vitest';

import {
  buildFallbackWranglerConfig,
  postProcessWranglerTypes,
  resolveWranglerConfigPath,
  runGenerateWranglerTypes,
} from './wrangler-types.mjs';

/**
 * Lib - Wrangler Types - Temp Dirs.
 *
 * Tracks isolated test directories so every test cleans up its own temp files
 * even when an assertion fails.
 *
 * @type {string[]}
 *
 * @since UNRELEASED
 */
const tempDirs = [];

/**
 * Lib - Wrangler Types - Create Temp Dir.
 *
 * Allocates a fresh directory under os.tmpdir() and registers it for cleanup
 * after each test finishes so temporary fixtures never leak on disk.
 *
 * @returns {string}
 *
 * @since UNRELEASED
 */
function createTempDir() {
  const dir = mkdtempSync(join(tmpdir(), 'bsl-wrangler-types-test-'));

  tempDirs.push(dir);

  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();

    if (dir !== undefined) {
      rmSync(dir, {
        force: true,
        recursive: true,
      });
    }
  }

  return;
});

/**
 * Lib - Wrangler Types - Build Fallback Wrangler Config.
 *
 * Verifies the CI fallback wrangler.toml declares every Worker binding and
 * compatibility setting required for wrangler types to produce a complete Env.
 *
 * @since UNRELEASED
 */
describe('buildFallbackWranglerConfig', () => {
  it('includes all required Worker bindings and compatibility settings', () => {
    const config = buildFallbackWranglerConfig('2026-10-12');

    expect(config).toContain('name = "branded-short-links"');

    expect(config).toContain('compatibility_date = "2026-10-12"');

    expect(config).toContain('[[send_email]]');

    expect(config).toContain('name = "BRANDED_SHORT_LINKS_EMAIL"');

    expect(config).toContain('[[d1_databases]]');

    expect(config).toContain('binding = "BSL_DB"');

    expect(config).toContain('binding = "BSL_AUTH_DB"');

    expect(config).toContain('[[ratelimits]]');

    expect(config).toContain('name = "BSL_SIGN_IN_RATE_LIMIT"');

    expect(config).toContain('[vars]');

    expect(config).toContain('BSL_TOKEN_PEPPER = ""');

    return;
  });

  return;
});

/**
 * Lib - Wrangler Types - Resolve Wrangler Config Path.
 *
 * Verifies package-local config takes precedence over root config and returns
 * undefined when neither exists.
 *
 * @since UNRELEASED
 */
describe('resolveWranglerConfigPath', () => {
  it('prefers local config, falls back to root config, and returns undefined when absent', () => {
    const dir = createTempDir();
    const localConfig = join(dir, 'packages', 'branded-short-links', 'wrangler.toml');
    const rootConfig = join(dir, 'wrangler.toml');

    expect(resolveWranglerConfigPath(localConfig, rootConfig)).toBeUndefined();

    writeFileSync(rootConfig, 'name = "root"\n', 'utf-8');

    expect(resolveWranglerConfigPath(localConfig, rootConfig)).toBe(rootConfig);

    const localDir = createTempDir();
    const existingLocal = join(localDir, 'wrangler.toml');

    writeFileSync(existingLocal, 'name = "local"\n', 'utf-8');

    expect(resolveWranglerConfigPath(existingLocal, rootConfig)).toBe(existingLocal);

    return;
  });

  return;
});

/**
 * Lib - Wrangler Types - Post Process Wrangler Types.
 *
 * Verifies GlobalProps stripping and trailing whitespace removal so generated
 * declarations do not reference gitignored build artifacts or fail lint checks.
 *
 * @since UNRELEASED
 */
describe('postProcessWranglerTypes', () => {
  it('strips GlobalProps and trailing whitespace', () => {
    const input = [
      'declare namespace Cloudflare {',
      '\tinterface Env {}',
      '\tinterface GlobalProps {',
      '\t\tmainModule: typeof import("./build/worker/index");',
      '\t}',
      '}  ',
      '',
    ].join('\n');

    const result = postProcessWranglerTypes(input);

    expect(result).toBe([
      'declare namespace Cloudflare {',
      '\tinterface Env {}',
      '}',
      '',
    ].join('\n'));

    return;
  });

  return;
});

/**
 * Lib - Wrangler Types - Run Generate Wrangler Types.
 *
 * Verifies CI fallback temporary config creation, Wrangler invocation,
 * post-processing, and guaranteed temporary directory cleanup.
 *
 * @since UNRELEASED
 */
describe('runGenerateWranglerTypes', () => {
  it('creates a temporary wrangler.toml in CI, post-processes output, and cleans up tempDir', () => {
    const dir = createTempDir();
    const outputFile = join(dir, 'worker-configuration.d.ts');
    let observedConfigPath = '';
    let observedConfigContent = '';

    const status = runGenerateWranglerTypes({
      compatibilityDate: '2026-10-12',
      localConfig: join(dir, 'local-wrangler.toml'),
      outputFile,
      packageDir: dir,
      rootConfig: join(dir, 'root-wrangler.toml'),
      runWrangler(args) {
        const configIndex = args.indexOf('--config');

        observedConfigPath = args[configIndex + 1] ?? '';
        observedConfigContent = readFileSync(observedConfigPath, 'utf-8');

        expect(args).toContain('types');

        expect(args).toContain('--strict-vars=false');

        expect(args).toContain(outputFile);

        writeFileSync(outputFile, [
          'declare namespace Cloudflare {',
          '\tinterface Env { BSL_DB: D1Database; }',
          '\tinterface GlobalProps {',
          '\t\tmainModule: typeof import("./build/worker/index");',
          '\t}',
          '}   ',
          '',
        ].join('\n'), 'utf-8');

        return 0;
      },
    });

    expect(status).toBe(0);

    expect(observedConfigPath).not.toBe('');

    expect(observedConfigContent).toContain('binding = "BSL_DB"');

    expect(existsSync(dirname(observedConfigPath))).toBe(false);

    expect(readFileSync(outputFile, 'utf-8')).toBe([
      'declare namespace Cloudflare {',
      '\tinterface Env { BSL_DB: D1Database; }',
      '}',
      '',
    ].join('\n'));

    return;
  });

  it('cleans up the temporary directory when Wrangler fails', () => {
    const dir = createTempDir();
    const outputFile = join(dir, 'worker-configuration.d.ts');
    let observedTempDir = '';

    const status = runGenerateWranglerTypes({
      compatibilityDate: '2026-10-12',
      localConfig: join(dir, 'local-wrangler.toml'),
      outputFile,
      packageDir: dir,
      rootConfig: join(dir, 'root-wrangler.toml'),
      runWrangler(args) {
        const configIndex = args.indexOf('--config');

        observedTempDir = dirname(args[configIndex + 1] ?? '');

        expect(existsSync(observedTempDir)).toBe(true);

        return 2;
      },
    });

    expect(status).toBe(2);

    expect(observedTempDir).not.toBe('');

    expect(existsSync(observedTempDir)).toBe(false);

    return;
  });

  it('runs Wrangler in the folder that holds the wrangler.toml it uses', () => {
    const dir = createTempDir();
    const outputFile = join(dir, 'worker-configuration.d.ts');
    let observedConfigPath = '';
    let observedCwd = '';

    runGenerateWranglerTypes({
      compatibilityDate: '2026-10-12',
      localConfig: join(dir, 'local-wrangler.toml'),
      outputFile,
      packageDir: dir,
      rootConfig: join(dir, 'root-wrangler.toml'),
      runWrangler(args, cwd) {
        const configIndex = args.indexOf('--config');

        observedConfigPath = args[configIndex + 1] ?? '';
        observedCwd = cwd;

        writeFileSync(outputFile, 'interface Env {}\n', 'utf-8');

        return 0;
      },
    });

    expect(observedConfigPath).not.toBe('');

    expect(observedCwd).toBe(dirname(observedConfigPath));

    return;
  });

  it('uses an existing wrangler.toml without creating a temporary config', () => {
    const dir = createTempDir();
    const rootConfig = join(dir, 'wrangler.toml');
    const outputFile = join(dir, 'worker-configuration.d.ts');
    let observedConfigPath = '';

    writeFileSync(rootConfig, 'name = "existing"\n', 'utf-8');

    const status = runGenerateWranglerTypes({
      compatibilityDate: '2026-10-12',
      localConfig: join(dir, 'missing-local.toml'),
      outputFile,
      packageDir: dir,
      rootConfig,
      runWrangler(args) {
        const configIndex = args.indexOf('--config');

        observedConfigPath = args[configIndex + 1] ?? '';
        writeFileSync(outputFile, 'interface Env {}\n', 'utf-8');

        return 0;
      },
    });

    expect(status).toBe(0);

    expect(observedConfigPath).toBe(rootConfig);

    expect(existsSync(rootConfig)).toBe(true);

    return;
  });

  return;
});
