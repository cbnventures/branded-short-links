package io.cbnventures.brandedshortlinks.screenshots

import io.cbnventures.brandedshortlinks.data.DatabaseModeFormat
import io.cbnventures.brandedshortlinks.data.DemoDeployment
import io.cbnventures.brandedshortlinks.data.DemoEditingService
import io.cbnventures.brandedshortlinks.data.DeploymentAccessToken
import io.cbnventures.brandedshortlinks.data.DeploymentApiClient
import io.cbnventures.brandedshortlinks.data.DeploymentCredentials
import io.cbnventures.brandedshortlinks.data.DeploymentLink
import io.cbnventures.brandedshortlinks.data.DeploymentLinksResponse
import io.cbnventures.brandedshortlinks.data.DeploymentMode
import io.cbnventures.brandedshortlinks.data.DeploymentRole
import io.cbnventures.brandedshortlinks.data.DeploymentSessionResponse
import io.cbnventures.brandedshortlinks.data.DeploymentTransport
import io.cbnventures.brandedshortlinks.data.LinkClicks
import io.cbnventures.brandedshortlinks.data.TrackerType
import io.cbnventures.brandedshortlinks.data.TransportRequest
import io.cbnventures.brandedshortlinks.data.TransportResponse
import io.cbnventures.brandedshortlinks.data.WorkerSettings
import kotlinx.serialization.builtins.ListSerializer
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.buildJsonArray
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put
import java.net.URLDecoder

/**
 * Screenshot Transport.
 *
 * Answers a screenshot scene's link requests with the demo sample links,
 * re-based onto the requested fake Worker, without reaching the network.
 * The Database-mode Worker also answers the v2 app API reads (session,
 * links, clicks, trackers, access tokens, and settings) as an Admin, with a
 * fuller tracker list than the demo's.
 *
 * @since 2.2.0
 */
