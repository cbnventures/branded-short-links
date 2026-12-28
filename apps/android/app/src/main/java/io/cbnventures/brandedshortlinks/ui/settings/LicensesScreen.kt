package io.cbnventures.brandedshortlinks.ui.settings

import androidx.annotation.StringRes
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import io.cbnventures.brandedshortlinks.R
import io.cbnventures.brandedshortlinks.helpers.ExternalActions
import io.cbnventures.brandedshortlinks.helpers.ProductLinks
import io.cbnventures.brandedshortlinks.ui.common.SectionGroup
import io.cbnventures.brandedshortlinks.ui.common.SectionRow

/**
 * Licenses Screen.
 *
 * Credits the third-party libraries the app ships with their copyright
 * holders and license; tapping a row opens the license text.
 *
 * @param onBack - On back.
 *
 * @since 2.2.0
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LicensesScreen(onBack: () -> Unit, showBackButton: Boolean = true) {
    val context = LocalContext.current
    val licenseName = stringResource(R.string.license_apache_2)

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Text(text = stringResource(R.string.licenses_title))
                },
                navigationIcon = {
                    if (showBackButton) {
                        IconButton(onClick = onBack) {
                            Icon(
                                painter = painterResource(R.drawable.ic_arrow_back),
                                contentDescription = stringResource(R.string.action_back),
                            )
                        }
                    }
                },
            )
        },
    ) { innerPadding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(innerPadding),
            contentAlignment = Alignment.TopCenter,
        ) {
            Column(
                modifier = Modifier
                    .widthIn(max = 640.dp)
                    .fillMaxWidth()
                    .padding(vertical = 8.dp),
            ) {
                SectionGroup(footer = stringResource(R.string.licenses_footer)) {
                    for (library in shippedLibraries) {
                        val libraryHolder = stringResource(library.holder)
                        val librarySupporting = stringResource(R.string.license_supporting, libraryHolder, licenseName)

                        SectionRow(
                            headline = stringResource(library.name),
                            supporting = librarySupporting,
                            onClick = { ExternalActions.openUrl(context, ProductLinks.APACHE_LICENSE_URL) },
                        )
                    }
                }
            }
        }
    }
}

/**
 * Shipped Library.
 *
 * Pairs a library's display name with its copyright holder, both kept in
 * the string resources.
 *
 * @private
 * @since 2.2.0
 */
private data class ShippedLibrary(
    /**
     * Shipped Library - Name.
     *
     * Points at the library's display name, such as "Jetpack Compose".
     *
     * @private
     * @since 2.2.0
     */
    @param:StringRes
    public val name: Int,

    /**
     * Shipped Library - Holder.
     *
     * Points at the copyright holder named in the library's license notice.
     *
     * @private
     * @since 2.2.0
     */
    @param:StringRes
    public val holder: Int,
)

/**
 * Shipped Libraries.
 *
 * Lists every third-party library in the release APK; all of them use the
 * Apache License 2.0.
 *
 * @private
 * @since 2.2.0
 */
private val shippedLibraries: List<ShippedLibrary> = listOf(
    ShippedLibrary(R.string.library_androidx_activity, R.string.license_holder_android),
    ShippedLibrary(R.string.library_androidx_core, R.string.license_holder_android),
    ShippedLibrary(R.string.library_androidx_lifecycle, R.string.license_holder_android),
    ShippedLibrary(R.string.library_androidx_navigation3, R.string.license_holder_android),
    ShippedLibrary(R.string.library_jetpack_compose, R.string.license_holder_android),
    ShippedLibrary(R.string.library_kotlin_stdlib, R.string.license_holder_kotlin),
    ShippedLibrary(R.string.library_kotlinx_coroutines, R.string.license_holder_jetbrains),
    ShippedLibrary(R.string.library_kotlinx_serialization, R.string.license_holder_jetbrains),
    ShippedLibrary(R.string.library_zxing, R.string.license_holder_zxing),
)
