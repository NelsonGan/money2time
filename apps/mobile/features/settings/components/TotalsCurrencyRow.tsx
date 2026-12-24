import { Coins } from 'lucide-react-native';
import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { placeForCurrency } from '~/components/postcard/places';
import { PostcardSheet } from '~/components/postcard/PostcardSheet';
import { SettingsCheckRow, SettingsRow, Text } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { useSaveSoon } from '~/hooks/useSaveSoon';
import { useTotalsCurrency } from '~/hooks/useTotalsCurrency';
import { getDeviceRegionCode, I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { currencyNameForCode, currencySymbolForCode } from '~/utils/currency';

/** The currency of the totals on Accounts and Investments; there is nothing to pick with only one. */
export function TotalsCurrencyRow() {
  const { settings, updateSettings } = useApp();
  const { picked: saved, options } = useTotalsCurrency();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  // Shown at once, while the sheet is open, and saved a moment later.
  const [chosen, setChosen] = useState<string | null>(null);
  const picked = chosen ?? saved;
  const { saveSoon, saveNow } = useSaveSoon<{ totalsCurrency: string | null }>(updateSettings);
  if (options.length < 2) return null;
  const label = String(I18n.t('settings.display_currency'));
  return (
    <>
      <SettingsRow icon={Coins} label={label} value={picked} onPress={() => setOpen(true)} />
      <PostcardSheet
        fit
        visible={open}
        onClose={() => {
          saveNow();
          setChosen(null);
          setOpen(false);
        }}
        title={label}
        info={String(I18n.t('settings.display_currency_help'))}
        place={placeForCurrency(picked, settings.locale, getDeviceRegionCode())}
        locale={settings.locale}
        currencyCode={picked}
        currencySymbol={currencySymbolForCode(picked)}
      >
        <ScrollView
          className="shrink grow-0"
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 4,
            paddingBottom: Math.max(insets.bottom, 16) + 12,
          }}
        >
          <View className="overflow-hidden rounded-2xl border border-border/30 bg-card px-4">
            <View className="-mt-px">
              {options.map((code) => (
                <SettingsCheckRow
                  key={code}
                  leading={
                    <View className="w-11">
                      <Text variant="bodyStrong" tone="muted" numberOfLines={1}>
                        {currencySymbolForCode(code)}
                      </Text>
                    </View>
                  }
                  label={code}
                  detail={currencyNameForCode(code)}
                  selected={code === picked}
                  onPress={() => {
                    if (code === picked) return;
                    void triggerHaptic('selection');
                    setChosen(code);
                    // The main currency is kept as none, so the totals follow it when it changes.
                    saveSoon({ totalsCurrency: code === settings.currencyCode ? null : code });
                  }}
                />
              ))}
            </View>
          </View>
        </ScrollView>
      </PostcardSheet>
    </>
  );
}
