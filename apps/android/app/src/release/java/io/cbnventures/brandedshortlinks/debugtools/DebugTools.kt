package io.cbnventures.brandedshortlinks.debugtools

/**
 * Debug Tools.
 *
 * Whether this build includes the developer tools. Only the debug source
 * set turns them on, so release code that calls a debug-only setter does
 * nothing.
 *
 * @since UNRELEASED
 */
public object DebugTools {
    /**
     * Debug Tools - Is Available.
     *
     * @since UNRELEASED
     */
    public const val IS_AVAILABLE: Boolean = false
}
