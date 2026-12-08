import { Pressable } from 'react-native';
import Animated, { ZoomIn, ZoomOut } from 'react-native-reanimated';

import { ClayIcon } from '~/components/ui';
import { usePressScale } from '~/hooks/usePressScale';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

import { ASSISTANT_FAB_SIZE } from '../lib/fabInset';
import { useAssistantPageFor } from '../lib/pages';
import { useAssistantPrefs, useAssistantPrefsLoaded } from '../lib/prefs';
import { type AssistantEntryContext, tabPage } from '../lib/suggestions';
import { isAssistantAvailable } from '../services/assistantApi';

export { ASSISTANT_FAB_SIZE };

interface AssistantFabProps {
  /** The main page the button sits on. */
  tab: string;
  /** Opens the Assistant about this page; its questions show on the start screen. */
  onOpen: (context: AssistantEntryContext) => void;
}

/**
 * The Assistant's way in from a main page: a small round button. Tapping it
 * opens the Assistant straight away with the page as its context. Hidden when
 * the person turned it off in Assistant settings.
 */
export function AssistantFab({ tab, onOpen }: AssistantFabProps) {
  const prefs = useAssistantPrefs();
  const prefsLoaded = useAssistantPrefsLoaded();
  const registered = useAssistantPageFor(tab);
  const { animatedStyle, handlePressIn, handlePressOut } = usePressScale({ depth: 0.9 });
  const page = registered ?? tabPage(tab);
  if (!prefsLoaded || !prefs.floatingButton || !isAssistantAvailable() || !page) return null;

  return (
    <Animated.View
      entering={ZoomIn.duration(180)}
      exiting={ZoomOut.duration(140)}
      style={animatedStyle}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={I18n.t('assistant.open')}
        onPress={() => {
          void triggerHaptic('selection');
          onOpen({ ...page.context, questions: page.questions });
        }}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        className="items-center justify-center rounded-full border border-border/40 bg-card"
        style={{
          width: ASSISTANT_FAB_SIZE,
          height: ASSISTANT_FAB_SIZE,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 0.14,
          shadowRadius: 8,
          elevation: 5,
        }}
      >
        <ClayIcon name="ui/ask" size={32} flatSize={22} />
      </Pressable>
    </Animated.View>
  );
}
