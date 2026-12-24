package io.cbnventures.brandedshortlinks.helpers

import android.content.Context
import android.content.pm.ApplicationInfo
import android.content.pm.PackageInfo
import android.content.pm.PackageManager
import android.os.Build
import androidx.annotation.StringRes
import androidx.compose.runtime.ProvidableCompositionLocal
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.core.content.pm.PackageInfoCompat
import io.cbnventures.brandedshortlinks.R

/**
 * Local Is Screenshot Scene.
 *
 * Whether the app was opened as a screenshot scene, so screens can match
 * what the store screenshots should show.
 *
 * @since 2.3.0
 */
public val LocalIsScreenshotScene: ProvidableCompositionLocal<Boolean> = staticCompositionLocalOf { false }

/**
 * App Version Info.
 *
 * Reads the installed version and build channel for the Versions section in
 * Settings, matching the Apple app's labels.
 *
 * @since 2.2.0
 */
public object AppVersionInfo {
    /**
     * App Version Info - Label.
     *
     * Formats the version as "versionName (versionCode)", falling back to
     * "0.0.0 (0)" if the package cannot be read.
     *
     * @param context - Context.
     *
     * @return String
     *
     * @since 2.2.0
     */
    public fun label(context: Context): String {
        val packageInfo = try {
            readPackageInfo(context)
        } catch (exception: PackageManager.NameNotFoundException) {
            return "0.0.0 (0)"
        }
        val versionName = packageInfo.versionName ?: "0.0.0"
        val versionCode = PackageInfoCompat.getLongVersionCode(packageInfo)

        return "$versionName ($versionCode)"
    }

    /**
     * App Version Info - Channel Label Resource.
     *
     * "Debug" for debuggable builds, otherwise "Release". Screenshot scenes
     * always say "Release", like the Apple app, so store screenshots never
     * show "Debug".
     *
     * @param isDebugBuild - Is debug build.
     * @param isScreenshotScene - Is screenshot scene.
     *
     * @return Int
     *
     * @since 2.3.0
     */
    @StringRes
    public fun channelLabelResource(isDebugBuild: Boolean, isScreenshotScene: Boolean): Int {
        if (isDebugBuild && !isScreenshotScene) {
            return R.string.channel_debug
        }

        return R.string.channel_release
    }

    /**
     * App Version Info - Is Debug Build.
     *
     * Reports whether the installed build is debuggable, which stands in for
     * a BuildConfig flag since that feature is off.
     *
     * @param context - Context.
     *
     * @return Boolean
     *
     * @since 2.2.0
     */
    public fun isDebugBuild(context: Context): Boolean {
        val applicationFlags = context.applicationInfo.flags

        return (applicationFlags and ApplicationInfo.FLAG_DEBUGGABLE) != 0
    }

    /**
     * App Version Info - Read Package Info.
     *
     * Looks up this app's package with the flags API on Android 13 and newer
     * and the older call before that.
     *
     * @param context - Context.
     *
     * @return PackageInfo
     *
     * @private
     * @since 2.2.0
     */
    private fun readPackageInfo(context: Context): PackageInfo {
        val packageManager = context.packageManager
        val packageName = context.packageName

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val packageInfoFlags = PackageManager.PackageInfoFlags.of(0)

            return packageManager.getPackageInfo(packageName, packageInfoFlags)
        }

        @Suppress("DEPRECATION")
        return packageManager.getPackageInfo(packageName, 0)
    }
}
