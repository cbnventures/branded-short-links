import Foundation;

///
/// Demo Editing Service.
///
/// The demo's editing backend: sample links, clicks, trackers, access tokens,
/// and settings kept in memory on the device. Nothing is sent over the
/// network, and everything resets when the demo ends.
///
/// - Since: 2.3.0
///
internal actor DemoEditingService: DeploymentEditing {
    ///
    /// Demo Editing Service - Token name.
    ///
    /// Name of the demo's own access token, marked "This device".
    ///
    /// - Since: 2.3.0
    ///
    internal static let tokenName: String = "demo-admin";

    ///
    /// Demo Editing Service - Access.
    ///
    /// The demo acts as a Database-mode Worker signed in as an Admin, so every
    /// editing screen can be tried.
    ///
    /// - Since: 2.3.0
    ///
    internal static let access: DeploymentAccess = DeploymentAccess(
        mode: .database,
        role: .admin,
        tokenName: DemoEditingService.tokenName
    );

    ///
    /// Demo Editing Service - Sample key.
    ///
    /// Clearly fake access key shown when a demo token is created.
    ///
    /// - Since: 2.3.0
    ///
    private static let sampleKey: String = "bsl_Sample0nlyNotARealKey_DemoWorkerOnThisDevice0000";

    ///
    /// Demo Editing Service - Stored links.
    ///
    /// The demo's links, in the order they were added.
    ///
    /// - Since: 2.3.0
    ///
    private var storedLinks: [DeploymentLink];

    ///
    /// Demo Editing Service - Stored trackers.
    ///
    /// The demo's trackers, in firing order.
    ///
    /// - Since: 2.3.0
    ///
    private var storedTrackers: [DeploymentTracker];

    ///
    /// Demo Editing Service - Stored tokens.
    ///
    /// The demo's access tokens.
    ///
    /// - Since: 2.3.0
    ///
    private var storedTokens: [DeploymentAccessToken];

    ///
    /// Demo Editing Service - Stored settings.
    ///
    /// The demo's fallback URL and root page.
    ///
    /// - Since: 2.3.0
    ///
    private var storedSettings: WorkerSettings;

    ///
    /// Demo Editing Service - Next number.
    ///
    /// Counter for new IDs and ETags.
    ///
    /// - Since: 2.3.0
    ///
    private var nextNumber: Int = 100;

    ///
    /// Demo Editing Service - Constructor.
    ///
    /// Starts from the sample data.
    ///
    /// - Since: 2.3.0
    ///
    internal init() {
        self.storedLinks = DemoDeploymentService.sampleLinks;
        self.storedTrackers = DemoEditingService.sampleTrackers;
        self.storedTokens = DemoEditingService.sampleTokens;
        self.storedSettings = WorkerSettings(fallbackURL: DemoDeploymentService.baseURL, rootPage: true);
    }

    #if DEBUG
    ///
    /// Demo Editing Service - Constructor with data.
    ///
    /// Debug-only. Starts from the sample links with the given trackers and
    /// access tokens, for screenshot scenes. The demo itself always starts
    /// from the sample data.
    ///
    /// - Parameter trackers: Trackers.
    /// - Parameter accessTokens: Access tokens.
    ///
    /// - Since: 2.3.0
    ///
    internal init(trackers: [DeploymentTracker], accessTokens: [DeploymentAccessToken]) {
        self.storedLinks = DemoDeploymentService.sampleLinks;
        self.storedTrackers = trackers;
        self.storedTokens = accessTokens;
        self.storedSettings = WorkerSettings(fallbackURL: DemoDeploymentService.baseURL, rootPage: true);
    }
    #endif

    ///
    /// Demo Editing Service - Links.
    ///
    /// Every demo link.
    ///
    /// - Returns: The links.
    ///
    /// - Since: 2.3.0
    ///
    internal func links() async throws -> [DeploymentLink] {
        return self.storedLinks;
    }

    ///
    /// Demo Editing Service - Create link.
    ///
    /// Adds a demo link with no clicks.
    ///
    /// - Parameter draft: Draft.
    ///
    /// - Returns: The new link.
    ///
    /// - Throws: A shortcode taken or reserved shortcode error.
    ///
    /// - Since: 2.3.0
    ///
    internal func createLink(_ draft: LinkDraft) async throws -> DeploymentLink {
        try self.checkShortcode(draft, excludingID: nil);

        let linkID = "demo-link-\(self.takeNumber())";
        let link = DemoEditingService.makeLink(draft, id: linkID, etag: "demo-etag-\(self.takeNumber())", clicksSevenDays: 0);

        self.storedLinks.append(link);

        return link;
    }

    ///
    /// Demo Editing Service - Update link.
    ///
    /// Changes a demo link, checking its ETag as the Worker does.
    ///
    /// - Parameter id: ID.
    /// - Parameter etag: ETag.
    /// - Parameter draft: Draft.
    ///
    /// - Returns: The changed link.
    ///
    /// - Throws: A conflict, removed, or shortcode error.
    ///
    /// - Since: 2.3.0
    ///
    internal func updateLink(id: String, etag: String, draft: LinkDraft) async throws -> DeploymentLink {
        let linkIndex = try self.linkIndex(id: id, etag: etag);

        try self.checkShortcode(draft, excludingID: id);

        let link = DemoEditingService.makeLink(
            draft,
            id: id,
            etag: "demo-etag-\(self.takeNumber())",
            clicksSevenDays: self.storedLinks[linkIndex].clicksSevenDays ?? 0
        );

        self.storedLinks[linkIndex] = link;

        return link;
    }

    ///
    /// Demo Editing Service - Delete link.
    ///
    /// Deletes a demo link, checking its ETag as the Worker does.
    ///
    /// - Parameter id: ID.
    /// - Parameter etag: ETag.
    ///
    /// - Throws: A conflict or removed error.
    ///
    /// - Since: 2.3.0
    ///
    internal func deleteLink(id: String, etag: String) async throws {
        let linkIndex = try self.linkIndex(id: id, etag: etag);

        self.storedLinks.remove(at: linkIndex);
    }

    ///
    /// Demo Editing Service - Clicks.
    ///
    /// Fixed sample clicks per day for a sample link; none for a link added
    /// in the demo.
    ///
    /// - Parameter linkID: Link ID.
    /// - Parameter range: Range.
    ///
    /// - Returns: The clicks.
    ///
    /// - Throws: A removed error when the link is gone.
    ///
    /// - Since: 2.3.0
    ///
    internal func clicks(linkID: String, range: ClickRange) async throws -> LinkClicks {
        guard let link = self.storedLinks.first(where: { storedLink in storedLink.id == linkID }) else {
            throw DeploymentEditingError.removed(.link);
        }

        let hasSampleClicks = (link.clicksSevenDays ?? 0) > 0;

        return DemoEditingService.sampleClicks(linkID: linkID, days: range.rawValue, hasClicks: hasSampleClicks, today: Date());
    }

    ///
    /// Demo Editing Service - Trackers.
    ///
    /// Every demo tracker.
    ///
    /// - Returns: The trackers.
    ///
    /// - Since: 2.3.0
    ///
    internal func trackers() async throws -> [DeploymentTracker] {
        return self.storedTrackers;
    }

    ///
    /// Demo Editing Service - Create tracker.
    ///
    /// Adds a demo tracker. URLs and secrets are masked, as on a Worker.
    ///
    /// - Parameter draft: Draft.
    ///
    /// - Returns: The new tracker.
    ///
    /// - Throws: A name taken error.
    ///
    /// - Since: 2.3.0
    ///
    internal func createTracker(_ draft: TrackerDraft) async throws -> DeploymentTracker {
        try self.checkTrackerName(draft, excludingID: nil);

        let tracker = DemoEditingService.makeTracker(draft, id: "demo-tracker-\(self.takeNumber())", etag: "demo-etag-\(self.takeNumber())", original: nil);

        self.storedTrackers.append(tracker);

        return tracker;
    }

    ///
    /// Demo Editing Service - Update tracker.
    ///
    /// Changes a demo tracker, keeping fields left out of the draft.
    ///
    /// - Parameter id: ID.
    /// - Parameter etag: ETag.
    /// - Parameter draft: Draft.
    ///
    /// - Returns: The changed tracker.
    ///
    /// - Throws: A conflict, removed, or name taken error.
    ///
    /// - Since: 2.3.0
    ///
    internal func updateTracker(id: String, etag: String, draft: TrackerDraft) async throws -> DeploymentTracker {
        let trackerIndex = try self.trackerIndex(id: id, etag: etag);

        try self.checkTrackerName(draft, excludingID: id);

        let tracker = DemoEditingService.makeTracker(draft, id: id, etag: "demo-etag-\(self.takeNumber())", original: self.storedTrackers[trackerIndex]);

        self.storedTrackers[trackerIndex] = tracker;

        return tracker;
    }

    ///
    /// Demo Editing Service - Delete tracker.
    ///
    /// Deletes a demo tracker.
    ///
    /// - Parameter id: ID.
    /// - Parameter etag: ETag.
    ///
    /// - Throws: A conflict or removed error.
    ///
    /// - Since: 2.3.0
    ///
    internal func deleteTracker(id: String, etag: String) async throws {
        let trackerIndex = try self.trackerIndex(id: id, etag: etag);

        self.storedTrackers.remove(at: trackerIndex);
    }

    ///
    /// Demo Editing Service - Access tokens.
    ///
    /// Every demo access token.
    ///
    /// - Returns: The access tokens.
    ///
    /// - Since: 2.3.0
    ///
    internal func accessTokens() async throws -> [DeploymentAccessToken] {
        return self.storedTokens;
    }

    ///
    /// Demo Editing Service - Create access token.
    ///
    /// Adds a demo token with a clearly fake key.
    ///
    /// - Parameter draft: Draft.
    ///
    /// - Returns: The token and its sample key.
    ///
    /// - Throws: A name taken error.
    ///
    /// - Since: 2.3.0
    ///
    internal func createAccessToken(_ draft: AccessTokenDraft) async throws -> CreatedAccessToken {
        let tokenName = draft.normalizedName;

        if self.storedTokens.contains(where: { storedToken in storedToken.name == tokenName }) {
            throw DeploymentEditingError.nameTaken(.accessToken, tokenName);
        }

        let token = DeploymentAccessToken(id: "demo-token-\(self.takeNumber())", name: tokenName, role: draft.role, lastUsedOn: nil);

        self.storedTokens.append(token);

        return CreatedAccessToken(token: token, key: DemoEditingService.sampleKey);
    }

    ///
    /// Demo Editing Service - Revoke access token.
    ///
    /// Removes a demo token. The last Admin can't be revoked, as on a Worker.
    ///
    /// - Parameter id: ID.
    ///
    /// - Throws: A last admin error.
    ///
    /// - Since: 2.3.0
    ///
    internal func revokeAccessToken(id: String) async throws {
        guard let tokenIndex = self.storedTokens.firstIndex(where: { storedToken in storedToken.id == id }) else {
            return;
        }

        let adminCount = self.storedTokens.filter { storedToken in storedToken.role == .admin }.count;

        if self.storedTokens[tokenIndex].role == .admin && adminCount <= 1 {
            throw DeploymentEditingError.lastAdmin;
        }

        self.storedTokens.remove(at: tokenIndex);
    }

    ///
    /// Demo Editing Service - Settings.
    ///
    /// The demo's settings.
    ///
    /// - Returns: The settings.
    ///
    /// - Since: 2.3.0
    ///
    internal func settings() async throws -> WorkerSettings {
        return self.storedSettings;
    }

    ///
    /// Demo Editing Service - Update settings.
    ///
    /// Changes one demo setting.
    ///
    /// - Parameter change: Change.
    ///
    /// - Returns: The settings after the change.
    ///
    /// - Since: 2.3.0
    ///
    internal func updateSettings(_ change: WorkerSettingsChange) async throws -> WorkerSettings {
        self.storedSettings = change.applied(to: self.storedSettings);

        return self.storedSettings;
    }

    ///
    /// Demo Editing Service - Sample clicks.
    ///
    /// Fixed clicks per UTC day ending today, worked out from the link ID so
    /// the same link always shows the same shape.
    ///
    /// - Parameter linkID: Link ID.
    /// - Parameter days: Days.
    /// - Parameter hasClicks: Has clicks.
    /// - Parameter today: Today.
    ///
    /// - Returns: The clicks.
    ///
    /// - Since: 2.3.0
    ///
    internal static func sampleClicks(linkID: String, days: Int, hasClicks: Bool, today: Date) -> LinkClicks {
        var calendar = Calendar(identifier: .gregorian);

        calendar.timeZone = TimeZone(identifier: "UTC") ?? TimeZone.current;

        let seed = linkID.unicodeScalars.reduce(0) { partialSum, scalar in partialSum + Int(scalar.value) };
        let startOfToday = calendar.startOfDay(for: today);
        var buckets: [ClickBucket] = [];

        for dayOffset in stride(from: days - 1, through: 0, by: -1) {
            guard let bucketDate = calendar.date(byAdding: .day, value: -dayOffset, to: startOfToday) else {
                continue;
            }

            let dayNumber = Int(bucketDate.timeIntervalSince1970 / 86_400);
            let clickCount = (hasClicks) ? DemoEditingService.sampleCount(seed: seed, dayNumber: dayNumber) : 0;

            buckets.append(ClickBucket(day: DemoEditingService.utcDayString(bucketDate), clicks: clickCount));
        }

        let total = buckets.reduce(0) { partialSum, bucket in partialSum + bucket.clicks };

        return LinkClicks(days: days, total: total, buckets: buckets);
    }

    ///
    /// Demo Editing Service - Sample count.
    ///
    /// One day's sample clicks: a weekly rhythm plus a fixed wobble.
    ///
    /// - Parameter seed: Seed.
    /// - Parameter dayNumber: Day number.
    ///
    /// - Returns: The day's clicks.
    ///
    /// - Since: 2.3.0
    ///
    private static func sampleCount(seed: Int, dayNumber: Int) -> Int {
        let weeklyRhythm = [3, 9, 12, 11, 10, 7, 4];
        let base = weeklyRhythm[((dayNumber % 7) + 7) % 7];
        let wobble = ((seed * 31) + (dayNumber * 17)) % 9;
        let scale = (seed % 4) + 1;

        return (base + wobble) * scale;
    }

    ///
    /// Demo Editing Service - UTC day string.
    ///
    /// A date as a YYYY-MM-DD UTC day.
    ///
    /// - Parameter date: Date.
    ///
    /// - Returns: The day.
    ///
    /// - Since: 2.3.0
    ///
    private static func utcDayString(_ date: Date) -> String {
        return date.formatted(Date.ISO8601FormatStyle(timeZone: TimeZone(identifier: "UTC") ?? TimeZone.current).year().month().day());
    }

    ///
    /// Demo Editing Service - Sample trackers.
    ///
    /// Two sample trackers with made-up values.
    ///
    /// - Since: 2.3.0
    ///
    private static var sampleTrackers: [DeploymentTracker] {
        return [
            DeploymentTracker(
                id: "demo-tracker-1",
                etag: "demo-etag-tracker-1",
                name: "website-analytics",
                rawType: TrackerType.ga4.rawValue,
                plainValues: ["measurement_id": "G-SAMPLE0000"],
                storedValues: ["api_secret": TrackerStoredValue(isSet: true, hint: "…1a2b")]
            ),
            DeploymentTracker(
                id: "demo-tracker-2",
                etag: "demo-etag-tracker-2",
                name: "phone-alerts",
                rawType: TrackerType.ntfy.rawValue,
                plainValues: ["topic": "sample-clicks"],
                storedValues: [
                    "server": TrackerStoredValue(isSet: true),
                    "token": TrackerStoredValue(isSet: true, hint: "…9f3c"),
                ]
            ),
        ];
    }

    ///
    /// Demo Editing Service - Sample tokens.
    ///
    /// The demo's own Admin token and two made-up teammates.
    ///
    /// - Since: 2.3.0
    ///
    private static var sampleTokens: [DeploymentAccessToken] {
        return [
            DeploymentAccessToken(id: "demo-token-1", name: DemoEditingService.tokenName, role: .admin, lastUsedOn: DemoEditingService.utcDayString(Date())),
            DeploymentAccessToken(id: "demo-token-2", name: "sample-editor", role: .editor, lastUsedOn: "2026-11-30"),
            DeploymentAccessToken(id: "demo-token-3", name: "sample-viewer", role: .viewer, lastUsedOn: nil),
        ];
    }

    ///
    /// Demo Editing Service - Make link.
    ///
    /// Builds a demo link from a draft, deriving the branded URL as the Worker
    /// does.
    ///
    /// - Parameter draft: Draft.
    /// - Parameter id: ID.
    /// - Parameter etag: ETag.
    /// - Parameter clicksSevenDays: Clicks seven days.
    ///
    /// - Returns: The link.
    ///
    /// - Since: 2.3.0
    ///
    private static func makeLink(_ draft: LinkDraft, id: String, etag: String, clicksSevenDays: Int) -> DeploymentLink {
        return DeploymentLink(
            shortcode: draft.normalizedShortcode,
            httpResponse: draft.httpResponse,
            redirectURL: draft.normalizedRedirectURL,
            brandedURL: "\(DemoDeploymentService.baseURL)\(draft.normalizedShortcode)",
            databaseID: id,
            etag: etag,
            clicksSevenDays: clicksSevenDays
        );
    }

    ///
    /// Demo Editing Service - Make tracker.
    ///
    /// Builds a demo tracker from a draft: plain fields in full, URL and
    /// secret fields masked, and kept fields carried over.
    ///
    /// - Parameter draft: Draft.
    /// - Parameter id: ID.
    /// - Parameter etag: ETag.
    /// - Parameter original: Original.
    ///
    /// - Returns: The tracker.
    ///
    /// - Since: 2.3.0
    ///
    private static func makeTracker(_ draft: TrackerDraft, id: String, etag: String, original: DeploymentTracker?) -> DeploymentTracker {
        var plainValues: [String: String] = [:];
        var storedValues: [String: TrackerStoredValue] = [:];

        for trackerField in draft.type.fields {
            if let storedValue = draft.storedValue(trackerField) {
                storedValues[trackerField.key] = storedValue;

                continue;
            }

            let trimmedValue = (draft.values[trackerField.key] ?? "").trimmingCharacters(in: .whitespacesAndNewlines);

            if trimmedValue.isEmpty {
                continue;
            }

            if trackerField.isMasked {
                let hint: String? = (trackerField.kind == .secret && trimmedValue.count >= 12) ? "…\(trimmedValue.suffix(4))" : nil;

                storedValues[trackerField.key] = TrackerStoredValue(isSet: true, hint: hint);
            } else {
                plainValues[trackerField.key] = trimmedValue;
            }
        }

        return DeploymentTracker(
            id: id,
            etag: etag,
            name: draft.name.trimmingCharacters(in: .whitespacesAndNewlines),
            rawType: draft.type.rawValue,
            plainValues: plainValues,
            storedValues: storedValues
        );
    }

    ///
    /// Demo Editing Service - Take number.
    ///
    /// Next number for an ID or ETag.
    ///
    /// - Returns: The number.
    ///
    /// - Since: 2.3.0
    ///
    private func takeNumber() -> Int {
        self.nextNumber += 1;

        return self.nextNumber;
    }

    ///
    /// Demo Editing Service - Link index.
    ///
    /// Finds a link whose ETag still matches.
    ///
    /// - Parameter id: ID.
    /// - Parameter etag: ETag.
    ///
    /// - Returns: The link's index.
    ///
    /// - Throws: A removed or conflict error.
    ///
    /// - Since: 2.3.0
    ///
    private func linkIndex(id: String, etag: String) throws -> Int {
        guard let linkIndex = self.storedLinks.firstIndex(where: { storedLink in storedLink.id == id }) else {
            throw DeploymentEditingError.removed(.link);
        }

        guard self.storedLinks[linkIndex].etag == etag else {
            throw DeploymentEditingError.conflict(.link);
        }

        return linkIndex;
    }

    ///
    /// Demo Editing Service - Tracker index.
    ///
    /// Finds a tracker whose ETag still matches.
    ///
    /// - Parameter id: ID.
    /// - Parameter etag: ETag.
    ///
    /// - Returns: The tracker's index.
    ///
    /// - Throws: A removed or conflict error.
    ///
    /// - Since: 2.3.0
    ///
    private func trackerIndex(id: String, etag: String) throws -> Int {
        guard let trackerIndex = self.storedTrackers.firstIndex(where: { storedTracker in storedTracker.id == id }) else {
            throw DeploymentEditingError.removed(.tracker);
        }

        guard self.storedTrackers[trackerIndex].etag == etag else {
            throw DeploymentEditingError.conflict(.tracker);
        }

        return trackerIndex;
    }

    ///
    /// Demo Editing Service - Check shortcode.
    ///
    /// Refuses a reserved shortcode or one another link uses, ignoring case
    /// as the Worker does.
    ///
    /// - Parameter draft: Draft.
    /// - Parameter excludingID: Excluding ID.
    ///
    /// - Throws: A reserved shortcode or shortcode taken error.
    ///
    /// - Since: 2.3.0
    ///
    private func checkShortcode(_ draft: LinkDraft, excludingID: String?) throws {
        let shortcode = draft.normalizedShortcode.lowercased();

        if LinkDraft.isReserved(shortcode) {
            throw DeploymentEditingError.reservedShortcode;
        }

        let isTaken = self.storedLinks.contains { storedLink in
            return storedLink.id != excludingID && storedLink.shortcode.lowercased() == shortcode;
        };

        if isTaken {
            throw DeploymentEditingError.shortcodeTaken;
        }
    }

    ///
    /// Demo Editing Service - Check tracker name.
    ///
    /// Refuses a name another tracker uses.
    ///
    /// - Parameter draft: Draft.
    /// - Parameter excludingID: Excluding ID.
    ///
    /// - Throws: A name taken error.
    ///
    /// - Since: 2.3.0
    ///
    private func checkTrackerName(_ draft: TrackerDraft, excludingID: String?) throws {
        let trackerName = draft.name.trimmingCharacters(in: .whitespacesAndNewlines);
        let isTaken = self.storedTrackers.contains { storedTracker in
            return storedTracker.id != excludingID && storedTracker.name == trackerName;
        };

        if isTaken {
            throw DeploymentEditingError.nameTaken(.tracker, trackerName);
        }
    }
}
