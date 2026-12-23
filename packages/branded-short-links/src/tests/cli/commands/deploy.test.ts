import {
  existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { Bootstrap, Logger } from '@cbnventures/nova/toolkit';
import prompts from 'prompts';
import {
  afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi,
} from 'vitest';

import { resetTrackedWorkerEnv } from '../../../cli/commands/config-io.js';
import { Runner as CloudflareClient } from '../../../lib/cloudflare.js';
import { APP_NAME, DEFAULT_WORKER_FOLDER } from '../../../lib/item.js';
import { Runner as PublicDnsUnreachableError } from '../../../lib/public-dns-unreachable-error.js';
import { Runner as PublicDnsAdapter } from '../../../lib/public-dns.js';
import { Runner as WranglerAdapter } from '../../../lib/wrangler.js';

import type {
  Tests_Cli_Commands_Deploy_AccountIdKey,
  Tests_Cli_Commands_Deploy_Chalk_ChalkDefault,
  Tests_Cli_Commands_Deploy_ChalkIdentity_Returns,
  Tests_Cli_Commands_Deploy_ChalkIdentity_S,
  Tests_Cli_Commands_Deploy_CheckCustomDomains_ConfirmsAttachedCustomDomainsThatResolvePublicly_FetchSpy,
  Tests_Cli_Commands_Deploy_CheckCustomDomains_ConfirmsAttachedCustomDomainsThatResolvePublicly_InfoSpy,
  Tests_Cli_Commands_Deploy_CheckCustomDomains_ConfirmsAttachedCustomDomainsThatResolvePublicly_PendingSpy,
  Tests_Cli_Commands_Deploy_CheckCustomDomains_SkipsTheDnsCheckWhenPublicDnsCannotBeReached_InfoSpy,
  Tests_Cli_Commands_Deploy_CheckCustomDomains_SkipsTheDnsCheckWhenPublicDnsCannotBeReached_WarnSpy,
  Tests_Cli_Commands_Deploy_CheckCustomDomains_WarnsAboutHostsThatAreNotAttachedOrDoNotResolveYet_WarnSpy,
  Tests_Cli_Commands_Deploy_CheckCustomDomains_WarnsWhenCloudflareCannotListTheCustomDomains_PendingSpy,
  Tests_Cli_Commands_Deploy_CheckCustomDomains_WarnsWhenCloudflareCannotListTheCustomDomains_WarnSpy,
  Tests_Cli_Commands_Deploy_ConfigDir,
  Tests_Cli_Commands_Deploy_Deploy_PassesWorkerTokenToWranglerWithoutMutatingProcessEnv_ConfigPath,
  Tests_Cli_Commands_Deploy_Deploy_PassesWorkerTokenToWranglerWithoutMutatingProcessEnv_ListAccountsSpy,
  Tests_Cli_Commands_Deploy_Deploy_PassesWorkerTokenToWranglerWithoutMutatingProcessEnv_OriginalToken,
  Tests_Cli_Commands_Deploy_Deploy_PassesWorkerTokenToWranglerWithoutMutatingProcessEnv_SubdomainSpy,
  Tests_Cli_Commands_Deploy_Deploy_PassesWorkerTokenToWranglerWithoutMutatingProcessEnv_TempDir,
  Tests_Cli_Commands_Deploy_Deploy_PassesWorkerTokenToWranglerWithoutMutatingProcessEnv_WranglerDeploySpy,
  Tests_Cli_Commands_Deploy_DeployModule,
  Tests_Cli_Commands_Deploy_DeployToWorkersDev_ConfigPath,
  Tests_Cli_Commands_Deploy_DeployToWorkersDev_DeploysWithoutAZoneAndPrintsTheWorkersDevAddress_DomainsSpy,
  Tests_Cli_Commands_Deploy_DeployToWorkersDev_DeploysWithoutAZoneAndPrintsTheWorkersDevAddress_FindZoneSpy,
  Tests_Cli_Commands_Deploy_DeployToWorkersDev_DeploysWithoutAZoneAndPrintsTheWorkersDevAddress_MissingSpy,
  Tests_Cli_Commands_Deploy_DeployToWorkersDev_DeploysWithoutAZoneAndPrintsTheWorkersDevAddress_WranglerDeploySpy,
  Tests_Cli_Commands_Deploy_DeployToWorkersDev_StopsBeforeUploadingWhenTheAccountHasNoWorkersDevSubdomain_WranglerDeploySpy,
  Tests_Cli_Commands_Deploy_DeployToWorkersDev_StopsBeforeUploadingWhenTheSubdomainLookupFails_WranglerDeploySpy,
  Tests_Cli_Commands_Deploy_DeployToWorkersDev_TempDir,
  Tests_Cli_Commands_Deploy_EnvFilePath,
  Tests_Cli_Commands_Deploy_EnvTokenKey,
  Tests_Cli_Commands_Deploy_GetWorkersDevUrl_BuildsTheWorkersDevAddressOrReturnsUndefinedWithoutASubdomain_Missing,
  Tests_Cli_Commands_Deploy_GetWorkersDevUrl_BuildsTheWorkersDevAddressOrReturnsUndefinedWithoutASubdomain_Url,
  Tests_Cli_Commands_Deploy_GetWrittenOutput_Calls,
  Tests_Cli_Commands_Deploy_GetWrittenOutput_Returns,
  Tests_Cli_Commands_Deploy_GetWrittenOutput_WriteSpy,
  Tests_Cli_Commands_Deploy_GetWrittenOutput_WriteUnknown,
  Tests_Cli_Commands_Deploy_LoadEnvToken_FallsThroughToTheEnvFileWhenTheEnvironmentVariableIsAnEmptyString_Result,
  Tests_Cli_Commands_Deploy_LoadEnvToken_PrefersTheEnvFileOverTheEnvironmentVariable_Result,
  Tests_Cli_Commands_Deploy_LoadEnvToken_ReadsBackATokenAfterTheFirstWrite_Result,
  Tests_Cli_Commands_Deploy_LoadEnvToken_ReadsBackTheReplacedTokenAfterAnExistingKeyIsOverwritten_Result,
  Tests_Cli_Commands_Deploy_LoadEnvToken_ReturnsUndefinedWhenTheEnvFileDoesNotExist_Result,
  Tests_Cli_Commands_Deploy_OriginalCwd,
  Tests_Cli_Commands_Deploy_OriginalXdgConfigHome,
  Tests_Cli_Commands_Deploy_OsTmpDir,
  Tests_Cli_Commands_Deploy_PrintAppAccessHint_AddsWorkerForAConfigInAWorkerFolder_WorkerConfig,
  Tests_Cli_Commands_Deploy_PrintAppAccessHint_AddsWorkerForAConfigInAWorkerFolder_WorkerConfigPath,
  Tests_Cli_Commands_Deploy_PrintAppAccessHint_ConfigPath,
  Tests_Cli_Commands_Deploy_PrintAppAccessHint_NamesEachAppAccessUserAndTheQrCommandWithoutPrintingAccessKeys_AppAccessConfig,
  Tests_Cli_Commands_Deploy_PrintAppAccessHint_NamesEachAppAccessUserAndTheQrCommandWithoutPrintingAccessKeys_ConfigContent,
  Tests_Cli_Commands_Deploy_PrintAppAccessHint_NamesEachAppAccessUserAndTheQrCommandWithoutPrintingAccessKeys_Output,
  Tests_Cli_Commands_Deploy_PrintAppAccessHint_OsTmpDir,
  Tests_Cli_Commands_Deploy_PrintAppAccessHint_PrintsNothingWhenAppAccessHasNoUsers_ConfigContent,
  Tests_Cli_Commands_Deploy_PrintAppAccessHint_PrintsNothingWhenAppAccessHasNoUsers_NoAppAccessConfig,
  Tests_Cli_Commands_Deploy_PrintAppAccessHint_PrintsNothingWhenAppAccessHasNoUsers_Output,
  Tests_Cli_Commands_Deploy_PrintAppAccessHint_TempDir,
  Tests_Cli_Commands_Deploy_PrintAppAccessHint_TempDirPath,
  Tests_Cli_Commands_Deploy_PrintLinksSummary_ConfigPath,
  Tests_Cli_Commands_Deploy_PrintLinksSummary_DoesNotPrintUndefinedWhenTheFallbackURLIsMissing_ConfigContent,
  Tests_Cli_Commands_Deploy_PrintLinksSummary_DoesNotPrintUndefinedWhenTheFallbackURLIsMissing_NoFallbackConfig,
  Tests_Cli_Commands_Deploy_PrintLinksSummary_DoesNotPrintUndefinedWhenTheFallbackURLIsMissing_Output,
  Tests_Cli_Commands_Deploy_PrintLinksSummary_ExcludesTrackerSecretFieldsFromTheOutput_ConfigContent,
  Tests_Cli_Commands_Deploy_PrintLinksSummary_ExcludesTrackerSecretFieldsFromTheOutput_Output,
  Tests_Cli_Commands_Deploy_PrintLinksSummary_ExcludesTrackerSecretFieldsFromTheOutput_ValidConfig,
  Tests_Cli_Commands_Deploy_PrintLinksSummary_IncludesTheFallbackURLInTheOutput_ConfigContent,
  Tests_Cli_Commands_Deploy_PrintLinksSummary_IncludesTheFallbackURLInTheOutput_Output,
  Tests_Cli_Commands_Deploy_PrintLinksSummary_IncludesTheFallbackURLInTheOutput_ValidConfig,
  Tests_Cli_Commands_Deploy_PrintLinksSummary_IncludesTheLinkShortcodeAndRedirectURLInTheOutput_ConfigContent,
  Tests_Cli_Commands_Deploy_PrintLinksSummary_IncludesTheLinkShortcodeAndRedirectURLInTheOutput_Output,
  Tests_Cli_Commands_Deploy_PrintLinksSummary_IncludesTheLinkShortcodeAndRedirectURLInTheOutput_ValidConfig,
  Tests_Cli_Commands_Deploy_PrintLinksSummary_OsTmpDir,
  Tests_Cli_Commands_Deploy_PrintLinksSummary_ShowsAPlaceholderWhenNoShortcodesAreConfigured_ConfigContent,
  Tests_Cli_Commands_Deploy_PrintLinksSummary_ShowsAPlaceholderWhenNoShortcodesAreConfigured_MinimalConfig,
  Tests_Cli_Commands_Deploy_PrintLinksSummary_ShowsAPlaceholderWhenNoShortcodesAreConfigured_Output,
  Tests_Cli_Commands_Deploy_PrintLinksSummary_ShowsAPlaceholderWhenNoTrackersAreConfigured_ConfigContent,
  Tests_Cli_Commands_Deploy_PrintLinksSummary_ShowsAPlaceholderWhenNoTrackersAreConfigured_MinimalConfig,
  Tests_Cli_Commands_Deploy_PrintLinksSummary_ShowsAPlaceholderWhenNoTrackersAreConfigured_Output,
  Tests_Cli_Commands_Deploy_PrintLinksSummary_TempDir,
  Tests_Cli_Commands_Deploy_PrintLinksSummary_TempDirPath,
  Tests_Cli_Commands_Deploy_Prompts_Actual,
  Tests_Cli_Commands_Deploy_Prompts_PromptsDefault,
  Tests_Cli_Commands_Deploy_ResolveAccountId_AsksWhichAccountToUseInATerminal_AccountId,
  Tests_Cli_Commands_Deploy_ResolveAccountId_ExplainsHowToPickAnAccountWithoutATerminal_Attempt,
  Tests_Cli_Commands_Deploy_ResolveAccountId_OriginalAccountId,
  Tests_Cli_Commands_Deploy_ResolveAccountId_ReadsTheAccountIdFromTheWorkerEnvFileBeforeTheShell_FromEnvFile,
  Tests_Cli_Commands_Deploy_ResolveAccountId_ReadsTheAccountIdFromTheWorkerEnvFileBeforeTheShell_FromShell,
  Tests_Cli_Commands_Deploy_ResolveAccountId_RejectsAMalformedAccountIdWithoutRepeatingIt_Attempt,
  Tests_Cli_Commands_Deploy_ResolveAccountId_RejectsAnAccountIdTheTokenCannotReachEvenWithOneAccountNamingOnlyItsLastCharacters_Attempt,
  Tests_Cli_Commands_Deploy_ResolveAccountId_ReturnsUndefinedWhenTheAccountChoiceIsCancelled_AccountId,
  Tests_Cli_Commands_Deploy_ResolveAccountId_StopsWhenTheTokenCannotListAccounts_Attempt,
  Tests_Cli_Commands_Deploy_ResolveAccountId_StopsWhenTheTokenReachesNoAccount_Attempt,
  Tests_Cli_Commands_Deploy_ResolveAccountId_StripsControlCharactersFromAccountNamesInThePicker_Question,
  Tests_Cli_Commands_Deploy_ResolveAccountId_TempDir,
  Tests_Cli_Commands_Deploy_ResolveAccountId_UsesTheOnlyAccountTheTokenCanReach_AccountId,
  Tests_Cli_Commands_Deploy_ResolvePublicHost_LooksTheWorkersDevHostUpOncePerRunAndTriesAgainAfterAFailure_ConfigPath,
  Tests_Cli_Commands_Deploy_ResolvePublicHost_LooksTheWorkersDevHostUpOncePerRunAndTriesAgainAfterAFailure_First,
  Tests_Cli_Commands_Deploy_ResolvePublicHost_LooksTheWorkersDevHostUpOncePerRunAndTriesAgainAfterAFailure_Second,
  Tests_Cli_Commands_Deploy_ResolvePublicHost_LooksTheWorkersDevHostUpOncePerRunAndTriesAgainAfterAFailure_Settings,
  Tests_Cli_Commands_Deploy_ResolvePublicHost_LooksTheWorkersDevHostUpOncePerRunAndTriesAgainAfterAFailure_SubdomainSpy,
  Tests_Cli_Commands_Deploy_ResolvePublicHost_ReturnsTheBaseDomainWithoutAskingCloudflare_Host,
  Tests_Cli_Commands_Deploy_ResolvePublicHost_ReturnsTheBaseDomainWithoutAskingCloudflare_SubdomainSpy,
  Tests_Cli_Commands_Deploy_ResolvePublicHost_TempDir,
  Tests_Cli_Commands_Deploy_SaveEnvToken_AppendsTheTokenWhenTheFileExistsWithoutTheKey_Content,
  Tests_Cli_Commands_Deploy_SaveEnvToken_CreatesTheEnvFileAndWritesTheTokenWhenNoFileExists_Content,
  Tests_Cli_Commands_Deploy_SaveEnvToken_OverwritesAnExistingTokenInTheEnvFile_Content,
  Tests_Cli_Commands_Deploy_SaveEnvToken_PreservesOtherLinesWhenOverwritingAnExistingToken_Content,
  Tests_Cli_Commands_Deploy_SaveEnvToken_PreservesOtherLinesWhenOverwritingAnExistingToken_PreExistingContent,
  Tests_Cli_Commands_Deploy_SaveEnvToken_PreservesOtherLinesWhenOverwritingAnExistingToken_PreExistingLines,
  Tests_Cli_Commands_Deploy_TempConfigHome,
  Tests_Cli_Commands_Deploy_TempDirPath,
  Tests_Cli_Commands_Deploy_TwoAccounts,
  Tests_Cli_Commands_Deploy_WorkerDir,
} from '../../../types/tests/cli/commands/deploy.test.d.ts';

function chalkIdentity(s: Tests_Cli_Commands_Deploy_ChalkIdentity_S): Tests_Cli_Commands_Deploy_ChalkIdentity_Returns {
  return s;
}

function getWrittenOutput(): Tests_Cli_Commands_Deploy_GetWrittenOutput_Returns {
  const writeUnknown: Tests_Cli_Commands_Deploy_GetWrittenOutput_WriteUnknown = process.stdout.write;
  const writeSpy: Tests_Cli_Commands_Deploy_GetWrittenOutput_WriteSpy = writeUnknown as Tests_Cli_Commands_Deploy_GetWrittenOutput_WriteSpy;
  const calls: Tests_Cli_Commands_Deploy_GetWrittenOutput_Calls = writeSpy['mock']['calls'];

  return calls.map((call) => call[0]).join('');
}

vi.mock('chalk', () => {
  const chalkDefault: Tests_Cli_Commands_Deploy_Chalk_ChalkDefault = {
    bold: chalkIdentity,
    cyan: chalkIdentity,
    gray: chalkIdentity,
    green: chalkIdentity,
  };

  return {
    default: chalkDefault,
  };
});

// Passes every call through to the real prompts, so tests can still inject answers and read the questions asked.
vi.mock('prompts', async (importOriginal) => {
  const actual: Tests_Cli_Commands_Deploy_Prompts_Actual = await importOriginal();
  const promptsDefault: Tests_Cli_Commands_Deploy_Prompts_PromptsDefault = Object.assign(vi.fn(actual['default']), {
    inject: actual['default']['inject'],
  });

  return {
    default: promptsDefault,
  };
});

const envTokenKey: Tests_Cli_Commands_Deploy_EnvTokenKey = 'CLOUDFLARE_API_TOKEN';

const accountIdKey: Tests_Cli_Commands_Deploy_AccountIdKey = 'CLOUDFLARE_ACCOUNT_ID';

const twoAccounts: Tests_Cli_Commands_Deploy_TwoAccounts = [
  {
    id: '1111111111111111111111111111aaaa',
    name: 'Personal',
  },
  {
    id: '2222222222222222222222222222bbbb',
    name: 'Company',
  },
];

let originalCwd: Tests_Cli_Commands_Deploy_OriginalCwd = undefined;
let originalXdgConfigHome: Tests_Cli_Commands_Deploy_OriginalXdgConfigHome = undefined;
let tempConfigHome: Tests_Cli_Commands_Deploy_TempConfigHome = undefined;
let deployModule: Tests_Cli_Commands_Deploy_DeployModule = undefined;
let envFilePath: Tests_Cli_Commands_Deploy_EnvFilePath = undefined;
let workerDir: Tests_Cli_Commands_Deploy_WorkerDir = '';

/*
 * XDG_CONFIG_HOME and cwd are redirected to a temp directory before tests run
 * so the worker folder that loadEnvToken()/saveEnvToken() are given is never the
 * real user or repo folder.
 */
beforeAll(async () => {
  originalCwd = process.cwd();
  originalXdgConfigHome = process.env['XDG_CONFIG_HOME'];

  const osTmpDir: Tests_Cli_Commands_Deploy_OsTmpDir = tmpdir();
  const tempDirPath: Tests_Cli_Commands_Deploy_TempDirPath = join(osTmpDir, 'bsl-test-');

  tempConfigHome = mkdtempSync(tempDirPath);

  Reflect.set(process.env, 'XDG_CONFIG_HOME', tempConfigHome);

  process.chdir(tempConfigHome);

  deployModule = await import('../../../cli/commands/deploy.js');

  const configDir: Tests_Cli_Commands_Deploy_ConfigDir = Bootstrap.getConfigSubdir(APP_NAME, DEFAULT_WORKER_FOLDER);

  envFilePath = join(configDir, '.env');
  workerDir = configDir;

  return;
});

afterAll(() => {
  if (originalCwd !== undefined) {
    process.chdir(originalCwd);
  }

  if (originalXdgConfigHome !== undefined) {
    Reflect.set(process.env, 'XDG_CONFIG_HOME', originalXdgConfigHome);
  } else {
    Reflect.deleteProperty(process.env, 'XDG_CONFIG_HOME');
  }

  if (tempConfigHome !== undefined && existsSync(tempConfigHome) === true) {
    rmSync(tempConfigHome, { recursive: true });
  }

  return;
});

describe('loadEnvToken', () => {
  beforeEach(() => {
    Reflect.deleteProperty(process.env, envTokenKey);

    if (envFilePath !== undefined && existsSync(envFilePath) === true) {
      rmSync(envFilePath);
    }

    return;
  });

  afterEach(() => {
    resetTrackedWorkerEnv();

    if (envFilePath !== undefined && existsSync(envFilePath) === true) {
      rmSync(envFilePath);
    }

    return;
  });

  it('returns undefined when the env file does not exist', () => {
    const result: Tests_Cli_Commands_Deploy_LoadEnvToken_ReturnsUndefinedWhenTheEnvFileDoesNotExist_Result = deployModule!.loadEnvToken(workerDir);

    expect(result).toBeUndefined();

    return;
  });

  it('reads back a token after the first write', () => {
    deployModule!.saveEnvToken('first-token-abc', workerDir);

    const result: Tests_Cli_Commands_Deploy_LoadEnvToken_ReadsBackATokenAfterTheFirstWrite_Result = deployModule!.loadEnvToken(workerDir);

    expect(result).toBe('first-token-abc');

    return;
  });

  it('reads back the replaced token after an existing key is overwritten', () => {
    deployModule!.saveEnvToken('original-token', workerDir);

    deployModule!.saveEnvToken('replaced-token', workerDir);

    const result: Tests_Cli_Commands_Deploy_LoadEnvToken_ReadsBackTheReplacedTokenAfterAnExistingKeyIsOverwritten_Result = deployModule!.loadEnvToken(workerDir);

    expect(result).toBe('replaced-token');

    return;
  });

  it('prefers the env file over the environment variable', () => {
    deployModule!.saveEnvToken('file-token-xyz', workerDir);

    Reflect.set(process.env, envTokenKey, 'env-token-abc');

    const result: Tests_Cli_Commands_Deploy_LoadEnvToken_PrefersTheEnvFileOverTheEnvironmentVariable_Result = deployModule!.loadEnvToken(workerDir);

    expect(result).toBe('file-token-xyz');

    return;
  });

  it('falls through to the env file when the environment variable is an empty string', () => {
    deployModule!.saveEnvToken('file-fallback-token', workerDir);

    Reflect.set(process.env, envTokenKey, '');

    const result: Tests_Cli_Commands_Deploy_LoadEnvToken_FallsThroughToTheEnvFileWhenTheEnvironmentVariableIsAnEmptyString_Result = deployModule!.loadEnvToken(workerDir);

    expect(result).toBe('file-fallback-token');

    return;
  });

  return;
});

describe('saveEnvToken', () => {
  beforeEach(() => {
    Reflect.deleteProperty(process.env, envTokenKey);

    if (envFilePath !== undefined && existsSync(envFilePath) === true) {
      rmSync(envFilePath);
    }

    return;
  });

  afterEach(() => {
    resetTrackedWorkerEnv();

    if (envFilePath !== undefined && existsSync(envFilePath) === true) {
      rmSync(envFilePath);
    }

    return;
  });

  it('creates the env file and writes the token when no file exists', () => {
    deployModule!.saveEnvToken('new-token-123', workerDir);

    const content: Tests_Cli_Commands_Deploy_SaveEnvToken_CreatesTheEnvFileAndWritesTheTokenWhenNoFileExists_Content = readFileSync(envFilePath!, 'utf-8');

    expect(content).toBe(`${envTokenKey}=new-token-123\n`);

    return;
  });

  it('appends the token when the file exists without the key', () => {
    writeFileSync(envFilePath!, 'OTHER_VAR=hello\n');

    deployModule!.saveEnvToken('appended-token', workerDir);

    const content: Tests_Cli_Commands_Deploy_SaveEnvToken_AppendsTheTokenWhenTheFileExistsWithoutTheKey_Content = readFileSync(envFilePath!, 'utf-8');

    expect(content).toContain('OTHER_VAR=hello');

    expect(content).toContain(`${envTokenKey}=appended-token`);

    return;
  });

  it('overwrites an existing token in the env file', () => {
    writeFileSync(envFilePath!, `${envTokenKey}=old-token\n`);

    deployModule!.saveEnvToken('new-token-456', workerDir);

    const content: Tests_Cli_Commands_Deploy_SaveEnvToken_OverwritesAnExistingTokenInTheEnvFile_Content = readFileSync(envFilePath!, 'utf-8');

    expect(content).toContain(`${envTokenKey}=new-token-456`);

    expect(content).not.toContain('old-token');

    return;
  });

  it('preserves other lines when overwriting an existing token', () => {
    const preExistingLines: Tests_Cli_Commands_Deploy_SaveEnvToken_PreservesOtherLinesWhenOverwritingAnExistingToken_PreExistingLines = [
      'OTHER_VAR=hello',
      `${envTokenKey}=old-token`,
      '',
    ];

    const preExistingContent: Tests_Cli_Commands_Deploy_SaveEnvToken_PreservesOtherLinesWhenOverwritingAnExistingToken_PreExistingContent = preExistingLines.join('\n');

    writeFileSync(envFilePath!, preExistingContent);

    deployModule!.saveEnvToken('new-token-789', workerDir);

    const content: Tests_Cli_Commands_Deploy_SaveEnvToken_PreservesOtherLinesWhenOverwritingAnExistingToken_Content = readFileSync(envFilePath!, 'utf-8');

    expect(content).toContain('OTHER_VAR=hello');

    expect(content).toContain(`${envTokenKey}=new-token-789`);

    expect(content).not.toContain('old-token');

    return;
  });

  return;
});

describe('printLinksSummary', () => {
  let tempDir: Tests_Cli_Commands_Deploy_PrintLinksSummary_TempDir = undefined;
  let configPath: Tests_Cli_Commands_Deploy_PrintLinksSummary_ConfigPath = undefined;

  beforeEach(() => {
    const osTmpDir: Tests_Cli_Commands_Deploy_PrintLinksSummary_OsTmpDir = tmpdir();
    const tempDirPath: Tests_Cli_Commands_Deploy_PrintLinksSummary_TempDirPath = join(osTmpDir, 'bsl-test-');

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

  it('includes the link shortcode and redirect URL in the output', () => {
    const validConfig: Tests_Cli_Commands_Deploy_PrintLinksSummary_IncludesTheLinkShortcodeAndRedirectURLInTheOutput_ValidConfig = {
      settings: {
        worker_name: 'test-worker',
        base_domain: 'bsl.example.com',
        show_response_output: false,
      },
      links: {
        fallback_url: 'https://example.com',
        items: [{
          shortcode: '/gh',
          http_response: 302 as const,
          redirect_url: 'https://github.com/example',
        }],
      },
      trackers: [],
    };

    const configContent: Tests_Cli_Commands_Deploy_PrintLinksSummary_IncludesTheLinkShortcodeAndRedirectURLInTheOutput_ConfigContent = JSON.stringify(validConfig, null, 2);

    writeFileSync(configPath!, configContent);

    deployModule!.printLinksSummary(configPath!, 'bsl.example.com');

    const output: Tests_Cli_Commands_Deploy_PrintLinksSummary_IncludesTheLinkShortcodeAndRedirectURLInTheOutput_Output = getWrittenOutput();

    expect(output).toContain('/gh');

    expect(output).toContain('https://github.com/example');

    return;
  });

  it('includes the fallback URL in the output', () => {
    const validConfig: Tests_Cli_Commands_Deploy_PrintLinksSummary_IncludesTheFallbackURLInTheOutput_ValidConfig = {
      settings: {
        worker_name: 'test-worker',
        base_domain: 'bsl.example.com',
        show_response_output: false,
      },
      links: {
        fallback_url: 'https://fallback.example.com',
        items: [],
      },
      trackers: [],
    };

    const configContent: Tests_Cli_Commands_Deploy_PrintLinksSummary_IncludesTheFallbackURLInTheOutput_ConfigContent = JSON.stringify(validConfig, null, 2);

    writeFileSync(configPath!, configContent);

    deployModule!.printLinksSummary(configPath!, 'bsl.example.com');

    const output: Tests_Cli_Commands_Deploy_PrintLinksSummary_IncludesTheFallbackURLInTheOutput_Output = getWrittenOutput();

    expect(output).toContain('https://fallback.example.com');

    return;
  });

  it('excludes tracker secret fields from the output', () => {
    const validConfig: Tests_Cli_Commands_Deploy_PrintLinksSummary_ExcludesTrackerSecretFieldsFromTheOutput_ValidConfig = {
      settings: {
        worker_name: 'test-worker',
        base_domain: 'bsl.example.com',
        show_response_output: false,
      },
      links: {
        fallback_url: 'https://example.com',
        items: [],
      },
      trackers: [
        {
          type: 'ga4' as const,
          name: 'ga4-tracker',
          measurement_id: 'G-XXXXXXXXXX',
          api_secret: 'super-secret-ga4-value',
        },
        {
          type: 'ntfy' as const,
          name: 'ntfy-tracker',
          server: 'https://ntfy.example.com',
          topic: 'bsl-clicks',
          token: 'tk_super-secret-ntfy-token',
        },
      ],
    };

    const configContent: Tests_Cli_Commands_Deploy_PrintLinksSummary_ExcludesTrackerSecretFieldsFromTheOutput_ConfigContent = JSON.stringify(validConfig, null, 2);

    writeFileSync(configPath!, configContent);

    deployModule!.printLinksSummary(configPath!, 'bsl.example.com');

    const output: Tests_Cli_Commands_Deploy_PrintLinksSummary_ExcludesTrackerSecretFieldsFromTheOutput_Output = getWrittenOutput();

    expect(output).not.toContain('super-secret-ga4-value');

    expect(output).not.toContain('tk_super-secret-ntfy-token');

    expect(output).toContain('ga4-tracker');

    expect(output).toContain('ntfy-tracker');

    return;
  });

  it('shows a placeholder when no shortcodes are configured', () => {
    const minimalConfig: Tests_Cli_Commands_Deploy_PrintLinksSummary_ShowsAPlaceholderWhenNoShortcodesAreConfigured_MinimalConfig = {
      settings: {
        worker_name: 'test-worker',
        base_domain: 'bsl.example.com',
        show_response_output: false,
      },
      links: {
        fallback_url: 'https://example.com',
        items: [],
      },
      trackers: [],
    };

    const configContent: Tests_Cli_Commands_Deploy_PrintLinksSummary_ShowsAPlaceholderWhenNoShortcodesAreConfigured_ConfigContent = JSON.stringify(minimalConfig, null, 2);

    writeFileSync(configPath!, configContent);

    deployModule!.printLinksSummary(configPath!, 'bsl.example.com');

    const output: Tests_Cli_Commands_Deploy_PrintLinksSummary_ShowsAPlaceholderWhenNoShortcodesAreConfigured_Output = getWrittenOutput();

    expect(output).toContain('No shortcodes configured.');

    return;
  });

  it('shows a placeholder when no trackers are configured', () => {
    const minimalConfig: Tests_Cli_Commands_Deploy_PrintLinksSummary_ShowsAPlaceholderWhenNoTrackersAreConfigured_MinimalConfig = {
      settings: {
        worker_name: 'test-worker',
        base_domain: 'bsl.example.com',
        show_response_output: false,
      },
      links: {
        fallback_url: 'https://example.com',
        items: [],
      },
      trackers: [],
    };

    const configContent: Tests_Cli_Commands_Deploy_PrintLinksSummary_ShowsAPlaceholderWhenNoTrackersAreConfigured_ConfigContent = JSON.stringify(minimalConfig, null, 2);

    writeFileSync(configPath!, configContent);

    deployModule!.printLinksSummary(configPath!, 'bsl.example.com');

    const output: Tests_Cli_Commands_Deploy_PrintLinksSummary_ShowsAPlaceholderWhenNoTrackersAreConfigured_Output = getWrittenOutput();

    expect(output).toContain('No trackers configured.');

    return;
  });

  it('does not print undefined when the fallback URL is missing', () => {
    const noFallbackConfig: Tests_Cli_Commands_Deploy_PrintLinksSummary_DoesNotPrintUndefinedWhenTheFallbackURLIsMissing_NoFallbackConfig = {
      settings: {
        worker_name: 'test-worker',
        base_domain: 'bsl.example.com',
        show_response_output: false,
      },
      links: {
        items: [],
      },
      trackers: [],
    };

    const configContent: Tests_Cli_Commands_Deploy_PrintLinksSummary_DoesNotPrintUndefinedWhenTheFallbackURLIsMissing_ConfigContent = JSON.stringify(noFallbackConfig, null, 2);

    writeFileSync(configPath!, configContent);

    deployModule!.printLinksSummary(configPath!, 'bsl.example.com');

    const output: Tests_Cli_Commands_Deploy_PrintLinksSummary_DoesNotPrintUndefinedWhenTheFallbackURLIsMissing_Output = getWrittenOutput();

    expect(output).not.toContain('undefined');

    return;
  });

  return;
});

describe('printAppAccessHint', () => {
  let tempDir: Tests_Cli_Commands_Deploy_PrintAppAccessHint_TempDir = undefined;
  let configPath: Tests_Cli_Commands_Deploy_PrintAppAccessHint_ConfigPath = undefined;

  beforeEach(() => {
    const osTmpDir: Tests_Cli_Commands_Deploy_PrintAppAccessHint_OsTmpDir = tmpdir();
    const tempDirPath: Tests_Cli_Commands_Deploy_PrintAppAccessHint_TempDirPath = join(osTmpDir, 'bsl-test-');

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

  it('names each app access user and the qr command without printing access keys', () => {
    const appAccessConfig: Tests_Cli_Commands_Deploy_PrintAppAccessHint_NamesEachAppAccessUserAndTheQrCommandWithoutPrintingAccessKeys_AppAccessConfig = {
      settings: {
        worker_name: 'test-worker',
        base_domain: 'bsl.example.com',
        show_response_output: false,
      },
      links: {
        items: [],
      },
      trackers: [],
      app_access: {
        users: [
          {
            username: 'jane',
            access_key: 'apple-river-stone-cloud-maple',
          },
          {
            username: 'sam',
            access_key: 'ocean-tiger-paper-lamp-frost',
          },
        ],
      },
    };

    const configContent: Tests_Cli_Commands_Deploy_PrintAppAccessHint_NamesEachAppAccessUserAndTheQrCommandWithoutPrintingAccessKeys_ConfigContent = JSON.stringify(appAccessConfig, null, 2);

    writeFileSync(configPath!, configContent);

    deployModule!.printAppAccessHint(configPath!);

    const output: Tests_Cli_Commands_Deploy_PrintAppAccessHint_NamesEachAppAccessUserAndTheQrCommandWithoutPrintingAccessKeys_Output = getWrittenOutput();

    expect(output).toContain('npx branded-short-links access qr <username>');

    expect(output).toContain('jane, sam');

    expect(output).not.toContain('apple-river-stone-cloud-maple');

    return;
  });

  it('adds --worker for a config in a worker folder', () => {
    const workerConfigPath: Tests_Cli_Commands_Deploy_PrintAppAccessHint_AddsWorkerForAConfigInAWorkerFolder_WorkerConfigPath = join(workerDir, 'config.json');
    const workerConfig: Tests_Cli_Commands_Deploy_PrintAppAccessHint_AddsWorkerForAConfigInAWorkerFolder_WorkerConfig = {
      settings: {
        worker_name: 'test-worker',
        base_domain: 'bsl.example.com',
        show_response_output: false,
      },
      links: {
        items: [],
      },
      trackers: [],
      app_access: {
        users: [{
          username: 'jane',
          access_key: 'apple-river-stone-cloud-maple',
        }],
      },
    };

    writeFileSync(workerConfigPath, JSON.stringify(workerConfig, null, 2));

    try {
      deployModule!.printAppAccessHint(workerConfigPath);

      expect(getWrittenOutput()).toContain('To set up the BSL app, run "npx branded-short-links access qr <username> --worker default" for: jane');
    } finally {
      rmSync(workerConfigPath, { force: true });
    }

    return;
  });

  it('prints nothing when app access has no users', () => {
    const noAppAccessConfig: Tests_Cli_Commands_Deploy_PrintAppAccessHint_PrintsNothingWhenAppAccessHasNoUsers_NoAppAccessConfig = {
      settings: {
        worker_name: 'test-worker',
        base_domain: 'bsl.example.com',
        show_response_output: false,
      },
      links: {
        items: [],
      },
      trackers: [],
    };

    const configContent: Tests_Cli_Commands_Deploy_PrintAppAccessHint_PrintsNothingWhenAppAccessHasNoUsers_ConfigContent = JSON.stringify(noAppAccessConfig, null, 2);

    writeFileSync(configPath!, configContent);

    deployModule!.printAppAccessHint(configPath!);

    const output: Tests_Cli_Commands_Deploy_PrintAppAccessHint_PrintsNothingWhenAppAccessHasNoUsers_Output = getWrittenOutput();

    expect(output).toBe('');

    return;
  });

  return;
});

describe('checkCustomDomains', () => {
  afterEach(() => {
    vi.restoreAllMocks();

    return;
  });

  it('confirms attached custom domains that resolve publicly', async () => {
    const fetchSpy: Tests_Cli_Commands_Deploy_CheckCustomDomains_ConfirmsAttachedCustomDomainsThatResolvePublicly_FetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response(JSON.stringify({
      success: true,
      errors: [],
      result: [
        {
          hostname: 'example.com',
          service: 'bsl',
        },
        {
          hostname: 'www.example.com',
          service: 'bsl',
        },
      ],
    })));
    const pendingSpy: Tests_Cli_Commands_Deploy_CheckCustomDomains_ConfirmsAttachedCustomDomainsThatResolvePublicly_PendingSpy = vi.spyOn(PublicDnsAdapter, 'findPendingRecords').mockResolvedValue([]);
    const infoSpy: Tests_Cli_Commands_Deploy_CheckCustomDomains_ConfirmsAttachedCustomDomainsThatResolvePublicly_InfoSpy = vi.spyOn(Logger, 'info').mockImplementation(() => undefined);

    await deployModule!.checkCustomDomains('token', {
      zoneId: 'zone-id',
      accountId: 'account-id',
      zoneName: 'example.com',
    }, 'bsl', 'example.com');

    expect(String(fetchSpy.mock.calls[0]![0])).toBe('https://api.cloudflare.com/client/v4/accounts/account-id/workers/domains?zone_id=zone-id');

    expect(pendingSpy).toHaveBeenCalledWith([
      {
        type: 'A',
        name: 'example.com',
        content: undefined,
      },
      {
        type: 'A',
        name: 'www.example.com',
        content: undefined,
      },
    ]);

    expect(infoSpy).toHaveBeenCalledWith('Custom domains are attached to the Worker and resolve publicly.');

    return;
  });

  it('warns about hosts that are not attached or do not resolve yet', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response(JSON.stringify({
      success: true,
      errors: [],
      result: [{
        hostname: 'example.com',
        service: 'bsl',
      }],
    })));

    vi.spyOn(PublicDnsAdapter, 'findPendingRecords').mockResolvedValue(['A example.com']);

    vi.spyOn(Logger, 'info').mockImplementation(() => undefined);

    const warnSpy: Tests_Cli_Commands_Deploy_CheckCustomDomains_WarnsAboutHostsThatAreNotAttachedOrDoNotResolveYet_WarnSpy = vi.spyOn(Logger, 'warn').mockImplementation(() => undefined);

    await deployModule!.checkCustomDomains('token', {
      zoneId: 'zone-id',
      accountId: 'account-id',
      zoneName: 'example.com',
    }, 'bsl', 'example.com');

    expect(warnSpy).toHaveBeenCalledWith('"www.example.com" is not attached to the "bsl" Worker. Check Workers & Pages > bsl > Settings > Domains & Routes in the Cloudflare dashboard.');

    expect(warnSpy).toHaveBeenCalledWith('These custom domains don\'t resolve on public DNS yet: A example.com. Short links there start working once they do; deploy again later to check.');

    return;
  });

  it('warns when cloudflare cannot list the custom domains', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response(JSON.stringify({
      success: false,
      errors: [{
        code: 10000,
        message: 'Authentication error',
      }],
      result: null,
    }), { status: 403 }));

    vi.spyOn(Logger, 'info').mockImplementation(() => undefined);

    const pendingSpy: Tests_Cli_Commands_Deploy_CheckCustomDomains_WarnsWhenCloudflareCannotListTheCustomDomains_PendingSpy = vi.spyOn(PublicDnsAdapter, 'findPendingRecords');
    const warnSpy: Tests_Cli_Commands_Deploy_CheckCustomDomains_WarnsWhenCloudflareCannotListTheCustomDomains_WarnSpy = vi.spyOn(Logger, 'warn').mockImplementation(() => undefined);

    await deployModule!.checkCustomDomains('token', {
      zoneId: 'zone-id',
      accountId: 'account-id',
      zoneName: 'example.com',
    }, 'bsl', 'example.com');

    expect(warnSpy.mock.calls[0]![0]).toContain('Could not read the Worker\'s custom domains from Cloudflare');

    expect(pendingSpy).not.toHaveBeenCalled();

    return;
  });

  it('skips the dns check when public dns cannot be reached', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response(JSON.stringify({
      success: true,
      errors: [],
      result: [
        {
          hostname: 'example.com',
          service: 'bsl',
        },
        {
          hostname: 'www.example.com',
          service: 'bsl',
        },
      ],
    })));

    vi.spyOn(PublicDnsAdapter, 'findPendingRecords').mockRejectedValue(new PublicDnsUnreachableError('cloudflare-dns.com'));

    const infoSpy: Tests_Cli_Commands_Deploy_CheckCustomDomains_SkipsTheDnsCheckWhenPublicDnsCannotBeReached_InfoSpy = vi.spyOn(Logger, 'info').mockImplementation(() => undefined);
    const warnSpy: Tests_Cli_Commands_Deploy_CheckCustomDomains_SkipsTheDnsCheckWhenPublicDnsCannotBeReached_WarnSpy = vi.spyOn(Logger, 'warn').mockImplementation(() => undefined);

    await deployModule!.checkCustomDomains('token', {
      zoneId: 'zone-id',
      accountId: 'account-id',
      zoneName: 'example.com',
    }, 'bsl', 'example.com');

    expect(warnSpy).toHaveBeenCalledWith('Couldn\'t reach public DNS (cloudflare-dns.com), so the custom domain check was skipped.');

    expect(warnSpy).toHaveBeenCalledTimes(1);

    expect(infoSpy).not.toHaveBeenCalledWith('Custom domains are attached to the Worker and resolve publicly.');

    return;
  });

  return;
});

