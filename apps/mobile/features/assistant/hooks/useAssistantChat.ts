import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { useApp } from '~/context/AppContext';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';

import { AssistantConversation } from '../agent/loop';
import { type CreditsState, StepError, type StepErrorCode } from '../agent/protocol';
import { parseAnswer, type ParsedAnswer } from '../answer/parse';
import { type AssistantScreenContext, buildContextBlock } from '../engine/context';
import type { Dataset } from '../engine/types';
import {
  fetchAssistantCredits,
  isAssistantAvailable,
  workerTransport,
} from '../services/assistantApi';
import { assistantLanguage, useAssistantData } from './useAssistantData';

export interface AssistantTurn {
  id: string;
  question: string;
  status: 'running' | 'done' | 'error';
  /** Tool names of the step running now, for the progress line. */
  working: string[];
  answer?: ParsedAnswer;
  error?: StepErrorCode;
}

export interface AskOptions {
  /** How the question was asked, for analytics. */
  via: 'typed' | 'suggestion' | 'followup' | 'context';
}

/**
 * The last conversation, kept for a while after the screen closes, so
 * following a chart's "Open in …" and coming back finds it again. Only for the
 * same user; opened from another page, that page's context goes with the next
 * question. "New chat" drops it. It stays in memory: chats are
 * never written to the database or the backup.
 */
interface SavedChat {
  key: string;
  source: string;
  turns: AssistantTurn[];
  conversation: AssistantConversation;
  contextSent: boolean;
  at: number;
}
const KEEP_MS = 30 * 60_000;
let savedChat: SavedChat | null = null;

function takeSavedChat(key: string): SavedChat | null {
  const chat = savedChat;
  savedChat = null;
  return chat && chat.key === key && Date.now() - chat.at < KEEP_MS ? chat : null;
}

/** Forgets the kept conversation (sign-out, data reset). */
export function forgetAssistantChat() {
  savedChat = null;
}

/**
 * One assistant conversation: the questions and answers on screen, the
 * credits left, and the conversation the model sees (which stays on the
 * phone; the Worker keeps none of it).
 */
export function useAssistantChat(screen: AssistantScreenContext | null) {
  const { settings } = useApp();
  const appUserId = settings.appUserId;
  const { getData, userName, groupNames } = useAssistantData();
  const key = appUserId ?? '';
  const source = screen?.source ?? 'direct';
  const [restored] = useState(() => takeSavedChat(key));
  const [turns, setTurns] = useState<AssistantTurn[]>(
    () => restored?.turns.filter((turn) => turn.status !== 'running') ?? [],
  );
  const [credits, setCredits] = useState<CreditsState | null>(null);
  const conversationRef = useRef<AssistantConversation | null>(restored?.conversation ?? null);
  const abortRef = useRef<AbortController | null>(null);
  const contextSentRef = useRef(restored?.source === source ? restored.contextSent : false);
  const turnsRef = useRef(turns);
  turnsRef.current = turns;

  // Keep the conversation when the screen closes; a question still running is
  // dropped (its step is aborted below and costs nothing if it never answered).
  useEffect(
    () => () => {
      const kept = turnsRef.current.filter((turn) => turn.status !== 'running');
      savedChat =
        kept.length && conversationRef.current
          ? {
              key,
              source,
              turns: kept,
              conversation: conversationRef.current,
              contextSent: contextSentRef.current,
              at: Date.now(),
            }
          : null;
    },
    [key, source],
  );
  const busy = turns.some((turn) => turn.status === 'running');

  const conversation = useCallback(() => {
    if (!conversationRef.current) {
      conversationRef.current = new AssistantConversation(workerTransport(appUserId), getData);
    }
    return conversationRef.current;
  }, [appUserId, getData]);

  useEffect(() => {
    if (!isAssistantAvailable() || !appUserId) return;
    let cancelled = false;
    fetchAssistantCredits(appUserId)
      .then((next) => {
        if (!cancelled && next) setCredits(next);
      })
      .catch(() => {
        // Shown once a question answers; the pill just stays hidden.
      });
    return () => {
      cancelled = true;
    };
  }, [appUserId]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const update = (id: string, patch: Partial<AssistantTurn>) =>
    setTurns((list) => list.map((turn) => (turn.id === id ? { ...turn, ...patch } : turn)));

  const ask = useCallback(
    async (question: string, options: AskOptions) => {
      const text = question.trim();
      if (!text || busy) return;
      const id = `${Date.now()}`;
      setTurns((list) => [...list, { id, question: text, status: 'running', working: [] }]);
      const controller = new AbortController();
      abortRef.current = controller;
      const started = Date.now();
      const chat = conversation();
      const context = contextSentRef.current
        ? undefined
        : buildContextBlock(getData(), {
            language: assistantLanguage(),
            userName,
            screen,
            groupNames,
          });
      try {
        const result = await chat.ask(text, {
          context,
          signal: controller.signal,
          onProgress: (event) => update(id, { working: event.names }),
        });
        contextSentRef.current = true;
        if (result.credits) setCredits(result.credits);
        const answer = parseAnswer(result.text);
        update(id, { status: 'done', answer, working: [] });
        const charts = answer.parts.filter((part) => part.kind === 'chart');
        void trackEvent(AnalyticsEvents.ASSISTANT_QUESTION_ANSWERED, {
          source: screen?.source ?? 'direct',
          via: options.via,
          turn: turns.length + 1,
          steps: result.steps,
          tool_calls: result.toolCalls.length,
          tool_errors: result.toolCalls.filter((call) => !call.ok).length,
          tools: [...new Set(result.toolCalls.map((call) => call.name))].join(','),
          charts: charts.length,
          chart_types: charts
            .map((part) => (part.kind === 'chart' ? part.spec.type : ''))
            .join(','),
          followups: answer.followups.length,
          empty: answer.parts.length === 0,
          ms: Date.now() - started,
          credits_left: result.credits?.remaining ?? null,
        });
      } catch (error) {
        const code = error instanceof StepError ? error.code : 'failed';
        if (error instanceof StepError && error.credits) setCredits(error.credits);
        update(id, { status: 'error', error: code, working: [] });
        if (!controller.signal.aborted) {
          void trackEvent(AnalyticsEvents.ASSISTANT_QUESTION_FAILED, {
            source: screen?.source ?? 'direct',
            via: options.via,
            code,
            ms: Date.now() - started,
          });
        }
      } finally {
        if (abortRef.current === controller) abortRef.current = null;
      }
    },
    [busy, conversation, getData, groupNames, screen, turns.length, userName],
  );

  /** Starts over: a new conversation, the context sent again. */
  const reset = useCallback(() => {
    abortRef.current?.abort();
    savedChat = null;
    conversationRef.current = null;
    contextSentRef.current = false;
    setTurns([]);
  }, []);

  const datasets: ReadonlyMap<string, Dataset> = useMemo(
    () => new Map(conversationRef.current?.datasets ?? []),
    // The map grows as turns finish.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [turns],
  );

  return { turns, credits, busy, ask, reset, datasets };
}
