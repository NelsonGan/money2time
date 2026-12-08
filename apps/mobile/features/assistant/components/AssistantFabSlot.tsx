import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ADD_FAB_RIGHT_MARGIN, ADD_FAB_SIZE } from '~/components/navigation/AddFab';
import { getFloatingNavReservedInset } from '~/components/navigation/floatingNav';
import { TABLET_CONTENT_MAX_WIDTH, useDeviceLayout } from '~/hooks/useDeviceLayout';

import { ASSISTANT_FAB_BOTTOM_GAP as FAB_BOTTOM_GAP, ASSISTANT_FAB_SIZE } from '../lib/fabInset';
import { useAssistantPageFor } from '../lib/pages';
import { useAssistantPrefs, useAssistantPrefsLoaded } from '../lib/prefs';
import { type AssistantEntryContext, tabPage } from '../lib/suggestions';
import { isAssistantAvailable } from '../services/assistantApi';
import { AssistantFab } from './AssistantFab';

const PAIR_GAP = 12;

interface AssistantFabSlotProps {
  /** The main page on screen. */
  tab: string;
  /** The + floats in the bottom corner on this page: the button sits beside it. */
  plusInCorner: boolean;
  onAsk: (context: AssistantEntryContext, question?: string) => void;
  onOpenChats: () => void;
}

/**
 * Where the floating Assistant button sits over the main pages: in the + row
 * above the tab bar, at the trailing edge, or just before the + where the page
 * has one. Hidden when the person turned it off in Assistant settings.
 */
export function AssistantFabSlot({ tab, plusInCorner, onAsk, onOpenChats }: AssistantFabSlotProps) {
  const prefs = useAssistantPrefs();
  const prefsLoaded = useAssistantPrefsLoaded();
  const registered = useAssistantPageFor(tab);
  const { bottom: safeBottom } = useSafeAreaInsets();
  const { isTablet, navPlacement } = useDeviceLayout();
  const page = registered ?? tabPage(tab);
  if (!prefsLoaded || !prefs.floatingButton || !isAssistantAvailable() || !page) return null;
  // On the side rail Home's + lives in the rail, so the corner is free; the
  // Recurring page's own + stays in its corner there too.
  const besidePlus = plusInCorner && (navPlacement !== 'side' || tab === 'recurring');
  const centre = (ADD_FAB_SIZE - ASSISTANT_FAB_SIZE) / 2;
  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        zIndex: 10,
        bottom: getFloatingNavReservedInset(safeBottom, navPlacement) + FAB_BOTTOM_GAP + centre,
      }}
    >
      <View
        pointerEvents="box-none"
        style={[
          {
            flexDirection: 'row',
            justifyContent: 'flex-end',
            paddingRight: ADD_FAB_RIGHT_MARGIN + (besidePlus ? ADD_FAB_SIZE + PAIR_GAP : centre),
          },
          isTablet && { maxWidth: TABLET_CONTENT_MAX_WIDTH, alignSelf: 'center', width: '100%' },
        ]}
      >
        <AssistantFab page={page} onAsk={onAsk} onOpenChats={onOpenChats} />
      </View>
    </View>
  );
}
