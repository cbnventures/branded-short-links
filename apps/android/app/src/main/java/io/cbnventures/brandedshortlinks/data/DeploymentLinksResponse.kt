package io.cbnventures.brandedshortlinks.data

import java.net.URI
import java.net.URISyntaxException
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

/**
 * Deployment Links Response.
 *
 * Mirrors the JSON document the app API returns from "__bsl/links"; keys the
 * app does not use, such as trackers, are ignored while decoding.
 *
 * @since 2.2.0
 */
@Serializable
public data class DeploymentLinksResponse(
    /**
     * Deployment Links Response - API Version.
     *
     * Records which app API contract the Worker speaks, checked before the
     * rest of the document is trusted.
     *
     * @since 2.2.0
     */
    @SerialName("api_version")
    public val apiVersion: Int,

    /**
     * Deployment Links Response - Deployment.
     *
     * Describes the Worker itself, which supplies the title shown above the
     * list of links.
     *
     * @since 2.2.0
     */
    @SerialName("deployment")
    public val deployment: DeploymentSummary,

    /**
     * Deployment Links Response - Links.
     *
     * Lists every short link the Worker serves, in whatever order it sent
     * them; the store sorts them by shortcode.
     *
     * @since 2.2.0
     */
    @SerialName("links")
    public val links: List<DeploymentLink>,
)

/**
 * Deployment Summary.
 *
 * Describes the Worker that answered, so the Links screen can title itself
 * with the base domain the short links use.
 *
 * @since 2.2.0
 */
@Serializable
public data class DeploymentSummary(
    /**
     * Deployment Summary - Name.
     *
     * Holds the Worker script name from the deployment configuration, kept
     * for parity with the Apple app's model.
     *
     * @since 2.2.0
     */
    @SerialName("name")
    public val name: String,

    /**
     * Deployment Summary - Base URL.
     *
     * Holds the origin every short link starts with, which the title shows as
     * a bare host.
     *
     * @since 2.2.0
     */
    @SerialName("base_url")
    public val baseUrl: String,

    /**
     * Deployment Summary - Fallback URL.
     *
     * Holds where unknown shortcodes send visitors, or null when the Worker
     * has no fallback configured.
     *
     * @since 2.2.0
     */
    @SerialName("fallback_url")
    public val fallbackUrl: String? = null,

    /**
     * Deployment Summary - API V2.
     *
     * Set to true by Workers that also answer the v2 app API; older Workers
     * leave it out, so the app never sends them a v2 request.
     *
     * @since UNRELEASED
     */
    @SerialName("api_v2")
    public val apiV2: Boolean? = null,

    /**
     * Deployment Summary - Mode.
     *
     * Says where the Worker keeps its links, "config" or "database", or null
     * when an older Worker leaves it out.
     *
     * @since UNRELEASED
     */
    @SerialName("mode")
    public val mode: String? = null,
) {
    /**
     * Deployment Summary - Display Host.
     *
     * Gives the base URL's host for titles, falling back to the raw value if
     * the address cannot be parsed.
     *
     * @since 2.2.0
     */
    public val displayHost: String
        get() {
            val baseUri = try {
                URI(this.baseUrl)
            } catch (exception: URISyntaxException) {
                return this.baseUrl
            }

            return baseUri.host ?: this.baseUrl
        }
}

/**
 * Deployment Link.
 *
 * Holds one short link as the Worker reports it, plus the display helpers
 * the rows, the detail screen, and search rely on.
 *
 * @since 2.2.0
 */
