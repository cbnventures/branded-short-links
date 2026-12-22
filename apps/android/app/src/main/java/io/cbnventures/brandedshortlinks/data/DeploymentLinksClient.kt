package io.cbnventures.brandedshortlinks.data

import kotlinx.serialization.json.Json
import kotlinx.serialization.json.int
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive

/**
 * Deployment Links Client.
 *
 * Fetches a Worker's links through the app API and maps every status code to
 * either decoded links or a deployment issue, like the Apple service.
 *
 * @since 2.2.0
 */
public class DeploymentLinksClient(
    /**
     * Deployment Links Client - Transport.
     *
     * Sends the request; production uses HttpURLConnection while tests pass
     * a fake that never touches the network. The v2 client sends through the
     * same transport.
     *
     * @since 2.2.0
     */
    public val transport: DeploymentTransport,
) {
    /**
     * Deployment Links Client - Fetch Links.
     *
     * Requests the links for one Worker and decodes the answer, throwing a
     * deployment exception for every failure case.
     *
     * @param credentials - Credentials.
     *
     * @return DeploymentLinksResponse
     *
     * @since 2.2.0
     */
    public suspend fun fetchLinks(credentials: DeploymentCredentials): DeploymentLinksResponse {
        val request = makeRequest(credentials)
        val response = this.transport.get(request)

        return decodeResponse(response.body, response.statusCode)
    }

    /**
     * Deployment Links Client - Companion.
     *
     * Holds the request builder and decoder as pure functions, so tests can
     * check them without a transport.
     *
     * @since 2.2.0
     */
    public companion object {
        /**
         * Deployment Links Client - Supported API Version.
         *
         * Names the only app API version this build understands; any other
         * version asks the person to update the app.
         *
         * @since 2.2.0
         */
        public const val SUPPORTED_API_VERSION: Int = 1

        /**
         * Deployment Links Client - JSON.
         *
         * Decodes responses while ignoring unknown keys, so newer Workers can
         * add fields without breaking older apps.
         *
         * @private
         * @since 2.2.0
         */
        private val json: Json = Json {
            ignoreUnknownKeys = true
        }

        /**
         * Deployment Links Client - Make Request.
         *
         * Builds the GET request with Basic authorization and a JSON Accept
         * header for the Worker's links route.
         *
         * @param credentials - Credentials.
         *
         * @return TransportRequest
         *
         * @since 2.2.0
         */
        public fun makeRequest(credentials: DeploymentCredentials): TransportRequest {
            val headers = mapOf(
                "Authorization" to credentials.authorizationHeaderValue,
                "Accept" to "application/json",
            )

            return TransportRequest(
                url = credentials.linksEndpointUrl,
                headers = headers,
            )
        }

        /**
         * Deployment Links Client - Decode Response.
         *
         * Maps redirects, 401, 404, and other failures to issues, then checks
         * the API version before decoding the full document.
         *
         * @param body - Body.
         * @param statusCode - Status code.
         *
         * @return DeploymentLinksResponse
         *
         * @since 2.2.0
         */
        public fun decodeResponse(body: String, statusCode: Int): DeploymentLinksResponse {
            when (statusCode) {
                in 200..299 -> {
                    // Successful responses continue to decoding below.
                }

                in 300..399 -> {
                    throw DeploymentException(DeploymentIssue.Redirected(statusCode))
                }

                401 -> {
                    if (readReason(body) == "key_changed") {
                        throw DeploymentException(DeploymentIssue.KeyChanged)
                    }

                    throw DeploymentException(DeploymentIssue.InvalidCredentials)
                }

                404 -> {
                    throw DeploymentException(DeploymentIssue.AppAccessUnavailable)
                }

                else -> {
                    throw DeploymentException(DeploymentIssue.UnexpectedStatus(statusCode))
                }
            }

            val apiVersion = readApiVersion(body)

            if (apiVersion != SUPPORTED_API_VERSION) {
                throw DeploymentException(DeploymentIssue.UnsupportedApiVersion(apiVersion))
            }

            return try {
                json.decodeFromString(DeploymentLinksResponse.serializer(), body)
            } catch (exception: IllegalArgumentException) {
                throw DeploymentException(DeploymentIssue.UnreadableResponse)
            }
        }

        /**
         * Deployment Links Client - Read Reason.
         *
         * Reads the "reason" field of an error body, such as "key_changed",
         * or an empty string when the body has none or isn't JSON.
         *
         * @param body - Body.
         *
         * @return String
         *
         * @since UNRELEASED
         */
        public fun readReason(body: String): String {
            return try {
                val bodyElement = json.parseToJsonElement(body)
                val bodyObject = bodyElement.jsonObject
                val reasonElement = bodyObject["reason"]

                if (reasonElement == null) {
                    ""
                } else {
                    reasonElement.jsonPrimitive.content
                }
            } catch (exception: IllegalArgumentException) {
                ""
            }
        }

        /**
         * Deployment Links Client - Read API Version.
         *
         * Reads only the "api_version" field first, so a newer document shape
         * reports a version problem instead of an unreadable one.
         *
         * @param body - Body.
         *
         * @return Int
         *
         * @private
         * @since 2.2.0
         */
        private fun readApiVersion(body: String): Int {
            try {
                val bodyElement = json.parseToJsonElement(body)
                val bodyObject = bodyElement.jsonObject
                val apiVersionElement = bodyObject["api_version"]

                if (apiVersionElement == null) {
                    throw DeploymentException(DeploymentIssue.UnreadableResponse)
                }

                return apiVersionElement.jsonPrimitive.int
            } catch (exception: IllegalArgumentException) {
                throw DeploymentException(DeploymentIssue.UnreadableResponse)
            }
        }
    }
}
