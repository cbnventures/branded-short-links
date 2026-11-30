package io.cbnventures.brandedshortlinks.data

import java.net.URI
import java.net.URISyntaxException
import java.net.URLDecoder
import java.net.URLEncoder
import java.nio.charset.StandardCharsets

/**
 * App Link.
 *
 * Names the bsl links the app opens from a deep link, a scanned QR code, or
 * the Camera app, parsed the same way as on Apple platforms.
 *
 * @since 2.2.0
 */
public sealed interface AppLink {
    /**
     * App Link - Add Worker.
     *
     * The bsl://add-worker link the CLI prints as a QR code, which fills Add
     * Worker at Step 2 with every field.
     *
     * @since 2.2.0
     */
    public data class AddWorker(
        /**
         * App Link - Add Worker - Deployment Address.
         *
         * Worker domain as Step 1 expects it, such as go.example.com, already
         * checked to be a valid HTTPS host.
         *
         * @since 2.2.0
         */
        public val deploymentAddress: String,

        /**
         * App Link - Add Worker - Username.
         *
         * App access username, trimmed, ready for Step 2.
         *
         * @since 2.2.0
         */
        public val username: String,

        /**
         * App Link - Add Worker - Access Key.
         *
         * App access key, trimmed with its case kept. It is only saved once
         * the Worker is added.
         *
         * @since 2.2.0
         */
        public val accessKey: String,
    ) : AppLink

    /**
     * App Link - Demo.
     *
     * The bsl://demo link, which starts the built-in offline demo like Try
     * the Demo so app reviewers can look around without a Worker.
     *
     * @since 2.2.0
     */
    public data object Demo : AppLink

    /**
     * App Link - Companion.
     *
     * Holds the link format so parsing and building stay in one place.
     *
     * @since 2.2.0
     */
    public companion object {
        /**
         * App Link - Scheme.
         *
         * URL scheme registered by the app and used by every app link.
         *
         * @since 2.2.0
         */
        public const val SCHEME: String = "bsl"

        /**
         * App Link - Add Worker Host.
         *
         * Host part of the Add Worker link, the same on every platform and in
         * the CLI.
         *
         * @since 2.2.0
         */
        public const val ADD_WORKER_HOST: String = "add-worker"

        /**
         * App Link - Demo Host.
         *
         * Host part of the demo link, which takes no path, query, or fragment.
         *
         * @since 2.2.0
         */
        public const val DEMO_HOST: String = "demo"

        /**
         * App Link - Parse.
         *
         * Reads an app link from opened, scanned, or pasted text. Other schemes,
         * other hosts, missing fields, and addresses that can't use HTTPS are
         * refused.
         *
         * @param text - Text.
         *
         * @return AppLink?
         *
         * @since 2.2.0
         */
        public fun parse(text: String): AppLink? {
            val trimmedText = text.trim()
            val uri = try {
                URI(trimmedText)
            } catch (exception: URISyntaxException) {
                return null
            }
            val uriScheme = (uri.scheme ?: "").lowercase()
            val uriAuthority = (uri.rawAuthority ?: "").lowercase()
            val uriPath = uri.rawPath ?: ""

            if (
                uriScheme != SCHEME
                || uri.isOpaque
                || uriPath.isNotEmpty()
                || uri.rawFragment != null
            ) {
                return null
            }

            return when (uriAuthority) {
                DEMO_HOST -> {
                    if (uri.rawQuery == null) Demo else null
                }

                ADD_WORKER_HOST -> {
                    addWorker(uri.rawQuery ?: "")
                }

                else -> {
                    null
                }
            }
        }

        /**
         * App Link - Add Worker Url.
         *
         * Builds the Add Worker link for the given details, percent-encoding
         * each value the same way the CLI does.
         *
         * @param deploymentAddress - Deployment address.
         * @param username - Username.
         * @param accessKey - Access key.
         *
         * @return String
         *
         * @since 2.2.0
         */
        public fun addWorkerUrl(deploymentAddress: String, username: String, accessKey: String): String {
            val encodedAddress = encode(deploymentAddress)
            val encodedUsername = encode(username)
            val encodedAccessKey = encode(accessKey)

            return "$SCHEME://$ADD_WORKER_HOST?url=$encodedAddress&username=$encodedUsername&key=$encodedAccessKey"
        }

        /**
         * App Link - Add Worker.
         *
         * Picks the url, username, and key fields out of the raw query. Each
         * must appear exactly once with a value, and the address must be a
         * valid HTTPS host; other fields are ignored.
         *
         * @param rawQuery - Raw query.
         *
         * @return AddWorker?
         *
         * @private
         * @since 2.2.0
         */
        private fun addWorker(rawQuery: String): AddWorker? {
            val queryPairs = rawQuery.split("&").filter { queryPart -> queryPart.isNotEmpty() }.map { queryPart ->
                val separatorIndex = queryPart.indexOf("=")

                if (separatorIndex == -1) {
                    Pair(decode(queryPart), "")
                } else {
                    val queryPartName = queryPart.substring(0, separatorIndex)
                    val queryPartValue = queryPart.substring(separatorIndex + 1)

                    Pair(decode(queryPartName), decode(queryPartValue))
                }
            }
            val deploymentAddress = singleValue("url", queryPairs) ?: return null
            val username = singleValue("username", queryPairs) ?: return null
            val accessKey = singleValue("key", queryPairs) ?: return null
            val normalizedUrl = try {
                DeploymentCredentials.normalizedDeploymentUrl(deploymentAddress)
            } catch (exception: DeploymentException) {
                return null
            }
            val normalizedAddress = normalizedUrl.removePrefix("https://")

            return AddWorker(
                deploymentAddress = normalizedAddress,
                username = username,
                accessKey = accessKey,
            )
        }

        /**
         * App Link - Single Value.
         *
         * Trimmed value of the one query field with the given name, or null
         * when it is missing, empty, or repeated.
         *
         * @param name - Name.
         * @param queryPairs - Query pairs.
         *
         * @return String?
         *
         * @private
         * @since 2.2.0
         */
        private fun singleValue(name: String, queryPairs: List<Pair<String, String>>): String? {
            val matchingPairs = queryPairs.filter { queryPair -> queryPair.first == name }

            if (matchingPairs.size != 1) {
                return null
            }

            val trimmedValue = matchingPairs[0].second.trim()

            if (trimmedValue.isEmpty()) {
                return null
            }

            return trimmedValue
        }

        /**
         * App Link - Decode.
         *
         * Percent-decodes one query part. A plus sign stays a plus sign, as in
         * the CLI and on Apple platforms, rather than turning into a space.
         *
         * @param value - Value.
         *
         * @return String
         *
         * @private
         * @since 2.2.0
         */
        private fun decode(value: String): String {
            val plusSafeValue = value.replace("+", "%2B")

            return try {
                URLDecoder.decode(plusSafeValue, StandardCharsets.UTF_8.name())
            } catch (exception: IllegalArgumentException) {
                ""
            }
        }

        /**
         * App Link - Encode.
         *
         * Percent-encodes one query value, writing spaces as %20 so the link
         * reads the same on every platform.
         *
         * @param value - Value.
         *
         * @return String
         *
         * @private
         * @since 2.2.0
         */
        private fun encode(value: String): String {
            val formEncodedValue = URLEncoder.encode(value, StandardCharsets.UTF_8.name())

            return formEncodedValue.replace("+", "%20")
        }
    }
}
