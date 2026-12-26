import React, { useRef } from 'react';
import { Pressable, TextInput, type TextInputInstance, View } from 'react-native';

import { Text } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';
import { cn } from '~/utils';
import { currencySymbolForCode } from '~/utils/currency';
import { amountCharacters } from '~/utils/typedAmount';

import { hasBadAmount } from '../lib/setupDrafts';

/** A slim row with a price to type at its end: a subscription, an item, a budget category. */
export function AmountRow({
  icon,
  name,
  detail,
  amount,
  onChangeAmount,
  currency,
  first = false,
  onInput,
}: {
  icon: React.ReactNode;
  name: string;
  /** Under the name: when it repeats, when it was bought. */
  detail?: React.ReactNode;
  amount: string;
  onChangeAmount: (amount: string) => void;
  currency: string;
  /** The first of its card has no line above it. */
  first?: boolean;
  /** Hands over the price field, for a step that sends the user to it. */
  onInput?: (input: TextInputInstance | null) => void;
}) {
  const themeColors = useThemeColors();
  const inputRef = useRef<TextInputInstance>(null);
  return (
    // A tap anywhere on the row starts typing.
    <Pressable
      accessible={false}
      onPress={() => inputRef.current?.focus()}
      className={cn(
        'min-h-[60px] flex-row items-center gap-3 px-4 py-2',
        !first && 'border-t border-border/25',
      )}
    >
      {icon}
      <View className="min-w-0 flex-1">
        <Text variant="body" numberOfLines={1}>
          {name}
        </Text>
        {detail}
      </View>
      <View
        className={cn(
          'h-10 w-[124px] flex-row items-center gap-1.5 rounded-xl border bg-background px-3',
          hasBadAmount(amount, currency) ? 'border-destructive/40' : 'border-border/50',
        )}
      >
        <Text variant="caption" tone="muted">
          {currencySymbolForCode(currency)}
        </Text>
        <TextInput
          ref={(input) => {
            inputRef.current = input;
            onInput?.(input);
          }}
          value={amount}
          onChangeText={(text) => onChangeAmount(amountCharacters(text))}
          placeholder="0.00"
          placeholderTextColor={themeColors.textMuted}
          keyboardType="decimal-pad"
          accessibilityLabel={name}
          className="min-w-0 flex-1 text-right text-[16px] font-medium text-foreground"
          style={{ paddingVertical: 0, color: themeColors.text }}
        />
      </View>
    </Pressable>
  );
}
