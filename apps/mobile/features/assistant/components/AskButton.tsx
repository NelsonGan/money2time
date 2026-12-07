import { Sparkles } from 'lucide-react-native';
import { Pressable, View } from 'react-native';
import Animated, { ZoomIn, ZoomOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ADD_FAB_RIGHT_MARGIN, getAboveFabRowInset } from '~/components/navigation/AddFab';
import { getFloatingNavReservedInset } from '~/components/navigation/floatingNav';
import { Text } from '~/components/ui';
import { useDeviceLayout } from '~/hooks/useDeviceLayout';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

import { isAssistantAvailable } from '../services/assistantApi';

/**
 * The floating "Ask" pill on a tab page: opens the assistant about what the
 * page shows. It sits where the + sits on Calendar (above the + when this page
 * has one too), so it never covers the page's own controls.
 */
export function AskButton({
  onPress,
  aboveFab = false,
}: {
  onPress: () => void;
  aboveFab?: boolean;
}) {
  const colors = useThemeColors();
  const { bottom } = useSafeAreaInsets();
  const { navPlacement } = useDeviceLayout();
  if (!isAssistantAvailable()) return null;
  const bottomInset = aboveFab
    ? getAboveFabRowInset(bottom, navPlacement)
    : navPlacement === 'side'
      ? bottom + 16
      : getFloatingNavReservedInset(bottom) + 12;
  return (
    <Animated.View
      entering={ZoomIn.springify().damping(16)}
      exiting={ZoomOut.duration(140)}
      pointerEvents="box-none"
      style={{ position: 'absolute', right: ADD_FAB_RIGHT_MARGIN, bottom: bottomInset }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={I18n.t('assistant.ask_button')}
        onPress={() => {
          void triggerHaptic('light');
          onPress();
        }}
        className="flex-row items-center gap-1.5 rounded-full px-4 shadow-soft active:scale-95"
        style={{ height: 48, backgroundColor: colors.primary }}
      >
        <Sparkles size={18} color="#FFFFFF" />
        <View>
          <Text variant="bodyStrong" style={{ color: '#FFFFFF' }}>
            {I18n.t('assistant.ask_button')}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}
