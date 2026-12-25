import Foundation;

///
/// Tracker Field Kind.
///
/// How the Worker answers a tracker field: in full, or only as set or not
/// set because it can hold a secret.
///
/// - Since: 2.3.0
///
internal enum TrackerFieldKind: Equatable, Sendable {
    ///
    /// Tracker Field Kind - Plain.
    ///
    /// Sent back in full, such as a measurement ID.
    ///
    /// - Since: 2.3.0
    ///
    case plain;

    ///
    /// Tracker Field Kind - URL.
    ///
    /// Sent back only as set or not set, because a webhook URL can be a
    /// secret anywhere in it. Must start with https://.
    ///
    /// - Since: 2.3.0
    ///
    case url;

    ///
    /// Tracker Field Kind - Secret.
    ///
    /// Sent back only as set or not set, with the last four characters of a
    /// long enough value.
    ///
    /// - Since: 2.3.0
    ///
    case secret;
}

///
/// Tracker Field.
///
/// One field of a tracker type, labeled as the CLI prompts for it.
///
/// - Since: 2.3.0
///
internal struct TrackerField: Equatable, Identifiable, Sendable {
    ///
    /// Tracker Field - Key.
    ///
    /// JSON key the Worker stores the field under, such as api_secret.
    ///
    /// - Since: 2.3.0
    ///
    internal let key: String;

    ///
    /// Tracker Field - Label.
    ///
    /// Field label from the CLI prompt, such as "API Secret".
    ///
    /// - Since: 2.3.0
    ///
    internal let label: String;

    ///
    /// Tracker Field - Kind.
    ///
    /// Whether the Worker sends the field back in full.
    ///
    /// - Since: 2.3.0
    ///
    internal let kind: TrackerFieldKind;

    ///
    /// Tracker Field - Is required.
    ///
    /// Whether the tracker type needs the field.
    ///
    /// - Since: 2.3.0
    ///
    internal let isRequired: Bool;

    ///
    /// Tracker Field - Required prefix.
    ///
    /// Text the value must start with, such as tk_ for an ntfy token, or nil.
    ///
    /// - Since: 2.3.0
    ///
    internal var requiredPrefix: String? = nil;

    ///
    /// Tracker Field - ID.
    ///
    /// The JSON key, unique within a tracker type.
    ///
    /// - Since: 2.3.0
    ///
    internal var id: String {
        return self.key;
    }

    ///
    /// Tracker Field - Is masked.
    ///
    /// Whether the Worker sends the field back only as set or not set.
    ///
    /// - Since: 2.3.0
    ///
    internal var isMasked: Bool {
        return self.kind != .plain;
    }

    ///
    /// Tracker Field - Issue.
    ///
    /// Problem with a typed value, worded like the CLI's prompt checks, or
    /// nil when it can be sent.
    ///
    /// - Parameter value: Value.
    ///
    /// - Returns: The problem, or nil.
    ///
    /// - Since: 2.3.0
    ///
    internal func issue(for value: String) -> String? {
        let trimmedValue = value.trimmingCharacters(in: .whitespacesAndNewlines);

        if trimmedValue.isEmpty {
            return (self.isRequired) ? "\(self.label) is required." : nil;
        }

        if self.kind == .url {
            guard trimmedValue.hasPrefix("https://"), let fieldAddress = URL(string: trimmedValue), fieldAddress.host() != nil else {
                return "\(self.label) must start with https://.";
            }
        }

        if let requiredPrefix = self.requiredPrefix, !trimmedValue.hasPrefix(requiredPrefix) {
            return "\(self.label) must start with \(requiredPrefix).";
        }

        return nil;
    }
}

///
/// Tracker Type.
///
/// The tracker services a Worker can send clicks to, named as the CLI names
/// them, without the CLI's type code in brackets.
///
/// - Since: 2.3.0
///
internal enum TrackerType: String, CaseIterable, Identifiable, Sendable {
    ///
    /// Tracker Type - GA4.
    ///
    /// Google Analytics 4 Measurement Protocol.
    ///
    /// - Since: 2.3.0
    ///
    case ga4 = "ga4";

