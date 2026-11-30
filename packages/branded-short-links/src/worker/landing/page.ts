import {
  htmlAmpersandPattern,
  htmlDoubleQuotePattern,
  htmlGreaterThanPattern,
  htmlLessThanPattern,
  htmlSingleQuotePattern,
} from '../../lib/regex.js';

import type {
  Worker_Landing_Page_EscapeHtml_Input,
  Worker_Landing_Page_EscapeHtml_Returns,
  Worker_Landing_Page_GithubIcon,
  Worker_Landing_Page_LandingPage_Config,
  Worker_Landing_Page_LandingPage_DebugHtml,
  Worker_Landing_Page_LandingPage_Html,
  Worker_Landing_Page_LandingPage_MaskedJson,
  Worker_Landing_Page_LandingPage_Returns,
  Worker_Landing_Page_LogoIcon,
  Worker_Landing_Page_MaskConfig_Config,
  Worker_Landing_Page_MaskConfig_Returns,
  Worker_Landing_Page_MaskValue_Returns,
  Worker_Landing_Page_MaskValue_Value,
  Worker_Landing_Page_NotFoundPage_Config,
  Worker_Landing_Page_NotFoundPage_DebugHtml,
  Worker_Landing_Page_NotFoundPage_Html,
  Worker_Landing_Page_NotFoundPage_MaskedJson,
  Worker_Landing_Page_NotFoundPage_RequestedLocation,
  Worker_Landing_Page_NotFoundPage_RequestUrl,
  Worker_Landing_Page_NotFoundPage_Returns,
  Worker_Landing_Page_NotFoundPage_SiteHost,
  Worker_Landing_Page_NotFoundPage_SiteOrigin,
  Worker_Landing_Page_RedirectPage_Config,
  Worker_Landing_Page_RedirectPage_DebugHtml,
  Worker_Landing_Page_RedirectPage_Destination,
  Worker_Landing_Page_RedirectPage_DestinationHost,
  Worker_Landing_Page_RedirectPage_DestinationHref,
  Worker_Landing_Page_RedirectPage_DestinationUrl,
  Worker_Landing_Page_RedirectPage_Html,
  Worker_Landing_Page_RedirectPage_MaskedJson,
  Worker_Landing_Page_RedirectPage_Returns,
  Worker_Landing_Page_SharedStyles,
} from '../../types/worker/landing/page.d.ts';

/**
 * Worker - Landing - Page - Shared Styles.
 *
 * Defines the shared card, page-state, action, and debug presentation used by
 * the service, redirect, and not-found responses.
 *
 * @since 2.2.0
 */
