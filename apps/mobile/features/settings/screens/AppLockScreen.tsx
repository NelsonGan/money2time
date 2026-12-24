import { Fingerprint, Timer } from 'lucide-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';

import {
  SettingsRowGroup,
  SettingsRowsPage,
  SettingsSelectRow,
  SettingsSwitchRow,
  Text,
} from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { useIsPro } from '~/context/ProContext';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import {
  authenticateWithBiometrics,
  getBiometricAvailability,
  getBiometricLabel,
} from '~/services/biometricAuth';
import { triggerHaptic } from '~/services/haptics';

const TOAST_DURATION_MS = 3200;

interface AppLockScreenProps {
  onBack: () => void;
}

// Grace period (seconds) before the app re-locks after going to the background.
const DELAY_OPTIONS: { seconds: number; labelKey: string }[] = [
  { seconds: 0, labelKey: 'settings.app_lock.delay_immediately' },
  { seconds: 60, labelKey: 'settings.app_lock.delay_1m' },
  { seconds: 300, labelKey: 'settings.app_lock.delay_5m' },
  { seconds: 900, labelKey: 'settings.app_lock.delay_15m' },
  { seconds: 3600, labelKey: 'settings.app_lock.delay_1h' },
];

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: 16,
    right: 16,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
});

export function AppLockScreen({ onBack }: AppLockScreenProps) {
  const themeColors = useThemeColors();
  const { settings, updateSettings } = useApp();
  const isPro = useIsPro();

  const [biometricLabel, setBiometricLabel] = useState('Biometrics');
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = setTimeout(() => setToast(null), TOAST_DURATION_MS);
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const nextLabel = await getBiometricLabel();
      if (!cancelled) setBiometricLabel(nextLabel);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );

  const enabled = settings.biometricLockEnabled;

  const handleToggle = useCallback(
    async (next: boolean) => {
      if (busy) return;

      if (!next) {
        void triggerHaptic('selection');
        updateSettings({ biometricLockEnabled: false });
        return;
      }

      if (!isPro) {
        return;
      }

      setBusy(true);
      try {
        // Re-check against the OS at toggle time so the decision is never made
        // from a stale probe (e.g. the user enrolled/removed a biometric, or
        // tapped before the initial async check resolved).
        const current = await getBiometricAvailability();
        if (!current.available) {
          void triggerHaptic('warning');
          showToast(
            current.hardwareWithoutEnrollment
              ? I18n.t('settings.app_lock.not_enrolled_message')
              : I18n.t('settings.app_lock.no_hardware_message'),
          );
          return;
        }

        const ok = await authenticateWithBiometrics(I18n.t('settings.app_lock.enable_prompt'));
        if (ok) {
          void triggerHaptic('success');
          updateSettings({ biometricLockEnabled: true });
        } else {
          void triggerHaptic('warning');
        }
      } finally {
        setBusy(false);
      }
    },
    [busy, isPro, showToast, updateSettings],
  );

  return (
    <SettingsRowsPage
      title={I18n.t('settings.app_lock.title')}
      onBack={onBack}
      overlay={
        toast ? (
          <Animated.View
            entering={FadeInUp.duration(220)}
            exiting={FadeOutUp.duration(180)}
            pointerEvents="none"
            style={[
              styles.toast,
              {
                // Sit below the header's back-button row so it never covers it.
                top: 64,
                backgroundColor: themeColors.card,
                borderColor: themeColors.border,
              },
            ]}
          >
            <Text variant="caption" className="text-foreground">
              {toast}
            </Text>
          </Animated.View>
        ) : null
      }
    >
      <SettingsRowGroup>
        <SettingsSwitchRow
          icon={Fingerprint}
          label={I18n.t('settings.app_lock.toggle_label')}
          info={I18n.t('settings.app_lock.toggle_subtitle', { method: biometricLabel })}
          value={enabled}
          disabled={busy || !isPro}
          silent
          onValueChange={(value) => void handleToggle(value)}
        />
        {enabled ? (
          <SettingsSelectRow
            icon={Timer}
            label={I18n.t('settings.app_lock.delay_section')}
            value={String(settings.biometricLockDelaySeconds)}
            options={DELAY_OPTIONS.map(({ seconds, labelKey }) => ({
              value: String(seconds),
              label: I18n.t(labelKey),
            }))}
            optionsLayout="list"
            onChange={(seconds) => updateSettings({ biometricLockDelaySeconds: Number(seconds) })}
          />
        ) : null}
      </SettingsRowGroup>
    </SettingsRowsPage>
  );
}
