import Foundation;

///
/// Deployment Links Service Error.
///
/// Explains why the links endpoint could not be read, in words that point the
/// person at the deployment URL, their credentials, or their connection.
///
/// - Since: 2.2.0
///
internal enum DeploymentLinksServiceError: LocalizedError, Equatable {
    ///
    /// Deployment Links Service Error - Invalid credentials.
    ///
    /// The Worker answered 401, which it sends for any wrong username or
    /// access key without saying which one was wrong.
    ///
    /// - Since: 2.2.0
    ///
    case invalidCredentials;

    ///
    /// Deployment Links Service Error - Key changed.
    ///
    /// The Worker answered 401 with the reason "key_changed": the key still
    /// matches one a deploy replaced, so the person needs the new QR code.
    ///
    /// - Since: UNRELEASED
    ///
    case keyChanged;

    ///
    /// Deployment Links Service Error - App access unavailable.
    ///
    /// The Worker answered 404, meaning app access is off or the URL is not a
    /// Branded Short Links deployment.
    ///
    /// - Since: 2.2.0
    ///
    case appAccessUnavailable;

    ///
    /// Deployment Links Service Error - Redirected.
    ///
    /// The address answered with a redirect. The app refuses to follow it so
    /// the access key is never sent to a different host.
    ///
    /// - Since: 2.2.0
    ///
    case redirected(Int);

    ///
    /// Deployment Links Service Error - Unexpected status.
    ///
    /// Any other HTTP status the endpoint does not document, such as a 5xx
    /// from Cloudflare or a 405 from a proxy.
    ///
    /// - Since: 2.2.0
    ///
    case unexpectedStatus(Int);

    ///
    /// Deployment Links Service Error - Unreadable response.
    ///
    /// The endpoint answered 200 but the body did not match the app API's
    /// links response shape.
    ///
    /// - Since: 2.2.0
    ///
    case unreadableResponse;

    ///
    /// Deployment Links Service Error - Unsupported API version.
    ///
    /// The deployment speaks a newer app API than this build understands, so
    /// the app asks for an update instead of guessing.
    ///
    /// - Since: 2.2.0
    ///
    case unsupportedAPIVersion(Int);

    ///
    /// Deployment Links Service Error - Connection failed.
    ///
    /// The request never got an HTTP answer, carrying the URL loading error
    /// code that describes why.
    ///
    /// - Since: 2.2.0
    ///
    case connectionFailed(URLError.Code);

    ///
    /// Deployment Links Service Error - Error description.
    ///
    /// Supplies the sentence shown on the Add Worker form or the links list
    /// when a request fails.
    ///
    /// - Since: 2.2.0
    ///
    internal var errorDescription: String? {
        switch self {
            case .invalidCredentials:
                return "The username or access key is incorrect.";
            case .keyChanged:
                return "This Worker's access key changed. Scan the new QR code from your terminal.";
            case .appAccessUnavailable:
                return "App access isn't turned on for this Worker, or the URL isn't a Branded Short Links Worker.";
            case .redirected(let statusCode):
                return "The Worker URL redirected somewhere else (HTTP \(statusCode)). Enter the base domain your short links use.";
            case .unexpectedStatus(let statusCode):
                return "The Worker returned an unexpected response (HTTP \(statusCode)).";
            case .unreadableResponse:
                return "The Worker's response couldn't be read.";
            case .unsupportedAPIVersion(let apiVersion):
                return "This Worker uses a newer app API (version \(apiVersion)). Update the app to continue.";
            case .connectionFailed(let errorCode):
                return DeploymentLinksServiceError.connectionMessage(for: errorCode);
        }
    }

