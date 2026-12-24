import { MapPin, MapPinOff, Navigation } from 'lucide-react-native';
import React, { useCallback, useEffect, useState } from 'react';
import { AppState, Pressable } from 'react-native';

import { SettingsRow, SettingsSwitchRow, Text } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import {
  getLocationPermission,
  type LocationPermissionState,
  openLocationSettings,
  requestLocationPermission,
} from '~/features/places/services/deviceLocation';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { triggerHaptic } from '~/services/haptics';

/** Locations, and what depends on it once it is on. */
export function LocationSettingsRows() {
  const { settings, updateSettings } = useApp();
  const enabled = settings.transactionLocationsEnabled;
  const [permission, setPermission] = useState<LocationPermissionState | null>(null);

  // Re-read the permission when the user comes back from the Settings app.
  useEffect(() => {
    if (!enabled) return undefined;
    void getLocationPermission().then(setPermission);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void getLocationPermission().then(setPermission);
    });
    return () => subscription.remove();
  }, [enabled]);

  const handleToggle = useCallback(
    async (value: boolean) => {
      updateSettings({ transactionLocationsEnabled: value });
      void trackEvent(AnalyticsEvents.TRANSACTION_LOCATIONS_TOGGLED, {
        enabled: value,
        source: 'settings',
      });
      // Ask right away, while the reason is on screen. A no still leaves place
      // search working; only "where I am" needs the permission.
      if (value) setPermission(await requestLocationPermission());
    },
    [updateSettings],
  );

  return (
    <>
      <SettingsSwitchRow
        icon={MapPin}
        label={I18n.t('locations.settings_title')}
        info={I18n.t('locations.settings_subtitle')}
        value={enabled}
        onValueChange={(value) => void handleToggle(value)}
      />
      {enabled ? (
        <SettingsSwitchRow
          icon={Navigation}
          label={I18n.t('locations.auto_tag')}
          value={settings.transactionLocationAutoTag}
          onValueChange={(value) => updateSettings({ transactionLocationAutoTag: value })}
        />
      ) : null}
      {/* Only a refusal: "undetermined" is also what a read returns while the
          system prompt is still on screen, right after the switch turns on. */}
      {enabled && permission?.status === 'denied' ? (
        <SettingsRow icon={MapPinOff} label={I18n.t('locations.permission_off')}>
          <Pressable
            accessibilityRole="button"
            hitSlop={6}
            onPress={() => {
              void triggerHaptic('selection');
              if (permission.canAskAgain) {
                void requestLocationPermission().then(setPermission);
              } else {
                void openLocationSettings();
              }
            }}
            className="rounded-full bg-secondary/80 px-3.5 py-1.5 active:opacity-70"
          >
            <Text variant="caption" tone="primary" className="font-semibold">
              {I18n.t(permission.canAskAgain ? 'locations.allow' : 'locations.open_settings')}
            </Text>
          </Pressable>
        </SettingsRow>
      ) : null}
    </>
  );
}
