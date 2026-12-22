import Foundation;

///
/// Full App Access Status.
///
/// Where the Full App Access purchase stands.
///
/// - Since: UNRELEASED
///
internal enum FullAppAccessStatus: Equatable {
    ///
    /// Full App Access Status - Locked.
    ///
    /// Not bought yet.
    ///
    /// - Since: UNRELEASED
    ///
    case locked;

    ///
    /// Full App Access Status - Pending.
    ///
    /// Waits for approval, such as Ask to Buy; unlocks nothing yet.
    ///
    /// - Since: UNRELEASED
    ///
    case pending;

    ///
    /// Full App Access Status - Unlocked.
    ///
    /// Bought or restored.
    ///
    /// - Since: UNRELEASED
    ///
    case unlocked;
}

///
/// Full App Access Notice.
///
/// The one note shown above the feature list.
///
/// - Since: UNRELEASED
///
internal enum FullAppAccessNotice: Equatable {
    ///
    /// Full App Access Notice - Pending.
    ///
    /// The amber "Purchase pending" note.
    ///
    /// - Since: UNRELEASED
    ///
    case pending;

    ///
    /// Full App Access Notice - Error.
    ///
    /// The red message from the last purchase or restore.
    ///
    /// - Since: UNRELEASED
    ///
    case error(String);
}

///
/// Full App Access Settings Badge.
///
/// What the Settings row shows on its right.
///
/// - Since: UNRELEASED
///
internal enum FullAppAccessSettingsBadge: Equatable {
    ///
    /// Full App Access Settings Badge - Price.
    ///
    /// The App Store's localized price.
    ///
    /// - Since: UNRELEASED
    ///
    case price(String);

    ///
    /// Full App Access Settings Badge - Unlocked.
    ///
    /// The "Unlocked" pill.
    ///
    /// - Since: UNRELEASED
    ///
    case unlocked;

    ///
    /// Full App Access Settings Badge - None.
    ///
    /// Nothing, while the price loads.
    ///
    /// - Since: UNRELEASED
    ///
    case none;
}

///
/// Full App Access State.
///
/// What the Full App Access screen, quick sheet, and Settings row show for
/// the current purchase state.
///
/// - Since: UNRELEASED
///
internal struct FullAppAccessState: Equatable {
    ///
    /// Full App Access State - Status.
    ///
    /// - Since: UNRELEASED
    ///
    internal let status: FullAppAccessStatus;

    ///
    /// Full App Access State - Notice.
    ///
    /// At most one note at a time; an error wins over pending.
    ///
    /// - Since: UNRELEASED
    ///
    internal let notice: FullAppAccessNotice?;

    ///
    /// Full App Access State - Shows purchase buttons.
    ///
    /// Buy and Restore Purchase show until editing is unlocked.
    ///
    /// - Since: UNRELEASED
    ///
    internal let showsPurchaseButtons: Bool;

    ///
    /// Full App Access State - Is buy enabled.
    ///
    /// Off while a purchase runs or waits for approval.
    ///
    /// - Since: UNRELEASED
    ///
    internal let isBuyEnabled: Bool;

    ///
    /// Full App Access State - Is restore enabled.
    ///
    /// Off only while a purchase or restore runs.
    ///
    /// - Since: UNRELEASED
    ///
    internal let isRestoreEnabled: Bool;

    ///
    /// Full App Access State - Is busy.
    ///
    /// A purchase or restore runs.
    ///
    /// - Since: UNRELEASED
    ///
    internal let isBusy: Bool;

    ///
    /// Full App Access State - Settings badge.
    ///
    /// - Since: UNRELEASED
    ///
    internal let settingsBadge: FullAppAccessSettingsBadge;

    ///
    /// Full App Access State - Make.
    ///
    /// Maps the purchase store's values to what the screens show.
    ///
    /// - Parameter isUnlocked: Is unlocked.
    /// - Parameter isPending: Is pending.
    /// - Parameter isPurchasing: Is purchasing.
    /// - Parameter purchaseIssue: Purchase issue.
    /// - Parameter displayPrice: The App Store's localized price, or nil before it loads.
    ///
    /// - Returns: The state.
    ///
    /// - Since: UNRELEASED
    ///
    internal static func make(isUnlocked: Bool, isPending: Bool, isPurchasing: Bool, purchaseIssue: String?, displayPrice: String?) -> FullAppAccessState {
        let status: FullAppAccessStatus;

        if isUnlocked {
            status = .unlocked;
        } else if isPending {
            status = .pending;
        } else {
            status = .locked;
        }

        let notice: FullAppAccessNotice?;

        if status == .unlocked {
            notice = nil;
        } else if let purchaseIssue, !purchaseIssue.isEmpty {
            notice = .error(purchaseIssue);
        } else if status == .pending {
            notice = .pending;
        } else {
            notice = nil;
        }

        let settingsBadge: FullAppAccessSettingsBadge;

        if status == .unlocked {
            settingsBadge = .unlocked;
        } else if let displayPrice, !displayPrice.isEmpty {
            settingsBadge = .price(displayPrice);
        } else {
            settingsBadge = .none;
        }

        return FullAppAccessState(
            status: status,
            notice: notice,
            showsPurchaseButtons: status != .unlocked,
            isBuyEnabled: !isPurchasing && status == .locked,
            isRestoreEnabled: !isPurchasing,
            isBusy: isPurchasing,
            settingsBadge: settingsBadge
        );
    }
}