    ///
    /// Deployment Links Service Error - Connection message.
    ///
    /// Groups the URL loading error codes people actually hit into a few
    /// plain sentences, with the raw code kept for anything else.
    ///
    /// - Parameter errorCode: Error code.
    ///
    /// - Returns: The sentence describing the connection problem.
    ///
    /// - Since: 2.2.0
    ///
    internal static func connectionMessage(for errorCode: URLError.Code) -> String {
        switch errorCode {
            case .notConnectedToInternet, .networkConnectionLost, .dataNotAllowed, .internationalRoamingOff:
                return "You're offline. Check your connection and try again.";
            case .cannotFindHost, .dnsLookupFailed:
                return "Couldn't find that Worker. Check the URL and try again.";
            case .cannotConnectToHost:
                return "Couldn't connect to the Worker. Try again in a moment.";
            case .timedOut:
                return "The Worker took too long to respond. Try again in a moment.";
            case .secureConnectionFailed, .serverCertificateUntrusted, .serverCertificateHasBadDate, .serverCertificateNotYetValid, .serverCertificateHasUnknownRoot, .clientCertificateRejected, .clientCertificateRequired:
                return "Couldn't make a secure connection to the Worker.";
            case .cancelled:
                return "The request was cancelled.";
            default:
                return "Couldn't reach the Worker (error \(errorCode.rawValue)).";
        }
    }

    ///
    /// Deployment Links Service Error - Is offline code.
    ///
    /// Whether a URL loading error code means the device has no connection,
    /// which turns the app read-only until a refresh succeeds.
    ///
    /// - Parameter errorCode: Error code.
    ///
    /// - Returns: Whether the code means the device is offline.
    ///
    /// - Since: UNRELEASED
    ///
    internal static func isOfflineCode(_ errorCode: URLError.Code) -> Bool {
        switch errorCode {
            case .notConnectedToInternet, .networkConnectionLost, .dataNotAllowed, .internationalRoamingOff: do {
                return true;
            }

            default: do {
                return false;
            }
        }
    }

    ///
    /// Deployment Links Service Error - Is offline.
    ///
    /// Whether this error means the device has no connection.
    ///
    /// - Since: UNRELEASED
    ///
    internal var isOffline: Bool {
        guard case .connectionFailed(let errorCode) = self else {
            return false;
        }

        return DeploymentLinksServiceError.isOfflineCode(errorCode);
    }
}

///
/// Deployment HTTP Transport.
///
/// Sends one request and hands back the body and HTTP response, so the v1
/// and v2 clients share one session and tests can answer without a network.
///
/// - Since: UNRELEASED
///
internal typealias DeploymentHTTPTransport = @Sendable (URLRequest) async throws -> (Data, HTTPURLResponse);

///
/// Deployment Links Service.
///
/// Reads the private links endpoint with HTTPS Basic authentication and
/// turns its answer into links or a plain error.
///
/// - Since: 2.2.0
///
internal enum DeploymentLinksService {
    ///
    /// Deployment Links Service - Supported API version.
    ///
    /// App API version this build understands, matching the api_version the
    /// Worker sends today.
    ///
    /// - Since: 2.2.0
    ///
    internal static let supportedAPIVersion: Int = 1;

    ///
    /// Deployment Links Service - Request timeout.
    ///
    /// Seconds to wait for the deployment before giving up, short enough
    /// that adding a Worker never appears stuck.
    ///
    /// - Since: 2.2.0
    ///
    private static let requestTimeout: TimeInterval = 20;

    ///
    /// Deployment Links Service - Session.
    ///
    /// Ephemeral URL session with no cache, cookies, or credential storage,
    /// so nothing about the deployment is written to disk.
    ///
    /// - Since: 2.2.0
    ///
    private static let session: URLSession = DeploymentLinksService.makeSession();

    ///
    /// Deployment Links Service - Fetch links.
    ///
    /// Requests the deployment's links with the given credentials. Redirects
    /// are refused so the access key only ever reaches the typed host.
    ///
    /// - Parameter credentials: Credentials.
    ///
    /// - Returns: The decoded links response.
    ///
    /// - Throws: A links service error describing what went wrong.
    ///
    /// - Since: 2.2.0
    ///
    internal static func fetchLinks(credentials: DeploymentCredentials) async throws -> DeploymentLinksResponse {
        return try await DeploymentLinksService.fetchLinks(credentials: credentials, transport: DeploymentLinksService.send);
    }

