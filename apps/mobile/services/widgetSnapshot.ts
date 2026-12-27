import AsyncStorage from '@react-native-async-storage/async-storage';
import { nativeBuildVersion } from 'expo-application';
import { NativeModules, Platform } from 'react-native';

import { getOtaContext } from '~/services/otaUpdates';
import type { UserSettings } from '~/types';
import { dayKeyFromDateLocal } from '~/utils/formatters';

import { writeWidgetArtwork } from './widgetArtwork';
import { widgetLookJson } from './widgets/prefs';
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

/** What the widgets have been handed: today's figures and the coming days', and when. */
export interface HandedOver {
  today: string;
  frames: string;
  at: number;
}

/** A snapshot as handed over: not its pictures, which its figures name. */
export function handedOver(
  { generatedAt: _generatedAt, artwork: _artwork, frames, ...today }: Money2TimeWidgetSnapshot,
  at = Date.now(),
): HandedOver {
  return { today: JSON.stringify(today), frames: JSON.stringify(frames), at };
}

/** As the app is left, an unchanged snapshot is handed over again after this long. */
const HAND_OVER_AGAIN_MS = 30 * 60 * 1000;

/**
 * Whether the widgets have all this already. Each write redraws them, which iOS
 * budgets. One built without the coming days (`daysAhead`) says nothing of them:
 * those the widgets have stay in force while today's figures are the same.
 */
export function isHandedOver(last: HandedOver | null, next: HandedOver, daysAhead: boolean) {
  if (last?.today !== next.today) return false;
  return !daysAhead || (last.frames === next.frames && next.at - last.at < HAND_OVER_AGAIN_MS);
}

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
 * month. And the app itself: an update may bring other words, and Android forgets
 * its previews with each one from the store.
 */
export function widgetGalleryKey(settings: UserSettings, now = new Date()): string {
  return [
    nativeBuildVersion,
    getOtaContext().ota_bundle_id,
    settings.locale,
    settings.currencyCode,
    settings.currencySymbol,
    settings.themeColor,
    settings.weekStartsOn,
    settings.workdayDisplayEnabled,
    settings.workingHoursPerDay,
    widgetLookJson(settings.widgetPrefsJson),
    dayKeyFromDateLocal(now).slice(0, 7),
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
  // Its pictures need no writing: they ship inside the widgets.
  const snapshot = buildSampleWidgetSnapshot(settings);
  if (!(await nativeWidgetModule.writeGallery(toJson(snapshot)))) return;
  await AsyncStorage.setItem(WIDGET_GALLERY_STORAGE_KEY, key);
}
