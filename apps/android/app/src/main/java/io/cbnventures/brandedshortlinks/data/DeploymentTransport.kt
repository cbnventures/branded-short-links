package io.cbnventures.brandedshortlinks.data

/**
 * Deployment Transport.
 *
 * Abstracts the HTTPS requests the app makes, so tests can answer with
 * canned responses instead of reaching the network.
 *
 * @since 2.2.0
 */
public interface DeploymentTransport {
    /**
     * Deployment Transport - Get.
     *
     * Performs the request with its method and body and returns the raw
     * status, body, and headers, throwing a deployment exception when no
     * HTTP response arrives.
     *
     * @param request - Request.
     *
     * @return TransportResponse
     *
     * @since 2.2.0
     */
    public suspend fun get(request: TransportRequest): TransportResponse
}

/**
 * Transport Request.
 *
 * Describes one GET request to a Worker, built by the links client so every
 * transport sends the same URL and headers.
 *
 * @since 2.2.0
 */
public data class TransportRequest(
    /**
     * Transport Request - URL.
     *
     * Holds the absolute HTTPS address of the app API route being
     * requested.
     *
     * @since 2.2.0
     */
    public val url: String,

    /**
     * Transport Request - Headers.
     *
     * Holds the request headers, including Basic authorization, so the
     * secret is never logged by the data class text form.
     *
     * @since 2.2.0
     */
    public val headers: Map<String, String>,

    /**
     * Transport Request - Method.
     *
     * Holds the HTTP method; v1 only reads, while the v2 app API also
     * creates, changes, and deletes.
     *
     * @since UNRELEASED
     */
    public val method: String = "GET",

    /**
     * Transport Request - Body.
     *
     * Holds the JSON body for a create or change, or null when the request
     * sends none.
     *
     * @since UNRELEASED
     */
    public val body: String? = null,
) {
    /**
     * Transport Request - Path.
     *
     * Gives the URL's path, such as "/__bsl/v2/links", so fakes can answer
     * by route.
     *
     * @since UNRELEASED
     */
    public val path: String
        get() {
            val schemeEnd = this.url.indexOf("://")
            val hostStart = if (schemeEnd == -1) 0 else schemeEnd + 3
            val pathStart = this.url.indexOf("/", hostStart)

            if (pathStart == -1) {
                return "/"
            }

            val queryStart = this.url.indexOf("?", pathStart)

            if (queryStart == -1) {
                return this.url.substring(pathStart)
            }

            return this.url.substring(pathStart, queryStart)
        }

    /**
     * Transport Request - To String.
     *
     * Lists only header names so the authorization value never appears in
     * logs or test failure messages.
     *
     * @return String
     *
     * @since 2.2.0
     */
    public override fun toString(): String {
        return "TransportRequest(method=${this.method}, url=${this.url}, headers=${this.headers.keys})"
    }
}

/**
 * Transport Response.
 *
 * Carries the status code and text body of a finished request back to the
 * links client for decoding.
 *
 * @since 2.2.0
 */
public data class TransportResponse(
    /**
     * Transport Response - Status Code.
     *
     * Holds the HTTP status the Worker answered with, which decides between
     * decoding and an error.
     *
     * @since 2.2.0
     */
    public val statusCode: Int,

    /**
     * Transport Response - Body.
     *
     * Holds the response text, which is empty when the Worker sent no body or
     * it could not be read.
     *
     * @since 2.2.0
     */
    public val body: String,

    /**
     * Transport Response - Headers.
     *
     * Holds the response headers with lowercase names, such as
     * "content-type" and "cf-mitigated", which tell a Cloudflare block page
     * from the Worker's own answer.
     *
     * @since UNRELEASED
     */
    public val headers: Map<String, String> = emptyMap(),
)
