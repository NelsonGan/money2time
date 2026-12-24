/**
 * Native (iOS + Android) home-screen icon switching, wrapping
 * `expo-alternate-app-icons`. The shared no-op shims (`appIcon.shared`) back
 * this surface on web and in tests.
 *
 * Dark mode is deliberately NOT handled here. Each variant registers its light,
 * dark and tinted faces as appearances of one icon, so iOS swaps them itself
 * when the system theme changes: silent, instant, and correct even while the app
 * is not running. Driving it from the app's own theme instead would mean calling
 * setAlternateIconName on every theme flip, and iOS shows a modal alert on every
 * successful call, so a user on the automatic theme would get one at dusk.
 * Android has no light/dark launcher icons at all; its equivalent is the themed
 * (monochrome) layer, which every variant also ships.
 */
import { AppState, type NativeEventSubscription, Platform } from 'react-native';

import {
  appIconById,
  appIconIdForAlternateName,
  DEFAULT_APP_ICON_ID,
  isRetiredAlternateName,
} from '~/constants/appIcons';
import type { AppIconId } from '~/types';

type AlternateAppIconsModule = typeof import('expo-alternate-app-icons');

/**
 * Loaded through a guarded require because expo-alternate-app-icons reaches for
 * its native module at import time and throws when it is not there. AppContext
 * pulls this module in, so a plain import would take the whole app down on a dev
 * client built before the package was added, the same way react-native-maps and
 * expo-camera would if they were not lazy.
 */
const alternateAppIcons: AlternateAppIconsModule | null = (() => {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- see above
    return require('expo-alternate-app-icons') as AlternateAppIconsModule;
  } catch {
    return null;
  }
})();

export const supportsAppIconSwitching = alternateAppIcons?.supportsAlternateIcons ?? false;

export const getActiveAppIcon = (): AppIconId => {
  if (!alternateAppIcons) return DEFAULT_APP_ICON_ID;
  try {
    return appIconIdForAlternateName(alternateAppIcons.getAppIconName());
  } catch {
    return DEFAULT_APP_ICON_ID;
  }
};

export const applyAppIcon = async (id: AppIconId): Promise<AppIconId> => {
  if (!alternateAppIcons || !supportsAppIconSwitching) return getActiveAppIcon();

  const target = appIconById(id).alternateName;
  // iOS raises its "You have changed the icon" alert on every *successful*
  // call, so a redundant one is not free. Android would restart the launcher
  // entry for nothing.
  if (alternateAppIcons.getAppIconName() === target) return id;

  await alternateAppIcons.setAlternateAppIcon(target);
  return id;
};

/**
 * Whether the app may push its own light/dark choice into Android's AppCompat
 * night mode (`Appearance.setColorScheme`) without that recreating the activity.
 * Always true on iOS.
 *
 * AppCompat decides between "tell the activity" and "recreate it" by reading
 * the activity's `configChanges` from the manifest entry named after its class,
 * `.MainActivity`, and it looks that entry up without MATCH_DISABLED_COMPONENTS.
 * An alternate icon disables `.MainActivity` (see withAndroidAlternateIcons), so
 * in an activity launched through an icon alias the lookup throws, AppCompat
 * concludes the activity cannot handle a uiMode change, and recreates it. React
 * Native then tears down any open Modal against a window that no longer exists,
 * which crashes (Sentry MONEY2TIME-3Y / MONEY2TIME-62). The lock screen and the
 * feature announcement are Modals up at launch, so a user with an alternate icon
 * and a forced theme crashed on every launch.
 *
 * Read off the running activity: an alias in front means `.MainActivity` was
 * already disabled when it was created, which is when AppCompat cached the
 * flags. An activity created through `.MainActivity` keeps correct flags even
 * after the user then picks an alternate icon.
 */
export const canApplyNativeColorScheme = (): boolean => {
  if (Platform.OS !== 'android' || !alternateAppIcons) return true;
  try {
    return alternateAppIcons.getAppIconName() == null;
  } catch {
    return true;
  }
};

/**
 * Reconciles the launcher with the user's stored choice at load, as opposed to
 * `applyAppIcon`, which carries out a choice they just made.
 *
 * The two differ over a RETIRED alternate, and only on Android. There, being on
 * a retired alias is a live problem: switching icons enables an `activity-alias`
 * and disables `MainActivity`, that disabled state outlives the update that
 * retires the alias, and this reset is the only thing that turns MainActivity
 * back on. On iOS the same reset buys nothing — the alias is still registered
 * and already draws the default artwork — while costing the user Apple's modal
 * "You have changed the icon" alert on their first launch after the update, for
 * a change they did not ask for and cannot see.
 */
