import Foundation;
import Testing;

@testable import BSL;

///
/// Deployment Credentials Tests.
///
/// Covers how sign-in input becomes credentials: address normalization, field
/// validation, the Basic authorization header, and the Keychain payload.
///
/// - Since: 2.1.2
///
internal struct DeploymentCredentialsTests {
    ///
    /// Deployment Credentials Tests - Adds HTTPS to a bare domain.
    ///
    /// A bare domain is the most common input, so it must become the HTTPS
    /// origin without the person typing a scheme.
    ///
    /// - Since: 2.1.2
    ///
    @Test
    internal func addsHTTPSToBareDomain() throws {
        let deploymentURL = try DeploymentCredentials.normalizedDeploymentURL(from: "example.com");

        #expect(deploymentURL.absoluteString == "https://example.com");
    }

    ///
    /// Deployment Credentials Tests - Normalizes case, whitespace, and path.
    ///
    /// Pasted links often carry spaces, capitals, a path, a query, or a
    /// fragment, and all of them must reduce to the lowercase origin.
    ///
    /// - Since: 2.1.2
    ///
    @Test
    internal func normalizesCaseWhitespaceAndPath() throws {
        let deploymentURL = try DeploymentCredentials.normalizedDeploymentURL(from: "  HTTPS://Links.Example.COM/github?ref=x#top \n");

        #expect(deploymentURL.absoluteString == "https://links.example.com");
    }

    ///
    /// Deployment Credentials Tests - Keeps a custom port.
    ///
    /// A deployment reached on a non-standard HTTPS port must keep that port,
    /// or every request would go to the wrong place.
    ///
    /// - Since: 2.1.2
    ///
    @Test
    internal func keepsCustomPort() throws {
        let deploymentURL = try DeploymentCredentials.normalizedDeploymentURL(from: "example.com:8443");

        #expect(deploymentURL.absoluteString == "https://example.com:8443");
    }

    ///
    /// Deployment Credentials Tests - Drops user info.
    ///
    /// Credentials typed into the address are dropped, so they never ride
    /// along with the request in the URL.
    ///
    /// - Since: 2.1.2
    ///
    @Test
    internal func dropsUserInfo() throws {
        let deploymentURL = try DeploymentCredentials.normalizedDeploymentURL(from: "https://someone:secret@example.com/");

        #expect(deploymentURL.absoluteString == "https://example.com");
    }