    ///
    /// Tracker Type - Facebook.
    ///
    /// Facebook Pixel.
    ///
    /// - Since: 2.3.0
    ///
    case facebook = "facebook";

    ///
    /// Tracker Type - Ntfy.
    ///
    /// An ntfy topic.
    ///
    /// - Since: 2.3.0
    ///
    case ntfy = "ntfy";

    ///
    /// Tracker Type - Ntfy reverse proxy.
    ///
    /// Reverse Proxy for ntfy.
    ///
    /// - Since: 2.3.0
    ///
    case ntfyReverseProxy = "ntfy-reverse-proxy";

    ///
    /// Tracker Type - Plain text.
    ///
    /// A plain-text webhook.
    ///
    /// - Since: 2.3.0
    ///
    case plainText = "plain-text";

    ///
    /// Tracker Type - PostHog.
    ///
    /// PostHog capture.
    ///
    /// - Since: 2.3.0
    ///
    case posthog = "posthog";

    ///
    /// Tracker Type - ID.
    ///
    /// The raw value, so the type can drive a picker.
    ///
    /// - Since: 2.3.0
    ///
    internal var id: String {
        return self.rawValue;
    }

    ///
    /// Tracker Type - Title.
    ///
    /// Type name from the CLI's Tracker type menu, without the CLI's type
    /// code in brackets, such as "Google Analytics 4" for "Google Analytics
    /// 4 (ga4)".
    ///
    /// - Since: 2.3.0
    ///
    internal var title: String {
        switch self {
            case .ga4: do {
                return "Google Analytics 4";
            }

            case .facebook: do {
                return "Facebook Pixel";
            }

            case .ntfy: do {
                return "ntfy";
            }

            case .ntfyReverseProxy: do {
                return "Reverse Proxy for ntfy";
            }

            case .plainText: do {
                return "Plain Text";
            }

            case .posthog: do {
                return "PostHog";
            }
        }
    }

    ///
    /// Tracker Type - Fields.
    ///
    /// The type's fields in the CLI's prompt order.
    ///
    /// - Since: 2.3.0
    ///
    internal var fields: [TrackerField] {
        switch self {
            case .ga4: do {
                return [
                    TrackerField(key: "measurement_id", label: "Measurement ID", kind: .plain, isRequired: true),
                    TrackerField(key: "api_secret", label: "API Secret", kind: .secret, isRequired: true),
                ];
            }

            case .facebook: do {
                return [
                    TrackerField(key: "pixel_id", label: "Pixel ID", kind: .plain, isRequired: true),
                ];
            }

            case .ntfy: do {
                return [
                    TrackerField(key: "server", label: "Server URL", kind: .url, isRequired: true),
                    TrackerField(key: "topic", label: "Topic", kind: .plain, isRequired: true),
                    TrackerField(key: "token", label: "Token", kind: .secret, isRequired: true, requiredPrefix: "tk_"),
                ];
            }

            case .ntfyReverseProxy: do {
                return [
                    TrackerField(key: "url", label: "URL", kind: .url, isRequired: true),
                    TrackerField(key: "token", label: "Token", kind: .secret, isRequired: false),
                ];
            }

            case .plainText: do {
                return [
                    TrackerField(key: "url", label: "URL", kind: .url, isRequired: true),
                    TrackerField(key: "token", label: "Token", kind: .secret, isRequired: false),
                ];
            }

            case .posthog: do {
                return [
                    TrackerField(key: "host", label: "Host URL", kind: .url, isRequired: true),
                    TrackerField(key: "api_key", label: "API Key", kind: .secret, isRequired: true),
                ];
            }
        }
    }

    ///
    /// Tracker Type - Title for a raw type.
    ///
    /// Type name for a stored tracker, or the raw type when this build
    /// doesn't know it.
    ///
    /// - Parameter rawType: Raw type.
    ///
    /// - Returns: The type name.
    ///
    /// - Since: 2.3.0
    ///
    internal static func title(forRawType rawType: String) -> String {
        guard let trackerType = TrackerType(rawValue: rawType) else {
            return rawType;
        }

        return trackerType.title;
    }
}

