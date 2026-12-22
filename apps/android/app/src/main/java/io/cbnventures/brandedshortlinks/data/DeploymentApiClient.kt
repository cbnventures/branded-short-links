package io.cbnventures.brandedshortlinks.data

import java.net.URLEncoder
import java.nio.charset.StandardCharsets
import kotlinx.serialization.KSerializer
import kotlinx.serialization.SerializationException
import kotlinx.serialization.builtins.ListSerializer
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlinx.serialization.json.intOrNull
import kotlinx.serialization.json.jsonObject

/**
 * Deployment API Client.
 *
 * Talks to a Worker's v2 app API under "/__bsl/v2/", and runs mode
 * detection: the v1 links request first, then the v2 session only when the
 * Worker says it answers v2, so older Workers never see a v2 path.
 *
 * @since UNRELEASED
 */
public class DeploymentApiClient(
    /**
     * Deployment API Client - Credentials.
     *
     * The Worker and the access token every request signs in with.
     *
     * @since UNRELEASED
     */
    public val credentials: DeploymentCredentials,

    /**
     * Deployment API Client - Links Client.
     *
     * Sends the v1 request; its transport also carries every v2 request.
     *
     * @private
     * @since UNRELEASED
     */
    private val linksClient: DeploymentLinksClient,
) : DeploymentEditing {
    /**
     * Deployment API Client - Session.
     *
     * Asks who is signed in, with which role, on a Worker in which mode.
     *
     * @return DeploymentSessionResponse
     *
     * @since UNRELEASED
     */
    public suspend fun session(): DeploymentSessionResponse {
        val request = this.makeRequest(method = "GET", path = listOf("session"))
        val responseBody = this.perform(request, EditedItem.Settings)
        val responseObject = decodeObject(responseBody)
        val apiVersionElement = responseObject["api_version"]
        val apiVersion = if (apiVersionElement is JsonPrimitive) apiVersionElement.intOrNull else null

        if (apiVersion != SUPPORTED_API_VERSION) {
            throw EditingException(EditingIssue.OutdatedWorker)
        }

        return decode(DeploymentSessionResponse.serializer(), responseObject)
    }

    /**
     * Deployment API Client - Load Worker.
     *
     * Runs mode detection. Each successful answer is kept even when a later
     * read fails: a v1 answer of Config mode stays verified when v2 fails; a
     * v2 session (mode and role) stays verified when the v2 links read after
     * it fails, which is marked separately. Only a failed v2 session with no
     * verified mode leaves the access unknown.
     *
     * @return DeploymentWorkerLoad
     *
     * @throws DeploymentException When the v1 request fails, or when v2 says
     *   the key changed or is wrong.
     *
     * @since UNRELEASED
     */
    public suspend fun loadWorker(): DeploymentWorkerLoad {
        val response = this.linksClient.fetchLinks(this.credentials)
        val deployment = response.deployment

        if (deployment.apiV2 != true) {
            if (deployment.mode == DeploymentMode.Database.rawValue) {
                return DeploymentWorkerLoad(response = response, access = null, editingNotice = EditingIssue.OutdatedWorker)
            }

            return DeploymentWorkerLoad(response = response, access = null)
        }

        val session = try {
            this.session()
        } catch (exception: EditingException) {
            val editingIssue = exception.issue

            rethrowCredentialIssue(editingIssue)

            // v1 already verified Config mode: that answer stands.
            if (deployment.mode == DeploymentMode.Config.rawValue) {
                return DeploymentWorkerLoad(response = response, access = null)
            }

            // The links loaded, but the v2 session didn't answer this time
            // (a dropped connection included): the role is unknown, not
            // verified as none, and editing is unreachable.
            return DeploymentWorkerLoad(
                response = response,
                access = null,
                editingNotice = editingIssue,
                unavailableReason = editingIssue,
            )
        }

        val sessionAccess = session.access

        if (sessionAccess == null || sessionAccess.mode != DeploymentMode.Database) {
            return DeploymentWorkerLoad(response = response, access = null)
        }

        return try {
            val databaseLinks = this.links()
            val databaseResponse = response.copy(links = databaseLinks)

            DeploymentWorkerLoad(response = databaseResponse, access = sessionAccess)
        } catch (exception: EditingException) {
            val editingIssue = exception.issue

            rethrowCredentialIssue(editingIssue)

            // The session answered, so its mode and role are verified; only
            // the v2 links are missing, and the v1 ones are shown instead.
            DeploymentWorkerLoad(
                response = response,
                access = sessionAccess,
                editingNotice = editingIssue,
                linksUnavailableReason = editingIssue,
            )
        }
    }

    /**
     * Deployment API Client - Links.
     *
     * Reads GET "/__bsl/v2/links".
     *
     * @return List<DeploymentLink>
     *
     * @since UNRELEASED
     */
    public override suspend fun links(): List<DeploymentLink> {
        val request = this.makeRequest(method = "GET", path = listOf("links"))
        val responseBody = this.perform(request, EditedItem.Link)
        val responseObject = decodeObject(responseBody)

        return decodeField(ListSerializer(DeploymentLink.serializer()), responseObject, "links")
    }

    /**
     * Deployment API Client - Create Link.
     *
     * Sends POST "/__bsl/v2/links".
     *
     * @param draft - Draft.
     *
     * @return DeploymentLink
     *
     * @since UNRELEASED
     */
    public override suspend fun createLink(draft: LinkDraft): DeploymentLink {
        val request = this.makeRequest(method = "POST", path = listOf("links"), body = draft.requestBody)
        val responseBody = this.perform(request, EditedItem.Link)
        val responseObject = decodeObject(responseBody)

        return decodeField(DeploymentLink.serializer(), responseObject, "link")
    }

    /**
     * Deployment API Client - Update Link.
     *
     * Sends PATCH "/__bsl/v2/links/{id}" with If-Match.
     *
     * @param id - ID.
     * @param etag - ETag.
     * @param draft - Draft.
     *
     * @return DeploymentLink
     *
     * @since UNRELEASED
     */
    public override suspend fun updateLink(id: String, etag: String, draft: LinkDraft): DeploymentLink {
        val request = this.makeRequest(method = "PATCH", path = listOf("links", id), etag = etag, body = draft.requestBody)
        val responseBody = this.perform(request, EditedItem.Link)
        val responseObject = decodeObject(responseBody)

        return decodeField(DeploymentLink.serializer(), responseObject, "link")
    }

    /**
     * Deployment API Client - Delete Link.
     *
     * Sends DELETE "/__bsl/v2/links/{id}" with If-Match.
     *
     * @param id - ID.
     * @param etag - ETag.
     *
     * @since UNRELEASED
     */
    public override suspend fun deleteLink(id: String, etag: String) {
        val request = this.makeRequest(method = "DELETE", path = listOf("links", id), etag = etag)

        this.perform(request, EditedItem.Link)
    }

    /**
     * Deployment API Client - Clicks.
     *
     * Reads GET "/__bsl/v2/links/{id}/clicks?days=N".
     *
     * @param linkId - Link ID.
     * @param range - Range.
     *
     * @return LinkClicks
     *
     * @since UNRELEASED
     */
    public override suspend fun clicks(linkId: String, range: ClickRange): LinkClicks {
        val request = this.makeRequest(method = "GET", path = listOf("links", linkId, "clicks"), query = "days=${range.days}")
        val responseBody = this.perform(request, EditedItem.Link)
        val responseObject = decodeObject(responseBody)

        return decode(LinkClicks.serializer(), responseObject)
    }

    /**
     * Deployment API Client - Trackers.
     *
     * Reads GET "/__bsl/v2/trackers".
     *
     * @return List<DeploymentTracker>
     *
     * @since UNRELEASED
     */
    public override suspend fun trackers(): List<DeploymentTracker> {
        val request = this.makeRequest(method = "GET", path = listOf("trackers"))
        val responseBody = this.perform(request, EditedItem.Tracker)
        val responseObject = decodeObject(responseBody)
        val trackersElement = responseObject["trackers"]

        if (trackersElement !is JsonArray) {
            throw EditingException(EditingIssue.UnreadableResponse)
        }

        return try {
            trackersElement.map { trackerElement -> DeploymentTracker.fromJson(trackerElement) }
        } catch (exception: IllegalArgumentException) {
            throw EditingException(EditingIssue.UnreadableResponse)
        }
    }

    /**
     * Deployment API Client - Create Tracker.
     *
     * Sends POST "/__bsl/v2/trackers".
     *
     * @param draft - Draft.
     *
     * @return DeploymentTracker
     *
     * @since UNRELEASED
     */
    public override suspend fun createTracker(draft: TrackerDraft): DeploymentTracker {
        val trimmedName = draft.name.trim()
        val request = this.makeRequest(method = "POST", path = listOf("trackers"), body = draft.requestBody)
        val responseBody = this.perform(request, EditedItem.Tracker, trimmedName)

        return decodeTracker(responseBody)
    }

    /**
     * Deployment API Client - Update Tracker.
     *
     * Sends PATCH "/__bsl/v2/trackers/{id}" with If-Match.
     *
     * @param id - ID.
     * @param etag - ETag.
     * @param draft - Draft.
     *
     * @return DeploymentTracker
     *
     * @since UNRELEASED
     */
    public override suspend fun updateTracker(id: String, etag: String, draft: TrackerDraft): DeploymentTracker {
        val trimmedName = draft.name.trim()
        val request = this.makeRequest(method = "PATCH", path = listOf("trackers", id), etag = etag, body = draft.requestBody)
        val responseBody = this.perform(request, EditedItem.Tracker, trimmedName)

        return decodeTracker(responseBody)
    }

    /**
     * Deployment API Client - Delete Tracker.
     *
     * Sends DELETE "/__bsl/v2/trackers/{id}" with If-Match.
     *
     * @param id - ID.
     * @param etag - ETag.
     *
     * @since UNRELEASED
     */
    public override suspend fun deleteTracker(id: String, etag: String) {
        val request = this.makeRequest(method = "DELETE", path = listOf("trackers", id), etag = etag)

        this.perform(request, EditedItem.Tracker)
    }

    /**
     * Deployment API Client - Access Tokens.
     *
     * Reads GET "/__bsl/v2/tokens".
     *
     * @return List<DeploymentAccessToken>
     *
     * @since UNRELEASED
     */
    public override suspend fun accessTokens(): List<DeploymentAccessToken> {
        val request = this.makeRequest(method = "GET", path = listOf("tokens"))
        val responseBody = this.perform(request, EditedItem.AccessToken)
        val responseObject = decodeObject(responseBody)

        return decodeField(ListSerializer(DeploymentAccessToken.serializer()), responseObject, "tokens")
    }

    /**
     * Deployment API Client - Create Access Token.
     *
     * Sends POST "/__bsl/v2/tokens".
     *
     * @param draft - Draft.
     *
     * @return CreatedAccessToken
     *
     * @since UNRELEASED
     */
    public override suspend fun createAccessToken(draft: AccessTokenDraft): CreatedAccessToken {
        val request = this.makeRequest(method = "POST", path = listOf("tokens"), body = draft.requestBody)
        val responseBody = this.perform(request, EditedItem.AccessToken, draft.normalizedName)
        val responseObject = decodeObject(responseBody)

        return decode(CreatedAccessToken.serializer(), responseObject)
    }

    /**
     * Deployment API Client - Revoke Access Token.
     *
     * Sends DELETE "/__bsl/v2/tokens/{id}" without If-Match. A token that is
     * already gone counts as revoked.
     *
     * @param id - ID.
     *
     * @since UNRELEASED
     */
    public override suspend fun revokeAccessToken(id: String) {
        val request = this.makeRequest(method = "DELETE", path = listOf("tokens", id))

        try {
            this.perform(request, EditedItem.AccessToken)
        } catch (exception: EditingException) {
            if (exception.issue is EditingIssue.Removed) {
                return
            }

            throw exception
        }
    }

    /**
     * Deployment API Client - Settings.
     *
     * Reads GET "/__bsl/v2/settings".
     *
     * @return WorkerSettings
     *
     * @since UNRELEASED
     */
    public override suspend fun settings(): WorkerSettings {
        val request = this.makeRequest(method = "GET", path = listOf("settings"))
        val responseBody = this.perform(request, EditedItem.Settings)
        val responseObject = decodeObject(responseBody)

        return decodeField(WorkerSettings.serializer(), responseObject, "settings")
    }

    /**
     * Deployment API Client - Update Settings.
     *
     * Sends PATCH "/__bsl/v2/settings" with only the changed field.
     *
     * @param change - Change.
     *
     * @return WorkerSettings
     *
     * @since UNRELEASED
     */
    public override suspend fun updateSettings(change: WorkerSettingsChange): WorkerSettings {
        val request = this.makeRequest(method = "PATCH", path = listOf("settings"), body = change.requestBody)
        val responseBody = this.perform(request, EditedItem.Settings)
        val responseObject = decodeObject(responseBody)

        return decodeField(WorkerSettings.serializer(), responseObject, "settings")
    }

    /**
     * Deployment API Client - Make Request.
     *
     * Builds a v2 request: Basic authorization, JSON accepted, a quoted
     * strong ETag in If-Match, and a JSON body when given.
     *
     * @param method - Method.
     * @param path - Path.
     * @param query - Query.
     * @param etag - ETag.
     * @param body - Body.
     *
     * @return TransportRequest
     *
     * @since UNRELEASED
     */
    public fun makeRequest(
        method: String,
        path: List<String>,
        query: String? = null,
        etag: String? = null,
        body: JsonObject? = null,
    ): TransportRequest {
        val encodedPath = path.joinToString(separator = "/") { pathComponent -> encodePathComponent(pathComponent) }
        val endpointUrl = "${this.credentials.deploymentUrl}/__bsl/v2/$encodedPath"
        val requestUrl = if (query == null) endpointUrl else "$endpointUrl?$query"
        val headers = mutableMapOf(
            "Authorization" to this.credentials.authorizationHeaderValue,
            "Accept" to "application/json",
            "Cache-Control" to "no-store",
        )

        if (etag != null) {
            headers["If-Match"] = "\"$etag\""
        }

        if (body != null) {
            headers["Content-Type"] = "application/json"
        }

        val bodyText = if (body == null) null else body.toString()

        return TransportRequest(
            url = requestUrl,
            headers = headers.toMap(),
            method = method,
            body = bodyText,
        )
    }

    /**
     * Deployment API Client - Companion.
     *
     * Holds the supported version and the pure answer mapping, shared with
     * tests.
     *
     * @since UNRELEASED
     */
    public companion object {
        /**
         * Deployment API Client - Supported API Version.
         *
         * The v2 session version this build understands.
         *
         * @since UNRELEASED
         */
        public const val SUPPORTED_API_VERSION: Int = 2

        /**
         * Deployment API Client - JSON.
         *
         * Decodes answers while ignoring unknown keys, so newer Workers can
         * add fields.
         *
         * @private
         * @since UNRELEASED
         */
        private val json: Json = Json {
            ignoreUnknownKeys = true
        }

        /**
         * Deployment API Client - Issue.
         *
         * Maps a failed answer to the issue the app shows, from its status,
         * the machine-readable code in its body, and whether Cloudflare
         * blocked it.
         *
         * @param response - Response.
         * @param item - Item.
         * @param takenName - Taken name.
         *
         * @return EditingIssue
         *
         * @since UNRELEASED
         */
        public fun issue(response: TransportResponse, item: EditedItem, takenName: String = ""): EditingIssue {
            val errorObject = try {
                json.parseToJsonElement(response.body).jsonObject
            } catch (exception: IllegalArgumentException) {
                JsonObject(emptyMap())
            }
            val errorCode = stringField(errorObject, "error")
            val errorReason = stringField(errorObject, "reason")
            val contentType = response.headers["content-type"] ?: ""
            val lowercasedContentType = contentType.lowercase()
            val isMitigated = response.headers.containsKey("cf-mitigated")
            val statusCode = response.statusCode

            return when (statusCode) {
                in 300..399 -> {
                    EditingIssue.UnexpectedStatus(statusCode)
                }

                400 -> {
                    if (errorCode == "reserved_shortcode") EditingIssue.ReservedShortcode else EditingIssue.InvalidRequest
                }

                401 -> {
                    if (errorReason == "key_changed") EditingIssue.KeyChanged else EditingIssue.InvalidCredentials
                }

                403 -> {
                    if (isMitigated || lowercasedContentType.contains("text/html")) EditingIssue.BlockedBySecurityRules else EditingIssue.ForbiddenRole
                }

                404 -> {
                    if (errorCode == "not_found") EditingIssue.Removed(item) else EditingIssue.OutdatedWorker
                }

                405 -> {
                    EditingIssue.OutdatedWorker
                }

                409 -> {
                    conflictIssue(errorCode, errorReason, item, takenName)
                }

                412 -> {
                    EditingIssue.Conflict(item)
                }

                503 -> {
                    serviceUnavailableIssue(errorCode, stringField(errorObject, "resets_at"), statusCode)
                }

                else -> {
                    EditingIssue.UnexpectedStatus(statusCode)
                }
            }
        }

        /**
         * Deployment API Client - Encode Path Component.
         *
         * Percent-encodes one path component, such as an ID, so it can't add
         * path segments or a query.
         *
         * @param pathComponent - Path component.
         *
         * @return String
         *
         * @private
         * @since UNRELEASED
         */
        private fun encodePathComponent(pathComponent: String): String {
            val formEncodedComponent = URLEncoder.encode(pathComponent, StandardCharsets.UTF_8.name())

            return formEncodedComponent.replace("+", "%20")
        }

        /**
         * Deployment API Client - Conflict Issue.
         *
         * Maps a 409 code to its issue.
         *
         * @param code - Code.
         * @param reason - Reason.
         * @param item - Item.
         * @param takenName - Taken name.
         *
         * @return EditingIssue
         *
         * @private
         * @since UNRELEASED
         */
        private fun conflictIssue(code: String, reason: String, item: EditedItem, takenName: String): EditingIssue {
            return when (code) {
                "content_writes_paused" -> {
                    val pausedReason = if (reason.isEmpty()) "restore" else reason

                    EditingIssue.WritesPaused(pausedReason)
                }

                "shortcode_taken" -> {
                    EditingIssue.ShortcodeTaken
                }

                "name_taken" -> {
                    EditingIssue.NameTaken(item, takenName)
                }

                "last_admin" -> {
                    EditingIssue.LastAdmin
                }

                "locked" -> {
                    EditingIssue.Locked
                }

                "config_mode" -> {
                    EditingIssue.ConfigMode
                }

                else -> {
                    EditingIssue.UnexpectedStatus(409)
                }
            }
        }

        /**
         * Deployment API Client - Service Unavailable Issue.
         *
         * Maps a 503 code to its issue; a daily limit carries its reset time,
         * falling back to now when the Worker sent none.
         *
         * @param code - Code.
         * @param resetsAt - Resets at.
         * @param statusCode - Status code.
         *
         * @return EditingIssue
         *
         * @private
         * @since UNRELEASED
         */
        private fun serviceUnavailableIssue(code: String, resetsAt: String, statusCode: Int): EditingIssue {
            return when (code) {
                "daily_limit" -> {
                    val resetsAtMillis = DatabaseModeFormat.isoMillis(resetsAt) ?: System.currentTimeMillis()

                    EditingIssue.DailyLimit(resetsAtMillis)
                }

                "schema_outdated" -> {
                    EditingIssue.OutdatedWorker
                }

                else -> {
                    EditingIssue.UnexpectedStatus(statusCode)
                }
            }
        }

        /**
         * Deployment API Client - String Field.
         *
         * Reads a string field of an error body, or an empty string.
         *
         * @param errorObject - Error object.
         * @param key - Key.
         *
         * @return String
         *
         * @private
         * @since UNRELEASED
         */
        private fun stringField(errorObject: JsonObject, key: String): String {
            val fieldElement = errorObject[key]

            if (fieldElement !is JsonPrimitive) {
                return ""
            }

            return fieldElement.contentOrNull ?: ""
        }

        /**
         * Deployment API Client - Rethrow Credential Issue.
         *
         * A changed or wrong key from v2 fails the whole load, as it does on
         * v1.
         *
         * @param editingIssue - Editing issue.
         *
         * @private
         * @since UNRELEASED
         */
        private fun rethrowCredentialIssue(editingIssue: EditingIssue) {
            if (editingIssue == EditingIssue.KeyChanged) {
                throw DeploymentException(DeploymentIssue.KeyChanged)
            }

            if (editingIssue == EditingIssue.InvalidCredentials) {
                throw DeploymentException(DeploymentIssue.InvalidCredentials)
            }
        }

        /**
         * Deployment API Client - Decode Object.
         *
         * Reads a body as a JSON object, reporting anything else as an
         * unreadable response.
         *
         * @param body - Body.
         *
         * @return JsonObject
         *
         * @private
         * @since UNRELEASED
         */
        private fun decodeObject(body: String): JsonObject {
            return try {
                json.parseToJsonElement(body).jsonObject
            } catch (exception: IllegalArgumentException) {
                throw EditingException(EditingIssue.UnreadableResponse)
            }
        }

        /**
         * Deployment API Client - Decode.
         *
         * Decodes a JSON element, reporting a shape problem as an unreadable
         * response.
         *
         * @param serializer - Serializer.
         * @param element - Element.
         *
         * @return Value
         *
         * @private
         * @since UNRELEASED
         */
        private fun <Value> decode(serializer: KSerializer<Value>, element: JsonElement): Value {
            return try {
                json.decodeFromJsonElement(serializer, element)
            } catch (exception: SerializationException) {
                throw EditingException(EditingIssue.UnreadableResponse)
            } catch (exception: IllegalArgumentException) {
                throw EditingException(EditingIssue.UnreadableResponse)
            }
        }

        /**
         * Deployment API Client - Decode Field.
         *
         * Decodes one field of a JSON object, such as "links".
         *
         * @param serializer - Serializer.
         * @param responseObject - Response object.
         * @param key - Key.
         *
         * @return Value
         *
         * @private
         * @since UNRELEASED
         */
        private fun <Value> decodeField(serializer: KSerializer<Value>, responseObject: JsonObject, key: String): Value {
            val fieldElement = responseObject[key]

            if (fieldElement == null) {
                throw EditingException(EditingIssue.UnreadableResponse)
            }

            return decode(serializer, fieldElement)
        }

        /**
         * Deployment API Client - Decode Tracker.
         *
         * Reads the "tracker" field of a create or change answer.
         *
         * @param body - Body.
         *
         * @return DeploymentTracker
         *
         * @private
         * @since UNRELEASED
         */
        private fun decodeTracker(body: String): DeploymentTracker {
            val responseObject = decodeObject(body)
            val trackerElement = responseObject["tracker"]

            if (trackerElement == null) {
                throw EditingException(EditingIssue.UnreadableResponse)
            }

            return try {
                DeploymentTracker.fromJson(trackerElement)
            } catch (exception: IllegalArgumentException) {
                throw EditingException(EditingIssue.UnreadableResponse)
            }
        }
    }

    /**
     * Deployment API Client - Perform.
     *
     * Sends a request and returns the body of a 2xx answer, or throws the
     * issue the status and body describe.
     *
     * @param request - Request.
     * @param item - Item.
     * @param takenName - Taken name.
     *
     * @return String
     *
     * @private
     * @since UNRELEASED
     */
    private suspend fun perform(request: TransportRequest, item: EditedItem, takenName: String = ""): String {
        val response = try {
            this.linksClient.transport.get(request)
        } catch (exception: DeploymentException) {
            throw EditingException(EditingIssue.fromDeploymentIssue(exception.issue))
        }

        if (response.statusCode in 200..299) {
            return response.body
        }

        throw EditingException(issue(response, item, takenName))
    }
}
