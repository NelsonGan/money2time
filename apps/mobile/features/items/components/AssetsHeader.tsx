import { ChevronRight, Clock, Eye, EyeClosed, EyeOff, type LucideIcon } from 'lucide-react-native';
import React, { createContext, useContext } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useContentFrame } from '~/components/layout/ContentFrame';
import { Text } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { fitFontSize } from '~/features/items/lib/fitFontSize';
import { useDeviceLayout } from '~/hooks/useDeviceLayout';
import { useThemeColors } from '~/hooks/useThemeColors';
import { useWideTabColumns } from '~/hooks/useWideTabColumns';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { cn } from '~/utils';
import { type AmountMask, amountMaskOf } from '~/utils/amountMask';

/** What the assets tab puts around a page's figure: its buttons and the tabs. */
export interface AssetsPaneChrome {
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  tabs: React.ReactNode;
}

const AssetsPaneContext = createContext<AssetsPaneChrome | null>(null);

export const AssetsPaneProvider = AssetsPaneContext.Provider;

export interface AssetsHeaderStat {
  /** Left out when it would give away a hidden figure, e.g. a gain or a loss. */
  icon?: LucideIcon;
  text: string;
  tone?: 'success' | 'error' | 'muted';
  /** Says what a bare amount is; the text itself is read when left out. */
  accessibilityLabel?: string;
}

/** The eye in each state, and what the next tap on it does. */
const EYE: Record<AmountMask, { icon: LucideIcon; action: string }> = {
  none: { icon: Eye, action: 'accounts.hide_totals' },
  totals: { icon: EyeClosed, action: 'accounts.hide_balances' },
  all: { icon: EyeOff, action: 'accounts.show_balances' },
};

const SIDE_WIDTH = 40;
const SIDE_GAP = 10;
const PAGE_PADDING = 20;
const EYE_SIZE = 28;
/** Kept clear on each side of the open Duo's fold, like the columns below. */
const FOLD_INSET = 10;

/**
 * The top of every assets page: its figure in the middle, between the tab's
 * buttons, one line of detail with the eye, then the tabs. The rows keep the
 * same height on every page so the tabs stay put when switching.
 */
export function AssetsHeader({
  label,
  value,
  negative = false,
  timeValue = false,
  onPress,
  stats,
}: {
  label: string;
  value: string;
  negative?: boolean;
  /** The figure is hours of work, so a clock goes in front of it. */
  timeValue?: boolean;
  onPress?: () => void;
  stats: readonly AssetsHeaderStat[];
}) {
  // None when the page stands on its own, e.g. Goals in the bottom bar.
  const chrome = useContext(AssetsPaneContext);
  const { settings, cycleAmountMask } = useApp();
  const themeColors = useThemeColors();
  const { width: frameWidth, onFold = false } = useContentFrame();
  const { contentWidth: pageWidth } = useDeviceLayout();
  const { maxWidth } = useWideTabColumns();

  // The open Duo folds through the middle of the page, so the figure takes
  // the left half and the tabs the right one.
  const split = onFold;
  // With no wide layout, a tablet still keeps the page to its readable column.
  const contentWidth =
    (maxWidth != null ? Math.min(frameWidth, maxWidth) : pageWidth) - PAGE_PADDING * 2;
  const rowWidth = split ? contentWidth / 2 - FOLD_INSET : contentWidth;
  const figureWidth = rowWidth - (chrome ? (SIDE_WIDTH + SIDE_GAP) * 2 : 0) - (timeValue ? 26 : 0);
  // What the eye, the glyphs and the gaps leave for the line of detail.
  const statsFontSize = fitFontSize(
    stats.map(({ text }) => text).join(''),
    rowWidth - EYE_SIZE - stats.length * 30,
    13,
    10,
  );
  const color = negative ? themeColors.error : themeColors.text;
  const statColor = {
    success: themeColors.success,
    error: themeColors.error,
    muted: themeColors.textMuted,
  };
  const { icon: EyeIcon, action } = EYE[amountMaskOf(settings)];

  const total = (
    <>
      <View className="max-w-full flex-row items-center gap-1">
        <Text variant="caption" numberOfLines={1} className="shrink" style={{ color }}>
          {label}
        </Text>
        {onPress ? <ChevronRight size={14} color={color} strokeWidth={2.4} /> : null}
      </View>
      <View className="max-w-full flex-row items-center gap-1.5">
        {timeValue ? <Clock size={20} color={color} strokeWidth={2.4} /> : null}
        <Text
          variant="title"
          numberOfLines={1}
          className="shrink"
          style={[styles.value, { color, fontSize: fitFontSize(value, figureWidth, 30, 15) }]}
        >
          {value}
        </Text>
      </View>
    </>
  );

  const figure = (
    <View style={split ? [styles.half, styles.beforeFold] : null}>
      <View className="flex-row items-center" style={styles.figureRow}>
        {chrome ? <View style={styles.side}>{chrome.leading}</View> : null}
        {onPress ? (
          <Pressable
            onPress={() => {
              void triggerHaptic('selection');
              onPress();
            }}
            accessibilityRole="button"
            accessibilityLabel={`${label}, ${value}`}
            className="min-w-0 flex-1 items-center active:opacity-70"
          >
            {total}
          </Pressable>
        ) : (
          <View
            accessible
            accessibilityLabel={`${label}, ${value}`}
            className="min-w-0 flex-1 items-center"
          >
            {total}
          </View>
        )}
        {chrome ? <View style={[styles.side, styles.trailing]}>{chrome.trailing}</View> : null}
      </View>

      <View className="flex-row items-center justify-center gap-3" style={styles.statsRow}>
        {stats.map(({ icon: Icon, text, tone = 'muted', accessibilityLabel }, index) => (
          <View
            key={index}
            accessible
            accessibilityLabel={accessibilityLabel ?? text}
            className="shrink flex-row items-center gap-1"
          >
            {Icon ? <Icon size={14} color={statColor[tone]} strokeWidth={2.4} /> : null}
            <Text
              variant="caption"
              numberOfLines={1}
              className="shrink"
              style={{ color: statColor[tone], fontSize: statsFontSize }}
            >
              {text}
            </Text>
          </View>
        ))}
        <Pressable
          onPress={() => {
            void triggerHaptic('selection');
            cycleAmountMask();
          }}
          // The glyph is small; the area a thumb gets is not.
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 16 }}
          accessibilityRole="button"
          accessibilityLabel={I18n.t(action)}
          style={styles.eye}
          className="active:opacity-60"
        >
          <EyeIcon size={17} color={themeColors.textMuted} strokeWidth={2.2} />
        </Pressable>
      </View>
    </View>
  );

  return (
    <View className="bg-background pb-1.5 pt-1">
      {/* The same space above as the header of every other tab. */}
      <View className={cn('px-5 pt-1.5', split ? 'flex-row items-center' : 'gap-1.5')}>
        {figure}
        {chrome ? (
          <View style={split ? [styles.half, styles.afterFold] : null}>{chrome.tabs}</View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  half: { width: '50%' },
  beforeFold: { paddingRight: FOLD_INSET },
  afterFold: { paddingLeft: FOLD_INSET },
  figureRow: { minHeight: 58, columnGap: SIDE_GAP },
  side: { width: SIDE_WIDTH, alignItems: 'flex-start' },
  trailing: { alignItems: 'flex-end' },
  // One line height at every size, so a long figure does not move the tabs.
  value: { lineHeight: 38 },
  statsRow: { minHeight: 28 },
  eye: { width: EYE_SIZE, height: EYE_SIZE, alignItems: 'center', justifyContent: 'center' },
});
