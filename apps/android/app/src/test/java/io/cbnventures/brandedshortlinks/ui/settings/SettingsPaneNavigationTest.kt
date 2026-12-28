package io.cbnventures.brandedshortlinks.ui.settings

import io.cbnventures.brandedshortlinks.AccessTokensKey
import io.cbnventures.brandedshortlinks.AppearanceKey
import io.cbnventures.brandedshortlinks.LinksKey
import io.cbnventures.brandedshortlinks.SettingsKey
import io.cbnventures.brandedshortlinks.TrackersKey
import io.cbnventures.brandedshortlinks.WorkerDetailsKey
import io.cbnventures.brandedshortlinks.WorkerKey
import io.cbnventures.brandedshortlinks.data.DeploymentAccess
import io.cbnventures.brandedshortlinks.data.DeploymentCredentials
import io.cbnventures.brandedshortlinks.data.DeploymentMode
import io.cbnventures.brandedshortlinks.data.DeploymentRole
import io.cbnventures.brandedshortlinks.data.DeploymentSession
import io.cbnventures.brandedshortlinks.data.DeploymentState
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Settings Pane Navigation Test.
 *
 * Verifies default right-pane selection, top-level detail replacement, nested
 * Back-button visibility, and exiting Settings for two-pane landscape Settings.
 *
 * @since 2.3.1
 */
public class SettingsPaneNavigationTest {
    /**
     * Settings Pane Navigation Test - Sample Worker.
     *
     * @private
     * @since 2.3.1
     */
    private val sampleWorker: DeploymentCredentials = DeploymentCredentials.create(
        deploymentAddress = "go.example.com",
        username = "admin",
        accessKey = "key",
    )

    /**
     * Settings Pane Navigation Test - Picks Worker Details for Database mode and Demo.
     *
     * @since 2.3.1
     */
    @Test
    public fun picksWorkerDetailsForDatabaseModeAndDemo() {
        val databaseState = DeploymentState(
            workers = listOf(this.sampleWorker),
            session = DeploymentSession.Worker(this.sampleWorker),
            access = DeploymentAccess(DeploymentMode.Database, DeploymentRole.Admin, "admin"),
        )
        val demoState = DeploymentState(session = DeploymentSession.Demo)

        assertEquals(WorkerDetailsKey, SettingsPaneNavigation.defaultDetailKey(databaseState))
        assertEquals(WorkerDetailsKey, SettingsPaneNavigation.defaultDetailKey(demoState))
    }

    /**
     * Settings Pane Navigation Test - Picks active Worker for Config mode and Appearance fallback.
     *
     * @since 2.3.1
     */
    @Test
    public fun picksActiveWorkerForConfigModeAndAppearanceFallback() {
        val configState = DeploymentState(
            workers = listOf(this.sampleWorker),
            session = DeploymentSession.Worker(this.sampleWorker),
            access = DeploymentAccess(DeploymentMode.Config, DeploymentRole.Viewer, "admin"),
        )
        val noWorkerState = DeploymentState(session = DeploymentSession.NoWorker)

        assertEquals(WorkerKey(this.sampleWorker.id), SettingsPaneNavigation.defaultDetailKey(configState))
        assertEquals(AppearanceKey, SettingsPaneNavigation.defaultDetailKey(noWorkerState))
    }

    /**
     * Settings Pane Navigation Test - Replaces previous Settings detail entries on top-level selection.
     *
     * @since 2.3.1
     */
    @Test
    public fun replacesPreviousSettingsDetailEntriesOnTopLevelSelection() {
        val backStack = listOf(LinksKey, SettingsKey, WorkerDetailsKey, TrackersKey)
        val updated = SettingsPaneNavigation.replaceDetailEntries(backStack, AppearanceKey)

        assertEquals(listOf(LinksKey, SettingsKey, AppearanceKey), updated)
    }

    /**
     * Settings Pane Navigation Test - Shows detail Back arrow only when nested in two-pane mode.
     *
     * @since 2.3.1
     */
    @Test
    public fun showsDetailBackArrowOnlyWhenNestedInTwoPaneMode() {
        val topLevelDetail = listOf(LinksKey, SettingsKey, WorkerDetailsKey)
        val nestedDetail = listOf(LinksKey, SettingsKey, WorkerDetailsKey, TrackersKey)
        val directTrackersScene = listOf(LinksKey, SettingsKey, TrackersKey)

        assertFalse(SettingsPaneNavigation.showsDetailBackButton(topLevelDetail, usesTwoPaneSettings = true))
        assertTrue(SettingsPaneNavigation.showsDetailBackButton(nestedDetail, usesTwoPaneSettings = true))
        assertFalse(SettingsPaneNavigation.showsDetailBackButton(directTrackersScene, usesTwoPaneSettings = true))
        assertTrue(SettingsPaneNavigation.showsDetailBackButton(topLevelDetail, usesTwoPaneSettings = false))
    }

    /**
     * Settings Pane Navigation Test - Exits Settings cleanly by popping all Settings entries.
     *
     * @since 2.3.1
     */
    @Test
    public fun exitsSettingsCleanlyByPoppingAllSettingsEntries() {
        val backStack = listOf(LinksKey, SettingsKey, WorkerDetailsKey, AccessTokensKey)
        val exited = SettingsPaneNavigation.exitSettingsBackStack(backStack)

        assertEquals(listOf(LinksKey), exited)
    }

    /**
     * Settings Pane Navigation Test - Drilling from detail placeholder preserves parent for Back arrow.
     *
     * Opening Trackers, Access Tokens, or Worker Details from the default right
     * pane pushes the parent key first so detailDepth is 2 and the right-pane
     * Back arrow is shown.
     *
     * @since 2.3.1
     */
    @Test
    public fun drillingFromPlaceholderPreservesParentForBackArrow() {
        val baseStack = listOf(LinksKey, SettingsKey)
        val toTrackers = SettingsPaneNavigation.openNestedFromPlaceholder(baseStack, WorkerDetailsKey, TrackersKey)
        val toTokens = SettingsPaneNavigation.openNestedFromPlaceholder(baseStack, WorkerDetailsKey, AccessTokensKey)
        val workerKey = WorkerKey(this.sampleWorker.id)
        val toWorkerDetails = SettingsPaneNavigation.openNestedFromPlaceholder(baseStack, workerKey, WorkerDetailsKey)

        assertEquals(listOf(LinksKey, SettingsKey, WorkerDetailsKey, TrackersKey), toTrackers)
        assertEquals(listOf(LinksKey, SettingsKey, WorkerDetailsKey, AccessTokensKey), toTokens)
        assertEquals(listOf(LinksKey, SettingsKey, workerKey, WorkerDetailsKey), toWorkerDetails)
        assertTrue(SettingsPaneNavigation.showsDetailBackButton(toTrackers, usesTwoPaneSettings = true))
        assertTrue(SettingsPaneNavigation.showsDetailBackButton(toTokens, usesTwoPaneSettings = true))
        assertTrue(SettingsPaneNavigation.showsDetailBackButton(toWorkerDetails, usesTwoPaneSettings = true))
    }
}
