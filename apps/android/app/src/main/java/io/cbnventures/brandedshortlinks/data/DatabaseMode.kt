package io.cbnventures.brandedshortlinks.data

import java.text.ParseException
import java.text.SimpleDateFormat
import java.util.Locale
import java.util.TimeZone
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive

/**
 * Deployment Mode.
 *
 * Where a Worker keeps its links: in "config.json" (read-only in the app) or
 * in its databases (editable from the app).
 *
 * @since UNRELEASED
 */
public enum class DeploymentMode(
    /**
     * Deployment Mode - Raw Value.
     *
     * Holds the value the Worker sends in "mode".
     *
     * @since UNRELEASED
     */
    public val rawValue: String,
) {
    /**
     * Deployment Mode - Config.
     *
     * Links live in "config.json" and change only through the CLI.
     *
     * @since UNRELEASED
     */
    Config("config"),

    /**
     * Deployment Mode - Database.
     *
     * Links, trackers, and access tokens live in the Worker's databases.
     *
     * @since UNRELEASED
     */
    Database("database");

    /**
     * Deployment Mode - Companion.
     *
     * Reads a mode from the Worker's raw value.
     *
     * @since UNRELEASED
     */
    public companion object {
        /**
         * Deployment Mode - From Raw Value.
         *
         * Returns the mode for a raw value, or null when this build doesn't
         * know it.
         *
         * @param rawValue - Raw value.
         *
         * @return DeploymentMode?
         *
         * @since UNRELEASED
         */
        public fun fromRawValue(rawValue: String?): DeploymentMode? {
            return entries.find { deploymentMode -> deploymentMode.rawValue == rawValue }
        }
    }
}

/**
 * Deployment Role.
 *
 * What an access token may do on a Database-mode Worker.
 *
 * @since UNRELEASED
 */
public enum class DeploymentRole(
    /**
     * Deployment Role - Raw Value.
     *
     * Holds the value the Worker sends and accepts in "role".
     *
     * @since UNRELEASED
     */
    public val rawValue: String,
) {
    /**
     * Deployment Role - Viewer.
     *
     * Sees links and clicks.
     *
     * @since UNRELEASED
     */
    Viewer("viewer"),

    /**
     * Deployment Role - Editor.
     *
     * Also adds, edits, and deletes links.
     *
     * @since UNRELEASED
     */
    Editor("editor"),

    /**
     * Deployment Role - Admin.
     *
     * Also manages trackers, access tokens, and the Worker settings.
     *
     * @since UNRELEASED
     */
    Admin("admin");

    /**
     * Deployment Role - Can Edit Links.
     *
     * Reports whether the role may add, edit, or delete links.
     *
     * @since UNRELEASED
     */
    public val canEditLinks: Boolean
        get() = this == Editor || this == Admin

    /**
     * Deployment Role - Can Manage Worker.
     *
     * Reports whether the role may manage trackers, access tokens, and the
     * Worker settings.
     *
     * @since UNRELEASED
     */
    public val canManageWorker: Boolean
        get() = this == Admin

    /**
     * Deployment Role - Companion.
     *
     * Reads a role from the Worker's raw value.
     *
     * @since UNRELEASED
     */
    public companion object {
        /**
         * Deployment Role - From Raw Value.
         *
         * Returns the role for a raw value, or null when this build doesn't
         * know it.
         *
         * @param rawValue - Raw value.
         *
         * @return DeploymentRole?
         *
         * @since UNRELEASED
         */
        public fun fromRawValue(rawValue: String?): DeploymentRole? {
            return entries.find { deploymentRole -> deploymentRole.rawValue == rawValue }
        }
    }
}

/**
 * Deployment Access.
 *
 * The mode and role a Worker's v2 session reported for the token in use.
 *
 * @since UNRELEASED
 */
public data class DeploymentAccess(
    /**
     * Deployment Access - Mode.
     *
     * Where the Worker keeps its links.
     *
     * @since UNRELEASED
     */
    public val mode: DeploymentMode,

    /**
     * Deployment Access - Role.
     *
     * What the token in use may do.
     *
     * @since UNRELEASED
     */
    public val role: DeploymentRole,

    /**
     * Deployment Access - Token Name.
     *
     * The name of the token in use, which marks "This device" in the access
     * token list.
     *
     * @since UNRELEASED
     */
    public val tokenName: String,
)

/**
 * Deployment Session Response.
 *
 * The body of GET "/__bsl/v2/session".
 *
 * @since UNRELEASED
 */
