package io.cbnventures.brandedshortlinks.data

import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

/**
 * Deployment Links Client Test.
 *
 * Checks the request the client sends, how responses decode, and how each
 * status code maps to a deployment issue.
 *
 * @since 2.2.0
 */
public class DeploymentLinksClientTest {
    /**
     * Deployment Links Client Test - Decodes Response And Ignores Unknown Keys.
     *
     * Trackers and unknown keys are skipped and a null fallback decodes.
     *
     * @since 2.2.0
     */
    @Test
    public fun decodesResponseAndIgnoresUnknownKeys() {
        val response = DeploymentLinksClient.decodeResponse(SAMPLE_BODY, 200)

        assertEquals(1, response.apiVersion)
        assertEquals("branded-short-links", response.deployment.name)
        assertEquals("example.com", response.deployment.displayHost)
        assertNull(response.deployment.fallbackUrl)
        assertEquals(2, response.links.size)
        assertEquals("/docs", response.links[0].shortcode)
        assertEquals(302, response.links[0].httpResponse)
        assertEquals("https://bsl.cbnventures.io/", response.links[0].redirectUrl)
        assertEquals("https://example.com/docs", response.links[0].brandedUrl)
    }

    /**
     * Deployment Links Client Test - Rejects Newer API Version.
     *
     * A version other than 1 reports the version it found.
     *
     * @since 2.2.0
     */
    @Test
    public fun rejectsNewerApiVersion() {
        val newerBody = SAMPLE_BODY.replace("\"api_version\": 1", "\"api_version\": 2")

        assertIssue(DeploymentIssue.UnsupportedApiVersion(2)) {
            DeploymentLinksClient.decodeResponse(newerBody, 200)
        }
    }

    /**
     * Deployment Links Client Test - Rejects Unreadable Bodies.
     *
     * Non-JSON, a missing version, and a malformed document are unreadable.
     *
     * @since 2.2.0
     */
    @Test
    public fun rejectsUnreadableBodies() {
        val unreadableBodies = listOf(
            "<html>Not JSON</html>",
            "{\"links\": []}",
            "{\"api_version\": \"one\"}",
            "{\"api_version\": 1, \"deployment\": {}}",
            "[]",
        )

        for (unreadableBody in unreadableBodies) {
            assertIssue(DeploymentIssue.UnreadableResponse) {
                DeploymentLinksClient.decodeResponse(unreadableBody, 200)
            }
        }
    }

    /**
     * Deployment Links Client Test - Maps Status Codes.
     *
     * Redirects, 401, 404, and other codes map to their issues before the
     * body is read.
     *
     * @since 2.2.0
     */
    @Test
    public fun mapsStatusCodes() {
        assertIssue(DeploymentIssue.Redirected(301)) {
            DeploymentLinksClient.decodeResponse(SAMPLE_BODY, 301)
        }

        assertIssue(DeploymentIssue.Redirected(308)) {
            DeploymentLinksClient.decodeResponse("", 308)
        }

        assertIssue(DeploymentIssue.InvalidCredentials) {
            DeploymentLinksClient.decodeResponse("", 401)
        }

        assertIssue(DeploymentIssue.AppAccessUnavailable) {
            DeploymentLinksClient.decodeResponse("", 404)
        }

        assertIssue(DeploymentIssue.UnexpectedStatus(500)) {
            DeploymentLinksClient.decodeResponse("", 500)
        }

        assertIssue(DeploymentIssue.UnexpectedStatus(403)) {
            DeploymentLinksClient.decodeResponse("", 403)
        }
    }

    /**
     * Deployment Links Client Test - Sends Authorized Request.
     *
     * The request goes to the links route with Basic auth and a JSON Accept
     * header.
     *
     * @since 2.2.0
     */
    @Test
    public fun sendsAuthorizedRequest() = runTest {
        val transport = FakeDeploymentTransport { _ -> TransportResponse(200, SAMPLE_BODY) }
        val client = DeploymentLinksClient(transport)
        val credentials = DeploymentCredentials.create("example.com", "jane", "artist-cactus-forest-magnet-river")

        client.fetchLinks(credentials)

        val sentRequest = transport.requests.single()

        assertEquals("https://example.com/__bsl/links", sentRequest.url)
        assertEquals("Basic amFuZTphcnRpc3QtY2FjdHVzLWZvcmVzdC1tYWduZXQtcml2ZXI=", sentRequest.headers["Authorization"])
        assertEquals("application/json", sentRequest.headers["Accept"])
    }
}

/**
 * Sample Body.
 *
 * Holds a realistic app API response with trackers and an extra unknown key
 * to prove both are ignored.
 *
 * @since 2.2.0
 */
internal const val SAMPLE_BODY: String = """
{
  "api_version": 1,
  "future_field": {"anything": true},
  "deployment": {
    "name": "branded-short-links",
    "base_url": "https://example.com",
    "fallback_url": null,
    "region": "unknown-key"
  },
  "links": [
    {"shortcode": "/docs", "http_response": 302, "redirect_url": "https://bsl.cbnventures.io/", "branded_url": "https://example.com/docs", "clicks": 4},
    {"shortcode": "/github", "http_response": 301, "redirect_url": "https://github.com/cbnventures", "branded_url": "https://example.com/github"}
  ],
  "trackers": [{"name": "plausible", "domain": "example.com"}]
}
"""

/**
 * Fake Deployment Transport.
 *
 * Answers every request from a handler and records what was sent, so tests
 * never touch the network.
 *
 * @since 2.2.0
 */
internal class FakeDeploymentTransport(
    /**
     * Fake Deployment Transport - Handler.
     *
     * Produces the response, or throws, for each request.
     *
     * @since 2.2.0
     */
    public var handler: (TransportRequest) -> TransportResponse,
) : DeploymentTransport {
    /**
     * Fake Deployment Transport - Requests.
     *
     * Records every request in the order it was sent.
     *
     * @since 2.2.0
     */
    public val requests: MutableList<TransportRequest> = mutableListOf()

    /**
     * Fake Deployment Transport - Get.
     *
     * Records the request and returns the handler's answer.
     *
     * @param request - Request.
     *
     * @return TransportResponse
     *
     * @since 2.2.0
     */
    public override suspend fun get(request: TransportRequest): TransportResponse {
        this.requests.add(request)

        return this.handler(request)
    }
}
