package io.cbnventures.brandedshortlinks.ui.main

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import io.cbnventures.brandedshortlinks.data.DataRepository
import io.cbnventures.brandedshortlinks.ui.main.MainScreenUiState.Success
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn

/**
 * Main Screen View Model.
 *
 * @param dataRepository - Data repository.
 *
 * @since 2.1.2
 */
public class MainScreenViewModel(dataRepository: DataRepository) : ViewModel() {
  /**
   * Main Screen View Model - UI State.
   *
   * @since 2.1.2
   */
  public val uiState: StateFlow<MainScreenUiState> =
    dataRepository.data
      .map<List<String>, MainScreenUiState>(::Success)
      .catch { emit(MainScreenUiState.Error(it)) }
      .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), MainScreenUiState.Loading)
}

/**
 * Main Screen UI State.
 *
 * @since 2.1.2
 */
public sealed interface MainScreenUiState {
  /**
   * Main Screen UI State - Loading.
   *
   * @since 2.1.2
   */
  public object Loading : MainScreenUiState

  /**
   * Main Screen UI State - Error.
   *
   * @param throwable - Throwable.
   *
   * @since 2.1.2
   */
  public data class Error(public val throwable: Throwable) : MainScreenUiState

  /**
   * Main Screen UI State - Success.
   *
   * @param data - Data.
   *
   * @since 2.1.2
   */
  public data class Success(public val data: List<String>) : MainScreenUiState
}
