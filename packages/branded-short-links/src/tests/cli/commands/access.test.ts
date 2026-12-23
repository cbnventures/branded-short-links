import { spawnSync } from 'node:child_process';
import {
  existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

import { Logger } from '@cbnventures/nova/toolkit';
import chalk from 'chalk';
import {
  afterEach, beforeEach, describe, expect, it, vi,
} from 'vitest';

import {
  addAccessUser,
  buildAddWorkerUrl,
  checkAccessKeyFormat,
  generateAccessKey,
  getAddWorkerUrl,
  listAccessUsers,
  removeAccessUser,
  renderAddWorkerQrCode,
  rotateAccessKey,
} from '../../../cli/commands/access.js';
import { loadConfig } from '../../../cli/commands/config-io.js';
import { generateWranglerToml } from '../../../cli/commands/generate.js';
import { printAccessTokenList } from '../../../cli/commands/key-output.js';
import { validateConfig } from '../../../cli/commands/validate.js';
import { Runner as CloudflareClient } from '../../../lib/cloudflare.js';
import {
  qrCodeBlockCharacterPattern,
  randomAccessKeyPattern,
} from '../../../lib/regex.js';
import { configSchema } from '../../../lib/schema.js';

import type {
  Tests_Cli_Commands_Access_AccessCommands_AcceptsTheRandomFormatSilentlyAndRefusesTheShortFormats_RemovedMessage,
  Tests_Cli_Commands_Access_AccessCommands_AddsAndNormalizesAnAccessUser_SavedConfig,
  Tests_Cli_Commands_Access_AccessCommands_AddsAndNormalizesAnAccessUser_User,
  Tests_Cli_Commands_Access_AccessCommands_BuildsAPercentEncodedAddWorkerUrl_AddWorkerUrl,
  Tests_Cli_Commands_Access_AccessCommands_ConfigPath,
  Tests_Cli_Commands_Access_AccessCommands_GeneratesOnlyBslKeys_FirstKey,
  Tests_Cli_Commands_Access_AccessCommands_GeneratesOnlyBslKeys_SecondKey,
  Tests_Cli_Commands_Access_AccessCommands_ListsEachUserWithTheLast4CharactersOfItsKeyAndNeverTheKey_Jacky,
  Tests_Cli_Commands_Access_AccessCommands_ListsEachUserWithTheLast4CharactersOfItsKeyAndNeverTheKey_Result,
  Tests_Cli_Commands_Access_AccessCommands_ListsEachUserWithTheLast4CharactersOfItsKeyAndNeverTheKey_SavedConfig,
  Tests_Cli_Commands_Access_AccessCommands_ListsEachUserWithTheLast4CharactersOfItsKeyAndNeverTheKey_Zoe,
  Tests_Cli_Commands_Access_AccessCommands_OsTmpDir,
  Tests_Cli_Commands_Access_AccessCommands_PointsTheAddWorkerUrlAtTheWorkersDevHostWithoutABaseDomain_AddWorkerUrl,
  Tests_Cli_Commands_Access_AccessCommands_PointsTheAddWorkerUrlAtTheWorkersDevHostWithoutABaseDomain_SubdomainSpy,
  Tests_Cli_Commands_Access_AccessCommands_PrintsTheQrCodeFromTheQrSubcommand_CliPath,
  Tests_Cli_Commands_Access_AccessCommands_PrintsTheQrCodeFromTheQrSubcommand_Result,
  Tests_Cli_Commands_Access_AccessCommands_PrintsTheQrCodeFromTheQrSubcommand_User,
  Tests_Cli_Commands_Access_AccessCommands_ReadsTheAddWorkerUrlFromTheConfig_AddWorkerUrl,
  Tests_Cli_Commands_Access_AccessCommands_ReadsTheAddWorkerUrlFromTheConfig_ParsedUrl,
  Tests_Cli_Commands_Access_AccessCommands_ReadsTheAddWorkerUrlFromTheConfig_User,
  Tests_Cli_Commands_Access_AccessCommands_RemovesTheAppAccessSectionWithTheLastUser_SavedConfig,
  Tests_Cli_Commands_Access_AccessCommands_RendersTheAddWorkerQrCode_ColorLines,
  Tests_Cli_Commands_Access_AccessCommands_RendersTheAddWorkerQrCode_ColorQrCode,
  Tests_Cli_Commands_Access_AccessCommands_RendersTheAddWorkerQrCode_Lines,
  Tests_Cli_Commands_Access_AccessCommands_RendersTheAddWorkerQrCode_PreviousChalkLevel,
  Tests_Cli_Commands_Access_AccessCommands_RendersTheAddWorkerQrCode_QrCode,
  Tests_Cli_Commands_Access_AccessCommands_RotatesAnAccessKey_InitialUser,
  Tests_Cli_Commands_Access_AccessCommands_RotatesAnAccessKey_RotatedUser,
  Tests_Cli_Commands_Access_AccessCommands_RotatesAnAccessKey_SavedConfig,
  Tests_Cli_Commands_Access_AccessCommands_SaysHowToAddAUserWhenNobodyHasAppAccess_Result,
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
  Tests_Cli_Commands_Access_PrintAccessTokenList_Output,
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
    vi.restoreAllMocks();

    if (tempDir !== undefined && existsSync(tempDir) === true) {
      rmSync(tempDir, { recursive: true });
    }

    return;
  });

  it('generates only bsl_ keys', () => {
    const firstKey: Tests_Cli_Commands_Access_AccessCommands_GeneratesOnlyBslKeys_FirstKey = generateAccessKey();
    const secondKey: Tests_Cli_Commands_Access_AccessCommands_GeneratesOnlyBslKeys_SecondKey = generateAccessKey();

    expect(randomAccessKeyPattern.test(firstKey)).toBe(true);

    expect(randomAccessKeyPattern.test(secondKey)).toBe(true);

    expect(firstKey).not.toBe(secondKey);

    return;
  });

  it('accepts the random format silently and refuses the short formats', () => {
    const removedMessage: Tests_Cli_Commands_Access_AccessCommands_AcceptsTheRandomFormatSilentlyAndRefusesTheShortFormats_RemovedMessage = 'Short access-key formats were removed. New keys always use the bsl_ format.';

    expect(() => checkAccessKeyFormat(undefined)).not.toThrow();

    expect(() => checkAccessKeyFormat('random')).not.toThrow();

    expect(() => checkAccessKeyFormat('memorable')).toThrow(removedMessage);

    expect(() => checkAccessKeyFormat('compact')).toThrow(removedMessage);

    return;
  });

  it('adds and normalizes an access user', () => {
    const user: Tests_Cli_Commands_Access_AccessCommands_AddsAndNormalizesAnAccessUser_User = addAccessUser(configPath!, ' Jacky ');
    const savedConfig: Tests_Cli_Commands_Access_AccessCommands_AddsAndNormalizesAnAccessUser_SavedConfig = configSchema.parse(loadConfig(configPath!));

    expect(user['username']).toBe('jacky');

    expect(savedConfig['app_access']).toEqual({ users: [user] });

    return;
  });

  it('rejects duplicate access users', () => {
    addAccessUser(configPath!, 'jacky');

    expect(() => addAccessUser(configPath!, 'JACKY')).toThrow('already exists');

    return;
  });

  it('rotates an access key', () => {
    const initialUser: Tests_Cli_Commands_Access_AccessCommands_RotatesAnAccessKey_InitialUser = addAccessUser(configPath!, 'jacky');
    const rotatedUser: Tests_Cli_Commands_Access_AccessCommands_RotatesAnAccessKey_RotatedUser = rotateAccessKey(configPath!, 'jacky');
    const savedConfig: Tests_Cli_Commands_Access_AccessCommands_RotatesAnAccessKey_SavedConfig = configSchema.parse(loadConfig(configPath!));

    expect(rotatedUser['access_key']).not.toBe(initialUser['access_key']);

    expect(savedConfig['app_access']).toEqual({ users: [rotatedUser] });

    return;
  });

  it('removes the app access section with the last user', () => {
    addAccessUser(configPath!, 'jacky');
    removeAccessUser(configPath!, 'jacky');

    const savedConfig: Tests_Cli_Commands_Access_AccessCommands_RemovesTheAppAccessSectionWithTheLastUser_SavedConfig = configSchema.parse(loadConfig(configPath!));

    expect(savedConfig['app_access']).toBeUndefined();

    return;
  });

  it('writes app access to the bundled config', () => {
    addAccessUser(configPath!, 'jacky');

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

  it('reads the add worker url from the config', async () => {
    const user: Tests_Cli_Commands_Access_AccessCommands_ReadsTheAddWorkerUrlFromTheConfig_User = addAccessUser(configPath!, 'jacky');
    const addWorkerUrl: Tests_Cli_Commands_Access_AccessCommands_ReadsTheAddWorkerUrlFromTheConfig_AddWorkerUrl = await getAddWorkerUrl(configPath!, ' JACKY ', false);
    const parsedUrl: Tests_Cli_Commands_Access_AccessCommands_ReadsTheAddWorkerUrlFromTheConfig_ParsedUrl = new URL(addWorkerUrl);

    expect(parsedUrl['protocol']).toBe('bsl:');

    expect(parsedUrl['host']).toBe('add-worker');

    expect(parsedUrl['searchParams'].get('url')).toBe('bsl.example.com');

    expect(parsedUrl['searchParams'].get('username')).toBe('jacky');

    expect(parsedUrl['searchParams'].get('key')).toBe(user['access_key']);

    return;
  });

  it('rejects an add worker url for an unknown user', async () => {
    await expect(getAddWorkerUrl(configPath!, 'nobody', false)).rejects.toThrow('not found');

    return;
  });

  it('points the add worker url at the workers.dev host without a base domain', async () => {
    writeFileSync(configPath!, `${JSON.stringify({
      ...baseConfig,
      settings: {
        worker_name: 'test-worker',
        show_response_output: false,
      },
    }, null, 2)}\n`);
    writeFileSync(join(tempDir!, '.env'), 'CLOUDFLARE_API_TOKEN=worker-scoped-token\n');

    const subdomainSpy: Tests_Cli_Commands_Access_AccessCommands_PointsTheAddWorkerUrlAtTheWorkersDevHostWithoutABaseDomain_SubdomainSpy = vi.spyOn(CloudflareClient, 'getWorkersSubdomain').mockResolvedValue('acme');

    vi.spyOn(CloudflareClient, 'verifyToken').mockResolvedValue(true);

    vi.spyOn(CloudflareClient, 'listAccounts').mockResolvedValue([{
      id: 'account-1',
      name: 'Personal',
    }]);

    addAccessUser(configPath!, 'jacky');

    const addWorkerUrl: Tests_Cli_Commands_Access_AccessCommands_PointsTheAddWorkerUrlAtTheWorkersDevHostWithoutABaseDomain_AddWorkerUrl = await getAddWorkerUrl(configPath!, 'jacky', false);

    expect(new URL(addWorkerUrl)['searchParams'].get('url')).toBe('test-worker.acme.workers.dev');

    expect(subdomainSpy).toHaveBeenCalledWith('worker-scoped-token', 'account-1');

    return;
  });

  it('renders the add worker qr code', () => {
    const previousChalkLevel: Tests_Cli_Commands_Access_AccessCommands_RendersTheAddWorkerQrCode_PreviousChalkLevel = chalk.level;

    try {
      chalk.level = 0;

      const qrCode: Tests_Cli_Commands_Access_AccessCommands_RendersTheAddWorkerQrCode_QrCode = renderAddWorkerQrCode('bsl://add-worker?url=go.example.com&username=jane&key=abc');
      const lines: Tests_Cli_Commands_Access_AccessCommands_RendersTheAddWorkerQrCode_Lines = qrCode.split('\n');

      expect(lines['length']).toBeGreaterThan(10);

      expect(qrCode).toMatch(qrCodeBlockCharacterPattern);

      chalk.level = 1;

      const colorQrCode: Tests_Cli_Commands_Access_AccessCommands_RendersTheAddWorkerQrCode_ColorQrCode = renderAddWorkerQrCode('bsl://add-worker?url=go.example.com&username=jane&key=abc');
      const colorLines: Tests_Cli_Commands_Access_AccessCommands_RendersTheAddWorkerQrCode_ColorLines = colorQrCode.split('\n');

      expect(colorLines['length']).toBeGreaterThan(10);

      expect(colorQrCode).toContain(chalk.bgBlack('  '));

      expect(colorQrCode).toContain(chalk.bgWhiteBright('  '));
    } finally {
      chalk.level = previousChalkLevel;
    }

    return;
  });

  it('prints the qr code from the qr subcommand', () => {
    const user: Tests_Cli_Commands_Access_AccessCommands_PrintsTheQrCodeFromTheQrSubcommand_User = addAccessUser(configPath!, 'jacky');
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
        LOG_LEVEL: 'info',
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

    expect(result['errors']).toContain('Shortcodes can\'t start with /__bsl/. That path is reserved for the app. Rename "/__bsl/links".');

    expect(result['errors']).toContain('Duplicate app access username "jacky" found.');

    return;
  });

  it('lists each user with the last 4 characters of its key and never the key', () => {
    const zoe: Tests_Cli_Commands_Access_AccessCommands_ListsEachUserWithTheLast4CharactersOfItsKeyAndNeverTheKey_Zoe = addAccessUser(configPath!, 'zoe');
    const jacky: Tests_Cli_Commands_Access_AccessCommands_ListsEachUserWithTheLast4CharactersOfItsKeyAndNeverTheKey_Jacky = addAccessUser(configPath!, 'jacky');
    const savedConfig: Tests_Cli_Commands_Access_AccessCommands_ListsEachUserWithTheLast4CharactersOfItsKeyAndNeverTheKey_SavedConfig = JSON.parse(readFileSync(configPath!, 'utf-8'));

    savedConfig['app_access']['users'].push({
      username: 'amy',
      access_key: 'alpha-bravo-charlie-delta-echo',
    });

    writeFileSync(configPath!, JSON.stringify(savedConfig, null, 2));

    expect(listAccessUsers(configPath!)).toEqual({
      mode: 'config',
      keyHintsSaved: true,
      rows: [
        {
          username: 'amy',
          role: undefined,
          owner: undefined,
          keyHint: undefined,
          shortKey: true,
        },
        {
          username: 'jacky',
          role: undefined,
          owner: undefined,
          keyHint: jacky['access_key'].slice(-4),
          shortKey: false,
        },
        {
          username: 'zoe',
          role: undefined,
          owner: undefined,
          keyHint: zoe['access_key'].slice(-4),
          shortKey: false,
        },
      ],
    });

    const result: Tests_Cli_Commands_Access_AccessCommands_ListsEachUserWithTheLast4CharactersOfItsKeyAndNeverTheKey_Result = spawnSync(process.execPath, [
      '--import',
      tsxLoader,
      resolve('src/cli/index.ts'),
      'access',
      'list',
    ], {
      cwd: tempDir!,
      encoding: 'utf-8',
      env: {
        ...process.env,
        LOG_LEVEL: 'info',
        NO_COLOR: '1',
        FORCE_COLOR: '0',
        XDG_CONFIG_HOME: join(tempDir!, '.xdg-config'),
      },
    });

    expect(result['status']).toBe(0);

    // The table goes to stdout and the note to stderr, so a pipe gets only the table.
    expect(result['stdout']).toBe([
      'Username  Key',
      'amy       old short key',
      `jacky     bsl_…${jacky['access_key'].slice(-4)}`,
      `zoe       bsl_…${zoe['access_key'].slice(-4)}`,
      '',
    ].join('\n'));

    expect(result['stderr']).toContain([
      '',
      'Old short keys get a new bsl_ key the next time you run "npx branded-short-links deploy". Devices using them then need to scan the new QR code.',
      '',
    ].join('\n'));

    expect(result['stdout']).not.toContain(jacky['access_key']);

    expect(result['stdout']).not.toContain(zoe['access_key']);

    expect(result['stdout']).not.toContain('alpha-bravo');

    return;
  });

  it('lists users in code-point order like the database does', () => {
    for (const username of [
      'a_b',
      'a.b',
      'a-b',
      'a0',
    ]) {
      addAccessUser(configPath!, username);
    }

    expect(listAccessUsers(configPath!)['rows'].map((row) => row['username'])).toEqual([
      'a-b',
      'a.b',
      'a0',
      'a_b',
    ]);

    return;
  });

  it('says how to add a user when nobody has app access', () => {
    const result: Tests_Cli_Commands_Access_AccessCommands_SaysHowToAddAUserWhenNobodyHasAppAccess_Result = spawnSync(process.execPath, [
      '--import',
      tsxLoader,
      resolve('src/cli/index.ts'),
      'access',
      'list',
    ], {
      cwd: tempDir!,
      encoding: 'utf-8',
      env: {
        ...process.env,
        LOG_LEVEL: 'info',
        NO_COLOR: '1',
        FORCE_COLOR: '0',
        XDG_CONFIG_HOME: join(tempDir!, '.xdg-config'),
      },
    });

    expect(result['status']).toBe(0);

    expect(`${result['stdout']}${result['stderr']}`).toContain('No app access users found. Run "npx branded-short-links access add <username>" to add one.');

    expect(result['stdout']).not.toContain('Username');

    return;
  });

  return;
});