extension PurchaseStore {
    ///
    /// Purchase Store - Full app access state.
    ///
    /// The current purchase state as the Full App Access screens show it.
    ///
    /// - Since: UNRELEASED
    ///
    internal var fullAppAccessState: FullAppAccessState {
        return FullAppAccessState.make(
            isUnlocked: self.isUnlocked,
            isPending: self.isPending,
            isPurchasing: self.isPurchasing,
            purchaseIssue: self.purchaseIssue,
            displayPrice: self.product.map { product in product.displayPrice }
        );
    }
}

///
/// Full App Access Feature.
///
/// What Full App Access unlocks, in the order shown.
///
/// - Since: UNRELEASED
///
internal enum FullAppAccessFeature: CaseIterable, Identifiable {
    ///
    /// Full App Access Feature - Links.
    ///
    /// - Since: UNRELEASED
    ///
    case links;

    ///
    /// Full App Access Feature - Trackers.
    ///
    /// - Since: UNRELEASED
    ///
    case trackers;

    ///
    /// Full App Access Feature - Access tokens.
    ///
    /// - Since: UNRELEASED
    ///
    case accessTokens;

    ///
    /// Full App Access Feature - Worker settings.
    ///
    /// - Since: UNRELEASED
    ///
    case workerSettings;

    ///
    /// Full App Access Feature - ID.
    ///
    /// - Since: UNRELEASED
    ///
    internal var id: Self {
        return self;
    }

    ///
    /// Full App Access Feature - Title.
    ///
    /// The feature's existing screen name.
    ///
    /// - Since: UNRELEASED
    ///
    internal var title: String {
        switch self {
            case .links: do {
                return String(localized: "Links");
            }

            case .trackers: do {
                return String(localized: "Trackers");
            }

            case .accessTokens: do {
                return String(localized: "Access Tokens");
            }

            case .workerSettings: do {
                return String(localized: "Worker Settings");
            }
        }
    }

    ///
    /// Full App Access Feature - Detail.
    ///
    /// - Since: UNRELEASED
    ///
    internal var detail: String {
        switch self {
            case .links: do {
                return FullAppAccessCopy.linksDetail;
            }

            case .trackers: do {
                return FullAppAccessCopy.trackersDetail;
            }

            case .accessTokens: do {
                return FullAppAccessCopy.accessTokensDetail;
            }

            case .workerSettings: do {
                return FullAppAccessCopy.workerSettingsDetail;
            }
        }
    }

    ///
    /// Full App Access Feature - System image.
    ///
    /// - Since: UNRELEASED
    ///
    internal var systemImage: String {
        switch self {
            case .links: do {
                return "link";
            }

            case .trackers: do {
                return "antenna.radiowaves.left.and.right";
            }

            case .accessTokens: do {
                return "lock.shield";
            }

            case .workerSettings: do {
                return "gearshape";
            }
        }
    }
}

///
/// Full App Access Free Item.
///
/// What stays free without the purchase.
///
/// - Since: UNRELEASED
///
internal enum FullAppAccessFreeItem: CaseIterable, Identifiable {
    ///
    /// Full App Access Free Item - Viewing.
    ///
    /// - Since: UNRELEASED
    ///
    case viewing;

    ///
    /// Full App Access Free Item - CLI.
    ///
    /// - Since: UNRELEASED
    ///
    case cli;

    ///
    /// Full App Access Free Item - Demo.
    ///
    /// - Since: UNRELEASED
    ///
    case demo;

    ///
    /// Full App Access Free Item - ID.
    ///
    /// - Since: UNRELEASED
    ///
    internal var id: Self {
        return self;
    }

    ///
    /// Full App Access Free Item - Title.
    ///
    /// - Since: UNRELEASED
    ///
    internal var title: String {
        switch self {
            case .viewing: do {
                return FullAppAccessCopy.freeViewing;
            }

            case .cli: do {
                return FullAppAccessCopy.freeCLI;
            }

            case .demo: do {
                return FullAppAccessCopy.freeDemo;
            }
        }
    }

