import type { Shared_PublicHostSettings } from '../shared.d.ts';

/**
 * Lib - Public Host - Get Custom Domain.
 *
 * @since UNRELEASED
 */
export type Lib_PublicHost_GetCustomDomain_Settings = Shared_PublicHostSettings;

export type Lib_PublicHost_GetCustomDomain_Returns = string | undefined;

export type Lib_PublicHost_GetCustomDomain_BaseDomain = string | undefined;

/**
 * Lib - Public Host - Get Public Host.
 *
 * @since UNRELEASED
 */
export type Lib_PublicHost_GetPublicHost_Settings = Shared_PublicHostSettings;

export type Lib_PublicHost_GetPublicHost_Url = string;

export type Lib_PublicHost_GetPublicHost_Returns = string;

/**
 * Lib - Public Host - Get Workers Dev Host.
 *
 * @since UNRELEASED
 */
export type Lib_PublicHost_GetWorkersDevHost_WorkerName = string;

export type Lib_PublicHost_GetWorkersDevHost_Subdomain = string;

export type Lib_PublicHost_GetWorkersDevHost_Returns = string;
