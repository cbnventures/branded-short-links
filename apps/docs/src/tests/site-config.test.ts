import { describe, expect, it } from 'vitest';

import config from '../../docusaurus.config.js';

/**
 * Tests - Site Config - Cookie Gate.
 *
 * Verifies the Nova preset configures the CookieGate banner alongside
 * consent-gated analytics trackers.
 *
 * @since 0.20.0
 */
describe('CookieGate', () => {
  it('configures CookieGate and preserves analytics trackers', () => {
    expect(config['presets']).toEqual([[
      '@cbnventures/docusaurus-preset-nova',
      expect.objectContaining({
        cookieGate: {
          endpoint: 'https://crumbs.cbnventures.io',
          bannerId: 'branded-short-links',
          privacyPolicy: {
            path: 'src/pages/website-privacy.mdx',
            title: 'Website Privacy Addendum',
            lastUpdated: '2026-12-23',
          },
        },
        analytics: {
          googleAnalytics: {
            measurementId: 'G-FE2DHQCWDE',
          },
          metaPixel: {
            pixelId: '1159010423336207',
          },
          clarity: {
            projectId: 'zid2xjzqqo',
          },
        },
      }),
    ]]);

    return;
  });

  return;
});