const sharedStyles: Worker_Landing_Page_SharedStyles = [
  '  <style>',
  '    :root {',
  '      --background: #141a10;',
  '      --primary: #65a30d;',
  '      --secondary: #d97706;',
  '      --accent: #84cc16;',
  '      --accent-text: #1a2e05;',
  '      --text: #f6f3ff;',
  '      --text-muted: #cfc9e6;',
  '      --text-subtle: #9a93b8;',
  '    }',
  '',
  '    *, *::before, *::after { box-sizing: border-box; }',
  '',
  '    body {',
  '      margin: 0;',
  '      background:',
  '        radial-gradient(circle at 15% 10%, rgba(101, 163, 13, 0.3), transparent 45%),',
  '        radial-gradient(circle at 85% 90%, rgba(217, 119, 6, 0.22), transparent 40%),',
  '        var(--background);',
  '      color: var(--text);',
  '      font-family: system-ui, -apple-system, \'Segoe UI\', sans-serif;',
  '      min-height: 100dvh;',
  '      display: grid;',
  '      place-items: center;',
  '      padding: 1rem;',
  '      -webkit-font-smoothing: antialiased;',
  '    }',
  '',
  '    .card {',
  '      width: 100%;',
  '      max-width: 28rem;',
  '      display: flex;',
  '      flex-direction: column;',
  '      align-items: center;',
  '      text-align: center;',
  '      padding: 2.25rem 1.5rem 1.25rem;',
  '      background: rgba(255, 255, 255, 0.05);',
  '      border: 1px solid rgba(255, 255, 255, 0.12);',
  '      border-radius: 24px;',
  '      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.35);',
  '    }',
  '',
  '    .logo {',
  '      width: 80px;',
  '      height: 80px;',
  '      border-radius: 20px;',
  '      margin-bottom: 1.25rem;',
  '      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.4);',
  '    }',
  '',
  '    h1 {',
  '      margin: 0;',
  '      font-size: 1.75rem;',
  '      line-height: 1.2;',
  '      letter-spacing: -0.4px;',
  '    }',
  '',
  '    .description {',
  '      margin: 0.6rem 0 0;',
  '      color: var(--text-muted);',
  '      font-size: 1rem;',
  '      line-height: 1.5;',
  '      overflow-wrap: anywhere;',
  '    }',
  '',
  '    .status {',
  '      margin-top: 1.1rem;',
  '      display: inline-flex;',
  '      align-items: center;',
  '      gap: 8px;',
  '      padding: 5px 12px;',
  '      border-radius: 999px;',
  '      font-size: 13px;',
  '      font-weight: 600;',
  '      background: rgba(255, 255, 255, 0.08);',
  '      border: 1px solid rgba(255, 255, 255, 0.14);',
  '    }',
  '',
  '    .status-dot {',
  '      width: 8px;',
  '      height: 8px;',
  '      border-radius: 50%;',
  '      background: #34d399;',
  '      box-shadow: 0 0 0 3px rgba(52, 211, 153, 0.25);',
  '    }',
  '',
  '    .status-warning .status-dot {',
  '      background: #fbbf24;',
  '      box-shadow: 0 0 0 3px rgba(251, 191, 36, 0.25);',
  '    }',
  '',
  '    .countdown {',
  '      width: 100%;',
  '      margin-top: 1.25rem;',
  '    }',
  '',
  '    .countdown-text {',
  '      color: #e4def7;',
  '      font-size: 14px;',
  '      line-height: 1.5;',
  '      overflow-wrap: anywhere;',
  '    }',
  '',
  '    .countdown-text strong { color: #ffffff; }',
  '',
  '    .progress {',
  '      height: 4px;',
  '      margin-top: 10px;',
  '      overflow: hidden;',
  '      border-radius: 999px;',
  '      background: rgba(255, 255, 255, 0.12);',
  '    }',
  '',
  '    .progress-fill {',
  '      display: block;',
  '      width: 100%;',
  '      height: 100%;',
  '      border-radius: 999px;',
  '      background: var(--accent);',
  '      transform: scaleX(0);',
  '      transform-origin: left;',
  '      animation: redirect-progress 5s linear forwards;',
  '    }',
  '',
  '    .progress-fill.is-stopped { animation-play-state: paused; }',
  '',
  '    @keyframes redirect-progress {',
  '      to { transform: scaleX(1); }',
  '    }',
  '',
  '    .actions {',
  '      display: flex;',
  '      flex-wrap: wrap;',
  '      gap: 10px;',
  '      justify-content: center;',
  '      margin-top: 1.4rem;',
  '    }',
  '',
  '    .button {',
  '      display: inline-flex;',
  '      align-items: center;',
  '      justify-content: center;',
  '      gap: 8px;',
  '      max-width: 100%;',
  '      padding: 0.65rem 1.25rem;',
  '      border-radius: 999px;',
  '      border: 1px solid transparent;',
  '      font: 600 15px system-ui, -apple-system, sans-serif;',
  '      text-decoration: none;',
  '      cursor: pointer;',
  '    }',
  '',
  '    .button-primary {',
  '      background: var(--accent);',
  '      color: var(--accent-text);',
  '    }',
  '',
  '    .button-ghost {',
  '      background: transparent;',
  '      color: var(--text);',
  '      border-color: rgba(255, 255, 255, 0.22);',
  '    }',
  '',
  '    .button:hover { filter: brightness(1.08); }',
  '',
  '    .button:focus-visible, summary:focus-visible {',
  '      outline: 3px solid var(--secondary);',
  '      outline-offset: 3px;',
  '    }',
  '',
  '    .button svg {',
  '      width: 16px;',
  '      height: 16px;',
  '    }',
  '',
  '    .debug {',
  '      width: 100%;',
  '      margin-top: 1.5rem;',
  '      text-align: left;',
  '      background: rgba(0, 0, 0, 0.2);',
  '      border: 1px solid rgba(255, 255, 255, 0.12);',
  '      border-radius: 12px;',
  '      overflow: hidden;',
  '    }',
  '',
  '    .debug-header {',
  '      cursor: pointer;',
  '      list-style: none;',
  '      display: flex;',
  '      align-items: center;',
  '      gap: 8px;',
  '      padding: 0.75rem 0.875rem;',
  '      color: var(--text-muted);',
  '      font-size: 0.75rem;',
  '      font-weight: 600;',
  '      letter-spacing: 0.05em;',
  '      text-transform: uppercase;',
  '    }',
  '',
  '    .debug-header::-webkit-details-marker { display: none; }',
  '',
  '    .debug-header::before {',
  '      content: \'\';',
  '      width: 5px;',
  '      height: 5px;',
  '      border-right: 1.5px solid currentColor;',
  '      border-bottom: 1.5px solid currentColor;',
  '      transform: rotate(-45deg);',
  '      transition: transform 0.2s ease;',
  '    }',
  '',
  '    .debug[open] .debug-header::before { transform: rotate(45deg); }',
  '',
  '    .debug pre {',
  '      margin: 0;',
  '      padding: 0.875rem;',
  '      border-top: 1px solid rgba(255, 255, 255, 0.12);',
  '      overflow-x: auto;',
  '      font-family: ui-monospace, SFMono-Regular, Consolas, \'Liberation Mono\', Menlo, monospace;',
  '      font-size: 0.6875rem;',
  '      line-height: 1.6;',
  '      color: var(--text-muted);',
  '    }',
  '',
  '    .footer {',
  '      margin-top: 1.6rem;',
  '      color: var(--text-subtle);',
  '      font-size: 12px;',
  '      letter-spacing: 0.2px;',
  '    }',
  '',
  '    @media (max-width: 360px) {',
  '      .card { padding-inline: 1rem; }',
  '      .actions, .button { width: 100%; }',
  '    }',
  '',
  '    @media (prefers-reduced-motion: reduce) {',
  '      .progress-fill {',
  '        animation: none;',
  '        transform: scaleX(1);',
  '      }',
  '    }',
  '  </style>',
].join('\n');

