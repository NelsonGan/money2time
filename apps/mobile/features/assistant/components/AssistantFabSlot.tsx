import { useMemo } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ADD_FAB_RIGHT_MARGIN } from '~/components/navigation/AddFab';
import { useFollowFloatingNavStyle } from '~/components/navigation/BottomNav';
import { getFloatingNavReservedInset } from '~/components/navigation/floatingNav';
import { TABLET_CONTENT_MAX_WIDTH, useDeviceLayout } from '~/hooks/useDeviceLayout';
import { triggerHaptic } from '~/services/haptics';

import { useAssistantFabEnabled } from '../lib/fabInset';
import { useAssistantPageFor } from '../lib/pages';
import { useAssistantPrefsLoaded } from '../lib/prefs';
import { type AssistantEntryContext, tabPage } from '../lib/suggestions';
import { AssistantFab } from './AssistantFab';

interface AssistantFabSlotProps {
  /** The main page on screen. */
  tab: string;
  onOpen: (context: AssistantEntryContext) => void;
}

/**
 * Where the floating Assistant button sits over a main page with the bottom
 * tab bar: just above the bar (following it down as it minimizes), at the
 * content's trailing edge. Only pages without a + show it; the + owns that
 * corner. With the side rail the Assistant is an item in the rail instead
 * (useRailAssistant).
 */
export function AssistantFabSlot({ tab, onOpen }: AssistantFabSlotProps) {
  const { bottom: safeBottom } = useSafeAreaInsets();
  const { isTablet, navPlacement } = useDeviceLayout();
  const followNav = useFollowFloatingNavStyle();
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
        followNav,
      ]}
    >
      <View
        pointerEvents="box-none"
        style={[
          { flexDirection: 'row', justifyContent: 'flex-end', paddingRight: ADD_FAB_RIGHT_MARGIN },
          isTablet && { maxWidth: TABLET_CONTENT_MAX_WIDTH, alignSelf: 'center', width: '100%' },
        ]}
      >
        {/* On a tablet the content column's edge is not the screen's: no tucking. */}
        <AssistantFab
          tab={tab}
          edgeInset={isTablet ? undefined : ADD_FAB_RIGHT_MARGIN}
          onOpen={onOpen}
        />
      </View>
    </Animated.View>
  );
}

/**
 * The side rail's Assistant item (iPad, open iPhone Duo): opens the Assistant
 * about the page on screen, as the floating button does, or a plain Assistant
 * on a page without questions of its own (Settings). Undefined while the
 * button is turned off in Assistant settings, so the rail leaves it out.
 */
export function useRailAssistant(
  tab: string,
  onOpen: (context: AssistantEntryContext) => void,
  onOpenPlain: () => void,
): (() => void) | undefined {
  const enabled = useAssistantFabEnabled();
  const prefsLoaded = useAssistantPrefsLoaded();
  const registered = useAssistantPageFor(tab);
  const page = useMemo(() => registered ?? tabPage(tab), [registered, tab]);
  return useMemo(() => {
    if (!prefsLoaded || !enabled) return undefined;
    return () => {
      void triggerHaptic('selection');
      if (page) onOpen({ ...page.context, questions: page.questions });
      else onOpenPlain();
    };
  }, [enabled, onOpen, onOpenPlain, page, prefsLoaded]);
}
