import type { ReactNode } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ADD_FAB_RIGHT_MARGIN, useFabWidth } from '~/components/navigation/AddFab';
import { useFollowFloatingNavStyle } from '~/components/navigation/BottomNav';
import { FAB_HEIGHT, getFloatingNavReservedInset } from '~/components/navigation/floatingNav';
import { TABLET_CONTENT_MAX_WIDTH, useDeviceLayout } from '~/hooks/useDeviceLayout';

import { ASSISTANT_FAB_ROW_GAP } from '../lib/fabInset';
import { AssistantFab } from './AssistantFab';

interface AssistantFabSlotProps {
  /** The main page on screen. */
  tab: string;
  /**
   * A + floats in the other corner. The row sits at the same height either
   * way (the + is centred on it), but beside a + it stays put as the bar
   * minimizes, as the + does.
   */
  besidePlus: boolean;
  /** Floats in the same row, right after the button (Home's Today pill). */
  children?: ReactNode;
}

/**
 * The floating row in a main page's bottom-left corner: at the content's
 * leading edge, just above the tab bar's clearance on every page, with the +
 * in the other corner (where there is one) on its centre line. Without a + it
 * follows the bar down as it minimizes.
 * It holds the Assistant button, then Home's Today pill. With the side rail
 * the Assistant is an item in the rail instead, so only the pill floats here,
 * beside the rail.
 */
export function AssistantFabSlot({ tab, besidePlus, children }: AssistantFabSlotProps) {
  const { bottom: safeBottom } = useSafeAreaInsets();
  const { isTablet, navPlacement, navEdge, navRailInset } = useDeviceLayout();
  // The + stays put as the bar minimizes; so does the row beside it.
  const fabWidth = useFabWidth();
  const followNav = useFollowFloatingNavStyle(!besidePlus);
  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        {
          position: 'absolute',
          left: 0,
          right: 0,
          zIndex: 10,
          bottom: getFloatingNavReservedInset(safeBottom, navPlacement),
        },
        navPlacement === 'side' && { [navEdge]: navRailInset },
        followNav,
      ]}
    >
      <View
        pointerEvents="box-none"
        style={[
          {
            flexDirection: 'row',
            alignItems: 'center',
            gap: ASSISTANT_FAB_ROW_GAP,
            height: FAB_HEIGHT,
            paddingLeft: ADD_FAB_RIGHT_MARGIN,
            paddingRight: besidePlus ? ADD_FAB_RIGHT_MARGIN + fabWidth + ASSISTANT_FAB_ROW_GAP : 0,
          },
          isTablet && { maxWidth: TABLET_CONTENT_MAX_WIDTH, alignSelf: 'center', width: '100%' },
        ]}
      >
        {/* On a tablet the content column's edge is not the screen's: no tucking. */}
        <AssistantFab tab={tab} edgeInset={isTablet ? undefined : ADD_FAB_RIGHT_MARGIN} />
        {children}
      </View>
    </Animated.View>
  );
}
