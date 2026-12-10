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
jest.mock('~/services/tabNavigation', () => ({ requestOpenTab: jest.fn() }));

const KEY = 'money2time.albums.tab';

/** The module as a fresh app start reads it, with `stored` already saved. */
function startApp(stored?: string): typeof import('~/services/albumsNavigation') {
  mockStore.clear();
  if (stored !== undefined) mockStore.set(KEY, stored);
  let loaded: typeof import('~/services/albumsNavigation') | undefined;
  jest.isolateModules(() => {
    loaded = require('~/services/albumsNavigation');
  });
  return loaded!;
}

describe('the Albums page remembers its list', () => {
  it('opens on the list it was last left on', async () => {
    const nav = startApp('groups');
    await expect(nav.loadRememberedAlbumsTab()).resolves.toBe('groups');
    expect(nav.rememberedAlbumsTab()).toBe('groups');
  });

  it('has nothing to open on before a list was ever picked, or with a stray value', async () => {
    await expect(startApp().loadRememberedAlbumsTab()).resolves.toBeNull();
    await expect(startApp('map').loadRememberedAlbumsTab()).resolves.toBeNull();
  });

  it('saves a pick for the next start', async () => {
    const nav = startApp();
    await nav.loadRememberedAlbumsTab();
    nav.rememberAlbumsTab('groups');
    expect(nav.rememberedAlbumsTab()).toBe('groups');
    await Promise.resolve();
    expect(mockStore.get(KEY)).toBe('groups');
  });

  it('keeps a pick made while the saved list was still being read', async () => {
    const nav = startApp('albums');
    nav.rememberAlbumsTab('groups');
    await expect(nav.loadRememberedAlbumsTab()).resolves.toBe('groups');
  });
});
