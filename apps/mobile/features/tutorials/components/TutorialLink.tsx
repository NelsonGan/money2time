import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BookOpen, ChevronRight } from 'lucide-react-native';
import React from 'react';
import { Pressable } from 'react-native';

import { Text } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import type { RootStackParamList } from '~/navigation/rootStack';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { triggerHaptic } from '~/services/haptics';

/** Opens the tutorial of a feature that has nothing in it yet. */
export function TutorialLink({ id }: { id: string }) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const themeColors = useThemeColors();
  return (
    <Pressable
      onPress={() => {
        void triggerHaptic('selection');
        void trackEvent(AnalyticsEvents.TUTORIAL_OPENED, { tutorial: id, source: 'empty_state' });
        navigation.navigate('TutorialDetail', { id });
      }}
      hitSlop={8}
      accessibilityRole="button"
      className="mt-4 min-h-[36px] flex-row items-center gap-1.5 px-3 active:opacity-60"
    >
      <BookOpen size={16} color={themeColors.primary} strokeWidth={2.2} />
      <Text variant="bodyStrong" tone="primary">
        {I18n.t('statement_import.how_to_video')}
      </Text>
      <ChevronRight size={15} color={themeColors.primary} strokeWidth={2.4} />
    </Pressable>
  );
}
