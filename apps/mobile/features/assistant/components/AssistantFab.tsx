import { ArrowUp, History } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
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

import { ASSISTANT_FAB_SIZE } from '../lib/fabInset';
import type { AssistantPage } from '../lib/pages';
import type { AssistantEntryContext } from '../lib/suggestions';
import { QuestionList } from './QuestionList';

export { ASSISTANT_FAB_SIZE };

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
    <View className="flex-row gap-3 rounded-2xl border border-border/45 bg-card py-3 pl-3 pr-4">
      <View
        className="w-[3px] self-stretch rounded-full"
        style={{ backgroundColor: colors.primary }}
      />
      <View className="min-w-0 shrink gap-0.5">
        <Text variant="bodyStrong" numberOfLines={1}>
          {title}
        </Text>
        {context.detail ? (
          <Text variant="body" tone="muted" numberOfLines={1} {...REPLAY_PRIVATE}>
            {context.detail}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

/** A small caps heading over a part of the sheet. */
function SectionLabel({ children }: { children: string }) {
  return (
    <Text variant="label" tone="muted" className="px-1">
      {children}
    </Text>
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
  const questions = page.questions
    .filter(Boolean)
    .slice(0, 3)
    .map((question) => ({ icon: 'ui/ask' as const, question }));
  const hasQuote = Boolean(page.context.label || page.context.period);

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
        style={{ paddingBottom: insets.bottom + 16 }}
      >
        <View className="items-center pt-2.5">
          <View className="h-1 w-10 rounded-full bg-border/60" />
        </View>
        <View className="flex-row items-center gap-2.5 px-5 pb-3.5 pt-3">
          <ClayIcon name="settings/assistant" size={26} flatSize={20} />
          <Text variant="subheading" className="flex-1" accessibilityRole="header">
            {I18n.t('assistant.title')}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              void triggerHaptic('selection');
              setOpen(false);
              onOpenChats();
            }}
            hitSlop={8}
            className="flex-row items-center gap-1.5 rounded-full px-3 py-1.5 active:opacity-60"
            style={{ backgroundColor: withColorAlpha(colors.text, 0.06) }}
          >
            <History size={15} color={colors.text} />
            <Text variant="caption" style={{ color: colors.text }}>
              {I18n.t('assistant.chats')}
            </Text>
          </Pressable>
        </View>
        <View
          className="mx-5"
          style={{
            height: StyleSheet.hairlineWidth,
            backgroundColor: withColorAlpha(colors.border, 0.9),
          }}
        />
        <View className="gap-5 px-5 pt-4">
          {hasQuote ? (
            <View className="gap-2">
              <SectionLabel>{I18n.t('assistant.from_this_page')}</SectionLabel>
              <PageQuote context={page.context} />
            </View>
          ) : null}
          {questions.length ? (
            <View className="gap-2">
              <SectionLabel>{I18n.t('assistant.try_asking')}</SectionLabel>
              <QuestionList suggestions={questions} onPress={(question) => ask(question)} />
            </View>
          ) : null}
          <View
            className="flex-row items-end gap-2 rounded-[26px] border bg-card py-2 pl-4 pr-2"
            style={{
              borderColor: withColorAlpha(colors.border, 0.45),
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.08,
              shadowRadius: 14,
              elevation: 4,
            }}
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
                paddingVertical: 8,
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