///
/// Tracker Stored Value.
///
/// How the Worker answers a URL or secret field: whether a value is stored,
/// and the last four characters of a long secret.
///
/// - Since: 2.3.0
///
internal struct TrackerStoredValue: Decodable, Hashable, Sendable {
    ///
    /// Tracker Stored Value - Is set.
    ///
    /// Whether a value is stored.
    ///
    /// - Since: 2.3.0
    ///
    internal let isSet: Bool;

    ///
    /// Tracker Stored Value - Hint.
    ///
    /// The last four characters with a leading ellipsis, such as "…1a2b",
    /// sent only for secrets of 12 or more characters.
    ///
    /// - Since: 2.3.0
    ///
    internal var hint: String? = nil;

    ///
    /// Tracker Stored Value.Coding Keys.
    ///
    /// Maps the properties to the masked value's keys.
    ///
    /// - Since: 2.3.0
    ///
    private enum CodingKeys: String, CodingKey {
        ///
        /// Tracker Stored Value.Coding Keys - Is set.
        ///
        /// Reads the "set" key.
        ///
        /// - Since: 2.3.0
        ///
        case isSet = "set";

        ///
        /// Tracker Stored Value.Coding Keys - Hint.
        ///
        /// Reads the optional "hint" key.
        ///
        /// - Since: 2.3.0
        ///
        case hint = "hint";
    }

    ///
    /// Tracker Stored Value - Saved label.
    ///
    /// "Saved · …1a2b", or "Saved" without a hint.
    ///
    /// - Since: 2.3.0
    ///
    internal var savedLabel: String {
        guard let hint = self.hint else {
            return "Saved";
        }

        return "Saved · \(hint)";
    }
}

///
/// Deployment Tracker.
///
/// One tracker from GET /__bsl/v2/trackers. Plain fields come back in full;
/// URL and secret fields only as set or not set.
///
/// - Since: 2.3.0
///
internal struct DeploymentTracker: Decodable, Hashable, Identifiable, Sendable {
    ///
    /// Deployment Tracker - ID.
    ///
    /// Random ID used to change or delete the tracker.
    ///
    /// - Since: 2.3.0
    ///
    internal let id: String;

    ///
    /// Deployment Tracker - ETag.
    ///
    /// Version of the tracker, sent back in If-Match.
    ///
    /// - Since: 2.3.0
    ///
    internal let etag: String;

    ///
    /// Deployment Tracker - Name.
    ///
    /// Tracker name, unique per Worker.
    ///
    /// - Since: 2.3.0
    ///
    internal let name: String;

    ///
    /// Deployment Tracker - Raw type.
    ///
    /// Tracker type as stored, such as ga4.
    ///
    /// - Since: 2.3.0
    ///
    internal let rawType: String;

    ///
    /// Deployment Tracker - Plain values.
    ///
    /// Plain fields by JSON key.
    ///
    /// - Since: 2.3.0
    ///
    internal let plainValues: [String: String];

    ///
    /// Deployment Tracker - Stored values.
    ///
    /// URL and secret fields by JSON key, as set or not set.
    ///
    /// - Since: 2.3.0
    ///
    internal let storedValues: [String: TrackerStoredValue];

    ///
    /// Deployment Tracker - Constructor.
    ///
    /// Wraps known values, such as the demo's trackers.
    ///
    /// - Parameter id: ID.
    /// - Parameter etag: ETag.
    /// - Parameter name: Name.
    /// - Parameter rawType: Raw type.
    /// - Parameter plainValues: Plain values.
    /// - Parameter storedValues: Stored values.
    ///
    /// - Since: 2.3.0
    ///
    internal init(id: String, etag: String, name: String, rawType: String, plainValues: [String: String], storedValues: [String: TrackerStoredValue]) {
        self.id = id;
        self.etag = etag;
        self.name = name;
        self.rawType = rawType;
        self.plainValues = plainValues;
        self.storedValues = storedValues;
    }