    ///
    /// Full App Access Free Item - System image.
    ///
    /// - Since: UNRELEASED
    ///
    internal var systemImage: String {
        switch self {
            case .viewing: do {
                return "eye";
            }

            case .cli: do {
                return "terminal";
            }

            case .demo: do {
                return "play.rectangle";
            }
        }
    }
}

///
/// Full App Access Copy.
///
/// The approved Full App Access wording.
///
/// - Since: UNRELEASED
///
internal enum FullAppAccessCopy {
    ///
    /// Full App Access Copy - Approved comment.
    ///
    /// Shown to translators next to approved keys.
    ///
    /// - Since: UNRELEASED
    ///
    private static let approved: StaticString = "Full App Access screen and Settings row.";

    ///
    /// Full App Access Copy - Title.
    ///
    /// The product name; matches the App Store product.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let title: String = String(localized: "Full App Access");

    ///
    /// Full App Access Copy - Settings summary.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let settingsSummary: String = String(localized: "full_app_access.settings_summary", defaultValue: "Edit links, trackers and access tokens from the app.", comment: FullAppAccessCopy.approved);

    ///
    /// Full App Access Copy - Settings summary unlocked.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let settingsSummaryUnlocked: String = String(localized: "full_app_access.settings_summary_unlocked", defaultValue: "Editing is on for all your Workers.", comment: FullAppAccessCopy.approved);

    ///
    /// Full App Access Copy - Settings footer.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let settingsFooter: String = String(localized: "full_app_access.settings_footer", defaultValue: "One-time purchase for all your Workers.", comment: FullAppAccessCopy.approved);

    ///
    /// Full App Access Copy - Pill.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let pill: String = String(localized: "full_app_access.pill", defaultValue: "One-time purchase · All your Workers", comment: FullAppAccessCopy.approved);

    ///
    /// Full App Access Copy - Description.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let description: String = String(localized: "full_app_access.description", defaultValue: "Create, edit and manage your links, trackers and access tokens in the app.", comment: FullAppAccessCopy.approved);

    ///
    /// Full App Access Copy - Links detail.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let linksDetail: String = String(localized: "full_app_access.feature_links", defaultValue: "Create, edit and delete short links", comment: FullAppAccessCopy.approved);

    ///
    /// Full App Access Copy - Trackers detail.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let trackersDetail: String = String(localized: "full_app_access.feature_trackers", defaultValue: "Add and change click trackers", comment: FullAppAccessCopy.approved);

    ///
    /// Full App Access Copy - Access tokens detail.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let accessTokensDetail: String = String(localized: "full_app_access.feature_access_tokens", defaultValue: "Create and revoke access tokens", comment: FullAppAccessCopy.approved);

    ///
    /// Full App Access Copy - Worker settings detail.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let workerSettingsDetail: String = String(localized: "full_app_access.feature_worker_settings", defaultValue: "Change settings like the fallback URL", comment: FullAppAccessCopy.approved);

    ///
    /// Full App Access Copy - Includes header.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let includesHeader: String = String(localized: "full_app_access.includes", defaultValue: "Includes", comment: FullAppAccessCopy.approved);

    ///
    /// Full App Access Copy - Always free header.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let alwaysFreeHeader: String = String(localized: "full_app_access.always_free", defaultValue: "Always free", comment: FullAppAccessCopy.approved);

    ///
    /// Full App Access Copy - Free viewing.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let freeViewing: String = String(localized: "full_app_access.free_viewing", defaultValue: "Viewing links and clicks", comment: FullAppAccessCopy.approved);

    ///
    /// Full App Access Copy - Free CLI.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let freeCLI: String = String(localized: "full_app_access.free_cli", defaultValue: "The CLI", comment: FullAppAccessCopy.approved);

    ///
    /// Full App Access Copy - Free demo.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let freeDemo: String = String(localized: "full_app_access.free_demo", defaultValue: "The demo", comment: FullAppAccessCopy.approved);

    ///
    /// Full App Access Copy - Pending message.
    ///
    /// Shown under "Purchase pending".
    ///
    /// - Since: UNRELEASED
    ///
    internal static let pendingMessage: String = String(localized: "full_app_access.pending_message", defaultValue: "Editing unlocks once the purchase is approved.", comment: FullAppAccessCopy.approved);

    ///
    /// Full App Access Copy - Unlocked message.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let unlockedMessage: String = String(localized: "full_app_access.unlocked_message", defaultValue: "Thanks for your support. Editing is on for all your Workers.", comment: FullAppAccessCopy.approved);

    ///
    /// Full App Access Copy - Unlocked pill.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let unlockedPill: String = String(localized: "full_app_access.unlocked", defaultValue: "Unlocked", comment: FullAppAccessCopy.approved);
}
