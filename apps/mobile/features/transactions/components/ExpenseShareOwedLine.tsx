import { ArrowDownLeft, User } from 'lucide-react-native';
import React from 'react';
import { View } from 'react-native';

import { Text, TimeValueInline } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import type { UserSettings } from '~/types';
import { cn } from '~/utils';
import { withColorAlpha } from '~/utils/color';
import { formatAmount, formatHours } from '~/utils/formatters';

interface ExpenseShareOwedLineProps {
  ownShare: number;
  owed: number;
  settings: UserSettings;
  isTimeMode?: boolean;
  /**
   * `center`: under a page's total, as a bar showing how the total splits
   * with the two parts labelled beneath it. `start`: under a list row, as
   * two small chips.
   */
  align?: 'center' | 'start';
  compact?: boolean;
  className?: string;
}

/** The smallest a part of the bar is drawn, so a small owed amount still shows. */
const MIN_SEGMENT = 0.04;

/**
 * Under a spending total that counts money paid for friends: how much of it
 * is the user's own share and how much friends still owe them.
 */
export function ExpenseShareOwedLine({
  ownShare,
  owed,
  settings,
  isTimeMode = false,
  align = 'start',
  compact = false,
  className,
}: ExpenseShareOwedLineProps) {
  const themeColors = useThemeColors();
  const shareLabel = String(I18n.t('albums.balances.your_share'));
  const owedLabel = String(I18n.t('transactions.settleUp.owed_to_you'));
  const format = (value: number) =>
    isTimeMode ? formatHours(value, settings) : formatAmount(value, settings, { showSign: false });
  const shareText = format(ownShare);
  const owedText = format(owed);
  const accessibilityLabel = `${shareLabel} ${shareText}, ${owedLabel} ${owedText}`;
  const shareColor = themeColors.primary;
  const owedColor = themeColors.success;

  const amount = (text: string, color: string, size: 'sm' | 'md') => {
    const textClassName =
      size === 'md' ? 'text-[12.5px] leading-[16px]' : 'text-[11px] leading-[14px]';
    return isTimeMode ? (
      <TimeValueInline
        value={text}
        variant="caption"
        textClassName={cn('font-semibold', textClassName)}
        style={{ color }}
        iconColor={color}
        iconSize={size === 'md' ? 12 : 10}
        containerClassName="gap-0.5"
      />
    ) : (
      <Text variant="caption" className={cn('font-semibold', textClassName)} style={{ color }}>
        {text}
      </Text>
    );
  };

  if (align === 'center') {
    const total = ownShare + owed;
    const owedPart =
      total > 0 ? Math.min(1 - MIN_SEGMENT, Math.max(MIN_SEGMENT, owed / total)) : 0.5;
    return (
      <View
        accessible
        accessibilityLabel={accessibilityLabel}
        className={cn('w-full items-center', className)}
      >
        <View className={cn('w-full', compact ? 'max-w-[320px]' : 'max-w-[360px]')}>
          <View className="h-2 w-full flex-row" style={{ gap: 3 }}>
            <View
              className="h-full rounded-full"
              style={{ flex: 1 - owedPart, backgroundColor: shareColor }}
            />
            <View
              className="h-full rounded-full"
              style={{ flex: owedPart, backgroundColor: owedColor }}
            />
          </View>
          <View className="mt-2 flex-row items-center justify-between gap-2">
            <View className="flex-row items-center gap-1.5">
              <View className="h-2 w-2 rounded-full" style={{ backgroundColor: shareColor }} />
              <Text variant="caption" tone="muted" className="text-[11px] leading-[15px]">
                {shareLabel}
              </Text>
              {amount(shareText, themeColors.text, 'md')}
            </View>
            <View className="flex-row items-center gap-1.5">
              <View
                className="h-4 w-4 items-center justify-center rounded-full"
                style={{ backgroundColor: withColorAlpha(owedColor, 0.14) }}
              >
                <ArrowDownLeft size={10} color={owedColor} strokeWidth={2.6} />
              </View>
              <Text variant="caption" tone="muted" className="text-[11px] leading-[15px]">
                {owedLabel}
              </Text>
              {amount(owedText, owedColor, 'md')}
            </View>
          </View>
        </View>
      </View>
    );
  }

  const chip = (
    Icon: typeof User,
    color: string,
    background: string,
    border: string,
    label: string,
    text: string,
    labelColor: string,
  ) => (
    // An opaque card underneath, so a tinted pill reads the same on any row colour.
    <View className="overflow-hidden rounded-full" style={{ backgroundColor: themeColors.card }}>
      <View
        className="flex-row items-center gap-1 rounded-full border px-2 py-[3px]"
        style={{ backgroundColor: background, borderColor: border }}
      >
        <Icon size={10} color={color} strokeWidth={2.4} />
        <Text
          variant="caption"
          className="text-[11px] leading-[14px]"
          style={{ color: labelColor }}
        >
          {label}
        </Text>
        {amount(text, color, 'sm')}
      </View>
    </View>
  );

  return (
    <View
      accessible
      accessibilityLabel={accessibilityLabel}
      className={cn('flex-row flex-wrap items-center', compact ? 'gap-1' : 'gap-1.5', className)}
    >
      {chip(
        User,
        themeColors.text,
        themeColors.card,
        withColorAlpha(themeColors.text, 0.08),
        shareLabel,
        shareText,
        themeColors.textMuted,
      )}
      {chip(
        ArrowDownLeft,
        owedColor,
        withColorAlpha(owedColor, 0.1),
        withColorAlpha(owedColor, 0.22),
        owedLabel,
        owedText,
        withColorAlpha(owedColor, 0.85),
      )}
    </View>
  );
}