describe('printAccessTokenList', () => {
  let output: Tests_Cli_Commands_Access_PrintAccessTokenList_Output = [];

  beforeEach(() => {
    output = [];

    vi.spyOn(process.stdout, 'write').mockImplementation((chunk) => {
      output.push(String(chunk));

      return true;
    });

    // Notes go to stderr; they are recorded in the same order as they are written.
    vi.spyOn(process.stderr, 'write').mockImplementation((chunk) => {
      output.push(String(chunk));

      return true;
    });

    vi.spyOn(Logger, 'info').mockImplementation((message) => {
      output.push(`[info] ${String(message)}\n`);

      return;
    });

    return;
  });

  afterEach(() => {
    vi.restoreAllMocks();

    return;
  });

  it('shows the role, whose terminal a token is, and the key ending in Database mode', () => {
    printAccessTokenList('/tmp/bsl-list/config.json', {
      mode: 'database',
      keyHintsSaved: true,
      rows: [
        {
          username: 'alex.demo',
          role: 'viewer',
          owner: undefined,
          keyHint: 'Xy7Q',
          shortKey: false,
        },
        {
          username: 'build-box',
          role: 'admin',
          owner: 'this-computer',
          keyHint: 'k2Pz',
          shortKey: false,
        },
        {
          username: 'office-mac',
          role: 'admin',
          owner: 'another-computer',
          keyHint: undefined,
          shortKey: false,
        },
      ],
    });

    expect(output.join('')).toBe([
      `${'Username'.padEnd(29)}  ${'Role'.padEnd(6)}  Key`,
      `${'alex.demo'.padEnd(29)}  ${'viewer'.padEnd(6)}  bsl_…Xy7Q`,
      `${'build-box (this computer)'.padEnd(29)}  ${'admin'.padEnd(6)}  bsl_…k2Pz`,
      `office-mac (another computer)  ${'admin'.padEnd(6)}  —`,
      '',
      '— means this key was made before key endings were saved. To see its ending, give it a new key with "npx branded-short-links access rotate <username>". Devices using the old key lose access until they scan the new QR code.',
      'For a token marked (another computer), run that command on that computer.',
      '',
    ].join('\n'));

    return;
  });

  it('leaves out the other computer line when only tokens from this side show no key ending', () => {
    printAccessTokenList('/tmp/bsl-list/config.json', {
      mode: 'database',
      keyHintsSaved: true,
      rows: [
        {
          username: 'office-mac',
          role: 'admin',
          owner: 'another-computer',
          keyHint: 'Ab3d',
          shortKey: false,
        },
        {
          username: 'sam-test',
          role: 'editor',
          owner: undefined,
          keyHint: undefined,
          shortKey: false,
        },
      ],
    });

    expect(output.join('')).toBe([
      `${'Username'.padEnd(29)}  Role    Key`,
      'office-mac (another computer)  admin   bsl_…Ab3d',
      `${'sam-test'.padEnd(29)}  editor  —`,
      '',
      '— means this key was made before key endings were saved. To see its ending, give it a new key with "npx branded-short-links access rotate <username>". Devices using the old key lose access until they scan the new QR code.',
      '',
    ].join('\n'));

    return;
  });

  it('asks for a deploy instead of a new key when the database saves no key endings yet', () => {
    printAccessTokenList('/tmp/bsl-list/config.json', {
      mode: 'database',
      keyHintsSaved: false,
      rows: [
        {
          username: 'build-box',
          role: 'admin',
          owner: 'this-computer',
          keyHint: 'k2Pz',
          shortKey: false,
        },
        {
          username: 'office-mac',
          role: 'admin',
          owner: 'another-computer',
          keyHint: undefined,
          shortKey: false,
        },
        {
          username: 'sam-test',
          role: 'editor',
          owner: undefined,
          keyHint: undefined,
          shortKey: false,
        },
      ],
    });

    expect(output.join('')).toBe([
      `${'Username'.padEnd(29)}  Role    Key`,
      `${'build-box (this computer)'.padEnd(29)}  admin   bsl_…k2Pz`,
      'office-mac (another computer)  admin   —',
      `${'sam-test'.padEnd(29)}  editor  —`,
      '',
      'This Worker\'s database doesn\'t save key endings yet. Run "npx branded-short-links deploy" to update it.',
      '',
    ].join('\n'));

    return;
  });

  it('keeps the worker folder in the deploy command of the old short key note', () => {
    vi.stubEnv('XDG_CONFIG_HOME', '/tmp/bsl-list-xdg');

    try {
      printAccessTokenList('/tmp/bsl-list-xdg/branded-short-links/office/config.json', {
        mode: 'config',
        keyHintsSaved: true,
        rows: [{
          username: 'amy',
          role: undefined,
          owner: undefined,
          keyHint: undefined,
          shortKey: true,
        }],
      });
    } finally {
      vi.unstubAllEnvs();
    }

    expect(output.join('')).toBe([
      'Username  Key',
      'amy       old short key',
      '',
      'Old short keys get a new bsl_ key the next time you run "npx branded-short-links deploy --worker office". Devices using them then need to scan the new QR code.',
      '',
    ].join('\n'));

    return;
  });

  it('prints only the table when every key ending is known', () => {
    printAccessTokenList('/tmp/bsl-list/config.json', {
      mode: 'config',
      keyHintsSaved: true,
      rows: [{
        username: 'a',
        role: undefined,
        owner: undefined,
        keyHint: 'abcd',
        shortKey: false,
      }],
    });

    expect(output.join('')).toBe([
      'Username  Key',
      'a         bsl_…abcd',
      '',
    ].join('\n'));

    return;
  });

  it('drops control characters from names and roles read back from the database', () => {
    printAccessTokenList('/tmp/bsl-list/config.json', {
      mode: 'database',
      keyHintsSaved: true,
      rows: [{
        username: 'odd\u001b[2Jname',
        role: 'viewer\u0007',
        owner: undefined,
        keyHint: 'abcd',
        shortKey: false,
      }],
    });

    expect(output.join('')).toBe([
      `${'Username'.padEnd(10)}  Role    Key`,
      'odd[2Jname  viewer  bsl_…abcd',
      '',
    ].join('\n'));

    return;
  });

  it('says how to add a token when Database mode has none', () => {
    printAccessTokenList('/tmp/bsl-list/config.json', {
      mode: 'database',
      keyHintsSaved: true,
      rows: [],
    });

    expect(output.join('')).toBe('[info] No access tokens found. Run "npx branded-short-links access add <username>" to add one.\n');

    return;
  });

  return;
});
