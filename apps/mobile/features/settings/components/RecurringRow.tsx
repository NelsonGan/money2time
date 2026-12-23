import React, { useCallback } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, type SharedValue } from 'react-native-reanimated';

import { Text } from '~/components/ui';
import {
  type ChargeArt,
  ChargeTile,
} from '~/features/settings/components/recurringCalendar/ChargeSticker';
import { usePressScale } from '~/hooks/usePressScale';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { cn } from '~/utils';

const TILE_SIZE = 42;
const ENTER_STAGGER_MS = 30;
/** Rows past this one come in together: nobody waits for the tenth. */
const MAX_STAGGERED = 8;

export interface RecurringRowProps {
  ruleId: string;
  name: string;
  art: ChargeArt;
  /** "Tomorrow · Monthly". */
  meta: string;
  amount: string;
  /** Under the amount: how often it runs in the month, or its monthly share. */
  note?: string;
  isIncome: boolean;
  status: 'active' | 'overdue' | 'paused';
  /** False once the rule is deleted: its past charges have nothing to open. */
  canOpen: boolean;
}

/** One commitment in the list. Pressing it lifts its sticker on the calendar. */
export const RecurringRow = React.memo(function RecurringRowImpl({
  ruleId,
  name,
  art,
  meta,
  amount,
  note,
  isIncome,
  status,
  canOpen,
  index,
  animateIn,
  touched,
  onOpen,
}: RecurringRowProps & {
  index: number;
  /** Fades in on mount; off for rows that only scrolled into view. */
  animateIn: boolean;
  touched: SharedValue<string | null>;
  onOpen: (ruleId: string) => void;
}) {
  const { animatedStyle, handlePressIn, handlePressOut } = usePressScale({ depth: 0.97 });

  const pressIn = useCallback(() => {
    touched.value = ruleId;
    handlePressIn();
  }, [handlePressIn, ruleId, touched]);
  const pressOut = useCallback(() => {
    touched.value = null;
    handlePressOut();
  }, [handlePressOut, touched]);
  const open = useCallback(() => {
    void triggerHaptic('selection');
    onOpen(ruleId);
  }, [onOpen, ruleId]);

  const isPaused = status === 'paused';

  return (
    <Animated.View
      entering={
        animateIn
          ? FadeInDown.duration(260).delay(Math.min(index, MAX_STAGGERED) * ENTER_STAGGER_MS)
          : undefined
      }
    >
      <Pressable
        onPress={open}
        onPressIn={pressIn}
        onPressOut={pressOut}
        disabled={!canOpen}
        accessibilityRole={canOpen ? 'button' : 'text'}
        accessibilityLabel={[name, meta, amount, note].filter(Boolean).join(', ')}
      >
        <Animated.View
          style={animatedStyle}
          className={cn('flex-row items-center gap-3 py-2.5', isPaused && 'opacity-50')}
        >
          <ChargeTile art={art} size={TILE_SIZE} />
          <View className="flex-1 gap-0.5">
            <Text variant="friendly" numberOfLines={1} className="text-[16px] leading-[21px]">
              {name}
            </Text>
            <View className="flex-row items-center gap-1.5">
              {status === 'overdue' ? (
                <View className="rounded-full bg-warning/15 px-1.5 py-0.5">
                  <Text className="text-[10px] font-semibold leading-[13px] text-warning">
                    {I18n.t('recurring.overdue')}
                  </Text>
                </View>
              ) : null}
              {/* The same row keeps its place from month to month; only its date changes. */}
              <Animated.View
                key={meta}
                entering={animateIn ? FadeIn.duration(260) : undefined}
                className="shrink"
              >
                <Text
                  numberOfLines={1}
                  className="text-[13px] leading-[18px] text-muted-foreground"
                >
                  {meta}
                </Text>
              </Animated.View>
            </View>
          </View>
          <View className="items-end gap-0.5">
            <Text
              variant="mono"
              numberOfLines={1}
              className={cn('leading-[21px]', isIncome ? 'text-success' : 'text-foreground')}
            >
              {isIncome ? `+${amount}` : amount}
            </Text>
            {note ? (
              <Text numberOfLines={1} className="text-[12px] leading-[16px] text-muted-foreground">
                {note}
              </Text>
            ) : null}
          </View>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
});
