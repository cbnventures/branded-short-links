package io.cbnventures.brandedshortlinks.data

/**
 * Deployment Session.
 *
 * Describes what the Links screen is showing: nothing yet, the offline demo,
 * or one added Worker.
 *
 * @since 2.2.0
 */
public sealed interface DeploymentSession {
    /**
     * Deployment Session - No Worker.
     *
     * Means no Worker is added and the demo is off, so the app opens on the
     * Add Worker screen.
     *
     * @since 2.2.0
     */
    public data object NoWorker : DeploymentSession

    /**
     * Deployment Session - Demo.
     *
     * Means the sample links are showing and nothing is sent over the
     * network.
     *
     * @since 2.2.0
     */
    public data object Demo : DeploymentSession

    /**
     * Deployment Session - Worker.
     *
     * Means the links of one added Worker are showing, fetched with its saved
     * credentials.
     *
     * @since 2.2.0
     */
    public data class Worker(
        /**
         * Deployment Session - Worker - Credentials.
         *
         * Holds the Worker being shown, used for every refresh while this
         * session lasts.
         *
         * @since 2.2.0
         */
        public val credentials: DeploymentCredentials,
    ) : DeploymentSession
}
