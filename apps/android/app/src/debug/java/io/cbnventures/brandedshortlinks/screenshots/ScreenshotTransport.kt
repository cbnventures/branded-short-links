package io.cbnventures.brandedshortlinks.screenshots

import io.cbnventures.brandedshortlinks.data.DemoDeployment
import io.cbnventures.brandedshortlinks.data.DeploymentCredentials
import io.cbnventures.brandedshortlinks.data.DeploymentLinksResponse
import io.cbnventures.brandedshortlinks.data.DeploymentTransport
import io.cbnventures.brandedshortlinks.data.TransportRequest
import io.cbnventures.brandedshortlinks.data.TransportResponse
import kotlinx.serialization.json.Json

/**
 * Screenshot Transport.
 *
 * Answers a screenshot scene's link requests with the demo sample links,
 * re-based onto the requested fake Worker, without reaching the network.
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
) : DeploymentTransport {
    /**
     * Screenshot Transport - Get.
     *
     * Returns the sample links for the Worker the request is for, or a 404
     * for any other address.
     *
     * @param request - Request.
     *
     * @return TransportResponse
     *
     * @since 2.2.0
     */
    public override suspend fun get(request: TransportRequest): TransportResponse {
        val worker = this.workers.find { worker -> worker.linksEndpointUrl == request.url }

        if (worker == null) {
            return TransportResponse(statusCode = 404, body = "")
        }

        val response = responseFor(worker)
        val body = json.encodeToString(DeploymentLinksResponse.serializer(), response)

        return TransportResponse(statusCode = 200, body = body)
    }

    /**
     * Screenshot Transport - Companion.
     *
     * Holds the encoder and the pure response builder.
     *
     * @since 2.2.0
     */
    public companion object {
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
         * URL onto the given Worker's address.
         *
         * @param worker - Worker.
         *
         * @return DeploymentLinksResponse
         *
         * @since 2.2.0
         */
        public fun responseFor(worker: DeploymentCredentials): DeploymentLinksResponse {
            val demoResponse = DemoDeployment.response
            val workerUrl = worker.deploymentUrl
            val deployment = demoResponse.deployment.copy(
                baseUrl = workerUrl,
                fallbackUrl = workerUrl,
            )
            val links = demoResponse.links.map { link ->
                val linkShortcode = link.shortcode

                link.copy(brandedUrl = "$workerUrl$linkShortcode")
            }

            return demoResponse.copy(
                deployment = deployment,
                links = links,
            )
        }
    }
}
