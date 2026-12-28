import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import config from '../../docusaurus.config.js';

import type {
  Tests_LegalSync_AndroidBillingTokens,
  Tests_LegalSync_AppleIapTokens,
  Tests_LegalSync_HasMatchingFile_CurrentDirectory,
  Tests_LegalSync_HasMatchingFile_Entries,
  Tests_LegalSync_HasMatchingFile_FilePath,
  Tests_LegalSync_HasMatchingFile_MatchesFile,
  Tests_LegalSync_HasMatchingFile_PendingDirectories,
  Tests_LegalSync_HasMatchingFile_Returns,
  Tests_LegalSync_HasMatchingFile_RootDirectory,
  Tests_LegalSync_HasNoInAppPurchasesClaim_Content,
  Tests_LegalSync_HasNoInAppPurchasesClaim_IapIndex,
  Tests_LegalSync_HasNoInAppPurchasesClaim_NoIndex,
  Tests_LegalSync_HasNoInAppPurchasesClaim_Normalized,
  Tests_LegalSync_HasNoInAppPurchasesClaim_Returns,
  Tests_LegalSync_HasNoInAppPurchasesClaim_Segments,
  Tests_LegalSync_IsAndroidBillingSourceFile_FileName,
  Tests_LegalSync_IsAndroidBillingSourceFile_Returns,
  Tests_LegalSync_LegalSync_HasAndroidBilling,
  Tests_LegalSync_LegalSync_HasAppleIap,
  Tests_LegalSync_LegalSync_KeepsAndroidBillingDisclosuresInPrivacyPolicy_LowerPrivacyPolicy,
  Tests_LegalSync_LegalSync_KeepsAndroidBillingDisclosuresInTermsOfUse_HasAndroidDisclosure,
  Tests_LegalSync_LegalSync_KeepsAndroidBillingDisclosuresInTermsOfUse_LowerTermsOfUse,
  Tests_LegalSync_LegalSync_KeepsAppleInAppPurchaseDisclosuresInSync_LowerPrivacyPolicy,
  Tests_LegalSync_LegalSync_KeepsWebsitePrivacyConfigAndAddendumInSync_CookieGate,
  Tests_LegalSync_LegalSync_KeepsWebsitePrivacyConfigAndAddendumInSync_CookieGatePrivacyPolicy,
  Tests_LegalSync_LegalSync_KeepsWebsitePrivacyConfigAndAddendumInSync_PresetEntry,
  Tests_LegalSync_LegalSync_KeepsWebsitePrivacyConfigAndAddendumInSync_PresetOptions,
  Tests_LegalSync_LegalSync_PrivacyPolicy,
  Tests_LegalSync_LegalSync_TermsOfUse,
  Tests_LegalSync_LegalSync_UsesThePrivacyContactEmailAddress_LowerPrivacyPolicy,
  Tests_LegalSync_PagesRoot,
  Tests_LegalSync_RepoRoot,
  Tests_LegalSync_SkippedDirectories,
} from '../types/tests/legal-sync.test.d.ts';

const repoRoot: Tests_LegalSync_RepoRoot = join(dirname(fileURLToPath(import.meta.url)), '../../../..');
const pagesRoot: Tests_LegalSync_PagesRoot = join(repoRoot, 'apps/docs/src/pages');
const skippedDirectories: Tests_LegalSync_SkippedDirectories = new Set([
  '.build',
  'DerivedData',
  'build',
  '.gradle',
  'Pods',
  'node_modules',
  '.git',
]);
const appleIapTokens: Tests_LegalSync_AppleIapTokens = [
  'Product.products',
  '.purchase(',
  'Transaction.currentEntitlements',
  'AppStore.sync(',
];
const androidBillingTokens: Tests_LegalSync_AndroidBillingTokens = [
  'billingclient',
  'com.android.vending.billing',
  'play.billing',
];

/**
 * Tests - Legal Sync - Has Matching File.
 *
 * Walks a native app directory while skipping build and dependency caches and
 * returns true as soon as any file satisfies the predicate.
 *
 * @param {Tests_LegalSync_HasMatchingFile_RootDirectory} rootDirectory - Root directory.
 * @param {Tests_LegalSync_HasMatchingFile_MatchesFile}   matchesFile   - Matches file.
 *
 * @returns {Tests_LegalSync_HasMatchingFile_Returns}
 *
 * @since 0.0.0
 */
