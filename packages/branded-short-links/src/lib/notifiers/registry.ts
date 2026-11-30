import { Runner as AppriseNotifier } from './apprise.js';
import { Runner as DiscordNotifier } from './discord.js';
import { Runner as EmailNotifier } from './email.js';
import { Runner as GotifyNotifier } from './gotify.js';
import { Runner as MatrixNotifier } from './matrix.js';
import { Runner as NtfyReverseProxyNotifier } from './ntfy-reverse-proxy.js';
import { Runner as NtfyNotifier } from './ntfy.js';
import { Runner as PushoverNotifier } from './pushover.js';
import { Runner as SlackNotifier } from './slack.js';
import { Runner as TelegramNotifier } from './telegram.js';
import { Runner as WebhookNotifier } from './webhook.js';

import type {
  Lib_Notifiers_Registry_Runner_Create_Config,
  Lib_Notifiers_Registry_Runner_Create_Returns,
  Lib_Notifiers_Registry_Runner_CreateHttp_Config,
  Lib_Notifiers_Registry_Runner_CreateHttp_Returns,
} from '../../types/lib/notifiers/registry.d.ts';

/**
 * Lib - Notifiers - Registry.
 *
 * Picks the notifier for a config's type. Callers get back the Notifier interface
 * and never see a service's URL, headers, or body.
 *
 * @since 2.2.0
 */
export class Runner {
  /**
   * Lib - Notifiers - Registry - Create.
   *
   * Returns the notifier for any configured service, email included, so
   * the Worker and the CLI only ever call its send method.
   *
   * @param {Lib_Notifiers_Registry_Runner_Create_Config} config - Config.
   *
   * @returns {Lib_Notifiers_Registry_Runner_Create_Returns}
   *
   * @since 2.2.0
   */
  public static create(config: Lib_Notifiers_Registry_Runner_Create_Config): Lib_Notifiers_Registry_Runner_Create_Returns {
    if (config['type'] === 'email') {
      return new EmailNotifier(config);
    }

    return Runner.createHttp(config);
  }

  /**
   * Lib - Notifiers - Registry - Create HTTP.
   *
   * Returns the notifier for a service reached over HTTP, which can also show the
   * request it would send.
   *
   * @param {Lib_Notifiers_Registry_Runner_CreateHttp_Config} config - Config.
   *
   * @returns {Lib_Notifiers_Registry_Runner_CreateHttp_Returns}
   *
   * @since 2.2.0
   */
  public static createHttp(config: Lib_Notifiers_Registry_Runner_CreateHttp_Config): Lib_Notifiers_Registry_Runner_CreateHttp_Returns {
    switch (config['type']) {
      case 'apprise': {
        return new AppriseNotifier(config);
      }

      case 'discord': {
        return new DiscordNotifier(config);
      }

      case 'gotify': {
        return new GotifyNotifier(config);
      }

      case 'matrix': {
        return new MatrixNotifier(config);
      }

      case 'ntfy': {
        return new NtfyNotifier(config);
      }

      case 'ntfy-reverse-proxy': {
        return new NtfyReverseProxyNotifier(config);
      }

      case 'pushover': {
        return new PushoverNotifier(config);
      }

      case 'slack': {
        return new SlackNotifier(config);
      }

      case 'telegram': {
        return new TelegramNotifier(config);
      }

      case 'webhook': {
        return new WebhookNotifier(config);
      }

      default: {
        throw new Error('does not have an HTTP request.');
      }
    }
  }
}
