// Notifications Worker. See README.md > Cloudflare > Notifications Worker.
//
// Sends the app's push notifications, for any part of the app that has news
// for someone who is not looking: today, a group's new bill or payment with
// them. It has no public route. Other Workers reach its RPC entrypoint,
// `Notifications`, through a service binding; the cloud-sync Worker, where
// accounts and sessions live, registers phones for signed-in accounts and
// asks for the sends.
//
//   registerDevice({userId, token, platform, locale, topics, installId, appVersion})
//   unregisterDevice(userId, token)   the phone turned notifications off
//   unregisterInstall(userId, installId)   the phone signed out
//   forgetUser(userId)                the account was deleted
//   send([{userId, topic, title, lines, data, threadId}])
//
// Callers type the binding with src/contract.ts. A kind of notification is a
// topic (src/topics.ts) a phone takes or not; a phone is an Expo push token
// (src/devices.ts); a notification is written
// in each phone's language from the app's own strings (src/messages.ts) and
// sent through Expo's push service (src/expo.ts), which holds the APNs key
// and FCM credentials. A cron every 15 minutes reads Expo's receipts and
// drops tokens that no longer reach a phone (src/receipts.ts).

import { WorkerEntrypoint } from 'cloudflare:workers';

import type { DeviceRegistrationInput, NotificationsRpc } from './contract';
import {
  forgetUser,
  isExpoToken,
  isUserId,
  parseRegistration,
  registerDevice,
  unregisterDevice,
  unregisterInstall,
} from './devices';
import type { Env } from './env';
import { checkReceipts } from './receipts';
import { type PushRequest, type SendResult, sendPushes } from './send';

// Every argument is checked as it comes: a caller's types are a promise, not a proof.
export class Notifications extends WorkerEntrypoint<Env> implements NotificationsRpc {
  /** Keeps a phone's push token for an account; false when the registration is not one. */
  async registerDevice(input: DeviceRegistrationInput): Promise<boolean> {
    const device = parseRegistration(input);
    if (!device) return false;
    await registerDevice(this.env, device);
    return true;
  }

  async unregisterDevice(userId: string, token: string): Promise<void> {
    if (isUserId(userId) && isExpoToken(token)) await unregisterDevice(this.env, userId, token);
  }

  async unregisterInstall(userId: string, installId: string): Promise<void> {
    if (isUserId(userId) && typeof installId === 'string' && installId) {
      await unregisterInstall(this.env, userId, installId);
    }
  }

  async forgetUser(userId: string): Promise<void> {
    if (isUserId(userId)) await forgetUser(this.env, userId);
  }

  /** Sends each request to its account's phones that take its topic. */
  async send(requests: readonly PushRequest[]): Promise<SendResult> {
    if (!Array.isArray(requests) || !requests.length) return { accepted: 0, sent: 0 };
    return sendPushes(this.env, requests);
  }
}

export default {
  async fetch(): Promise<Response> {
    return new Response('Not found', { status: 404 });
  },

  async scheduled(_controller: ScheduledController, env: Env): Promise<void> {
    try {
      const { gone } = await checkReceipts(env);
      if (gone) console.log('[notifications] dropped tokens', gone);
    } catch (error) {
      console.error('[notifications] receipts failed', error instanceof Error ? error.message : '');
    }
  },
} satisfies ExportedHandler<Env>;
