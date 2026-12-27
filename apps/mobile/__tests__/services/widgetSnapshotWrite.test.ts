import { NativeModules } from 'react-native';

import { writeWidgetArtwork } from '~/services/widgetArtwork';
import {
  type Money2TimeWidgetSnapshot,
  writeMoney2TimeWidgetSnapshot,
  writeWidgetGallery,
} from '~/services/widgetSnapshot';
import type { UserSettings } from '~/types';

const mockStored = new Map<string, string>();
const mockApp = { nativeBuildVersion: '1' };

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
jest.mock('~/services/widgetArtwork', () => ({ writeWidgetArtwork: jest.fn(async () => false) }));
jest.mock('~/services/widgetSnapshot.shared', () => ({
  buildSampleWidgetSnapshot: () => ({ schemaVersion: 3, artwork: [] }),
}));

const { writeSnapshot, writeGallery, reloadAll } = NativeModules.Money2TimeWidget;
const pictures = jest.mocked(writeWidgetArtwork);

beforeEach(() => jest.clearAllMocks());

describe('writeMoney2TimeWidgetSnapshot', () => {
  const artwork = [{ name: 'icon-meal.png', kind: 'icon', ref: 'meal' }];
  const snapshot = { schemaVersion: 3, frames: [], artwork } as unknown as Money2TimeWidgetSnapshot;

  it('hands over the figures without waiting for a picture that never comes', () => {
    pictures.mockReturnValueOnce(new Promise(() => {}));
    void writeMoney2TimeWidgetSnapshot(snapshot);
    expect(writeSnapshot).toHaveBeenCalledWith('{"schemaVersion":3,"frames":[]}');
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

describe('writeWidgetGallery', () => {
  const english = { locale: 'en', currencyCode: 'USD' } as UserSettings;
  const german = { ...english, locale: 'de' } as UserSettings;

  it('writes the sample once, then again for another language or a new build', async () => {
    await writeWidgetGallery(english);
    await writeWidgetGallery(english);
    expect(writeGallery).toHaveBeenCalledTimes(1);
    await writeWidgetGallery(german);
    expect(writeGallery).toHaveBeenCalledTimes(2);
    // An update: Android has dropped the previews it was given.
    mockApp.nativeBuildVersion = '2';
    await writeWidgetGallery(german);
    expect(writeGallery).toHaveBeenCalledTimes(3);
  });

  it('tries again on the next launch when Android takes no more previews', async () => {
    writeGallery.mockResolvedValueOnce(false);
    await writeWidgetGallery(english);
    await writeWidgetGallery(english);
    await writeWidgetGallery(english);
    expect(writeGallery).toHaveBeenCalledTimes(2);
  });
});
