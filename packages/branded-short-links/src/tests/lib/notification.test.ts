import { describe, expect, it } from 'vitest';

import { buildEventNotification, buildTestNotification } from '../../lib/notification.js';
import { Runner as EmailNotifier } from '../../lib/notifiers/email.js';
import { Runner as NotifierRegistry } from '../../lib/notifiers/registry.js';

import type {
  Tests_Lib_Notification_HttpNotifiers,
  Tests_Lib_Notification_Payload,
} from '../../types/tests/lib/notification.test.d.ts';

const payload: Tests_Lib_Notification_Payload = buildEventNotification('tracker-failed', {
  path: '/docs',
  shortcode: '/docs',
  trackerName: 'analytics',
  trackerType: 'ga4',
  error: 'request failed',
}, Date.parse('2026-11-17T12:00:00.000Z'), 3);

const httpNotifiers: Tests_Lib_Notification_HttpNotifiers = [
  {
    type: 'apprise',
    name: 'apprise',
    url: 'https://notify.example.com/apprise',
    urls: 'discord://look-alike',
  },
  {
    type: 'discord',
    name: 'discord',
    webhook_url: 'https://discord.com/api/webhooks/123/look-alike-token',
  },
  {
    type: 'gotify',
    name: 'gotify',
    url: 'https://gotify.example.com/',
    token: 'gotify-look-alike-token',
  },
  {
    type: 'matrix',
    name: 'matrix',
    homeserver_url: 'https://matrix.example.com/',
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

describe('notification formatting', () => {
  it('builds a versioned operational payload with useful context', () => {
    expect(payload).toMatchObject({
      version: 1,
      app: 'branded-short-links',
      event: 'tracker-failed',
      occurredAt: '2026-11-17T12:00:00.000Z',
      details: {
        path: '/docs',
        shortcode: '/docs',
        trackerName: 'analytics',
        trackerType: 'ga4',
        error: 'request failed',
        suppressed: 3,
      },
    });

    expect(payload['message']).toContain('Event: tracker-failed');

    expect(payload['message']).toContain('Suppressed since the previous notification: 3');

    return;
  });

  it('formats each HTTP notifier for its service', () => {
    expect(NotifierRegistry.createHttp(httpNotifiers[0]!).buildRequest(payload)).toMatchObject({
      url: 'https://notify.example.com/apprise',
      method: 'POST',
    });

    expect(NotifierRegistry.createHttp(httpNotifiers[1]!).buildRequest(payload)).toMatchObject({
      url: 'https://discord.com/api/webhooks/123/look-alike-token',
      method: 'POST',
    });

    expect(NotifierRegistry.createHttp(httpNotifiers[2]!).buildRequest(payload)).toMatchObject({
      url: 'https://gotify.example.com/message',
      method: 'POST',
    });

    expect(NotifierRegistry.createHttp(httpNotifiers[3]!).buildRequest(payload)).toMatchObject({
      url: expect.stringContaining('https://matrix.example.com/_matrix/client/v3/rooms/'),
      method: 'PUT',
    });

    expect(NotifierRegistry.createHttp(httpNotifiers[4]!).buildRequest(payload)).toMatchObject({
      url: 'https://ntfy.example.com',
      method: 'POST',
    });

    expect(NotifierRegistry.createHttp(httpNotifiers[5]!).buildRequest(payload)).toMatchObject({
      url: 'https://notify.example.com/context',
      headers: { Authorization: 'Bearer proxy-look-alike-token' },
    });

    expect(NotifierRegistry.createHttp(httpNotifiers[6]!).buildRequest(payload)).toMatchObject({
      url: 'https://api.pushover.net/1/messages.json',
      method: 'POST',
    });

    expect(NotifierRegistry.createHttp(httpNotifiers[7]!).buildRequest(payload)).toMatchObject({
      url: 'https://hooks.slack.com/services/T000/B000/look-alike-token',
      method: 'POST',
    });

    expect(NotifierRegistry.createHttp(httpNotifiers[8]!).buildRequest(payload)).toMatchObject({
      url: 'https://api.telegram.org/bot123:look-alike-token/sendMessage',
      method: 'POST',
    });

    expect(NotifierRegistry.createHttp(httpNotifiers[9]!).buildRequest(payload)).toMatchObject({
      url: 'https://hooks.example.com/operations',
      headers: { Authorization: 'Bearer webhook-look-alike-token' },
      body: JSON.stringify(payload),
    });

    return;
  });

  it('formats email through the Cloudflare binding shape', () => {
    expect(new EmailNotifier({
      type: 'email',
      name: 'email',
      from: 'alerts@example.com',
      to: 'owner@example.com',
    }).buildMessage(payload)).toEqual({
      from: 'alerts@example.com',
      to: 'owner@example.com',
      subject: payload['title'],
      text: payload['message'],
    });

    return;
  });

  it('names a created access token and its role', () => {
    expect(buildEventNotification('token-created', {
      path: '/__bsl/v2/tokens',
      tokenName: 'tablet',
      tokenRole: 'editor',
    }, Date.parse('2026-12-07T12:00:00.000Z'))).toMatchObject({
      event: 'token-created',
      title: 'Branded Short Links created an access token',
      details: {
        path: '/__bsl/v2/tokens',
        tokenName: 'tablet',
        tokenRole: 'editor',
      },
    });

    expect(buildEventNotification('token-created', {
      path: '/__bsl/v2/tokens',
      tokenName: 'tablet',
      tokenRole: 'editor',
    }, Date.parse('2026-12-07T12:00:00.000Z'))['message']).toContain('Access token tablet (editor) was created');

    return;
  });

  it('builds a versioned test payload', () => {
    expect(buildTestNotification(Date.parse('2026-11-17T12:00:00.000Z'))).toMatchObject({
      version: 1,
      app: 'branded-short-links',
      event: 'test',
      details: {
        path: '/test',
        suppressed: 0,
      },
    });

    return;
  });

  return;
});
