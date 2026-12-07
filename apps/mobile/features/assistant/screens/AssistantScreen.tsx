import { ArrowUp, ChevronRight, RotateCcw, Sparkles } from 'lucide-react-native';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Keyboard,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  TextInput,
  View,
} from 'react-native';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import Animated, { FadeIn, FadeInDown, useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Mascot } from '~/components/feedback/Mascot';
import { ClayIcon, SettingsHeader, SettingsPageLayout, Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { useApp } from '~/context/AppContext';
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
import { type AssistantTurn, useAssistantChat } from '../hooks/useAssistantChat';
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
  onBack: () => void;
  onOpenTarget: (target: OpenTarget) => void;
  onOpenTransaction: (transaction: TransactionWithRelations) => void;
  onOpenRecurringRule: (ruleId: string) => void;
  onUpgrade: () => void;
}

const MAX_QUESTION = 500;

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

function resetDate(credits: CreditsState): string {
  return formatDayKey(credits.resetsAt.slice(0, 10), true);
}

function CreditsPill({ credits, onPress }: { credits: CreditsState | null; onPress: () => void }) {
  const colors = useThemeColors();
  if (!credits) return null;
  const empty = credits.remaining <= 0;
  const tone = empty ? colors.error : colors.primary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={I18n.t('assistant.credits_left', { count: credits.remaining })}
      onPress={onPress}
      hitSlop={6}
      className="flex-row items-center gap-1 rounded-full px-2.5 py-1.5"
      style={{ backgroundColor: withColorAlpha(tone, 0.12) }}
    >
      <Sparkles size={13} color={tone} />
      <Text variant="caption" style={{ color: tone }}>
        {I18n.t('assistant.credits_short', { count: credits.remaining })}
      </Text>
    </Pressable>
  );
}

function CreditsInfo({ credits, onUpgrade }: { credits: CreditsState; onUpgrade: () => void }) {
  const colors = useThemeColors();
  return (
    <Animated.View
      entering={FadeInDown.duration(180)}
      className="mx-5 mb-2 gap-2 rounded-2xl bg-card p-3.5"
    >
      <Text variant="bodyStrong">
        {I18n.t('assistant.credits_title', { count: credits.remaining, limit: credits.limit })}
      </Text>
      <Text variant="caption" tone="muted">
        {I18n.t(
          credits.plan === 'pro' ? 'assistant.credits_body_pro' : 'assistant.credits_body_free',
          {
            limit: credits.limit,
            date: resetDate(credits),
          },
        )}
        {credits.extra > 0 ? ` ${I18n.t('assistant.credits_extra', { count: credits.extra })}` : ''}
      </Text>
      {credits.plan === 'free' ? (
        <Pressable onPress={onUpgrade} className="flex-row items-center self-start">
          <Text variant="caption" style={{ color: colors.primary }}>
            {I18n.t('assistant.credits_upgrade')}
          </Text>
          <ChevronRight size={14} color={colors.primary} />
        </Pressable>
      ) : null}
    </Animated.View>
  );
}

function SuggestionCard({ suggestion, onPress }: { suggestion: Suggestion; onPress: () => void }) {
  const colors = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="flex-row items-center gap-3 rounded-2xl border border-border/40 bg-card px-3.5 py-3 active:opacity-80"
    >
      <ClayIcon name={suggestion.icon} size={36} />
      <Text variant="friendly" className="min-w-0 flex-1" numberOfLines={2}>
        {suggestion.question}
      </Text>
      <ChevronRight size={18} color={colors.textMuted} />
    </Pressable>
  );
}

