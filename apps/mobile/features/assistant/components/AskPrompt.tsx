import { View } from 'react-native';

import { ClayIcon, Text } from '~/components/ui';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { cn } from '~/utils';

import { QuestionPill } from './QuestionPill';

interface AskPromptProps {
  /** One or two questions about what the page shows; the first leads. */
  questions: string[];
  onAsk: (question: string) => void;
  className?: string;
}

/**
 * The assistant's way into a page: one card under the page's own content,
 * the same on every page, holding one or two questions about what it shows.
 * Tapping one asks it straight away, quoting what the page showed.
 */
export function AskPrompt({ questions, onAsk, className }: AskPromptProps) {
  const shown = questions.filter(Boolean).slice(0, 2);
  if (!shown.length) return null;
  return (
    <View
      className={cn(
        'gap-2.5 rounded-2xl border border-border/45 bg-card px-3.5 pb-3.5 pt-3',
        className,
      )}
    >
      <View className="flex-row items-center gap-1.5">
        <ClayIcon name="ui/ask" size={18} />
        <Text variant="label" tone="muted">
          {I18n.t('assistant.title')}
        </Text>
      </View>
      <View className="items-start gap-2">
        {shown.map((question) => (
          <QuestionPill
            key={question}
            question={question}
            onPress={() => {
              void triggerHaptic('selection');
              onAsk(question);
            }}
          />
        ))}
      </View>
    </View>
  );
}
