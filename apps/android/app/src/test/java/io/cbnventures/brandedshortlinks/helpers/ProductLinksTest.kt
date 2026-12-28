package io.cbnventures.brandedshortlinks.helpers

import org.junit.Assert.assertEquals
import org.junit.Test

/**
 * Product Links Test.
 *
 * Checks the legal page addresses opened from Settings.
 *
 * @since 2.3.1
 */
public class ProductLinksTest {
    /**
     * Product Links Test - Legal URLs.
     *
     * Confirms Terms of Use and Privacy Policy point to the canonical
     * documentation site paths.
     *
     * @since 2.3.1
     */
    @Test
    public fun legalUrls() {
        assertEquals("https://bsl.cbnventures.io/terms/", ProductLinks.TERMS_OF_USE_URL)
        assertEquals("https://bsl.cbnventures.io/privacy/", ProductLinks.PRIVACY_POLICY_URL)
    }
}