    ///
    /// Deployment Tracker - Constructor from a decoder.
    ///
    /// Reads the fixed fields, then the fields of the tracker's type. Fields
    /// of other types are ignored.
    ///
    /// - Parameter decoder: Decoder.
    ///
    /// - Throws: A decoding error when a fixed field is missing.
    ///
    /// - Since: 2.3.0
    ///
    internal init(from decoder: Decoder) throws {
        let container = try decoder.container(keyedBy: TrackerCodingKey.self);
        let rawType = try container.decode(String.self, forKey: TrackerCodingKey(stringValue: "type"));
        let trackerFields: [TrackerField];
        var plainValues: [String: String] = [:];
        var storedValues: [String: TrackerStoredValue] = [:];

        if let trackerType = TrackerType(rawValue: rawType) {
            trackerFields = trackerType.fields;
        } else {
            trackerFields = [];
        }

        for trackerField in trackerFields {
            let fieldKey = TrackerCodingKey(stringValue: trackerField.key);

            if trackerField.isMasked {
                if let storedValue = try container.decodeIfPresent(TrackerStoredValue.self, forKey: fieldKey) {
                    storedValues[trackerField.key] = storedValue;
                }
            } else if let plainValue = try container.decodeIfPresent(String.self, forKey: fieldKey) {
                plainValues[trackerField.key] = plainValue;
            }
        }

        self.id = try container.decode(String.self, forKey: TrackerCodingKey(stringValue: "id"));
        self.etag = try container.decode(String.self, forKey: TrackerCodingKey(stringValue: "etag"));
        self.name = try container.decode(String.self, forKey: TrackerCodingKey(stringValue: "name"));
        self.rawType = rawType;
        self.plainValues = plainValues;
        self.storedValues = storedValues;
    }

    ///
    /// Deployment Tracker - Type.
    ///
    /// The tracker's type, or nil when this build doesn't know it.
    ///
    /// - Since: 2.3.0
    ///
    internal var type: TrackerType? {
        return TrackerType(rawValue: self.rawType);
    }

    ///
    /// Deployment Tracker - Type title.
    ///
    /// Type name for the tracker's row.
    ///
    /// - Since: 2.3.0
    ///
    internal var typeTitle: String {
        return TrackerType.title(forRawType: self.rawType);
    }
}

///
/// Tracker Coding Key.
///
/// Coding key built from any string, for reading a tracker's type-specific
/// fields.
///
/// - Since: 2.3.0
///
internal struct TrackerCodingKey: CodingKey {
    ///
    /// Tracker Coding Key - String value.
    ///
    /// The JSON key.
    ///
    /// - Since: 2.3.0
    ///
    internal let stringValue: String;

    ///
    /// Tracker Coding Key - Int value.
    ///
    /// Always nil; tracker bodies are objects.
    ///
    /// - Since: 2.3.0
    ///
    internal let intValue: Int? = nil;

    ///
    /// Tracker Coding Key - Constructor.
    ///
    /// Wraps a JSON key.
    ///
    /// - Parameter stringValue: String value.
    ///
    /// - Since: 2.3.0
    ///
    internal init(stringValue: String) {
        self.stringValue = stringValue;
    }

    ///
    /// Tracker Coding Key - Constructor from an index.
    ///
    /// Unused; tracker bodies are objects.
    ///
    /// - Parameter intValue: Int value.
    ///
    /// - Since: 2.3.0
    ///
    internal init?(intValue: Int) {
        return nil;
    }
}

///
/// Tracker Draft.
///
/// Fields of the tracker editor. A stored URL or secret is kept unless the
/// person chooses Replace, so the app never needs to know it.
///
/// - Since: 2.3.0
///
internal struct TrackerDraft: Equatable, Sendable {
    ///
    /// Tracker Draft - Type.
    ///
    /// Tracker type picked.
    ///
    /// - Since: 2.3.0
    ///
    internal var type: TrackerType = .ga4;

