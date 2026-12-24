import { Calendar, Delete } from 'lucide-react-native';
import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '~/components/ui';
import { usePauseSessionReplay } from '~/components/ui/replayPrivacy';
import { useThemeColors } from '~/hooks/useThemeColors';
import { triggerHaptic } from '~/services/haptics';

import { reduceNumpadKey, sanitizeInitialAmount } from './calculatorEngine';
import { type KeyValue, MINUS_DIVIDE_ICON, NumpadKey, PLUS_TIMES_ICON } from './NumpadKey';

interface NumpadPanelProps {
  initialExpression: string;
  /**
   * Bump to clear the pad in place (used by bulk create between saves). An
   * explicit signal because the pad deliberately ignores an emptied
   * `initialExpression` while it holds a value — and cheaper than a `key`
   * remount, which would rebuild every animated key inside the Save handler.
   */
  resetNonce?: number;
  onValueChange: (expression: string) => void;
  /** Turns the top-right key into a date-picker button. */
  onDatePress?: () => void;
  /** The label shown on the date button (e.g. "Jul 7"). */
  dateLabel?: string;
  /** The entry's clock time, under the date on its key in place of the calendar icon. */
  timeLabel?: string;
  /**
   * Whether the pad can be tapped now (default true). The sticky drawer keeps
   * it mounted while collapsed; session replay pauses only while it shows.
   */
  onScreen?: boolean;
}

export function NumpadPanel({
  initialExpression,
  resetNonce,
  onValueChange,
  onDatePress,
  dateLabel,
  timeLabel,
  onScreen = true,
}: NumpadPanelProps) {
  // Tap positions on these keys would spell out the amount.
  usePauseSessionReplay(onScreen);
  const themeColors = useThemeColors();
  // The live expression is held only in a ref: it drives the key handlers but is
  // never rendered (the entered value is displayed by the parent via
  // onValueChange / onConfirm), so keeping it out of state avoids re-rendering
  // the whole pad — and its ~16 animated keys — on every keystroke.
  const prevInitialRef = useRef(initialExpression);
  const expressionRef = useRef(sanitizeInitialAmount(initialExpression));
  const pristineRef = useRef(initialExpression.length > 0);

  useEffect(() => {
    if (initialExpression === prevInitialRef.current) return;
    prevInitialRef.current = initialExpression;
    if (expressionRef.current.length > 0) return;
    const sanitized = sanitizeInitialAmount(initialExpression);
    if (sanitized === expressionRef.current) return;
    expressionRef.current = sanitized;
    pristineRef.current = sanitized.length > 0;
  }, [initialExpression]);

  const prevResetNonceRef = useRef(resetNonce);
  useEffect(() => {
    if (resetNonce === prevResetNonceRef.current) return;
    prevResetNonceRef.current = resetNonce;
    expressionRef.current = '';
    pristineRef.current = false;
  }, [resetNonce]);

  const handleKeyPress = useCallback(
    (rawKey: KeyValue) => {
      // Clear is this pad's own; the rest share reduceNumpadKey.
      if (rawKey === 'C') {
        expressionRef.current = '';
        pristineRef.current = false;
        onValueChange('');
        return;
      }
      const result = reduceNumpadKey(expressionRef.current, pristineRef.current, rawKey);
      expressionRef.current = result.expression;
      pristineRef.current = result.pristine;
      onValueChange(result.expression);
    },
    [onValueChange],
  );

  const handleDeleteLongPress = useCallback(() => {
    handleKeyPress('C');
  }, [handleKeyPress]);

  const deleteKey = useMemo(
    () => (
      <NumpadKey
        value="del"
        variant="utility"
        onPress={handleKeyPress}
        onLongPress={handleDeleteLongPress}
        icon={<Delete size={15} color={themeColors.textMuted} />}
      />
    ),
    [handleKeyPress, handleDeleteLongPress, themeColors.textMuted],
  );
  return (
    <View className="flex-1 px-3.5 pt-1">
      <View className="flex-1 gap-1.5">
        <View className="flex-1 flex-row gap-1.5">
          <NumpadKey value="7" onPress={handleKeyPress} />
          <NumpadKey value="8" onPress={handleKeyPress} />
          <NumpadKey value="9" onPress={handleKeyPress} />
          {onDatePress ? (
            <View className="flex-1">
              <Pressable
                onPress={() => {
                  void triggerHaptic('selection');
                  onDatePress();
                }}
                android_disableSound
                android_ripple={{ color: 'rgba(34, 138, 111, 0.2)', borderless: false }}
                className="flex-1 flex-col items-center justify-center gap-0.5 rounded-[18px] border border-border/45 bg-secondary active:opacity-70"
              >
                {timeLabel ? null : <Calendar size={15} color={themeColors.textMuted} />}
                {dateLabel ? (
                  <Text variant="caption" tone="muted" className="text-[11px]">
                    {dateLabel}
                  </Text>
                ) : null}
                {timeLabel ? (
                  <Text variant="caption" tone="muted" className="text-[11px]" numberOfLines={1}>
                    {timeLabel}
                  </Text>
                ) : null}
              </Pressable>
            </View>
          ) : (
            <View className="flex-1" />
          )}
        </View>
        <View className="flex-1 flex-row gap-1.5">
          <NumpadKey value="4" onPress={handleKeyPress} />
          <NumpadKey value="5" onPress={handleKeyPress} />
          <NumpadKey value="6" onPress={handleKeyPress} />
          {deleteKey}
        </View>
        <View className="flex-1 flex-row gap-1.5">
          <NumpadKey value="1" onPress={handleKeyPress} />
          <NumpadKey value="2" onPress={handleKeyPress} />
          <NumpadKey value="3" onPress={handleKeyPress} />
          <NumpadKey
            value="minusDivide"
            variant="operator"
            onPress={handleKeyPress}
            icon={MINUS_DIVIDE_ICON}
          />
        </View>
        <View className="flex-1 flex-row gap-1.5">
          <NumpadKey value="." onPress={handleKeyPress} />
          <NumpadKey value="0" onPress={handleKeyPress} />
          <NumpadKey value="=" variant="utility" onPress={handleKeyPress} />
          <NumpadKey
            value="plusTimes"
            variant="operator"
            onPress={handleKeyPress}
            icon={PLUS_TIMES_ICON}
          />
        </View>
      </View>
      {/* The drawer's action footer owns the bottom safe area. */}
      <View style={{ height: 6 }} />
    </View>
  );
}