    ///
    /// Deployment Credentials Tests - Rejects an empty address.
    ///
    /// A blank or whitespace-only address must ask for the deployment URL
    /// instead of failing later as a bad URL.
    ///
    /// - Since: 2.1.2
    ///
    @Test
    internal func rejectsEmptyAddress() {
        #expect(throws: WorkerValidationError.missingDeploymentAddress) {
            try DeploymentCredentials.normalizedDeploymentURL(from: "   ");
        };
    }

    ///
    /// Deployment Credentials Tests - Rejects an insecure scheme.
    ///
    /// The access key must never travel over plain HTTP, so an explicit
    /// http:// address is refused rather than upgraded.
    ///
    /// - Since: 2.1.2
    ///
    @Test
    internal func rejectsInsecureScheme() {
        #expect(throws: WorkerValidationError.insecureDeploymentAddress) {
            try DeploymentCredentials.normalizedDeploymentURL(from: "http://example.com");
        };
    }

    ///
    /// Deployment Credentials Tests - Rejects hosts a deployment cannot use.
    ///
    /// Single labels, edge hyphens, and characters outside the base domain
    /// pattern can never be a deployment, so they fail before any request.
    ///
    /// - Since: 2.1.2
    ///
    @Test(arguments: [
        "localhost",
        "-example.com",
        "example-.com",
        "exa_mple.com",
        "example..com",
        "https://",
    ])
    internal func rejectsInvalidHost(deploymentAddress: String) {
        #expect(throws: WorkerValidationError.invalidDeploymentAddress) {
            try DeploymentCredentials.normalizedDeploymentURL(from: deploymentAddress);
        };
    }

    ///
    /// Deployment Credentials Tests - Normalizes the form fields.
    ///
    /// The username is trimmed and lowercased like the Worker does, while the
    /// access key is only trimmed because its case matters.
    ///
    /// - Since: 2.1.2
    ///
    @Test
    internal func normalizesFormFields() throws {
        let credentials = try DeploymentCredentials(
            deploymentAddress: "Example.com",
            username: "  Jacky ",
            accessKey: " ABCD-EFGH-JKMN-PQRS-TVWX \n"
        );

        #expect(credentials.deploymentURL.absoluteString == "https://example.com");
        #expect(credentials.username == "jacky");
        #expect(credentials.accessKey == "ABCD-EFGH-JKMN-PQRS-TVWX");
    }

    ///
    /// Deployment Credentials Tests - Rejects a missing username.
    ///
    /// A blank username must be reported as the field to fix once the address
    /// above it is valid.
    ///
    /// - Since: 2.1.2
    ///
    @Test
    internal func rejectsMissingUsername() {
        #expect(throws: WorkerValidationError.missingUsername) {
            try DeploymentCredentials(deploymentAddress: "example.com", username: " ", accessKey: "artist-cactus-forest-magnet-river");
        };
    }

    ///
    /// Deployment Credentials Tests - Rejects a missing access key.
    ///
    /// A blank access key must be reported as the field to fix once the
    /// address and username are valid.
    ///
    /// - Since: 2.1.2
    ///
    @Test
    internal func rejectsMissingAccessKey() {
        #expect(throws: WorkerValidationError.missingAccessKey) {
            try DeploymentCredentials(deploymentAddress: "example.com", username: "jacky", accessKey: "\n");
        };
    }

    ///
    /// Deployment Credentials Tests - Builds the Basic authorization header.
    ///
    /// The header must be "Basic" plus base64 of "username:key", compared
    /// with values encoded outside the app.
    ///
    /// - Since: 2.1.2
    ///
    @Test
    internal func buildsBasicAuthorizationHeader() throws {
        let deploymentURL = try #require(URL(string: "https://example.com"));
        let memorableCredentials = DeploymentCredentials(
            deploymentURL: deploymentURL,
            username: "jacky",
            accessKey: "artist-cactus-forest-magnet-river"
        );
        let randomCredentials = DeploymentCredentials(
            deploymentURL: deploymentURL,
            username: "jacky",
            accessKey: "bsl_Ab3-_xYz"
        );

        #expect(memorableCredentials.authorizationHeaderValue == "Basic amFja3k6YXJ0aXN0LWNhY3R1cy1mb3Jlc3QtbWFnbmV0LXJpdmVy");
        #expect(randomCredentials.authorizationHeaderValue == "Basic amFja3k6YnNsX0FiMy1feFl6");
    }

    ///
    /// Deployment Credentials Tests - Builds the links endpoint URL.
    ///
    /// The endpoint must sit at the deployment root under /__bsl/links,
    /// including when the deployment uses a custom port.
    ///
    /// - Since: 2.1.2
    ///
    @Test
    internal func buildsLinksEndpointURL() throws {
        let credentials = try DeploymentCredentials(deploymentAddress: "example.com", username: "jacky", accessKey: "key");
        let portCredentials = try DeploymentCredentials(deploymentAddress: "example.com:8443/github", username: "jacky", accessKey: "key");

        #expect(credentials.linksEndpointURL.absoluteString == "https://example.com/__bsl/links");
        #expect(portCredentials.linksEndpointURL.absoluteString == "https://example.com:8443/__bsl/links");
        #expect(credentials.deploymentHost == "example.com");
    }

    ///
    /// Deployment Credentials Tests - Round-trips the Keychain payload.
    ///
    /// The JSON kept in the Keychain must use snake case keys and decode
    /// back to the same credentials on the next launch.
    ///
    /// - Since: 2.1.2
    ///
    @Test
    internal func roundTripsKeychainPayload() throws {
        let credentials = try DeploymentCredentials(deploymentAddress: "example.com", username: "jacky", accessKey: "artist-cactus-forest-magnet-river");
        let encoder = JSONEncoder();
        let decoder = JSONDecoder();
        let payload = try encoder.encode(credentials);
        let payloadObject = try JSONSerialization.jsonObject(with: payload);
        let payloadDictionary = try #require(payloadObject as? [String: Any]);
        let decodedCredentials = try decoder.decode(DeploymentCredentials.self, from: payload);

        #expect(payloadDictionary["deployment_url"] as? String == "https://example.com");
        #expect(payloadDictionary["username"] as? String == "jacky");
        #expect(payloadDictionary["access_key"] as? String == "artist-cactus-forest-magnet-river");
        #expect(decodedCredentials == credentials);
    }
}
