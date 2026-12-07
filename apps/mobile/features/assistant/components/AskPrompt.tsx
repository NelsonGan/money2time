import { ChevronRight } from 'lucide-react-native';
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
 * The assistant's way into a page: a quiet row under the page's own content
 * with a question or two about it. Tapping one asks it straight away.
 */
export function AskPrompt({ questions, onAsk, className }: AskPromptProps) {
  const colors = useThemeColors();
  const shown = questions.filter(Boolean).slice(0, 2);
  if (!shown.length) return null;
  const ask = (question: string) => {
    void triggerHaptic('selection');
    onAsk(question);
  };
  return (
    <View
      className={cn('flex-row gap-3 rounded-2xl px-3.5 py-3', className)}
      style={{ backgroundColor: withColorAlpha(colors.primary, 0.05) }}
    >
      <ClayIcon name="ui/ask" size={28} />
      <View className="min-w-0 flex-1">
        <Text variant="caption" tone="muted">
          {I18n.t('assistant.ask_button')}
        </Text>
        {shown.map((question, index) => (
          <Pressable
            key={question}
            accessibilityRole="button"
            accessibilityHint={I18n.t('assistant.ask_hint')}
            onPress={() => ask(question)}
            hitSlop={{ top: 4, bottom: 4 }}
            className="flex-row items-center gap-2 py-1 active:opacity-60"
          >
            <Text
              variant={index === 0 ? 'body' : 'caption'}
              tone={index === 0 ? undefined : 'muted'}
              className="min-w-0 flex-1"
              numberOfLines={2}
            >
              {question}
            </Text>
            <ChevronRight size={14} color={colors.textMuted} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}
