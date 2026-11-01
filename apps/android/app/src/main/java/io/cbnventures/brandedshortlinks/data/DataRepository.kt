package io.cbnventures.brandedshortlinks.data

import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow

/**
 * Data Repository.
 *
 * Defines the starter data source consumed by the generated launch screen.
 *
 * @since 2.1.2
 */
public interface DataRepository {
  /**
   * Data Repository - Data.
   *
   * @since 2.1.2
   */
  public val data: Flow<List<String>>
}

/**
 * Default Data Repository.
 *
 * Supplies starter data until the generated project adopts a real data source.
 *
 * @since 2.1.2
 */
public class DefaultDataRepository : DataRepository {
  /**
   * Default Data Repository - Data.
   *
   * @since 2.1.2
   */
  public override val data: Flow<List<String>> = flow { emit(listOf("Android")) }
}
