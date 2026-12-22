import { ChevronRight, Clock, Eye, EyeOff, type LucideIcon } from 'lucide-react-native';
import React, { createContext, useContext } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useContentFrame } from '~/components/layout/ContentFrame';
import { TabletContentContainer } from '~/components/layout/TabletContentContainer';
import { Text } from '~/components/ui';
import { headlineFontSize } from '~/features/items/lib/headlineFontSize';
import { useThemeColors } from '~/hooks/useThemeColors';
import { useWideTabColumns } from '~/hooks/useWideTabColumns';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

/** What the assets tab puts around a page's figure: its buttons and the tabs. */
export interface AssetsPaneChrome {
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  tabs: React.ReactNode;
}

const AssetsPaneContext = createContext<AssetsPaneChrome | null>(null);

export const AssetsPaneProvider = AssetsPaneContext.Provider;

/** Null when the page stands on its own, e.g. Goals in the bottom bar. */
export function useAssetsPane(): AssetsPaneChrome | null {
  return useContext(AssetsPaneContext);
}

export interface AssetsHeaderStat {
  icon: LucideIcon;
  text: string;
  tone?: 'success' | 'error' | 'muted';
  /** Says what a bare amount is; the text itself is read when left out. */
  accessibilityLabel?: string;
}

const SIDE_WIDTH = 40;
const SIDE_GAP = 10;
const PAGE_PADDING = 20;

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
  onLongPress,
  longPressLabel,
  stats,
  hidden = false,
  onToggleHidden,
  toggleLabel,
}: {
  label: string;
  value: string;
  negative?: boolean;
  /** The figure is hours of work, so a clock goes in front of it. */
  timeValue?: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
  /** Names the long press for screen readers. */
  longPressLabel?: string;
  stats: readonly AssetsHeaderStat[];
  hidden?: boolean;
  /** Omitted on pages whose amounts are never masked. */
  onToggleHidden?: () => void;
  toggleLabel?: string;
}) {
  const chrome = useAssetsPane();
  const themeColors = useThemeColors();
  const { width: frameWidth, onFold = false } = useContentFrame();
  const { maxWidth } = useWideTabColumns();

  // The open Duo folds through the middle of the page, so the figure takes
  // the left half and the tabs the right one.
  const split = onFold && chrome !== null;
  const contentWidth = Math.min(frameWidth, maxWidth ?? frameWidth) - PAGE_PADDING * 2;
  const figureWidth =
    (split ? contentWidth / 2 : contentWidth) -
    (chrome ? (SIDE_WIDTH + SIDE_GAP) * 2 : 0) -
    (timeValue ? 26 : 0);
  const color = negative ? themeColors.error : themeColors.text;
  const statColor = {
    success: themeColors.success,
    error: themeColors.error,
    muted: themeColors.textMuted,
  };
  const ToggleIcon = hidden ? EyeOff : Eye;

  const figure = (
    <View style={split ? styles.half : null}>
      <View className="flex-row items-center" style={styles.figureRow}>
        {chrome ? <View style={styles.side}>{chrome.leading}</View> : null}
        <Pressable
          onPress={
            onPress
              ? () => {
                  void triggerHaptic('selection');
                  onPress();
                }
              : undefined
          }
          onLongPress={
            onLongPress
              ? () => {
                  void triggerHaptic('medium');
                  onLongPress();
                }
              : undefined
          }
          disabled={!onPress && !onLongPress}
          accessibilityRole={onPress ? 'button' : undefined}
          accessibilityLabel={`${label}, ${value}`}
          accessibilityActions={
            onLongPress ? [{ name: 'longpress', label: longPressLabel }] : undefined
          }
          onAccessibilityAction={({ nativeEvent }) => {
            if (nativeEvent.actionName === 'longpress') onLongPress?.();
          }}
          className="min-w-0 flex-1 items-center active:opacity-70"
        >
          <View className="flex-row items-center gap-1">
            <Text variant="caption" numberOfLines={1} style={{ color }}>
              {label}
            </Text>
            {onPress ? <ChevronRight size={14} color={color} strokeWidth={2.4} /> : null}
          </View>
          <View className="flex-row items-center gap-1.5">
            {timeValue ? <Clock size={20} color={color} strokeWidth={2.4} /> : null}
            <Text
              variant="title"
              numberOfLines={1}
              style={[styles.value, { color, fontSize: headlineFontSize(value, figureWidth) }]}
            >
              {value}
            </Text>
          </View>
        </Pressable>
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
            <Icon size={14} color={statColor[tone]} strokeWidth={2.4} />
            <Text
              variant="caption"
              numberOfLines={1}
              className="shrink"
              style={{ color: statColor[tone] }}
            >
              {text}
            </Text>
          </View>
        ))}
        {onToggleHidden ? (
          <Pressable
            onPress={() => {
              void triggerHaptic('selection');
              onToggleHidden();
            }}
            // The glyph is small; the area a thumb gets is not.
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 16 }}
            accessibilityRole="button"
            accessibilityLabel={toggleLabel}
            style={styles.eye}
            className="active:opacity-60"
          >
            <ToggleIcon size={17} color={themeColors.textMuted} strokeWidth={2.2} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );

  return (
    <View className="bg-background pb-1.5 pt-1">
      <TabletContentContainer maxWidth={maxWidth}>
        <View className={split ? 'flex-row items-center px-5' : 'gap-1.5 px-5'}>
          {figure}
          {chrome ? <View style={split ? styles.half : null}>{chrome.tabs}</View> : null}
        </View>
      </TabletContentContainer>
    </View>
  );
}

/** Props for the eye that masks every balance, shared by the assets pages. */
export function balancesEye(hidden: boolean, onToggleHidden: () => void) {
  return {
    hidden,
    onToggleHidden,
    toggleLabel: String(I18n.t(hidden ? 'accounts.show_balances' : 'accounts.hide_balances')),
  };
}

const styles = StyleSheet.create({
  half: { width: '50%' },
  figureRow: { minHeight: 58, columnGap: SIDE_GAP },
  side: { width: SIDE_WIDTH, alignItems: 'flex-start' },
  trailing: { alignItems: 'flex-end' },
  // One line height at every size, so a long figure does not move the tabs.
  value: { lineHeight: 38 },
  statsRow: { minHeight: 28 },
  eye: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
});
