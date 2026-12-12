// This phone's push notifications (README: Notifications Worker). While the
// user is signed in, has allowed notifications and keeps at least one kind on
// in Settings › Notifications (PUSH_TOPICS: today Groups), the phone's Expo
// push token goes to the cloud-sync Worker for the account, with the app's
// language and the kinds it takes: a group's new bill or payment with the
// user then reaches the phone, written in that language. Sent again when
// anything in it changes, and at least weekly so the Worker knows the phone
// is still there. All kinds turned off (or the permission taken away), the
// phone asks the Worker to forget it. Signing out forgets it too: the Worker
// drops the install's phones with its sign-out.

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Application from 'expo-application';
import { Platform } from 'react-native';

import { I18n } from '~/lib/i18n';
import {
  ensurePushChannels,
  getExpoPushToken,
  getPermissionStatus,
} from '~/services/notifications';

import {
  type PushDeviceRegistration,
  registerPushDevice,
  unregisterPushDevice,
} from './cloudSyncApi';

const MEMO_KEY = 'm2t.pushDevice.v1';
/** A registration the Worker has is sent again after this long (it forgets a phone after 60 days). */
export const PUSH_RECONFIRM_MS = 7 * 24 * 60 * 60 * 1000;

/** What the Worker last took for this phone. */
interface PushMemo {
  userId: string;
  pushToken: string;
  /** The registration sent, as JSON: a change sends it again. */
  sent: string;
  at: number;
}

export interface PushRegistrationInput {
  sessionToken: string;
  userId: string;
  appUserId: string | null;
  /** The kinds of push the user keeps on (`enabledPushTopics`). */
  topics: readonly string[];
}

export type PushRegistrationResult = 'registered' | 'unchanged' | 'off' | 'unavailable';

/** What the registration needs from the phone and the Worker, replaced in tests. */
export interface PushRegistrationDeps {
  platform: string;
  permission: () => Promise<'granted' | 'denied' | 'undetermined'>;
  pushToken: () => Promise<string | null>;
  prepareChannels: () => Promise<void>;
  register: (sessionToken: string, device: PushDeviceRegistration) => Promise<void>;
  unregister: (sessionToken: string, pushToken: string) => Promise<void>;
  load: () => Promise<string | null>;
  save: (value: string | null) => Promise<void>;
  locale: () => string;
  appVersion: () => string | null;
  now: () => number;
}

const defaultDeps: PushRegistrationDeps = {
  platform: Platform.OS,
  permission: getPermissionStatus,
  pushToken: getExpoPushToken,
  prepareChannels: ensurePushChannels,
  register: registerPushDevice,
  unregister: unregisterPushDevice,
  load: () => AsyncStorage.getItem(MEMO_KEY),
  save: (value) =>
    value === null ? AsyncStorage.removeItem(MEMO_KEY) : AsyncStorage.setItem(MEMO_KEY, value),
  locale: () => I18n.locale,
  appVersion: () => Application.nativeApplicationVersion ?? null,
  now: Date.now,
};

function parseMemo(raw: string | null): PushMemo | null {
  if (!raw) return null;
  try {
    const memo = JSON.parse(raw) as Partial<PushMemo>;
    return typeof memo.userId === 'string' &&
      typeof memo.pushToken === 'string' &&
      typeof memo.sent === 'string' &&
      typeof memo.at === 'number'
      ? (memo as PushMemo)
      : null;
  } catch {
    return null;
  }
}

async function register(
  input: PushRegistrationInput,
  deps: PushRegistrationDeps,
): Promise<PushRegistrationResult> {
  if (deps.platform !== 'ios' && deps.platform !== 'android') return 'unavailable';
  const memo = parseMemo(await deps.load());
  const wanted = input.topics.length > 0 && (await deps.permission()) === 'granted';
  if (!wanted) {
    if (memo?.userId === input.userId) {
      await deps.unregister(input.sessionToken, memo.pushToken);
    }
    // Another account's phone row went with its sign-out.
    if (memo) await deps.save(null);
    return 'off';
  }
  await deps.prepareChannels();
  const pushToken = await deps.pushToken();
  if (!pushToken) return 'unavailable';
  const device: PushDeviceRegistration = {
    token: pushToken,
    platform: deps.platform,
    locale: deps.locale(),
    topics: [...input.topics],
    appUserId: input.appUserId,
    appVersion: deps.appVersion(),
  };
  const sent = JSON.stringify(device);
  const now = deps.now();
  if (
    memo?.userId === input.userId &&
    memo.sent === sent &&
    now - memo.at >= 0 &&
    now - memo.at < PUSH_RECONFIRM_MS
  ) {
    return 'unchanged';
  }
  await deps.register(input.sessionToken, device);
  await deps.save(JSON.stringify({ userId: input.userId, pushToken, sent, at: now }));
  return 'registered';
}

let queue: Promise<unknown> = Promise.resolve();

/**
 * Brings the Worker's record of this phone in step with the settings: one
 * run at a time, in order. Throws what the Worker or the OS threw (the caller
 * tries again at the next launch or return to the app).
 */
export function syncPushRegistration(
  input: PushRegistrationInput,
  deps: PushRegistrationDeps = defaultDeps,
): Promise<PushRegistrationResult> {
  const run = queue.then(() => register(input, deps));
  queue = run.catch(() => undefined);
  return run;
}

/** Signed out: the Worker forgot the phone with the sign-out, so the next account registers anew. */
export function forgetPushRegistration(deps: PushRegistrationDeps = defaultDeps): Promise<void> {
  const run = queue.then(() => deps.save(null));
  queue = run.catch(() => undefined);
  return run;
}
