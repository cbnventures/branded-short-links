import type {
  Lib_PublicHost_GetCustomDomain_BaseDomain,
  Lib_PublicHost_GetCustomDomain_Returns,
  Lib_PublicHost_GetCustomDomain_Settings,
  Lib_PublicHost_GetPublicHost_Returns,
  Lib_PublicHost_GetPublicHost_Settings,
  Lib_PublicHost_GetPublicHost_Url,
  Lib_PublicHost_GetWorkersDevHost_Returns,
  Lib_PublicHost_GetWorkersDevHost_Subdomain,
  Lib_PublicHost_GetWorkersDevHost_WorkerName,
} from '../types/lib/public-host.d.ts';

/**
 * Lib - Public Host - Get Custom Domain.
 *
 * The custom domain the Worker answers on, or undefined in workers.dev mode, where
 * settings.base_domain is missing or empty.
 *
 * @param {Lib_PublicHost_GetCustomDomain_Settings} settings - Settings.
 *
 * @returns {Lib_PublicHost_GetCustomDomain_Returns}
 *
 * @since UNRELEASED
 */
function getCustomDomain(settings: Lib_PublicHost_GetCustomDomain_Settings): Lib_PublicHost_GetCustomDomain_Returns {
  const baseDomain: Lib_PublicHost_GetCustomDomain_BaseDomain = settings['base_domain'];

  return (baseDomain === undefined || baseDomain === '') ? undefined : baseDomain;
}

/**
 * Lib - Public Host - Get Public Host.
 *
 * The host every short link and app address uses inside the Worker: the custom
 * domain when one is set, else the workers.dev host the request reached.
 *
 * @param {Lib_PublicHost_GetPublicHost_Settings} settings - Settings.
 * @param {Lib_PublicHost_GetPublicHost_Url}      url      - Url.
 *
 * @returns {Lib_PublicHost_GetPublicHost_Returns}
 *
 * @since UNRELEASED
 */
function getPublicHost(settings: Lib_PublicHost_GetPublicHost_Settings, url: Lib_PublicHost_GetPublicHost_Url): Lib_PublicHost_GetPublicHost_Returns {
  return getCustomDomain(settings) ?? new URL(url)['host'];
}

/**
 * Lib - Public Host - Get Workers Dev Host.
 *
 * The workers.dev host Cloudflare gives a Worker: its name, then the account's
 * workers.dev subdomain.
 *
 * @param {Lib_PublicHost_GetWorkersDevHost_WorkerName} workerName - Worker name.
 * @param {Lib_PublicHost_GetWorkersDevHost_Subdomain}  subdomain  - Subdomain.
 *
 * @returns {Lib_PublicHost_GetWorkersDevHost_Returns}
 *
 * @since UNRELEASED
 */
function getWorkersDevHost(workerName: Lib_PublicHost_GetWorkersDevHost_WorkerName, subdomain: Lib_PublicHost_GetWorkersDevHost_Subdomain): Lib_PublicHost_GetWorkersDevHost_Returns {
  return `${workerName}.${subdomain}.workers.dev`;
}

export {
  getCustomDomain,
  getPublicHost,
  getWorkersDevHost,
};
