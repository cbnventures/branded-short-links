import Foundation;
import Testing;

@testable import BSL;

///
/// Deployment Links Service Tests.
///
/// Covers the links endpoint contract without a network: request shape,
/// body decoding, tracker handling, and how each status code is reported.
///
/// - Since: 2.1.2
///
internal struct DeploymentLinksServiceTests {
    ///
    /// Deployment Links Service Tests - Sample response body.
    ///
    /// Body shaped like the Worker's app API answer, including tracker
    /// entries with secrets the app must not need.
    ///
    /// - Since: 2.1.2
    ///
    private static let sampleResponseBody: String = """
    {
      "api_version": 1,
      "deployment": {
        "name": "branded-short-links",
        "base_url": "https://example.com",
        "fallback_url": null
      },
      "links": [
        {
          "shortcode": "/github",
          "http_response": 301,
          "redirect_url": "https://github.com/yourname",
          "branded_url": "https://example.com/github"
        },
        {
          "shortcode": "/team/docs",
          "http_response": 307,
          "redirect_url": "https://example.org/docs",
          "branded_url": "https://example.com/team/docs"
        }
      ],
      "trackers": [
        {
          "type": "ga4",
          "name": "my-ga4",
          "measurement_id": "G-EXAMPLE",
          "api_secret": "not-a-real-secret"
        },
        {
          "type": "ntfy",
          "name": "my-ntfy",
          "server": "https://ntfy.example.com",
          "topic": "links",
          "token": "tk_notarealtoken"
        }
      ]
    }
    """;

    ///
    /// Deployment Links Service Tests - Decodes a links response.
    ///
    /// A real-shaped body must decode every link field and the deployment
    /// summary, with a null fallback URL read as nil.
    ///
    /// - Since: 2.1.2
    ///
    @Test
    internal func decodesLinksResponse() throws {
        let responseData = Data(DeploymentLinksServiceTests.sampleResponseBody.utf8);
        let response = try DeploymentLinksService.decodeResponse(data: responseData, statusCode: 200);
        let firstLink = try #require(response.links.first);

        #expect(response.apiVersion == 1);
        #expect(response.deployment.name == "branded-short-links");
        #expect(response.deployment.baseURL == "https://example.com");
        #expect(response.deployment.fallbackURL == nil);
        #expect(response.deployment.displayHost == "example.com");
        #expect(response.links.count == 2);
        #expect(firstLink.shortcode == "/github");
        #expect(firstLink.httpResponse == 301);
        #expect(firstLink.redirectURL == "https://github.com/yourname");
        #expect(firstLink.brandedURL == "https://example.com/github");
    }

    ///
    /// Deployment Links Service Tests - Decodes a fallback URL.
    ///
    /// A deployment with a fallback configured must surface it, and a body
    /// with no trackers key at all must still decode.
    ///
    /// - Since: 2.1.2
    ///
    @Test
    internal func decodesFallbackURL() throws {
        let responseBody = """
        {
          "api_version": 1,
          "deployment": {
            "name": "links",
            "base_url": "https://example.com",
            "fallback_url": "https://example.com/home"
          },
          "links": []
        }
        """;
        let responseData = Data(responseBody.utf8);
        let response = try DeploymentLinksService.decodeResponse(data: responseData, statusCode: 200);

        #expect(response.deployment.fallbackURL == "https://example.com/home");
        #expect(response.links.isEmpty);
    }