@Serializable
public data class DeploymentSessionResponse(
    /**
     * Deployment Session Response - API Version.
     *
     * The v2 API version, checked before the rest is trusted.
     *
     * @since UNRELEASED
     */
    @SerialName("api_version")
    public val apiVersion: Int,

    /**
     * Deployment Session Response - Mode.
     *
     * The raw mode, "config" or "database".
     *
     * @since UNRELEASED
     */
    @SerialName("mode")
    public val mode: String,

    /**
     * Deployment Session Response - Role.
     *
     * The raw role of the token in use.
     *
     * @since UNRELEASED
     */
    @SerialName("role")
    public val role: String,

    /**
     * Deployment Session Response - Token Name.
     *
     * The name of the token in use.
     *
     * @since UNRELEASED
     */
    @SerialName("token_name")
    public val tokenName: String,
) {
    /**
     * Deployment Session Response - Access.
     *
     * The mode and role as typed values, or null when the Worker sent a
     * mode or role this build doesn't know.
     *
     * @since UNRELEASED
     */
    public val access: DeploymentAccess?
        get() {
            val deploymentMode = DeploymentMode.fromRawValue(this.mode)
            val deploymentRole = DeploymentRole.fromRawValue(this.role)

            if (deploymentMode == null || deploymentRole == null) {
                return null
            }

            return DeploymentAccess(mode = deploymentMode, role = deploymentRole, tokenName = this.tokenName)
        }
}

/**
 * Link Draft.
 *
 * The fields of the link editor, checked like the CLI checks them.
 *
 * @since UNRELEASED
 */