/**
 * Worker - Landing - Page - GitHub Icon.
 *
 * Provides the inline GitHub mark used by the service-page ghost button so the
 * response never needs a remote image request.
 *
 * @since 2.0.0
 */
const githubIcon: Worker_Landing_Page_GithubIcon = '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38v-1.33c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.06-.49.06-.49.8.06 1.23.83 1.23.83.72 1.22 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.19c0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/></svg>';

/**
 * Worker - Landing - Page - Logo Icon.
 *
 * Provides the branded inline logo shared by every HTML state so the Worker
 * response remains self-contained.
 *
 * @since 2.2.0
 */
const logoIcon: Worker_Landing_Page_LogoIcon = [
  '<svg class="logo" role="img" aria-labelledby="logo-title" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">',
  '  <title id="logo-title">Branded Short Links logo</title>',
  '  <defs><path id="logo-corners" d="M295.359575 0h433.28085C831.343384 0 868.585958 10.69351 906.132625 30.773688c37.546667 20.080177 67.01351 49.54702 87.093688 87.093687C1013.30649 155.414042 1024 192.656616 1024 295.359575v433.28085c0 102.702959-10.69351 139.945533-30.773687 177.4922-20.080178 37.546667-49.547021 67.01351-87.093688 87.093688C868.585958 1013.30649 831.343384 1024 728.640425 1024h-433.28085c-102.702959 0-139.945533-10.69351-177.4922-30.773687-37.546667-20.080178-67.01351-49.547021-87.093688-87.093688C10.69351 868.585958 0 831.343384 0 728.640425v-433.28085c0-102.702959 10.69351-139.945533 30.773687-177.4922C50.853865 80.320708 80.320708 50.853865 117.867375 30.773688 155.414042 10.69351 192.656616 0 295.359575 0Z"/></defs>',
  '  <clipPath id="logo-clip"><use href="#logo-corners"/></clipPath>',
  '  <g clip-path="url(#logo-clip)">',
  '    <path fill="#84cc16" d="M0 0h1024v1024H0z"/>',
  '    <g transform="translate(160.459 157.407)" fill="none" stroke="#d3ff90" stroke-width="96.533">',
  '      <polyline points="424.187 438.078 66.596 507.585 160.845 155.545"/>',
  '      <polyline points="283.564 279.554 638.513 197.604 556.601 552.721"/>',
  '    </g>',
  '  </g>',
  '</svg>',
].join('\n');