describe('deploy', () => {
  afterEach(() => {
    vi.restoreAllMocks();

    return;
  });

  it('passes worker token to wrangler without mutating process env', async () => {
    const tempDir: Tests_Cli_Commands_Deploy_Deploy_PassesWorkerTokenToWranglerWithoutMutatingProcessEnv_TempDir = mkdtempSync(join(tmpdir(), 'bsl-deploy-token-'));
    const configPath: Tests_Cli_Commands_Deploy_Deploy_PassesWorkerTokenToWranglerWithoutMutatingProcessEnv_ConfigPath = join(tempDir, 'config.json');
    const originalToken: Tests_Cli_Commands_Deploy_Deploy_PassesWorkerTokenToWranglerWithoutMutatingProcessEnv_OriginalToken = process.env[envTokenKey];

    try {
      writeFileSync(configPath, JSON.stringify({
        settings: {
          worker_name: 'test-worker',
          base_domain: 'bsl.example.com',
          show_response_output: false,
        },
        links: {
          items: [],
        },
        trackers: [],
      }, null, 2), 'utf-8');
      writeFileSync(join(tempDir, '.env'), 'CLOUDFLARE_API_TOKEN=worker-scoped-token\n', 'utf-8');

      Reflect.set(process.env, envTokenKey, 'shell-other-token');

      vi.spyOn(Logger, 'info').mockImplementation(() => undefined);

      vi.spyOn(Logger, 'warn').mockImplementation(() => undefined);

      vi.spyOn(process.stdout, 'write').mockImplementation(() => true);

      vi.spyOn(CloudflareClient, 'verifyToken').mockResolvedValue(true);

      vi.spyOn(CloudflareClient, 'findZone').mockResolvedValue({
        zoneId: 'zone-id',
        accountId: 'account-id',
        zoneName: 'example.com',
      });

      vi.spyOn(CloudflareClient, 'findMissingPermissions').mockResolvedValue([]);

      vi.spyOn(CloudflareClient, 'listWorkerDomains').mockResolvedValue([]);

      const listAccountsSpy: Tests_Cli_Commands_Deploy_Deploy_PassesWorkerTokenToWranglerWithoutMutatingProcessEnv_ListAccountsSpy = vi.spyOn(CloudflareClient, 'listAccounts');
      const subdomainSpy: Tests_Cli_Commands_Deploy_Deploy_PassesWorkerTokenToWranglerWithoutMutatingProcessEnv_SubdomainSpy = vi.spyOn(CloudflareClient, 'getWorkersSubdomain');

      vi.spyOn(PublicDnsAdapter, 'findPendingRecords').mockResolvedValue([]);

      const wranglerDeploySpy: Tests_Cli_Commands_Deploy_Deploy_PassesWorkerTokenToWranglerWithoutMutatingProcessEnv_WranglerDeploySpy = vi.spyOn(WranglerAdapter, 'deploy').mockReturnValue(true);

      await deployModule!.deploy(configPath, false);

      expect(wranglerDeploySpy).toHaveBeenCalledWith(join(tempDir, 'wrangler.toml'), 'worker-scoped-token', 'account-id');

      // A custom domain names its account through the zone, so no account or subdomain lookup runs.
      expect(listAccountsSpy).not.toHaveBeenCalled();

      expect(subdomainSpy).not.toHaveBeenCalled();

      expect(process.env[envTokenKey]).toBe('shell-other-token');
    } finally {
      if (originalToken === undefined) {
        Reflect.deleteProperty(process.env, envTokenKey);
      } else {
        Reflect.set(process.env, envTokenKey, originalToken);
      }

      rmSync(tempDir, {
        recursive: true,
        force: true,
      });
    }

    return;
  });

  return;
});

