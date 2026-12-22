package io.cbnventures.brandedshortlinks.data

/**
 * Route Transport.
 *
 * Answers each request from a route keyed by method and path, such as
 * "GET /__bsl/v2/session", and records what was sent. A request with no
 * route gets a 500, so a test never reaches the network.
 *
 * @since UNRELEASED
 */
internal class RouteTransport : DeploymentTransport {
    /**
     * Route Transport - Routes.
     *
     * @since UNRELEASED
     */
    public val routes: MutableMap<String, suspend (TransportRequest) -> TransportResponse> = mutableMapOf()

    /**
     * Route Transport - Requests.
     *
     * @since UNRELEASED
     */
    public val requests: MutableList<TransportRequest> = mutableListOf()

    /**
     * Route Transport - Get.
     *
     * @param request - Request.
     *
     * @return TransportResponse
     *
     * @since UNRELEASED
     */
    public override suspend fun get(request: TransportRequest): TransportResponse {
        this.requests.add(request)

        val route = this.routes["${request.method} ${request.path}"]

        if (route == null) {
            return TransportResponse(500, "")
        }

        return route(request)
    }

    /**
     * Route Transport - Answer.
     *
     * Sets a fixed answer for a route.
     *
     * @param route - Route.
     * @param response - Response.
     *
     * @since UNRELEASED
     */
    public fun answer(route: String, response: TransportResponse) {
        this.routes[route] = { _ -> response }
    }

    /**
     * Route Transport - Serve Database Worker.
     *
     * Answers like a v2 Database-mode Worker with the given role.
     *
     * @param role - Role.
     * @param tokenName - Token name.
     *
     * @since UNRELEASED
     */
    public fun serveDatabaseWorker(role: String = "admin", tokenName: String = "phone") {
        this.answer(V1_ROUTE, TransportResponse(200, v1Body(apiV2 = true, mode = "database")))
        this.answer(SESSION_ROUTE, TransportResponse(200, sessionBody(role = role, tokenName = tokenName)))
        this.answer(LINKS_ROUTE, TransportResponse(200, V2_LINKS_BODY))
    }
}

/**
 * Database Mode Test Support - V1 Route.
 *
 * @since UNRELEASED
 */
internal const val V1_ROUTE: String = "GET /__bsl/links"

/**
 * Database Mode Test Support - Session Route.
 *
 * @since UNRELEASED
 */
internal const val SESSION_ROUTE: String = "GET /__bsl/v2/session"

/**
 * Database Mode Test Support - Links Route.
 *
 * @since UNRELEASED
 */
internal const val LINKS_ROUTE: String = "GET /__bsl/v2/links"

/**
 * Database Mode Test Support - V2 Link JSON.
 *
 * @since UNRELEASED
 */
internal const val V2_LINK_JSON: String = """{"id": "lnk_1", "etag": "e1", "shortcode": "/docs", "http_response": 302, "redirect_url": "https://example.com/docs-home", "branded_url": "https://example.com/docs", "clicks_7d": 12}"""

/**
 * Database Mode Test Support - V2 Links Body.
 *
 * @since UNRELEASED
 */
internal const val V2_LINKS_BODY: String = """{"status": "ok", "links": [$V2_LINK_JSON]}"""

/**
 * Database Mode Test Support - V1 Body.
 *
 * Builds a v1 links answer, optionally saying the Worker answers v2.
 *
 * @param apiV2 - API v2.
 * @param mode - Mode.
 *
 * @return String
 *
 * @since UNRELEASED
 */
internal fun v1Body(apiV2: Boolean?, mode: String?): String {
    val apiV2Field = if (apiV2 == null) "" else """, "api_v2": $apiV2"""
    val modeField = if (mode == null) "" else """, "mode": "$mode""""

    return """
        {
          "api_version": 1,
          "deployment": {"name": "sample-worker", "base_url": "https://example.com", "fallback_url": null$apiV2Field$modeField},
          "links": [{"shortcode": "/docs", "http_response": 302, "redirect_url": "https://example.com/docs-home", "branded_url": "https://example.com/docs"}]
        }
    """.trimIndent()
}

/**
 * Database Mode Test Support - Session Body.
 *
 * @param role - Role.
 * @param tokenName - Token name.
 * @param mode - Mode.
 * @param apiVersion - API version.
 *
 * @return String
 *
 * @since UNRELEASED
 */
internal fun sessionBody(role: String = "admin", tokenName: String = "phone", mode: String = "database", apiVersion: Int = 2): String {
    return """{"status": "ok", "api_version": $apiVersion, "mode": "$mode", "role": "$role", "token_name": "$tokenName"}"""
}

/**
 * Database Mode Test Support - Error Response.
 *
 * Builds a v2 error answer.
 *
 * @param statusCode - Status code.
 * @param code - Code.
 * @param reason - Reason.
 *
 * @return TransportResponse
 *
 * @since UNRELEASED
 */
internal fun errorResponse(statusCode: Int, code: String, reason: String? = null): TransportResponse {
    val reasonField = if (reason == null) "" else """, "reason": "$reason""""

    return TransportResponse(statusCode, """{"status": "error", "error": "$code", "message": "Sample message."$reasonField}""")
}

/**
 * Database Mode Test Support - Sample Credentials.
 *
 * @param accessKey - Access key.
 *
 * @return DeploymentCredentials
 *
 * @since UNRELEASED
 */
internal fun sampleCredentials(accessKey: String = "bsl_SampleKeyOne"): DeploymentCredentials {
    return DeploymentCredentials.create(
        deploymentAddress = "example.com",
        username = "phone",
        accessKey = accessKey,
    )
}
