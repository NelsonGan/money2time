import React, { memo, useCallback, useMemo } from 'react';
import { Pressable, View, type ViewStyle } from 'react-native';
import Animated, { useAnimatedProps, useAnimatedStyle } from 'react-native-reanimated';

import {
  AlbumsIcon,
  HomeIcon,
  InsightsIcon,
  SettingsIcon,
  WalletIcon,
} from '~/components/icons/NavIcons';
import { getBlurNavView, getLiquidGlassNavView } from '~/components/navigation/liquidGlass';
import { navTabIcon, type TabName } from '~/components/navigation/navTabs';
import { ClayIcon, type ClayIconName } from '~/components/ui/ClayIcon';
import { FLAT_CLAIM_BACK, type FlatIconSpec } from '~/constants/flatIcons';
import { useIsFlatIcons, useResolvedTheme } from '~/context/ThemeContext';
import { usePressScale } from '~/hooks/usePressScale';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

/**
 * The pieces both tab bars are built from: the floating bottom bar on phones
 * and tablets, and the side rail on iPhone Duo. Same items, same surface, so
 * the two only differ in which way they run.
 */

type NavIconComponent = typeof HomeIcon;

/** Which way a bar runs: a row along the bottom, or a column down the side. */
type NavAxis = 'horizontal' | 'vertical';

export interface TabNavProps {
  tabs: readonly TabName[];
  activeTab: TabName;
  onTabChange: (tab: TabName) => void;
  /**
   * Side rail aligned to the top (iPad): reports where the tab pill ends,
   * measured from the top of the window, so the + can sit right under it.
   */
  onRailPillEnd?: (y: number) => void;
  /**
   * Side rail only: opens the Assistant's sheet about the page on screen,
   * shown as the pill's last item, under a divider (it is an action, not a
   * page). Absent when the Assistant is off.
   */
  onOpenAssistant?: () => void;
}

// Calendar zoom layers use positive z-indices and extend beneath the tab bar.
// Keep the bar above them so it remains visible and receives touches.
export const NAV_OVERLAY_Z_INDEX = 20;

/** Shared tab-press behaviour for both bars: a haptic, then the switch. */
export function useTabPressHandler(onTabChange: (tab: TabName) => void) {
  return useCallback(
    (tab: TabName) => {
      void triggerHaptic('medium');
      onTabChange(tab);
    },
    [onTabChange],
  );
}

interface NavTabMeta {
  icon: ClayIconName;
  activeIcon: ClayIconName;
  /**
   * Optional pre-clay SVG override. Other pages, including Calendar, use
   * the flat Lucide glyph ClayIcon maps their art to.
   */
  flatIcon?: NavIconComponent;
  /**
   * Flat-only override for a tab without its own SVG, where the clay art's
   * shared flat glyph means something else (the "money in" wallet).
   */
  flatGlyph?: Partial<FlatIconSpec>;
  labelKey: string;
}

/**
 * Tab glyphs in both icon styles.
 *
 * Clay artwork carries its own colour, so an active clay tab is a different
 * *file* rather than a tint — see components/ui/ClayIcon.tsx. Tabs with only
 * one pose (Calendar, Albums and the extra pages) reuse their
 * resting art and lean on the size and opacity step instead. The flat set is
 * the pre-clay SVG pair, which does the opposite: one component, tinted and
 * filled when active.
 */