/**
 * Worker - Landing - Page - Mask Value.
 *
 * Replaces a non-empty string with bullet characters so that sensitive values
 * stay hidden in debug configuration output.
 *
 * @param {Worker_Landing_Page_MaskValue_Value} value - Value.
 *
 * @returns {Worker_Landing_Page_MaskValue_Returns}
 *
 * @since 2.0.0
 */
function maskValue(value: Worker_Landing_Page_MaskValue_Value): Worker_Landing_Page_MaskValue_Returns {
  return (value['length'] > 0) ? '\u2022\u2022\u2022\u2022\u2022\u2022' : '';
}

/**
 * Worker - Landing - Page - Mask Config.
 *
 * Produces a redacted copy of the full configuration object by masking tracker
 * secrets, notifier delivery fields, and link redirect URLs.
 *
 * @param {Worker_Landing_Page_MaskConfig_Config} config - Config.
 *
 * @returns {Worker_Landing_Page_MaskConfig_Returns}
 *
 * @since 2.0.0
 */
function maskConfig(config: Worker_Landing_Page_MaskConfig_Config): Worker_Landing_Page_MaskConfig_Returns {
  return {
    settings: config['settings'],
    links: {
      root_page: config['links']['root_page'],
      ...((config['links']['fallback_url'] !== undefined) ? { fallback_url: maskValue(config['links']['fallback_url']) } : {}),
      items: config['links']['items'].map((item) => ({
        ...item,
        redirect_url: maskValue(item['redirect_url']),
      })),
    },
    trackers: config['trackers'].map((tracker) => {
      if (tracker['type'] === 'ga4') {
        return {
          ...tracker,
          measurement_id: maskValue(tracker['measurement_id']),
          api_secret: maskValue(tracker['api_secret']),
        };
      }

      if (tracker['type'] === 'facebook') {
        return {
          ...tracker,
          pixel_id: maskValue(tracker['pixel_id']),
        };
      }

      if (tracker['type'] === 'ntfy') {
        return {
          ...tracker,
          server: maskValue(tracker['server']),
          token: maskValue(tracker['token']),
        };
      }

      if (tracker['type'] === 'posthog') {
        return {
          ...tracker,
          host: maskValue(tracker['host']),
          api_key: maskValue(tracker['api_key']),
        };
      }

      if (tracker['type'] === 'plain-text') {
        return {
          ...tracker,
          url: maskValue(tracker['url']),
          ...((tracker['token'] !== undefined) ? { token: maskValue(tracker['token']) } : {}),
        };
      }

      if (tracker['type'] === 'ntfy-reverse-proxy') {
        return {
          ...tracker,
          url: maskValue(tracker['url']),
          ...((tracker['token'] !== undefined) ? { token: maskValue(tracker['token']) } : {}),
        };
      }

      return tracker;
    }),
    notifiers: (config['notifiers'] ?? []).map((notifier) => ({
      type: notifier['type'],
      name: notifier['name'],
      events: notifier['events'],
    })),
  };
}

