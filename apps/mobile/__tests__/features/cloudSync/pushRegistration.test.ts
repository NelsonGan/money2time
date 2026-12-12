import type { PushDeviceRegistration } from '~/features/cloudSync/services/cloudSyncApi';
import {
  forgetPushRegistration,
  PUSH_RECONFIRM_MS,
  type PushRegistrationDeps,
  syncPushRegistration,
} from '~/features/cloudSync/services/pushRegistration';

jest.mock('expo-application', () => ({ nativeApplicationVersion: '1.10.2' }));
jest.mock('react-native', () => ({ Platform: { OS: 'ios' } }));
jest.mock('~/lib/i18n', () => ({ I18n: { locale: 'en' } }));
jest.mock('~/features/cloudSync/services/cloudSyncApi', () => ({
  registerPushDevice: jest.fn(),
  unregisterPushDevice: jest.fn(),
}));
jest.mock('~/services/notifications', () => ({
  ensurePushChannels: jest.fn(),
  getExpoPushToken: jest.fn(),
  getPermissionStatus: jest.fn(),
}));

// This phone's push token reaches the Worker while the user is signed in,
// allows notifications and keeps Groups on; it is sent again only when it
// changed or a week went by, and taken back when any of that stops.

const TOKEN = 'ExponentPushToken[abc123def456]';

function phone(overrides: Partial<PushRegistrationDeps> = {}) {
  let stored: string | null = null;
  let now = Date.parse('2026-12-12T10:00:00Z');
  const registered: PushDeviceRegistration[] = [];
  const unregistered: string[] = [];
  const deps: PushRegistrationDeps = {
    platform: 'ios',
    permission: async () => 'granted',
    pushToken: async () => TOKEN,
    prepareChannels: jest.fn(async () => undefined),
    register: async (_session, device) => {
      registered.push(device);
    },
    unregister: async (_session, token) => {
      unregistered.push(token);
    },
    load: async () => stored,
    save: async (value) => {
      stored = value;
    },
    locale: () => 'ms',
    appVersion: () => '1.10.2',
    now: () => now,
    ...overrides,
  };
  return {
    deps,
    registered,
    unregistered,
    stored: () => stored,
    later: (ms: number) => {
      now += ms;
    },
  };
}

const input = {
  sessionToken: 'session',
  userId: 'user-ann',
  appUserId: 'm2t_ann',
  topics: ['groups'],
};

it('registers the token with the language and Groups, once until something changes', async () => {
  const p = phone();
  await expect(syncPushRegistration(input, p.deps)).resolves.toBe('registered');
  expect(p.deps.prepareChannels).toHaveBeenCalled();
  expect(p.registered).toEqual([
    {
      token: TOKEN,
      platform: 'ios',
      locale: 'ms',
      topics: ['groups'],
      appUserId: 'm2t_ann',
      appVersion: '1.10.2',
    },
  ]);
  await expect(syncPushRegistration(input, p.deps)).resolves.toBe('unchanged');
  p.later(PUSH_RECONFIRM_MS);
  await expect(syncPushRegistration(input, p.deps)).resolves.toBe('registered');
  expect(p.registered).toHaveLength(2);
});

it('sends it again for a new language or another account', async () => {
  let locale = 'en';
  const p = phone({ locale: () => locale });
  await syncPushRegistration(input, p.deps);
  locale = 'zh-Hant';
  await syncPushRegistration(input, p.deps);
  await syncPushRegistration({ ...input, userId: 'user-ben' }, p.deps);
  expect(p.registered.map((device) => device.locale)).toEqual(['en', 'zh-Hant', 'zh-Hant']);
});

it('takes it back when Groups is turned off or the permission goes', async () => {
  let permission: 'granted' | 'denied' = 'granted';
  const p = phone({ permission: async () => permission });
  await syncPushRegistration(input, p.deps);
  await expect(syncPushRegistration({ ...input, topics: [] }, p.deps)).resolves.toBe('off');
  expect(p.unregistered).toEqual([TOKEN]);
  expect(p.stored()).toBeNull();

  await syncPushRegistration(input, p.deps);
  permission = 'denied';
  await syncPushRegistration(input, p.deps);
  expect(p.unregistered).toEqual([TOKEN, TOKEN]);
  // Nothing to take back twice.
  await syncPushRegistration(input, p.deps);
  expect(p.unregistered).toHaveLength(2);
});

it("never asks the Worker to drop another account's phone", async () => {
  const p = phone();
  await syncPushRegistration(input, p.deps);
  await syncPushRegistration({ ...input, userId: 'user-ben', topics: [] }, p.deps);
  expect(p.unregistered).toEqual([]);
  expect(p.stored()).toBeNull();
});

it('does nothing on the web, or without a token', async () => {
  const web = phone({ platform: 'web' });
  await expect(syncPushRegistration(input, web.deps)).resolves.toBe('unavailable');
  const tokenless = phone({ pushToken: async () => null });
  await expect(syncPushRegistration(input, tokenless.deps)).resolves.toBe('unavailable');
  expect([...web.registered, ...tokenless.registered]).toEqual([]);
});

it('a failed send is tried again next time, and runs stay in order', async () => {
  let fail = true;
  const p = phone({
    register: async (_session, device) => {
      if (fail) throw new Error('offline');
      p.registered.push(device);
    },
  });
  await expect(syncPushRegistration(input, p.deps)).rejects.toThrow('offline');
  fail = false;
  const [first, second] = await Promise.all([
    syncPushRegistration(input, p.deps),
    syncPushRegistration(input, p.deps),
  ]);
  expect([first, second]).toEqual(['registered', 'unchanged']);
});

it('signing out forgets what was sent, so the next account registers anew', async () => {
  const p = phone();
  await syncPushRegistration(input, p.deps);
  await forgetPushRegistration(p.deps);
  expect(p.stored()).toBeNull();
  await expect(syncPushRegistration(input, p.deps)).resolves.toBe('registered');
});
