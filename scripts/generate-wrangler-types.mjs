import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { runGenerateWranglerTypes } from './lib/wrangler-types.mjs';

/**
 * Generate Wrangler Types - Project Root.
 *
 * Absolute path to the repository root, resolved one level up from this script's
 * own directory so every other path below anchors to a stable location.
 *
 * @since 2.0.0
 */
const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/**
 * Generate Wrangler Types - Package Dir.
 *
 * Absolute path to the worker package directory, used as the working directory
 * for the wrangler types invocation.
 *
 * @since 2.0.0
 */
const packageDir = resolve(projectRoot, 'packages', 'branded-short-links');

/**
 * Generate Wrangler Types - Local Config.
 *
 * Candidate path for a workspace-local gitignored wrangler.toml file.
 * Checked before the monorepo root so package settings take precedence.
 *
 * @since UNRELEASED
 */
const localConfig = resolve(packageDir, 'wrangler.toml');

/**
 * Generate Wrangler Types - Root Config.
 *
 * Candidate path for a monorepo-root gitignored wrangler.toml file.
 * Used as a fallback when no workspace-local wrangler.toml is present.
 *
 * @since 2.0.0
 */
const rootConfig = resolve(projectRoot, 'wrangler.toml');

/**
 * Generate Wrangler Types - Output File.
 *
 * Absolute path to the generated worker-configuration.d.ts declaration file that
 * this script produces and post-processes.
 *
 * @since 2.0.0
 */
const outputFile = resolve(packageDir, 'worker-configuration.d.ts');

/**
 * Generate Wrangler Types - Exit Code.
 *
 * Runs Wrangler type generation against an existing wrangler.toml or a temporary
 * fallback config in CI, propagating any non-zero exit status to the caller.
 *
 * @since UNRELEASED
 */
const exitCode = runGenerateWranglerTypes({
  localConfig,
  outputFile,
  packageDir,
  rootConfig,
});

if (exitCode !== 0) {
  process.exitCode = exitCode;
}