export const syncAppIcon = async (id: AppIconId): Promise<void> => {
  if (!alternateAppIcons || !supportsAppIconSwitching) return;
  if (Platform.OS !== 'android' && isRetiredAlternateName(alternateAppIcons.getAppIconName())) {
    return;
  }
  await applyAppIcon(id);
};

/**
 * Runs the load-time `syncAppIcon` for the effect that owns it, and returns the
 * cleanup for that effect. `onError` gets a failure the app should hear about.
 *
 * On Android both calls read the icon off the foreground activity, and the JS
 * side can be up while no activity is in front: a warm process that is starting
 * a new activity (right after an icon change, which finishes the old one), or
 * one launched behind the user's back. Then `getAppIconName()` says "default"
 * whatever is live, so a user on an alternate icon looks out of step, and
 * `setAlternateAppIcon` dies on the module's `currentActivity!!` with a
 * NullPointerException (PostHog 01a1886b). Nothing is wrong yet, so that one
 * failure waits for the activity that brings the app to the front (the next
 * AppState `active` event) and tries once more; any other failure, and a second
 * one, is reported as before. It is the event, not `AppState.currentState`,
 * because that can still read `active` from before the activity went away.
 *
 * iOS refuses `setAlternateIconName` unless the app is in front, rejecting with
 * "The operation was cancelled." It launches this app in the background (the
 * auto-backup task, a notification), and a background launch on a device whose
 * home screen is out of step with the stored choice failed and was reported on
 * every such launch (PostHog 01a185ab, all with the app in the background or
 * inactive). There `AppState.currentState` is the word to go by, so a failure
 * from a try that started or ended with the app anywhere but `active`, or that
 * left the front along the way, waits for the foreground the same way.
 *
 * The listener goes up before the first try, so a resume that lands while the
 * native call is still failing counts too and the retry runs at once, rather
 * than waiting for the user to leave and come back, which would also move the
 * repair into the middle of a session. It is one-shot and comes down when the
 * sync settles or the effect is cleaned up (a new choice, an unmount).
 */
export const startAppIconSync = (
  id: AppIconId,
  onError: (error: unknown) => void,
): (() => void) => {
  if (!alternateAppIcons || !supportsAppIconSwitching) return () => {};

  let cancelled = false;
  let phase: 'first-try' | 'waiting' | 'settled' = 'first-try';
  let resumedDuringFirstTry = false;
  let leftFrontDuringFirstTry = false;
  let subscription: NativeEventSubscription | null = null;
  const startedInFront = AppState.currentState === 'active';
  /** Whether `error` only says the app was not in front, so the try is worth repeating there. */
  const failedOutOfFront = (error: unknown): boolean =>
    Platform.OS === 'android'
      ? isNoActivityError(error)
      : !startedInFront || leftFrontDuringFirstTry || AppState.currentState !== 'active';

  const stopListening = () => {
    subscription?.remove();
    subscription = null;
  };
  const retry = () => {
    phase = 'settled';
    stopListening();
    syncAppIcon(id).catch(onError);
  };

  subscription = AppState.addEventListener('change', (state) => {
    if (cancelled) return;
    // Only a resume that still holds counts: in front, then gone again,
    // means out of front once more.
    if (state !== 'active') {
      resumedDuringFirstTry = false;
      if (phase === 'first-try') leftFrontDuringFirstTry = true;
    } else if (phase === 'waiting') retry();
    else if (phase === 'first-try') resumedDuringFirstTry = true;
  });

  syncAppIcon(id).then(
    () => {
      phase = 'settled';
      stopListening();
    },
    (error: unknown) => {
      if (!failedOutOfFront(error)) {
        // A real fault is reported even after cleanup, as it always was.
        phase = 'settled';
        stopListening();
        onError(error);
        return;
      }
      if (cancelled) return;
      if (resumedDuringFirstTry) retry();
      else phase = 'waiting';
    },
  );

  return () => {
    cancelled = true;
    phase = 'settled';
    stopListening();
  };
};

/** The rejection `setAlternateAppIcon` gives when no activity is in front. */
const isNoActivityError = (error: unknown): boolean =>
  error instanceof Error && error.message.includes('NullPointerException');