@Serializable
public data class DeploymentLink(
    /**
     * Deployment Link - Shortcode.
     *
     * Holds the path after the base domain, such as "/docs", which also
     * identifies the link within one Worker.
     *
     * @since 2.2.0
     */
    @SerialName("shortcode")
    public val shortcode: String,

    /**
     * Deployment Link - HTTP Response.
     *
     * Holds the redirect status code the Worker answers with, shown in rows
     * and named on the detail screen.
     *
     * @since 2.2.0
     */
    @SerialName("http_response")
    public val httpResponse: Int,

    /**
     * Deployment Link - Redirect URL.
     *
     * Holds the destination visitors are sent to, used for search, copying,
     * and opening in the browser.
     *
     * @since 2.2.0
     */
    @SerialName("redirect_url")
    public val redirectUrl: String,

    /**
     * Deployment Link - Branded URL.
     *
     * Holds the full short link visitors use, built by the Worker from its
     * base URL and the shortcode.
     *
     * @since 2.2.0
     */
    @SerialName("branded_url")
    public val brandedUrl: String,

    /**
     * Deployment Link - Database ID.
     *
     * Holds the random ID a Database-mode Worker gives the link, which stays
     * the same when its shortcode changes; null for links read from v1.
     *
     * @since UNRELEASED
     */
    @SerialName("id")
    public val databaseId: String? = null,

    /**
     * Deployment Link - ETag.
     *
     * Holds the link's version from the v2 list, sent back in If-Match so a
     * change never overwrites a newer one; null for links read from v1.
     *
     * @since UNRELEASED
     */
    @SerialName("etag")
    public val etag: String? = null,

    /**
     * Deployment Link - Clicks 7d.
     *
     * Holds the link's clicks over the last seven days from the v2 list, or
     * null in Config mode.
     *
     * @since UNRELEASED
     */
    @SerialName("clicks_7d")
    public val clicks7d: Int? = null,
) {
    /**
     * Deployment Link - List Key.
     *
     * Identifies the link in lists and navigation: its database ID when it
     * has one, so an edited shortcode keeps the same row, else its shortcode.
     *
     * @since UNRELEASED
     */
    public val listKey: String
        get() = this.databaseId ?: this.shortcode

    /**
     * Deployment Link - Is Editable.
     *
     * Reports whether the link came from a Database-mode list with its ID and
     * ETag, which a change or delete needs.
     *
     * @since UNRELEASED
     */
    public val isEditable: Boolean
        get() = this.databaseId != null && this.etag != null

    /**
     * Deployment Link - Display Redirect URL.
     *
     * Drops the scheme and any trailing slash from the destination, so rows
     * fit more of the meaningful part on one line.
     *
     * @since 2.2.0
     */
    public val displayRedirectUrl: String
        get() = withoutScheme(this.redirectUrl)

    /**
     * Deployment Link - Display Branded URL.
     *
     * Drops the scheme and any trailing slash from the short link, such as
     * "example.com/github", the headline of each row.
     *
     * @since 2.2.0
     */
    public val displayBrandedUrl: String
        get() = withoutScheme(this.brandedUrl)

    /**
     * Deployment Link - Display Title.
     *
     * The shortcode alone, such as "/github", for link rows and the welcome
     * screen's preview rows, because the screen already names the host.
     * Falls back to the short link without its scheme when a link has no
     * shortcode.
     *
     * @since 2.2.0
     */
    public val displayTitle: String
        get() = if (this.shortcode.isEmpty()) this.displayBrandedUrl else this.shortcode

    /**
     * Deployment Link - Is Permanent Redirect.
     *
     * Reports whether the status code is a permanent redirect (301 or 308),
     * which colors the status badge lime instead of amber.
     *
     * @since 2.2.0
     */
    public val isPermanentRedirect: Boolean
        get() = isPermanentRedirect(this.httpResponse)

    /**
     * Deployment Link - Redirect Type.
     *
     * Names the redirect behind the status code, which the detail screen
     * turns into its title and explanation.
     *
     * @since 2.2.0
     */
    public val redirectType: RedirectType
        get() = RedirectType.fromStatusCode(this.httpResponse)

    /**
     * Deployment Link - Matches.
     *
     * Checks whether the shortcode, the full short link, or the destination
     * contains the search text, ignoring case; blank searches match every
     * link.
     *
     * @param searchQuery - Search query.
     *
     * @return Boolean
     *
     * @since 2.2.0
     */
    public fun matches(searchQuery: String): Boolean {
        val trimmedSearchQuery = searchQuery.trim()

        if (trimmedSearchQuery.isEmpty()) {
            return true
        }

        if (this.shortcode.contains(trimmedSearchQuery, ignoreCase = true)) {
            return true
        }

        if (this.brandedUrl.contains(trimmedSearchQuery, ignoreCase = true)) {
            return true
        }

        return this.redirectUrl.contains(trimmedSearchQuery, ignoreCase = true)
    }

    /**
     * Deployment Link - Companion.
     *
     * Groups the list helpers used by the Links screen and the store, so the
     * filter and sort rules stay in one tested place.
     *
     * @since 2.2.0
     */
    public companion object {
        /**
         * Deployment Link - Filtered.
         *
         * Keeps only the links that match the search text, preserving the
         * order the list already has.
         *
         * @param links - Links.
         * @param searchQuery - Search query.
         *
         * @return List<DeploymentLink>
         *
         * @since 2.2.0
         */
        public fun filtered(links: List<DeploymentLink>, searchQuery: String): List<DeploymentLink> {
            return links.filter { link -> link.matches(searchQuery) }
        }

        /**
         * Deployment Link - Is Permanent Redirect.
         *
         * Classifies HTTP 301 and 308 as permanent; every other status code
         * counts as temporary.
         *
         * @param httpResponse - HTTP response.
         *
         * @return Boolean
         *
         * @since 2.2.0
         */
        public fun isPermanentRedirect(httpResponse: Int): Boolean {
            return when (httpResponse) {
                301, 308 -> {
                    true
                }

                else -> {
                    false
                }
            }
        }

        /**
         * Deployment Link - Redirect Status Line.
         *
         * Joins the status code, its title, and its permanence into one line,
         * such as "301 Moved Permanently · Permanent".
         *
         * @param httpResponse - HTTP response.
         * @param statusTitle - Status title.
         * @param permanenceTitle - Permanence title.
         *
         * @return String
         *
         * @since 2.2.0
         */
        public fun redirectStatusLine(httpResponse: Int, statusTitle: String, permanenceTitle: String): String {
            return "$httpResponse $statusTitle · $permanenceTitle"
        }

        /**
         * Deployment Link - Without Scheme.
         *
         * Drops a leading "https://" or "http://" (any letter case) and one
         * trailing slash, leaving other schemes such as "mailto:" untouched.
         *
         * @param address - Address.
         *
         * @return String
         *
         * @since 2.2.0
         */
        public fun withoutScheme(address: String): String {
            val lowercasedAddress = address.lowercase()
            val schemePrefixes = listOf(
                "https://",
                "http://",
            )
            val matchedSchemePrefix = schemePrefixes.find { schemePrefix -> lowercasedAddress.startsWith(schemePrefix) }
            val displayWithoutScheme = if (matchedSchemePrefix != null) address.drop(matchedSchemePrefix.length) else address

            return displayWithoutScheme.removeSuffix("/")
        }

        /**
         * Deployment Link - Sorted By Shortcode.
         *
         * Orders links by shortcode the way Finder does, ignoring case and
         * comparing digit runs as numbers, so "/a2" comes before "/a10".
         *
         * @param links - Links.
         *
         * @return List<DeploymentLink>
         *
         * @since 2.2.0
         */
        public fun sortedByShortcode(links: List<DeploymentLink>): List<DeploymentLink> {
            return links.sortedWith { firstLink, secondLink -> naturalCompare(firstLink.shortcode, secondLink.shortcode) }
        }

        /**
         * Deployment Link - Natural Compare.
         *
         * Compares two strings case-insensitively with digit runs read as
         * whole numbers, matching Apple's localizedStandardCompare.
         *
         * @param first - First.
         * @param second - Second.
         *
         * @return Int
         *
         * @since 2.2.0
         */
        public fun naturalCompare(first: String, second: String): Int {
            var firstIndex = 0
            var secondIndex = 0

            while (firstIndex < first.length && secondIndex < second.length) {
                val firstCharacter = first[firstIndex]
                val secondCharacter = second[secondIndex]

                if (isAsciiDigit(firstCharacter) && isAsciiDigit(secondCharacter)) {
                    val firstRunEnd = digitRunEnd(first, firstIndex)
                    val secondRunEnd = digitRunEnd(second, secondIndex)
                    val firstNumber = first.substring(firstIndex, firstRunEnd).trimStart('0')
                    val secondNumber = second.substring(secondIndex, secondRunEnd).trimStart('0')

                    if (firstNumber.length != secondNumber.length) {
                        return firstNumber.length.compareTo(secondNumber.length)
                    }

                    val numberComparison = firstNumber.compareTo(secondNumber)

                    if (numberComparison != 0) {
                        return numberComparison
                    }

                    firstIndex = firstRunEnd
                    secondIndex = secondRunEnd

                    continue
                }

                val characterComparison = firstCharacter.lowercaseChar().compareTo(secondCharacter.lowercaseChar())

                if (characterComparison != 0) {
                    return characterComparison
                }

                firstIndex += 1
                secondIndex += 1
            }

            val remainingComparison = (first.length - firstIndex).compareTo(second.length - secondIndex)

            if (remainingComparison != 0) {
                return remainingComparison
            }

            return first.compareTo(second)
        }

        /**
         * Deployment Link - Is ASCII Digit.
         *
         * Limits numeric runs to the digits 0 through 9 that shortcodes
         * actually use.
         *
         * @param character - Character.
         *
         * @return Boolean
         *
         * @private
         * @since 2.2.0
         */
        private fun isAsciiDigit(character: Char): Boolean {
            return character in '0'..'9'
        }

        /**
         * Deployment Link - Digit Run End.
         *
         * Finds where the run of digits starting at the index ends, so the
         * whole number can be compared at once.
         *
         * @param value - Value.
         * @param startIndex - Start index.
         *
         * @return Int
         *
         * @private
         * @since 2.2.0
         */
        private fun digitRunEnd(value: String, startIndex: Int): Int {
            var endIndex = startIndex

            while (endIndex < value.length && isAsciiDigit(value[endIndex])) {
                endIndex += 1
            }

            return endIndex
        }
    }
}

