package io.cbnventures.brandedshortlinks.debugtools

/**
 * Debug Tools.
 *
 * Whether this build includes the developer tools. Only the debug source
 * set turns them on, so release code that calls a debug-only setter does
 * nothing.
 *
 * @since 2.3.0
 */
public object DebugTools {
    /**
     * Debug Tools - Is Available.
     *
     * @since 2.3.0
     */
    public const val IS_AVAILABLE: Boolean = false
}