public data class LinkDraft(
    /**
     * Link Draft - Shortcode.
     *
     * The path as typed, such as "podcast" or "/podcast".
     *
     * @since UNRELEASED
     */
    public val shortcode: String = "",

    /**
     * Link Draft - Redirect URL.
     *
     * The destination as typed.
     *
     * @since UNRELEASED
     */
    public val redirectUrl: String = "",

    /**
     * Link Draft - HTTP Response.
     *
     * The redirect status code; new links start on 302, as the approved New
     * Link mockup shows.
     *
     * @since UNRELEASED
     */
    public val httpResponse: Int = 302,
) {
    /**
     * Link Draft - Normalized Shortcode.
     *
     * The trimmed shortcode with a leading slash added when it was left out.
     *
     * @since UNRELEASED
     */
    public val normalizedShortcode: String
        get() {
            val trimmedShortcode = this.shortcode.trim()

            if (trimmedShortcode.isEmpty() || trimmedShortcode.startsWith("/")) {
                return trimmedShortcode
            }

            return "/$trimmedShortcode"
        }

    /**
     * Link Draft - Normalized Redirect URL.
     *
     * The trimmed destination.
     *
     * @since UNRELEASED
     */
    public val normalizedRedirectUrl: String
        get() = this.redirectUrl.trim()

    /**
     * Link Draft - Shortcode Issue.
     *
     * Names the problem with the shortcode, or null when it can be sent.
     *
     * @since UNRELEASED
     */
    public val shortcodeIssue: LinkFieldIssue?
        get() {
            val normalizedShortcode = this.normalizedShortcode

            if (normalizedShortcode.isEmpty()) {
                return LinkFieldIssue.ShortcodeRequired
            }

            if (isReserved(normalizedShortcode)) {
                return LinkFieldIssue.ShortcodeReserved
            }

            if (!shortcodePattern.matches(normalizedShortcode)) {
                return LinkFieldIssue.ShortcodeInvalid
            }

            return null
        }

    /**
     * Link Draft - Redirect URL Issue.
     *
     * Names the problem with the destination, or null when it can be sent.
     *
     * @since UNRELEASED
     */
    public val redirectUrlIssue: LinkFieldIssue?
        get() {
            val normalizedRedirectUrl = this.normalizedRedirectUrl

            if (normalizedRedirectUrl.isEmpty()) {
                return LinkFieldIssue.RedirectUrlRequired
            }

            if (!hasScheme(normalizedRedirectUrl)) {
                return LinkFieldIssue.RedirectUrlInvalid
            }

            return null
        }

    /**
     * Link Draft - Is Valid.
     *
     * Reports whether every field can be sent.
     *
     * @since UNRELEASED
     */
    public val isValid: Boolean
        get() = this.shortcodeIssue == null && this.redirectUrlIssue == null && redirectCodes.contains(this.httpResponse)

    /**
     * Link Draft - Request Body.
     *
     * The JSON fields a create or change sends.
     *
     * @since UNRELEASED
     */
    public val requestBody: JsonObject
        get() {
            val bodyFields = mapOf(
                "shortcode" to JsonPrimitive(this.normalizedShortcode),
                "redirect_url" to JsonPrimitive(this.normalizedRedirectUrl),
                "http_response" to JsonPrimitive(this.httpResponse),
            )

            return JsonObject(bodyFields)
        }

    /**
     * Link Draft - Companion.
     *
     * Holds the shortcode rule, the redirect codes, and the starting draft
     * for an existing link.
     *
     * @since UNRELEASED
     */
    public companion object {
        /**
         * Link Draft - Redirect Codes.
         *
         * The redirect status codes a link can answer with, in picker order.
         *
         * @since UNRELEASED
         */
        public val redirectCodes: List<Int> = listOf(
            301,
            302,
            303,
            307,
            308,
        )

        /**
         * Link Draft - Shortcode Pattern.
         *
         * The CLI's shortcode check: a path of letters, digits, and ._~-
         * separated by single slashes, without "." or ".." segments.
         *
         * @private
         * @since UNRELEASED
         */
        private val shortcodePattern: Regex = Regex("^(?!.*/\\.{1,2}(?:/|$))/[A-Za-z0-9._~-]+(?:/[A-Za-z0-9._~-]+)*$")

        /**
         * Link Draft - Scheme Pattern.
         *
         * A URL scheme followed by a colon, which a destination needs.
         *
         * @private
         * @since UNRELEASED
         */
        private val schemePattern: Regex = Regex("^[A-Za-z][A-Za-z0-9+.-]*:\\S+$")

        /**
         * Link Draft - From Link.
         *
         * Starts a draft holding an existing link's fields.
         *
         * @param link - Link.
         *
         * @return LinkDraft
         *
         * @since UNRELEASED
         */
        public fun fromLink(link: DeploymentLink): LinkDraft {
            return LinkDraft(
                shortcode = link.shortcode,
                redirectUrl = link.redirectUrl,
                httpResponse = link.httpResponse,
            )
        }

        /**
         * Link Draft - Is Reserved.
         *
         * Reports whether a shortcode falls under the app API's "/__bsl"
         * prefix, ignoring case as the Worker does.
         *
         * @param shortcode - Shortcode.
         *
         * @return Boolean
         *
         * @since UNRELEASED
         */
        public fun isReserved(shortcode: String): Boolean {
            val lowercasedShortcode = shortcode.lowercase()

            return lowercasedShortcode == "/__bsl" || lowercasedShortcode.startsWith("/__bsl/")
        }

        /**
         * Link Draft - Has Scheme.
         *
         * Reports whether a destination starts with a URL scheme, such as
         * "https:", like the Apple app's URL check.
         *
         * @param value - Value.
         *
         * @return Boolean
         *
         * @since UNRELEASED
         */
        public fun hasScheme(value: String): Boolean {
            return schemePattern.matches(value)
        }
    }
}

/**
 * Link Field Issue.
 *
 * The problems the link editor names under its fields, worded like the
 * CLI's prompt checks.
 *
 * @since UNRELEASED
 */
public enum class LinkFieldIssue {
    /**
     * Link Field Issue - Shortcode Required.
     *
     * The shortcode is empty.
     *
     * @since UNRELEASED
     */
    ShortcodeRequired,

    /**
     * Link Field Issue - Shortcode Reserved.
     *
     * The shortcode starts with "/__bsl/", which the app API uses.
     *
     * @since UNRELEASED
     */
    ShortcodeReserved,

    /**
     * Link Field Issue - Shortcode Invalid.
     *
     * The shortcode isn't a URL path the Worker accepts.
     *
     * @since UNRELEASED
     */
    ShortcodeInvalid,

    /**
     * Link Field Issue - Redirect URL Required.
     *
     * The destination is empty.
     *
     * @since UNRELEASED
     */
    RedirectUrlRequired,

    /**
     * Link Field Issue - Redirect URL Invalid.
     *
     * The destination isn't a URL.
     *
     * @since UNRELEASED
     */
    RedirectUrlInvalid,
}

/**
 * Click Range.
 *
 * The day ranges the Clicks card can show.
 *
 * @since UNRELEASED
 */