/**
 * Redirect Type.
 *
 * Names the redirect status codes the Worker supports, so the detail screen
 * can show a title and summary for each one.
 *
 * @since 2.2.0
 */
public enum class RedirectType {
    /**
     * Redirect Type - Moved Permanently.
     *
     * Matches HTTP 301, the permanent redirect that passes link equity to
     * the destination.
     *
     * @since 2.2.0
     */
    MovedPermanently,

    /**
     * Redirect Type - Found.
     *
     * Matches HTTP 302, the temporary redirect that keeps the short link's
     * own search value.
     *
     * @since 2.2.0
     */
    Found,

    /**
     * Redirect Type - See Other.
     *
     * Matches HTTP 303, which sends visitors on with a GET request after a
     * form post.
     *
     * @since 2.2.0
     */
    SeeOther,

    /**
     * Redirect Type - Temporary Redirect.
     *
     * Matches HTTP 307, the temporary redirect that keeps the original HTTP
     * method.
     *
     * @since 2.2.0
     */
    TemporaryRedirect,

    /**
     * Redirect Type - Permanent Redirect.
     *
     * Matches HTTP 308, the permanent redirect that keeps the original HTTP
     * method.
     *
     * @since 2.2.0
     */
    PermanentRedirect,

    /**
     * Redirect Type - Other.
     *
     * Covers any status the app does not name, shown with a generic title
     * and summary.
     *
     * @since 2.2.0
     */
    Other;

    /**
     * Redirect Type - Companion.
     *
     * Holds the lookup from a numeric status code, used by the link model
     * and its tests.
     *
     * @since 2.2.0
     */
    public companion object {
        /**
         * Redirect Type - From Status Code.
         *
         * Picks the redirect type for an HTTP status, returning Other for any
         * code outside the five the Worker supports.
         *
         * @param statusCode - Status code.
         *
         * @return RedirectType
         *
         * @since 2.2.0
         */
        public fun fromStatusCode(statusCode: Int): RedirectType {
            return when (statusCode) {
                301 -> {
                    MovedPermanently
                }

                302 -> {
                    Found
                }

                303 -> {
                    SeeOther
                }

                307 -> {
                    TemporaryRedirect
                }

                308 -> {
                    PermanentRedirect
                }

                else -> {
                    Other
                }
            }
        }
    }
}
