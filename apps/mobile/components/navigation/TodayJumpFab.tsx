import { CalendarDays } from 'lucide-react-native';
import React, { useCallback } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ADD_FAB_RIGHT_MARGIN, FLOATING_ROW_HEIGHT } from '~/components/navigation/AddFab';
import { getFloatingNavReservedInset } from '~/components/navigation/floatingNav';
import { Text } from '~/components/ui';
import { TABLET_CONTENT_MAX_WIDTH, useDeviceLayout } from '~/hooks/useDeviceLayout';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

interface TodayJumpFabProps {
  onPress: () => void;
}

/**
 * Floating "Today" pill on Home, anchored bottom-left. Rendered at the shell
 * root next to the Add button (which sits bottom-right) so it shares the same
 * full-height positioning context, and centred on the + row so both line up
 * across the screen.
 */
export function TodayJumpFab({ onPress }: TodayJumpFabProps) {
  const themeColors = useThemeColors();
  const { bottom: safeBottom } = useSafeAreaInsets();
  const { isTablet, navPlacement, navEdge, navRailInset } = useDeviceLayout();

  const handlePress = useCallback(() => {
    void triggerHaptic('selection');
    onPress();
  }, [onPress]);

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.anchor,
        { bottom: getFloatingNavReservedInset(safeBottom, navPlacement) },
        // Beside the side rail (iPhone Duo), not under it.
        navPlacement === 'side' && { [navEdge]: navRailInset },
      ]}
    >
      <View pointerEvents="box-none" style={[styles.row, isTablet && styles.rowTablet]}>
        <Pressable
          onPress={handlePress}
          accessibilityRole="button"
          accessibilityLabel={I18n.t('common.today')}
          className="flex-row items-center gap-1.5 rounded-full bg-card border border-border/40 px-3.5 py-2.5 active:opacity-85"
          style={styles.pill}
        >
          <CalendarDays size={15} color={themeColors.primary} />
          <Text variant="caption" style={{ color: themeColors.primary }}>
            {I18n.t('common.today')}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  anchor: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    height: FLOATING_ROW_HEIGHT,
    paddingLeft: ADD_FAB_RIGHT_MARGIN,
  },
  rowTablet: {
    width: '100%',
    maxWidth: TABLET_CONTENT_MAX_WIDTH,
    alignSelf: 'center',
  },
  pill: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
});
