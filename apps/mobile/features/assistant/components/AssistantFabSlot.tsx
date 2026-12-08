import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ADD_FAB_RIGHT_MARGIN } from '~/components/navigation/AddFab';
import { getFloatingNavReservedInset } from '~/components/navigation/floatingNav';
import { TABLET_CONTENT_MAX_WIDTH, useDeviceLayout } from '~/hooks/useDeviceLayout';

import { ASSISTANT_FAB_BOTTOM_GAP } from '../lib/fabInset';
import type { AssistantEntryContext } from '../lib/suggestions';
import { AssistantFab } from './AssistantFab';

interface AssistantFabSlotProps {
  /** The main page on screen. */
  tab: string;
  onOpen: (context: AssistantEntryContext) => void;
}

/**
 * Where the floating Assistant button sits over a main page: above the tab
 * bar, at the content's trailing edge. Only pages without a + show it; the +
 * owns that corner.
 */
export function AssistantFabSlot({ tab, onOpen }: AssistantFabSlotProps) {
  const { bottom: safeBottom } = useSafeAreaInsets();
  const { isTablet, navPlacement } = useDeviceLayout();
  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        zIndex: 10,
        bottom: getFloatingNavReservedInset(safeBottom, navPlacement) + ASSISTANT_FAB_BOTTOM_GAP,
      }}
    >
      <View
        pointerEvents="box-none"
        style={[
          { flexDirection: 'row', justifyContent: 'flex-end', paddingRight: ADD_FAB_RIGHT_MARGIN },
          isTablet && { maxWidth: TABLET_CONTENT_MAX_WIDTH, alignSelf: 'center', width: '100%' },
        ]}
      >
        <AssistantFab tab={tab} onOpen={onOpen} />
      </View>
    </View>
  );
}
