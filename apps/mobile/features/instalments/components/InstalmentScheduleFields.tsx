import { ChevronRight, Info, Minus, Plus } from 'lucide-react-native';
import React, { useEffect, useRef } from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '~/components/ui/text';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { cn } from '~/utils';

import {
  INSTALMENT_COUNT_PRESETS,
  INSTALMENT_FREQUENCIES,
  type InstalmentFrequency,
  MAX_INSTALMENT_COUNT,
  MIN_INSTALMENT_COUNT,
} from '../lib/instalmentPlan';

/** How many payments and how often, as the sheet and onboarding both ask it. */
export function InstalmentScheduleFields({
  count,
  frequency,
  onChangeCount,
  onChangeFrequency,
}: {
  count: number;
  frequency: InstalmentFrequency;
  onChangeCount: (count: number) => void;
  onChangeFrequency: (frequency: InstalmentFrequency) => void;
}) {
  return (
    <>
      {/* How many: one count, stepped or picked from the common ones. */}
      <View className="gap-2.5">
        <View className="flex-row items-center justify-between gap-3">
          <Text variant="bodyStrong" className="shrink">
            {I18n.t('instalments.payments_label')}
          </Text>
          <CountStepper
            count={count}
            min={MIN_INSTALMENT_COUNT}
            max={MAX_INSTALMENT_COUNT}
            onChange={onChangeCount}
          />
        </View>
        {/* Always the same five: a count off them just leaves none picked. */}
        <Segments<number>
          options={INSTALMENT_COUNT_PRESETS.map((preset) => ({
            value: preset,
            label: String(preset),
          }))}
          value={count}
          onChange={onChangeCount}
        />
      </View>

      <View className="gap-2.5">
        <Text variant="bodyStrong">{I18n.t('instalments.frequency_label')}</Text>
        <Segments
          options={INSTALMENT_FREQUENCIES.map((option) => ({
            value: option,
            label: I18n.t(`instalments.frequency.${option}`),
          }))}
          value={frequency}
          onChange={onChangeFrequency}
        />
      </View>
    </>
  );
}

/** A purchase from a while back: says how many payments saving adds. */
export function AlreadyDueNote({ count }: { count: number }) {
  const themeColors = useThemeColors();
  if (count <= 0) return null;
  return (
    <View className="flex-row items-center gap-2 self-stretch rounded-xl bg-secondary/50 px-3 py-2.5">
      <Info size={16} color={themeColors.textMuted} />
      <Text variant="caption" tone="muted" className="min-w-0 flex-1">
        {I18n.t(count === 1 ? 'instalments.already_due_one' : 'instalments.already_due_other', {
          count,
        })}
      </Text>
    </View>
  );
}

/**
 * A fixed row of equal segments, iOS style: a plain track and one filled
 * thumb. Unlike SegmentedToggle it may have none picked (a count off the
 * presets), and its segments never move.
 */
