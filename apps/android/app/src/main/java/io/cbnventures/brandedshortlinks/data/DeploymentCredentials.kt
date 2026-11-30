package io.cbnventures.brandedshortlinks.data

import java.net.URI
import java.net.URISyntaxException
import kotlin.io.encoding.Base64
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

/**
 * Deployment Credentials.
 *
 * Holds one added Worker: its normalized HTTPS address plus the username and
 * access key that unlock the app API, as saved in encrypted storage.
 *
 * @since 2.2.0
 */
@Serializable
public data class DeploymentCredentials(
    /**
     * Deployment Credentials - Deployment URL.
     *
     * Stores the Worker origin as "https://host" or "https://host:port" with
     * no path, which also serves as the Worker's identifier.
     *
     * @since 2.2.0
     */
    @SerialName("deployment_url")
    public val deploymentUrl: String,

    /**
     * Deployment Credentials - Username.
     *
     * Stores the app access username in lowercase, matching how the Worker
     * compares usernames.
     *
     * @since 2.2.0
     */
    @SerialName("username")
    public val username: String,

    /**
     * Deployment Credentials - Access Key.
     *
     * Stores the app access key exactly as entered apart from trimming, since
     * keys are case sensitive.
     *
     * @since 2.2.0
     */
    @SerialName("access_key")
    public val accessKey: String,
) {
    /**
     * Deployment Credentials - ID.
     *
     * Identifies the Worker by its normalized address, so adding the same
     * Worker twice replaces the earlier entry.
     *
     * @since 2.2.0
     */
    public val id: String
        get() = this.deploymentUrl

    /**
     * Deployment Credentials - Links Endpoint URL.
     *
     * Points at the app API route that lists the Worker's short links, built
     * from the normalized origin.
     *
     * @since 2.2.0
     */
    public val linksEndpointUrl: String
        get() = "${this.deploymentUrl}/$LINKS_ENDPOINT_PATH"

    /**
     * Deployment Credentials - Deployment Host.
     *
     * Gives the bare domain shown in titles, menus, and Settings, falling back
     * to the full address if it cannot be parsed.
     *
     * @since 2.2.0
     */
    public val deploymentHost: String
        get() {
            val deploymentUri = try {
                URI(this.deploymentUrl)
            } catch (exception: URISyntaxException) {
                return this.deploymentUrl
            }

            return deploymentUri.host ?: this.deploymentUrl
        }

    /**
     * Deployment Credentials - Authorization Header Value.
     *
     * Builds the HTTP Basic value from the username and access key, which is
     * the only way the app API accepts credentials.
     *
     * @since 2.2.0
     */
    public val authorizationHeaderValue: String
        get() {
            val credentialPair = "${this.username}:${this.accessKey}"
            val credentialPairBytes = credentialPair.encodeToByteArray()
            val encodedCredentialPair = Base64.Default.encode(credentialPairBytes)

            return "Basic $encodedCredentialPair"
        }

    /**
     * Deployment Credentials - To String.
     *
     * Leaves the access key out of the text form so the secret never shows up
     * in logs or crash reports.
     *
     * @return String
     *
     * @since 2.2.0
     */
    public override fun toString(): String {
        return "DeploymentCredentials(deploymentUrl=${this.deploymentUrl}, username=${this.username})"
    }

    /**
     * Deployment Credentials - Companion.
     *
     * Groups the validation that turns raw form input into credentials, so
     * the Add Worker screen and tests share one set of rules.
     *
     * @since 2.2.0
     */
    public companion object {
        /**
         * Deployment Credentials - Links Endpoint Path.
         *
         * Names the app API route on every Worker, appended to the normalized
         * origin when requesting links.
         *
         * @since 2.2.0
         */
        public const val LINKS_ENDPOINT_PATH: String = "__bsl/links"

        /**
         * Deployment Credentials - Allowed Host Characters.
         *
         * Lists the characters a lowercase domain label may contain, matching
         * the Apple app's host check.
         *
         * @private
         * @since 2.2.0
         */
        private val allowedHostCharacters: Set<Char> = "abcdefghijklmnopqrstuvwxyz0123456789-".toSet()

        /**
         * Deployment Credentials - Create.
         *
         * Validates and normalizes the three Add Worker fields, throwing the
         * first problem found so the form can show it.
         *
         * @param deploymentAddress - Deployment address.
         * @param username - Username.
         * @param accessKey - Access key.
         *
         * @return DeploymentCredentials
         *
         * @since 2.2.0
         */
        public fun create(deploymentAddress: String, username: String, accessKey: String): DeploymentCredentials {
            val normalizedDeploymentUrl = normalizedDeploymentUrl(deploymentAddress)
            val normalizedUsername = username.trim().lowercase()
            val normalizedAccessKey = accessKey.trim()

            if (normalizedUsername.isEmpty()) {
                throw DeploymentException(DeploymentIssue.MissingUsername)
            }

            if (normalizedAccessKey.isEmpty()) {
                throw DeploymentException(DeploymentIssue.MissingAccessKey)
            }

            return DeploymentCredentials(
                deploymentUrl = normalizedDeploymentUrl,
                username = normalizedUsername,
                accessKey = normalizedAccessKey,
            )
        }

        /**
         * Deployment Credentials - Normalized Deployment URL.
         *
         * Adds "https://" when no scheme is given, rejects other schemes, and
         * keeps only the lowercase host and port of the address.
         *
         * @param deploymentAddress - Deployment address.
         *
         * @return String
         *
         * @since 2.2.0
         */
        public fun normalizedDeploymentUrl(deploymentAddress: String): String {
            val trimmedAddress = deploymentAddress.trim()

            if (trimmedAddress.isEmpty()) {
                throw DeploymentException(DeploymentIssue.MissingDeploymentAddress)
            }

            val addressWithScheme = if (trimmedAddress.contains("://")) trimmedAddress else "https://$trimmedAddress"
            val addressUri = try {
                URI(addressWithScheme)
            } catch (exception: URISyntaxException) {
                throw DeploymentException(DeploymentIssue.InvalidDeploymentAddress)
            }
            val addressScheme = (addressUri.scheme ?: "").lowercase()

            if (addressScheme != "https") {
                throw DeploymentException(DeploymentIssue.InsecureDeploymentAddress)
            }

            val addressHost = addressUri.host ?: throw DeploymentException(DeploymentIssue.InvalidDeploymentAddress)
            val normalizedHost = addressHost.lowercase()

            if (!isValidHost(normalizedHost)) {
                throw DeploymentException(DeploymentIssue.InvalidDeploymentAddress)
            }

            val addressPort = addressUri.port

            if (addressPort == -1) {
                return "https://$normalizedHost"
            }

            return "https://$normalizedHost:$addressPort"
        }

        /**
         * Deployment Credentials - Is Valid Host.
         *
         * Requires at least two dot-separated labels, each made of letters,
         * digits, or hyphens and never starting or ending with a hyphen.
         *
         * @param host - Host.
         *
         * @return Boolean
         *
         * @private
         * @since 2.2.0
         */
        private fun isValidHost(host: String): Boolean {
            val hostLabels = host.split(".")

            if (hostLabels.size < 2) {
                return false
            }

            return hostLabels.all { hostLabel ->
                if (
                    hostLabel.isEmpty() ||
                    hostLabel.startsWith("-") ||
                    hostLabel.endsWith("-")
                ) {
                    return@all false
                }

                hostLabel.all { hostCharacter -> allowedHostCharacters.contains(hostCharacter) }
            }
        }
    }
}
