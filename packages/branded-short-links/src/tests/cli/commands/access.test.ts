import { spawnSync } from 'node:child_process';
import {
  existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

import {
  afterEach, beforeEach, describe, expect, it,
} from 'vitest';

import {
  addAccessUser,
  buildAddWorkerUrl,
  generateAccessKey,
  getAddWorkerUrl,
  removeAccessUser,
  renderAddWorkerQrCode,
  rotateAccessKey,
} from '../../../cli/commands/access.js';
import { loadConfig } from '../../../cli/commands/config-io.js';
import { generateWranglerToml } from '../../../cli/commands/generate.js';
import { validateConfig } from '../../../cli/commands/validate.js';
import {
  compactAccessKeyPattern,
  memorableAccessKeyPattern,
  qrCodeBlockCharacterPattern,
  randomAccessKeyPattern,
} from '../../../lib/regex.js';
import { configSchema } from '../../../lib/schema.js';

import type {
  Tests_Cli_Commands_Access_AccessCommands_AddsAndNormalizesAnAccessUser_SavedConfig,
  Tests_Cli_Commands_Access_AccessCommands_AddsAndNormalizesAnAccessUser_User,
  Tests_Cli_Commands_Access_AccessCommands_BuildsAPercentEncodedAddWorkerUrl_AddWorkerUrl,
  Tests_Cli_Commands_Access_AccessCommands_ConfigPath,
  Tests_Cli_Commands_Access_AccessCommands_GeneratesAllSupportedKeyFormats_CompactKey,
  Tests_Cli_Commands_Access_AccessCommands_GeneratesAllSupportedKeyFormats_MemorableKey,
  Tests_Cli_Commands_Access_AccessCommands_GeneratesAllSupportedKeyFormats_RandomKey,
  Tests_Cli_Commands_Access_AccessCommands_OsTmpDir,
  Tests_Cli_Commands_Access_AccessCommands_PrintsTheQrCodeFromTheQrSubcommand_CliPath,
  Tests_Cli_Commands_Access_AccessCommands_PrintsTheQrCodeFromTheQrSubcommand_Result,
  Tests_Cli_Commands_Access_AccessCommands_PrintsTheQrCodeFromTheQrSubcommand_User,
  Tests_Cli_Commands_Access_AccessCommands_ReadsTheAddWorkerUrlFromTheConfig_AddWorkerUrl,
  Tests_Cli_Commands_Access_AccessCommands_ReadsTheAddWorkerUrlFromTheConfig_ParsedUrl,
  Tests_Cli_Commands_Access_AccessCommands_ReadsTheAddWorkerUrlFromTheConfig_User,
  Tests_Cli_Commands_Access_AccessCommands_RemovesTheAppAccessSectionWithTheLastUser_SavedConfig,
  Tests_Cli_Commands_Access_AccessCommands_RendersTheAddWorkerQrCode_Lines,
  Tests_Cli_Commands_Access_AccessCommands_RendersTheAddWorkerQrCode_QrCode,
  Tests_Cli_Commands_Access_AccessCommands_RotatesAnAccessKey_InitialUser,
  Tests_Cli_Commands_Access_AccessCommands_RotatesAnAccessKey_RotatedUser,
  Tests_Cli_Commands_Access_AccessCommands_RotatesAnAccessKey_SavedConfig,
  Tests_Cli_Commands_Access_AccessCommands_TempDir,
  Tests_Cli_Commands_Access_AccessCommands_TempDirPath,
  Tests_Cli_Commands_Access_AccessCommands_ValidatesDuplicateUsersAndTheReservedShortcode_ConfigContent,
  Tests_Cli_Commands_Access_AccessCommands_ValidatesDuplicateUsersAndTheReservedShortcode_InvalidConfig,
  Tests_Cli_Commands_Access_AccessCommands_ValidatesDuplicateUsersAndTheReservedShortcode_Result,
  Tests_Cli_Commands_Access_AccessCommands_WritesAppAccessToTheBundledConfig_BundleConfigPath,
  Tests_Cli_Commands_Access_AccessCommands_WritesAppAccessToTheBundledConfig_BundledConfig,
  Tests_Cli_Commands_Access_AccessCommands_WritesAppAccessToTheBundledConfig_Output,
  Tests_Cli_Commands_Access_AccessCommands_WritesAppAccessToTheBundledConfig_OutputPath,
  Tests_Cli_Commands_Access_BaseConfig,
  Tests_Cli_Commands_Access_TsxLoader,
} from '../../../types/tests/cli/commands/access.test.d.ts';

const baseConfig: Tests_Cli_Commands_Access_BaseConfig = {
  settings: {
    worker_name: 'test-worker',
    base_domain: 'bsl.example.com',
    show_response_output: false,
  },
  links: {
    fallback_url: 'https://example.com',
    items: [{
      shortcode: '/docs',
      http_response: 302,
      redirect_url: 'https://docs.example.com',
    }],
  },
  trackers: [],
};

const tsxLoader: Tests_Cli_Commands_Access_TsxLoader = import.meta.resolve('tsx');

describe('access commands', () => {
  let tempDir: Tests_Cli_Commands_Access_AccessCommands_TempDir = undefined;
  let configPath: Tests_Cli_Commands_Access_AccessCommands_ConfigPath = undefined;

  beforeEach(() => {
    const osTmpDir: Tests_Cli_Commands_Access_AccessCommands_OsTmpDir = tmpdir();
    const tempDirPath: Tests_Cli_Commands_Access_AccessCommands_TempDirPath = join(osTmpDir, 'bsl-access-test-');

    tempDir = mkdtempSync(tempDirPath);
    configPath = join(tempDir, 'config.json');

    writeFileSync(configPath, `${JSON.stringify(baseConfig, null, 2)}\n`);

    return;
  });

  afterEach(() => {
    if (tempDir !== undefined && existsSync(tempDir) === true) {
      rmSync(tempDir, { recursive: true });
    }

    return;
  });

  it('generates all supported key formats', () => {
    const memorableKey: Tests_Cli_Commands_Access_AccessCommands_GeneratesAllSupportedKeyFormats_MemorableKey = generateAccessKey('memorable');
    const compactKey: Tests_Cli_Commands_Access_AccessCommands_GeneratesAllSupportedKeyFormats_CompactKey = generateAccessKey('compact');
    const randomKey: Tests_Cli_Commands_Access_AccessCommands_GeneratesAllSupportedKeyFormats_RandomKey = generateAccessKey('random');

    expect(memorableAccessKeyPattern.test(memorableKey)).toBe(true);

    expect(compactAccessKeyPattern.test(compactKey)).toBe(true);

    expect(randomAccessKeyPattern.test(randomKey)).toBe(true);

    return;
  });

  it('adds and normalizes an access user', () => {
    const user: Tests_Cli_Commands_Access_AccessCommands_AddsAndNormalizesAnAccessUser_User = addAccessUser(configPath!, ' Jacky ', 'memorable');
    const savedConfig: Tests_Cli_Commands_Access_AccessCommands_AddsAndNormalizesAnAccessUser_SavedConfig = configSchema.parse(loadConfig(configPath!));

    expect(user['username']).toBe('jacky');

    expect(savedConfig['app_access']).toEqual({ users: [user] });

    return;
  });

  it('rejects duplicate access users', () => {
    addAccessUser(configPath!, 'jacky', 'compact');

    expect(() => addAccessUser(configPath!, 'JACKY', 'random')).toThrow('already exists');

    return;
  });

  it('rotates an access key', () => {
    const initialUser: Tests_Cli_Commands_Access_AccessCommands_RotatesAnAccessKey_InitialUser = addAccessUser(configPath!, 'jacky', 'memorable');
    const rotatedUser: Tests_Cli_Commands_Access_AccessCommands_RotatesAnAccessKey_RotatedUser = rotateAccessKey(configPath!, 'jacky', 'random');
    const savedConfig: Tests_Cli_Commands_Access_AccessCommands_RotatesAnAccessKey_SavedConfig = configSchema.parse(loadConfig(configPath!));

    expect(rotatedUser['access_key']).not.toBe(initialUser['access_key']);

    expect(savedConfig['app_access']).toEqual({ users: [rotatedUser] });

    return;
  });

  it('removes the app access section with the last user', () => {
    addAccessUser(configPath!, 'jacky', 'compact');
    removeAccessUser(configPath!, 'jacky');

    const savedConfig: Tests_Cli_Commands_Access_AccessCommands_RemovesTheAppAccessSectionWithTheLastUser_SavedConfig = configSchema.parse(loadConfig(configPath!));

    expect(savedConfig['app_access']).toBeUndefined();

    return;
  });

  it('writes app access to the bundled config', () => {
    addAccessUser(configPath!, 'jacky', 'compact');

    const outputPath: Tests_Cli_Commands_Access_AccessCommands_WritesAppAccessToTheBundledConfig_OutputPath = join(tempDir!, 'wrangler.toml');

    generateWranglerToml(configPath!, outputPath);

    const output: Tests_Cli_Commands_Access_AccessCommands_WritesAppAccessToTheBundledConfig_Output = readFileSync(outputPath, 'utf-8');
    const bundleConfigPath: Tests_Cli_Commands_Access_AccessCommands_WritesAppAccessToTheBundledConfig_BundleConfigPath = join(tempDir!, '.wrangler', 'branded-short-links', 'config.json');
    const bundledConfig: Tests_Cli_Commands_Access_AccessCommands_WritesAppAccessToTheBundledConfig_BundledConfig = readFileSync(bundleConfigPath, 'utf-8');

    expect(output).not.toContain('APP_ACCESS = ');

    expect(bundledConfig).toContain('"app_access"');

    expect(bundledConfig).toContain('jacky');

    return;
  });

  it('builds a percent-encoded add worker url', () => {
    const addWorkerUrl: Tests_Cli_Commands_Access_AccessCommands_BuildsAPercentEncodedAddWorkerUrl_AddWorkerUrl = buildAddWorkerUrl('go.example.com', 'jane.doe', 'bsl_a+b/c=d&e');

    expect(addWorkerUrl).toBe('bsl://add-worker?url=go.example.com&username=jane.doe&key=bsl_a%2Bb%2Fc%3Dd%26e');

    return;
  });

  it('reads the add worker url from the config', () => {
    const user: Tests_Cli_Commands_Access_AccessCommands_ReadsTheAddWorkerUrlFromTheConfig_User = addAccessUser(configPath!, 'jacky', 'random');
    const addWorkerUrl: Tests_Cli_Commands_Access_AccessCommands_ReadsTheAddWorkerUrlFromTheConfig_AddWorkerUrl = getAddWorkerUrl(configPath!, ' JACKY ');
    const parsedUrl: Tests_Cli_Commands_Access_AccessCommands_ReadsTheAddWorkerUrlFromTheConfig_ParsedUrl = new URL(addWorkerUrl);

    expect(parsedUrl['protocol']).toBe('bsl:');

    expect(parsedUrl['host']).toBe('add-worker');

    expect(parsedUrl['searchParams'].get('url')).toBe('bsl.example.com');

    expect(parsedUrl['searchParams'].get('username')).toBe('jacky');

    expect(parsedUrl['searchParams'].get('key')).toBe(user['access_key']);

    return;
  });

  it('rejects an add worker url for an unknown user', () => {
    expect(() => getAddWorkerUrl(configPath!, 'nobody')).toThrow('not found');

    return;
  });

  it('renders the add worker qr code', () => {
    const qrCode: Tests_Cli_Commands_Access_AccessCommands_RendersTheAddWorkerQrCode_QrCode = renderAddWorkerQrCode('bsl://add-worker?url=go.example.com&username=jane&key=abc');
    const lines: Tests_Cli_Commands_Access_AccessCommands_RendersTheAddWorkerQrCode_Lines = qrCode.split('\n');

    expect(lines['length']).toBeGreaterThan(10);

    expect(qrCode).toMatch(qrCodeBlockCharacterPattern);

    return;
  });

  it('prints the qr code from the qr subcommand', () => {
    const user: Tests_Cli_Commands_Access_AccessCommands_PrintsTheQrCodeFromTheQrSubcommand_User = addAccessUser(configPath!, 'jacky', 'compact');
    const cliPath: Tests_Cli_Commands_Access_AccessCommands_PrintsTheQrCodeFromTheQrSubcommand_CliPath = resolve('src/cli/index.ts');
    const result: Tests_Cli_Commands_Access_AccessCommands_PrintsTheQrCodeFromTheQrSubcommand_Result = spawnSync(process.execPath, [
      '--import',
      tsxLoader,
      cliPath,
      'access',
      'qr',
      user['username'],
    ], {
      cwd: tempDir!,
      encoding: 'utf-8',
      env: {
        ...process.env,
        NO_COLOR: '1',
        FORCE_COLOR: '0',
        XDG_CONFIG_HOME: join(tempDir!, '.xdg-config'),
      },
    });

    expect(result['status']).toBe(0);

    expect(result['stdout']).toContain('Scan with the Branded Short Links app, or the Camera app.');

    expect(result['stdout']).toMatch(qrCodeBlockCharacterPattern);

    expect(result['stdout']).toContain('bsl://add-worker?url=bsl.example.com&username=jacky&key=');

    return;
  });

  it('validates duplicate users and the reserved shortcode', () => {
    const invalidConfig: Tests_Cli_Commands_Access_AccessCommands_ValidatesDuplicateUsersAndTheReservedShortcode_InvalidConfig = {
      ...baseConfig,
      links: {
        items: [{
          shortcode: '/__bsl/links',
          http_response: 302,
          redirect_url: 'https://example.com/private',
        }],
      },
      app_access: {
        users: [
          {
            username: 'jacky',
            access_key: 'alpha-bravo-charlie-delta-echo',
          },
          {
            username: 'jacky',
            access_key: 'FGH1-JKM2-NPQ3-RST4-VWX5',
          },
        ],
      },
    };
    const configContent: Tests_Cli_Commands_Access_AccessCommands_ValidatesDuplicateUsersAndTheReservedShortcode_ConfigContent = JSON.stringify(invalidConfig, null, 2);

    writeFileSync(configPath!, configContent);

    const result: Tests_Cli_Commands_Access_AccessCommands_ValidatesDuplicateUsersAndTheReservedShortcode_Result = validateConfig(configPath!);

    expect(result['valid']).toBe(false);

    expect(result['errors']).toContain('Shortcode "/__bsl/links" is reserved for app access.');

    expect(result['errors']).toContain('Duplicate app access username "jacky" found.');

    return;
  });

  return;
});
