package io.cbnventures.brandedshortlinks.data

/**
 * Demo Deployment.
 *
 * Supplies the offline sample Worker behind "Try the Demo", using the same
 * base domain and eleven links as the Apple app.
 *
 * @since 2.2.0
 */
public object DemoDeployment {
    /**
     * Demo Deployment - Base URL.
     *
     * Uses the reserved example domain so the sample short links can never
     * point at a real deployment.
     *
     * @since 2.2.0
     */
    public const val BASE_URL: String = "https://example.com"

    /**
     * Demo Deployment - Worker Name.
     *
     * Names the sample Worker the way a default deployment would be named,
     * shown nowhere but kept for parity.
     *
     * @since 2.2.0
     */
    public const val WORKER_NAME: String = "branded-short-links"

    /**
     * Demo Deployment - Response.
     *
     * Builds the sample response the store applies in demo mode, shaped
     * exactly like a real Worker answer.
     *
     * @since 2.2.0
     */
    public val response: DeploymentLinksResponse
        get() {
            val deployment = DeploymentSummary(
                name = WORKER_NAME,
                baseUrl = BASE_URL,
                fallbackUrl = BASE_URL,
            )

            return DeploymentLinksResponse(
                apiVersion = DeploymentLinksClient.SUPPORTED_API_VERSION,
                deployment = deployment,
                links = sampleLinks,
            )
        }

    /**
     * Demo Deployment - Sample Links.
     *
     * Lists the eleven sample short links, covering every supported redirect
     * status code at least once.
     *
     * @private
     * @since 2.2.0
     */
    private val sampleLinks: List<DeploymentLink>
        get() = listOf(
            makeLink("/docs", 302, "https://bsl.cbnventures.io/"),
            makeLink("/github", 301, "https://github.com/cbnventures"),
            makeLink("/releases", 307, "https://github.com/cbnventures/branded-short-links/releases"),
            makeLink("/npm", 301, "https://www.npmjs.com/package/branded-short-links"),
            makeLink("/sponsor", 302, "https://github.com/sponsors/cbnventures"),
            makeLink("/donate", 303, "https://www.paypal.com/biz/profile/cbnventures"),
            makeLink("/youtube", 301, "https://www.youtube.com/@cbnventures"),
            makeLink("/linkedin", 308, "https://www.linkedin.com/company/cbnventures/"),
            makeLink("/social/x", 302, "https://x.com/cbnventures"),
            makeLink("/social/instagram", 302, "https://www.instagram.com/cbnventures/"),
            makeLink("/apps/google-play", 307, "https://play.google.com/store/apps/dev?id=6419450160526226105"),
        )

    /**
     * Demo Deployment - Make Link.
     *
     * Builds one sample link whose branded URL joins the demo base domain
     * with the shortcode. The shortcode doubles as its database ID, so demo
     * links can be edited on this device.
     *
     * @param shortcode - Shortcode.
     * @param httpResponse - HTTP response.
     * @param redirectUrl - Redirect URL.
     *
     * @return DeploymentLink
     *
     * @private
     * @since 2.2.0
     */
    private fun makeLink(shortcode: String, httpResponse: Int, redirectUrl: String): DeploymentLink {
        val sampleClicks = DemoEditingService.sampleClicks(
            linkId = shortcode,
            days = ClickRange.SevenDays.days,
            hasClicks = true,
            todayMillis = System.currentTimeMillis(),
        )

        return DeploymentLink(
            shortcode = shortcode,
            httpResponse = httpResponse,
            redirectUrl = redirectUrl,
            brandedUrl = "$BASE_URL$shortcode",
            databaseId = shortcode,
            etag = "demo-etag$shortcode",
            clicks7d = sampleClicks.total,
        )
    }
}
