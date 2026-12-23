import { spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

import { trimLineEnds } from './line-endings.mjs';
import { PATTERN_GLOBAL_PROPS_INTERFACE } from './regex.mjs';

/**
 * Lib - Wrangler Types - Fallback Compatibility Date.
 *
 * Default compatibility date used when the local workerd runtime date cannot
 * be resolved dynamically.
 *
 * @since UNRELEASED
 */
const FALLBACK_COMPATIBILITY_DATE = '2026-10-12';

/**
 * Lib - Wrangler Types - Get Compatibility Date.
 *
 * Resolves the compatibility date supported by the installed workerd runtime
 * through Wrangler's miniflare dependency so generated fallback configs stay
 * within the local runtime's supported range.
 *
 * @param {string} packageDir - Package dir.
 *
 * @returns {string}
 *
 * @since UNRELEASED
 */
export function getCompatibilityDate(packageDir) {
  try {
    const wranglerEntry = createRequire(resolve(packageDir, 'package.json')).resolve('wrangler');
    const miniflareEntry = createRequire(wranglerEntry).resolve('miniflare');
    const runtimeDate = createRequire(miniflareEntry)('workerd')['compatibilityDate'];

    if (typeof runtimeDate === 'string' && runtimeDate.length > 0) {
      return runtimeDate;
    }
  } catch {
    // Fall back to the pinned compatibility date when workerd cannot be inspected.
  }

  return FALLBACK_COMPATIBILITY_DATE;
}

/**
 * Lib - Wrangler Types - Build Fallback Wrangler Config.
 *
 * Builds a minimal valid wrangler.toml declaring all placeholder Worker
 * bindings so CI can generate complete runtime and Env types when no local
 * wrangler.toml exists.
 *
 * @param {string} compatibilityDate - Compatibility date.
 *
 * @returns {string}
 *
 * @since UNRELEASED
 */
export function buildFallbackWranglerConfig(compatibilityDate) {
  return [
    'name = "branded-short-links"',
    `compatibility_date = "${compatibilityDate}"`,
    '',
    '[[send_email]]',
    'name = "BRANDED_SHORT_LINKS_EMAIL"',
    '',
    '[[d1_databases]]',
    'binding = "BSL_DB"',
    'database_name = "branded-short-links-db"',
    'database_id = "00000000-0000-0000-0000-000000000000"',
    '',
    '[[d1_databases]]',
    'binding = "BSL_AUTH_DB"',
    'database_name = "branded-short-links-auth"',
    'database_id = "00000000-0000-0000-0000-000000000000"',
    '',
    '[[ratelimits]]',
    'name = "BSL_SIGN_IN_RATE_LIMIT"',
    'namespace_id = "1"',
    'simple = { limit = 10, period = 60 }',
    '',
    '[vars]',
    'BSL_TOKEN_PEPPER = ""',
    '',
  ].join('\n');
}

/**
 * Lib - Wrangler Types - Resolve Wrangler Config Path.
 *
 * Checks the package-local wrangler.toml first, then the monorepo-root
 * wrangler.toml, returning undefined when neither exists.
 *
 * @param {string} localConfig - Local config.
 * @param {string} rootConfig  - Root config.
 *
 * @returns {string | undefined}
 *
 * @since UNRELEASED
 */
export function resolveWranglerConfigPath(localConfig, rootConfig) {
  if (existsSync(localConfig) === true) {
    return localConfig;
  }

  if (existsSync(rootConfig) === true) {
    return rootConfig;
  }

  return undefined;
}

/**
 * Lib - Wrangler Types - Post Process Wrangler Types.
 *
 * Strips Wrangler's GlobalProps interface (which references gitignored build
 * output) and trims trailing whitespace from generated comments.
 *
 * @param {string} content - Content.
 *
 * @returns {string}
 *
 * @since UNRELEASED
 */
export function postProcessWranglerTypes(content) {
  const withoutGlobalProps = content.replace(new RegExp(PATTERN_GLOBAL_PROPS_INTERFACE, 's'), '');

  return trimLineEnds(withoutGlobalProps);
}

/**
 * Lib - Wrangler Types - Run Generate Wrangler Types.
 *
 * Generates worker-configuration.d.ts using an existing wrangler.toml when
 * present, or a temporary fallback wrangler.toml in os.tmpdir() when absent
 * (such as CI), always cleaning up the temporary directory in finally.
 *
 * @param {{ compatibilityDate?: string; localConfig: string; outputFile: string; packageDir: string; rootConfig: string; runWrangler?: (args: string[], cwd: string) => number }} options - Options.
 *
 * @returns {number}
 *
 * @since UNRELEASED
 */
export function runGenerateWranglerTypes(options) {
  const compatibilityDate = options['compatibilityDate'];
  const localConfig = options['localConfig'];
  const outputFile = options['outputFile'];
  const packageDir = options['packageDir'];
  const rootConfig = options['rootConfig'];
  const runWrangler = options['runWrangler'];

  let wranglerConfig = resolveWranglerConfigPath(localConfig, rootConfig);

  /**
   * Lib - Wrangler Types - Run Generate Wrangler Types - Temp Dir.
   *
   * Temporary directory created when synthesizing a fallback wrangler.toml in
   * CI so it can always be removed in the finally block.
   *
   * @type {string | undefined}
   */
  let tempDir = undefined;

  try {
    if (wranglerConfig === undefined) {
      tempDir = mkdtempSync(join(tmpdir(), 'bsl-wrangler-types-'));
      wranglerConfig = join(tempDir, 'wrangler.toml');

      const resolvedDate = compatibilityDate ?? getCompatibilityDate(packageDir);

      writeFileSync(wranglerConfig, buildFallbackWranglerConfig(resolvedDate), 'utf-8');

      process.stdout.write('generate-wrangler-types: wrangler.toml not found. Generating worker-configuration.d.ts from temporary CI fallback config ...\n');
    } else {
      process.stdout.write('generate-wrangler-types: Regenerating worker-configuration.d.ts from wrangler.toml ...\n');
    }

    const wranglerArgs = [
      'types',
      '--config',
      wranglerConfig,
      '--strict-vars=false',
      outputFile,
    ];

    // Wrangler loads a .env from its working folder, so it runs beside the wrangler.toml it uses.
    const wranglerCwd = dirname(wranglerConfig);

    let exitStatus = 0;

    if (runWrangler !== undefined) {
      exitStatus = runWrangler(wranglerArgs, wranglerCwd);
    } else {
      const wranglerPath = createRequire(resolve(packageDir, 'package.json')).resolve('wrangler');
      const result = spawnSync(process.execPath, [
        wranglerPath,
        ...wranglerArgs,
      ], {
        cwd: wranglerCwd,
        stdio: 'inherit',
      });

      exitStatus = result['status'] ?? 1;
    }

    if (exitStatus !== 0) {
      return exitStatus;
    }

    const rawContent = readFileSync(outputFile, 'utf-8');
    const withoutGlobalProps = rawContent.replace(new RegExp(PATTERN_GLOBAL_PROPS_INTERFACE, 's'), '');
    const processed = postProcessWranglerTypes(rawContent);

    if (processed !== rawContent) {
      writeFileSync(outputFile, processed, 'utf-8');
    }

    if (withoutGlobalProps !== rawContent) {
      process.stdout.write('generate-wrangler-types: Stripped GlobalProps interface (references build output).\n');
    }

    if (processed !== withoutGlobalProps) {
      process.stdout.write('generate-wrangler-types: Stripped trailing whitespace.\n');
    }

    process.stdout.write('generate-wrangler-types: Done.\n');

    return 0;
  } finally {
    if (tempDir !== undefined) {
      rmSync(tempDir, {
        force: true,
        recursive: true,
      });
    }
  }
}
