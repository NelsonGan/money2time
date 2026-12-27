import { NativeModules } from 'react-native';

import { writeWidgetArtwork } from '~/services/widgetArtwork';
import {
  handedOver,
  isHandedOver,
  type Money2TimeWidgetSnapshot,
  writeMoney2TimeWidgetSnapshot,
  writeWidgetGallery,
} from '~/services/widgetSnapshot';
import type { UserSettings } from '~/types';

const mockStored = new Map<string, string>();
const mockApp = { nativeBuildVersion: '1', otaBundle: 'a' };

jest.mock('react-native', () => ({
  NativeModules: {
    Money2TimeWidget: {
      writeSnapshot: jest.fn(async () => {}),
      writeGallery: jest.fn(async () => true),
      reloadAll: jest.fn(async () => {}),
    },
  },
  Platform: { OS: 'ios' },
}));
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: async (key: string) => mockStored.get(key) ?? null,
  setItem: async (key: string, value: string) => void mockStored.set(key, value),
}));
jest.mock('expo-application', () => ({
  get nativeBuildVersion() {
    return mockApp.nativeBuildVersion;
  },
}));
jest.mock('~/services/otaUpdates', () => ({
  getOtaContext: () => ({ ota_bundle_id: mockApp.otaBundle }),
}));
jest.mock('~/services/widgetArtwork', () => ({ writeWidgetArtwork: jest.fn(async () => false) }));
jest.mock('~/services/widgetSnapshot.shared', () => ({
  buildSampleWidgetSnapshot: () => ({ schemaVersion: 3, artwork: [] }),
}));

const { writeSnapshot, writeGallery, reloadAll } = NativeModules.Money2TimeWidget;
const pictures = jest.mocked(writeWidgetArtwork);

beforeEach(() => {
  jest.clearAllMocks();
  mockStored.clear();
});

describe('writeMoney2TimeWidgetSnapshot', () => {
  const artwork = [{ name: 'icon-meal.png', kind: 'icon', ref: 'meal' }];
  const snapshot = { schemaVersion: 3, frames: [], artwork } as unknown as Money2TimeWidgetSnapshot;

  it('hands over the figures without waiting for a picture that never comes', async () => {
    pictures.mockReturnValueOnce(new Promise(() => {}));
    void writeMoney2TimeWidgetSnapshot(snapshot);
    expect(writeSnapshot).toHaveBeenCalledWith('{"schemaVersion":3,"frames":[]}');
    await Promise.resolve();
    expect(pictures).toHaveBeenCalledTimes(1);
  });

  it('clears out old pictures only when the coming days are among those shown', async () => {
    await writeMoney2TimeWidgetSnapshot(snapshot);
    expect(pictures).toHaveBeenLastCalledWith(artwork, { isAll: false });
    await writeMoney2TimeWidgetSnapshot({ ...snapshot, frames: [{ dayKey: '2026-12-28' }] });
    expect(pictures).toHaveBeenLastCalledWith(artwork, { isAll: true });
  });

  it('draws the widgets again only once new pictures are there', async () => {
    await writeMoney2TimeWidgetSnapshot(snapshot);
    expect(reloadAll).not.toHaveBeenCalled();

    pictures.mockResolvedValueOnce(true);
    await writeMoney2TimeWidgetSnapshot(snapshot);
    expect(reloadAll).toHaveBeenCalledTimes(1);
  });
});

describe('isHandedOver', () => {
  const snapshot = (spent: string, frames: string[], generatedAt = '') =>
    ({
      generatedAt,
      today: { amountLabel: spent },
      frames: frames.map((dayKey) => ({ dayKey })),
      artwork: frames.map((name) => ({ name })),
    }) as unknown as Money2TimeWidgetSnapshot;
  const left = handedOver(snapshot('$20', ['2026-12-28']), 0);

  it('leaves the widgets the coming days while the app is open and nothing has changed', () => {
    expect(isHandedOver(left, handedOver(snapshot('$20', [], 'later'), 1), false)).toBe(true);
    expect(isHandedOver(left, handedOver(snapshot('$25', []), 1), false)).toBe(false);
    expect(isHandedOver(null, left, true)).toBe(false);
    // However long it stays open.
    const hourOn = handedOver(snapshot('$20', []), 60 * 60 * 1000);
    expect(isHandedOver(left, hourOn, false)).toBe(true);
  });

  it('hands over the coming days as the app is left, when they are new', () => {
    const open = handedOver(snapshot('$20', []), 0);
    const again = handedOver(snapshot('$20', ['2026-12-28']), 1);
    expect(isHandedOver(open, again, true)).toBe(false);
    expect(isHandedOver(left, again, true)).toBe(true);
    // Half an hour on, all the same.
    expect(isHandedOver(left, { ...again, at: 30 * 60 * 1000 }, true)).toBe(false);
  });
});

describe('writeWidgetGallery', () => {
  const english = { locale: 'en', currencyCode: 'USD' } as UserSettings;
  const german = { ...english, locale: 'de' } as UserSettings;

  it('writes the sample once, then again for another language or an update', async () => {
    await writeWidgetGallery(english);
    await writeWidgetGallery(english);
    expect(writeGallery).toHaveBeenCalledTimes(1);
    await writeWidgetGallery(german);
    expect(writeGallery).toHaveBeenCalledTimes(2);
    // From the store: Android has dropped the previews it was given.
    mockApp.nativeBuildVersion = '2';
    await writeWidgetGallery(german);
    expect(writeGallery).toHaveBeenCalledTimes(3);
    // Over the air: its words may be others.
    mockApp.otaBundle = 'b';
    await writeWidgetGallery(german);
    await writeWidgetGallery(german);
    expect(writeGallery).toHaveBeenCalledTimes(4);
    // The pictures it shows ship inside the widgets.
    expect(pictures).not.toHaveBeenCalled();
  });

  it('writes it for another look, but not for what only the user’s own widgets show', async () => {
    const chosen = (widgetPrefs: object) =>
      ({ locale: 'en', widgetPrefsJson: JSON.stringify(widgetPrefs) }) as UserSettings;
    await writeWidgetGallery(chosen({ theme: 'dark' }));
    await writeWidgetGallery(chosen({ theme: 'dark', ledgers: { home: { prices: [5] } } }));
    expect(writeGallery).toHaveBeenCalledTimes(1);
    await writeWidgetGallery(chosen({ theme: 'light', ledgers: { home: { prices: [5] } } }));
    expect(writeGallery).toHaveBeenCalledTimes(2);
  });

  it('tries again on the next launch when Android takes no more previews', async () => {
    writeGallery.mockResolvedValueOnce(false);
    await writeWidgetGallery(english);
    await writeWidgetGallery(english);
    await writeWidgetGallery(english);
    expect(writeGallery).toHaveBeenCalledTimes(2);
  });
});
