import { Tag } from 'lucide-react-native';
import React, { useState } from 'react';
import { TextInput, View } from 'react-native';

import { SettingsSheetRow, Text } from '~/components/ui';
import { SheetTitleAction } from '~/components/ui/sheet-title-action';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { hoursOf } from '~/services/widgets/labels';
import { usualPrices } from '~/services/widgets/planning';
import { MOST_PRICES, typedPrices } from '~/services/widgets/prefs';
import type { UserSettings } from '~/types';
import { FONT } from '~/utils/fonts';
import { formatCompactNumber } from '~/utils/formatters';
import { amountCharacters, moneyInputText, parseTypedAmount } from '~/utils/typedAmount';

/**
 * The prices on the Price in Hours widget, typed in a sheet that lists them as
 * the widget does. An empty line is left out; the usual ones, or none, follow
 * the hourly value again.
 */
export function PricesRow({
  prices,
  hourlyRate,
  settings,
  onChange,
}: {
  prices: number[];
  hourlyRate: number;
  settings: UserSettings;
  onChange: (prices: number[]) => void;
}) {
  const themeColors = useThemeColors();
  const { currencyCode, currencySymbol } = settings;
  const usual = usualPrices(hourlyRate);
  const lines = (shown: readonly number[]) =>
    Array.from({ length: MOST_PRICES }, (_, index) =>
      index < shown.length ? moneyInputText(shown[index]!, currencyCode) : '',
    );
  const [draft, setDraft] = useState<string[]>([]);
  const typed = draft.map((text) => parseTypedAmount(text, currencyCode));
  const entered = typedPrices(typed);
  const isUsual = entered.join() === usual.join();

  return (
    <SettingsSheetRow
      icon={Tag}
      label={I18n.t('widgets.price_in_hours')}
      value={
        prices.length > 0 ? prices.map(formatCompactNumber).join(', ') : I18n.t('widgets.automatic')
      }
      onOpen={() => setDraft(lines(prices.length > 0 ? prices : usual))}
      onDone={() => onChange(isUsual ? [] : entered)}
      action={
        isUsual ? null : (
          <SheetTitleAction
            label={I18n.t('widgets.automatic')}
            onPress={() => setDraft(lines(usual))}
          />
        )
      }
      avoidKeyboard
    >
      <View className="gap-2">
        {draft.map((text, index) => (
          <View key={index} className="flex-row items-center gap-3">
            <View className="h-11 flex-1 flex-row items-center gap-1.5 rounded-xl border border-border/50 bg-card px-3">
              <Text variant="body" tone="muted">
                {currencySymbol}
              </Text>
              <TextInput
                value={text}
                onChangeText={(next) =>
                  setDraft(draft.map((line, i) => (i === index ? amountCharacters(next) : line)))
                }
                keyboardType="decimal-pad"
                selectTextOnFocus
                maxLength={12}
                accessibilityLabel={`${I18n.t('widgets.price_in_hours')} ${index + 1}`}
                className="min-w-0 flex-1 text-[16px]"
                style={{ paddingVertical: 0, color: themeColors.text, fontFamily: FONT.medium }}
              />
            </View>
            <Text variant="bodyStrong" tone="primary" className="w-24 text-right" numberOfLines={1}>
              {typed[index] ? hoursOf(typed[index], hourlyRate, settings) : ''}
            </Text>
          </View>
        ))}
      </View>
    </SettingsSheetRow>
  );
}
