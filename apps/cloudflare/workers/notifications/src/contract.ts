// What another Worker sees of this one: the `Notifications` RPC entrypoint
// (src/index.ts) and what it takes. A Worker that sends notifications binds
// this one in its wrangler.toml
//
//   [[services]]
//   binding = "NOTIFICATIONS"
//   service = "money2time-workers-notifications"
//   entrypoint = "Notifications"
//
// and types the binding with `NotificationsRpc`, importing types only (its
// bundle takes no code from here):
//
//   import type { NotificationsRpc } from '../../notifications/src/contract';
//
// so a change here that a caller does not follow fails its typecheck: an
// unknown topic, a string key the app does not have, a missing field.

import type { DeviceRegistration } from './devices';
import type { PushKey } from './messages.generated';
import type { PushLine, PushValue } from './messages';
import type { PushRequest, SendResult } from './send';
import type { Topic } from './topics';

export type { PushKey, PushLine, PushRequest, PushValue, SendResult, Topic };

/** A phone as a caller registers it: checked here (`parseRegistration`) before it is kept. */
export type DeviceRegistrationInput = Omit<DeviceRegistration, 'platform'> & { platform: string };

export interface NotificationsRpc {
  /** Keeps a phone's push token for an account; false when the registration is not one. */
  registerDevice(input: DeviceRegistrationInput): Promise<boolean>;
  /** The phone turned notifications off. */
  unregisterDevice(userId: string, token: string): Promise<void>;
  /** The phone signed out (its App User ID). */
  unregisterInstall(userId: string, installId: string): Promise<void>;
  /** The account was deleted. */
  forgetUser(userId: string): Promise<void>;
  /** Sends each request to its account's phones that take its topic, in their languages. */
  send(requests: readonly PushRequest[]): Promise<SendResult>;
}
