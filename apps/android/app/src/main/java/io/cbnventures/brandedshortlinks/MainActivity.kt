package io.cbnventures.brandedshortlinks

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.ui.Modifier
import io.cbnventures.brandedshortlinks.theme.AndroidTheme

/**
 * Main Activity.
 *
 * Hosts the generated Compose application.
 *
 * @since 2.1.2
 */
public class MainActivity : ComponentActivity() {
    /**
     * Main Activity - On Create.
     *
     * @param savedInstanceState - Saved instance state.
     *
     * @since 2.1.2
     */
    public override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        enableEdgeToEdge()
        setContent {
            AndroidTheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background,
                ) {
                    MainNavigation()
                }
            }
        }
    }
}
