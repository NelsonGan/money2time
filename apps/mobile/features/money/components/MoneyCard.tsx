import { ChevronRight } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';

import { ClayIcon, SettingsGrid, Text } from '~/components/ui';
import { MONEY_PAGE_META, type MoneyPage } from '~/features/money/lib/moneyPages';
import { pageLabelFit } from '~/features/money/lib/tabStrip';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

const COLUMNS = 4;
/** Kept clear between two labels. */
const LABEL_GAP = 6;

/** The money pages together on the settings home. Its title opens their settings. */
export function MoneyCard({
  pages,
  onOpenPage,
  onOpenSettings,
}: {
  pages: readonly MoneyPage[];
  onOpenPage: (page: MoneyPage) => void;
  onOpenSettings: () => void;
}) {
  const themeColors = useThemeColors();
  const [width, setWidth] = useState(0);
  const labelWidth = width / COLUMNS - LABEL_GAP;
  const press = (action: () => void) => () => {
    void triggerHaptic('selection');
    action();
  };
  return (
    <View className="mt-4 rounded-[24px] border border-border/40 bg-card px-2 pb-3 shadow-soft">
      <Pressable
        onPress={press(onOpenSettings)}
        accessibilityRole="button"
        className="min-h-[48px] flex-row items-center justify-between px-3 active:opacity-60"
      >
        <Text variant="subheading">{I18n.t('settings.section_money')}</Text>
        <ChevronRight size={18} color={themeColors.textMuted} />
      </Pressable>
      <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        <SettingsGrid columns={COLUMNS} gap={4}>
          {pages.map((page) => {
            const { icon, labelKey } = MONEY_PAGE_META[page];
            const label = String(I18n.t(labelKey));
            const { fontSize, lines } = pageLabelFit(label, labelWidth, 12);
            return (
              <Pressable
                key={page}
                onPress={press(() => onOpenPage(page))}
                accessibilityRole="button"
                className="items-center gap-1 rounded-2xl py-2 active:bg-secondary/40"
              >
                <View className="h-9 items-center justify-center">
                  <ClayIcon name={icon} size={34} flatSize={22} />
                </View>
                <Text
                  variant="caption"
                  numberOfLines={lines}
                  className="w-full text-center text-foreground"
                  style={{ fontSize, lineHeight: 15 }}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </SettingsGrid>
      </View>
    </View>
  );
}
