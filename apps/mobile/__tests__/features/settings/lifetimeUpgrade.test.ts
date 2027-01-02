import type { RevenueCatCustomerState } from '~/services/revenueCat.shared';

const mockStore = new Map<string, string>();
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async (key: string) => mockStore.get(key) ?? null),
    setItem: jest.fn(async (key: string, value: string) => void mockStore.set(key, value)),
    removeItem: jest.fn(async (key: string) => void mockStore.delete(key)),
  },
}));
const mockPrompt = jest.fn();
jest.mock('~/features/settings/lib/redundantSubscription', () => ({
  promptToCancelRedundantSubscription: () => mockPrompt(),
}));

const subscriber: RevenueCatCustomerState = {
  activatedAt: '2026-01-01T00:00:00Z',
  activeProductIdentifier: 'monthly',
  expirationDate: '2099-01-01T00:00:00Z',
  latestPurchaseDate: '2026-01-01T00:00:00Z',
  hasRenewingSubscription: true,
  periodType: 'normal',
};
const lifetime = { ...subscriber, activeProductIdentifier: 'lifetime', expirationDate: null };

/** The module as a fresh app launch sees it; what is stored stays. */
function launch() {
  jest.resetModules();
  return require('~/features/settings/lifetimeUpgrade') as typeof import('~/features/settings/lifetimeUpgrade');
}

beforeEach(() => {
  mockStore.clear();
  mockPrompt.mockClear();
});

describe('noteLifetimeUpgrade', () => {
  it('prompts once when Lifetime arrives beside a renewing subscription', async () => {
    const app = launch();
    await app.noteLifetimeUpgrade('a', subscriber);
    await app.noteLifetimeUpgrade('a', null);
    await Promise.all([
      app.noteLifetimeUpgrade('a', lifetime),
      app.noteLifetimeUpgrade('a', { ...lifetime }),
    ]);
    await app.noteLifetimeUpgrade('a', { ...lifetime });
    expect(mockPrompt).toHaveBeenCalledTimes(1);
  });

  it('prompts once for a purchase approved after a restart', async () => {
    const before = launch();
    await before.noteLifetimeUpgrade('a', subscriber);
    await before.noteLifetimeUpgradePending('a');
    const after = launch();
    await after.noteLifetimeUpgrade('a', lifetime);
    await after.noteLifetimeUpgrade('a', { ...lifetime });
    await launch().noteLifetimeUpgrade('a', lifetime);
    expect(mockPrompt).toHaveBeenCalledTimes(1);
  });

  it('prompts once when a waiting purchase is approved in the same launch', async () => {
    const app = launch();
    await app.noteLifetimeUpgrade('a', subscriber);
    await app.noteLifetimeUpgradePending('a');
    await Promise.all([
      app.noteLifetimeUpgrade('a', lifetime),
      app.noteLifetimeUpgrade('a', { ...lifetime }),
    ]);
    expect(mockPrompt).toHaveBeenCalledTimes(1);
  });

  it('prompts once when a free-trial user buys Lifetime while their trial is still set to renew', async () => {
    const app = launch();
    const activeTrial: RevenueCatCustomerState = {
      ...subscriber,
      activeProductIdentifier: 'annual',
      periodType: 'trial',
      hasRenewingSubscription: true,
    };
    const lifetimeWithRenewingTrial: RevenueCatCustomerState = {
      ...activeTrial,
      activeProductIdentifier: 'lifetime',
      expirationDate: null,
      hasRenewingSubscription: true,
    };
    await app.noteLifetimeUpgrade('trial-user', activeTrial);
    await app.noteLifetimeUpgrade('trial-user', lifetimeWithRenewingTrial);
    expect(mockPrompt).toHaveBeenCalledTimes(1);

    // If the user cancelled their trial before buying Lifetime, no cancel prompt fires.
    mockPrompt.mockClear();
    const cancelledTrial: RevenueCatCustomerState = {
      ...activeTrial,
      hasRenewingSubscription: false,
    };
    await app.noteLifetimeUpgrade('trial-cancelled', cancelledTrial);
    await app.noteLifetimeUpgrade('trial-cancelled', {
      ...lifetimeWithRenewingTrial,
      hasRenewingSubscription: false,
    });
    expect(mockPrompt).not.toHaveBeenCalled();
  });

  it('says nothing to an owner at launch, a cancelled plan or another customer', async () => {
    const app = launch();
    await app.noteLifetimeUpgrade('a', lifetime);
    await app.noteLifetimeUpgrade('b', subscriber);
    await app.noteLifetimeUpgrade('c', lifetime);
    await app.noteLifetimeUpgrade('b', subscriber);
    await app.noteLifetimeUpgrade('b', { ...lifetime, hasRenewingSubscription: false });
    expect(mockPrompt).not.toHaveBeenCalled();
  });
});

describe('a restore and the lock', () => {
  it('prompts once for a restore, also when nothing was known before it', async () => {
    const app = launch();
    await app.noteLifetimeUpgrade('a', lifetime, { restored: true });
    await app.noteLifetimeUpgrade('a', { ...lifetime });
    expect(mockPrompt).toHaveBeenCalledTimes(1);
  });

  it('prompts once when an update from the store beats the restore', async () => {
    const app = launch();
    await app.noteLifetimeUpgrade('a', subscriber);
    await Promise.all([
      app.noteLifetimeUpgrade('a', lifetime),
      app.noteLifetimeUpgrade('a', { ...lifetime }, { restored: true }),
    ]);
    expect(mockPrompt).toHaveBeenCalledTimes(1);
  });

  it('waits for the app to be unlocked', async () => {
    const app = launch();
    const { setAppLocked } =
      require('~/features/settings/lib/appLockState') as typeof import('~/features/settings/lib/appLockState');
    setAppLocked(true);
    await app.noteLifetimeUpgrade('a', subscriber);
    const noted = app.noteLifetimeUpgrade('a', lifetime);
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(mockPrompt).not.toHaveBeenCalled();
    setAppLocked(false);
    await noted;
    expect(mockPrompt).toHaveBeenCalledTimes(1);
  });
});

describe('isLifetimeUpgradePending', () => {
  it('is true for a subscriber until Lifetime arrives', async () => {
    const app = launch();
    await app.noteLifetimeUpgrade('a', subscriber);
    expect(await app.isLifetimeUpgradePending('a', subscriber)).toBe(false);
    await app.noteLifetimeUpgradePending('a');
    expect(await app.isLifetimeUpgradePending('a', subscriber)).toBe(true);
    expect(await app.isLifetimeUpgradePending('b', subscriber)).toBe(false);
    await app.noteLifetimeUpgrade('a', lifetime);
    expect(mockStore.size).toBe(0);
  });

  it('gives up on a payment the store dropped', async () => {
    const app = launch();
    mockStore.set('m2t.lifetimeUpgrade.pending.a', String(Date.now() - 4 * 24 * 60 * 60 * 1000));
    expect(await app.isLifetimeUpgradePending('a', subscriber)).toBe(false);
  });

  it('ignores the waiting purchase of a free member', async () => {
    const app = launch();
    await app.noteLifetimeUpgrade('a', { ...subscriber, activeProductIdentifier: null });
    await app.noteLifetimeUpgradePending('a');
    expect(mockStore.size).toBe(0);
  });
});