/**
 * Worker - Landing - Page - Escape HTML.
 *
 * Replaces HTML-significant characters with their entity equivalents so
 * arbitrary strings can be safely interpolated into markup.
 *
 * @param {Worker_Landing_Page_EscapeHtml_Input} input - Input.
 *
 * @returns {Worker_Landing_Page_EscapeHtml_Returns}
 *
 * @since 2.0.3
 */
function escapeHtml(input: Worker_Landing_Page_EscapeHtml_Input): Worker_Landing_Page_EscapeHtml_Returns {
  return input
    .replace(new RegExp(htmlAmpersandPattern, 'g'), '&amp;')
    .replace(new RegExp(htmlLessThanPattern, 'g'), '&lt;')
    .replace(new RegExp(htmlGreaterThanPattern, 'g'), '&gt;')
    .replace(new RegExp(htmlDoubleQuotePattern, 'g'), '&quot;')
    .replace(new RegExp(htmlSingleQuotePattern, 'g'), '&#39;');
}

/**
 * Worker - Landing - Page - Landing Page.
 *
 * Builds the service page shown at the root when no fallback destination is
 * configured and the root page remains enabled.
 *
 * @param {Worker_Landing_Page_LandingPage_Config} config - Config.
 *
 * @returns {Worker_Landing_Page_LandingPage_Returns}
 *
 * @since 2.0.0
 */