    ///
    /// Tracker Draft - Name.
    ///
    /// Tracker name as typed.
    ///
    /// - Since: 2.3.0
    ///
    internal var name: String = "";

    ///
    /// Tracker Draft - Values.
    ///
    /// Typed values by JSON key.
    ///
    /// - Since: 2.3.0
    ///
    internal var values: [String: String] = [:];

    ///
    /// Tracker Draft - Replacing.
    ///
    /// Keys of stored URL and secret fields the person chose to replace.
    ///
    /// - Since: 2.3.0
    ///
    internal var replacing: Set<String> = [];

    ///
    /// Tracker Draft - Original.
    ///
    /// The tracker being edited, or nil for a new tracker.
    ///
    /// - Since: 2.3.0
    ///
    internal let original: DeploymentTracker?;

    ///
    /// Tracker Draft - Constructor.
    ///
    /// Starts an empty draft for a new tracker.
    ///
    /// - Since: 2.3.0
    ///
    internal init() {
        self.original = nil;
    }

    ///
    /// Tracker Draft - Constructor from a tracker.
    ///
    /// Starts a draft holding a tracker's name, type, and plain fields.
    ///
    /// - Parameter tracker: Tracker.
    ///
    /// - Since: 2.3.0
    ///
    internal init(tracker: DeploymentTracker) {
        self.original = tracker;
        self.type = tracker.type ?? .ga4;
        self.name = tracker.name;
        self.values = tracker.plainValues;
    }

    ///
    /// Tracker Draft - Keeps stored value.
    ///
    /// Whether a field still holds the value stored on the Worker: the type
    /// hasn't changed, a value is stored, and Replace wasn't chosen.
    ///
    /// - Parameter field: Field.
    ///
    /// - Returns: Whether the stored value is kept.
    ///
    /// - Since: 2.3.0
    ///
    internal func keepsStoredValue(_ field: TrackerField) -> Bool {
        guard field.isMasked, let original = self.original, original.rawType == self.type.rawValue else {
            return false;
        }

        guard let storedValue = original.storedValues[field.key], storedValue.isSet else {
            return false;
        }

        return !self.replacing.contains(field.key);
    }

    ///
    /// Tracker Draft - Stored value.
    ///
    /// What the Worker said about a kept field, for its "Saved" label.
    ///
    /// - Parameter field: Field.
    ///
    /// - Returns: The stored value, or nil when the field isn't kept.
    ///
    /// - Since: 2.3.0
    ///
    internal func storedValue(_ field: TrackerField) -> TrackerStoredValue? {
        guard self.keepsStoredValue(field), let original = self.original else {
            return nil;
        }

        return original.storedValues[field.key];
    }

    ///
    /// Tracker Draft - Issue.
    ///
    /// First problem in reading order, or nil when the draft can be sent.
    ///
    /// - Since: 2.3.0
    ///
    internal var issue: String? {
        if self.name.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
            return "Tracker name is required.";
        }

        for trackerField in self.type.fields {
            if self.keepsStoredValue(trackerField) {
                continue;
            }

            if let fieldIssue = trackerField.issue(for: self.values[trackerField.key] ?? "") {
                return fieldIssue;
            }
        }

        return nil;
    }

    ///
    /// Tracker Draft - Request body.
    ///
    /// JSON fields a create or change sends. Kept URLs and secrets are left
    /// out, so the Worker keeps them; empty optional fields are left out.
    ///
    /// - Since: 2.3.0
    ///
    internal var requestBody: [String: Any] {
        var body: [String: Any] = [
            "name": self.name.trimmingCharacters(in: .whitespacesAndNewlines),
            "type": self.type.rawValue,
        ];

        for trackerField in self.type.fields {
            if self.keepsStoredValue(trackerField) {
                continue;
            }

            let trimmedValue = (self.values[trackerField.key] ?? "").trimmingCharacters(in: .whitespacesAndNewlines);

            if trimmedValue.isEmpty {
                continue;
            }

            body[trackerField.key] = trimmedValue;
        }

        return body;
    }
}
