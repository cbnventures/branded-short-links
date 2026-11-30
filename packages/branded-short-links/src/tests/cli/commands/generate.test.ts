import {
  copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import {
  join, relative, resolve, sep,
} from 'node:path';

import {
  afterEach, beforeEach, describe, expect, it,
} from 'vitest';

import { loadConfig } from '../../../cli/commands/config-io.js';
import { generateWranglerToml, getWranglerTomlPath } from '../../../cli/commands/generate.js';
import { getWorkerEntryPath } from '../../../lib/package-runtime.js';
import { configSchema } from '../../../lib/schema.js';

import type {
  Tests_Cli_Commands_Generate_GenerateWranglerToml_ConfigContent,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_ConfigPath,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_FileEndsWithNewline_EndsWithNewline,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_FileEndsWithNewline_Output,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_OsTmpDir,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_OutputContainsNameBrandedShortLinks_Output,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_OutputIsWrittenToSpecifiedPath_CustomPath,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_OutputIsWrittenToSpecifiedPath_CustomPathExists,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_OutputIsWrittenToSpecifiedPath_Output,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_OutputPath,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_PointsMainAtTheBundledEntryAndWritesNoVars_BundleEntryPath,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_PointsMainAtTheBundledEntryAndWritesNoVars_Output,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_ResolvesTheWorkerImportFromASymlinkedConfigFolder_BundleDir,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_ResolvesTheWorkerImportFromASymlinkedConfigFolder_EntryLines,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_ResolvesTheWorkerImportFromASymlinkedConfigFolder_ImportPath,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_ResolvesTheWorkerImportFromASymlinkedConfigFolder_LinkedDir,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_ResolvesTheWorkerImportFromASymlinkedConfigFolder_RealDir,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_RoutesIncludeBaseDomainButNotWwwBaseDomainForSubdomain_Output,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_RoutesIncludeWwwBaseDomainForRootDomain_Output,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_RoutesIncludeWwwBaseDomainForRootDomain_RootConfigContent,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_RoutesIncludeWwwBaseDomainForRootDomain_RootDomainConfig,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_TempDir,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_TempDirPath,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_ValidConfig,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesEmailBindingForEmailNotifiers_EmailConfig,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesEmailBindingForEmailNotifiers_EmailConfigContent,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesEmailBindingForEmailNotifiers_Output,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesNextToTheConfigFileByDefault_BundleEntryPath,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesNextToTheConfigFileByDefault_WranglerTomlPath,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesTheConfigAndAnEntryThatImportsTheWorker_BundleConfigPath,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesTheConfigAndAnEntryThatImportsTheWorker_BundledConfig,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesTheConfigAndAnEntryThatImportsTheWorker_BundleDir,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesTheConfigAndAnEntryThatImportsTheWorker_BundleEntryPath,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesTheConfigAndAnEntryThatImportsTheWorker_Entry,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesTheConfigAndAnEntryThatImportsTheWorker_ExpectedConfig,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesTheConfigAndAnEntryThatImportsTheWorker_ExpectedImport,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesTheConfigAndAnEntryThatImportsTheWorker_WorkerEntryPath,
} from '../../../types/tests/cli/commands/generate.test.d.ts';

describe('generateWranglerToml', () => {
  let tempDir: Tests_Cli_Commands_Generate_GenerateWranglerToml_TempDir = undefined;
  let configPath: Tests_Cli_Commands_Generate_GenerateWranglerToml_ConfigPath = undefined;
  let outputPath: Tests_Cli_Commands_Generate_GenerateWranglerToml_OutputPath = undefined;

  const validConfig: Tests_Cli_Commands_Generate_GenerateWranglerToml_ValidConfig = {
    links: {
      fallback_url: 'https://example.com',
      items: [{
        shortcode: '/gh',
        http_response: 302,
        redirect_url: 'https://github.com/example',
      }],
    },
    trackers: [{
      type: 'ga4' as const,
      name: 'ga4-tracker',
      measurement_id: 'G-XXXXXXXXXX',
      api_secret: 'secret123',
    }],
    settings: {
      worker_name: 'test-worker',
      base_domain: 'bsl.example.com',
      show_response_output: false,
    },
  };

  beforeEach(() => {
    const osTmpDir: Tests_Cli_Commands_Generate_GenerateWranglerToml_OsTmpDir = tmpdir();
    const tempDirPath: Tests_Cli_Commands_Generate_GenerateWranglerToml_TempDirPath = join(osTmpDir, 'bsl-test-');

    tempDir = mkdtempSync(tempDirPath);
    configPath = join(tempDir, 'config.json');
    outputPath = join(tempDir, 'wrangler.toml');

    const configContent: Tests_Cli_Commands_Generate_GenerateWranglerToml_ConfigContent = JSON.stringify(validConfig, null, 2);

    writeFileSync(configPath, configContent);

    return;
  });

  afterEach(() => {
    if (tempDir !== undefined && existsSync(tempDir) === true) {
      rmSync(tempDir, { recursive: true });
    }

    return;
  });

  it('output contains name = "branded-short-links"', () => {
    generateWranglerToml(configPath!, outputPath);

    const output: Tests_Cli_Commands_Generate_GenerateWranglerToml_OutputContainsNameBrandedShortLinks_Output = readFileSync(outputPath!, 'utf-8');

    expect(output).toContain('name = "test-worker"');

    return;
  });

  it('points main at the bundled entry and writes no vars', () => {
    generateWranglerToml(configPath!, outputPath);

    const output: Tests_Cli_Commands_Generate_GenerateWranglerToml_PointsMainAtTheBundledEntryAndWritesNoVars_Output = readFileSync(outputPath!, 'utf-8');
    const bundleEntryPath: Tests_Cli_Commands_Generate_GenerateWranglerToml_PointsMainAtTheBundledEntryAndWritesNoVars_BundleEntryPath = join(tempDir!, '.wrangler', 'branded-short-links', 'worker.js');

    expect(output).toContain('main = ".wrangler/branded-short-links/worker.js"');

    expect(existsSync(bundleEntryPath)).toBe(true);

    expect(output).not.toContain('[vars]');

    return;
  });

  it('writes the config and an entry that imports the worker', () => {
    generateWranglerToml(configPath!, outputPath);

    const bundleDir: Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesTheConfigAndAnEntryThatImportsTheWorker_BundleDir = join(tempDir!, '.wrangler', 'branded-short-links');
    const bundleConfigPath: Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesTheConfigAndAnEntryThatImportsTheWorker_BundleConfigPath = join(bundleDir, 'config.json');
    const bundleEntryPath: Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesTheConfigAndAnEntryThatImportsTheWorker_BundleEntryPath = join(bundleDir, 'worker.js');
    const bundledConfig: Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesTheConfigAndAnEntryThatImportsTheWorker_BundledConfig = JSON.parse(readFileSync(bundleConfigPath, 'utf-8'));
    const expectedConfig: Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesTheConfigAndAnEntryThatImportsTheWorker_ExpectedConfig = configSchema.parse(loadConfig(configPath!));
    const entry: Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesTheConfigAndAnEntryThatImportsTheWorker_Entry = readFileSync(bundleEntryPath, 'utf-8');
    const workerEntryPath: Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesTheConfigAndAnEntryThatImportsTheWorker_WorkerEntryPath = realpathSync(getWorkerEntryPath());
    const expectedImport: Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesTheConfigAndAnEntryThatImportsTheWorker_ExpectedImport = relative(realpathSync(bundleDir), workerEntryPath).split(sep).join('/');

    expect(bundledConfig).toEqual(expectedConfig);

    expect(entry).toContain(`import { createWorker } from "${expectedImport}";`);

    expect(entry).toContain('import config from "./config.json";');

    expect(entry).toContain('export default createWorker(config);');

    return;
  });

  it('routes include base_domain but not www.base_domain for subdomain', () => {
    generateWranglerToml(configPath!, outputPath);

    const output: Tests_Cli_Commands_Generate_GenerateWranglerToml_RoutesIncludeBaseDomainButNotWwwBaseDomainForSubdomain_Output = readFileSync(outputPath!, 'utf-8');

    expect(output).toContain('{ pattern = "bsl.example.com", custom_domain = true }');

    expect(output).not.toContain('{ pattern = "www.bsl.example.com", custom_domain = true }');

    return;
  });

  it('routes include www.base_domain for root domain', () => {
    const rootDomainConfig: Tests_Cli_Commands_Generate_GenerateWranglerToml_RoutesIncludeWwwBaseDomainForRootDomain_RootDomainConfig = {
      ...validConfig,
      settings: {
        ...validConfig['settings'],
        base_domain: 'example.com',
      },
    };
    const rootConfigContent: Tests_Cli_Commands_Generate_GenerateWranglerToml_RoutesIncludeWwwBaseDomainForRootDomain_RootConfigContent = JSON.stringify(rootDomainConfig, null, 2);

    writeFileSync(configPath!, rootConfigContent);

    generateWranglerToml(configPath!, outputPath);

    const output: Tests_Cli_Commands_Generate_GenerateWranglerToml_RoutesIncludeWwwBaseDomainForRootDomain_Output = readFileSync(outputPath!, 'utf-8');

    expect(output).toContain('{ pattern = "example.com", custom_domain = true }');

    expect(output).toContain('{ pattern = "www.example.com", custom_domain = true }');

    return;
  });

  it('output is written to specified path', () => {
    const customPath: Tests_Cli_Commands_Generate_GenerateWranglerToml_OutputIsWrittenToSpecifiedPath_CustomPath = join(tempDir!, 'custom-wrangler.toml');

    generateWranglerToml(configPath!, customPath);

    const customPathExists: Tests_Cli_Commands_Generate_GenerateWranglerToml_OutputIsWrittenToSpecifiedPath_CustomPathExists = existsSync(customPath);

    expect(customPathExists).toBe(true);

    const output: Tests_Cli_Commands_Generate_GenerateWranglerToml_OutputIsWrittenToSpecifiedPath_Output = readFileSync(customPath, 'utf-8');

    expect(output).toContain('name = "test-worker"');

    return;
  });

  it('writes email binding for email notifiers', () => {
    const emailConfig: Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesEmailBindingForEmailNotifiers_EmailConfig = {
      ...validConfig,
      notifiers: [{
        type: 'email',
        name: 'operations-email',
        from: 'alerts@example.com',
        to: 'owner@example.net',
      }],
    };
    const emailConfigContent: Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesEmailBindingForEmailNotifiers_EmailConfigContent = JSON.stringify(emailConfig, null, 2);

    writeFileSync(configPath!, emailConfigContent);

    generateWranglerToml(configPath!, outputPath);

    const output: Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesEmailBindingForEmailNotifiers_Output = readFileSync(outputPath!, 'utf-8');

    expect(output).toContain('[[send_email]]');

    expect(output).toContain('name = "BRANDED_SHORT_LINKS_EMAIL"');

    expect(output).toContain('allowed_destination_addresses = ["owner@example.net"]');

    return;
  });

  it('writes next to the config file by default', () => {
    generateWranglerToml(configPath!);

    const wranglerTomlPath: Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesNextToTheConfigFileByDefault_WranglerTomlPath = getWranglerTomlPath(configPath!);
    const bundleEntryPath: Tests_Cli_Commands_Generate_GenerateWranglerToml_WritesNextToTheConfigFileByDefault_BundleEntryPath = join(tempDir!, '.wrangler', 'branded-short-links', 'worker.js');

    expect(wranglerTomlPath).toBe(join(tempDir!, 'wrangler.toml'));

    expect(existsSync(wranglerTomlPath)).toBe(true);

    expect(existsSync(bundleEntryPath)).toBe(true);

    return;
  });

  it('resolves the worker import from a symlinked config folder', () => {
    const realDir: Tests_Cli_Commands_Generate_GenerateWranglerToml_ResolvesTheWorkerImportFromASymlinkedConfigFolder_RealDir = join(tempDir!, 'real', 'nested');
    const linkedDir: Tests_Cli_Commands_Generate_GenerateWranglerToml_ResolvesTheWorkerImportFromASymlinkedConfigFolder_LinkedDir = join(tempDir!, 'linked');

    mkdirSync(realDir, { recursive: true });

    symlinkSync(realDir, linkedDir, 'junction');

    copyFileSync(configPath!, join(linkedDir, 'config.json'));

    generateWranglerToml(join(linkedDir, 'config.json'));

    const bundleDir: Tests_Cli_Commands_Generate_GenerateWranglerToml_ResolvesTheWorkerImportFromASymlinkedConfigFolder_BundleDir = realpathSync(join(linkedDir, '.wrangler', 'branded-short-links'));
    const entryLines: Tests_Cli_Commands_Generate_GenerateWranglerToml_ResolvesTheWorkerImportFromASymlinkedConfigFolder_EntryLines = readFileSync(join(bundleDir, 'worker.js'), 'utf-8').split('\n');
    const importPath: Tests_Cli_Commands_Generate_GenerateWranglerToml_ResolvesTheWorkerImportFromASymlinkedConfigFolder_ImportPath = (entryLines[1] ?? '').split('"')[1] ?? '';

    expect(existsSync(resolve(bundleDir, importPath))).toBe(true);

    return;
  });

  it('file ends with newline', () => {
    generateWranglerToml(configPath!, outputPath);

    const output: Tests_Cli_Commands_Generate_GenerateWranglerToml_FileEndsWithNewline_Output = readFileSync(outputPath!, 'utf-8');
    const endsWithNewline: Tests_Cli_Commands_Generate_GenerateWranglerToml_FileEndsWithNewline_EndsWithNewline = output.endsWith('\n');

    expect(endsWithNewline).toBe(true);

    return;
  });

  return;
});
