import {
  ArrowUp,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  CornerDownRight,
  RotateCcw,
  Sparkles,
  SquarePen,
} from 'lucide-react-native';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Keyboard,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import Animated, { FadeIn, FadeInDown, FadeOut, useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Mascot } from '~/components/feedback/Mascot';
import { ClayIcon, SettingsHeader, SettingsPageLayout, Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { useApp } from '~/context/AppContext';
import { SignInGate } from '~/features/cloudSync/components/SignInGate';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { triggerHaptic } from '~/services/haptics';
import type { TransactionWithRelations } from '~/types';
import { withColorAlpha } from '~/utils/color';
import { FONT } from '~/utils/fonts';

import type { CreditsState } from '../agent/protocol';
import { AnswerView } from '../components/AnswerView';
import { formatDayKey } from '../components/format';
import type { OpenTarget } from '../engine/types';
import {
  type AssistantQuote,
  type AssistantTurn,
  useAssistantChat,
} from '../hooks/useAssistantChat';
import { useAssistantData } from '../hooks/useAssistantData';
import {
  type AssistantEntryContext,
  contextSuggestions,
  startSuggestions,
  type Suggestion,
} from '../lib/suggestions';

export interface AssistantScreenProps {
  context: AssistantEntryContext | null;
  /** A question to ask straight away (a suggestion tapped on another page). */
  initialQuestion?: string;
  /** When that question was tapped: a chat already open asks each tap once. */
  askedAt?: number;
  onBack: () => void;
  onOpenTarget: (target: OpenTarget) => void;
  onOpenTransaction: (transaction: TransactionWithRelations) => void;
  onOpenRecurringRule: (ruleId: string) => void;
  onUpgrade: () => void;
  /** Opens Account to sign in again, when the Worker no longer knows the session. */
  onSignIn: () => void;
}

const MAX_QUESTION = 500;
// Whether "Ask next" is open, kept while the app runs: folded once, it stays folded.
let followupsOpenChoice = true;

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
      className="mb-2 w-4/5 gap-2 self-start rounded-2xl border bg-card px-3.5 py-3"
      style={{ borderColor: withColorAlpha(colors.border, 0.7) }}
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
        <View
          className="h-1.5 flex-1 overflow-hidden rounded-full"
          style={{ backgroundColor: withColorAlpha(colors.primary, 0.12) }}
        >
          <View
            className="h-1.5 rounded-full"
            style={{
              width: `${ratio * 100}%`,
              backgroundColor: empty ? colors.error : colors.primary,
            }}
          />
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

/** Questions to tap: one card, a row each, hairlines between. */
function QuestionList({
  suggestions,
  onPress,
}: {
  suggestions: Suggestion[];
  onPress: (question: string) => void;
}) {
  const colors = useThemeColors();
  return (
    <View className="overflow-hidden rounded-2xl border border-border/40 bg-card">
      {suggestions.map((suggestion, index) => (
        <Pressable
          key={suggestion.question}
          accessibilityRole="button"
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
          <Text variant="body" className="min-w-0 flex-1" numberOfLines={2}>
            {suggestion.question}
          </Text>
          <ChevronRight size={16} color={colors.textMuted} />
        </Pressable>
      ))}
    </View>
  );
}

/** The page a question was asked from, as a reply quote inside its bubble. */
function QuoteBlock({ quote }: { quote: AssistantQuote }) {
  const colors = useThemeColors();
  return (
    <View
      className="mb-1.5 mt-0.5 flex-row gap-2 rounded-xl py-1.5 pl-2 pr-3"
      style={{ backgroundColor: withColorAlpha(colors.background, 0.65) }}
    >
      <View
        className="w-[3px] self-stretch rounded-full"
        style={{ backgroundColor: colors.primary }}
      />
      <View className="min-w-0 shrink">
        <Text variant="caption" style={{ color: colors.primary }} numberOfLines={1}>
          {quote.title}
        </Text>
        {quote.detail ? (
          <Text variant="caption" tone="muted" numberOfLines={2}>
            {quote.detail}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

/**
 * What to ask next, under the latest answer: soft pills, as on the pages'
 * question card, under a header that folds them away (and says how many).
 */
function FollowUps({
  followups,
  open,
  onToggle,
  onAsk,
}: {
  followups: string[];
  open: boolean;
  onToggle: () => void;
  onAsk: (question: string) => void;
}) {
  const colors = useThemeColors();
  const Chevron = open ? ChevronUp : ChevronDown;
  return (
    <View className="items-start gap-2 pt-2">
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={onToggle}
        hitSlop={10}
        className="flex-row items-center gap-1 px-0.5 active:opacity-60"
      >
        <Text variant="caption" tone="muted">
          {`${I18n.t('assistant.ask_next')} · ${followups.length}`}
        </Text>
        <Chevron size={14} color={colors.textMuted} />
      </Pressable>
      {open ? (
        <Animated.View
          entering={FadeInDown.duration(180)}
          exiting={FadeOut.duration(120)}
          className="max-w-full items-start gap-2"
        >
          {followups.map((followup, index) => (
            <Pressable
              key={`${index}-${followup}`}
              accessibilityRole="button"
              onPress={() => onAsk(followup)}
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
                {followup}
              </Text>
            </Pressable>
          ))}
        </Animated.View>
      ) : null}
    </View>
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
      <View className="gap-2">
        <Text variant="label" tone="muted" className="px-1">
          {I18n.t('assistant.try_asking')}
        </Text>
        <QuestionList
          suggestions={suggestions}
          onPress={(question) => onAsk(question, 'suggestion')}
        />
      </View>
    </Animated.View>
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
  followupsOpen,
  onToggleFollowups,
  onAsk,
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
  followupsOpen: boolean;
  onToggleFollowups: () => void;
  onAsk: (question: string, via: 'followup') => void;
  onRetry: (turnId: string) => void;
  onNewChat: () => void;
  onUpgrade: () => void;
  onSignIn: () => void;
}) {
  const colors = useThemeColors();
  return (
    <View className="gap-4 px-5 pb-5">
      {first ? null : (
        <View
          className="mb-1 h-px"
          style={{ backgroundColor: withColorAlpha(colors.border, 0.5) }}
        />
      )}
      <View
        className="max-w-[82%] self-end rounded-[20px] rounded-br-md px-3.5 py-2"
        style={{ backgroundColor: withColorAlpha(colors.primary, 0.1) }}
        {...REPLAY_PRIVATE}
      >
        {turn.quote ? <QuoteBlock quote={turn.quote} /> : null}
        <Text variant="body" style={{ color: colors.text }}>
          {turn.question}
        </Text>
      </View>
      {turn.status === 'running' ? (
        <Animated.View entering={FadeIn.duration(200)} className="flex-row items-center gap-2.5">
          <Mascot name="searching" size={36} />
          <Text variant="caption" tone="muted">
            {workingLabel(turn.working)}
          </Text>
        </Animated.View>
      ) : null}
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
          {last && turn.answer.followups.length ? (
            <FollowUps
              followups={turn.answer.followups}
              open={followupsOpen}
              onToggle={onToggleFollowups}
              onAsk={(question) => onAsk(question, 'followup')}
            />
          ) : null}
        </Animated.View>
      ) : null}
      {turn.status === 'error' ? (
        <View
          className="gap-2 rounded-2xl p-3.5"
          style={{ backgroundColor: withColorAlpha(colors.error, 0.08) }}
        >
          <Text variant="body">
            {turn.error === 'no_credits'
              ? credits?.plan === 'pro'
                ? I18n.t('assistant.error.no_credits_pro', {
                    date: credits ? resetDate(credits) : '',
                  })
                : I18n.t('assistant.error.no_credits_free')
              : turn.error === 'sign_in'
                ? I18n.t('assistant.error.sign_in')
                : turn.error === 'rate_limited'
                  ? I18n.t('assistant.error.busy')
                  : turn.error === 'too_long'
                    ? I18n.t('assistant.error.too_long')
                    : I18n.t('assistant.error.failed')}
          </Text>
          {turn.error === 'no_credits' && credits?.plan !== 'pro' ? (
            <Pressable
              accessibilityRole="button"
              onPress={onUpgrade}
              hitSlop={8}
              className="flex-row items-center self-start"
            >
              <Text variant="bodyStrong" style={{ color: colors.primary }}>
                {I18n.t('assistant.credits_upgrade')}
              </Text>
              <ChevronRight size={16} color={colors.primary} />
            </Pressable>
          ) : turn.error === 'sign_in' ? (
            <Pressable
              accessibilityRole="button"
              onPress={onSignIn}
              hitSlop={8}
              className="flex-row items-center self-start"
            >
              <Text variant="bodyStrong" style={{ color: colors.primary }}>
                {I18n.t('settings.account_sign_in')}
              </Text>
              <ChevronRight size={16} color={colors.primary} />
            </Pressable>
          ) : turn.error === 'too_long' && last ? (
            // Asking again cannot help: the chat itself is too long.
            <Pressable
              accessibilityRole="button"
              onPress={onNewChat}
              hitSlop={8}
              className="flex-row items-center gap-1.5 self-start"
            >
              <SquarePen size={14} color={colors.primary} />
              <Text variant="bodyStrong" style={{ color: colors.primary }}>
                {I18n.t('assistant.new_chat')}
              </Text>
            </Pressable>
          ) : turn.error !== 'no_credits' && last ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => onRetry(turn.id)}
              hitSlop={8}
              className="flex-row items-center gap-1 self-start"
            >
              <RotateCcw size={14} color={colors.primary} />
              <Text variant="bodyStrong" style={{ color: colors.primary }}>
                {I18n.t('assistant.retry')}
              </Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
});

/**
 * The question box: the text on top, a row under it with the credits left and
 * send. It keeps its own text, so typing does not redraw the chat above.
 */
function Composer({
  busy,
  credits,
  onSend,
  onToggleCredits,
}: {
  busy: boolean;
  credits: CreditsState | null;
  onSend: (question: string) => boolean;
  onToggleCredits: () => void;
}) {
  const colors = useThemeColors();
  const [draft, setDraft] = useState('');
  const canSend = draft.trim().length > 0 && !busy;
  const send = () => {
    if (onSend(draft)) setDraft('');
  };
  return (
    <View
      className="rounded-[24px] border bg-card px-2.5 pb-2 pt-1.5"
      style={{ borderColor: withColorAlpha(colors.border, 0.7) }}
    >
      <TextInput
        {...REPLAY_PRIVATE}
        value={draft}
        onChangeText={setDraft}
        placeholder={I18n.t('assistant.placeholder')}
        placeholderTextColor={colors.textMuted}
        multiline
        maxLength={MAX_QUESTION}
        submitBehavior="submit"
        returnKeyType="send"
        onSubmitEditing={send}
        style={{
          maxHeight: 110,
          paddingVertical: 6,
          paddingHorizontal: 6,
          fontFamily: FONT.regular,
          fontSize: 16,
          color: colors.text,
        }}
      />
      <View className="flex-row items-center justify-between pl-1 pt-1">
        <CreditsPill credits={credits} onPress={onToggleCredits} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={I18n.t('assistant.send')}
          disabled={!canSend}
          onPress={send}
          hitSlop={8}
          className="h-8 w-8 items-center justify-center rounded-full"
          style={{
            backgroundColor: canSend ? colors.primary : withColorAlpha(colors.primary, 0.25),
          }}
        >
          <ArrowUp size={17} color={colors.background} />
        </Pressable>
      </View>
    </View>
  );
}

export function AssistantScreen({
  context,
  initialQuestion,
  askedAt,
  onBack,
  onOpenTarget,
  onOpenTransaction,
  onOpenRecurringRule,
  onUpgrade,
  onSignIn,
}: AssistantScreenProps) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const { settings } = useApp();
  const { getData, userName } = useAssistantData();
  const { turns, credits, busy, ask, retry, reset, datasets, signedIn } = useAssistantChat(context);
  const [showCredits, setShowCredits] = useState(false);
  const [followupsOpen, setFollowupsOpen] = useState(followupsOpenChoice);
  const toggleFollowups = useCallback(() => {
    void triggerHaptic('selection');
    setFollowupsOpen((open) => {
      followupsOpenChoice = !open;
      return !open;
    });
  }, []);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const askedKey = initialQuestion ? `${askedAt ?? 0}:${initialQuestion}` : null;
  const askedInitial = useRef<string | null>(null);
  const contextLine = [context?.label ?? context?.subject, context?.period]
    .filter(Boolean)
    .join(' · ');
  const pageQuote = useMemo<AssistantQuote | undefined>(
    () => (contextLine ? { title: contextLine, detail: context?.detail } : undefined),
    [contextLine, context?.detail],
  );

  const suggestions = useMemo(() => startSuggestions(getData()), [getData]);
  const pageSuggestions = useMemo(() => contextSuggestions(context), [context]);

  useEffect(() => {
    void trackEvent(AnalyticsEvents.ASSISTANT_OPENED, { source: context?.source ?? 'direct' });
  }, [context?.source]);

  // Asked once signed in, when the page's question led to the sign-in first.
  useEffect(() => {
    if (signedIn && initialQuestion && askedKey && askedInitial.current !== askedKey) {
      askedInitial.current = askedKey;
      void ask(initialQuestion, { via: 'context', quote: pageQuote });
    }
  }, [ask, askedKey, initialQuestion, pageQuote, signedIn]);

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
    (question: string, via: 'typed' | 'suggestion' | 'followup' | 'context'): boolean => {
      if (busy || !question.trim()) return false;
      void triggerHaptic('selection');
      Keyboard.dismiss();
      setShowCredits(false);
      void ask(question.slice(0, MAX_QUESTION), {
        via,
        quote: via === 'context' ? pageQuote : undefined,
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

  const keyboard = useReanimatedKeyboardAnimation();
  const restPad = Math.max(insets.bottom, 12);
  const inputPad = useAnimatedStyle(() => ({
    paddingBottom: Math.max(restPad, -keyboard.height.value + 10),
  }));

  return (
    <SettingsPageLayout>
      <SettingsHeader
        title={I18n.t('assistant.title')}
        onBack={onBack}
        infoTooltip={I18n.t('assistant.info')}
        rightAccessory={
          signedIn && turns.length ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={I18n.t('assistant.new_chat')}
              onPress={newChat}
              hitSlop={8}
              className="h-9 w-9 items-center justify-center rounded-full bg-card"
            >
              <SquarePen size={16} color={colors.textMuted} />
            </Pressable>
          ) : undefined
        }
      />
      <ScrollView
        ref={scrollRef}
        className="flex-1"
        contentContainerStyle={{ paddingTop: 8, paddingBottom: signedIn ? 16 : restPad + 16 }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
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
                followupsOpen={index === turns.length - 1 && followupsOpen}
                onToggleFollowups={toggleFollowups}
                onAsk={submit}
                onRetry={onRetry}
                onNewChat={newChat}
                onUpgrade={onUpgrade}
                onSignIn={onSignIn}
              />
            </View>
          ))
        )}
      </ScrollView>
      {signedIn ? (
        <Animated.View className="px-4 pt-2" style={inputPad}>
          {showCredits && credits ? <CreditsInfo credits={credits} onUpgrade={onUpgrade} /> : null}
          <Composer
            busy={busy}
            credits={credits}
            onSend={(question) => submit(question, 'typed')}
            onToggleCredits={() => setShowCredits((open) => !open)}
          />
        </Animated.View>
      ) : null}
    </SettingsPageLayout>
  );
}
