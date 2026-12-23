import React, { useCallback, useEffect, useState } from 'react';
import { AppState, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { placeForLocale } from '~/components/postcard/places';
import { PostcardSheet } from '~/components/postcard/PostcardSheet';
import { SettingsCheckRow } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import {
  getDeviceRegionCode,
  getLocaleLabel,
  orderedLocales,
  setAppLocale,
  SUPPORTED_LOCALES,
  translateIn,
} from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { subscribeOpenLanguageSheet } from '~/services/languageSheet';

/**
 * Rebuilding every screen in the new language holds the app up for a moment, so
 * it waits until the place on the card has stood up.
 */
const APPLY_DELAY_MS = 1500;
/** Closes the sheet even if the rebuilt app never says it is ready. */
const READY_TIMEOUT_MS = 1200;

/**
 * Settings › Display › Language. The sheet turns into the picked language at
 * once and stays open, so a wrong tap is undone by tapping the language it came
 * from, still the first in the list. The app behind it follows.
 *
 * It is mounted at the root, above the navigator that a new language rebuilds.
 */
export function LanguageSheetHost({
  appReady,
  onRebuilt,
}: {
  /** The navigator is up in the current language. */
  appReady: boolean;
  /** The app is back in a new language, on its first screen. */
  onRebuilt: () => void;
}) {
  const { settings, updateSettings } = useApp();
  const insets = useSafeAreaInsets();
  const applied = SUPPORTED_LOCALES.includes(settings.locale) ? settings.locale : 'en';
  const [sheet, setSheet] = useState<'closed' | 'open' | 'closing'>('closed');
  const [picked, setPicked] = useState(applied);
  const [order, setOrder] = useState<string[]>([]);
  const [rebuilding, setRebuilding] = useState(false);

  useEffect(
    () =>
      subscribeOpenLanguageSheet(() => {
        setPicked(applied);
        setOrder(orderedLocales(applied));
        setSheet('open');
      }),
    [applied],
  );

  const apply = useCallback(() => {
    if (picked === applied) return;
    setRebuilding(true);
    setAppLocale(picked);
    updateSettings({ locale: picked });
  }, [applied, picked, updateSettings]);

  useEffect(() => {
    if (sheet === 'closed' || picked === applied) return undefined;
    if (sheet === 'closing') {
      apply();
      return undefined;
    }
    const timer = setTimeout(apply, APPLY_DELAY_MS);
    // The app may be closed for good from here.
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') apply();
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, [applied, apply, picked, sheet]);

  useEffect(() => {
    if (!rebuilding || !appReady || picked !== applied) return;
    setRebuilding(false);
    onRebuilt();
  }, [appReady, applied, onRebuilt, picked, rebuilding]);

  // It only slides away once there is an app in the new language behind it.
  useEffect(() => {
    if (sheet !== 'closing') return undefined;
    if (picked === applied && !rebuilding) {
      setSheet('closed');
      return undefined;
    }
    const timer = setTimeout(() => setSheet('closed'), READY_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [applied, picked, rebuilding, sheet]);

  return (
    <PostcardSheet
      visible={sheet !== 'closed'}
      onClose={() => setSheet('closing')}
      title={translateIn(picked, 'settings.language')}
      place={placeForLocale(picked, getDeviceRegionCode())}
      locale={picked}
      currencyCode={settings.currencyCode}
      currencySymbol={settings.currencySymbol}
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 4,
          paddingBottom: Math.max(insets.bottom, 16) + 12,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View className="overflow-hidden rounded-2xl border border-border/30 bg-card px-4">
          <View className="-mt-px">
            {order.map((locale) => (
              <SettingsCheckRow
                key={locale}
                label={getLocaleLabel(locale)}
                selected={locale === picked}
                onPress={() => {
                  if (locale === picked) return;
                  void triggerHaptic('selection');
                  setPicked(locale);
                }}
              />
            ))}
          </View>
        </View>
      </ScrollView>
    </PostcardSheet>
  );
}
