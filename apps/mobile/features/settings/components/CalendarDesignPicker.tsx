import { Check, Lock } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '~/components/ui';
import {
  isFreeCalendarDesign,
  RECURRING_CALENDAR_DESIGNS,
  type RecurringCalendarDesign,
} from '~/constants/recurringCalendarDesigns';
import { CalendarPreview } from '~/features/settings/components/recurringCalendar/CalendarPreview';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import type { WeekStartsOn } from '~/types';
import { cn } from '~/utils';

const COLUMNS = 2;
const GAP = 12;
const TILE_PADDING = 10;
const TILE_BORDER = 2;

const NAME_KEYS: Record<RecurringCalendarDesign, string> = {
  spiral: 'recurring.design_spiral',
  kuda: 'recurring.design_kuda',
  journal: 'recurring.design_journal',
  poster: 'recurring.design_poster',
  graph: 'recurring.design_graph',
  midnight: 'recurring.design_midnight',
};

/**
 * The calendar designs, two to a row, each shown as the real thing in small.
 * On the free plan the Pro ones wear a lock, and picking one opens the paywall.
 */
export function CalendarDesignPicker({
  value,
  width,
  weekStartsOn,
  isPro,
  onChange,
}: {
  value: RecurringCalendarDesign;
  /** The row the tiles share. */
  width: number;
  weekStartsOn: WeekStartsOn;
  isPro: boolean;
  onChange: (design: RecurringCalendarDesign) => void;
}) {
  const colors = useThemeColors();
  const tileWidth = Math.floor((width - GAP * (COLUMNS - 1)) / COLUMNS);
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={I18n.t('recurring.calendar_design')}
      className="flex-row flex-wrap"
      style={{ gap: GAP }}
    >
      {RECURRING_CALENDAR_DESIGNS.map((design) => {
        const selected = design === value;
        const locked = !isPro && !isFreeCalendarDesign(design);
        const name = I18n.t(NAME_KEYS[design]);
        return (
          <Pressable
            key={design}
            onPress={() => onChange(design)}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            // The lock is only drawn, so say which ones open the paywall.
            accessibilityLabel={locked ? `${name}, ${I18n.t('pro.badge')}` : name}
            style={{ width: tileWidth, padding: TILE_PADDING, borderWidth: TILE_BORDER }}
            className={cn(
              'gap-2 rounded-3xl bg-card active:opacity-80',
              selected ? 'border-primary' : 'border-border/30',
            )}
          >
            <CalendarPreview
              design={design}
              width={tileWidth - (TILE_PADDING + TILE_BORDER) * 2}
              weekStartsOn={weekStartsOn}
            />
            <View className="flex-row items-center justify-between gap-2 px-0.5">
              <Text
                variant="caption"
                numberOfLines={1}
                className={cn('shrink', selected ? 'text-primary' : 'text-foreground')}
              >
                {name}
              </Text>
              {selected ? (
                <View className="h-5 w-5 items-center justify-center rounded-full bg-primary">
                  <Check size={12} strokeWidth={3.5} color={colors.card} />
                </View>
              ) : locked ? (
                <View className="h-5 w-5 items-center justify-center rounded-full bg-primary/15">
                  <Lock size={11} strokeWidth={2.6} color={colors.primary} />
                </View>
              ) : (
                <View className="h-5 w-5 rounded-full border border-border" />
              )}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
