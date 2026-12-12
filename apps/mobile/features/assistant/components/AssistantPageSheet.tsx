import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { History } from 'lucide-react-native';
import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BackHandler,
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  type TextInputInstance,
  useWindowDimensions,
  View,
} from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import Animated, {
  Easing,
  FadeIn,
  ReduceMotion,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { SideStripSafeArea } from '~/components/layout/AdaptiveFrames';
import { ClayIcon, Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { useEdgeSwipeBack } from '~/hooks/useEdgeSwipeBack';
import { useSheetColumnStyle } from '~/hooks/useSheetColumnStyle';
import { useStableSafeAreaInsets } from '~/hooks/useStableSafeAreaInsets';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import type { RootStackParamList } from '~/navigation/rootStack';
import { triggerHaptic } from '~/services/haptics';
import { withColorAlpha } from '~/utils/color';

import type { ChatAttachment } from '../lib/attachmentRules';
import { type AssistantPage, useAssistantPageFor } from '../lib/pages';
import { type AssistantEntryContext, tabPage } from '../lib/suggestions';
import { useCatalogQuestions } from '../lib/suggestionStore';
import { Composer, MAX_QUESTION } from './Composer';
import { QuestionList } from './QuestionList';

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

/** The dim left between the status bar and the sheet at its tallest: a place to tap it closed. */
const SHEET_TOP_GAP = 44;

/** A small caps heading over a part of the sheet. */
function SectionLabel({ children }: { children: string }) {
  return (
    <Text variant="label" tone="muted" className="px-1">
      {children}
    </Text>
  );
}

/** What `tab` says it shows, else its tab's general questions, else just its name. */
function usePageFor(tab: string): AssistantPage {
  const registered = useAssistantPageFor(tab);
  return useMemo(
    () => registered ?? tabPage(tab) ?? { id: tab, context: { source: tab } },
    [registered, tab],
  );
}

const SHEET_EASING = Easing.bezier(0.32, 0.72, 0, 1);
const SHEET_RADIUS = 28;

/**
 * The transparent route is the sheet. Keep its bottom edge anchored as the
 * keyboard leaves, and grow from the last measured prompt to the full window.
 */
export function AssistantPageSheet({
  tab,
  expanded,
  renderChat,
}: {
  tab: string;
  expanded: boolean;
  renderChat: (close: () => void) => ReactNode;
}) {
  const navigation = useNavigation();
  const insets = useStableSafeAreaInsets();
  const inputRef = useRef<TextInputInstance>(null);
  const [closing, setClosing] = useState(false);
  const { height, width } = useWindowDimensions();
  const column = useSheetColumnStyle();
  const keyboard = useReanimatedKeyboardAnimation();
  const reducedMotion = useReducedMotion();
  const progress = useSharedValue(0);
  const expansion = useSharedValue(0);
  const promptSize = useSharedValue({ height, width });

  // Android can only show the keyboard once the sheet is up. Tying focus
  // to the opening animation also cancels it if the sheet closes early.
  const focusInput = useCallback(() => {
    if (navigation.isFocused()) inputRef.current?.focus();
  }, [navigation]);
  const finishClose = useCallback(() => {
    if (navigation.isFocused()) navigation.goBack();
  }, [navigation]);
  useEffect(() => {
    progress.set(
      withTiming(
        closing ? 0 : 1,
        { duration: closing ? 240 : 320, easing: SHEET_EASING, reduceMotion: ReduceMotion.Never },
        (finished) => {
          if (finished) scheduleOnRN(closing ? finishClose : focusInput);
        },
      ),
    );
  }, [closing, finishClose, focusInput, progress]);

  useEffect(() => {
    if (expanded) expansion.set(withTiming(1, { duration: 340, easing: Easing.out(Easing.cubic) }));
  }, [expanded, expansion]);

  const close = useCallback(() => {
    setClosing(true);
    Keyboard.dismiss();
  }, []);
  const swipeBack = useEdgeSwipeBack(Platform.OS === 'ios' && expanded ? close : undefined);
  useFocusEffect(
    useCallback(() => {
      const back = BackHandler.addEventListener('hardwareBackPress', () => {
        close();
        return true;
      });
      return () => back.remove();
    }, [close]),
  );

  const dim = useAnimatedStyle(() => ({ opacity: progress.get() }));
  const panel = useAnimatedStyle(() => {
    const radius = SHEET_RADIUS * (1 - expansion.get());
    const distance = expanded ? height : promptSize.get().height;
    return {
      borderTopLeftRadius: radius,
      borderTopRightRadius: radius,
      opacity: reducedMotion ? progress.get() : 1,
      transform: [{ translateY: reducedMotion ? 0 : (1 - progress.get()) * distance }],
    };
  });
  const keyboardPad = useAnimatedStyle(() => ({
    paddingBottom: Math.max(
      insets.bottom + 16,
      -keyboard.height.value + 16 * keyboard.progress.value,
    ),
  }));

  return (
    <GestureDetector gesture={swipeBack}>
      <View
        className="flex-1 justify-end"
        pointerEvents={closing ? 'none' : 'auto'}
        accessibilityViewIsModal
      >
        <Animated.View style={[StyleSheet.absoluteFill, dim]}>
          <Pressable accessible={false} className="flex-1 bg-black/40" onPress={close} />
        </Animated.View>
        <Animated.View
          className="overflow-hidden bg-background"
          onLayout={
            expanded
              ? undefined
              : ({ nativeEvent: { layout } }) => {
                  promptSize.set({ height: layout.height, width: layout.width });
                }
          }
          style={[
            expanded
              ? { alignSelf: 'center' }
              : [column, { maxHeight: height - insets.top - SHEET_TOP_GAP }],
            panel,
          ]}
        >
          {expanded ? (
            <ExpandingChat promptSize={promptSize} expansion={expansion}>
              {renderChat(close)}
            </ExpandingChat>
          ) : (
            <Animated.View className="shrink" style={keyboardPad}>
              <AssistantPrompt tab={tab} inputRef={inputRef} />
            </Animated.View>
          )}
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

// Mount at the sheet's measured size. Applying the size after the chat has
// filled the window would flash a full page for one frame on Android.
function ExpandingChat({
  promptSize,
  expansion,
  children,
}: {
  promptSize: SharedValue<{ width: number; height: number }>;
  expansion: SharedValue<number>;
  children: ReactNode;
}) {
  const { width, height } = useWindowDimensions();
  const size = useAnimatedStyle(() => {
    const start = promptSize.get();
    const remaining = 1 - expansion.get();
    return {
      width: width - (width - start.width) * remaining,
      height: height - (height - start.height) * remaining,
    };
  });
  return (
    <Animated.View style={size} entering={FadeIn.duration(220)}>
      <SideStripSafeArea>{children}</SideStripSafeArea>
    </Animated.View>
  );
}

function AssistantPrompt({
  tab,
  inputRef,
}: {
  tab: string;
  inputRef: React.Ref<TextInputInstance>;
}) {
  const page = usePageFor(tab);
  // Checked for newer questions each time the sheet opens (at most every 15 minutes).
  // Page questions all wear the Assistant's icon, as they do on its screen.
  const catalogQuestions = useCatalogQuestions(page.id, page.facts);
  const questions = useMemo(
    () => catalogQuestions.slice(0, 3).map((item) => ({ ...item, icon: 'ui/ask' as const })),
    [catalogQuestions],
  );
  const colors = useThemeColors();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList, 'Assistant'>>();
  const ask = (question?: string, attachments?: ChatAttachment[]) => {
    void triggerHaptic('selection');
    Keyboard.dismiss();
    navigation.setParams({
      context: { ...page.context, questions: questions.map((item) => item.question) },
      question: question?.trim().slice(0, MAX_QUESTION) || undefined,
      attachments: attachments?.length ? attachments : undefined,
      // Each tap asks once, also in a chat that is already open.
      askedAt: Date.now(),
    });
  };
  const hasQuote = Boolean(page.context.label || page.context.period);
  const hasSuggestions = hasQuote || questions.length > 0;

  return (
    <>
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
            Keyboard.dismiss();
            navigation.replace('AssistantChats');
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
      {hasSuggestions ? (
        <ScrollView
          style={{ flexShrink: 1 }}
          contentContainerClassName="gap-5 px-5 pt-4"
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          alwaysBounceVertical={false}
        >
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
        </ScrollView>
      ) : null}
      <View className={hasSuggestions ? 'px-5 pt-5' : 'px-5 pt-4'}>
        {/* Ready to type: opening the sheet brings the keyboard up with it. */}
        <Composer
          autoFocus={Platform.OS === 'ios'}
          inputRef={inputRef}
          placeholder={I18n.t('assistant.page_placeholder')}
          onSend={(question, attachments) => {
            if (!question.trim() && !attachments.length) return false;
            ask(question, attachments);
            return true;
          }}
        />
      </View>
    </>
  );
}
