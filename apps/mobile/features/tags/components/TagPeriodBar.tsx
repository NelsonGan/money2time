import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '~/components/ui';
import {
  isLatestPeriod,
  type MapPeriod,
  type MapPeriodKind,
  periodLabel,
  shiftPeriod,
} from '~/features/places/lib/mapPeriod';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { MonthCycleInput } from '~/types';
import { cn } from '~/utils';

const KINDS: MapPeriodKind[] = ['month', 'year', 'all'];

interface TagPeriodBarProps {
  period: MapPeriod;
  onChange: (period: MapPeriod) => void;
  monthCycle: MonthCycleInput;
}

/**
 * Month / Year / All time, and for a month or a year its name between ‹ ›,
 * the way the Spending map steps through time.
 */
export function TagPeriodBar({ period, onChange, monthCycle }: TagPeriodBarProps) {
  const colors = useThemeColors();
  const latest = isLatestPeriod(period, monthCycle);
  return (
    <View className="gap-2.5">
      <View className="flex-row rounded-full border border-border/40 bg-secondary/50 p-1">
        {KINDS.map((kind) => {
          const active = period.kind === kind;
          return (
            <Pressable
              key={kind}
              onPress={() => {
                if (active) return;
                void triggerHaptic('selection');
                onChange({ kind, anchor: new Date() });
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              className={cn(
                'flex-1 items-center rounded-full py-2',
                active && 'bg-card shadow-soft',
              )}
            >
              <Text
                variant="caption"
                className={cn('font-semibold', active ? 'text-primary' : 'text-muted-foreground')}
              >
                {I18n.t(`tags.period_${kind}`)}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {period.kind !== 'all' ? (
        <View className="flex-row items-center justify-between">
          <Pressable
            onPress={() => {
              void triggerHaptic('selection');
              onChange(shiftPeriod(period, -1, monthCycle));
            }}
            accessibilityRole="button"
            accessibilityLabel={I18n.t('locations.map_previous')}
            hitSlop={6}
            className="h-8 w-8 items-center justify-center rounded-full bg-secondary/60 active:opacity-70"
          >
            <ChevronLeft size={16} color={colors.text} />
          </Pressable>
          <Text variant="bodyStrong">
            {periodLabel(period, I18n.locale, I18n.t('tags.period_all'), monthCycle)}
          </Text>
          <Pressable
            onPress={() => {
              void triggerHaptic('selection');
              onChange(shiftPeriod(period, 1, monthCycle));
            }}
            disabled={latest}
            accessibilityRole="button"
            accessibilityLabel={I18n.t('locations.map_next')}
            accessibilityState={{ disabled: latest }}
            hitSlop={6}
            className={cn(
              'h-8 w-8 items-center justify-center rounded-full bg-secondary/60 active:opacity-70',
              latest && 'opacity-40',
            )}
          >
            <ChevronRight size={16} color={colors.text} />
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}