function landingPage(config: Worker_Landing_Page_LandingPage_Config): Worker_Landing_Page_LandingPage_Returns {
  const maskedJson: Worker_Landing_Page_LandingPage_MaskedJson = JSON.stringify(maskConfig(config), null, 2);

  const debugHtml: Worker_Landing_Page_LandingPage_DebugHtml = (config['settings']['show_response_output'] === true) ? [
    '',
    '    <details class="debug">',
    '      <summary class="debug-header">Config</summary>',
    `      <pre>${escapeHtml(maskedJson)}</pre>`,
    '    </details>',
  ].join('\n') : '';

  const html: Worker_Landing_Page_LandingPage_Html = [
    '<!DOCTYPE html>',
    '<html lang="en">',
    '<head>',
    '  <meta charset="utf-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
    '  <title>Branded Short Links</title>',
    sharedStyles,
    '</head>',
    '<body>',
    '  <main class="card">',
    logoIcon,
    '    <h1>Branded Short Links</h1>',
    '    <p class="description">Custom domain short links with analytics forwarding.</p>',
    '    <span class="status"><span class="status-dot" aria-hidden="true"></span>Operational</span>',
    '    <div class="actions">',
    '      <a class="button button-primary" href="https://bsl.cbnventures.io/" target="_blank" rel="noopener noreferrer">Documentation</a>',
    `      <a class="button button-ghost" href="https://github.com/cbnventures/branded-short-links" target="_blank" rel="noopener noreferrer">${githubIcon} GitHub</a>`,
    `    </div>${debugHtml}`,
    '    <footer class="footer">A CBN Ventures project</footer>',
    '  </main>',
    '</body>',
    '</html>',
  ].join('\n');

  return new Response(html, {
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}

/**
 * Worker - Landing - Page - Redirect Page.
 *
 * Builds a five-second, cancellable redirect page for root visits while
 * retaining a direct destination link when JavaScript is unavailable.
 *
 * @param {Worker_Landing_Page_RedirectPage_Config}      config      - Config.
 * @param {Worker_Landing_Page_RedirectPage_Destination} destination - Destination.
 *
 * @returns {Worker_Landing_Page_RedirectPage_Returns}
 *
 * @since 2.2.0
 */
function redirectPage(config: Worker_Landing_Page_RedirectPage_Config, destination: Worker_Landing_Page_RedirectPage_Destination): Worker_Landing_Page_RedirectPage_Returns {
  const destinationUrl: Worker_Landing_Page_RedirectPage_DestinationUrl = new URL(destination);
  const destinationHost: Worker_Landing_Page_RedirectPage_DestinationHost = escapeHtml(destinationUrl['host']);
  const destinationHref: Worker_Landing_Page_RedirectPage_DestinationHref = escapeHtml(destinationUrl['origin']);
  const maskedJson: Worker_Landing_Page_RedirectPage_MaskedJson = JSON.stringify(maskConfig(config), null, 2);

  const debugHtml: Worker_Landing_Page_RedirectPage_DebugHtml = (config['settings']['show_response_output'] === true) ? [
    '',
    '    <details class="debug">',
    '      <summary class="debug-header">Config</summary>',
    `      <pre>${escapeHtml(maskedJson)}</pre>`,
    '    </details>',
  ].join('\n') : '';

  const html: Worker_Landing_Page_RedirectPage_Html = [
    '<!DOCTYPE html>',
    '<html lang="en">',
    '<head>',
    '  <meta charset="utf-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
    '  <meta name="robots" content="noindex">',
    '  <title>Branded Short Links</title>',
    sharedStyles,
    '</head>',
    '<body>',
    '  <main class="card">',
    logoIcon,
    '    <h1>Branded Short Links</h1>',
    '    <p class="description">Custom domain short links with analytics forwarding.</p>',
    '    <div class="countdown" role="status" aria-live="polite" data-countdown-status>',
    `      <div class="countdown-text">Taking you to <strong>${destinationHost}</strong> in <span data-countdown-seconds>5</span>s</div>`,
    '      <div class="progress" aria-hidden="true"><span class="progress-fill" data-countdown-progress></span></div>',
    '    </div>',
    '    <div class="actions">',
    `      <a class="button button-primary" href="${destinationHref}" data-countdown-destination>Go to ${destinationHost}</a>`,
    '      <button class="button button-ghost" type="button" data-countdown-cancel>Stay here</button>',
    `    </div>${debugHtml}`,
    '    <footer class="footer">A CBN Ventures project</footer>',
    '  </main>',
    '  <script>',
    '    (() => {',
    '      const countdownText = document.querySelector(\'.countdown-text\');',
    '      const seconds = document.querySelector(\'[data-countdown-seconds]\');',
    '      const progress = document.querySelector(\'[data-countdown-progress]\');',
    '      const destination = document.querySelector(\'[data-countdown-destination]\');',
    '      const cancel = document.querySelector(\'[data-countdown-cancel]\');',
    '',
    '      if (',
    '        !(countdownText instanceof HTMLElement)',
    '        || !(seconds instanceof HTMLElement)',
    '        || !(progress instanceof HTMLElement)',
    '        || !(destination instanceof HTMLAnchorElement)',
    '        || !(cancel instanceof HTMLButtonElement)',
    '      ) {',
    '        return;',
    '      }',
    '',
    '      const hostname = window.location.hostname;',
    '      const localHost = hostname === \'localhost\'',
    '        || hostname.endsWith(\'.localhost\')',
    '        || hostname === \'127.0.0.1\'',
    '        || hostname === \'[::1]\'',
    '        || hostname === \'::1\'',
    '        || hostname === \'0.0.0.0\';',
    '',
    '      if (localHost === true) {',
    '        progress.classList.add(\'is-stopped\');',
    '        countdownText.textContent = \'Automatic redirect is disabled on local hosts.\';',
    '',
    '        return;',
    '      }',
    '',
    '      const redirectDelay = 5000;',
    '      const startedAt = Date.now();',
    '',
    '      const intervalId = window.setInterval(() => {',
    '        const elapsed = Date.now() - startedAt;',
    '        const remaining = Math.max(0, Math.ceil((redirectDelay - elapsed) / 1000));',
    '',
    '        seconds.textContent = String(remaining);',
    '      }, 200);',
    '',
    '      const timeoutId = window.setTimeout(() => {',
    '        window.clearInterval(intervalId);',
    '        window.location.assign(destination.href);',
    '      }, redirectDelay);',
    '',
    '      cancel.addEventListener(\'click\', () => {',
    '        window.clearInterval(intervalId);',
    '        window.clearTimeout(timeoutId);',
    '        progress.classList.add(\'is-stopped\');',
    '        countdownText.textContent = \'Redirect cancelled.\';',
    '      });',
    '    })();',
    '  </script>',
    '</body>',
    '</html>',
  ].join('\n');

  return new Response(html, {
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}

/**
 * Worker - Landing - Page - Not Found Page.
 *
 * Builds the branded 404 response for an unknown shortcode when no fallback
 * destination is configured.
 *
 * @param {Worker_Landing_Page_NotFoundPage_Config}     config     - Config.
 * @param {Worker_Landing_Page_NotFoundPage_RequestUrl} requestUrl - Request url.
 *
 * @returns {Worker_Landing_Page_NotFoundPage_Returns}
 *
 * @since 2.0.0
 */
function notFoundPage(config: Worker_Landing_Page_NotFoundPage_Config, requestUrl: Worker_Landing_Page_NotFoundPage_RequestUrl): Worker_Landing_Page_NotFoundPage_Returns {
  const requestedLocation: Worker_Landing_Page_NotFoundPage_RequestedLocation = escapeHtml(`${requestUrl['host']}${requestUrl['pathname']}`);
  const siteOrigin: Worker_Landing_Page_NotFoundPage_SiteOrigin = escapeHtml(requestUrl['origin']);
  const siteHost: Worker_Landing_Page_NotFoundPage_SiteHost = escapeHtml(requestUrl['host']);
  const maskedJson: Worker_Landing_Page_NotFoundPage_MaskedJson = JSON.stringify(maskConfig(config), null, 2);

  const debugHtml: Worker_Landing_Page_NotFoundPage_DebugHtml = (config['settings']['show_response_output'] === true) ? [
    '',
    '    <details class="debug">',
    '      <summary class="debug-header">Config</summary>',
    `      <pre>${escapeHtml(maskedJson)}</pre>`,
    '    </details>',
  ].join('\n') : '';

  const html: Worker_Landing_Page_NotFoundPage_Html = [
    '<!DOCTYPE html>',
    '<html lang="en">',
    '<head>',
    '  <meta charset="utf-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
    '  <title>Link Not Found</title>',
    sharedStyles,
    '</head>',
    '<body>',
    '  <main class="card">',
    logoIcon,
    '    <h1>Link not found</h1>',
    `    <p class="description">${requestedLocation} doesn&#39;t point anywhere. It may have expired or been mistyped.</p>`,
    '    <span class="status status-warning"><span class="status-dot" aria-hidden="true"></span>404</span>',
    '    <div class="actions">',
    `      <a class="button button-primary" href="${siteOrigin}">Go to ${siteHost}</a>`,
    `    </div>${debugHtml}`,
    '    <footer class="footer">A CBN Ventures project</footer>',
    '  </main>',
    '</body>',
    '</html>',
  ].join('\n');

  return new Response(html, {
    status: 404,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}

export {
  landingPage,
  maskConfig,
  maskValue,
  notFoundPage,
  redirectPage,
};
