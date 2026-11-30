package io.cbnventures.brandedshortlinks.data

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

/**
 * App Link Test.
 *
 * Checks the bsl links the app opens from a deep link or a scanned QR code,
 * which must read exactly as on Apple platforms and in the CLI.
 *
 * @since 2.2.0
 */
public class AppLinkTest {
    /**
     * App Link Test - Reads Add Worker Link.
     *
     * The link the CLI prints fills every field, with percent-encoded values
     * decoded and the access key's case kept.
     *
     * @since 2.2.0
     */
    @Test
    public fun readsAddWorkerLink() {
        val appLink = AppLink.parse("bsl://add-worker?url=go.example.com&username=jane&key=FGH1-JKM2%2BNPQ3")
        val expectedLink = AppLink.AddWorker(deploymentAddress = "go.example.com", username = "jane", accessKey = "FGH1-JKM2+NPQ3")

        assertEquals(expectedLink, appLink)
    }

    /**
     * App Link Test - Round Trips Built Link.
     *
     * A link built from awkward values reads back to the same values, so the
     * format lives in one place.
     *
     * @since 2.2.0
     */
    @Test
    public fun roundTripsBuiltLink() {
        val builtUrl = AppLink.addWorkerUrl(deploymentAddress = "go.example.com", username = "jane.doe", accessKey = "bsl_a+b/c=d&e f")
        val expectedLink = AppLink.AddWorker(deploymentAddress = "go.example.com", username = "jane.doe", accessKey = "bsl_a+b/c=d&e f")

        assertEquals("bsl://add-worker?url=go.example.com&username=jane.doe&key=bsl_a%2Bb%2Fc%3Dd%26e%20f", builtUrl)
        assertEquals(expectedLink, AppLink.parse(builtUrl))
    }

    /**
     * App Link Test - Normalizes Worker Address.
     *
     * An address with an HTTPS scheme or capitals becomes the bare lowercase
     * domain Step 1 expects, and surrounding whitespace is ignored.
     *
     * @since 2.2.0
     */
    @Test
    public fun normalizesWorkerAddress() {
        val appLink = AppLink.parse("  BSL://Add-Worker?url=https%3A%2F%2FGo.Example.com&username=jane&key=abc \n")
        val expectedLink = AppLink.AddWorker(deploymentAddress = "go.example.com", username = "jane", accessKey = "abc")

        assertEquals(expectedLink, appLink)
    }

    /**
     * App Link Test - Rejects Other Schemes And Hosts.
     *
     * Web links, other schemes, unknown bsl hosts, paths, and fragments are
     * never taken for a setup link.
     *
     * @since 2.2.0
     */
    @Test
    public fun rejectsOtherSchemesAndHosts() {
        val rejectedTexts = listOf(
            "https://add-worker?url=go.example.com&username=jane&key=abc",
            "bslx://add-worker?url=go.example.com&username=jane&key=abc",
            "bsl://add-workers?url=go.example.com&username=jane&key=abc",
            "bsl://worker?url=go.example.com&username=jane&key=abc",
            "bsl://add-worker/extra?url=go.example.com&username=jane&key=abc",
            "bsl://add-worker?url=go.example.com&username=jane&key=abc#top",
            "go.example.com",
            "",
        )

        for (rejectedText in rejectedTexts) {
            assertNull(rejectedText, AppLink.parse(rejectedText))
        }
    }

    /**
     * App Link Test - Rejects Missing Fields.
     *
     * A link missing, emptying, or repeating a field is refused rather than
     * opening Step 2 half filled.
     *
     * @since 2.2.0
     */
    @Test
    public fun rejectsMissingFields() {
        val rejectedTexts = listOf(
            "bsl://add-worker",
            "bsl://add-worker?username=jane&key=abc",
            "bsl://add-worker?url=go.example.com&key=abc",
            "bsl://add-worker?url=go.example.com&username=jane",
            "bsl://add-worker?url=go.example.com&username=%20&key=abc",
            "bsl://add-worker?url=go.example.com&username=jane&key=",
            "bsl://add-worker?url=go.example.com&username=jane&key=abc&key=def",
        )

        for (rejectedText in rejectedTexts) {
            assertNull(rejectedText, AppLink.parse(rejectedText))
        }
    }

    /**
     * App Link Test - Rejects Addresses Without Https.
     *
     * Plain HTTP, other schemes, and hosts that aren't domains are refused,
     * because the app only talks to a Worker over HTTPS.
     *
     * @since 2.2.0
     */
    @Test
    public fun rejectsAddressesWithoutHttps() {
        val rejectedTexts = listOf(
            "bsl://add-worker?url=http%3A%2F%2Fgo.example.com&username=jane&key=abc",
            "bsl://add-worker?url=ftp%3A%2F%2Fgo.example.com&username=jane&key=abc",
            "bsl://add-worker?url=localhost&username=jane&key=abc",
        )

        for (rejectedText in rejectedTexts) {
            assertNull(rejectedText, AppLink.parse(rejectedText))
        }
    }

    /**
     * App Link Test - Reads Demo Link.
     *
     * Exactly bsl://demo starts the demo for app review.
     *
     * @since 2.2.0
     */
    @Test
    public fun readsDemoLink() {
        assertEquals(AppLink.Demo, AppLink.parse("bsl://demo"))
        assertEquals(AppLink.Demo, AppLink.parse("BSL://DEMO"))
    }

    /**
     * App Link Test - Rejects Demo Variants.
     *
     * A demo link with a path, query, fragment, port, user, or a different
     * host is refused.
     *
     * @since 2.2.0
     */
    @Test
    public fun rejectsDemoVariants() {
        val rejectedTexts = listOf(
            "bsl://demo/",
            "bsl://demo/start",
            "bsl://demo?start=1",
            "bsl://demo#top",
            "bsl://demo:80",
            "bsl://user@demo",
            "bsl://demos",
            "bsl:demo",
            "https://demo",
        )

        for (rejectedText in rejectedTexts) {
            assertNull(rejectedText, AppLink.parse(rejectedText))
        }
    }
}
