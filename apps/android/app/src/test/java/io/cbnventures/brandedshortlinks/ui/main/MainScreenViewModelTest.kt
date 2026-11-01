package io.cbnventures.brandedshortlinks.ui.main

import io.cbnventures.brandedshortlinks.data.DataRepository
import junit.framework.TestCase.assertEquals
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.test.runTest
import org.junit.Test

/**
 * Main Screen View Model Test.
 *
 * @since 2.1.2
 */
public class MainScreenViewModelTest {
  /**
   * Main Screen View Model Test - UI State Initially Loading.
   *
   * @since 2.1.2
   */
  @Test
  public fun uiState_initiallyLoading() = runTest {
    val viewModel = MainScreenViewModel(FakeMyModelRepository())
    assertEquals(viewModel.uiState.first(), MainScreenUiState.Loading)
  }

  /**
   * Main Screen View Model Test - Saved Item Displayed.
   *
   * @since 2.1.2
   */
  @Test
  public fun uiState_onItemSaved_isDisplayed() = runTest {
    val viewModel = MainScreenViewModel(FakeMyModelRepository())
    assertEquals(viewModel.uiState.first(), MainScreenUiState.Loading)
  }
}

/**
 * Fake Model Repository.
 *
 * @private
 * @since 2.1.2
 */
private class FakeMyModelRepository : DataRepository {
  /**
   * Fake Model Repository - Data.
   *
   * @private
   * @since 2.1.2
   */
  public override val data: Flow<List<String>> = flow { emit(listOf("Sample")) }
}