export const NAV_TAB_META: Record<TabName, NavTabMeta> = {
  calendar: {
    icon: 'ui/calendar',
    activeIcon: 'ui/calendar',
    labelKey: 'nav.tab_calendar',
  },
  accounts: {
    icon: 'nav/wallet',
    activeIcon: 'nav/wallet-active',
    flatIcon: WalletIcon,
    labelKey: 'nav.tab_accounts',
  },
  insights: {
    icon: 'nav/insights',
    activeIcon: 'nav/insights-active',
    flatIcon: InsightsIcon,
    labelKey: 'nav.tab_insights',
  },
  albums: {
    icon: 'settings/albums',
    activeIcon: 'settings/albums',
    flatIcon: AlbumsIcon,
    labelKey: 'nav.tab_albums',
  },
  settings: {
    icon: 'nav/settings',
    activeIcon: 'nav/settings-active',
    flatIcon: SettingsIcon,
    labelKey: 'nav.tab_settings',
  },
  goals: {
    icon: 'status/goal-target',
    activeIcon: 'status/goal-target',
    labelKey: 'nav.tab_goals',
  },
  recurring: {
    icon: 'settings/recurring',
    activeIcon: 'settings/recurring',
    labelKey: 'nav.tab_recurring',
  },
  instalments: {
    icon: 'settings/instalments',
    activeIcon: 'settings/instalments',
    labelKey: 'nav.tab_instalments',
  },
  reimbursements: {
    icon: 'money-time/wallet-in',
    activeIcon: 'money-time/wallet-in',
    flatGlyph: FLAT_CLAIM_BACK,
    labelKey: 'nav.tab_reimbursements',
  },
  receipts: {
    icon: 'settings/receipts',
    activeIcon: 'settings/receipts',
    labelKey: 'nav.tab_receipts',
  },
  settleUp: {
    icon: 'settings/settle-up',
    activeIcon: 'settings/settle-up',
    labelKey: 'nav.tab_settle_up',
  },
  taxRelief: {
    icon: 'settings/tax-relief',
    activeIcon: 'settings/tax-relief',
    labelKey: 'nav.tab_tax_relief',
  },
};

/** Keep page labels even when home replaces the page's glyph. */
export function getNavTabMeta(tab: TabName, tabs: readonly TabName[]): NavTabMeta {
  const meta = NAV_TAB_META[tab];
  return navTabIcon(tab, tabs) === 'home'
    ? { ...meta, icon: 'nav/home', activeIcon: 'nav/home-active', flatIcon: HomeIcon }
    : meta;
}

/** One item's height, in a row or a column. */
const NAV_ITEM_EXTENT = 58;
const ICON_SIZE = 26;
const ICON_SIZE_ACTIVE = 30;
const ICON_OPACITY_RESTING = 0.72;

export const NavItem = memo(function NavItemImpl({
  tab,
  tabs,
  isActive,
  axis,
  onPressTab,
}: {
  tab: TabName;
  tabs: readonly TabName[];
  isActive: boolean;
  axis: NavAxis;
  onPressTab: (tab: TabName) => void;
}) {
  const meta = getNavTabMeta(tab, tabs);
  const { animatedStyle, handlePressIn, handlePressOut } = usePressScale({ depth: 0.85 });
  const handlePress = useCallback(() => onPressTab(tab), [onPressTab, tab]);
  const themeColors = useThemeColors();
  const isRow = axis === 'horizontal';

  return (
    <View className={isRow ? 'flex-1' : undefined}>
      <Animated.View style={animatedStyle} className={isRow ? 'flex-1' : undefined}>
        <Pressable
          onPress={handlePress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          // The glyph is artwork with no text, so the label has to come from
          // here or a screen reader announces an unnamed button.
          accessibilityRole="tab"
          accessibilityState={{ selected: isActive }}
          accessibilityLabel={I18n.t(meta.labelKey)}
          className={
            isRow
              ? 'items-center justify-center rounded-2xl mx-0.5'
              : 'items-center justify-center rounded-2xl my-0.5'
          }
          style={{ height: NAV_ITEM_EXTENT }}
        >
          <NavTabGlyph
            meta={meta}
            active={isActive}
            size={isActive ? ICON_SIZE_ACTIVE : ICON_SIZE}
            flatSize={ICON_SIZE}
            flatColor={isActive ? themeColors.primary : themeColors.textMuted}
            opacity={isActive ? undefined : ICON_OPACITY_RESTING}
          />
        </Pressable>
      </Animated.View>
    </View>
  );
});

/**
 * A tab's glyph exactly as the bar draws it, for the bar itself and for every
 * place that lists tabs (Bottom bar settings, the Display preview), so a list
 * never shows a different icon from the bar.
 *
 * Flat tabs with their own SVG pair (home, wallet, insights, albums, settings)
 * draw it, tinted and filled when active; the rest fall back to ClayIcon's
 * flat glyph. Clay tabs swap to their `-active` file instead of tinting.
 */
export function NavTabGlyph({
  meta,
  active = false,
  size,
  flatSize = size,
  flatColor,
  opacity,
}: {
  meta: NavTabMeta;
  active?: boolean;
  /** The clay art's square; a flat glyph is centred in the same box. */
  size: number;
  flatSize?: number;
  flatColor: string;
  /** Clay only: dims a resting tab, which flat does with colour instead. */
  opacity?: number;
}) {
  const isFlat = useIsFlatIcons();
  const FlatIcon = meta.flatIcon;
  if (isFlat && FlatIcon) {
    return (
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <FlatIcon
          size={flatSize}
          color={flatColor}
          strokeWidth={active ? 2.2 : 1.6}
          filled={active}
        />
      </View>
    );
  }
  return (
    <ClayIcon
      name={active ? meta.activeIcon : meta.icon}
      size={size}
      opacity={opacity}
      flat={meta.flatGlyph}
      flatSize={flatSize - 2}
      flatColor={flatColor}
    />
  );
}

/**
 * An item in the pill that does something instead of switching pages (the
 * Assistant, in the side rail): a resting tab's glyph, size and press.
 */
export function NavActionItem({
  icon,
  label,
  size = ICON_SIZE,
  onPress,
}: {
  icon: ClayIconName;
  label: string;
  /** Artwork drawn with more room around it than the tab glyphs takes a larger size. */
  size?: number;
  onPress: () => void;
}) {
  const { animatedStyle, handlePressIn, handlePressOut } = usePressScale({ depth: 0.85 });
  const themeColors = useThemeColors();
  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        accessibilityRole="button"
        accessibilityLabel={label}
        className="items-center justify-center rounded-2xl my-0.5"
        style={{ height: NAV_ITEM_EXTENT }}
      >
        <ClayIcon
          name={icon}
          size={size}
          opacity={ICON_OPACITY_RESTING}
          flatSize={ICON_SIZE - 2}
          flatColor={themeColors.textMuted}
        />
      </Pressable>
    </Animated.View>
  );
}