function Chip({
  label,
  onPress,
  icon,
}: {
  label: string;
  onPress: () => void;
  icon?: Suggestion['icon'];
}) {
  const colors = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="max-w-full flex-row items-center gap-1.5 rounded-full border px-3 py-2 active:opacity-80"
      style={{
        borderColor: withColorAlpha(colors.primary, 0.35),
        backgroundColor: withColorAlpha(colors.primary, 0.06),
      }}
    >
      {icon ? <ClayIcon name={icon} size={18} /> : null}
      <Text
        variant="caption"
        className="shrink"
        style={{ color: colors.primary }}
        numberOfLines={2}
      >
        {label}
      </Text>
    </Pressable>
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
      <View className="items-center gap-2 pt-2">
        <Mascot name="presenting" size={104} />
        <Text variant="headingSm" className="text-center">
          {firstName
            ? I18n.t('assistant.greeting_name', { name: firstName })
            : I18n.t('assistant.greeting')}
        </Text>
      </View>
      {pageSuggestions.length ? (
        <View className="gap-2">
          <Text variant="label" tone="muted">
            {I18n.t('assistant.from_this_page')}
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {pageSuggestions.map((suggestion) => (
              <Chip
                key={suggestion.question}
                label={suggestion.question}
                icon={suggestion.icon}
                onPress={() => onAsk(suggestion.question, 'context')}
              />
            ))}
          </View>
        </View>
      ) : null}
      <View className="gap-2">
        <Text variant="label" tone="muted">
          {I18n.t('assistant.try_asking')}
        </Text>
        {suggestions.map((suggestion) => (
          <SuggestionCard
            key={suggestion.question}
            suggestion={suggestion}
            onPress={() => onAsk(suggestion.question, 'suggestion')}
          />
        ))}
      </View>
    </Animated.View>
  );
}