describe('resolveAccountId', () => {
  let tempDir: Tests_Cli_Commands_Deploy_ResolveAccountId_TempDir = '';
  let originalAccountId: Tests_Cli_Commands_Deploy_ResolveAccountId_OriginalAccountId = undefined;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'bsl-account-'));
    originalAccountId = process.env[accountIdKey];

    Reflect.deleteProperty(process.env, accountIdKey);

    return;
  });

  afterEach(() => {
    vi.restoreAllMocks();

    if (originalAccountId === undefined) {
      Reflect.deleteProperty(process.env, accountIdKey);
    } else {
      Reflect.set(process.env, accountIdKey, originalAccountId);
    }

    rmSync(tempDir, {
      recursive: true,
      force: true,
    });

    return;
  });

  it('strips control characters from account names in the picker', async () => {
    vi.spyOn(CloudflareClient, 'listAccounts').mockResolvedValue([
      {
        id: '1111111111111111111111111111aaaa',
        name: 'Per\u0000so\u001bnal',
      },
      {
        id: '2222222222222222222222222222bbbb',
        name: 'Com\u0007pa\u009bny\u007f',
      },
    ]);

    vi.spyOn(Logger, 'info').mockImplementation(() => undefined);

    prompts.inject(['2222222222222222222222222222bbbb']);

    await deployModule!.resolveAccountId('token', tempDir, true);

    const question: Tests_Cli_Commands_Deploy_ResolveAccountId_StripsControlCharactersFromAccountNamesInThePicker_Question = JSON.stringify(vi.mocked(prompts).mock.lastCall);

    expect(question).toContain('"title":"Personal (1111111111111111111111111111aaaa)"');

    expect(question).toContain('"title":"Company (2222222222222222222222222222bbbb)"');

    return;
  });

  it('uses the only account the token can reach', async () => {
    vi.spyOn(CloudflareClient, 'listAccounts').mockResolvedValue([{
      id: 'account-1',
      name: 'Personal',
    }]);

    const accountId: Tests_Cli_Commands_Deploy_ResolveAccountId_UsesTheOnlyAccountTheTokenCanReach_AccountId = await deployModule!.resolveAccountId('token', tempDir, false);

    expect(accountId).toBe('account-1');

    return;
  });

  it('reads the account id from the worker env file before the shell', async () => {
    vi.spyOn(CloudflareClient, 'listAccounts').mockResolvedValue(twoAccounts);

    writeFileSync(join(tempDir, '.env'), 'CLOUDFLARE_ACCOUNT_ID=2222222222222222222222222222bbbb\n', 'utf-8');

    Reflect.set(process.env, accountIdKey, '1111111111111111111111111111aaaa');

    const fromEnvFile: Tests_Cli_Commands_Deploy_ResolveAccountId_ReadsTheAccountIdFromTheWorkerEnvFileBeforeTheShell_FromEnvFile = await deployModule!.resolveAccountId('token', tempDir, false);

    expect(fromEnvFile).toBe('2222222222222222222222222222bbbb');

    rmSync(join(tempDir, '.env'));

    const fromShell: Tests_Cli_Commands_Deploy_ResolveAccountId_ReadsTheAccountIdFromTheWorkerEnvFileBeforeTheShell_FromShell = await deployModule!.resolveAccountId('token', tempDir, false);

    expect(fromShell).toBe('1111111111111111111111111111aaaa');

    return;
  });

  it('rejects an account id the token cannot reach, even with one account, naming only its last characters', async () => {
    vi.spyOn(CloudflareClient, 'listAccounts').mockResolvedValue(twoAccounts.slice(0, 1));

    Reflect.set(process.env, accountIdKey, '9999999999999999999999999999cccc');

    const attempt: Tests_Cli_Commands_Deploy_ResolveAccountId_RejectsAnAccountIdTheTokenCannotReachEvenWithOneAccountNamingOnlyItsLastCharacters_Attempt = deployModule!.resolveAccountId('token', tempDir, false);

    await expect(attempt).rejects.toThrow('CLOUDFLARE_ACCOUNT_ID ending in "cccc" is not an account this API token can reach.');

    await expect(deployModule!.resolveAccountId('token', tempDir, false)).rejects.not.toThrow('9999999999999999999999999999cccc');

    return;
  });

  it('rejects a malformed account id without repeating it', async () => {
    vi.spyOn(CloudflareClient, 'listAccounts').mockResolvedValue(twoAccounts);

    Reflect.set(process.env, accountIdKey, 'bad"secretish-id');

    const attempt: Tests_Cli_Commands_Deploy_ResolveAccountId_RejectsAMalformedAccountIdWithoutRepeatingIt_Attempt = deployModule!.resolveAccountId('token', tempDir, false);

    await expect(attempt).rejects.toThrow('is not a valid account ID. An account ID is 32 characters long and uses only 0-9 and a-f.');

    await expect(deployModule!.resolveAccountId('token', tempDir, false)).rejects.not.toThrow('secretish');

    return;
  });

  it('asks which account to use in a terminal', async () => {
    vi.spyOn(CloudflareClient, 'listAccounts').mockResolvedValue(twoAccounts);

    vi.spyOn(Logger, 'info').mockImplementation(() => undefined);

    prompts.inject(['2222222222222222222222222222bbbb']);

    const accountId: Tests_Cli_Commands_Deploy_ResolveAccountId_AsksWhichAccountToUseInATerminal_AccountId = await deployModule!.resolveAccountId('token', tempDir, true);

    expect(accountId).toBe('2222222222222222222222222222bbbb');

    return;
  });

  it('returns undefined when the account choice is cancelled', async () => {
    vi.spyOn(CloudflareClient, 'listAccounts').mockResolvedValue(twoAccounts);

    prompts.inject([new Error('cancelled')]);

    const accountId: Tests_Cli_Commands_Deploy_ResolveAccountId_ReturnsUndefinedWhenTheAccountChoiceIsCancelled_AccountId = await deployModule!.resolveAccountId('token', tempDir, true);

    expect(accountId).toBeUndefined();

    return;
  });

  it('explains how to pick an account without a terminal', async () => {
    vi.spyOn(CloudflareClient, 'listAccounts').mockResolvedValue(twoAccounts);

    const attempt: Tests_Cli_Commands_Deploy_ResolveAccountId_ExplainsHowToPickAnAccountWithoutATerminal_Attempt = deployModule!.resolveAccountId('token', tempDir, false);

    await expect(attempt).rejects.toThrow(`This API token can reach more than one Cloudflare account. Set CLOUDFLARE_ACCOUNT_ID in "${join(tempDir, '.env')}" or the environment, or run interactive mode.`);

    return;
  });

  it('stops when the token cannot list accounts', async () => {
    vi.spyOn(CloudflareClient, 'listAccounts').mockRejectedValue(new Error('Cloudflare API GET /accounts?page=1&per_page=50 failed: 10000: Authentication error'));

    Reflect.set(process.env, accountIdKey, '1111111111111111111111111111aaaa');

    const attempt: Tests_Cli_Commands_Deploy_ResolveAccountId_StopsWhenTheTokenCannotListAccounts_Attempt = deployModule!.resolveAccountId('token', tempDir, false);

    await expect(attempt).rejects.toThrow('10000: Authentication error');

    return;
  });

  it('stops when the token reaches no account', async () => {
    vi.spyOn(CloudflareClient, 'listAccounts').mockResolvedValue([]);

    const attempt: Tests_Cli_Commands_Deploy_ResolveAccountId_StopsWhenTheTokenReachesNoAccount_Attempt = deployModule!.resolveAccountId('token', tempDir, false);

    await expect(attempt).rejects.toThrow('This API token can\'t reach any Cloudflare account. Give it access to the account that should run the Worker at https://dash.cloudflare.com/profile/api-tokens, or create an account API token under Manage account > Account API tokens.');

    return;
  });

  return;
});

