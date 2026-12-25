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
import { type AmountMask, amountMaskOf, MASKED_AMOUNT } from '~/utils/amountMask';

/** The buttons the Money tab puts beside a page's figure. */
export interface AssetsPaneChrome {
  settings: React.ReactNode;
  add: React.ReactNode;
}

const AssetsPaneContext = createContext<AssetsPaneChrome | null>(null);

export const AssetsPaneProvider = AssetsPaneContext.Provider;

/** A smaller figure under the page's own, after what it is. */
export interface AssetsHeaderStat {
  label: string;
  value: string;
  /** Left out when it would give away a hidden figure, e.g. a gain or a loss. */
  icon?: LucideIcon;
  tone?: 'success' | 'error';
}

/** The eye in each state, and what the next tap on it does. */
const EYE: Record<AmountMask, { icon: LucideIcon; action: string }> = {
  none: { icon: Eye, action: 'accounts.hide_totals' },
  totals: { icon: EyeClosed, action: 'accounts.hide_balances' },
  all: { icon: EyeOff, action: 'accounts.show_balances' },
};

/** What a screen reader says: only the name of an amount that is hidden. */
const spoken = (label: string, value: string) =>
  value === MASKED_AMOUNT ? label : `${label}, ${value}`;

const PAGE_PADDING = 20;
/** The two buttons, the gap between them and the one before them. */
const BUTTONS_WIDTH = 40 * 2 + 8 + 12;

/**
 * The top of every money page: its figure on the left with the eye beside its
 * name, the tab's buttons on the right, then its smaller figures on a line.
 */
export function AssetsHeader({
  label,
  value,
  period,
  labelUnder = false,
  negative = false,
  timeValue = false,
  onPress,
  stats,
}: {
  label: string;
  value: string;
  /** Over the figure in place of its label: what the page is on, to change it. */
  period?: React.ReactNode;
  /** With `period`, puts the label under the figure. Else it is only read out. */
  labelUnder?: boolean;
  negative?: boolean;
  /** The figure is hours of work, so a clock goes in front of it. */
  timeValue?: boolean;
  onPress?: () => void;
  stats: readonly AssetsHeaderStat[];
}) {
  const chrome = useContext(AssetsPaneContext);
  const { settings, cycleAmountMask } = useApp();
  const themeColors = useThemeColors();
  const { width: frameWidth } = useContentFrame();
  const { contentWidth: pageWidth } = useDeviceLayout();
  const { maxWidth } = useWideTabColumns();

  // With no wide layout, a tablet still keeps the page to its readable column.
  const contentWidth =
    (maxWidth != null ? Math.min(frameWidth, maxWidth) : pageWidth) - PAGE_PADDING * 2;
  const figureWidth = contentWidth - (chrome ? BUTTONS_WIDTH : 0) - (timeValue ? 30 : 0);
  const color = negative ? themeColors.error : themeColors.text;
  const { icon: EyeIcon, action } = EYE[amountMaskOf(settings)];

  const press = onPress
    ? () => {
        void triggerHaptic('selection');
        onPress();
      }
    : undefined;
  const total = (
    <>
      {timeValue ? <Clock size={24} color={color} strokeWidth={2.4} /> : null}
      <Text
        variant="title"
        numberOfLines={1}
        className="shrink"
        style={[styles.value, { color, fontSize: fitFontSize(value, figureWidth, 36, 16) }]}
      >
        {value}
      </Text>
    </>
  );

  // Read out with the figure.
  const name = (
    <Pressable
      onPress={press}
      disabled={!press}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className="shrink flex-row items-center gap-0.5 active:opacity-70"
    >
      <Text variant="body" tone="muted" numberOfLines={1} className="shrink">
        {label}
      </Text>
      {press ? (
        <ChevronRight size={15} color={themeColors.mutedForeground} strokeWidth={2.4} />
      ) : null}
    </Pressable>
  );

  return (
    <View className="bg-background pb-2.5 pt-1.5" style={styles.page}>
      <View className="flex-row items-center">
        {/* The figure comes first for a screen reader, then the eye that hides it. */}
        <View className="min-w-0 flex-1 flex-col-reverse items-start">
          {press ? (
            <Pressable
              onPress={press}
              accessibilityRole="button"
              accessibilityLabel={spoken(label, value)}
              className="max-w-full flex-row items-center gap-1.5 active:opacity-70"
            >
              {total}
            </Pressable>
          ) : (
            <View
              accessible
              accessibilityLabel={spoken(label, value)}
              className="max-w-full flex-row items-center gap-1.5"
            >
              {total}
            </View>
          )}
          <View className="max-w-full flex-row items-center" style={styles.labelRow}>
            {period ?? name}
            <Pressable
              onPress={() => {
                void triggerHaptic('selection');
                cycleAmountMask();
              }}
              // The glyph is small; the area a thumb gets is not.
              hitSlop={{ top: 12, bottom: 2, left: 0, right: 18 }}
              accessibilityRole="button"
              accessibilityLabel={I18n.t(action)}
              style={styles.eye}
              className="active:opacity-60"
            >
              <EyeIcon size={17} color={themeColors.mutedForeground} strokeWidth={2.2} />
            </Pressable>
          </View>
        </View>
        {chrome ? (
          <View className="flex-row items-center" style={styles.buttons}>
            {chrome.settings}
            {chrome.add}
          </View>
        ) : null}
      </View>

      {period && labelUnder ? <View className="flex-row pb-1">{name}</View> : null}
      {stats.length > 0 ? (
        <View className="flex-row flex-wrap items-center" style={styles.stats}>
          {stats.map(({ icon: Icon, label: statLabel, value: statValue, tone }) => {
            const statColor = tone ? themeColors[tone] : themeColors.text;
            return (
              <View
                key={statLabel}
                accessible
                accessibilityLabel={spoken(statLabel, statValue)}
                className="flex-row items-center gap-1.5"
              >
                <Text variant="caption" tone="muted" numberOfLines={1}>
                  {statLabel}
                </Text>
                {Icon ? <Icon size={14} color={statColor} strokeWidth={2.6} /> : null}
                <Text
                  variant="bodyStrong"
                  numberOfLines={1}
                  style={[styles.statValue, { color: statColor }]}
                >
                  {statValue}
                </Text>
              </View>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: PAGE_PADDING },
  labelRow: { minHeight: 30 },
  value: { lineHeight: 44, letterSpacing: -0.6 },
  buttons: { gap: 8, marginLeft: 12 },
  // A second line only where the names are long.
  stats: { columnGap: 18, rowGap: 2, marginTop: 2 },
  statValue: { fontSize: 14, lineHeight: 20 },
  eye: { marginLeft: 6, width: 26, height: 26, alignItems: 'center', justifyContent: 'center' },
});