function TurnView({
  turn,
  last,
  datasets,
  symbol,
  credits,
  actions,
  onAsk,
  onRetry,
  onUpgrade,
}: {
  turn: AssistantTurn;
  last: boolean;
  datasets: ReturnType<typeof useAssistantChat>['datasets'];
  symbol: string;
  credits: CreditsState | null;
  actions: React.ComponentProps<typeof AnswerView>['actions'];
  onAsk: (question: string) => void;
  onRetry: () => void;
  onUpgrade: () => void;
}) {
  const colors = useThemeColors();
  return (
    <View className="gap-3 px-5 pb-4">
      <View
        className="max-w-[85%] self-end rounded-3xl rounded-br-lg px-4 py-2.5"
        style={{ backgroundColor: withColorAlpha(colors.primary, 0.12) }}
        {...REPLAY_PRIVATE}
      >
        <Text variant="body" style={{ color: colors.text }}>
          {turn.question}
        </Text>
      </View>
      {turn.status === 'running' ? (
        <Animated.View entering={FadeIn.duration(200)} className="flex-row items-center gap-2.5">
          <Mascot name="searching" size={44} />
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
            <View className="flex-row flex-wrap gap-2 pt-1">
              {turn.answer.followups.map((followup, index) => (
                <Chip
                  key={`${index}-${followup}`}
                  label={followup}
                  onPress={() => onAsk(followup)}
                />
              ))}
            </View>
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
              : turn.error === 'rate_limited'
                ? I18n.t('assistant.error.busy')
                : turn.error === 'too_long'
                  ? I18n.t('assistant.error.too_long')
                  : I18n.t('assistant.error.failed')}
          </Text>
          {turn.error === 'no_credits' && credits?.plan !== 'pro' ? (
            <Pressable onPress={onUpgrade} className="flex-row items-center self-start">
              <Text variant="bodyStrong" style={{ color: colors.primary }}>
                {I18n.t('assistant.credits_upgrade')}
              </Text>
              <ChevronRight size={16} color={colors.primary} />
            </Pressable>
          ) : turn.error !== 'no_credits' && last ? (
            <Pressable onPress={onRetry} className="flex-row items-center gap-1 self-start">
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
}

export function AssistantScreen({
  context,
  initialQuestion,
  onBack,
  onOpenTarget,
  onOpenTransaction,
  onOpenRecurringRule,
  onUpgrade,
}: AssistantScreenProps) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const { settings } = useApp();
  const { getData, userName } = useAssistantData();
  const { turns, credits, busy, ask, retry, reset, datasets } = useAssistantChat(context);
  const [draft, setDraft] = useState('');
  const [showCredits, setShowCredits] = useState(false);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const askedInitial = useRef(false);

  const suggestions = useMemo(() => startSuggestions(getData()), [getData]);
  const pageSuggestions = useMemo(() => contextSuggestions(context), [context]);

  useEffect(() => {
    void trackEvent(AnalyticsEvents.ASSISTANT_OPENED, { source: context?.source ?? 'direct' });
  }, [context?.source]);

  useEffect(() => {
    if (initialQuestion && !askedInitial.current) {
      askedInitial.current = true;
      void ask(initialQuestion, { via: 'context' });
    }
  }, [ask, initialQuestion]);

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

  const submit = (question: string, via: 'typed' | 'suggestion' | 'followup' | 'context') => {
    if (busy || !question.trim()) return;
    void triggerHaptic('selection');
    Keyboard.dismiss();
    setDraft('');
    setShowCredits(false);
    void ask(question.slice(0, MAX_QUESTION), { via });
  };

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
  const contextLine = [context?.label ?? context?.subject, context?.period]
    .filter(Boolean)
    .join(' · ');
  const canSend = draft.trim().length > 0 && !busy;

  return (
    <SettingsPageLayout>
      <SettingsHeader
        title={I18n.t('assistant.title')}
        onBack={onBack}
        infoTooltip={I18n.t('assistant.info')}
        rightAccessory={
          <View className="flex-row items-center gap-2">
            {turns.length ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={I18n.t('assistant.new_chat')}
                onPress={() => {
                  void triggerHaptic('selection');
                  reset();
                }}
                hitSlop={8}
                className="h-9 w-9 items-center justify-center rounded-full bg-card"
              >
                <RotateCcw size={16} color={colors.textMuted} />
              </Pressable>
            ) : null}
            <CreditsPill credits={credits} onPress={() => setShowCredits((open) => !open)} />
          </View>
        }
      />
      {showCredits && credits ? <CreditsInfo credits={credits} onUpgrade={onUpgrade} /> : null}
      <ScrollView
        ref={scrollRef}
        className="flex-1"
        contentContainerStyle={{ paddingTop: 8, paddingBottom: 16 }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {turns.length === 0 ? (
          <StartState
            userName={userName}
            suggestions={suggestions}
            pageSuggestions={pageSuggestions}
            onAsk={(question, via) => submit(question, via)}
          />
        ) : (
          turns.map((turn, index) => (
            <View
              key={turn.id}
              onLayout={(event) => turnTops.current.set(turn.id, event.nativeEvent.layout.y)}
            >
              <TurnView
                turn={turn}
                last={index === turns.length - 1}
                datasets={datasets}
                symbol={settings.currencySymbol}
                credits={credits}
                actions={actions}
                onAsk={(question) => submit(question, 'followup')}
                onRetry={() => {
                  if (busy) return;
                  void triggerHaptic('selection');
                  retry(turn.id);
                }}
                onUpgrade={onUpgrade}
              />
            </View>
          ))
        )}
      </ScrollView>
      <Animated.View className="gap-2 px-4 pt-2" style={inputPad}>
        {contextLine ? (
          <View className="flex-row items-center gap-2 px-6">
            <View
              className="h-px flex-1"
              style={{ backgroundColor: withColorAlpha(colors.border, 0.6) }}
            />
            <View className="rounded-full bg-card px-3 py-1">
              <Text variant="caption" tone="muted" numberOfLines={1}>
                {contextLine}
              </Text>
            </View>
            <View
              className="h-px flex-1"
              style={{ backgroundColor: withColorAlpha(colors.border, 0.6) }}
            />
          </View>
        ) : null}
        <View
          className="flex-row items-end gap-2 rounded-3xl border bg-card py-1.5 pl-4 pr-1.5"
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
            onSubmitEditing={() => submit(draft, 'typed')}
            style={{
              flex: 1,
              maxHeight: 110,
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
            onPress={() => submit(draft, 'typed')}
            className="h-10 w-10 items-center justify-center rounded-full"
            style={{
              backgroundColor: canSend ? colors.primary : withColorAlpha(colors.primary, 0.25),
            }}
          >
            <ArrowUp size={20} color={colors.background} />
          </Pressable>
        </View>
      </Animated.View>
    </SettingsPageLayout>
  );
}
