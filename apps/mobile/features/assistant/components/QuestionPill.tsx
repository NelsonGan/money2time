import { CornerDownRight } from 'lucide-react-native';
import { Pressable } from 'react-native';

import { Text } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { withColorAlpha } from '~/utils/color';
import { FONT } from '~/utils/fonts';

/**
 * A question to ask with one tap, the same wherever it shows: on a page's
 * Assistant card and under an answer ("Ask next"). A soft accent pill sized to
 * its text.
 */
export function QuestionPill({ question, onPress }: { question: string; onPress: () => void }) {
  const colors = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={I18n.t('assistant.ask_hint')}
      onPress={onPress}
      className="max-w-full flex-row items-center gap-2 rounded-xl py-2 pl-2.5 pr-3 active:opacity-60"
      style={{ backgroundColor: withColorAlpha(colors.primary, 0.08) }}
    >
      <CornerDownRight size={15} color={colors.primary} />
      <Text
        variant="body"
        className="shrink text-[15px] leading-5"
        style={{ color: colors.primary, fontFamily: FONT.medium, fontWeight: '500' }}
        numberOfLines={2}
      >
        {question}
      </Text>
    </Pressable>
  );
}
