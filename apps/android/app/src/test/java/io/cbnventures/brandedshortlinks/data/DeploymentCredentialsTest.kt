package io.cbnventures.brandedshortlinks.data

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.fail
import org.junit.Test

/**
 * Deployment Credentials Test.
 *
 * Checks Worker URL normalization, field validation, and the Basic header,
 * which must match the Apple app byte for byte.
 *
 * @since 2.2.0
 */
public class DeploymentCredentialsTest {
    /**
     * Deployment Credentials Test - Adds HTTPS When Scheme Missing.
     *
     * A bare domain becomes an HTTPS origin with no trailing slash.
     *
     * @since 2.2.0
     */
    @Test
    public fun addsHttpsWhenSchemeMissing() {
        assertEquals("https://example.com", DeploymentCredentials.normalizedDeploymentUrl("example.com"))
    }

    /**
     * Deployment Credentials Test - Drops Path Query And Case.
     *
     * Whitespace, uppercase host letters, the path, and the query are all
     * removed from the stored address.
     *
     * @since 2.2.0
     */
    @Test
    public fun dropsPathQueryAndCase() {
        val normalizedUrl = DeploymentCredentials.normalizedDeploymentUrl("  HTTPS://Links.Example.COM/some/path?x=1#top \n")

        assertEquals("https://links.example.com", normalizedUrl)
    }

    /**
     * Deployment Credentials Test - Keeps Port.
     *
     * An explicit port survives normalization, as on Apple.
     *
     * @since 2.2.0
     */
    @Test
    public fun keepsPort() {
        assertEquals("https://example.com:8443", DeploymentCredentials.normalizedDeploymentUrl("example.com:8443/path"))
    }

    /**
     * Deployment Credentials Test - Rejects Non HTTPS Schemes.
     *
     * Plain HTTP and other schemes report the insecure address issue.
     *
     * @since 2.2.0
     */
    @Test
    public fun rejectsNonHttpsSchemes() {
        val insecureAddresses = listOf(
            "http://example.com",
            "ftp://example.com",
        )

        for (insecureAddress in insecureAddresses) {
            assertIssue(DeploymentIssue.InsecureDeploymentAddress) {
                DeploymentCredentials.normalizedDeploymentUrl(insecureAddress)
            }
        }
    }

    /**
     * Deployment Credentials Test - Rejects Invalid Hosts.
     *
     * Single labels, hyphen edges, empty labels, underscores, and spaces all
     * report the invalid address issue.
     *
     * @since 2.2.0
     */
    @Test
    public fun rejectsInvalidHosts() {
        val invalidAddresses = listOf(
            "localhost",
            "-example.com",
            "example-.com",
            "example..com",
            "exa_mple.com",
            "exa mple.com",
        )

        for (invalidAddress in invalidAddresses) {
            assertIssue(DeploymentIssue.InvalidDeploymentAddress) {
                DeploymentCredentials.normalizedDeploymentUrl(invalidAddress)
            }
        }
    }

    /**
     * Deployment Credentials Test - Reports Missing Fields.
     *
     * Blank address, username, and access key each report their own issue,
     * checked in that order.
     *
     * @since 2.2.0
     */
    @Test
    public fun reportsMissingFields() {
        assertIssue(DeploymentIssue.MissingDeploymentAddress) {
            DeploymentCredentials.create("   ", "jane", "key")
        }

        assertIssue(DeploymentIssue.MissingUsername) {
            DeploymentCredentials.create("example.com", "  ", "key")
        }

        assertIssue(DeploymentIssue.MissingAccessKey) {
            DeploymentCredentials.create("example.com", "jane", "\t")
        }
    }

    /**
     * Deployment Credentials Test - Lowercases Username And Keeps Key Case.
     *
     * The username is trimmed and lowercased while the access key is only
     * trimmed.
     *
     * @since 2.2.0
     */
    @Test
    public fun lowercasesUsernameAndKeepsKeyCase() {
        val credentials = DeploymentCredentials.create(" Example.com ", "  JANE ", " Artist-Cactus ")

        assertEquals("https://example.com", credentials.deploymentUrl)
        assertEquals("jane", credentials.username)
        assertEquals("Artist-Cactus", credentials.accessKey)
        assertEquals("https://example.com", credentials.id)
        assertEquals("example.com", credentials.deploymentHost)
        assertEquals("https://example.com/__bsl/links", credentials.linksEndpointUrl)
    }

    /**
     * Deployment Credentials Test - Builds Basic Header.
     *
     * The header is "Basic " plus Base64 of "username:access_key", matching
     * the Apple tests.
     *
     * @since 2.2.0
     */
    @Test
    public fun buildsBasicHeader() {
        val credentials = DeploymentCredentials.create("example.com", "jane", "artist-cactus-forest-magnet-river")

        assertEquals("Basic amFuZTphcnRpc3QtY2FjdHVzLWZvcmVzdC1tYWduZXQtcml2ZXI=", credentials.authorizationHeaderValue)
    }

    /**
     * Deployment Credentials Test - Hides Access Key In Text Form.
     *
     * The text form never includes the access key.
     *
     * @since 2.2.0
     */
    @Test
    public fun hidesAccessKeyInTextForm() {
        val credentials = DeploymentCredentials.create("example.com", "jane", "artist-cactus-forest-magnet-river")

        assertFalse(credentials.toString().contains("artist-cactus"))
    }
}

/**
 * Assert Issue.
 *
 * Runs the block and fails unless it throws a deployment exception carrying
 * the expected issue; shared by the data tests.
 *
 * @param expectedIssue - Expected issue.
 * @param block - Block.
 *
 * @since 2.2.0
 */
internal fun assertIssue(expectedIssue: DeploymentIssue, block: () -> Unit) {
    try {
        block()
    } catch (exception: DeploymentException) {
        assertEquals(expectedIssue, exception.issue)

        return
    }

    fail("Expected $expectedIssue to be thrown.")
}