export function Segments<T extends string | number>({
  options,
  value,
  onChange,
  size = 'default',
  testIDPrefix,
}: {
  options: { value: T; label: string }[];
  value: T | null;
  onChange: (value: T) => void;
  size?: 'default' | 'small';
  testIDPrefix?: string;
}) {
  const small = size === 'small';
  return (
    <View className="flex-row rounded-full bg-secondary/60 p-1">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            testID={testIDPrefix ? `${testIDPrefix}${option.value}` : undefined}
            onPress={() => {
              if (!selected) onChange(option.value);
            }}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            className={cn(
              'flex-1 items-center justify-center rounded-full px-1 active:opacity-70',
              small ? 'h-8' : 'h-10',
              selected ? 'bg-primary' : '',
            )}
          >
            <Text
              variant="body"
              numberOfLines={1}
              className={cn(
                small ? 'text-[14px]' : 'text-[15px]',
                selected ? 'font-semibold text-primary-foreground' : 'text-muted-foreground',
              )}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** One row of the grouped list: label, value, chevron. */
export function ListRow({
  label,
  value,
  valueTone = 'muted',
  expanded,
  onPress,
  testID,
}: {
  label: string;
  value: string;
  valueTone?: 'muted' | 'primary';
  /** Set for a row that opens in place: the chevron turns down while open. */
  expanded?: boolean;
  onPress: () => void;
  testID?: string;
}) {
  const themeColors = useThemeColors();
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={expanded == null ? undefined : { expanded }}
      className="min-h-[52px] flex-row items-center gap-2 px-4 active:opacity-70"
    >
      <Text variant="body" className="flex-1 font-medium">
        {label}
      </Text>
      <Text variant="body" tone={valueTone} numberOfLines={1} className="shrink">
        {value}
      </Text>
      <View style={expanded ? { transform: [{ rotate: '90deg' }] } : undefined}>
        <ChevronRight size={16} color={themeColors.textMuted} />
      </View>
    </Pressable>
  );
}

/** Holding − or + keeps stepping, after a short pause, this often. */
const STEP_REPEAT_DELAY_MS = 350;
const STEP_REPEAT_INTERVAL_MS = 90;

/** − count +, with the count always shown between the buttons. */
function CountStepper({
  count,
  min,
  max,
  onChange,
}: {
  count: number;
  min: number;
  max: number;
  onChange: (count: number) => void;
}) {
  const themeColors = useThemeColors();
  // The interval reads the newest count, not the one it started with.
  const countRef = useRef(count);
  countRef.current = count;
  const repeat = useRef<{
    delta?: number;
    delay?: ReturnType<typeof setTimeout>;
    tick?: ReturnType<typeof setInterval>;
  }>({});

  const stop = () => {
    clearTimeout(repeat.current.delay);
    clearInterval(repeat.current.tick);
    repeat.current = {};
  };
  useEffect(() => stop, []);

  const step = (delta: number) => {
    const next = Math.min(max, Math.max(min, countRef.current + delta));
    if (next === countRef.current) {
      stop();
      return;
    }
    countRef.current = next;
    onChange(next);
  };
  const start = (delta: number) => {
    stop();
    step(delta);
    repeat.current.delta = delta;
    repeat.current.delay = setTimeout(() => {
      repeat.current.tick = setInterval(() => step(delta), STEP_REPEAT_INTERVAL_MS);
    }, STEP_REPEAT_DELAY_MS);
  };
  // A touch steps on press-in. TalkBack's double tap, Switch Access and a
  // keyboard press send only a click, which reaches onPress without a
  // press-in, so onPress steps once unless a touch on that button already did.
  const touching = useRef<Record<number, boolean>>({});

  const button = (delta: -1 | 1) => {
    const disabled = delta < 0 ? count <= min : count >= max;
    const Icon = delta < 0 ? Minus : Plus;
    return (
      <Pressable
        onPressIn={() => {
          touching.current[delta] = true;
          start(delta);
        }}
        onPressOut={() => {
          // Pressability can send a quick tap's press-out late, after the
          // other button is already held: leave that button's repeat alone.
          if (repeat.current.delta === delta) stop();
          // onPress for this touch runs before this timer.
          setTimeout(() => {
            touching.current[delta] = false;
          });
        }}
        onPress={() => {
          if (!touching.current[delta]) step(delta);
        }}
        // The step already happened on press-in; no click when the finger lifts.
        android_disableSound
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={I18n.t(
          delta < 0 ? 'instalments.fewer_payments' : 'instalments.more_payments',
        )}
        hitSlop={4}
        className="h-9 w-10 items-center justify-center rounded-full active:bg-secondary"
        style={{ opacity: disabled ? 0.35 : 1 }}
      >
        <Icon size={16} color={themeColors.text} />
      </Pressable>
    );
  };

  return (
    <View className="flex-row items-center rounded-full bg-secondary/60 p-0.5">
      {button(-1)}
      <Text
        variant="bodyStrong"
        className="w-10 text-center text-[17px]"
        style={{ fontVariant: ['tabular-nums'] }}
      >
        {count}
      </Text>
      {button(1)}
    </View>
  );
}
