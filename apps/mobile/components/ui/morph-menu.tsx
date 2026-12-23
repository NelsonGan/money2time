import { Check, ChevronsUpDown } from 'lucide-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BackHandler,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type ViewInstance,
} from 'react-native';
import Animated, {
  Easing,
  interpolate,
  type LayoutAnimationsValues,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { cn } from '~/utils';

import { Text } from './text';
import { TurningText } from './turning-text';

const ROW_HEIGHT = 46;
const PADDING = 6;
const EDGE = 12;
const PILL_HEIGHT = 38;
const RADIUS = 22;
const OPEN = { mass: 1, stiffness: 300, damping: 27 };
const CLOSE_MS = 190;
const RESIZE_MS = 220;
/** The letters of the name before it have as good as left by then. */
const SHRINK_AFTER_MS = 190;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * The `layout` of the pill and of everything in it: together they keep its right
 * edge still while the left one moves. A longer name gets its room at once, a
 * shorter one gives it back when the old letters are gone.
 */
function resize(values: LayoutAnimationsValues) {
  'worklet';
  const wider = values.targetWidth - values.currentWidth;
  // Under a point it is rounding. The arrow is as wide as before: its place tells.
  const shrinks = Math.abs(wider) > 1 ? wider < 0 : values.targetOriginX < values.currentOriginX;
  const glide = (to: number) =>
    withDelay(shrinks ? SHRINK_AFTER_MS : 0, withTiming(to, { duration: RESIZE_MS }));
  return {
    initialValues: {
      originX: values.currentOriginX,
      originY: values.currentOriginY,
      width: values.currentWidth,
      height: values.currentHeight,
    },
    animations: {
      originX: glide(values.targetOriginX),
      originY: glide(values.targetOriginY),
      width: glide(values.targetWidth),
      height: glide(values.targetHeight),
    },
  };
}

export interface MorphMenuOption {
  value: string;
  label: string;
  /** Quiet, after the label. */
  detail?: string;
  /** Short, in a column of its own before the label: a currency's symbol. */
  mark?: string;
}

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** What is chosen now, in a pill. Pressed, it grows into the menu. */
export const MorphMenuPill = React.forwardRef<
  ViewInstance,
  { label: string; mark?: string; name: string; onPress: () => void }
>(function MorphMenuPillImpl({ label, mark, name, onPress }, ref) {
  const themeColors = useThemeColors();
  // CHF and AED are their own symbol: shown, and said, once.
  const ownMark = mark === label ? undefined : mark;
  return (
    <AnimatedPressable
      ref={ref}
      layout={resize}
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={name}
      accessibilityValue={{ text: [ownMark, label].filter(Boolean).join(' ') }}
      // Clipped, for the letters of a longer name leaving a pill that shrinks.
      className="max-w-[210px] flex-row items-center gap-1.5 overflow-hidden rounded-full bg-secondary px-3.5 active:opacity-70"
      style={styles.pill}
    >
      {ownMark ? (
        <TurningText variant="body" tone="muted" numberOfLines={1}>
          {ownMark}
        </TurningText>
      ) : null}
      <Animated.View layout={resize} style={styles.shrink}>
        <TurningText variant="bodyStrong" numberOfLines={1}>
          {label}
        </TurningText>
      </Animated.View>
      <Animated.View layout={resize}>
        <ChevronsUpDown size={14} color={themeColors.textMuted} />
      </Animated.View>
    </AnimatedPressable>
  );
});

/**
 * A list that grows out of the pill it was opened from and folds back into it.
 * It is drawn inside the view it belongs to rather than in a window of its own,
 * so what changes behind it can be seen while it closes.
 *
 * `from` is the pill, measured inside that view, and `frame` the view itself.
 */
export function MorphMenu({
  from,
  frame,
  title,
  options,
  value,
  width: wantedWidth,
  onSelect,
  onClosed,
}: {
  from: Box;
  frame: { width: number; height: number };
  title: string;
  options: MorphMenuOption[];
  value: string;
  width: number;
  onSelect: (value: string) => void;
  /** It has folded back into the pill. */
  onClosed: () => void;
}) {
  const themeColors = useThemeColors();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const grown = useSharedValue(0);
  const [closing, setClosing] = useState(false);
  const [ticked, setTicked] = useState(value);
  const closingRef = useRef(false);

  const width = Math.min(wantedWidth, frame.width - EDGE * 2);
  const room = frame.height - insets.bottom - EDGE * 2;
  // Ends on half a row when there is more, so it is plain that it scrolls.
  const fits = Math.min(7.5, Math.floor((room - PADDING * 2) / ROW_HEIGHT - 0.5) + 0.5);
  const height = Math.min(options.length, fits) * ROW_HEIGHT + PADDING * 2;
  const left = Math.max(EDGE, Math.min(from.x + from.width - width, frame.width - width - EDGE));
  const top = Math.max(EDGE, Math.min(from.y - PADDING, EDGE + room - height));

  useEffect(() => {
    grown.set(
      reduceMotion
        ? withTiming(1, { duration: 160, reduceMotion: ReduceMotion.Never })
        : withSpring(1, OPEN),
    );
  }, [grown, reduceMotion]);

  const close = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    setClosing(true);
    grown.set(
      withTiming(
        0,
        {
          duration: CLOSE_MS,
          easing: Easing.bezier(0.32, 0.72, 0, 1),
          reduceMotion: ReduceMotion.Never,
        },
        (finished) => {
          if (finished) scheduleOnRN(onClosed);
        },
      ),
    );
  }, [grown, onClosed]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      close();
      return true;
    });
    return () => subscription.remove();
  }, [close]);

  const panelStyle = useAnimatedStyle(() => {
    const at = grown.get();
    if (reduceMotion) return { left, top, width, height, borderRadius: RADIUS, opacity: at };
    return {
      left: interpolate(at, [0, 1], [from.x, left]),
      top: interpolate(at, [0, 1], [from.y, top]),
      width: interpolate(at, [0, 1], [from.width, width]),
      height: interpolate(at, [0, 1], [from.height, height]),
      borderRadius: interpolate(at, [0, 1], [from.height / 2, RADIUS]),
      opacity: Math.min(1, at * 6),
    };
  });
  const listStyle = useAnimatedStyle(() => ({
    opacity: interpolate(grown.get(), [0.25, 0.8], [0, 1], 'clamp'),
  }));

  return (
    <View style={StyleSheet.absoluteFill} accessibilityViewIsModal onAccessibilityEscape={close}>
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={close}
        accessibilityRole="button"
        accessibilityLabel={I18n.t('common.close')}
      />
      <Animated.View
        pointerEvents={closing ? 'none' : 'auto'}
        style={[
          styles.panel,
          { backgroundColor: themeColors.surface, borderColor: `${themeColors.border}99` },
          panelStyle,
        ]}
      >
        <Animated.View style={[styles.list, { width, height }, listStyle]}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.rows}
            accessibilityRole="radiogroup"
            accessibilityLabel={title}
          >
            {options.map((option) => {
              const selected = option.value === ticked;
              return (
                <Pressable
                  key={option.value}
                  accessibilityRole="radio"
                  accessibilityLabel={[option.label, option.detail].filter(Boolean).join(', ')}
                  accessibilityState={{ checked: selected }}
                  onPress={() => {
                    if (closingRef.current) return;
                    void triggerHaptic('selection');
                    setTicked(option.value);
                    close();
                    // Once the menu is on its way: what the choice sets off can keep
                    // the app busy, and the fold would wait for it.
                    if (!selected) requestAnimationFrame(() => onSelect(option.value));
                  }}
                  className={cn(
                    'flex-row items-center gap-2.5 rounded-2xl px-3.5 active:bg-secondary',
                    selected && 'bg-primary/10',
                  )}
                  style={styles.row}
                >
                  {option.mark === undefined ? null : (
                    <Text variant="body" tone="muted" numberOfLines={1} style={styles.mark}>
                      {option.mark}
                    </Text>
                  )}
                  <Text
                    variant={selected ? 'bodyStrong' : 'body'}
                    numberOfLines={1}
                    className={option.detail ? undefined : 'flex-1'}
                    style={option.detail ? styles.short : undefined}
                  >
                    {option.label}
                  </Text>
                  {option.detail ? (
                    <Text variant="caption" tone="muted" numberOfLines={1} className="flex-1">
                      {option.detail}
                    </Text>
                  ) : null}
                  {selected ? (
                    <Check size={17} color={themeColors.primary} strokeWidth={2.6} />
                  ) : null}
                </Pressable>
              );
            })}
          </ScrollView>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { height: PILL_HEIGHT },
  shrink: { flexShrink: 1 },
  panel: {
    position: 'absolute',
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    boxShadow: '0 14px 44px rgba(18, 24, 44, 0.22), 0 2px 8px rgba(18, 24, 44, 0.10)',
  },
  // Its full size from the start, so nothing in it is laid out again as the panel grows.
  list: { position: 'absolute', top: 0, right: 0 },
  rows: { padding: PADDING },
  row: { height: ROW_HEIGHT },
  mark: { width: 40 },
  // Codes differ in width: what follows them lines up all the same.
  short: { width: 44 },
});