public enum class ClickRange(
    /**
     * Click Range - Days.
     *
     * The number of days, sent as "days".
     *
     * @since UNRELEASED
     */
    public val days: Int,
) {
    /**
     * Click Range - Seven Days.
     *
     * The last seven days.
     *
     * @since UNRELEASED
     */
    SevenDays(7),

    /**
     * Click Range - Thirty Days.
     *
     * The last thirty days.
     *
     * @since UNRELEASED
     */
    ThirtyDays(30),

    /**
     * Click Range - Ninety Days.
     *
     * The last ninety days.
     *
     * @since UNRELEASED
     */
    NinetyDays(90),
}

/**
 * Click Bucket.
 *
 * One UTC day of clicks.
 *
 * @since UNRELEASED
 */
@Serializable
public data class ClickBucket(
    /**
     * Click Bucket - Day.
     *
     * The UTC day, such as "2026-12-07".
     *
     * @since UNRELEASED
     */
    @SerialName("day")
    public val day: String,

    /**
     * Click Bucket - Clicks.
     *
     * The clicks counted that day.
     *
     * @since UNRELEASED
     */
    @SerialName("clicks")
    public val clicks: Int,
)

/**
 * Link Clicks.
 *
 * The body of GET "/__bsl/v2/links/{id}/clicks": the total and one bucket
 * per UTC day, oldest first, ending today.
 *
 * @since UNRELEASED
 */
@Serializable
public data class LinkClicks(
    /**
     * Link Clicks - Days.
     *
     * The range the Worker answered for.
     *
     * @since UNRELEASED
     */
    @SerialName("days")
    public val days: Int,

    /**
     * Link Clicks - Total.
     *
     * The clicks in the whole range.
     *
     * @since UNRELEASED
     */
    @SerialName("total")
    public val total: Int,

    /**
     * Link Clicks - Buckets.
     *
     * One bucket per UTC day.
     *
     * @since UNRELEASED
     */
    @SerialName("buckets")
    public val buckets: List<ClickBucket>,
)

/**
 * Deployment Access Token.
 *
 * One access token from GET "/__bsl/v2/tokens". The key is never part of
 * it.
 *
 * @since UNRELEASED
 */
@Serializable
public data class DeploymentAccessToken(
    /**
     * Deployment Access Token - ID.
     *
     * The random ID used to revoke the token.
     *
     * @since UNRELEASED
     */
    @SerialName("id")
    public val id: String,

    /**
     * Deployment Access Token - Name.
     *
     * The token's name, which is also its username.
     *
     * @since UNRELEASED
     */
    @SerialName("name")
    public val name: String,

    /**
     * Deployment Access Token - Raw Role.
     *
     * The role as the Worker sent it.
     *
     * @since UNRELEASED
     */
    @SerialName("role")
    public val rawRole: String,

    /**
     * Deployment Access Token - Last Used On.
     *
     * The UTC day the token last signed in, or null when it never has.
     *
     * @since UNRELEASED
     */
    @SerialName("last_used_on")
    public val lastUsedOn: String? = null,
) {
    /**
     * Deployment Access Token - Role.
     *
     * The token's role, or null when this build doesn't know it.
     *
     * @since UNRELEASED
     */
    public val role: DeploymentRole?
        get() = DeploymentRole.fromRawValue(this.rawRole)
}

/**
 * Created Access Token.
 *
 * The body of POST "/__bsl/v2/tokens": the new token and its key, which is
 * shown once.
 *
 * @since UNRELEASED
 */
@Serializable
public data class CreatedAccessToken(
    /**
     * Created Access Token - Token.
     *
     * The new token.
     *
     * @since UNRELEASED
     */
    @SerialName("token")
    public val token: DeploymentAccessToken,

    /**
     * Created Access Token - Key.
     *
     * The new key in the long "bsl_" format; never stored on this device.
     *
     * @since UNRELEASED
     */
    @SerialName("key")
    public val key: String,
) {
    /**
     * Created Access Token - Add Worker URL.
     *
     * Builds the "bsl://add-worker" link the QR code holds, the same link
     * the CLI's access qr command prints.
     *
     * @param deploymentHost - Deployment host.
     *
     * @return String
     *
     * @since UNRELEASED
     */
    public fun addWorkerUrl(deploymentHost: String): String {
        return AppLink.addWorkerUrl(
            deploymentAddress = deploymentHost,
            username = this.token.name,
            accessKey = this.key,
        )
    }

    /**
     * Created Access Token - To String.
     *
     * Leaves the key out, so it never reaches logs or test failure messages.
     *
     * @return String
     *
     * @since UNRELEASED
     */
    public override fun toString(): String {
        return "CreatedAccessToken(token=${this.token})"
    }
}