public class ScreenshotTransport(
    /**
     * Screenshot Transport - Workers.
     *
     * Lists the fake Workers this transport answers for.
     *
     * @private
     * @since 2.2.0
     */
    private val workers: List<DeploymentCredentials>,

    /**
     * Screenshot Transport - Database Worker URL.
     *
     * Address of the fake Worker that answers as Database mode, or null for
     * Config mode on every Worker.
     *
     * @private
     * @since 2.3.0
     */
    private val databaseWorkerUrl: String? = null,
) : DeploymentTransport {
    /**
     * Screenshot Transport - Get.
     *
     * Returns the sample links for the Worker the request is for, the v2
     * read for the Database-mode Worker, or a 404 for any other address.
     *
     * @param request - Request.
     *
     * @return TransportResponse
     *
     * @since 2.2.0
     */
    public override suspend fun get(request: TransportRequest): TransportResponse {
        val linksWorker = this.workers.find { worker -> worker.linksEndpointUrl == request.url }

        if (linksWorker != null) {
            val isDatabaseWorker = linksWorker.deploymentUrl == this.databaseWorkerUrl
            val response = responseFor(linksWorker, isDatabaseWorker)
            val body = json.encodeToString(DeploymentLinksResponse.serializer(), response)

            return TransportResponse(statusCode = 200, body = body)
        }

        val databaseWorker = this.workers.find { worker -> worker.deploymentUrl == this.databaseWorkerUrl }

        if (databaseWorker == null || request.method != "GET") {
            return TransportResponse(statusCode = 404, body = "")
        }

        val v2Prefix = "${databaseWorker.deploymentUrl}/__bsl/v2/"

        if (!request.url.startsWith(v2Prefix)) {
            return TransportResponse(statusCode = 404, body = "")
        }

        val v2Body = this.v2Body(databaseWorker, request.url.removePrefix(v2Prefix))

        if (v2Body == null) {
            return TransportResponse(statusCode = 404, body = "")
        }

        return TransportResponse(statusCode = 200, body = v2Body)
    }

    /**
     * Screenshot Transport - V2 Body.
     *
     * Builds the JSON for one v2 read, or null for a path it doesn't serve.
     *
     * @param worker - Worker.
     * @param pathAndQuery - Path and query after "/__bsl/v2/".
     *
     * @return String?
     *
     * @private
     * @since 2.3.0
     */
    private fun v2Body(worker: DeploymentCredentials, pathAndQuery: String): String? {
        val path = pathAndQuery.substringBefore("?")
        val query = pathAndQuery.substringAfter("?", missingDelimiterValue = "")
        val pathComponents = path.split("/").map { pathComponent -> URLDecoder.decode(pathComponent, "UTF-8") }

        return when {
            path == "session" -> {
                val session = DeploymentSessionResponse(
                    apiVersion = DeploymentApiClient.SUPPORTED_API_VERSION,
                    mode = DeploymentMode.Database.rawValue,
                    role = DeploymentRole.Admin.rawValue,
                    tokenName = ACCESS_TOKEN_NAME,
                )

                json.encodeToString(DeploymentSessionResponse.serializer(), session)
            }

            path == "links" -> {
                val links = responseFor(worker, isDatabaseWorker = true).links
                val linksElement = json.encodeToJsonElement(ListSerializer(DeploymentLink.serializer()), links)

                JsonObject(mapOf("links" to linksElement)).toString()
            }

            pathComponents.size == 3 && pathComponents[0] == "links" && pathComponents[2] == "clicks" -> {
                val days = query.substringAfter("days=", missingDelimiterValue = "7").toIntOrNull() ?: 7
                val clicks = DemoEditingService.sampleClicks(linkId = pathComponents[1], days = days, hasClicks = true, todayMillis = System.currentTimeMillis())

                json.encodeToString(LinkClicks.serializer(), clicks)
            }

            path == "trackers" -> {
                trackersJson().toString()
            }

            path == "tokens" -> {
                val tokensElement = json.encodeToJsonElement(ListSerializer(DeploymentAccessToken.serializer()), this.fakeAccessTokens())

                JsonObject(mapOf("tokens" to tokensElement)).toString()
            }

            path == "settings" -> {
                val settings = WorkerSettings(fallbackUrl = worker.deploymentUrl, rootPage = true)
                val settingsElement = json.encodeToJsonElement(WorkerSettings.serializer(), settings)

                JsonObject(mapOf("settings" to settingsElement)).toString()
            }

            else -> {
                null
            }
        }
    }

    /**
     * Screenshot Transport - Fake Access Tokens.
     *
     * The app's own Admin token and two made-up teammates, an Editor and a
     * Viewer.
     *
     * @return List<DeploymentAccessToken>
     *
     * @private
     * @since 2.3.0
     */
    private fun fakeAccessTokens(): List<DeploymentAccessToken> {
        val nowMillis = System.currentTimeMillis()

        return listOf(
            DeploymentAccessToken(id = "screenshot-token-1", name = ACCESS_TOKEN_NAME, rawRole = DeploymentRole.Admin.rawValue, lastUsedOn = DatabaseModeFormat.utcDayString(nowMillis)),
            DeploymentAccessToken(id = "screenshot-token-2", name = "alex-editor", rawRole = DeploymentRole.Editor.rawValue, lastUsedOn = DatabaseModeFormat.utcDayString(nowMillis - (2 * DAY_MILLIS))),
            DeploymentAccessToken(id = "screenshot-token-3", name = "sam-viewer", rawRole = DeploymentRole.Viewer.rawValue, lastUsedOn = DatabaseModeFormat.utcDayString(nowMillis - (9 * DAY_MILLIS))),
        )
    }

    /**
     * Screenshot Transport - Companion.
     *
     * Holds the encoder, the fake names, and the pure response builders.
     *
     * @since 2.2.0
     */
    public companion object {
        /**
         * Screenshot Transport - Access Token Name.
         *
         * Name of the fake token the app signs in with, marked "This device"
         * on the Access Tokens screen.
         *
         * @since 2.3.0
         */
        public const val ACCESS_TOKEN_NAME: String = "jane-admin"

        /**
         * Screenshot Transport - Day Millis.
         *
         * Milliseconds in one day.
         *
         * @private
         * @since 2.3.0
         */
        private const val DAY_MILLIS: Long = 86_400_000L

        /**
         * Screenshot Transport - JSON.
         *
         * Encodes responses in the same shape a real Worker sends.
         *
         * @private
         * @since 2.2.0
         */
        private val json: Json = Json

        /**
         * Screenshot Transport - Response For.
         *
         * Takes the demo response and moves its base domain and every branded
         * URL onto the given Worker's address. A Database-mode Worker also
         * says it answers v2, and its links keep their IDs, versions, and
         * 7-day clicks; a Config-mode Worker's links drop them.
         *
         * @param worker - Worker.
         * @param isDatabaseWorker - Is database worker.
         *
         * @return DeploymentLinksResponse
         *
         * @since 2.2.0
         */
        public fun responseFor(worker: DeploymentCredentials, isDatabaseWorker: Boolean = false): DeploymentLinksResponse {
            val demoResponse = DemoDeployment.response
            val workerUrl = worker.deploymentUrl
            val deployment = demoResponse.deployment.copy(
                baseUrl = workerUrl,
                fallbackUrl = workerUrl,
                apiV2 = if (isDatabaseWorker) true else null,
                mode = if (isDatabaseWorker) DeploymentMode.Database.rawValue else null,
            )
            val links = demoResponse.links.map { link ->
                val linkShortcode = link.shortcode
                val rebasedLink = link.copy(brandedUrl = "$workerUrl$linkShortcode")

                if (isDatabaseWorker) rebasedLink else rebasedLink.copy(databaseId = null, etag = null, clicks7d = null)
            }

            return demoResponse.copy(
                deployment = deployment,
                links = links,
            )
        }

        /**
         * Screenshot Transport - Trackers JSON.
         *
         * GA4, PostHog, Meta, and ntfy trackers with made-up values, in the
         * Worker's shape: plain fields as text, URLs and secrets as set or
         * not set.
         *
         * @return JsonObject
         *
         * @private
         * @since 2.3.0
         */
        private fun trackersJson(): JsonObject {
            return buildJsonObject {
                put("trackers", buildJsonArray {
                    add(buildJsonObject {
                        put("id", "screenshot-tracker-1")
                        put("etag", "screenshot-etag-tracker-1")
                        put("name", "website-analytics")
                        put("type", TrackerType.Ga4.rawValue)
                        put("measurement_id", "G-EXAMPLE123")
                        put("api_secret", storedValue(hint = "…4d7e"))
                    })
                    add(buildJsonObject {
                        put("id", "screenshot-tracker-2")
                        put("etag", "screenshot-etag-tracker-2")
                        put("name", "product-analytics")
                        put("type", TrackerType.Posthog.rawValue)
                        put("host", storedValue(hint = null))
                        put("api_key", storedValue(hint = "…82c1"))
                    })
                    add(buildJsonObject {
                        put("id", "screenshot-tracker-3")
                        put("etag", "screenshot-etag-tracker-3")
                        put("name", "ad-conversions")
                        put("type", TrackerType.Facebook.rawValue)
                        put("pixel_id", "100000000000000")
                    })
                    add(buildJsonObject {
                        put("id", "screenshot-tracker-4")
                        put("etag", "screenshot-etag-tracker-4")
                        put("name", "phone-alerts")
                        put("type", TrackerType.Ntfy.rawValue)
                        put("server", storedValue(hint = null))
                        put("topic", "link-clicks")
                        put("token", storedValue(hint = "…5b0a"))
                    })
                })
            }
        }

        /**
         * Screenshot Transport - Stored Value.
         *
         * A URL or secret field as the Worker sends it: set, with an optional
         * hint of its last characters.
         *
         * @param hint - Hint.
         *
         * @return JsonObject
         *
         * @private
         * @since 2.3.0
         */
        private fun storedValue(hint: String?): JsonObject {
            return buildJsonObject {
                put("set", true)

                if (hint != null) {
                    put("hint", hint)
                }
            }
        }
    }
}
