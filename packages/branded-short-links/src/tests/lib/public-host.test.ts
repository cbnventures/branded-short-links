import { describe, expect, it } from 'vitest';

import {
  getCustomDomain,
  getPublicHost,
  getWorkersDevHost,
} from '../../lib/public-host.js';

/**
 * Tests - Lib - Public Host - Get Custom Domain.
 *
 * @since UNRELEASED
 */
describe('getCustomDomain', () => {
  it('returns the base domain when one is set', () => {
    expect(getCustomDomain({ base_domain: 'go.example.com' })).toBe('go.example.com');

    return;
  });

  it('treats a missing or empty base domain as workers.dev mode', () => {
    expect(getCustomDomain({})).toBeUndefined();

    expect(getCustomDomain({ base_domain: '' })).toBeUndefined();

    expect(getCustomDomain({ base_domain: undefined })).toBeUndefined();

    return;
  });

  return;
});

/**
 * Tests - Lib - Public Host - Get Public Host.
 *
 * @since UNRELEASED
 */
describe('getPublicHost', () => {
  it('uses the base domain even when the request came through another host', () => {
    expect(getPublicHost({ base_domain: 'go.example.com' }, 'https://bsl.acme.workers.dev/github')).toBe('go.example.com');

    return;
  });

  it('uses the host the request reached in workers.dev mode', () => {
    expect(getPublicHost({}, 'https://bsl.acme.workers.dev/__bsl/v2/session')).toBe('bsl.acme.workers.dev');

    expect(getPublicHost({ base_domain: '' }, 'https://bsl.acme.workers.dev/')).toBe('bsl.acme.workers.dev');

    return;
  });

  return;
});

/**
 * Tests - Lib - Public Host - Get Workers Dev Host.
 *
 * @since UNRELEASED
 */
describe('getWorkersDevHost', () => {
  it('joins the worker name and the account subdomain', () => {
    expect(getWorkersDevHost('bsl', 'acme')).toBe('bsl.acme.workers.dev');

    return;
  });

  return;
});
