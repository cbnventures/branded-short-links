import { describe, expect, it } from 'vitest';

import {
  notifierEvents,
  notifierSchema,
} from '../../lib/schema.js';

import type { Tests_Lib_NotifierSchema_ValidNotifiers } from '../../types/tests/lib/notifier-schema.test.d.ts';

const validNotifiers: Tests_Lib_NotifierSchema_ValidNotifiers = [
  {
    type: 'apprise',
    name: 'apprise',
    url: 'https://notify.example.com/apprise',
    urls: 'discord://look-alike',
  },
  {
    type: 'discord',
    name: 'discord',
    webhook_url: 'https://discord.com/api/webhooks/123/example-token',
  },
  {
    type: 'email',
    name: 'email',
    from: 'alerts@example.com',
    to: 'owner@example.com',
  },
  {
    type: 'gotify',
    name: 'gotify',
    url: 'https://gotify.example.com',
    token: 'gotify-look-alike-token',
  },
  {
    type: 'matrix',
    name: 'matrix',
    homeserver_url: 'https://matrix.example.com',
    room_id: '!room:example.com',
    access_token: 'matrix-look-alike-token',
  },
  {
    type: 'ntfy',
    name: 'ntfy',
    server: 'https://ntfy.example.com',
    topic: 'operations',
    token: 'tk_look_alike_token',
  },
  {
    type: 'ntfy-reverse-proxy',
    name: 'reverse-proxy',
    url: 'https://notify.example.com/context',
    token: 'proxy-look-alike-token',
  },
  {
    type: 'pushover',
    name: 'pushover',
    user_key: 'user-look-alike-key',
    app_token: 'app-look-alike-token',
  },
  {
    type: 'slack',
    name: 'slack',
    webhook_url: 'https://hooks.slack.com/services/T000/B000/look-alike-token',
  },
  {
    type: 'telegram',
    name: 'telegram',
    bot_token: '123:look-alike-token',
    chat_id: '-1001234567890',
  },
  {
    type: 'webhook',
    name: 'webhook',
    url: 'https://hooks.example.com/operations',
    token: 'webhook-look-alike-token',
  },
];

describe('notifierSchema', () => {
  it('accepts all supported notifier types', () => {
    expect(validNotifiers.map((notifier) => notifierSchema.parse(notifier)['type'])).toEqual([
      'apprise',
      'discord',
      'email',
      'gotify',
      'matrix',
      'ntfy',
      'ntfy-reverse-proxy',
      'pushover',
      'slack',
      'telegram',
      'webhook',
    ]);

    return;
  });

  it('defaults events to all operational events', () => {
    expect(notifierSchema.parse(validNotifiers[10])['events']).toEqual(notifierEvents);

    return;
  });

  it('preserves an explicit event selection', () => {
    expect(notifierSchema.parse({
      ...validNotifiers[10],
      events: ['tracker-failed'],
    })['events']).toEqual(['tracker-failed']);

    return;
  });

  it('rejects unknown event ids', () => {
    expect(notifierSchema.safeParse({
      ...validNotifiers[10],
      events: ['link-clicked'],
    })['success']).toBe(false);

    return;
  });

  it('enforces provider URL and token rules', () => {
    expect(notifierSchema.safeParse({
      type: 'discord',
      name: 'invalid-discord',
      webhook_url: 'https://example.com/webhook',
    })['success']).toBe(false);

    expect(notifierSchema.safeParse({
      type: 'ntfy',
      name: 'invalid-ntfy',
      server: 'http://ntfy.example.com',
      topic: 'operations',
      token: 'wrong-prefix',
    })['success']).toBe(false);

    expect(notifierSchema.safeParse({
      type: 'slack',
      name: 'invalid-slack',
      webhook_url: 'https://example.com/webhook',
    })['success']).toBe(false);

    return;
  });

  return;
});
