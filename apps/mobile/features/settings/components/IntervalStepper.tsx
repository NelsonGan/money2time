import { Minus, Plus } from 'lucide-react-native';
import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { SINGLE_LINE_TEXT_INPUT_STYLE } from '~/components/ui/textInputStyles';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { cn } from '~/utils';
import { FONT } from '~/utils/fonts';

const MAX_INTERVAL = 999;

/** Buttons for a step at a time, and a number to type for a long one ("every 45 days"). */
export function IntervalStepper({
  value,
  onChange,
}: {
  value: number;
  onChange: (value: number) => void;
}) {
  const themeColors = useThemeColors();
  /** What is typed, which may be nothing yet. */
  const [draft, setDraft] = useState<string | null>(null);
  const step = useCallback(
    (by: number) => {
      void triggerHaptic('selection');
      setDraft(null);
      onChange(Math.min(MAX_INTERVAL, Math.max(1, value + by)));
    },
    [onChange, value],
  );
  useEffect(() => setDraft(null), [value]);
  return (
    <View className="flex-row items-center rounded-full bg-secondary p-1">
      <StepButton
        label={`${I18n.t('transactions.editor.every_interval')} -1`}
        disabled={value <= 1}
        onPress={() => step(-1)}
      >
        <Minus size={15} color={themeColors.text} />
      </StepButton>
      <TextInput
        value={draft ?? String(value)}
        onChangeText={(text) => {
          const digits = text.replace(/\D/g, '').slice(0, String(MAX_INTERVAL).length);
          const next = Number(digits);
          if (next >= 1 && next !== value) onChange(next);
          else setDraft(digits);
        }}
        onBlur={() => setDraft(null)}
        keyboardType="number-pad"
        selectTextOnFocus
        accessibilityLabel={I18n.t('transactions.editor.every_interval')}
        selectionColor={themeColors.primary}
        style={[SINGLE_LINE_TEXT_INPUT_STYLE, styles.interval, { color: themeColors.text }]}
      />
      <StepButton
        label={`${I18n.t('transactions.editor.every_interval')} +1`}
        disabled={value >= MAX_INTERVAL}
        onPress={() => step(1)}
      >
        <Plus size={15} color={themeColors.text} />
      </StepButton>
    </View>
  );
}

function StepButton({
  label,
  disabled,
  onPress,
  children,
}: {
  label: string;
  disabled: boolean;
  onPress: () => void;
  children: React.ReactNode;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      className={cn(
        'h-8 w-8 items-center justify-center rounded-full bg-card',
        disabled ? 'opacity-40' : 'active:opacity-60',
      )}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  interval: {
    minWidth: 40,
    fontFamily: FONT.semibold,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
});