describe('deploy to workers.dev', () => {
  let tempDir: Tests_Cli_Commands_Deploy_DeployToWorkersDev_TempDir = '';
  let configPath: Tests_Cli_Commands_Deploy_DeployToWorkersDev_ConfigPath = '';

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'bsl-workers-dev-'));
    configPath = join(tempDir, 'config.json');

    writeFileSync(configPath, JSON.stringify({
      settings: {
        worker_name: 'test-worker',
        show_response_output: false,
      },
      links: {
        items: [{
          shortcode: '/gh',
          http_response: 301,
          redirect_url: 'https://github.com/example',
        }],
      },
      trackers: [],
    }, null, 2), 'utf-8');
    writeFileSync(join(tempDir, '.env'), 'CLOUDFLARE_API_TOKEN=worker-scoped-token\n', 'utf-8');

    vi.spyOn(Logger, 'info').mockImplementation(() => undefined);

    vi.spyOn(Logger, 'warn').mockImplementation(() => undefined);

    vi.spyOn(process.stdout, 'write').mockImplementation(() => true);

    vi.spyOn(CloudflareClient, 'verifyToken').mockResolvedValue(true);

    vi.spyOn(CloudflareClient, 'listAccounts').mockResolvedValue([{
      id: 'account-1',
      name: 'Personal',
    }]);

    return;
  });

  afterEach(() => {
    vi.restoreAllMocks();

    resetTrackedWorkerEnv();

    rmSync(tempDir, {
      recursive: true,
      force: true,
    });

    return;
  });

  it('deploys without a zone and prints the workers.dev address', async () => {
    const findZoneSpy: Tests_Cli_Commands_Deploy_DeployToWorkersDev_DeploysWithoutAZoneAndPrintsTheWorkersDevAddress_FindZoneSpy = vi.spyOn(CloudflareClient, 'findZone');
    const missingSpy: Tests_Cli_Commands_Deploy_DeployToWorkersDev_DeploysWithoutAZoneAndPrintsTheWorkersDevAddress_MissingSpy = vi.spyOn(CloudflareClient, 'findMissingPermissions').mockResolvedValue([]);
    const domainsSpy: Tests_Cli_Commands_Deploy_DeployToWorkersDev_DeploysWithoutAZoneAndPrintsTheWorkersDevAddress_DomainsSpy = vi.spyOn(CloudflareClient, 'listWorkerDomains');

    vi.spyOn(CloudflareClient, 'getWorkersSubdomain').mockResolvedValue('acme');

    const wranglerDeploySpy: Tests_Cli_Commands_Deploy_DeployToWorkersDev_DeploysWithoutAZoneAndPrintsTheWorkersDevAddress_WranglerDeploySpy = vi.spyOn(WranglerAdapter, 'deploy').mockReturnValue(true);

    await deployModule!.deploy(configPath, false);

    expect(findZoneSpy).not.toHaveBeenCalled();

    expect(domainsSpy).not.toHaveBeenCalled();

    expect(missingSpy).toHaveBeenCalledWith('worker-scoped-token', undefined, 'account-1', false);

    expect(wranglerDeploySpy).toHaveBeenCalledWith(join(tempDir, 'wrangler.toml'), 'worker-scoped-token', 'account-1');

    expect(readFileSync(join(tempDir, 'wrangler.toml'), 'utf-8')).toContain('workers_dev = true');

    expect(readFileSync(join(tempDir, 'wrangler.toml'), 'utf-8')).toContain('account_id = "account-1"');

    expect(vi.mocked(Logger['info']).mock.calls.map((call) => String(call[0])).join('\n')).toContain('Worker URL: https://test-worker.acme.workers.dev');

    expect(getWrittenOutput()).toContain('https://test-worker.acme.workers.dev/gh');

    return;
  });

  it('stops before uploading when the account has no workers.dev subdomain', async () => {
    vi.spyOn(CloudflareClient, 'findMissingPermissions').mockResolvedValue([]);

    vi.spyOn(CloudflareClient, 'getWorkersSubdomain').mockResolvedValue(undefined);

    const wranglerDeploySpy: Tests_Cli_Commands_Deploy_DeployToWorkersDev_StopsBeforeUploadingWhenTheAccountHasNoWorkersDevSubdomain_WranglerDeploySpy = vi.spyOn(WranglerAdapter, 'deploy').mockReturnValue(true);

    await expect(deployModule!.deploy(configPath, false)).rejects.toThrow('This Cloudflare account has no workers.dev subdomain yet, so the Worker would have no public address. Register one at https://dash.cloudflare.com/account-1/workers/onboarding, then run deploy again.');

    expect(wranglerDeploySpy).not.toHaveBeenCalled();

    return;
  });

  it('stops before uploading when the subdomain lookup fails', async () => {
    vi.spyOn(CloudflareClient, 'findMissingPermissions').mockResolvedValue([]);

    vi.spyOn(CloudflareClient, 'getWorkersSubdomain').mockRejectedValue(new Error('network down'));

    const wranglerDeploySpy: Tests_Cli_Commands_Deploy_DeployToWorkersDev_StopsBeforeUploadingWhenTheSubdomainLookupFails_WranglerDeploySpy = vi.spyOn(WranglerAdapter, 'deploy').mockReturnValue(true);

    await expect(deployModule!.deploy(configPath, false)).rejects.toThrow('network down');

    expect(wranglerDeploySpy).not.toHaveBeenCalled();

    return;
  });

  return;
});

