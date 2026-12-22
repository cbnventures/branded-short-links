import Foundation;

@testable import BSL;

///
/// Fake Worker Answer.
///
/// One canned answer from the fake Worker.
///
/// - Since: UNRELEASED
///
internal struct FakeWorkerAnswer: Sendable {
    ///
    /// Fake Worker Answer - Status code.
    ///
    /// HTTP status.
    ///
    /// - Since: UNRELEASED
    ///
    internal let statusCode: Int;

    ///
    /// Fake Worker Answer - Body.
    ///
    /// Response body.
    ///
    /// - Since: UNRELEASED
    ///
    internal let body: String;

    ///
    /// Fake Worker Answer - Headers.
    ///
    /// Response headers.
    ///
    /// - Since: UNRELEASED
    ///
    internal var headers: [String: String] = ["Content-Type": "application/json"];
}

///
/// Fake Worker Transport.
///
/// Answers requests from a table keyed by "METHOD /path" and records every
/// request, so tests can check what the app sent. Nothing touches the
/// network.
///
/// - Since: UNRELEASED
///
internal actor FakeWorkerTransport {
    ///
    /// Fake Worker Transport - Answers.
    ///
    /// Canned answers by "METHOD /path".
    ///
    /// - Since: UNRELEASED
    ///
    private let answers: [String: FakeWorkerAnswer];

    ///
    /// Fake Worker Transport - Requests.
    ///
    /// Every request received, in order.
    ///
    /// - Since: UNRELEASED
    ///
    internal private(set) var requests: [URLRequest] = [];

    ///
    /// Fake Worker Transport - Constructor.
    ///
    /// Starts with the given answers.
    ///
    /// - Parameter answers: Answers.
    ///
    /// - Since: UNRELEASED
    ///
    internal init(answers: [String: FakeWorkerAnswer]) {
        self.answers = answers;
    }

    ///
    /// Fake Worker Transport - Handle.
    ///
    /// Records the request and returns its canned answer, or 404 when the
    /// table has none.
    ///
    /// - Parameter request: Request.
    ///
    /// - Returns: The body and response.
    ///
    /// - Since: UNRELEASED
    ///
    internal func handle(_ request: URLRequest) -> (Data, HTTPURLResponse) {
        self.requests.append(request);

        let method = request.httpMethod ?? "GET";
        let path = request.url.map { url in url.path() } ?? "";
        let answer = self.answers["\(method) \(path)"] ?? FakeWorkerAnswer(statusCode: 404, body: "{\"error\":\"route_not_found\"}");
        let url = request.url ?? URL(fileURLWithPath: "/");
        let response = HTTPURLResponse(url: url, statusCode: answer.statusCode, httpVersion: "HTTP/1.1", headerFields: answer.headers) ?? HTTPURLResponse();

        return (Data(answer.body.utf8), response);
    }

    ///
    /// Fake Worker Transport - Transport.
    ///
    /// The closure the app's client calls.
    ///
    /// - Since: UNRELEASED
    ///
    internal nonisolated var transport: DeploymentHTTPTransport {
        return { request in
            return await self.handle(request);
        };
    }

    ///
    /// Fake Worker Transport - Offline transport.
    ///
    /// A transport that always fails as if the device had no connection.
    ///
    /// - Since: UNRELEASED
    ///
    internal static var offlineTransport: DeploymentHTTPTransport {
        return { _ in
            throw DeploymentLinksServiceError.connectionFailed(.notConnectedToInternet);
        };
    }

    ///
    /// Fake Worker Transport - Credentials.
    ///
    /// Sample credentials on example.com.
    ///
    /// - Since: UNRELEASED
    ///
    internal static var credentials: DeploymentCredentials {
        let deploymentURL = URL(string: "https://example.com") ?? URL(fileURLWithPath: "/");

        return DeploymentCredentials(deploymentURL: deploymentURL, username: "jane-phone", accessKey: "bsl_Sample0nlyNotARealKey_tests");
    }

    ///
    /// Fake Worker Transport - V1 body.
    ///
    /// A v1 links body with the given mode and api_v2 flag.
    ///
    /// - Parameter mode: Mode.
    /// - Parameter apiV2: API v2.
    ///
    /// - Returns: The body.
    ///
    /// - Since: UNRELEASED
    ///
    internal static func v1Body(mode: String?, apiV2: Bool?) -> String {
        var deploymentFields: [String] = [
            "\"name\": \"branded-short-links\"",
            "\"base_url\": \"https://example.com\"",
            "\"fallback_url\": null",
        ];

        if let mode {
            deploymentFields.append("\"mode\": \"\(mode)\"");
        }

        if let apiV2 {
            deploymentFields.append("\"api_v2\": \(apiV2)");
        }

        return """
        {
          "api_version": 1,
          "deployment": { \(deploymentFields.joined(separator: ", ")) },
          "links": [
            { "shortcode": "/docs", "http_response": 302, "redirect_url": "https://docs.example.org/", "branded_url": "https://example.com/docs" }
          ]
        }
        """;
    }

    ///
    /// Fake Worker Transport - Session body.
    ///
    /// A v2 session body.
    ///
    /// - Parameter mode: Mode.
    /// - Parameter role: Role.
    ///
    /// - Returns: The body.
    ///
    /// - Since: UNRELEASED
    ///
    internal static func sessionBody(mode: String, role: String) -> String {
        return "{\"api_version\": 2, \"mode\": \"\(mode)\", \"role\": \"\(role)\", \"token_name\": \"jane-phone\"}";
    }

    ///
    /// Fake Worker Transport - V2 links body.
    ///
    /// A v2 links body with two links.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let v2LinksBody: String = """
    {
      "links": [
        { "id": "lnk_1", "shortcode": "/docs", "http_response": 302, "redirect_url": "https://docs.example.org/", "branded_url": "https://example.com/docs", "etag": "e1", "clicks_7d": 12 },
        { "id": "lnk_2", "shortcode": "/github", "http_response": 301, "redirect_url": "https://code.example.net/sample", "branded_url": "https://example.com/github", "etag": "e2", "clicks_7d": 0 }
      ]
    }
    """;
}
