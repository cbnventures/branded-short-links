import type { Shared_HttpNotifier, Shared_Notifier } from '../../shared.d.ts';
import type { Lib_Schema_EmailNotifierConfig, Lib_Schema_NotifierConfig } from '../schema.d.ts';

/**
 * Lib - Notifiers - Registry - Runner - Create.
 *
 * @since 2.2.0
 */
export type Lib_Notifiers_Registry_Runner_Create_Config = Lib_Schema_NotifierConfig;

export type Lib_Notifiers_Registry_Runner_Create_Returns = Shared_Notifier;

/**
 * Lib - Notifiers - Registry - Runner - Create HTTP.
 *
 * @since 2.2.0
 */
export type Lib_Notifiers_Registry_Runner_CreateHttp_Config = Exclude<Lib_Schema_NotifierConfig, Lib_Schema_EmailNotifierConfig>;

export type Lib_Notifiers_Registry_Runner_CreateHttp_Returns = Shared_HttpNotifier;
