import Foundation;

///
/// Add Worker Link.
///
/// Worker details carried by a bsl://add-worker link, which the CLI prints
/// as a QR code after creating or rotating an app access key.
///
/// - Since: 2.2.0
///
internal struct AddWorkerLink: Equatable, Sendable {
    ///
    /// Add Worker Link - Deployment address.
    ///
    /// Worker domain as Step 1 expects it, such as go.example.com, already
    /// checked to be a valid HTTPS host.
    ///
    /// - Since: 2.2.0
    ///
    internal let deploymentAddress: String;

    ///
    /// Add Worker Link - Username.
    ///
    /// App access username, trimmed, ready for Step 2.
    ///
    /// - Since: 2.2.0
    ///
    internal let username: String;

    ///
    /// Add Worker Link - Access key.
    ///
    /// App access key, trimmed with its case kept, ready for Step 2. It is
    /// only kept once the Worker is added.
    ///
    /// - Since: 2.2.0
    ///
    internal let accessKey: String;
}

///
/// App Link.
///
/// Links the app opens through its bsl URL scheme, from the Camera app, a
/// scanned QR code, or a pasted link.
///
/// - Since: 2.2.0
///
internal enum AppLink: Equatable, Sendable {
    ///
    /// App Link - Add worker.
    ///
    /// bsl://add-worker?url=…&username=…&key=…, which opens Add Worker at
    /// Step 2 with every field filled in.
    ///
    /// - Since: 2.2.0
    ///
    case addWorker(AddWorkerLink);

    ///
    /// App Link - Demo.
    ///
    /// bsl://demo, which starts the built-in offline demo like Try the Demo,
    /// so App Review can look around without a Worker.
    ///
    /// - Since: 2.2.0
    ///
    case demo;

    ///
    /// App Link - Scheme.
    ///
    /// URL scheme registered by the app and used by every app link.
    ///
    /// - Since: 2.2.0
    ///
    internal static let scheme: String = "bsl";

    ///
    /// App Link - Add worker host.
    ///
    /// Host part of the Add Worker link, the same on every platform and in
    /// the CLI.
    ///
    /// - Since: 2.2.0
    ///
    internal static let addWorkerHost: String = "add-worker";

    ///
    /// App Link - Demo host.
    ///
    /// Host part of the demo link, which takes no path, query, or fragment.
    ///
    /// - Since: 2.2.0
    ///
    internal static let demoHost: String = "demo";

    ///
    /// App Link - Parse text.
    ///
    /// Reads an app link from scanned or pasted text, ignoring surrounding
    /// whitespace.
    ///
    /// - Parameter text: Text.
    ///
    /// - Returns: The app link, or nil when the text is not one.
    ///
    /// - Since: 2.2.0
    ///
    internal static func parse(text: String) -> AppLink? {
        let trimmedText = text.trimmingCharacters(in: .whitespacesAndNewlines);

        guard let url = URL(string: trimmedText) else {
            return nil;
        }

        return AppLink.parse(url: url);
    }

    ///
    /// App Link - Parse URL.
    ///
    /// Reads an app link from an opened URL. Other schemes, other hosts,
    /// missing fields, and Worker addresses that can't use HTTPS are refused.
    ///
    /// - Parameter url: URL.
    ///
    /// - Returns: The app link, or nil when the URL is not one.
    ///
    /// - Since: 2.2.0
    ///
    internal static func parse(url: URL) -> AppLink? {
        guard let components = URLComponents(url: url, resolvingAgainstBaseURL: false) else {
            return nil;
        }

        let componentsScheme = (components.scheme ?? "").lowercased();
        let componentsHost = (components.percentEncodedHost ?? "").lowercased();

        guard
            componentsScheme == AppLink.scheme,
            components.percentEncodedUser == nil,
            components.percentEncodedPassword == nil,
            components.port == nil,
            components.percentEncodedPath.isEmpty,
            components.percentEncodedFragment == nil
        else {
            return nil;
        }

        switch componentsHost {
            case AppLink.demoHost: do {
                guard components.percentEncodedQuery == nil else {
                    return nil;
                }

                return .demo;
            }

            case AppLink.addWorkerHost: do {
                guard let addWorkerLink = AppLink.addWorkerLink(from: components.queryItems ?? []) else {
                    return nil;
                }

                return .addWorker(addWorkerLink);
            }

            default: do {
                return nil;
            }
        }
    }

    ///
    /// App Link - Add worker URL.
    ///
    /// Builds the Add Worker link for the given details, percent-encoding each
    /// value the same way the CLI does.
    ///
    /// - Parameter deploymentAddress: Deployment address.
    /// - Parameter username: Username.
    /// - Parameter accessKey: Access key.
    ///
    /// - Returns: The link, or nil when the values can't form a URL.
    ///
    /// - Since: 2.2.0
    ///
    internal static func addWorkerURL(deploymentAddress: String, username: String, accessKey: String) -> URL? {
        var components = URLComponents();

        components.scheme = AppLink.scheme;
        components.host = AppLink.addWorkerHost;
        components.queryItems = [
            URLQueryItem(name: "url", value: deploymentAddress),
            URLQueryItem(name: "username", value: username),
            URLQueryItem(name: "key", value: accessKey),
        ];

        return components.url;
    }

    ///
    /// App Link - Add worker link.
    ///
    /// Picks the url, username, and key fields out of the query. Each must
    /// appear exactly once with a value, and the address must be a valid
    /// HTTPS host; other fields are ignored.
    ///
    /// - Parameter queryItems: Query items.
    ///
    /// - Returns: The Worker details, or nil when a field is missing or wrong.
    ///
    /// - Since: 2.2.0
    ///
    private static func addWorkerLink(from queryItems: [URLQueryItem]) -> AddWorkerLink? {
        guard
            let deploymentAddress = AppLink.singleValue(named: "url", in: queryItems),
            let username = AppLink.singleValue(named: "username", in: queryItems),
            let accessKey = AppLink.singleValue(named: "key", in: queryItems)
        else {
            return nil;
        }

        let normalizedURL: URL;

        do {
            normalizedURL = try DeploymentCredentials.normalizedDeploymentURL(from: deploymentAddress);
        } catch {
            return nil;
        }

        guard let normalizedHost = normalizedURL.host else {
            return nil;
        }

        let normalizedAddress: String;

        if let normalizedPort = normalizedURL.port {
            normalizedAddress = "\(normalizedHost):\(normalizedPort)";
        } else {
            normalizedAddress = normalizedHost;
        }

        return AddWorkerLink(deploymentAddress: normalizedAddress, username: username, accessKey: accessKey);
    }

    ///
    /// App Link - Single value.
    ///
    /// Trimmed value of the one query item with the given name.
    ///
    /// - Parameter name: Name.
    /// - Parameter queryItems: Query items.
    ///
    /// - Returns: The value, or nil when the field is missing, empty, or
    ///   repeated.
    ///
    /// - Since: 2.2.0
    ///
    private static func singleValue(named name: String, in queryItems: [URLQueryItem]) -> String? {
        let matchingItems = queryItems.filter { queryItem in queryItem.name == name };

        guard matchingItems.count == 1, let matchingValue = matchingItems[0].value else {
            return nil;
        }

        let trimmedValue = matchingValue.trimmingCharacters(in: .whitespacesAndNewlines);

        guard !trimmedValue.isEmpty else {
            return nil;
        }

        return trimmedValue;
    }
}