function hasMatchingFile(
  rootDirectory: Tests_LegalSync_HasMatchingFile_RootDirectory,
  matchesFile: Tests_LegalSync_HasMatchingFile_MatchesFile,
): Tests_LegalSync_HasMatchingFile_Returns {
  if (existsSync(rootDirectory) === false) {
    return false;
  }

  const pendingDirectories: Tests_LegalSync_HasMatchingFile_PendingDirectories = [rootDirectory];

  while (pendingDirectories.length > 0) {
    const currentDirectory: Tests_LegalSync_HasMatchingFile_CurrentDirectory = pendingDirectories.pop();

    if (currentDirectory === undefined) {
      continue;
    }

    const entries: Tests_LegalSync_HasMatchingFile_Entries = readdirSync(currentDirectory, {
      withFileTypes: true,
    });

    for (const entry of entries) {
      if (entry.isDirectory() === true) {
        if (skippedDirectories.has(entry['name']) === true) {
          continue;
        }

        pendingDirectories.push(join(currentDirectory, entry['name']));

        continue;
      }

      if (entry.isFile() === true) {
        const filePath: Tests_LegalSync_HasMatchingFile_FilePath = join(currentDirectory, entry['name']);

        if (matchesFile(filePath, entry['name']) === true) {
          return true;
        }
      }
    }
  }

  return false;
}

/**
 * Tests - Legal Sync - Has No In App Purchases Claim.
 *
 * Checks whether a legal document claims that no in-app purchases exist in a
 * single sentence or line.
 *
 * @param {Tests_LegalSync_HasNoInAppPurchasesClaim_Content} content - Content.
 *
 * @returns {Tests_LegalSync_HasNoInAppPurchasesClaim_Returns}
 *
 * @since 0.0.0
 */
function hasNoInAppPurchasesClaim(
  content: Tests_LegalSync_HasNoInAppPurchasesClaim_Content,
): Tests_LegalSync_HasNoInAppPurchasesClaim_Returns {
  const segments: Tests_LegalSync_HasNoInAppPurchasesClaim_Segments = content
    .toLowerCase()
    .split(String.fromCharCode(10))
    .flatMap((line) => line.split('.'));

  return segments.some((segment) => {
    const normalized: Tests_LegalSync_HasNoInAppPurchasesClaim_Normalized = segment
      .trim()
      .split(' ')
      .filter((word) => word !== '')
      .join(' ');
    const noIndex: Tests_LegalSync_HasNoInAppPurchasesClaim_NoIndex = normalized.indexOf('no ');
    const iapIndex: Tests_LegalSync_HasNoInAppPurchasesClaim_IapIndex = normalized.indexOf('in-app purchases');

    return (noIndex !== -1 && iapIndex > noIndex);
  });
}

/**
 * Tests - Legal Sync - Is Android Billing Source File.
 *
 * Identifies Android build, manifest, and source files that can declare or
 * invoke Google Play Billing.
 *
 * @param {Tests_LegalSync_IsAndroidBillingSourceFile_FileName} fileName - File name.
 *
 * @returns {Tests_LegalSync_IsAndroidBillingSourceFile_Returns}
 *
 * @since 0.0.0
 */
function isAndroidBillingSourceFile(
  fileName: Tests_LegalSync_IsAndroidBillingSourceFile_FileName,
): Tests_LegalSync_IsAndroidBillingSourceFile_Returns {
  return (
    fileName === 'AndroidManifest.xml'
    || fileName.endsWith('.gradle') === true
    || fileName.endsWith('.gradle.kts') === true
    || fileName.endsWith('.toml') === true
    || fileName.endsWith('.kt') === true
    || fileName.endsWith('.java') === true
  );
}

/**
 * Tests - Legal Sync - Legal Sync.
 *
 * Keeps legal pages and CookieGate configuration aligned with native billing
 * integrations and contact requirements.
 *
 * @since 0.0.0
 */
