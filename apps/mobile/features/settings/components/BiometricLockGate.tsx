import { Lock } from 'lucide-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Keyboard, Platform, View } from 'react-native';
import { FullWindowOverlay } from 'react-native-screens';

import { Button, Text, ThemeModal } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { usePro } from '~/context/ProContext';
import { setAppLocked } from '~/features/settings/lib/appLockState';
import { createUnlockPrompter } from '~/features/settings/lib/unlockPrompter';
import { useThemeColors } from '~/hooks/useThemeColors';
import { useThemeVars } from '~/hooks/useThemeVars';
import { I18n } from '~/lib/i18n';
import {
  authenticateWithBiometrics,
  cancelBiometricPrompt,
  getBiometricLabel,
} from '~/services/biometricAuth';

/**
 * Full-screen biometric gate. When the Pro-only "App Lock" setting is on, the
 * app is covered by an opaque overlay that requires biometric/device auth to
 * dismiss — on launch and whenever the app returns from the background.
 *
 * Rendered through a Modal, which captures the Android hardware back button and
 * sits above any open RN Modal/sheet there. On iOS a Modal is refused while
 * another one, or a modal screen, is up, so there the lock is also drawn over
 * the whole window. The Modal stays: while it is up, nothing else can be
 * presented on top of that.
 *
 * Never locks when the setting is off; if the user is no longer Pro the setting
 * is turned off after their next unlock, so a lapsed subscriber loses the
 * feature but whoever holds the phone never gets past the lock by it.
 */
