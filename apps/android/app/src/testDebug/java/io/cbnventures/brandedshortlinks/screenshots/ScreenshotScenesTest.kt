package io.cbnventures.brandedshortlinks.screenshots

import io.cbnventures.brandedshortlinks.AccessTokensKey
import io.cbnventures.brandedshortlinks.TrackersKey
import io.cbnventures.brandedshortlinks.billing.StorePurchaseState
import io.cbnventures.brandedshortlinks.data.ClickRange
import io.cbnventures.brandedshortlinks.data.DemoEditingService
import io.cbnventures.brandedshortlinks.data.DeploymentRole
import io.cbnventures.brandedshortlinks.data.TrackerType
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Screenshot Scenes Test.
 *
 * Checks that the debug screenshot scenes open on a verified Database-mode
 * Admin Worker with Full App Access bought, and start on their screens.
 *
 * @since 2.3.0
 */
public class ScreenshotScenesTest {
    /**
     * Screenshot Scenes Test - Unknown scene.
     *
     * No scene name or an unknown one is a normal launch.
     *
     * @since 2.3.0
     */
    @Test
    public fun unknownScene() {
        assertNull(ScreenshotScenes.resolve(sceneName = null))
        assertNull(ScreenshotScenes.resolve(sceneName = "unknown"))
    }

    /**
     * Screenshot Scenes Test - Database-mode admin worker.
     *
     * The main Worker answers the v2 session, so the store verifies
     * Database mode and the Admin role without the demo, and every link
     * keeps its ID for the Clicks card.
     *
     * @since 2.3.0
     */
    @Test
    public fun databaseModeAdminWorker() {
        val setup = ScreenshotScenes.resolve(sceneName = "links")

        assertNotNull(setup)

        val state = setup!!.deploymentStore.state.value

        assertFalse(state.isDemo)
        assertTrue(state.isDatabaseMode)
        assertEquals(DeploymentRole.Admin, state.role)
        assertTrue(state.hasAdminRole)
        assertNull(state.editingNotice)
        assertNull(state.workerUnavailableReason)
        assertTrue(state.links.isNotEmpty())
        assertTrue(state.links.all { link -> link.databaseId != null && link.etag != null })
    }

    /**
     * Screenshot Scenes Test - Fuller trackers and role tokens.
     *
     * The Worker lists GA4, PostHog, Meta, and ntfy trackers and an Admin,
     * Editor, and Viewer token, none named after the demo, while the demo
     * itself keeps its two sample trackers.
     *
     * @since 2.3.0
     */
    @Test
    public fun fullerTrackersAndRoleTokens() {
        runTest {
            val setup = ScreenshotScenes.resolve(sceneName = "trackers")!!
            val deploymentStore = setup.deploymentStore
            val reader = deploymentStore.reader(deploymentStore.state.value.sessionId)

            assertNotNull(reader)

            val trackers = reader!!.trackers()
            val accessTokens = reader.accessTokens()
            val demoTrackers = DemoEditingService().trackers()

            assertEquals(listOf(TrackerType.Ga4, TrackerType.Posthog, TrackerType.Facebook, TrackerType.Ntfy), trackers.map { tracker -> tracker.type })
            assertEquals(listOf(DeploymentRole.Admin, DeploymentRole.Editor, DeploymentRole.Viewer), accessTokens.map { accessToken -> accessToken.role })
            assertEquals(ScreenshotTransport.ACCESS_TOKEN_NAME, accessTokens.first().name)
            assertTrue(accessTokens.none { accessToken -> accessToken.name.contains("demo") || accessToken.name.contains("sample") })
            assertEquals(2, demoTrackers.size)
        }
    }

    /**
     * Screenshot Scenes Test - Clicks on 30 days.
     *
     * The Worker answers the 30-day clicks, and the clicks scene starts on
     * 30 days.
     *
     * @since 2.3.0
     */
    @Test
    public fun clicksOnThirtyDays() {
        runTest {
            val setup = ScreenshotScenes.resolve(sceneName = "linkClicks")!!
            val deploymentStore = setup.deploymentStore
            val reader = deploymentStore.reader(deploymentStore.state.value.sessionId)!!
            val clicks = reader.clicks(ScreenshotScenes.DETAIL_SHORTCODE, ClickRange.ThirtyDays)

            assertEquals(ClickRange.ThirtyDays.days, setup.clickSelection?.rangeDays)
            assertEquals(30, clicks.buckets.size)
            assertTrue(clicks.total > 0)
            assertNull(ScreenshotScenes.resolve(sceneName = "linkDetail")!!.clickSelection)
        }
    }

    /**
     * Screenshot Scenes Test - Opens each scene's screen.
     *
     * Edit Link opens the form on "/github", Trackers and Access Tokens open
     * their screens, and every scene has Full App Access bought.
     *
     * @since 2.3.0
     */
    @Test
    public fun opensEachScreen() {
        runTest {
            val editLinkSetup = ScreenshotScenes.resolve(sceneName = "editLink")!!
            val trackersSetup = ScreenshotScenes.resolve(sceneName = "trackers")!!
            val accessTokensSetup = ScreenshotScenes.resolve(sceneName = "accessTokens")!!
            val purchases = editLinkSetup.billingGateway!!.queryPurchases().purchases

            assertEquals(ScreenshotScenes.DETAIL_SHORTCODE, editLinkSetup.initialEditLinkShortcode)
            assertEquals(TrackersKey, trackersSetup.initialBackStack.last())
            assertEquals(AccessTokensKey, accessTokensSetup.initialBackStack.last())
            assertNull(trackersSetup.initialEditLinkShortcode)
            assertTrue(purchases.all { purchase -> purchase.state == StorePurchaseState.Purchased && purchase.isAcknowledged })
        }
    }
}