describe('getWorkersDevUrl', () => {
  afterEach(() => {
    vi.restoreAllMocks();

    return;
  });

  it('builds the workers.dev address or returns undefined without a subdomain', async () => {
    vi.spyOn(CloudflareClient, 'getWorkersSubdomain').mockResolvedValueOnce('acme').mockResolvedValueOnce(undefined);

    const url: Tests_Cli_Commands_Deploy_GetWorkersDevUrl_BuildsTheWorkersDevAddressOrReturnsUndefinedWithoutASubdomain_Url = await deployModule!.getWorkersDevUrl('token', 'account-1', 'bsl');
    const missing: Tests_Cli_Commands_Deploy_GetWorkersDevUrl_BuildsTheWorkersDevAddressOrReturnsUndefinedWithoutASubdomain_Missing = await deployModule!.getWorkersDevUrl('token', 'account-1', 'bsl');

    expect(url).toBe('https://bsl.acme.workers.dev');

    expect(missing).toBeUndefined();

    return;
  });

  return;
});

describe('resolvePublicHost', () => {
  let tempDir: Tests_Cli_Commands_Deploy_ResolvePublicHost_TempDir = '';

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'bsl-public-host-'));

    writeFileSync(join(tempDir, '.env'), 'CLOUDFLARE_API_TOKEN=worker-scoped-token\n', 'utf-8');

    vi.spyOn(CloudflareClient, 'verifyToken').mockResolvedValue(true);

    vi.spyOn(CloudflareClient, 'listAccounts').mockResolvedValue([{
      id: 'account-1',
      name: 'Personal',
    }]);

    return;
  });

  afterEach(() => {
    vi.restoreAllMocks();

    rmSync(tempDir, {
      recursive: true,
      force: true,
    });

    return;
  });

  it('looks the workers.dev host up once per run and tries again after a failure', async () => {
    const configPath: Tests_Cli_Commands_Deploy_ResolvePublicHost_LooksTheWorkersDevHostUpOncePerRunAndTriesAgainAfterAFailure_ConfigPath = join(tempDir, 'config.json');
    const settings: Tests_Cli_Commands_Deploy_ResolvePublicHost_LooksTheWorkersDevHostUpOncePerRunAndTriesAgainAfterAFailure_Settings = {
      worker_name: 'cache-worker',
      show_response_output: false,
    };
    const subdomainSpy: Tests_Cli_Commands_Deploy_ResolvePublicHost_LooksTheWorkersDevHostUpOncePerRunAndTriesAgainAfterAFailure_SubdomainSpy = vi.spyOn(CloudflareClient, 'getWorkersSubdomain').mockResolvedValueOnce(undefined).mockResolvedValue('acme');

    await expect(deployModule!.resolvePublicHost(configPath, settings, false)).rejects.toThrow('This Cloudflare account has no workers.dev subdomain yet, so the Worker would have no public address. Register one at https://dash.cloudflare.com/account-1/workers/onboarding, then run deploy again.');

    const first: Tests_Cli_Commands_Deploy_ResolvePublicHost_LooksTheWorkersDevHostUpOncePerRunAndTriesAgainAfterAFailure_First = await deployModule!.resolvePublicHost(configPath, settings, false);
    const second: Tests_Cli_Commands_Deploy_ResolvePublicHost_LooksTheWorkersDevHostUpOncePerRunAndTriesAgainAfterAFailure_Second = await deployModule!.resolvePublicHost(configPath, settings, false);

    expect(first).toBe('cache-worker.acme.workers.dev');

    expect(second).toBe('cache-worker.acme.workers.dev');

    expect(subdomainSpy).toHaveBeenCalledTimes(2);

    return;
  });

  it('returns the base domain without asking Cloudflare', async () => {
    const subdomainSpy: Tests_Cli_Commands_Deploy_ResolvePublicHost_ReturnsTheBaseDomainWithoutAskingCloudflare_SubdomainSpy = vi.spyOn(CloudflareClient, 'getWorkersSubdomain');
    const host: Tests_Cli_Commands_Deploy_ResolvePublicHost_ReturnsTheBaseDomainWithoutAskingCloudflare_Host = await deployModule!.resolvePublicHost(join(tempDir, 'config.json'), {
      worker_name: 'domain-worker',
      base_domain: 'go.example.com',
      show_response_output: false,
    }, false);

    expect(host).toBe('go.example.com');

    expect(subdomainSpy).not.toHaveBeenCalled();

    return;
  });

  return;
});
