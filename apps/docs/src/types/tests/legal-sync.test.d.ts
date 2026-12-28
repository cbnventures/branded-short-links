import type { Dirent } from 'node:fs';

import type { PresetConfig } from '@docusaurus/types';

/**
 * Tests - Legal Sync.
 *
 * @since 0.0.0
 */
export type Tests_LegalSync_RepoRoot = string;

export type Tests_LegalSync_PagesRoot = string;

export type Tests_LegalSync_SkippedDirectories = Set<string>;

export type Tests_LegalSync_AppleIapTokens = string[];

export type Tests_LegalSync_AndroidBillingTokens = string[];

/**
 * Tests - Legal Sync - Has Matching File.
 *
 * @since 0.0.0
 */
export type Tests_LegalSync_HasMatchingFile_RootDirectory = string;

export type Tests_LegalSync_HasMatchingFile_MatchesFile = (filePath: string, fileName: string) => boolean;

export type Tests_LegalSync_HasMatchingFile_Returns = boolean;

export type Tests_LegalSync_HasMatchingFile_PendingDirectories = string[];

export type Tests_LegalSync_HasMatchingFile_CurrentDirectory = string | undefined;

export type Tests_LegalSync_HasMatchingFile_Entries = Dirent[];

export type Tests_LegalSync_HasMatchingFile_FilePath = string;

/**
 * Tests - Legal Sync - Has No In App Purchases Claim.
 *
 * @since 0.0.0
 */
export type Tests_LegalSync_HasNoInAppPurchasesClaim_Content = string;

export type Tests_LegalSync_HasNoInAppPurchasesClaim_Returns = boolean;

export type Tests_LegalSync_HasNoInAppPurchasesClaim_Segments = string[];

export type Tests_LegalSync_HasNoInAppPurchasesClaim_Normalized = string;

export type Tests_LegalSync_HasNoInAppPurchasesClaim_NoIndex = number;

export type Tests_LegalSync_HasNoInAppPurchasesClaim_IapIndex = number;

/**
 * Tests - Legal Sync - Is Android Billing Source File.
 *
 * @since 0.0.0
 */
export type Tests_LegalSync_IsAndroidBillingSourceFile_FileName = string;

export type Tests_LegalSync_IsAndroidBillingSourceFile_Returns = boolean;

/**
 * Tests - Legal Sync - Legal Sync.
 *
 * @since 0.0.0
 */
export type Tests_LegalSync_LegalSync_TermsOfUse = string;

export type Tests_LegalSync_LegalSync_PrivacyPolicy = string;

export type Tests_LegalSync_LegalSync_HasAppleIap = boolean;

export type Tests_LegalSync_LegalSync_HasAndroidBilling = boolean;

/**
 * Tests - Legal Sync - Legal Sync - Keeps Android Billing Disclosures In Privacy Policy.
 *
 * @since 0.0.0
 */
export type Tests_LegalSync_LegalSync_KeepsAndroidBillingDisclosuresInPrivacyPolicy_LowerPrivacyPolicy = string;

/**
 * Tests - Legal Sync - Legal Sync - Keeps Android Billing Disclosures In Terms Of Use.
 *
 * @since 0.0.0
 */
export type Tests_LegalSync_LegalSync_KeepsAndroidBillingDisclosuresInTermsOfUse_LowerTermsOfUse = string;

export type Tests_LegalSync_LegalSync_KeepsAndroidBillingDisclosuresInTermsOfUse_HasAndroidDisclosure = boolean;

/**
 * Tests - Legal Sync - Legal Sync - Keeps Apple In-App Purchase Disclosures In Sync.
 *
 * @since 0.0.0
 */
export type Tests_LegalSync_LegalSync_KeepsAppleInAppPurchaseDisclosuresInSync_LowerPrivacyPolicy = string;

/**
 * Tests - Legal Sync - Legal Sync - Keeps Website Privacy Config And Addendum In Sync.
 *
 * @since 0.0.0
 */
export type Tests_LegalSync_LegalSync_KeepsWebsitePrivacyConfigAndAddendumInSync_PresetEntry = PresetConfig | undefined;

export type Tests_LegalSync_LegalSync_KeepsWebsitePrivacyConfigAndAddendumInSync_PresetOptions = unknown;

export type Tests_LegalSync_LegalSync_KeepsWebsitePrivacyConfigAndAddendumInSync_CookieGate = unknown;

export type Tests_LegalSync_LegalSync_KeepsWebsitePrivacyConfigAndAddendumInSync_CookieGatePrivacyPolicy = unknown;

/**
 * Tests - Legal Sync - Legal Sync - Uses The Privacy Contact Email Address.
 *
 * @since 0.0.0
 */
export type Tests_LegalSync_LegalSync_UsesThePrivacyContactEmailAddress_LowerPrivacyPolicy = string;
