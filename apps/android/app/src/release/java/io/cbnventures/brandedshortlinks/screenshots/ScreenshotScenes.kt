package io.cbnventures.brandedshortlinks.screenshots

import android.content.Intent

/**
 * Screenshot Scenes.
 *
 * Release stand-in for the debug screenshot scenes: it never reads the
 * launch intent and always opens the app normally.
 *
 * @since 2.2.0
 */
public object ScreenshotScenes {
    /**
     * Screenshot Scenes - Resolve.
     *
     * Always returns null, so a release build ignores any scene extra.
     *
     * @param intent - Intent.
     *
     * @return ScreenshotSceneSetup?
     *
     * @since 2.2.0
     */
    @Suppress("UNUSED_PARAMETER")
    public fun resolve(intent: Intent?): ScreenshotSceneSetup? {
        return null
    }
}
