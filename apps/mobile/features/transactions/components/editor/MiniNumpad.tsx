import React, { useCallback, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '~/components/ui';
import { usePauseSessionReplay } from '~/components/ui/replayPrivacy';
import { I18n } from '~/lib/i18n';

import { reduceNumpadKey, sanitizeInitialAmount } from './calculatorEngine';
import { type KeyValue, MINUS_DIVIDE_ICON, NumpadKey, PLUS_TIMES_ICON } from './NumpadKey';

const SIGN_ICON = (
  <Text variant="subheading" tone="muted">
    ±
  </Text>
);

interface MiniNumpadProps {
  /** Seed value (the focused row's amount). The parent remounts via `key` per row. */
  initialExpression: string;
  /** Fires on every keystroke with the raw expression (e.g. "12+3"). */
  onValueChange: (expression: string) => void;
  /**
   * Done: commit the current value and move on (parent advances or closes).
   * Gets the expression as last typed, which a key pressed just before may
   * not have rendered into the parent yet.
   */
  onConfirm: (expression: string) => void;
  /** The confirm key's label; Done when absent. */
  confirmLabel?: string;
  /**
   * Confirm when the finger lifts (the default). Every pad closes or moves on
   * confirm, and one that unmounts under a finger still down leaves iOS
   * swallowing the next tap: Split Bill's Done needed two taps after the pad's.
   */
  confirmOnRelease?: boolean;
  /** Swap "=" for a "±" key that flips the value's sign (Split Bill's adjustments). */
  signKey?: boolean;
}

/**
 * A compact calculator keypad — the "mini" numpad. Same keys, math, and key
 * styling as the main editor pad (built on ./calculatorEngine and the shared
 * NumpadKey), but stripped of the editor chrome: no note, no action row, no
 * date/currency pickers, and the two Add buttons replaced by a single Done key
 * in the bottom-right of the grid. Used for per-row amount entry in Split Bill.
 */
export function MiniNumpad({
  initialExpression,
  onValueChange,
  onConfirm,
  confirmLabel,
  confirmOnRelease = true,
  signKey = false,
}: MiniNumpadProps) {
  // Tap positions on these keys would spell out the amount.
  usePauseSessionReplay();
  const { bottom: bottomInset } = useSafeAreaInsets();

  const [expression, setExpression] = useState(() => sanitizeInitialAmount(initialExpression));
  // Each key builds on the one before it, even when two land before React
  // renders again (keys fire on touch-down). Reading the rendered state
  // instead made a quick second key work from the old value: a seeded
  // "60.00" typed over as 6 then 0 stayed "60.00".
  const expressionRef = useRef(expression);
  // When seeded with a value, the first digit/decimal replaces it (operators
  // append) — mirrors the main pad's pre-fill behavior.
  const pristineRef = useRef(sanitizeInitialAmount(initialExpression).length > 0);

  const handleKeyPress = useCallback(
    (rawKey: KeyValue) => {
      const result = reduceNumpadKey(expressionRef.current, pristineRef.current, rawKey, {
        keepSign: signKey,
      });
      pristineRef.current = result.pristine;
      expressionRef.current = result.expression;
      setExpression(result.expression);
      onValueChange(result.expression);
    },
    [onValueChange, signKey],
  );

  const handleConfirm = useCallback(() => onConfirm(expressionRef.current), [onConfirm]);

  const handleClear = useCallback(() => {
    pristineRef.current = false;
    expressionRef.current = '';
    setExpression('');
    onValueChange('');
  }, [onValueChange]);

  const deleteKey = useMemo(
    () => (
      <NumpadKey
        value="del"
        variant="utility"
        onPress={handleKeyPress}
        onLongPress={handleClear}
        icon={
          <Text variant="subheading" tone="muted">
            ⌫
          </Text>
        }
      />
    ),
    [handleKeyPress, handleClear],
  );

  const doneIcon = useMemo(
    () => (
      <Text variant="bodyStrong" className="text-primary-foreground" numberOfLines={1}>
        {confirmLabel ?? I18n.t('common.done')}
      </Text>
    ),
    [confirmLabel],
  );

  return (
    <View
      className="border-t border-border/30 bg-background px-3.5 pt-2"
      style={{ paddingBottom: Math.max(bottomInset, 10) }}
    >
      <View className="gap-1.5" style={{ height: 260 }}>
        <View className="flex-1 flex-row gap-1.5">
          <NumpadKey value="7" onPress={handleKeyPress} />
          <NumpadKey value="8" onPress={handleKeyPress} />
          <NumpadKey value="9" onPress={handleKeyPress} />
          {deleteKey}
        </View>
        <View className="flex-1 flex-row gap-1.5">
          <NumpadKey value="4" onPress={handleKeyPress} />
          <NumpadKey value="5" onPress={handleKeyPress} />
          <NumpadKey value="6" onPress={handleKeyPress} />
          <NumpadKey
            value="minusDivide"
            variant="operator"
            onPress={handleKeyPress}
            icon={MINUS_DIVIDE_ICON}
          />
        </View>
        <View className="flex-1 flex-row gap-1.5">
          <NumpadKey value="1" onPress={handleKeyPress} />
          <NumpadKey value="2" onPress={handleKeyPress} />
          <NumpadKey value="3" onPress={handleKeyPress} />
          <NumpadKey
            value="plusTimes"
            variant="operator"
            onPress={handleKeyPress}
            icon={PLUS_TIMES_ICON}
          />
        </View>
        <View className="flex-1 flex-row gap-1.5">
          <NumpadKey value="." onPress={handleKeyPress} />
          <NumpadKey value="0" onPress={handleKeyPress} />
          {signKey ? (
            <NumpadKey value="neg" variant="utility" onPress={handleKeyPress} icon={SIGN_ICON} />
          ) : (
            <NumpadKey value="=" variant="utility" onPress={handleKeyPress} />
          )}
          <NumpadKey
            value="done"
            variant="confirm"
            onPress={handleConfirm}
            icon={doneIcon}
            fireOnRelease={confirmOnRelease}
          />
        </View>
      </View>
    </View>
  );
}