/**
 * Access Token Draft.
 *
 * The fields of the New Token form.
 *
 * @since UNRELEASED
 */
public data class AccessTokenDraft(
    /**
     * Access Token Draft - Name.
     *
     * The name as typed.
     *
     * @since UNRELEASED
     */
    public val name: String = "",

    /**
     * Access Token Draft - Role.
     *
     * The role picked; new tokens start as Viewers, the least access.
     *
     * @since UNRELEASED
     */
    public val role: DeploymentRole = DeploymentRole.Viewer,
) {
    /**
     * Access Token Draft - Normalized Name.
     *
     * The trimmed, lowercase name, as the Worker compares it.
     *
     * @since UNRELEASED
     */
    public val normalizedName: String
        get() = this.name.trim().lowercase()

    /**
     * Access Token Draft - Is Name Valid.
     *
     * Reports whether the name follows the username rule app access has
     * always used.
     *
     * @since UNRELEASED
     */
    public val isNameValid: Boolean
        get() = namePattern.matches(this.normalizedName)

    /**
     * Access Token Draft - Request Body.
     *
     * The JSON fields POST "/__bsl/v2/tokens" sends.
     *
     * @since UNRELEASED
     */
    public val requestBody: JsonObject
        get() {
            val bodyFields = mapOf(
                "name" to JsonPrimitive(this.normalizedName),
                "role" to JsonPrimitive(this.role.rawValue),
            )

            return JsonObject(bodyFields)
        }

    /**
     * Access Token Draft - Companion.
     *
     * Holds the name rule.
     *
     * @since UNRELEASED
     */
    public companion object {
        /**
         * Access Token Draft - Name Pattern.
         *
         * Lowercase letters, digits, periods, underscores, and hyphens, up to
         * 64 characters, starting with a letter or digit.
         *
         * @private
         * @since UNRELEASED
         */
        private val namePattern: Regex = Regex("^[a-z0-9][a-z0-9._-]{0,63}$")
    }
}

/**
 * Worker Settings.
 *
 * The two Worker settings the app shows and Admins can change.
 *
 * @since UNRELEASED
 */
@Serializable
public data class WorkerSettings(
    /**
     * Worker Settings - Fallback URL.
     *
     * Where a short link that matches nothing redirects, or null for the
     * not-found page.
     *
     * @since UNRELEASED
     */
    @SerialName("fallback_url")
    public val fallbackUrl: String? = null,

    /**
     * Worker Settings - Root Page.
     *
     * Whether the root path shows the service or redirect page.
     *
     * @since UNRELEASED
     */
    @SerialName("root_page")
    public val rootPage: Boolean,
)

/**
 * Worker Settings Change.
 *
 * One change to the Worker settings; only the field changed is sent.
 *
 * @since UNRELEASED
 */
public sealed interface WorkerSettingsChange {
    /**
     * Worker Settings Change - Request Body.
     *
     * The JSON field the change sends.
     *
     * @since UNRELEASED
     */
    public val requestBody: JsonObject

    /**
     * Worker Settings Change - Applied To.
     *
     * The settings after the change, used where the Worker isn't asked
     * again, such as the demo.
     *
     * @param settings - Settings.
     *
     * @return WorkerSettings
     *
     * @since UNRELEASED
     */
    public fun appliedTo(settings: WorkerSettings): WorkerSettings

    /**
     * Worker Settings Change - Fallback URL.
     *
     * A new fallback URL, or null to remove it.
     *
     * @since UNRELEASED
     */
    public data class FallbackUrl(
        /**
         * Worker Settings Change - Fallback URL - Value.
         *
         * The new fallback URL, or null to remove it.
         *
         * @since UNRELEASED
         */
        public val value: String?,
    ) : WorkerSettingsChange {
        /**
         * Worker Settings Change - Fallback URL - Request Body.
         *
         * Sends "fallback_url", as null when it is removed.
         *
         * @since UNRELEASED
         */
        public override val requestBody: JsonObject
            get() {
                val currentValue = this.value
                val fallbackUrlElement = if (currentValue == null) JsonNull else JsonPrimitive(currentValue)
                val bodyFields = mapOf("fallback_url" to fallbackUrlElement)

                return JsonObject(bodyFields)
            }

        /**
         * Worker Settings Change - Fallback URL - Applied To.
         *
         * Replaces the fallback URL.
         *
         * @param settings - Settings.
         *
         * @return WorkerSettings
         *
         * @since UNRELEASED
         */
        public override fun appliedTo(settings: WorkerSettings): WorkerSettings {
            return settings.copy(fallbackUrl = this.value)
        }
    }