describe('Legal sync', () => {
  const termsOfUse: Tests_LegalSync_LegalSync_TermsOfUse = readFileSync(join(pagesRoot, 'terms.mdx'), 'utf8');
  const privacyPolicy: Tests_LegalSync_LegalSync_PrivacyPolicy = readFileSync(join(pagesRoot, 'privacy.mdx'), 'utf8');
  const hasAppleIap: Tests_LegalSync_LegalSync_HasAppleIap = hasMatchingFile(
    join(repoRoot, 'apps/apple'),
    (filePath, fileName) => {
      if (fileName.endsWith('.storekit') === true) {
        return true;
      }

      if (fileName.endsWith('.swift') === true) {
        return appleIapTokens.some((token) => readFileSync(filePath, 'utf8').includes(token));
      }

      return false;
    },
  );
  const hasAndroidBilling: Tests_LegalSync_LegalSync_HasAndroidBilling = hasMatchingFile(
    join(repoRoot, 'apps/android'),
    (filePath, fileName) => {
      if (isAndroidBillingSourceFile(fileName) === false) {
        return false;
      }

      return androidBillingTokens.some((token) => readFileSync(filePath, 'utf8').toLowerCase().includes(token));
    },
  );

  it('keeps Apple in-app purchase disclosures in sync', () => {
    const lowerPrivacyPolicy: Tests_LegalSync_LegalSync_KeepsAppleInAppPurchaseDisclosuresInSync_LowerPrivacyPolicy = privacyPolicy.toLowerCase();

    if (hasAppleIap === true) {
      expect(hasNoInAppPurchasesClaim(termsOfUse)).toBe(false);

      expect(lowerPrivacyPolicy).toContain('storekit');
    }

    return;
  });

  it('keeps Android billing disclosures in terms of use', () => {
    const lowerTermsOfUse: Tests_LegalSync_LegalSync_KeepsAndroidBillingDisclosuresInTermsOfUse_LowerTermsOfUse = termsOfUse.toLowerCase();
    const hasAndroidDisclosure: Tests_LegalSync_LegalSync_KeepsAndroidBillingDisclosuresInTermsOfUse_HasAndroidDisclosure = (
      lowerTermsOfUse.includes('android') === true
      || lowerTermsOfUse.includes('google play') === true
    );

    if (hasAndroidBilling === true) {
      expect(hasNoInAppPurchasesClaim(termsOfUse)).toBe(false);

      expect(hasAndroidDisclosure).toBe(true);
    }

    return;
  });

  it('keeps Android billing disclosures in privacy policy', () => {
    const lowerPrivacyPolicy: Tests_LegalSync_LegalSync_KeepsAndroidBillingDisclosuresInPrivacyPolicy_LowerPrivacyPolicy = privacyPolicy.toLowerCase();

    if (hasAndroidBilling === true) {
      expect(lowerPrivacyPolicy).toContain('google play billing');
    }

    return;
  });

  it('uses the privacy contact email address', () => {
    const lowerPrivacyPolicy: Tests_LegalSync_LegalSync_UsesThePrivacyContactEmailAddress_LowerPrivacyPolicy = privacyPolicy.toLowerCase();

    expect(lowerPrivacyPolicy).not.toContain('contact@');

    expect(lowerPrivacyPolicy).toContain('privacy@');

    return;
  });

  it('keeps website privacy config and addendum in sync', () => {
    const presetEntry: Tests_LegalSync_LegalSync_KeepsWebsitePrivacyConfigAndAddendumInSync_PresetEntry = (config['presets'] ?? [])[0];
    const presetOptions: Tests_LegalSync_LegalSync_KeepsWebsitePrivacyConfigAndAddendumInSync_PresetOptions = (Array.isArray(presetEntry) === true) ? presetEntry[1] : undefined;
    const cookieGate: Tests_LegalSync_LegalSync_KeepsWebsitePrivacyConfigAndAddendumInSync_CookieGate = Reflect.get(Object(presetOptions), 'cookieGate');
    const cookieGatePrivacyPolicy: Tests_LegalSync_LegalSync_KeepsWebsitePrivacyConfigAndAddendumInSync_CookieGatePrivacyPolicy = Reflect.get(Object(cookieGate), 'privacyPolicy');

    expect(cookieGatePrivacyPolicy).toBeDefined();

    expect('lastUpdated' in Object(cookieGatePrivacyPolicy)).toBe(false);

    expect(Reflect.get(Object(cookieGatePrivacyPolicy), 'lastUpdated')).toBeUndefined();

    expect(privacyPolicy).not.toContain('[EFFECTIVE DATE]');

    expect(termsOfUse).not.toContain('[EFFECTIVE DATE]');

    return;
  });

  return;
});
