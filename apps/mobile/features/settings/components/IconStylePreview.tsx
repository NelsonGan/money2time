import React from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { HomeIcon, InsightsIcon, WalletIcon } from '~/components/icons/NavIcons';
import { CLAY_ICON_SOURCES, type ClayIconName } from '~/constants/clayIcons.generated';
import { FLAT_ICON_FOR_CLAY } from '~/constants/flatIcons';
import { useThemeColors } from '~/hooks/useThemeColors';
import type { IconStyle } from '~/types';
import { withColorAlpha } from '~/utils/color';

/** Three Settings tiles, shown in each style so the pairing is obvious. */
const TILE_ICONS: ClayIconName[] = ['settings/display', 'settings/budget', 'settings/recurring'];

interface IconStylePreviewProps {
  iconStyle: IconStyle;
}

/**
 * A small sample of one icon style: three Settings tiles over three tab icons.
 * The icon style picker shows one per option, and the What's New card shows
 * the pair.
 *
 * It does not go through `ClayIcon`: that component follows the user's
 * setting, and a preview has to show the style they are *not* using too. The
 * flat tiles still resolve through `FLAT_ICON_FOR_CLAY` so the preview cannot
 * promise an icon the setting would not produce. The tab row names the
 * `NavIcons` components because `BottomNav` draws those, not the map.
 */
export function IconStylePreview({ iconStyle }: IconStylePreviewProps) {
  const colors = useThemeColors();
  const divider = withColorAlpha(colors.text, 0.12);

  if (iconStyle === 'clay') {
    return (
      <View style={styles.preview}>
        <View style={styles.row}>
          {TILE_ICONS.map((name) => (
            <Image key={name} source={CLAY_ICON_SOURCES[name]} style={styles.clay} />
          ))}
        </View>
        <View style={[styles.divider, { backgroundColor: divider }]} />
        <View style={styles.row}>
          <Image source={CLAY_ICON_SOURCES['nav/home-active']} style={styles.clayNav} />
          <Image
            source={CLAY_ICON_SOURCES['nav/wallet']}
            style={[styles.clayNav, styles.resting]}
          />
          <Image
            source={CLAY_ICON_SOURCES['nav/insights']}
            style={[styles.clayNav, styles.resting]}
          />
        </View>
      </View>
    );
  }

  const plate = withColorAlpha(colors.primary, 0.1);
  return (
    <View style={styles.preview}>
      <View style={styles.row}>
        {TILE_ICONS.map((name) => {
          const Icon = FLAT_ICON_FOR_CLAY[name].icon;
          return (
            <View key={name} style={[styles.plate, { backgroundColor: plate }]}>
              <Icon size={18} color={colors.primary} />
            </View>
          );
        })}
      </View>
      <View style={[styles.divider, { backgroundColor: divider }]} />
      <View style={styles.row}>
        <HomeIcon size={24} color={colors.primary} strokeWidth={2.2} filled />
        <WalletIcon size={24} color={colors.textMuted} strokeWidth={1.6} />
        <InsightsIcon size={24} color={colors.textMuted} strokeWidth={1.6} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  preview: {
    alignItems: 'center',
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 34,
  },
  // A fixed width: the preview sizes to its rows, so a percentage collapses.
  divider: {
    width: 96,
    height: 1,
  },
  clay: {
    width: 34,
    height: 34,
    resizeMode: 'contain',
  },
  clayNav: {
    width: 26,
    height: 26,
    resizeMode: 'contain',
  },
  resting: {
    opacity: 0.72,
  },
  plate: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