/** A short line across a vertical pill, between its pages and an action. */
export function NavDivider() {
  const themeColors = useThemeColors();
  return (
    <View
      className="self-center my-1 rounded-full"
      style={{ width: 24, height: 1.5, backgroundColor: themeColors.border }}
    />
  );
}

/**
 * The bar's pill: Liquid Glass where the OS has it, else a blurred
 * translucent card. `thickness` is its height in a row, its width in a column.
 */
export function NavSurface({
  axis,
  thickness,
  children,
}: {
  axis: NavAxis;
  thickness: number;
  children: React.ReactNode;
}) {
  const resolvedTheme = useResolvedTheme();
  const GlassNavView = getLiquidGlassNavView();
  const BlurNavView = GlassNavView ? null : getBlurNavView();
  const AnimatedBlurNavView = useMemo(
    () => (BlurNavView ? Animated.createAnimatedComponent(BlurNavView) : null),
    [BlurNavView],
  );
  const hasBlurView = Boolean(BlurNavView);
  const blurAnimatedProps = useAnimatedProps(() => ({ intensity: 70 }));
  const fallbackTintStyle = useAnimatedStyle(() => ({ opacity: hasBlurView ? 0.4 : 0.8 }));
  const isRow = axis === 'horizontal';
  const size: ViewStyle = isRow ? { height: thickness } : { width: thickness };

  if (GlassNavView) {
    return (
      <GlassNavView
        glassEffectStyle="regular"
        isInteractive
        colorScheme={resolvedTheme}
        style={{
          ...size,
          borderRadius: thickness / 2,
          overflow: 'hidden',
          flexDirection: isRow ? 'row' : 'column',
          alignItems: isRow ? 'center' : 'stretch',
          ...(isRow ? { paddingHorizontal: 8 } : { paddingVertical: 8, paddingHorizontal: 4 }),
        }}
      >
        {children}
      </GlassNavView>
    );
  }

  return (
    <View className="rounded-full shadow-float" style={size}>
      <View
        className={
          isRow
            ? 'flex-1 overflow-hidden rounded-full border border-border/50'
            : 'overflow-hidden rounded-full border border-border/50'
        }
      >
        {AnimatedBlurNavView ? (
          <AnimatedBlurNavView
            pointerEvents="none"
            animatedProps={blurAnimatedProps}
            tint={resolvedTheme === 'dark' ? 'dark' : 'light'}
            style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
          />
        ) : null}
        <Animated.View
          pointerEvents="none"
          className="absolute inset-0 bg-card"
          style={fallbackTintStyle}
        />
        {isRow ? (
          <View className="flex-1 flex-row items-center px-2">{children}</View>
        ) : (
          <View className="py-2 px-1">{children}</View>
        )}
      </View>
    </View>
  );
}