    ///
    /// Deployment Links Service Tests - Reports documented error statuses.
    ///
    /// Each status the endpoint documents, plus redirects and anything else,
    /// must map to the error that explains it to the person.
    ///
    /// - Since: 2.1.2
    ///
    @Test
    internal func reportsErrorStatuses() {
        let emptyData = Data();

        #expect(throws: DeploymentLinksServiceError.invalidCredentials) {
            try DeploymentLinksService.decodeResponse(data: emptyData, statusCode: 401);
        };
        #expect(throws: DeploymentLinksServiceError.appAccessUnavailable) {
            try DeploymentLinksService.decodeResponse(data: emptyData, statusCode: 404);
        };
        #expect(throws: DeploymentLinksServiceError.redirected(301)) {
            try DeploymentLinksService.decodeResponse(data: emptyData, statusCode: 301);
        };
        #expect(throws: DeploymentLinksServiceError.unexpectedStatus(405)) {
            try DeploymentLinksService.decodeResponse(data: emptyData, statusCode: 405);
        };
        #expect(throws: DeploymentLinksServiceError.unexpectedStatus(500)) {
            try DeploymentLinksService.decodeResponse(data: emptyData, statusCode: 500);
        };
    }

    ///
    /// Deployment Links Service Tests - Rejects an unreadable body.
    ///
    /// A 200 answer that is not the links JSON, such as an HTML page, must be
    /// reported as unreadable instead of crashing or showing nothing.
    ///
    /// - Since: 2.1.2
    ///
    @Test
    internal func rejectsUnreadableBody() {
        let htmlData = Data("<html><body>Not found</body></html>".utf8);

        #expect(throws: DeploymentLinksServiceError.unreadableResponse) {
            try DeploymentLinksService.decodeResponse(data: htmlData, statusCode: 200);
        };
    }

    ///
    /// Deployment Links Service Tests - Rejects a newer API version.
    ///
    /// A body from a newer app API must ask for an app update even when the
    /// rest of its shape no longer matches this build.
    ///
    /// - Since: 2.1.2
    ///
    @Test
    internal func rejectsNewerAPIVersion() {
        let newerData = Data("{ \"api_version\": 2, \"items\": [] }".utf8);

        #expect(throws: DeploymentLinksServiceError.unsupportedAPIVersion(2)) {
            try DeploymentLinksService.decodeResponse(data: newerData, statusCode: 200);
        };
    }

    ///
    /// Deployment Links Service Tests - Builds the authenticated request.
    ///
    /// The request must be an uncached GET to the links endpoint carrying
    /// the Basic authorization header and a JSON accept header.
    ///
    /// - Since: 2.1.2
    ///
    @Test
    internal func buildsAuthenticatedRequest() throws {
        let credentials = try DeploymentCredentials(deploymentAddress: "example.com", username: "jacky", accessKey: "artist-cactus-forest-magnet-river");
        let request = DeploymentLinksService.makeRequest(credentials: credentials);
        let requestURL = try #require(request.url);

        #expect(requestURL.absoluteString == "https://example.com/__bsl/links");
        #expect(request.httpMethod == "GET");
        #expect(request.value(forHTTPHeaderField: "Authorization") == "Basic amFja3k6YXJ0aXN0LWNhY3R1cy1mb3Jlc3QtbWFnbmV0LXJpdmVy");
        #expect(request.value(forHTTPHeaderField: "Accept") == "application/json");
        #expect(request.cachePolicy == .reloadIgnoringLocalAndRemoteCacheData);
    }

    ///
    /// Deployment Links Service Tests - Describes connection failures.
    ///
    /// Common connection errors must read as plain advice, and every error
    /// must carry a description for the sign-in form.
    ///
    /// - Since: 2.1.2
    ///
    @Test
    internal func describesConnectionFailures() throws {
        let offlineError = DeploymentLinksServiceError.connectionFailed(.notConnectedToInternet);
        let offlineDescription = try #require(offlineError.errorDescription);
        let serviceErrors: [DeploymentLinksServiceError] = [
            .invalidCredentials,
            .appAccessUnavailable,
            .redirected(302),
            .unexpectedStatus(500),
            .unreadableResponse,
            .unsupportedAPIVersion(2),
            .connectionFailed(.timedOut),
            .connectionFailed(.badServerResponse),
        ];

        #expect(offlineDescription.contains("offline"));

        for serviceError in serviceErrors {
            let errorDescription = serviceError.errorDescription ?? "";

            #expect(!errorDescription.isEmpty);
        }
    }
}