    ///
    /// Deployment Links Service - Fetch links with a transport.
    ///
    /// Requests the deployment's links through the given transport, so tests
    /// and the Database-mode loader can share the decoding.
    ///
    /// - Parameter credentials: Credentials.
    /// - Parameter transport: Transport.
    ///
    /// - Returns: The decoded links response.
    ///
    /// - Throws: A links service error describing what went wrong.
    ///
    /// - Since: UNRELEASED
    ///
    internal static func fetchLinks(credentials: DeploymentCredentials, transport: DeploymentHTTPTransport) async throws -> DeploymentLinksResponse {
        let request = DeploymentLinksService.makeRequest(credentials: credentials);
        let (responseData, httpResponse) = try await transport(request);

        return try DeploymentLinksService.decodeResponse(data: responseData, statusCode: httpResponse.statusCode);
    }

    ///
    /// Deployment Links Service - Send.
    ///
    /// Sends a request on the ephemeral session with redirects refused, and
    /// reports a request that never got an HTTP answer as a connection error.
    ///
    /// - Parameter request: Request.
    ///
    /// - Returns: The body and the HTTP response.
    ///
    /// - Throws: A links service error when no HTTP answer arrived.
    ///
    /// - Since: UNRELEASED
    ///
    @Sendable
    internal static func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
        let redirectBlocker = DeploymentRedirectBlocker();
        let responseData: Data;
        let urlResponse: URLResponse;

        do {
            (responseData, urlResponse) = try await DeploymentLinksService.session.data(for: request, delegate: redirectBlocker);
        } catch let urlError as URLError {
            throw DeploymentLinksServiceError.connectionFailed(urlError.code);
        } catch {
            throw DeploymentLinksServiceError.connectionFailed(.unknown);
        }

        guard let httpResponse = urlResponse as? HTTPURLResponse else {
            throw DeploymentLinksServiceError.unreadableResponse;
        }

        return (responseData, httpResponse);
    }

    ///
    /// Deployment Links Service - Make request.
    ///
    /// Builds the GET request for the links endpoint with the Basic
    /// authorization header and caching turned off.
    ///
    /// - Parameter credentials: Credentials.
    ///
    /// - Returns: The request to send.
    ///
    /// - Since: 2.2.0
    ///
    internal static func makeRequest(credentials: DeploymentCredentials) -> URLRequest {
        var request = URLRequest(
            url: credentials.linksEndpointURL,
            cachePolicy: .reloadIgnoringLocalAndRemoteCacheData,
            timeoutInterval: DeploymentLinksService.requestTimeout
        );

        request.httpMethod = "GET";
        request.setValue(credentials.authorizationHeaderValue, forHTTPHeaderField: "Authorization");
        request.setValue("application/json", forHTTPHeaderField: "Accept");

        return request;
    }

    ///
    /// Deployment Links Service - Decode response.
    ///
    /// Maps the endpoint's status code to an error or decodes the body,
    /// checking the API version before reading any links.
    ///
    /// - Parameter data: Data.
    /// - Parameter statusCode: Status code.
    ///
    /// - Returns: The decoded links response.
    ///
    /// - Throws: A links service error for any status or body the app rejects.
    ///
    /// - Since: 2.2.0
    ///
    internal static func decodeResponse(data: Data, statusCode: Int) throws -> DeploymentLinksResponse {
        switch statusCode {
            case 200...299:
                break;
            case 300...399:
                throw DeploymentLinksServiceError.redirected(statusCode);
            case 401:
                if DeploymentLinksService.unauthorizedReason(data: data) == "key_changed" {
                    throw DeploymentLinksServiceError.keyChanged;
                }

                throw DeploymentLinksServiceError.invalidCredentials;
            case 404:
                throw DeploymentLinksServiceError.appAccessUnavailable;
            default:
                throw DeploymentLinksServiceError.unexpectedStatus(statusCode);
        }

        let decoder = JSONDecoder();
        let versionEnvelope: DeploymentAPIVersionEnvelope;

        do {
            versionEnvelope = try decoder.decode(DeploymentAPIVersionEnvelope.self, from: data);
        } catch {
            throw DeploymentLinksServiceError.unreadableResponse;
        }

        guard versionEnvelope.apiVersion == DeploymentLinksService.supportedAPIVersion else {
            throw DeploymentLinksServiceError.unsupportedAPIVersion(versionEnvelope.apiVersion);
        }

        do {
            return try decoder.decode(DeploymentLinksResponse.self, from: data);
        } catch {
            throw DeploymentLinksServiceError.unreadableResponse;
        }
    }

    ///
    /// Deployment Links Service - Unauthorized reason.
    ///
    /// Reads the "reason" field of a 401 body, which newer Workers send as
    /// "key_changed" or "invalid_credentials". Older Workers send none.
    ///
    /// - Parameter data: Data.
    ///
    /// - Returns: The reason, or nil when the body has none.
    ///
    /// - Since: UNRELEASED
    ///
    internal static func unauthorizedReason(data: Data) -> String? {
        guard let reasonEnvelope = try? JSONDecoder().decode(DeploymentReasonEnvelope.self, from: data) else {
            return nil;
        }

        return reasonEnvelope.reason;
    }

    ///
    /// Deployment Links Service - Make session.
    ///
    /// Configures the ephemeral session behind every links request, with no
    /// cache, cookies, or stored credentials.
    ///
    /// - Returns: The configured URL session.
    ///
    /// - Since: 2.2.0
    ///
    private static func makeSession() -> URLSession {
        let configuration = URLSessionConfiguration.ephemeral;

        configuration.requestCachePolicy = .reloadIgnoringLocalAndRemoteCacheData;
        configuration.urlCache = nil;
        configuration.httpCookieStorage = nil;
        configuration.httpShouldSetCookies = false;
        configuration.urlCredentialStorage = nil;
        configuration.timeoutIntervalForRequest = DeploymentLinksService.requestTimeout;
        configuration.timeoutIntervalForResource = DeploymentLinksService.requestTimeout * 2;
        configuration.waitsForConnectivity = false;

        return URLSession(configuration: configuration);
    }
}

