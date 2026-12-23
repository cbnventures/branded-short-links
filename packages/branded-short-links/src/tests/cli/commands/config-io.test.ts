import {
  existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import {
  afterEach, beforeEach, describe, expect, it, vi,
} from 'vitest';

import { loadConfig, saveConfig, writeConfigBackup } from '../../../cli/commands/config-io.js';
import { configSchema } from '../../../lib/schema.js';

import type {
  Tests_Cli_Commands_ConfigIo_LoadConfig_ConfigPath,
  Tests_Cli_Commands_ConfigIo_LoadConfig_OsTmpDir,
  Tests_Cli_Commands_ConfigIo_LoadConfig_ReadsAndParsesValidJSON_ConfigContent,
  Tests_Cli_Commands_ConfigIo_LoadConfig_ReadsAndParsesValidJSON_Result,
  Tests_Cli_Commands_ConfigIo_LoadConfig_TempDir,
  Tests_Cli_Commands_ConfigIo_LoadConfig_TempDirPath,
  Tests_Cli_Commands_ConfigIo_LoadConfig_ThrowsOnNonExistentFile_MissingPath,
  Tests_Cli_Commands_ConfigIo_SaveConfig_ConfigPath,
  Tests_Cli_Commands_ConfigIo_SaveConfig_LeavesConfigJsonReadableOnlyByItsOwnerWithNoTemporaryFileLeftBehind_Mode,
  Tests_Cli_Commands_ConfigIo_SaveConfig_OsTmpDir,
  Tests_Cli_Commands_ConfigIo_SaveConfig_ProducesOutputThatLoadConfigCanReadBack_Result,
  Tests_Cli_Commands_ConfigIo_SaveConfig_TempDir,
  Tests_Cli_Commands_ConfigIo_SaveConfig_TempDirPath,
  Tests_Cli_Commands_ConfigIo_SaveConfig_WritesFormattedJSONWith2SpaceIndent_Content,
  Tests_Cli_Commands_ConfigIo_SaveConfig_WritesFormattedJSONWith2SpaceIndent_ExpectedContent,
  Tests_Cli_Commands_ConfigIo_ValidConfig,
  Tests_Cli_Commands_ConfigIo_WriteConfigBackup_ConfigPath,
  Tests_Cli_Commands_ConfigIo_WriteConfigBackup_KeepsEveryBackupWhenTwoAreWrittenInTheSameSecond_FirstPath,
  Tests_Cli_Commands_ConfigIo_WriteConfigBackup_KeepsEveryBackupWhenTwoAreWrittenInTheSameSecond_SecondPath,
  Tests_Cli_Commands_ConfigIo_WriteConfigBackup_TempDir,
} from '../../../types/tests/cli/commands/config-io.test.d.ts';

const validConfig: Tests_Cli_Commands_ConfigIo_ValidConfig = {
  links: {
    root_page: true,
    fallback_url: 'https://example.com',
    items: [{
      shortcode: '/gh',
      http_response: 302 as const,
      redirect_url: 'https://github.com/example',
    }],
  },
  trackers: [],
  notifiers: [],
  app_access: {
    users: [{
      username: 'test-user',
      access_key: 'artist-cactus-forest-magnet-river',
    }],
  },
  settings: {
    worker_name: 'test-worker',
    base_domain: 'bsl.example.com',
    show_response_output: false,
  },
};

describe('loadConfig', () => {
  let tempDir: Tests_Cli_Commands_ConfigIo_LoadConfig_TempDir = undefined;
  let configPath: Tests_Cli_Commands_ConfigIo_LoadConfig_ConfigPath = undefined;

  beforeEach(() => {
    const osTmpDir: Tests_Cli_Commands_ConfigIo_LoadConfig_OsTmpDir = tmpdir();
    const tempDirPath: Tests_Cli_Commands_ConfigIo_LoadConfig_TempDirPath = join(osTmpDir, 'bsl-test-');

    tempDir = mkdtempSync(tempDirPath);
    configPath = join(tempDir, 'config.json');

    return;
  });

  afterEach(() => {
    if (tempDir !== undefined && existsSync(tempDir) === true) {
      rmSync(tempDir, { recursive: true });
    }

    return;
  });

  it('reads and parses valid JSON', () => {
    const configContent: Tests_Cli_Commands_ConfigIo_LoadConfig_ReadsAndParsesValidJSON_ConfigContent = JSON.stringify(validConfig, null, 2);

    writeFileSync(configPath!, configContent);

    const result: Tests_Cli_Commands_ConfigIo_LoadConfig_ReadsAndParsesValidJSON_Result = configSchema.parse(loadConfig(configPath!));

    expect(result).toEqual(validConfig);

    return;
  });

  it('throws on non-existent file', () => {
    const missingPath: Tests_Cli_Commands_ConfigIo_LoadConfig_ThrowsOnNonExistentFile_MissingPath = join(tempDir!, 'missing.json');

    expect(() => loadConfig(missingPath)).toThrow();

    return;
  });

  it('throws on invalid JSON', () => {
    writeFileSync(configPath!, '{ invalid json }');

    expect(() => loadConfig(configPath!)).toThrow();

    return;
  });

  return;
});

describe('saveConfig', () => {
  let tempDir: Tests_Cli_Commands_ConfigIo_SaveConfig_TempDir = undefined;
  let configPath: Tests_Cli_Commands_ConfigIo_SaveConfig_ConfigPath = undefined;

  beforeEach(() => {
    const osTmpDir: Tests_Cli_Commands_ConfigIo_SaveConfig_OsTmpDir = tmpdir();
    const tempDirPath: Tests_Cli_Commands_ConfigIo_SaveConfig_TempDirPath = join(osTmpDir, 'bsl-test-');

    tempDir = mkdtempSync(tempDirPath);
    configPath = join(tempDir, 'config.json');

    return;
  });

  afterEach(() => {
    if (tempDir !== undefined && existsSync(tempDir) === true) {
      rmSync(tempDir, { recursive: true });
    }

    return;
  });

  it('writes formatted JSON with 2-space indent', () => {
    saveConfig(configPath!, validConfig);

    const content: Tests_Cli_Commands_ConfigIo_SaveConfig_WritesFormattedJSONWith2SpaceIndent_Content = readFileSync(configPath!, 'utf-8');
    const expectedContent: Tests_Cli_Commands_ConfigIo_SaveConfig_WritesFormattedJSONWith2SpaceIndent_ExpectedContent = `${JSON.stringify(validConfig, null, 2)}\n`;

    expect(content).toBe(expectedContent);

    return;
  });

  it('leaves config.json readable only by its owner, with no temporary file left behind', () => {
    writeFileSync(configPath!, '{}\n', { mode: parseInt('644', 8) });

    saveConfig(configPath!, validConfig);

    const mode: Tests_Cli_Commands_ConfigIo_SaveConfig_LeavesConfigJsonReadableOnlyByItsOwnerWithNoTemporaryFileLeftBehind_Mode = statSync(configPath!)['mode'] % parseInt('1000', 8);

    expect(mode).toBe(parseInt('600', 8));

    expect(readdirSync(tempDir!)).toEqual(['config.json']);

    return;
  });

  it('produces output that loadConfig can read back', () => {
    saveConfig(configPath!, validConfig);

    const result: Tests_Cli_Commands_ConfigIo_SaveConfig_ProducesOutputThatLoadConfigCanReadBack_Result = configSchema.parse(loadConfig(configPath!));

    expect(result).toEqual(validConfig);

    return;
  });

  return;
});

describe('writeConfigBackup', () => {
  let tempDir: Tests_Cli_Commands_ConfigIo_WriteConfigBackup_TempDir = undefined;
  let configPath: Tests_Cli_Commands_ConfigIo_WriteConfigBackup_ConfigPath = undefined;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'bsl-test-'));
    configPath = join(tempDir, 'config.json');

    writeFileSync(configPath, '{}\n');

    return;
  });

  afterEach(() => {
    vi.useRealTimers();

    if (tempDir !== undefined && existsSync(tempDir) === true) {
      rmSync(tempDir, { recursive: true });
    }

    return;
  });

  it('keeps every backup when two are written in the same second', () => {
    vi.useFakeTimers({ now: new Date('2026-12-07T10:20:30Z') });

    const firstPath: Tests_Cli_Commands_ConfigIo_WriteConfigBackup_KeepsEveryBackupWhenTwoAreWrittenInTheSameSecond_FirstPath = writeConfigBackup(configPath!);

    writeFileSync(configPath!, '{"changed":true}\n');

    const secondPath: Tests_Cli_Commands_ConfigIo_WriteConfigBackup_KeepsEveryBackupWhenTwoAreWrittenInTheSameSecond_SecondPath = writeConfigBackup(configPath!);

    expect(firstPath).toBe(join(tempDir!, 'config.backup-2026-12-07T10-20-30Z.json'));

    expect(secondPath).toBe(join(tempDir!, 'config.backup-2026-12-07T10-20-30Z-2.json'));

    expect(readFileSync(firstPath, 'utf-8')).toBe('{}\n');

    expect(readFileSync(secondPath, 'utf-8')).toBe('{"changed":true}\n');

    return;
  });

  return;
});
