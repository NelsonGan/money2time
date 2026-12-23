jest.mock('react-native', () => ({ AppState: { addEventListener: jest.fn() } }));
const mockStorage = new Map<string, string>();
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async (key: string) => mockStorage.get(key) ?? null),
    setItem: jest.fn(async (key: string, value: string) => {
      mockStorage.set(key, value);
    }),
  },
}));
const reloads: (Record<string, boolean> | undefined)[] = [];
let reloadCount = 0;
jest.mock('~/services/posthog', () => ({
  getPostHog: () => ({
    reloadFeatureFlagsAsync: async () => {
      reloadCount += 1;
      return reloads.shift();
    },
  }),
}));

// Flags are not preloaded at launch (services/posthog): a screen reading one
// reloads them when the last load is a day old.

function load() {
  jest.resetModules();
  return jest.requireActual<typeof import('~/services/featureFlags')>('~/services/featureFlags');
}

beforeEach(() => {
  mockStorage.clear();
  reloads.length = 0;
  reloadCount = 0;
});

describe('refreshFeatureFlagsIfStale', () => {
  it('reloads once a day, across launches', async () => {
    reloads.push({ shared_albums: true });
    await load().refreshFeatureFlagsIfStale();
    await load().refreshFeatureFlagsIfStale();
    expect(reloadCount).toBe(1);
    const key = [...mockStorage.keys()][0]!;
    mockStorage.set(key, String(Date.now() - 25 * 60 * 60 * 1000));
    reloads.push({ shared_albums: true });
    await load().refreshFeatureFlagsIfStale();
    expect(reloadCount).toBe(2);
  });

  it('asks once per launch however many screens read a flag', async () => {
    reloads.push({ shared_albums: true });
    const flags = load();
    await Promise.all([flags.refreshFeatureFlagsIfStale(), flags.refreshFeatureFlagsIfStale()]);
    expect(reloadCount).toBe(1);
  });

  it('reloads again in a process left running past a day', async () => {
    jest.useFakeTimers({ now: new Date('2026-12-04T09:00:00Z') });
    try {
      reloads.push({ shared_albums: true });
      const flags = load();
      await flags.refreshFeatureFlagsIfStale();
      await flags.refreshFeatureFlagsIfStale();
      expect(reloadCount).toBe(1);
      jest.setSystemTime(new Date('2026-12-05T09:30:00Z'));
      reloads.push({ shared_albums: true });
      await flags.refreshFeatureFlagsIfStale();
      expect(reloadCount).toBe(2);
    } finally {
      jest.useRealTimers();
    }
  });

  it('does not count a failed reload as loaded', async () => {
    // The SDK resolves undefined when the request fails.
    const flags = load();
    await flags.refreshFeatureFlagsIfStale();
    expect(mockStorage.size).toBe(0);
    reloads.push({ shared_albums: true });
    await flags.refreshFeatureFlagsIfStale();
    expect(reloadCount).toBe(2);
    expect(mockStorage.size).toBe(1);
  });
});