///
/// Deployment API Version Envelope.
///
/// Reads only the api_version field, so a newer body shape is reported as
/// an unsupported version rather than as an unreadable response.
///
/// - Since: 2.2.0
///
private struct DeploymentAPIVersionEnvelope: Decodable {
    ///
    /// Deployment API Version Envelope - API version.
    ///
    /// Version of the app API that shaped the body, read before anything
    /// else is decoded.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let apiVersion: Int;

    ///
    /// Deployment API Version Envelope.Coding Keys.
    ///
    /// Maps the version property to the endpoint's snake case key and
    /// ignores every other key in the body.
    ///
    /// - Since: 2.2.0
    ///
    private enum CodingKeys: String, CodingKey {
        ///
        /// Deployment API Version Envelope.Coding Keys - API version.
        ///
        /// Reads the app API version from the "api_version" key of the
        /// endpoint's body.
        ///
        /// - Since: 2.2.0
        ///
        case apiVersion = "api_version";
    }
}

///
/// Deployment Reason Envelope.
///
/// Reads only the "reason" field of an error body, ignoring everything else.
///
/// - Since: UNRELEASED
///
private struct DeploymentReasonEnvelope: Decodable {
    ///
    /// Deployment Reason Envelope - Reason.
    ///
    /// Why the Worker refused the request, or nil when it did not say.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate let reason: String?;
}

///
/// Deployment Redirect Blocker.
///
/// Task delegate that stops URL loading from following redirects, so the
/// Basic authorization header never reaches a host the person did not type.
///
/// - Since: 2.2.0
///
private final class DeploymentRedirectBlocker: NSObject, URLSessionTaskDelegate, Sendable {
    ///
    /// Deployment Redirect Blocker - Will perform HTTP redirection.
    ///
    /// Declines every redirect, which hands the 3xx response back to the
    /// caller as the final answer.
    ///
    /// - Parameter session: Session.
    /// - Parameter task: Task.
    /// - Parameter response: Response.
    /// - Parameter request: Request.
    ///
    /// - Returns: Nil, so the redirect is not followed.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate func urlSession(
        _ session: URLSession,
        task: URLSessionTask,
        willPerformHTTPRedirection response: HTTPURLResponse,
        newRequest request: URLRequest
    ) async -> URLRequest? {
        return nil;
    }
}
