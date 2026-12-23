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
import { generateWranglerToml, getRateLimitNamespaceId, getWranglerTomlPath } from '../../../cli/commands/generate.js';
import { getMigrationsDir, getWorkerEntryPath } from '../../../lib/package-runtime.js';
import { configSchema } from '../../../lib/schema.js';

import type {
  Tests_Cli_Commands_Generate_GenerateWranglerToml_ConfigContent,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_ConfigPath,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_FileEndsWithNewline_EndsWithNewline,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_FileEndsWithNewline_Output,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_KeepsWorkersDevOffWhenABaseDomainIsSet_Output,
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
  Tests_Cli_Commands_Generate_GenerateWranglerToml_TurnsOnWorkersDevAndWritesNoRoutesWithoutABaseDomain_Output,
  Tests_Cli_Commands_Generate_GenerateWranglerToml_TurnsOnWorkersDevAndWritesNoRoutesWithoutABaseDomain_WorkersDevConfig,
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
  Tests_Cli_Commands_Generate_GenerateWranglerTomlInDatabaseMode_AddsTheFailedSignInRateLimitWithANamespaceForThisWorker_NamespaceId,
  Tests_Cli_Commands_Generate_GenerateWranglerTomlInDatabaseMode_AddsTheFailedSignInRateLimitWithANamespaceForThisWorker_Output,
  Tests_Cli_Commands_Generate_GenerateWranglerTomlInDatabaseMode_BindsBothDatabasesWithTheirMigrationsAndAddsADailyCron_Output,
  Tests_Cli_Commands_Generate_GenerateWranglerTomlInDatabaseMode_BundlesOnlyTheSettingsAndNotifiers_BundledConfig,
  Tests_Cli_Commands_Generate_GenerateWranglerTomlInDatabaseMode_ConfigPath,
  Tests_Cli_Commands_Generate_GenerateWranglerTomlInDatabaseMode_DatabaseConfig,
  Tests_Cli_Commands_Generate_GenerateWranglerTomlInDatabaseMode_NeverBundlesTheTerminalAccessKey_BundledText,
  Tests_Cli_Commands_Generate_GenerateWranglerTomlInDatabaseMode_NeverBundlesTheTerminalAccessKey_ConfigWithCliAccess,
  Tests_Cli_Commands_Generate_GenerateWranglerTomlInDatabaseMode_NeverBundlesTheTerminalAccessKey_TomlText,
  Tests_Cli_Commands_Generate_GenerateWranglerTomlInDatabaseMode_RefusesDatabaseModeWithoutTheDatabaseIds_TomlPath,
  Tests_Cli_Commands_Generate_GenerateWranglerTomlInDatabaseMode_TempDir,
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

  it('turns on workers.dev and writes no routes without a base domain', () => {
    const workersDevConfig: Tests_Cli_Commands_Generate_GenerateWranglerToml_TurnsOnWorkersDevAndWritesNoRoutesWithoutABaseDomain_WorkersDevConfig = {
      ...validConfig,
      settings: {
        worker_name: validConfig['settings']['worker_name'],
        show_response_output: validConfig['settings']['show_response_output'],
      },
    };

    writeFileSync(configPath!, JSON.stringify(workersDevConfig, null, 2));

    generateWranglerToml(configPath!, outputPath);

    const output: Tests_Cli_Commands_Generate_GenerateWranglerToml_TurnsOnWorkersDevAndWritesNoRoutesWithoutABaseDomain_Output = readFileSync(outputPath!, 'utf-8');

    expect(output).toContain('workers_dev = true');

    expect(output).not.toContain('routes = [');

    expect(output).not.toContain('custom_domain');

    expect(output).not.toContain('preview_urls');

    return;
  });

  it('keeps workers.dev off when a base domain is set', () => {
    generateWranglerToml(configPath!, outputPath);

    const output: Tests_Cli_Commands_Generate_GenerateWranglerToml_KeepsWorkersDevOffWhenABaseDomainIsSet_Output = readFileSync(outputPath!, 'utf-8');

    // A custom-domain Worker loses its workers.dev address on the next deploy.
    expect(output).toContain('workers_dev = false');

    expect(output).not.toContain('preview_urls');

    expect(output).not.toContain('workers_dev = true');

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

describe('generateWranglerToml in database mode', () => {
  let tempDir: Tests_Cli_Commands_Generate_GenerateWranglerTomlInDatabaseMode_TempDir = undefined;
  let configPath: Tests_Cli_Commands_Generate_GenerateWranglerTomlInDatabaseMode_ConfigPath = undefined;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'bsl-test-'));
    configPath = join(tempDir, 'config.json');

    const databaseConfig: Tests_Cli_Commands_Generate_GenerateWranglerTomlInDatabaseMode_DatabaseConfig = {
      notifiers: [],
      settings: {
        worker_name: 'test-worker',
        base_domain: 'bsl.example.com',
        show_response_output: false,
        mode: 'database',
      },
    };

    writeFileSync(configPath, JSON.stringify(databaseConfig, null, 2));

    return;
  });

  afterEach(() => {
    if (tempDir !== undefined && existsSync(tempDir) === true) {
      rmSync(tempDir, { recursive: true });
    }

    return;
  });

  it('binds both databases with their migrations and adds a daily cron', () => {
    generateWranglerToml(configPath!, undefined, 'account-1', {
      contentId: 'content-id',
      authId: 'auth-id',
    });

    const output: Tests_Cli_Commands_Generate_GenerateWranglerTomlInDatabaseMode_BindsBothDatabasesWithTheirMigrationsAndAddsADailyCron_Output = readFileSync(join(tempDir!, 'wrangler.toml'), 'utf-8');

    expect(output).toContain([
      'binding = "BSL_DB"',
      'database_name = "test-worker-db"',
      'database_id = "content-id"',
    ].join('\n'));

    expect(output).toContain([
      'binding = "BSL_AUTH_DB"',
      'database_name = "test-worker-auth"',
      'database_id = "auth-id"',
    ].join('\n'));

    expect(output).toContain(`migrations_dir = ${JSON.stringify(getMigrationsDir('content'))}`);

    expect(output).toContain(`migrations_dir = ${JSON.stringify(getMigrationsDir('auth'))}`);

    expect(output).toContain([
      '[triggers]',
      'crons = ["0 3 * * *"]',
    ].join('\n'));

    return;
  });

  it('adds the failed sign-in rate limit with a namespace for this Worker', () => {
    generateWranglerToml(configPath!, undefined, 'account-1', {
      contentId: 'content-id',
      authId: 'auth-id',
    });

    const output: Tests_Cli_Commands_Generate_GenerateWranglerTomlInDatabaseMode_AddsTheFailedSignInRateLimitWithANamespaceForThisWorker_Output = readFileSync(join(tempDir!, 'wrangler.toml'), 'utf-8');
    const namespaceId: Tests_Cli_Commands_Generate_GenerateWranglerTomlInDatabaseMode_AddsTheFailedSignInRateLimitWithANamespaceForThisWorker_NamespaceId = getRateLimitNamespaceId('test-worker');

    expect(Number(namespaceId)).toBeGreaterThan(0);

    expect(String(Number(namespaceId))).toBe(namespaceId);

    expect(getRateLimitNamespaceId('other-worker')).not.toBe(namespaceId);

    expect(output).toContain([
      '[[ratelimits]]',
      'name = "BSL_SIGN_IN_RATE_LIMIT"',
      `namespace_id = "${namespaceId}"`,
      'simple = { limit = 10, period = 60 }',
    ].join('\n'));

    return;
  });

  it('bundles only the settings and notifiers', () => {
    generateWranglerToml(configPath!, undefined, 'account-1', {
      contentId: 'content-id',
      authId: 'auth-id',
    });

    const bundledConfig: Tests_Cli_Commands_Generate_GenerateWranglerTomlInDatabaseMode_BundlesOnlyTheSettingsAndNotifiers_BundledConfig = JSON.parse(readFileSync(join(tempDir!, '.wrangler', 'branded-short-links', 'config.json'), 'utf-8'));

    expect(Object.keys(bundledConfig).sort()).toEqual([
      'notifiers',
      'settings',
    ]);

    return;
  });

  it('never bundles the terminal access key', () => {
    const configWithCliAccess: Tests_Cli_Commands_Generate_GenerateWranglerTomlInDatabaseMode_NeverBundlesTheTerminalAccessKey_ConfigWithCliAccess = {
      ...JSON.parse(readFileSync(configPath!, 'utf-8')),
      cli_access: {
        name: 'build-box',
        key: 'bsl_terminalKeyNeverBundled0123456789abcdefghij',
      },
    };

    writeFileSync(configPath!, JSON.stringify(configWithCliAccess, null, 2));

    generateWranglerToml(configPath!, undefined, 'account-1', {
      contentId: 'content-id',
      authId: 'auth-id',
    });

    const bundledText: Tests_Cli_Commands_Generate_GenerateWranglerTomlInDatabaseMode_NeverBundlesTheTerminalAccessKey_BundledText = readFileSync(join(tempDir!, '.wrangler', 'branded-short-links', 'config.json'), 'utf-8');
    const tomlText: Tests_Cli_Commands_Generate_GenerateWranglerTomlInDatabaseMode_NeverBundlesTheTerminalAccessKey_TomlText = readFileSync(join(tempDir!, 'wrangler.toml'), 'utf-8');

    expect(Object.keys(JSON.parse(bundledText)).sort()).toEqual([
      'notifiers',
      'settings',
    ]);

    expect(bundledText).not.toContain('cli_access');

    expect(bundledText).not.toContain('bsl_terminalKeyNeverBundled0123456789abcdefghij');

    expect(tomlText).not.toContain('bsl_terminalKeyNeverBundled0123456789abcdefghij');

    return;
  });

  it('refuses database mode without the database ids', () => {
    const tomlPath: Tests_Cli_Commands_Generate_GenerateWranglerTomlInDatabaseMode_RefusesDatabaseModeWithoutTheDatabaseIds_TomlPath = join(tempDir!, 'wrangler.toml');

    expect(() => generateWranglerToml(configPath!, tomlPath)).toThrow('Database mode needs its two databases. Run "npx branded-short-links database enable" or "npx branded-short-links deploy".');

    expect(existsSync(tomlPath)).toBe(false);

    return;
  });

  return;
});
