import AsyncStorage from '@react-native-async-storage/async-storage';
import { nativeBuildVersion } from 'expo-application';
import { NativeModules, Platform } from 'react-native';

import type { UserSettings } from '~/types';

import { writeWidgetArtwork } from './widgetArtwork';
import { buildSampleWidgetSnapshot, type Money2TimeWidgetSnapshot } from './widgetSnapshot.shared';

export {
  buildMoney2TimeWidgetSnapshot,
  type Money2TimeWidgetSnapshot,
  parseSavingsExclusions,
} from './widgetSnapshot.shared';

export const WIDGET_SNAPSHOT_STORAGE_KEY = '@m2t/widget_snapshot/v1';
/** What the gallery's sample was last written for (`widgetGalleryKey`). */
const WIDGET_GALLERY_STORAGE_KEY = '@m2t/widget_gallery/v1';

interface NativeWidgetModule {
  writeSnapshot?: (json: string) => Promise<void>;
  /** False when Android took no more previews for now: it limits them by the hour. */
  writeGallery?: (json: string) => Promise<boolean>;
  reloadAll?: () => Promise<void>;
}

const nativeWidgetModule = NativeModules.Money2TimeWidget as NativeWidgetModule | undefined;

/** The snapshot as the widgets read it: its pictures go beside it, as files. */
function toJson({ artwork: _artwork, ...data }: Money2TimeWidgetSnapshot): string {
  return JSON.stringify(data);
}

/** Hands the widgets their figures, and redraws them. */
export async function writeMoney2TimeWidgetSnapshot(snapshot: Money2TimeWidgetSnapshot) {
  if (nativeWidgetModule?.writeSnapshot && (Platform.OS === 'ios' || Platform.OS === 'android')) {
    // The figures never wait for a picture: until one is there, its emoji is.
    await nativeWidgetModule.writeSnapshot(toJson(snapshot));
    // Without the coming days, the pictures only they show are not among these.
    const isAll = snapshot.frames.length > 0;
    if (await writeWidgetArtwork(snapshot.artwork, { isAll })) {
      await nativeWidgetModule.reloadAll?.();
    }
    return;
  }

  await AsyncStorage.setItem(WIDGET_SNAPSHOT_STORAGE_KEY, toJson(snapshot));
}

/**
 * All that the gallery's sample changes with: how the user's app looks, and the
 * month. And the app itself, since Android forgets its previews when it is updated.
 */
export function widgetGalleryKey(settings: UserSettings, now = new Date()): string {
  return [
    nativeBuildVersion,
    settings.locale,
    settings.currencyCode,
    settings.currencySymbol,
    settings.themeColor,
    settings.weekStartsOn,
    settings.workdayDisplayEnabled,
    settings.workingHoursPerDay,
    now.getMonth(),
  ].join('|');
}

/**
 * Gives the widget gallery a made-up month in the user's language, currency and
 * theme. Until it is taken, the next launch tries again.
 */
export async function writeWidgetGallery(settings: UserSettings) {
  if (!nativeWidgetModule?.writeGallery) return;
  const key = widgetGalleryKey(settings);
  if ((await AsyncStorage.getItem(WIDGET_GALLERY_STORAGE_KEY)) === key) return;
  const snapshot = buildSampleWidgetSnapshot(settings);
  // The other way round: a preview is drawn once, with what is there by then.
  await writeWidgetArtwork(snapshot.artwork);
  if (!(await nativeWidgetModule.writeGallery(toJson(snapshot)))) return;
  await AsyncStorage.setItem(WIDGET_GALLERY_STORAGE_KEY, key);
}
