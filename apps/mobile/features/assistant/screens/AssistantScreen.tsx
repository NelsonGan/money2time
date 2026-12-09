import * as Clipboard from 'expo-clipboard';
import {
  Check,
  ChevronRight,
  Copy,
  History,
  type LucideIcon,
  RotateCcw,
  Settings,
  Sparkles,
  SquarePen,
} from 'lucide-react-native';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, Platform, Pressable, type ScrollViewInstance, View } from 'react-native';
import { KeyboardChatScrollView, KeyboardStickyView } from 'react-native-keyboard-controller';
import Animated, {
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Mascot } from '~/components/feedback/Mascot';
import { SettingsHeader, SettingsPageLayout, Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { HeaderIconButton } from '~/components/ui/settings';
import { useApp } from '~/context/AppContext';
import { SignInGate } from '~/features/cloudSync/components/SignInGate';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { triggerHaptic } from '~/services/haptics';
import type { TransactionWithRelations } from '~/types';
import { withColorAlpha } from '~/utils/color';

import type { CreditsState } from '../agent/protocol';
import { AnswerView } from '../components/AnswerView';
import { SentAttachments } from '../components/Attachments';
import { ChartScrollLockContext } from '../components/charts/interaction';
import { ProgressBar } from '../components/charts/ProgressBar';
import { Composer, MAX_QUESTION } from '../components/Composer';
import { formatDayKey } from '../components/format';
import { QuestionList } from '../components/QuestionList';
import type { OpenTarget } from '../engine/types';
import {
  type AssistantQuote,
  type AssistantTurn,
  useAssistantChat,
} from '../hooks/useAssistantChat';
import { discardAttachment } from '../lib/attachmentFiles';
import type { ChatAttachment } from '../lib/attachmentRules';
import { useAssistantPrefs } from '../lib/prefs';
import {
  type AssistantEntryContext,
  contextSuggestions,
  startFacts,
  type Suggestion,
  withoutRepeats,
} from '../lib/suggestions';
import { useCatalogQuestions } from '../lib/suggestionStore';

interface AssistantScreenProps {
  context: AssistantEntryContext | null;
  /** A question to ask straight away (a suggestion tapped on another page). */
  initialQuestion?: string;
  /** Photos and PDFs asked with it (the page sheet's box); the chat keeps them. */
  initialAttachments?: ChatAttachment[];
  /** When that question was tapped: a chat already open asks each tap once. */
  askedAt?: number;
  /** A chat from Chats to open (picked at `askedAt`). */
  threadId?: string;
  /** Start a new chat (asked from Chats at `askedAt`). */
  newChat?: boolean;
  onBack: () => void;
  onOpenChats: () => void;
  onOpenSettings: () => void;
  onOpenTarget: (target: OpenTarget) => void;
  onOpenTransaction: (transaction: TransactionWithRelations) => void;
  onOpenRecurringRule: (ruleId: string) => void;
  onUpgrade: () => void;
  /** Opens Account to sign in again, when the Worker no longer knows the session. */
  onSignIn: () => void;
}

/** Room between the question box and the keyboard, while it is up. */
const KEYBOARD_GAP = 10;

/** What the assistant is doing while a step runs, by the tools it called. */
function workingLabel(names: string[]): string {
  const name = names[0];
  if (!name) return I18n.t('assistant.working.thinking');
  if (name === 'list_transactions') return I18n.t('assistant.working.entries');
  if (name === 'get_budgets') return I18n.t('assistant.working.budget');
  if (name === 'get_accounts' || name === 'net_worth_history')
    return I18n.t('assistant.working.accounts');
  if (name === 'get_recurring') return I18n.t('assistant.working.recurring');
  return I18n.t('assistant.working.spending');
}

/** The reset day in the phone's time zone (the Worker resets at midnight UTC). */
function resetDate(credits: CreditsState): string {
  const at = new Date(credits.resetsAt);
  if (Number.isNaN(at.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return formatDayKey(`${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}`);
}

function CreditsPill({ credits, onPress }: { credits: CreditsState | null; onPress: () => void }) {
  const colors = useThemeColors();
  if (!credits) return <View />;
  const empty = credits.remaining <= 0;
  const tone = empty ? colors.error : colors.primary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={I18n.t(
        credits.remaining === 1 ? 'assistant.credits_left_one' : 'assistant.credits_left_other',
        { count: credits.remaining },
      )}
      onPress={onPress}
      hitSlop={8}
      className="flex-row items-center gap-1 rounded-full px-2 py-1 active:opacity-60"
      style={{ backgroundColor: withColorAlpha(tone, 0.08) }}
    >
      <Sparkles size={12} color={tone} />
      <Text variant="caption" style={{ color: tone }}>
        {I18n.t('assistant.credits_short', { count: credits.remaining })}
      </Text>
    </Pressable>
  );
}

/** The month's questions at a glance: how many are left, a bar, the reset day. */
function CreditsInfo({ credits, onUpgrade }: { credits: CreditsState; onUpgrade: () => void }) {
  const colors = useThemeColors();
  const empty = credits.remaining <= 0;
  // `remaining` includes extra credits: the bar is this month's allowance alone.
  const monthLeft = Math.max(0, credits.limit - credits.used);
  const ratio = credits.limit > 0 ? Math.min(1, monthLeft / credits.limit) : 0;
  return (
    <Animated.View
      entering={FadeInDown.duration(180)}
      className="mb-2 w-4/5 gap-2 self-start rounded-2xl border border-border/45 bg-card px-3.5 py-3"
    >
      <View className="flex-row items-baseline justify-between gap-3">
        <Text variant="caption" style={empty ? { color: colors.error } : undefined}>
          {I18n.t('assistant.credits_count', { count: monthLeft, limit: credits.limit })}
          {credits.extra > 0 ? (
            <Text variant="caption" tone="muted">
              {`  ${I18n.t('assistant.credits_extra_short', { count: credits.extra })}`}
            </Text>
          ) : null}
        </Text>
        <Text variant="caption" tone="muted">
          {I18n.t('assistant.credits_resets', { date: resetDate(credits) })}
        </Text>
      </View>
      <View className="flex-row items-center gap-3">
        <View className="flex-1">
          <ProgressBar value={ratio} color={empty ? colors.error : colors.primary} thin />
        </View>
        {credits.plan === 'free' ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={I18n.t('assistant.credits_pro')}
            onPress={onUpgrade}
            hitSlop={8}
            className="active:opacity-60"
          >
            <Text variant="caption" style={{ color: colors.primary }}>
              {I18n.t('assistant.credits_pro')}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </Animated.View>
  );
}

/** The page a question was asked from, as a muted line above it in its bubble. */
function QuoteBlock({ quote }: { quote: AssistantQuote }) {
  const colors = useThemeColors();
  return (
    <View className="mb-0.5 flex-row items-center gap-1.5">
      <View className="h-3 w-[2px] rounded-full" style={{ backgroundColor: colors.primary }} />
      <Text variant="caption" tone="muted" numberOfLines={1} className="shrink">
        {quote.title}
      </Text>
    </View>
  );
}

/** The answer's text, as plain text to paste elsewhere. */
function answerText(answer: NonNullable<AssistantTurn['answer']>): string {
  return answer.parts
    .flatMap((part) => (part.kind === 'text' ? [part.text.replace(/\*\*/g, '')] : []))
    .join('\n\n');
}

/** Under an answer, as in ChatGPT and Claude: small icon actions (copy). */
function AnswerActions({ answer }: { answer: NonNullable<AssistantTurn['answer']> }) {
  const colors = useThemeColors();
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);
  const text = answerText(answer);
  if (!text) return null;
  const Icon = copied ? Check : Copy;
  return (
    <View className="-ml-1.5 flex-row items-center">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={I18n.t(copied ? 'common.copied' : 'common.copy')}
        onPress={() => {
          void triggerHaptic('selection');
          void Clipboard.setStringAsync(text);
          setCopied(true);
        }}
        hitSlop={6}
        className="h-8 w-8 items-center justify-center rounded-full active:opacity-60"
      >
        <Icon size={16} color={copied ? colors.success : colors.textMuted} />
      </Pressable>
    </View>
  );
}

/** While a question runs: a softly pulsing dot and what the assistant is doing. */
function WorkingLine({ label }: { label: string }) {
  const colors = useThemeColors();
  const pulse = useSharedValue(0.35);
  useEffect(() => {
    pulse.set(withRepeat(withTiming(1, { duration: 700 }), -1, true));
  }, [pulse]);
  const dotStyle = useAnimatedStyle(() => ({
    opacity: pulse.get(),
    transform: [{ scale: 0.8 + pulse.get() * 0.25 }],
  }));
  return (
    <Animated.View entering={FadeIn.duration(200)} className="flex-row items-center gap-2.5 py-1">
      <Animated.View
        className="h-3 w-3 rounded-full"
        style={[{ backgroundColor: colors.primary }, dotStyle]}
      />
      <Text variant="body" tone="muted">
        {label}
      </Text>
    </Animated.View>
  );
}

/** Signed out: the Assistant needs an account (its credits are the account's). */
function SignedOutState() {
  return (
    <Animated.View entering={FadeIn.duration(220)} className="gap-4 px-5 pb-6">
      <View className="items-center gap-1 pt-1">
        <Mascot name="presenting" size={84} />
        <Text variant="subheading" className="text-center">
          {I18n.t('assistant.sign_in_title')}
        </Text>
      </View>
      <SignInGate prompt={I18n.t('assistant.sign_in')} />
    </Animated.View>
  );
}

function StartState({
  userName,
  suggestions,
  pageSuggestions,
  onAsk,
}: {
  userName: string | null;
  suggestions: Suggestion[];
  pageSuggestions: Suggestion[];
  onAsk: (question: string, via: 'suggestion' | 'context') => void;
}) {
  const firstName = userName?.split(/\s+/)[0] ?? null;
  return (
    <Animated.View entering={FadeIn.duration(220)} className="gap-5 px-5 pb-6">
      <View className="items-center gap-1 pt-1">
        <Mascot name="presenting" size={84} />
        <Text variant="subheading" className="text-center">
          {firstName
            ? I18n.t('assistant.greeting_name', { name: firstName })
            : I18n.t('assistant.greeting')}
        </Text>
      </View>
      {pageSuggestions.length ? (
        <View className="gap-2">
          <Text variant="label" tone="muted" className="px-1">
            {I18n.t('assistant.from_this_page')}
          </Text>
          <QuestionList
            suggestions={pageSuggestions}
            onPress={(question) => onAsk(question, 'context')}
          />
        </View>
      ) : null}
      {suggestions.length ? (
        <View className="gap-2">
          <Text variant="label" tone="muted" className="px-1">
            {I18n.t('assistant.try_asking')}
          </Text>
          <QuestionList
            suggestions={suggestions}
            onPress={(question) => onAsk(question, 'suggestion')}
          />
        </View>
      ) : null}
    </Animated.View>
  );
}

function errorMessage(error: AssistantTurn['error'], credits: CreditsState | null): string {
  switch (error) {
    case 'no_credits':
      return credits?.plan === 'pro'
        ? I18n.t('assistant.error.no_credits_pro', { date: resetDate(credits) })
        : I18n.t('assistant.error.no_credits_free');
    case 'sign_in':
      return I18n.t('assistant.error.sign_in');
    case 'rate_limited':
      return I18n.t('assistant.error.busy');
    case 'too_long':
      return I18n.t('assistant.error.too_long');
    case 'gave_up':
      return I18n.t('assistant.error.empty');
    default:
      return I18n.t('assistant.error.failed');
  }
}

/** The action under an error: an accent link, with an icon before or a chevron after. */
function TextLink({
  label,
  icon: Icon,
  trailing,
  onPress,
}: {
  label: string;
  icon?: LucideIcon;
  trailing?: boolean;
  onPress: () => void;
}) {
  const colors = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      hitSlop={8}
      className="flex-row items-center gap-1.5 self-start"
    >
      {Icon ? <Icon size={14} color={colors.primary} /> : null}
      <Text variant="bodyStrong" style={{ color: colors.primary }}>
        {label}
      </Text>
      {trailing ? <ChevronRight size={16} color={colors.primary} /> : null}
    </Pressable>
  );
}

const TurnView = React.memo(function Turn({
  turn,
  first,
  last,
  datasets,
  symbol,
  credits,
  actions,
  onRetry,
  onNewChat,
  onUpgrade,
  onSignIn,
}: {
  turn: AssistantTurn;
  first: boolean;
  last: boolean;
  datasets: ReturnType<typeof useAssistantChat>['datasets'];
  symbol: string;
  credits: CreditsState | null;
  actions: React.ComponentProps<typeof AnswerView>['actions'];
  onRetry: (turnId: string) => void;
  onNewChat: () => void;
  onUpgrade: () => void;
  onSignIn: () => void;
}) {
  const colors = useThemeColors();
  return (
    <View className={first ? 'gap-4 px-5 pb-6' : 'gap-4 px-5 pb-6 pt-4'}>
      <View className="gap-2">
        {turn.attachments?.length ? <SentAttachments attachments={turn.attachments} /> : null}
        {turn.question || turn.quote ? (
          <View
            className="max-w-[85%] self-end rounded-[22px] px-4 py-2.5"
            style={{ backgroundColor: withColorAlpha(colors.text, 0.06) }}
            {...REPLAY_PRIVATE}
          >
            {turn.quote ? <QuoteBlock quote={turn.quote} /> : null}
            {turn.question ? (
              <Text variant="body" style={{ color: colors.text }}>
                {turn.question}
              </Text>
            ) : null}
          </View>
        ) : null}
      </View>
      {turn.status === 'running' ? <WorkingLine label={workingLabel(turn.working)} /> : null}
      {turn.status === 'done' && turn.answer ? (
        <Animated.View entering={FadeInDown.duration(240)} className="gap-3">
          {turn.answer.parts.length ? (
            <AnswerView
              answer={turn.answer}
              datasets={datasets}
              symbol={symbol}
              actions={actions}
            />
          ) : (
            <Text variant="body" tone="muted">
              {I18n.t('assistant.error.empty')}
            </Text>
          )}
          <AnswerActions answer={turn.answer} />
        </Animated.View>
      ) : null}
      {turn.status === 'error' ? (
        <View
          className="gap-2 rounded-2xl p-3.5"
          style={{ backgroundColor: withColorAlpha(colors.error, 0.08) }}
        >
          <Text variant="body">{errorMessage(turn.error, credits)}</Text>
          {turn.error === 'no_credits' && credits?.plan !== 'pro' ? (
            <TextLink label={I18n.t('assistant.credits_upgrade')} onPress={onUpgrade} trailing />
          ) : turn.error === 'sign_in' ? (
            <TextLink label={I18n.t('settings.account_sign_in')} onPress={onSignIn} trailing />
          ) : turn.error === 'too_long' && last ? (
            // Asking again cannot help: the chat itself is too long.
            <TextLink label={I18n.t('assistant.new_chat')} icon={SquarePen} onPress={onNewChat} />
          ) : turn.error !== 'no_credits' && turn.error !== 'gave_up' && last ? (
            <TextLink
              label={I18n.t('assistant.retry')}
              icon={RotateCcw}
              onPress={() => onRetry(turn.id)}
            />
          ) : null}
        </View>
      ) : null}
    </View>
  );
});

export function AssistantScreen({
  context,
  initialQuestion,
  initialAttachments,
  askedAt,
  threadId,
  newChat: newChatRequested,
  onBack,
  onOpenChats,
  onOpenSettings,
  onOpenTarget,
  onOpenTransaction,
  onOpenRecurringRule,
  onUpgrade,
  onSignIn,
}: AssistantScreenProps) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const { settings } = useApp();
  const prefs = useAssistantPrefs();
  // A question from a page, or New chat in Chats, starts a new chat; the one
  // before stays in Chats. With chats not kept, a page question joins the open
  // chat instead: a new one would throw it away.
  const pageQuestionsNewChat = prefs.pageQuestionsNewChat && prefs.keepHistory;
  const [startFresh] = useState(
    () =>
      !!newChatRequested ||
      ((!!initialQuestion || !!initialAttachments?.length) && pageQuestionsNewChat),
  );
  const {
    turns,
    credits,
    busy,
    ask,
    retry,
    reset,
    openThread,
    datasets,
    signedIn,
    getData,
    userName,
  } = useAssistantChat(context, { fresh: startFresh });
  const [showCredits, setShowCredits] = useState(false);
  const scrollRef = useRef<ScrollViewInstance>(null);
  // A chart being scrubbed holds the chat still, so a drag that drifts
  // up or down keeps reading the chart instead of scrolling away.
  const [chartScrubbing, setChartScrubbing] = useState(false);
  const chartScrollLock = useMemo(
    () => ({ lock: () => setChartScrubbing(true), unlock: () => setChartScrubbing(false) }),
    [],
  );
  // The question box floats over the chat: the chat can scroll its last
  // message up above the box, by the box's height.
  const dockHeight = useSharedValue(0);
  const asksInitial = !!initialQuestion || !!initialAttachments?.length;
  const askedKey = asksInitial ? `${askedAt ?? 0}:${initialQuestion ?? ''}` : null;
  const askedInitial = useRef<string | null>(null);
  const contextLine = [context?.label ?? context?.subject, context?.period]
    .filter(Boolean)
    .join(' · ');
  const pageQuote = useMemo<AssistantQuote | undefined>(
    () => (contextLine ? { title: contextLine, detail: context?.detail } : undefined),
    [contextLine, context?.detail],
  );

  const pageSuggestions = useMemo(() => contextSuggestions(context), [context]);
  // The general questions this person's data can answer (the catalog's
  // "start" page), less those the page already offers, five at most.
  const facts = useMemo(() => startFacts(getData()), [getData]);
  const startQuestions = useCatalogQuestions('start', facts);
  const suggestions = useMemo(
    () => withoutRepeats(startQuestions, pageSuggestions).slice(0, 5),
    [pageSuggestions, startQuestions],
  );

  useEffect(() => {
    void trackEvent(AnalyticsEvents.ASSISTANT_OPENED, { source: context?.source ?? 'direct' });
  }, [context?.source]);

  // Asked once signed in, when the page's question led to the sign-in first.
  // A question from a page while a chat is open here starts a new chat.
  const turnCount = turns.length;
  // The page sheet's files wait here until they are asked (after the sign-in):
  // ones a later question replaces, or still waiting when the screen goes,
  // have their temporary copies deleted.
  const waitingFiles = useRef<readonly ChatAttachment[]>([]);
  useEffect(() => {
    if (!askedKey || askedInitial.current === askedKey) return;
    const files = initialAttachments ?? [];
    if (waitingFiles.current !== files) {
      waitingFiles.current.forEach(discardAttachment);
      waitingFiles.current = files;
    }
    if (!signedIn) return;
    const firstAsk = askedInitial.current === null;
    askedInitial.current = askedKey;
    waitingFiles.current = [];
    if (!firstAsk && turnCount > 0 && pageQuestionsNewChat) reset();
    void ask(initialQuestion ?? '', {
      via: 'context',
      quote: pageQuote,
      attachments: initialAttachments,
    });
  }, [ask, askedKey, initialQuestion, pageQuote, pageQuestionsNewChat, reset, signedIn]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => waitingFiles.current.forEach(discardAttachment), []);

  // A chat picked in Chats, or New chat there: once per pick.
  const pickedAt = useRef<number | null>(null);
  useEffect(() => {
    if (!askedAt || pickedAt.current === askedAt) return;
    if (threadId) {
      pickedAt.current = askedAt;
      const questions = openThread(threadId);
      if (questions !== null) {
        void trackEvent(AnalyticsEvents.ASSISTANT_CHAT_REOPENED, { questions });
      }
    } else if (newChatRequested) {
      pickedAt.current = askedAt;
      reset();
    }
  }, [askedAt, newChatRequested, openThread, reset, threadId]);

  // While a question runs, follow it to the end; when its answer lands, bring
  // the question to the top so the answer reads from its headline down.
  const turnTops = useRef(new Map<string, number>());
  const last = turns.at(-1);
  useEffect(() => {
    if (!last) return;
    if (last.status === 'running') {
      requestAnimationFrame(() => scrollRef.current?.scrollToEnd({ animated: true }));
      return;
    }
    const top = turnTops.current.get(last.id);
    if (top != null) {
      setTimeout(
        () => scrollRef.current?.scrollTo({ y: Math.max(0, top - 4), animated: true }),
        120,
      );
    }
  }, [last?.id, last?.status]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Asks a question; false when it cannot be asked now (one is still running). */
  const submit = useCallback(
    (
      question: string,
      via: 'typed' | 'suggestion' | 'context',
      attachments: ChatAttachment[] = [],
    ): boolean => {
      if (busy || (!question.trim() && !attachments.length)) return false;
      void triggerHaptic('selection');
      Keyboard.dismiss();
      setShowCredits(false);
      void ask(question.slice(0, MAX_QUESTION), {
        via,
        quote: via === 'context' ? pageQuote : undefined,
        attachments,
      });
      return true;
    },
    [ask, busy, pageQuote],
  );
  const onRetry = useCallback(
    (turnId: string) => {
      if (busy) return;
      void triggerHaptic('selection');
      retry(turnId);
    },
    [busy, retry],
  );
  const newChat = useCallback(() => {
    void triggerHaptic('selection');
    setShowCredits(false);
    reset();
  }, [reset]);

  const actions = useMemo(
    () => ({
      onOpenTarget: (target: OpenTarget, chartType: string) => {
        void trackEvent(AnalyticsEvents.ASSISTANT_CHART_OPENED, {
          chart: chartType,
          target: target.screen,
        });
        onOpenTarget(target);
      },
      onOpenTransaction: (transaction: TransactionWithRelations) => {
        void trackEvent(AnalyticsEvents.ASSISTANT_CHART_OPENED, {
          chart: 'transactions',
          target: 'transaction',
        });
        onOpenTransaction(transaction);
      },
      onOpenRecurringRule: (ruleId: string) => {
        void trackEvent(AnalyticsEvents.ASSISTANT_CHART_OPENED, {
          chart: 'recurring',
          target: 'recurring',
        });
        onOpenRecurringRule(ruleId);
      },
    }),
    [onOpenRecurringRule, onOpenTarget, onOpenTransaction],
  );

  // Clear of the home indicator with room to breathe, as in Claude and ChatGPT.
  const restPad = insets.bottom + 12;
  // With the keyboard up the question box rides 10 pt above it, and the chat
  // lifts by as much, so the latest message stays in view above the box (as
  // in Messages, ChatGPT and Claude) instead of disappearing under it.
  const keyboardOffset = restPad - KEYBOARD_GAP;

  return (
    <SettingsPageLayout>
      <SettingsHeader
        title={I18n.t('assistant.title')}
        onBack={onBack}
        infoTooltip={I18n.t('assistant.info')}
        rightAccessory={
          <>
            {signedIn ? (
              <HeaderIconButton
                onPress={onOpenChats}
                icon={<History size={18} color={colors.textMuted} />}
                label={I18n.t('assistant.chats')}
              />
            ) : null}
            {signedIn && turns.length ? (
              <HeaderIconButton
                onPress={newChat}
                icon={<SquarePen size={17} color={colors.textMuted} />}
                label={I18n.t('assistant.new_chat')}
              />
            ) : null}
            <HeaderIconButton
              onPress={onOpenSettings}
              icon={<Settings size={18} color={colors.textMuted} />}
              label={I18n.t('assistant.settings.title')}
            />
          </>
        }
      />
      <ChartScrollLockContext.Provider value={chartScrollLock}>
        <KeyboardChatScrollView
          ref={scrollRef}
          offset={keyboardOffset}
          keyboardLiftBehavior="always"
          scrollEnabled={!chartScrubbing}
          extraContentPadding={signedIn ? dockHeight : undefined}
          className="flex-1"
          contentContainerStyle={{ paddingTop: 8, paddingBottom: signedIn ? 16 : restPad + 16 }}
          keyboardShouldPersistTaps="handled"
          // iOS lets the keyboard follow a drag down, as Messages does.
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
        >
          {!signedIn ? (
            <SignedOutState />
          ) : turns.length === 0 ? (
            // Opened with a question: no start screen flashing before it shows.
            askedKey && askedInitial.current !== askedKey ? null : (
              <StartState
                userName={userName}
                suggestions={suggestions}
                pageSuggestions={pageSuggestions}
                onAsk={(question, via) => submit(question, via)}
              />
            )
          ) : (
            turns.map((turn, index) => (
              <View
                key={turn.id}
                onLayout={(event) => turnTops.current.set(turn.id, event.nativeEvent.layout.y)}
              >
                <TurnView
                  turn={turn}
                  first={index === 0}
                  last={index === turns.length - 1}
                  datasets={datasets}
                  symbol={settings.currencySymbol}
                  credits={credits}
                  actions={actions}
                  onRetry={onRetry}
                  onNewChat={newChat}
                  onUpgrade={onUpgrade}
                  onSignIn={onSignIn}
                />
              </View>
            ))
          )}
        </KeyboardChatScrollView>
      </ChartScrollLockContext.Provider>
      {signedIn ? (
        <KeyboardStickyView
          offset={{ opened: keyboardOffset }}
          pointerEvents="box-none"
          onLayout={(event) => dockHeight.set(event.nativeEvent.layout.height)}
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            paddingHorizontal: 12,
            paddingTop: 8,
            paddingBottom: restPad,
          }}
        >
          {showCredits && credits ? <CreditsInfo credits={credits} onUpgrade={onUpgrade} /> : null}
          <Composer
            busy={busy}
            onSend={(question, attachments) => submit(question, 'typed', attachments)}
            footer={
              <CreditsPill credits={credits} onPress={() => setShowCredits((open) => !open)} />
            }
          />
        </KeyboardStickyView>
      ) : null}
    </SettingsPageLayout>
  );
}