export function BiometricLockGate({
  onLockStateChange,
}: {
  /** Reports whether the lock overlay is currently covering the app. Lets the
   * root suppress other modals (e.g. the feature announcement) while locked —
   * two simultaneously-presented native modals freeze touch input on iOS. */
  onLockStateChange?: (locked: boolean) => void;
} = {}) {
  const themeColors = useThemeColors();
  const themeVars = useThemeVars();
  const { settings, updateSettings } = useApp();
  const { isPro, isLoading } = usePro();
  const enabled = settings.biometricLockEnabled;
  const delaySeconds = settings.biometricLockDelaySeconds;

  // Locked from the persisted intent so a Pro user's app is covered instantly
  // on cold start, before the (async) RevenueCat state resolves.
  const [locked, setLocked] = useState(enabled);
  const [label, setLabel] = useState('Biometrics');
  // Bumped each time the overlay should (re)prompt — covers returning to the
  // foreground while already locked, where `locked` doesn't change.
  const [promptToken, setPromptToken] = useState(0);
  // Whether the app is in the foreground. `locked` only turns true when the app
  // comes back, so while it is away the lock reads as off even though it will
  // re-lock on return; nothing may switch the setting off in that window.
  const [appActive, setAppActive] = useState(AppState.currentState === 'active');
  // Tracks a genuine background trip. The OS biometric sheet only sends the app
  // to `inactive` (iOS) and never to `background`, so gating re-lock on this flag
  // avoids re-locking the instant a successful unlock returns to `active`.
  const wentToBackgroundRef = useRef(false);
  const backgroundedAtRef = useRef(0);
  const visibleRef = useRef(false);
  // One prompt request at a time; an Unlock tap replaces a request that never
  // reached the screen.
  const [prompter] = useState(() =>
    createUnlockPrompter({
      authenticate: () => authenticateWithBiometrics(I18n.t('settings.app_lock.unlock_prompt')),
      cancel: cancelBiometricPrompt,
    }),
  );
  // An auto-prompt that came due while the app was away; it runs on return.
  const promptPendingRef = useRef(false);
  // Read inside the AppState listener via a ref so changing the delay doesn't
  // resubscribe the listener.
  const delayMsRef = useRef(delaySeconds * 1000);
  useEffect(() => {
    delayMsRef.current = delaySeconds * 1000;
  }, [delaySeconds]);

  // Turn the feature off if the subscription has lapsed (confirmed, not
  // loading), but only while the app is in the foreground and unlocked.
  // `isPro` also turns false when a cached expiry passes offline, so a stolen
  // phone kept in airplane mode would otherwise switch its own lock off,
  // including while backgrounded, before the return re-locks it.
  useEffect(() => {
    if (!isLoading && !isPro && enabled && !locked && appActive) {
      updateSettings({ biometricLockEnabled: false });
    }
  }, [appActive, enabled, isLoading, isPro, locked, updateSettings]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const next = await getBiometricLabel();
      if (!cancelled) setLabel(next);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Re-lock when the app returns from a real background trip, but only once the
  // configured grace period has elapsed.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (next) => {
      // Set in the same handler as `setLocked(true)` below, so React batches
      // them and the lapse effect never sees active-and-unlocked in between.
      setAppActive(next === 'active');
      if (next === 'background') {
        wentToBackgroundRef.current = true;
        backgroundedAtRef.current = Date.now();
        // A link or a widget's button that brings the app back is heard before
        // the return is, so what it starts must find the lock already on. The
        // return below settles whether it stays on.
        if (enabled) setAppLocked(true);
        return;
      }
      if (next === 'active' && promptPendingRef.current) {
        promptPendingRef.current = false;
        setPromptToken((token) => token + 1);
      }
      if (next === 'active' && wentToBackgroundRef.current) {
        wentToBackgroundRef.current = false;
        // Skip the foreground event produced by the auth sheet itself (belt and
        // suspenders for platforms where the prompt briefly backgrounds the app).
        if (prompter.isAuthenticating) return;
        const awayMs = Date.now() - backgroundedAtRef.current;
        const shouldLock = enabled && (delayMsRef.current <= 0 || awayMs >= delayMsRef.current);
        if (shouldLock) {
          setLocked(true);
          setPromptToken((token) => token + 1);
        } else if (!visibleRef.current) {
          setAppLocked(false);
        }
      }
    });
    return () => sub.remove();
  }, [enabled, prompter]);

  // Clear any active lock the moment the feature is disabled.
  useEffect(() => {
    if (!enabled) setLocked(false);
  }, [enabled]);

  const runAuth = useCallback(
    async (fromButton = false) => {
      if (await prompter.run(fromButton)) setLocked(false);
    },
    [prompter],
  );

  const visible = enabled && locked;

  // Surface the overlay's presented state so the root can avoid co-presenting
  // another native modal on top of it.
  useEffect(() => {
    visibleRef.current = visible;
    setAppLocked(visible);
    onLockStateChange?.(visible);
    // The keyboard is above everything, and would type into a field behind the lock.
    if (visible) Keyboard.dismiss();
  }, [visible, onLockStateChange]);

  // Auto-prompt whenever the overlay is shown (and on each re-foreground while
  // locked). The short delay lets the OS settle on resume so the Face ID /
  // fingerprint sheet reliably appears.
  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => {
      // Android ignores a prompt requested while the app is in the background
      // (e.g. the screen went off within the delay), so wait for the return.
      // Only `background`: a cold start can still read `unknown`/`inactive`
      // here with no later change event to run the pending prompt.
      if (AppState.currentState === 'background') {
        promptPendingRef.current = true;
        return;
      }
      void runAuth();
    }, 300);
    return () => clearTimeout(timer);
  }, [visible, promptToken, runAuth]);

  const cover = (
    <View
      className="flex-1 items-center justify-center px-8"
      style={{ backgroundColor: themeColors.background }}
    >
      <View
        style={{ backgroundColor: `${themeColors.primary}14` }}
        className="h-20 w-20 items-center justify-center rounded-full"
      >
        <Lock size={34} color={themeColors.primary} />
      </View>
      <Text variant="heading" className="mt-6 text-center">
        {I18n.t('settings.app_lock.locked_title')}
      </Text>
      <Text variant="friendly" tone="muted" className="mt-2 text-center">
        {I18n.t('settings.app_lock.locked_subtitle', { method: label })}
      </Text>
      <Button className="mt-8 w-full" onPress={() => void runAuth(true)}>
        <Text>{I18n.t('settings.app_lock.unlock_action')}</Text>
      </Button>
    </View>
  );

  return (
    <>
      <ThemeModal
        visible={visible}
        transparent
        animationType="none"
        statusBarTranslucent
        presentationStyle="overFullScreen"
        // Swallow the Android hardware back button so the user cannot navigate
        // underneath the lock.
        onRequestClose={() => {}}
      >
        {cover}
      </ThemeModal>
      {visible && Platform.OS === 'ios' ? (
        <FullWindowOverlay>
          <View style={[{ flex: 1 }, themeVars]}>{cover}</View>
        </FullWindowOverlay>
      ) : null}
    </>
  );
}
