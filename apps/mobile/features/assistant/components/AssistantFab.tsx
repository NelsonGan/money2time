import { ArrowUp, History } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import Animated, { ZoomIn, ZoomOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ClayIcon, Text } from '~/components/ui';
import { BottomSheetModal } from '~/components/ui/bottom-sheet-modal';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { usePressScale } from '~/hooks/usePressScale';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { withColorAlpha } from '~/utils/color';
import { FONT } from '~/utils/fonts';

import type { AssistantPage } from '../lib/pages';
import type { AssistantEntryContext } from '../lib/suggestions';
import { QuestionPill } from './QuestionPill';

export const ASSISTANT_FAB_SIZE = 50;

interface AssistantFabProps {
  /** What the page under the button shows. */
  page: AssistantPage;
  /** Opens the Assistant about this page, asking `question` when there is one. */
  onAsk: (context: AssistantEntryContext, question?: string) => void;
  onOpenChats: () => void;
}

/** The page the questions are about, as a reply quote: "Breakdown · December 2026". */
function PageQuote({ context }: { context: AssistantEntryContext }) {
  const colors = useThemeColors();
  const title = [context.label, context.period].filter(Boolean).join(' · ');
  if (!title) return null;
  return (
    <View
      className="flex-row gap-2.5 rounded-xl py-2 pl-2.5 pr-3"
      style={{ backgroundColor: withColorAlpha(colors.text, 0.04) }}
    >
      <View
        className="w-[3px] self-stretch rounded-full"
        style={{ backgroundColor: colors.primary }}
      />
      <View className="min-w-0 shrink gap-0.5">
        <Text variant="bodyStrong" numberOfLines={1}>
          {title}
        </Text>
        {context.detail ? (
          <Text variant="caption" tone="muted" numberOfLines={1} {...REPLAY_PRIVATE}>
            {context.detail}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

/**
 * The Assistant's way in from a page: a small round button floating over it.
 * Tapping it opens a sheet with questions about what the page shows and a box
 * to ask something else about it; either opens the Assistant with the page as
 * its context.
 */
export function AssistantFab({ page, onAsk, onOpenChats }: AssistantFabProps) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const { animatedStyle, handlePressIn, handlePressOut } = usePressScale({ depth: 0.9 });

  const ask = (question?: string) => {
    void triggerHaptic('selection');
    setOpen(false);
    setDraft('');
    onAsk({ ...page.context, questions: page.questions }, question?.trim() || undefined);
  };
  const canSend = draft.trim().length > 0;
  const questions = page.questions.filter(Boolean).slice(0, 3);

  return (
    <>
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
            setOpen(true);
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

      <BottomSheetModal
        visible={open}
        onClose={() => setOpen(false)}
        avoidKeyboard
        style={{ paddingBottom: insets.bottom + 12 }}
      >
        <View className="gap-4 px-5 pt-1">
          <View className="flex-row items-center gap-2">
            <ClayIcon name="ui/ask" size={26} flatSize={20} />
            <Text variant="subheading" className="flex-1">
              {I18n.t('assistant.title')}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                void triggerHaptic('selection');
                setOpen(false);
                onOpenChats();
              }}
              hitSlop={10}
              className="flex-row items-center gap-1.5 active:opacity-60"
            >
              <History size={16} color={colors.primary} />
              <Text variant="bodyStrong" style={{ color: colors.primary }}>
                {I18n.t('assistant.chats')}
              </Text>
            </Pressable>
          </View>
          <PageQuote context={page.context} />
          {questions.length ? (
            <View className="items-start gap-2">
              {questions.map((question) => (
                <QuestionPill key={question} question={question} onPress={() => ask(question)} />
              ))}
            </View>
          ) : null}
          <View
            className="flex-row items-end gap-2 rounded-[22px] border bg-card py-1.5 pl-4 pr-1.5"
            style={{ borderColor: withColorAlpha(colors.border, 0.7) }}
          >
            <TextInput
              {...REPLAY_PRIVATE}
              value={draft}
              onChangeText={setDraft}
              placeholder={I18n.t('assistant.page_placeholder')}
              placeholderTextColor={colors.textMuted}
              multiline
              maxLength={500}
              submitBehavior="submit"
              returnKeyType="send"
              onSubmitEditing={() => canSend && ask(draft)}
              style={{
                flex: 1,
                maxHeight: 96,
                paddingVertical: 7,
                fontFamily: FONT.regular,
                fontSize: 16,
                color: colors.text,
              }}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={I18n.t('assistant.send')}
              disabled={!canSend}
              onPress={() => ask(draft)}
              hitSlop={8}
              className="h-9 w-9 items-center justify-center rounded-full"
              style={{
                backgroundColor: canSend ? colors.primary : withColorAlpha(colors.primary, 0.25),
              }}
            >
              <ArrowUp size={18} color={colors.background} />
            </Pressable>
          </View>
        </View>
      </BottomSheetModal>
    </>
  );
}
