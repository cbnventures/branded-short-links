package io.cbnventures.brandedshortlinks.data

/**
 * Deployment Transport.
 *
 * Abstracts the single HTTPS GET the app makes, so tests can answer with
 * canned responses instead of reaching the network.
 *
 * @since 2.2.0
 */
public interface DeploymentTransport {
    /**
     * Deployment Transport - Get.
     *
     * Performs the request and returns the raw status and body, throwing a
     * deployment exception when no HTTP response arrives.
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
) {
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
        return "TransportRequest(url=${this.url}, headers=${this.headers.keys})"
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
)
