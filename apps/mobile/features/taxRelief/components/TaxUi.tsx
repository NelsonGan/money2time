import type { LucideIcon } from 'lucide-react-native';
import { Check, Minus, Plus } from 'lucide-react-native';
import React from 'react';
import { Platform, Pressable, View } from 'react-native';

import { InfoTooltipButton, Text } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

/**
 * A text sized to its own words, with a hair of room after them on Android.
 * From Android 15 a text view leaves space for letters that reach past their
 * width, as Hindi's do. React Native does not measure that space, so the last
 * word would wrap out of sight.
 */
export function roomy(text: string): string {
  return Platform.OS === 'android' ? `${text}\u200A` : text;
}

/**
 * A thin bar: rosewood (the theme's primary) while it fills, green once the
 * line's limit is reached.
 */
export function TaxProgressBar({ ratio, height = 6 }: { ratio: number; height?: number }) {
  const themeColors = useThemeColors();
  const clamped = Math.max(0, Math.min(ratio, 1));
  const full = clamped >= 0.999;
  return (
    <View
      className="w-full overflow-hidden rounded-full"
      style={{ height, backgroundColor: themeColors.surfaceMuted }}
    >
      <View
        className="rounded-full"
        style={{
          height,
          width: `${clamped * 100}%`,
          backgroundColor: full ? themeColors.success : themeColors.primary,
        }}
      />
    </View>
  );
}

/** The uppercase label over a group of rows, with an optional short helper note. */
export function TaxSectionLabel({
  title,
  info,
}: {
  title: string;
  /** Explains the section behind an info button beside its title. */
  info?: string;
}) {
  return (
    <View className="mb-2 mt-6 flex-row items-center gap-1.5 px-1">
      <Text variant="label" tone="muted" className="uppercase tracking-[1.5px]">
        {roomy(title)}
      </Text>
      {info ? <InfoTooltipButton title={title} infoTooltip={info} iconSize={14} /> : null}
    </View>
  );
}

/** A small rounded badge ("Automatic", "Full", "No receipt"). */
export function TaxPill({
  label,
  tone = 'muted',
}: {
  label: string;
  tone?: 'muted' | 'success' | 'warning' | 'primary';
}) {
  const bg = {
    muted: 'bg-secondary/60',
    success: 'bg-success/15',
    warning: 'bg-warning/20',
    primary: 'bg-primary/10',
  }[tone];
  const text = {
    muted: 'text-muted-foreground',
    success: 'text-success',
    warning: 'text-warning-foreground',
    primary: 'text-primary',
  }[tone];
  return (
    <View className={`rounded-full px-2 py-0.5 ${bg}`}>
      <Text variant="caption" className={`font-medium ${text}`}>
        {roomy(label)}
      </Text>
    </View>
  );
}

/** One setup question: a card with its title, an optional ⓘ, and its answers. */
export function QuestionCard({
  title,
  info,
  children,
}: {
  title: string;
  info?: string;
  children: React.ReactNode;
}) {
  return (
    <View className="rounded-3xl border border-border/30 bg-card px-4 pb-4 pt-3.5">
      <View className="mb-3 flex-row items-start gap-1.5">
        <Text variant="bodyStrong" className="flex-1">
          {title}
        </Text>
        {info ? <InfoTooltipButton title={title} infoTooltip={info} /> : null}
      </View>
      {children}
    </View>
  );
}

export interface ChoiceOption<T extends string> {
  value: T;
  label: string;
  icon?: LucideIcon;
}

/**
 * Answers as two-column tiles, tinted with a check when picked: one answer,
 * or several with `multiple`. The same shape as the editor's category grid.
 */
export function ChoiceGrid<T extends string>({
  options,
  selected,
  onSelect,
  multiple = false,
}: {
  options: readonly ChoiceOption<T>[];
  selected: readonly T[];
  onSelect: (value: T) => void;
  multiple?: boolean;
}) {
  const themeColors = useThemeColors();
  return (
    <View className="flex-row flex-wrap" style={{ gap: 8 }}>
      {options.map((option) => {
        const isOn = selected.includes(option.value);
        const Icon = option.icon;
        return (
          <Pressable
            key={option.value}
            onPress={() => {
              void triggerHaptic('selection');
              onSelect(option.value);
            }}
            accessibilityRole={multiple ? 'checkbox' : 'radio'}
            accessibilityState={multiple ? { checked: isOn } : { selected: isOn }}
            style={{ width: '48%', flexGrow: 1 }}
            className={`min-h-[48px] flex-row items-center gap-2 rounded-2xl border px-3 py-2.5 active:opacity-80 ${
              isOn ? 'border-primary/60 bg-primary/10' : 'border-border/50 bg-background'
            }`}
          >
            {Icon ? (
              <Icon size={18} color={isOn ? themeColors.primary : themeColors.textMuted} />
            ) : null}
            <Text
              variant="body"
              className={`flex-1 ${isOn ? 'font-semibold text-primary' : ''}`}
              // The check mark takes room from an answer that filled two lines.
              numberOfLines={4}
            >
              {option.label}
            </Text>
            {isOn ? <Check size={16} color={themeColors.primary} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

/** Yes / No as two tiles. */
export function YesNo({ value, onChange }: { value: boolean; onChange: (value: boolean) => void }) {
  return (
    <ChoiceGrid
      options={[
        { value: 'no', label: I18n.t('tax_relief.setup.no') },
        { value: 'yes', label: I18n.t('tax_relief.setup.yes') },
      ]}
      selected={[value ? 'yes' : 'no']}
      onSelect={(next) => onChange(next === 'yes')}
    />
  );
}

/** A label with − n + to count something (children by group). */
export function CounterRow({
  label,
  value,
  onChange,
  max = 12,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  max?: number;
}) {
  const themeColors = useThemeColors();
  const step = (delta: number) => {
    const next = Math.min(Math.max(value + delta, 0), max);
    if (next === value) return;
    void triggerHaptic('selection');
    onChange(next);
  };
  return (
    <View className="flex-row items-center gap-3 py-1.5">
      <Text variant="body" className="flex-1">
        {label}
      </Text>
      <Pressable
        onPress={() => step(-1)}
        disabled={value === 0}
        accessibilityRole="button"
        accessibilityLabel={`${label} −`}
        hitSlop={6}
        className={`h-8 w-8 items-center justify-center rounded-full bg-secondary/70 active:opacity-70 ${
          value === 0 ? 'opacity-40' : ''
        }`}
      >
        <Minus size={16} color={themeColors.text} />
      </Pressable>
      <Text variant="bodyStrong" className="w-6 text-center">
        {value}
      </Text>
      <Pressable
        onPress={() => step(1)}
        accessibilityRole="button"
        accessibilityLabel={`${label} +`}
        hitSlop={6}
        className="h-8 w-8 items-center justify-center rounded-full bg-primary/10 active:opacity-70"
      >
        <Plus size={16} color={themeColors.primary} />
      </Pressable>
    </View>
  );
}
