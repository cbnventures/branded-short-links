package io.cbnventures.brandedshortlinks.helpers

/**
 * Product Links.
 *
 * Collects the documentation and legal addresses the app opens in the
 * browser, matching the Apple app's ProductLinks.
 *
 * @since 2.2.0
 */
public object ProductLinks {
    /**
     * Product Links - Documentation URL.
     *
     * Opens the Branded Short Links documentation home from the Help section
     * in Settings.
     *
     * @since 2.2.0
     */
    public const val DOCUMENTATION_URL: String = "https://bsl.cbnventures.io/"

    /**
     * Product Links - App Access Guide URL.
     *
     * Opens the guide that explains turning on app access, linked from the
     * Add Worker screen.
     *
     * @since 2.2.0
     */
    public const val APP_ACCESS_GUIDE_URL: String = "https://bsl.cbnventures.io/docs/configuration/settings#app-access"

    /**
     * Product Links - Database Mode Guide URL.
     *
     * Deployment docs page that explains how to turn on Database mode,
     * linked from the "Editing Needs Database Mode" note.
     *
     * @since UNRELEASED
     */
    public const val DATABASE_MODE_GUIDE_URL: String = "https://bsl.cbnventures.io/docs/deployment/database-mode/"

    /**
     * Product Links - Terms Of Use URL.
     *
     * Opens the terms of use from the Legal section in Settings.
     *
     * @since 2.2.0
     */
    public const val TERMS_OF_USE_URL: String = "https://bsl.cbnventures.io/terms-of-use/"

    /**
     * Product Links - Privacy Policy URL.
     *
     * Opens the privacy policy from the Legal section in Settings.
     *
     * @since 2.2.0
     */
    public const val PRIVACY_POLICY_URL: String = "https://bsl.cbnventures.io/privacy-policy/"

    /**
     * Product Links - Apache License URL.
     *
     * Opens the full Apache License 2.0 text that covers every library on
     * the Open Source Licenses screen.
     *
     * @since 2.2.0
     */
    public const val APACHE_LICENSE_URL: String = "https://www.apache.org/licenses/LICENSE-2.0"
}
