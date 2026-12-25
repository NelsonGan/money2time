const mockStore = new Map<string, string>();
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async (key: string) => mockStore.get(key) ?? null),
    setItem: jest.fn(async (key: string, value: string) => {
      mockStore.set(key, value);
    }),
  },
}));

const KEY = 'money2time.money.page';

/** The module as a fresh app start reads it, with `stored` already saved. */
function startApp(stored?: string): typeof import('~/services/moneyNavigation') {
  mockStore.clear();
  if (stored !== undefined) mockStore.set(KEY, stored);
  let loaded: typeof import('~/services/moneyNavigation') | undefined;
  jest.isolateModules(() => {
    loaded = require('~/services/moneyNavigation');
  });
  return loaded!;
}

describe('the page the Money tab was last on', () => {
  it('is there on the next start', async () => {
    const nav = startApp();
    nav.rememberMoneyPage('goals');
    const saved = mockStore.get(KEY);
    const next = startApp(saved);
    await expect(next.loadLastMoneyPage()).resolves.toBe('goals');
    expect(next.lastMoneyPage()).toBe('goals');
  });

  it('is none before one was opened, or with a stray value', async () => {
    for (const stored of [undefined, 'crypto']) {
      const nav = startApp(stored);
      await expect(nav.loadLastMoneyPage()).resolves.toBeNull();
    }
  });

  it('is the one opened while the saved one was still being read', async () => {
    const nav = startApp('items');
    nav.rememberMoneyPage('goals');
    await expect(nav.loadLastMoneyPage()).resolves.toBe('goals');
  });
});
