import { ChevronRight } from 'lucide-react-native';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { ClayIcon, Text } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { withColorAlpha } from '~/utils/color';

import type { Suggestion } from '../lib/suggestions';

/**
 * Questions to ask with one tap, as rows in one bordered card: the Assistant's
 * opening screen and the floating button's sheet.
 */
export function QuestionList({
  suggestions,
  onPress,
}: {
  suggestions: Suggestion[];
  onPress: (question: string) => void;
}) {
  const colors = useThemeColors();
  return (
    <View className="overflow-hidden rounded-2xl border border-border/45 bg-card">
      {suggestions.map((suggestion, index) => (
        <Pressable
          key={suggestion.question}
          accessibilityRole="button"
          accessibilityHint={I18n.t('assistant.ask_hint')}
          onPress={() => onPress(suggestion.question)}
          className="flex-row items-center gap-3 px-3.5 py-3 active:opacity-70"
          style={
            index > 0
              ? {
                  borderTopWidth: StyleSheet.hairlineWidth,
                  borderTopColor: withColorAlpha(colors.border, 0.8),
                }
              : undefined
          }
        >
          <ClayIcon name={suggestion.icon} size={28} />
          <QuestionText question={suggestion.question} />
          <ChevronRight size={16} color={colors.textMuted} />
        </Pressable>
      ))}
    </View>
  );
}

/**
 * A question of up to two lines. On Android a question that only just fits on
 * one line is measured as two (a hair narrower than the width it is drawn at),
 * so its row came out two lines tall around one drawn line. Laid out at its
 * own width once known, it is measured and drawn alike.
 */
function QuestionText({ question }: { question: string }) {
  const [width, setWidth] = useState<number | null>(null);
  return (
    <View
      className="min-w-0 flex-1"
      onLayout={
        Platform.OS === 'android' ? (event) => setWidth(event.nativeEvent.layout.width) : undefined
      }
    >
      <Text variant="body" numberOfLines={2} style={width === null ? undefined : { width }}>
        {question}
      </Text>
    </View>
  );
}
