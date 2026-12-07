import { Pressable, View } from 'react-native';

import { ClayIcon, Text } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { cn } from '~/utils';
import { withColorAlpha } from '~/utils/color';

interface AskPromptProps {
  /** One or two questions about what the page shows; the first leads. */
  questions: string[];
  onAsk: (question: string) => void;
  className?: string;
}

/**
 * The assistant's way into a page: small question pills under the page's own
 * content. Tapping one asks it straight away, quoting what the page showed.
 */
export function AskPrompt({ questions, onAsk, className }: AskPromptProps) {
  const colors = useThemeColors();
  const shown = questions.filter(Boolean).slice(0, 2);
  if (!shown.length) return null;
  return (
    <View className={cn('flex-row items-start gap-2', className)}>
      <View className="pt-1">
        <ClayIcon name="ui/ask" size={22} />
      </View>
      <View className="min-w-0 flex-1 flex-row flex-wrap gap-2">
        {shown.map((question) => (
          <Pressable
            key={question}
            accessibilityRole="button"
            accessibilityLabel={`${I18n.t('assistant.ask_button')}: ${question}`}
            accessibilityHint={I18n.t('assistant.ask_hint')}
            onPress={() => {
              void triggerHaptic('selection');
              onAsk(question);
            }}
            className="max-w-full rounded-2xl px-3 py-1.5 active:opacity-60"
            style={{ backgroundColor: withColorAlpha(colors.primary, 0.08) }}
          >
            <Text variant="caption" style={{ color: colors.primary }} numberOfLines={2}>
              {question}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
