import type { ReactNode } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  ADD_FAB_BOTTOM_GAP,
  ADD_FAB_RIGHT_MARGIN,
  ADD_FAB_SIZE,
} from '~/components/navigation/AddFab';
import { useFollowFloatingNavStyle } from '~/components/navigation/BottomNav';
import { getFloatingNavReservedInset } from '~/components/navigation/floatingNav';
import { TABLET_CONTENT_MAX_WIDTH, useDeviceLayout } from '~/hooks/useDeviceLayout';

import { ASSISTANT_FAB_ROW_GAP, ASSISTANT_FAB_SIZE } from '../lib/fabInset';
import { AssistantFab } from './AssistantFab';

interface AssistantFabSlotProps {
  /** The main page on screen. */
  tab: string;
  /** A + floats in the other corner: the row sits on its centre line. */
  besidePlus: boolean;
  /** Floats in the same row, right after the button (Home's Today pill). */
  children?: ReactNode;
}

/**
 * The floating row in a main page's bottom-left corner: at the content's
 * leading edge, on the centre line of the + in the other corner, or just
 * above the tab bar (following it down as it minimizes) where there is none.
 * It holds the Assistant button, then Home's Today pill. With the side rail
 * the Assistant is an item in the rail instead, so only the pill floats here,
 * beside the rail.
 */
export function AssistantFabSlot({ tab, besidePlus, children }: AssistantFabSlotProps) {
  const { bottom: safeBottom } = useSafeAreaInsets();
  const { isTablet, navPlacement, navEdge, navRailInset } = useDeviceLayout();
  const followNav = useFollowFloatingNavStyle();
  const raised = besidePlus ? ADD_FAB_BOTTOM_GAP + (ADD_FAB_SIZE - ASSISTANT_FAB_SIZE) / 2 : 0;
  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        {
          position: 'absolute',
          left: 0,
          right: 0,
          zIndex: 10,
          bottom: getFloatingNavReservedInset(safeBottom, navPlacement) + raised,
        },
        navPlacement === 'side' && { [navEdge]: navRailInset },
        // The + stays put as the bar minimizes; so does the row beside it.
        !besidePlus && followNav,
      ]}
    >
      <View
        pointerEvents="box-none"
        style={[
          {
            flexDirection: 'row',
            alignItems: 'center',
            gap: ASSISTANT_FAB_ROW_GAP,
            height: ASSISTANT_FAB_SIZE,
            paddingLeft: ADD_FAB_RIGHT_MARGIN,
          },
          isTablet && { maxWidth: TABLET_CONTENT_MAX_WIDTH, alignSelf: 'center', width: '100%' },
        ]}
      >
        {/* On a tablet the content column's edge is not the screen's: no tucking. */}
        <AssistantFab
          tab={tab}
          edgeInset={isTablet ? undefined : ADD_FAB_RIGHT_MARGIN}
          raised={raised}
        />
        {children}
      </View>
    </Animated.View>
  );
}
