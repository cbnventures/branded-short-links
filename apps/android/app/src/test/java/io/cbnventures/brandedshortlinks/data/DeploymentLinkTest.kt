package io.cbnventures.brandedshortlinks.data

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Deployment Link Test.
 *
 * Checks the link display helpers, search, sorting, redirect types, and the
 * offline demo data.
 *
 * @since 2.2.0
 */
public class DeploymentLinkTest {
    /**
     * Deployment Link Test - Display Redirect URL Drops Scheme And Slash.
     *
     * Rows show the destination without its scheme or trailing slash.
     *
     * @since 2.2.0
     */
    @Test
    public fun displayRedirectUrlDropsSchemeAndSlash() {
        assertEquals("bsl.cbnventures.io", makeLink("/docs", "HTTPS://bsl.cbnventures.io/").displayRedirectUrl)
        assertEquals("example.com/a", makeLink("/a", "http://example.com/a").displayRedirectUrl)
        assertEquals("mailto:jane@example.com", makeLink("/mail", "mailto:jane@example.com").displayRedirectUrl)
    }

    /**
     * Deployment Link Test - Matches Shortcode Or Destination.
     *
     * Search ignores case and surrounding spaces; blank text matches all.
     *
     * @since 2.2.0
     */
    @Test
    public fun matchesShortcodeOrDestination() {
        val link = makeLink("/GitHub", "https://github.com/cbnventures")

        assertTrue(link.matches(""))
        assertTrue(link.matches("  github "))
        assertTrue(link.matches("CBNVENTURES"))
        assertFalse(link.matches("youtube"))
    }

    /**
     * Deployment Link Test - Matches Full Short Link.
     *
     * Search matches a pasted short link with its scheme, ignoring case,
     * but not a short link on another path.
     *
     * @since UNRELEASED
     */
    @Test
    public fun matchesFullShortLink() {
        val link = DeploymentLink(
            shortcode = "/docs",
            httpResponse = 302,
            redirectUrl = "https://bsl.cbnventures.io/",
            brandedUrl = "https://go.example.com/docs",
        )

        assertTrue(link.matches("https://go.example.com/docs"))
        assertTrue(link.matches(" HTTPS://GO.EXAMPLE.COM/DOCS "))
        assertFalse(link.matches("https://go.example.com/blog"))
    }

    /**
     * Deployment Link Test - Matches Short Link Host And Path.
     *
     * Search matches the short link without its scheme, the way rows show
     * it.
     *
     * @since UNRELEASED
     */
    @Test
    public fun matchesShortLinkHostAndPath() {
        val link = DeploymentLink(
            shortcode = "/docs",
            httpResponse = 302,
            redirectUrl = "https://bsl.cbnventures.io/",
            brandedUrl = "https://go.example.com/docs",
        )

        assertTrue(link.matches("go.example.com/docs"))
        assertTrue(link.matches("Go.Example.com"))
        assertFalse(link.matches("go.example.com/blog"))
    }

    /**
     * Deployment Link Test - Sorts By Shortcode Ignoring Case.
     *
     * Links come back alphabetically regardless of letter case.
     *
     * @since 2.2.0
     */
    @Test
    public fun sortsByShortcodeIgnoringCase() {
        val links = listOf(
            makeLink("/zeta", "https://example.org"),
            makeLink("/Beta", "https://example.org"),
            makeLink("/alpha", "https://example.org"),
        )
        val sortedShortcodes = DeploymentLink.sortedByShortcode(links).map { link -> link.shortcode }

        assertEquals(listOf("/alpha", "/Beta", "/zeta"), sortedShortcodes)
    }

    /**
     * Deployment Link Test - Sorts Numbers Naturally.
     *
     * Digit runs compare as numbers, like localizedStandardCompare, so
     * "/a2" comes before "/a10".
     *
     * @since 2.2.0
     */
    @Test
    public fun sortsNumbersNaturally() {
        val links = listOf(
            makeLink("/a10", "https://example.org"),
            makeLink("/A2", "https://example.org"),
            makeLink("/a1", "https://example.org"),
            makeLink("/b", "https://example.org"),
            makeLink("/a", "https://example.org"),
        )
        val sortedShortcodes = DeploymentLink.sortedByShortcode(links).map { link -> link.shortcode }

        assertEquals(listOf("/a", "/a1", "/A2", "/a10", "/b"), sortedShortcodes)
        assertTrue(DeploymentLink.naturalCompare("/v2.9", "/v2.10") < 0)
        assertTrue(DeploymentLink.naturalCompare("/item007", "/item7") != 0)
    }

    /**
     * Deployment Link Test - Names Redirect Types.
     *
     * Each supported status maps to its type and anything else to Other.
     *
     * @since 2.2.0
     */
    @Test
    public fun namesRedirectTypes() {
        assertEquals(RedirectType.MovedPermanently, RedirectType.fromStatusCode(301))
        assertEquals(RedirectType.Found, RedirectType.fromStatusCode(302))
        assertEquals(RedirectType.SeeOther, RedirectType.fromStatusCode(303))
        assertEquals(RedirectType.TemporaryRedirect, RedirectType.fromStatusCode(307))
        assertEquals(RedirectType.PermanentRedirect, RedirectType.fromStatusCode(308))
        assertEquals(RedirectType.Other, RedirectType.fromStatusCode(200))
    }