    /**
     * Worker Settings Change - Root Page.
     *
     * Shows or hides the root page.
     *
     * @since UNRELEASED
     */
    public data class RootPage(
        /**
         * Worker Settings Change - Root Page - Value.
         *
         * Whether the root page shows.
         *
         * @since UNRELEASED
         */
        public val value: Boolean,
    ) : WorkerSettingsChange {
        /**
         * Worker Settings Change - Root Page - Request Body.
         *
         * Sends "root_page".
         *
         * @since UNRELEASED
         */
        public override val requestBody: JsonObject
            get() {
                val bodyFields = mapOf("root_page" to JsonPrimitive(this.value))

                return JsonObject(bodyFields)
            }

        /**
         * Worker Settings Change - Root Page - Applied To.
         *
         * Replaces the root page setting.
         *
         * @param settings - Settings.
         *
         * @return WorkerSettings
         *
         * @since UNRELEASED
         */
        public override fun appliedTo(settings: WorkerSettings): WorkerSettings {
            return settings.copy(rootPage = this.value)
        }
    }

    /**
     * Worker Settings Change - Companion.
     *
     * Checks a typed fallback URL.
     *
     * @since UNRELEASED
     */
    public companion object {
        /**
         * Worker Settings Change - Is Fallback URL Valid.
         *
         * Reports whether a typed fallback URL can be sent; an empty field
         * removes the fallback and is always valid.
         *
         * @param text - Text.
         *
         * @return Boolean
         *
         * @since UNRELEASED
         */
        public fun isFallbackUrlValid(text: String): Boolean {
            val trimmedText = text.trim()

            if (trimmedText.isEmpty()) {
                return true
            }

            return LinkDraft.hasScheme(trimmedText)
        }
    }
}

/**
 * Database Mode Format.
 *
 * Reads the UTC days and times the Worker sends.
 *
 * @since UNRELEASED
 */
public object DatabaseModeFormat {
    /**
     * Database Mode Format - UTC Day Millis.
     *
     * Reads a "YYYY-MM-DD" day as the start of that day in UTC, or null when
     * it can't be read.
     *
     * @param day - Day.
     *
     * @return Long?
     *
     * @since UNRELEASED
     */
    public fun utcDayMillis(day: String): Long? {
        val dayFormat = SimpleDateFormat("yyyy-MM-dd", Locale.US)

        dayFormat.timeZone = TimeZone.getTimeZone("UTC")
        dayFormat.isLenient = false

        return try {
            val parsedDate = dayFormat.parse(day)

            if (parsedDate == null) {
                null
            } else {
                parsedDate.time
            }
        } catch (exception: ParseException) {
            null
        }
    }

    /**
     * Database Mode Format - UTC Day String.
     *
     * Writes a time as its "YYYY-MM-DD" UTC day.
     *
     * @param millis - Millis.
     *
     * @return String
     *
     * @since UNRELEASED
     */
    public fun utcDayString(millis: Long): String {
        val dayFormat = SimpleDateFormat("yyyy-MM-dd", Locale.US)

        dayFormat.timeZone = TimeZone.getTimeZone("UTC")

        return dayFormat.format(java.util.Date(millis))
    }

    /**
     * Database Mode Format - ISO Millis.
     *
     * Reads an ISO 8601 UTC time, with or without fractional seconds, such
     * as "resets_at", or null when it can't be read.
     *
     * @param text - Text.
     *
     * @return Long?
     *
     * @since UNRELEASED
     */
    public fun isoMillis(text: String): Long? {
        val patterns = listOf(
            "yyyy-MM-dd'T'HH:mm:ss.SSSX",
            "yyyy-MM-dd'T'HH:mm:ssX",
        )

        for (pattern in patterns) {
            val isoFormat = SimpleDateFormat(pattern, Locale.US)

            isoFormat.timeZone = TimeZone.getTimeZone("UTC")
            isoFormat.isLenient = false

            try {
                val parsedDate = isoFormat.parse(text)

                if (parsedDate != null) {
                    return parsedDate.time
                }
            } catch (exception: ParseException) {
                continue
            }
        }

        return null
    }
}
