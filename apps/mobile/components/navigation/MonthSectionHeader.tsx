import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';

import { TabletContentContainer } from '~/components/layout/TabletContentContainer';
import { Text } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

/**
 * The month as the heading of the list under it, for a page that has more
 * above: `MonthControlsHeader`'s capsule is made to sit right below a title.
 */
export function MonthSectionHeader({
  monthLabel,
  monthRangeLabel,
  onPrevMonth,
  onNextMonth,
  onMonthPress,
  summary,
}: {
  monthLabel: string;
  /** The days the month covers, under its name (`monthCycleRangeLabel`). */
  monthRangeLabel?: string | null;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onMonthPress: () => void;
  summary?: React.ReactNode;
}) {
  const themeColors = useThemeColors();
  const press = (action: () => void) => () => {
    void triggerHaptic('selection');
    action();
  };
  return (
    <TabletContentContainer>
      <View className="gap-2.5 px-5 pb-1.5 pt-1">
        <View className="min-h-9 flex-row items-center gap-2 px-1">
          <Pressable
            onPress={press(onMonthPress)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={[monthLabel, monthRangeLabel].filter(Boolean).join(', ')}
            accessibilityHint={I18n.t('settings.select_year_month')}
            className="shrink active:opacity-70"
          >
            <View className="flex-row items-center gap-1.5">
              <Text variant="subheading" numberOfLines={1} className="shrink">
                {monthLabel}
              </Text>
              <ChevronDown size={16} strokeWidth={2.5} color={themeColors.textMuted} />
            </View>
            {monthRangeLabel ? (
              <Text variant="caption" tone="muted" numberOfLines={1}>
                {monthRangeLabel}
              </Text>
            ) : null}
          </Pressable>
          <View className="flex-1" />
          {[
            { key: 'previous', icon: ChevronLeft, onPress: onPrevMonth },
            { key: 'next', icon: ChevronRight, onPress: onNextMonth },
          ].map(({ key, icon: Icon, onPress }) => (
            <Pressable
              key={key}
              onPress={press(onPress)}
              hitSlop={4}
              accessibilityRole="button"
              accessibilityLabel={I18n.t(`common.${key}`)}
              className="h-9 w-9 items-center justify-center rounded-full border border-border/30 bg-card active:opacity-70"
            >
              <Icon size={16} color={themeColors.textSoft} />
            </Pressable>
          ))}
        </View>
        {summary ? <View className="flex-row flex-wrap gap-2">{summary}</View> : null}
      </View>
    </TabletContentContainer>
  );
}
