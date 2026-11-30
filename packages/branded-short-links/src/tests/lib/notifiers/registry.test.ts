import {
  afterEach, describe, expect, it, vi,
} from 'vitest';

import { buildTestNotification } from '../../../lib/notification.js';
import { Runner as EmailNotifier } from '../../../lib/notifiers/email.js';
import { Runner as NotifierRegistry } from '../../../lib/notifiers/registry.js';
import { Runner as WebhookNotifier } from '../../../lib/notifiers/webhook.js';

import type {
  Tests_Lib_Notifiers_Registry_Payload,
  Tests_Lib_Notifiers_Registry_Registry_PicksTheNotifierForTheConfigType_Notifier,
  Tests_Lib_Notifiers_Registry_Registry_ReportsHttpDeliveryFailuresWithoutSecrets_Notifier,
  Tests_Lib_Notifiers_Registry_Registry_SendsEmailOnlyThroughTheBinding_Notifier,
  Tests_Lib_Notifiers_Registry_Registry_SendsEmailOnlyThroughTheBinding_Sender,
  Tests_Lib_Notifiers_Registry_Registry_SendsOverHttpWithTheAbortSignal_Controller,
  Tests_Lib_Notifiers_Registry_Registry_SendsOverHttpWithTheAbortSignal_FetchSpy,
} from '../../../types/tests/lib/notifiers/registry.test.d.ts';

const payload: Tests_Lib_Notifiers_Registry_Payload = buildTestNotification(Date.parse('2026-11-17T12:00:00.000Z'));

afterEach(() => {
  vi.restoreAllMocks();

  return;
});

/**
 * Tests - Lib - Notifiers - Registry - Registry.
 *
 * @since 2.2.0
 */
describe('registry', () => {
  it('picks the notifier for the config type', () => {
    const notifier: Tests_Lib_Notifiers_Registry_Registry_PicksTheNotifierForTheConfigType_Notifier = NotifierRegistry.create({
      type: 'webhook',
      name: 'operations',
      url: 'https://hooks.example.com/operations',
    });

    expect(notifier).toBeInstanceOf(WebhookNotifier);

    expect(NotifierRegistry.create({
      type: 'email',
      name: 'email',
      from: 'alerts@example.com',
      to: 'owner@example.com',
    })).toBeInstanceOf(EmailNotifier);

    return;
  });

  it('sends over http with the abort signal', async () => {
    const fetchSpy: Tests_Lib_Notifiers_Registry_Registry_SendsOverHttpWithTheAbortSignal_FetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 204 }));
    const controller: Tests_Lib_Notifiers_Registry_Registry_SendsOverHttpWithTheAbortSignal_Controller = new AbortController();

    await NotifierRegistry.create({
      type: 'webhook',
      name: 'operations',
      url: 'https://hooks.example.com/operations',
      token: 'webhook-look-alike-token',
    }).send(payload, {
      signal: controller.signal,
      emailSender: undefined,
    });

    expect(String(fetchSpy.mock.calls[0]![0])).toBe('https://hooks.example.com/operations');

    expect(fetchSpy.mock.calls[0]![1]).toMatchObject({
      method: 'POST',
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    return;
  });

  it('reports http delivery failures without secrets', async () => {
    const notifier: Tests_Lib_Notifiers_Registry_Registry_ReportsHttpDeliveryFailuresWithoutSecrets_Notifier = NotifierRegistry.create({
      type: 'ntfy',
      name: 'ntfy',
      server: 'https://ntfy.example.com',
      topic: 'operations',
      token: 'tk_look_alike_token',
    });

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response(null, { status: 503 })).mockRejectedValueOnce(new Error('tk_look_alike_token unreachable'));

    await expect(notifier.send(payload, {
      signal: new AbortController().signal,
      emailSender: undefined,
    })).rejects.toThrow('returned HTTP 503.');

    await expect(notifier.send(payload, {
      signal: new AbortController().signal,
      emailSender: undefined,
    })).rejects.toEqual(new Error('request failed.'));

    return;
  });

  it('sends email only through the binding', async () => {
    const sender: Tests_Lib_Notifiers_Registry_Registry_SendsEmailOnlyThroughTheBinding_Sender = {
      send: vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error('refused')),
    };
    const notifier: Tests_Lib_Notifiers_Registry_Registry_SendsEmailOnlyThroughTheBinding_Notifier = NotifierRegistry.create({
      type: 'email',
      name: 'email',
      from: 'alerts@example.com',
      to: 'owner@example.com',
    });

    await notifier.send(payload, {
      signal: new AbortController().signal,
      emailSender: sender,
    });

    expect(sender['send']).toHaveBeenCalledWith({
      from: 'alerts@example.com',
      to: 'owner@example.com',
      subject: payload['title'],
      text: payload['message'],
    });

    await expect(notifier.send(payload, {
      signal: new AbortController().signal,
      emailSender: sender,
    })).rejects.toThrow('delivery failed.');

    await expect(notifier.send(payload, {
      signal: new AbortController().signal,
      emailSender: undefined,
    })).rejects.toThrow('send_email binding is not configured');

    return;
  });

  return;
});