    /**
     * Deployment Link Test - Demo Data Matches Apple.
     *
     * The demo uses example.com, the default Worker name, and the same eleven
     * links as the Apple app.
     *
     * @since 2.2.0
     */
    @Test
    public fun demoDataMatchesApple() {
        val response = DemoDeployment.response

        assertEquals(DeploymentLinksClient.SUPPORTED_API_VERSION, response.apiVersion)
        assertEquals("branded-short-links", response.deployment.name)
        assertEquals("https://example.com", response.deployment.baseUrl)
        assertEquals("example.com", response.deployment.displayHost)
        assertEquals(11, response.links.size)
        assertEquals(11, response.links.map { link -> link.shortcode }.toSet().size)

        for (link in response.links) {
            assertEquals("https://example.com${link.shortcode}", link.brandedUrl)
            assertTrue(link.redirectUrl.startsWith("https://"))
            assertTrue(link.redirectType != RedirectType.Other)
        }

        val docsLink = response.links.first { link -> link.shortcode == "/docs" }

        assertEquals(302, docsLink.httpResponse)
        assertEquals("https://bsl.cbnventures.io/", docsLink.redirectUrl)
    }

    /**
     * Deployment Link Test - Display Branded URL Drops Scheme.
     *
     * Rows lead with the short link as "example.com/github".
     *
     * @since 2.2.0
     */
    @Test
    public fun displayBrandedUrlDropsScheme() {
        assertEquals("example.com/github", makeLink("/github", "https://github.com/jane").displayBrandedUrl)
    }

    /**
     * Deployment Link Test - Display Title Shows The Path.
     *
     * Rows and the welcome preview lead with the path alone, falling back to
     * the short link without its scheme when there is no shortcode.
     *
     * @since 2.2.0
     */
    @Test
    public fun displayTitleShowsThePath() {
        assertEquals("/github", makeLink("/github", "https://github.com/jane").displayTitle)
        assertEquals("example.com", makeLink("", "https://github.com/jane").displayTitle)
    }

    /**
     * Deployment Link Test - Without Scheme Handles Edge Cases.
     *
     * Only http and https are dropped, in any case, plus one trailing slash.
     *
     * @since 2.2.0
     */
    @Test
    public fun withoutSchemeHandlesEdgeCases() {
        assertEquals("example.com", DeploymentLink.withoutScheme("https://example.com/"))
        assertEquals("example.com/a", DeploymentLink.withoutScheme("HtTp://example.com/a"))
        assertEquals("example.com/", DeploymentLink.withoutScheme("https://example.com//"))
        assertEquals("ftp://example.com", DeploymentLink.withoutScheme("ftp://example.com"))
        assertEquals("", DeploymentLink.withoutScheme(""))
    }

    /**
     * Deployment Link Test - Classifies Permanent Redirects.
     *
     * Only 301 and 308 count as permanent; every other code is temporary.
     *
     * @since 2.2.0
     */
    @Test
    public fun classifiesPermanentRedirects() {
        val permanentCodes = listOf(
            301,
            308,
        )
        val temporaryCodes = listOf(
            302,
            303,
            307,
            200,
            0,
        )

        for (permanentCode in permanentCodes) {
            assertTrue(DeploymentLink.isPermanentRedirect(permanentCode))
        }

        for (temporaryCode in temporaryCodes) {
            assertFalse(DeploymentLink.isPermanentRedirect(temporaryCode))
        }

        assertFalse(makeLink("/a", "https://example.org").isPermanentRedirect)
    }

    /**
     * Deployment Link Test - Builds Redirect Status Line.
     *
     * The detail screen reads "301 Moved Permanently · Permanent".
     *
     * @since 2.2.0
     */
    @Test
    public fun buildsRedirectStatusLine() {
        assertEquals(
            "301 Moved Permanently · Permanent",
            DeploymentLink.redirectStatusLine(301, "Moved Permanently", "Permanent"),
        )
        assertEquals(
            "307 Temporary Redirect · Temporary",
            DeploymentLink.redirectStatusLine(307, "Temporary Redirect", "Temporary"),
        )
    }

    /**
     * Deployment Link Test - Make Link.
     *
     * Builds a link on the example.com base for the tests above.
     *
     * @param shortcode - Shortcode.
     * @param redirectUrl - Redirect URL.
     *
     * @return DeploymentLink
     *
     * @private
     * @since 2.2.0
     */
    private fun makeLink(shortcode: String, redirectUrl: String): DeploymentLink {
        return DeploymentLink(
            shortcode = shortcode,
            httpResponse = 302,
            redirectUrl = redirectUrl,
            brandedUrl = "https://example.com$shortcode",
        )
    }
}
