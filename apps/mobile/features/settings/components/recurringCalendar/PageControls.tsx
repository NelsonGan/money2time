import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '~/components/ui';
import { I18n } from '~/lib/i18n';
import { cn } from '~/utils';
import { withColorAlpha } from '~/utils/color';

/** Where a page's controls lead. Offsets are months from today's. */
export interface PageLinks {
  offset: number;
  /** The neighbouring months' names, read out on the arrows. */
  previousLabel: string;
  nextLabel: string;
  canGoBack: boolean;
  canGoOn: boolean;
  onTurnTo: (offset: number) => void;
  /** A finger is down on the way there. */
  onReachFor: (offset: number) => void;
}

function PageArrow({
  icon: Icon,
  label,
  disabled,
  color,
  size,
  onPressIn,
  onPress,
}: {
  icon: typeof ChevronLeft;
  label: string;
  disabled: boolean;
  color: string;
  size: number;
  onPressIn: () => void;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPressIn={onPressIn}
      onPress={onPress}
      disabled={disabled}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={({ pressed }) => ({
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: pressed ? withColorAlpha(color, 0.14) : 'transparent',
      })}
      className={cn('items-center justify-center', disabled && 'opacity-25')}
    >
      <Icon size={Math.round(size * 0.6)} color={color} />
    </Pressable>
  );
}

/** A page's way back to today and to the months beside it, in its own colours. */
export function PageControls({
  links,
  color,
  today,
  size = 32,
}: {
  links: PageLinks;
  color: string;
  /** The Today button, there on every page but today's own. */
  today: { ink: string; background: string };
  size?: number;
}) {
  const { offset, previousLabel, nextLabel, canGoBack, canGoOn, onTurnTo, onReachFor } = links;
  return (
    <View className="flex-row items-center gap-1">
      {offset !== 0 ? (
        <Pressable
          onPressIn={() => onReachFor(0)}
          onPress={() => onTurnTo(0)}
          hitSlop={6}
          accessibilityRole="button"
          style={{ backgroundColor: today.background }}
          className="rounded-full px-2.5 py-1 active:opacity-60"
        >
          <Text
            variant="caption"
            className="text-[12px] leading-[16px]"
            style={{ color: today.ink }}
          >
            {I18n.t('common.today')}
          </Text>
        </Pressable>
      ) : null}
      <PageArrow
        icon={ChevronLeft}
        label={previousLabel}
        disabled={!canGoBack}
        color={color}
        size={size}
        onPressIn={() => onReachFor(offset - 1)}
        onPress={() => onTurnTo(offset - 1)}
      />
      <PageArrow
        icon={ChevronRight}
        label={nextLabel}
        disabled={!canGoOn}
        color={color}
        size={size}
        onPressIn={() => onReachFor(offset + 1)}
        onPress={() => onTurnTo(offset + 1)}
      />
    </View>
  );
}
