import { useCallback, useEffect, useRef, useState } from 'react';

import { useApp } from '~/context/AppContext';
import { useCloudSync } from '~/features/cloudSync/CloudSyncContext';
import { useSignedIn } from '~/features/cloudSync/components/SignInGate';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { newId } from '~/utils/id';

import { AssistantConversation } from '../agent/loop';
import { type CreditsState, StepError, type StepErrorCode } from '../agent/protocol';
import { parseAnswer, type ParsedAnswer } from '../answer/parse';
import { type AssistantScreenContext, buildContextBlock } from '../engine/context';
import type { Dataset } from '../engine/types';
import { type AssistantQuote, questionWithQuote } from '../lib/quote';
import { forgetAssistantChat, saveAssistantChat, takeAssistantChat } from '../lib/savedChat';
import {
  fetchAssistantCredits,
  isAssistantAvailable,
  workerTransport,
} from '../services/assistantApi';
import { assistantLanguage, useAssistantData } from './useAssistantData';

export interface AssistantTurn {
  /** Also the question's id at the Worker: a retry under it costs no second credit. */
  id: string;
  question: string;
  quote?: AssistantQuote;
  status: 'running' | 'done' | 'error';
  /** Tool names of the step running now, for the progress line. */
  working: string[];
  answer?: ParsedAnswer;
  error?: StepErrorCode;
}

export interface AskOptions {
  /** How the question was asked, for analytics. */
  via: 'typed' | 'suggestion' | 'followup' | 'context';
  /** The page it was asked from, quoted above the question. */
  quote?: AssistantQuote;
}

interface SavedChat {
  /** The page the context block was last sent for. */
  page: string;
  turns: AssistantTurn[];
  conversation: AssistantConversation;
  contextSent: boolean;
}

export type { AssistantQuote };

const NO_DATASETS: ReadonlyMap<string, Dataset> = new Map();

/**
 * One assistant conversation: the questions and answers on screen, the
 * credits left, and the conversation the model sees (which stays on the
 * phone; the Worker keeps none of it).
 */
export function useAssistantChat(screen: AssistantScreenContext | null) {
  const { settings } = useApp();
  const appUserId = settings.appUserId;
  const { getData, userName, groupNames } = useAssistantData();
  // Only a signed-in account may ask; its credits are the account's.
  const sync = useCloudSync();
  const signedIn = useSignedIn();
  const accountId = signedIn ? (sync.user?.id ?? null) : null;
  const sessionTokenRef = useRef(sync.getSessionToken);
  sessionTokenRef.current = sync.getSessionToken;
  const sessionToken = useCallback(() => sessionTokenRef.current(), []);
  // A chat belongs to one account's one ledger.
  const key = `${accountId ?? ''}:${settings.activeLedgerId ?? ''}`;
  // The context goes again when the chat is picked up from another page (or
  // the same page for another period).
  const page = screen?.description ?? screen?.source ?? 'direct';
  const [restored] = useState(() => takeAssistantChat<SavedChat>(key));
  const [turns, setTurns] = useState<AssistantTurn[]>(
    () => restored?.turns.filter((turn) => turn.status !== 'running') ?? [],
  );
  const [credits, setCredits] = useState<CreditsState | null>(null);
  const conversationRef = useRef<AssistantConversation | null>(restored?.conversation ?? null);
  const abortRef = useRef<AbortController | null>(null);
  const contextSentRef = useRef(restored?.page === page ? restored.contextSent : false);
  const turnsRef = useRef(turns);
  turnsRef.current = turns;

  // Keep the conversation when the screen closes; a question still running is
  // dropped (its step is aborted below and costs nothing if it never answered).
  useEffect(
    () => () => {
      const kept = turnsRef.current.filter((turn) => turn.status !== 'running');
      saveAssistantChat<SavedChat>(
        key,
        kept.length && conversationRef.current
          ? {
              page,
              turns: kept,
              conversation: conversationRef.current,
              contextSent: contextSentRef.current,
            }
          : null,
      );
    },
    [key, page],
  );
  const busy = turns.some((turn) => turn.status === 'running');
  // Set at once on a tap, so a quick second tap cannot start another question.
  const busyRef = useRef(false);

  const conversation = useCallback(() => {
    if (!conversationRef.current) {
      conversationRef.current = new AssistantConversation(
        workerTransport(appUserId, sessionToken),
        getData,
      );
    }
    // A kept conversation reads this screen's (current) data.
    conversationRef.current.useData(getData);
    return conversationRef.current;
  }, [appUserId, getData, sessionToken]);

  useEffect(() => {
    setCredits(null);
    if (!isAssistantAvailable() || !appUserId || !accountId) return;
    let cancelled = false;
    fetchAssistantCredits(appUserId, sessionToken)
      .then((next) => {
        if (!cancelled && next) setCredits(next);
      })
      .catch(() => {
        // Shown once a question answers; the pill just stays hidden.
      });
    return () => {
      cancelled = true;
    };
  }, [accountId, appUserId, sessionToken]);

  useEffect(() => () => abortRef.current?.abort(), []);

  // Another user or ledger (the screen stays mounted under pushed pages): its
  // chat is not this one. The old chat was kept under its own key above.
  const keyRef = useRef(key);
  useEffect(() => {
    if (keyRef.current === key) return;
    keyRef.current = key;
    abortRef.current?.abort();
    busyRef.current = false;
    conversationRef.current = null;
    contextSentRef.current = false;
    setTurns([]);
  }, [key]);

  const update = (id: string, patch: Partial<AssistantTurn>) =>
    setTurns((list) => list.map((turn) => (turn.id === id ? { ...turn, ...patch } : turn)));

  const ask = useCallback(
    async (question: string, options: AskOptions, retryOf?: string) => {
      const text = question.trim();
      if (!text || busyRef.current || !accountId) return;
      busyRef.current = true;
      const id = retryOf ?? newId();
      const asked: AssistantTurn = {
        id,
        question: text,
        quote: options.quote,
        status: 'running',
        working: [],
      };
      setTurns((list) =>
        retryOf ? list.map((turn) => (turn.id === retryOf ? asked : turn)) : [...list, asked],
      );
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
        const result = await chat.ask(questionWithQuote(text, options.quote), {
          questionId: id,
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
          turn: turnsRef.current.findIndex((turn) => turn.id === id) + 1,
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
        // A question dropped by New chat settles after the next one started: leave that one be.
        if (abortRef.current === controller) {
          abortRef.current = null;
          busyRef.current = false;
        }
      }
    },
    [accountId, conversation, getData, groupNames, screen, userName],
  );

  /** Asks a failed question again under its id, so it costs no second credit. */
  const retry = useCallback(
    (turnId: string) => {
      const turn = turnsRef.current.find((item) => item.id === turnId);
      if (turn?.status === 'error') {
        void ask(turn.question, { via: 'typed', quote: turn.quote }, turn.id);
      }
    },
    [ask],
  );

  /** Starts over: a new conversation, the context sent again. */
  const reset = useCallback(() => {
    abortRef.current?.abort();
    // The aborted question settles later; a question asked now must not wait for it.
    busyRef.current = false;
    forgetAssistantChat();
    conversationRef.current = null;
    contextSentRef.current = false;
    setTurns([]);
  }, []);

  // The conversation's own map, passed as is so finished answers do not redraw
  // while a question runs: it only grows, and a turn's answer lands after its
  // datasets do.
  const datasets: ReadonlyMap<string, Dataset> = conversationRef.current?.datasets ?? NO_DATASETS;

  return {
    turns,
    credits,
    busy,
    ask,
    retry,
    reset,
    datasets,
    signedIn: !!accountId,
    getData,
    userName,
  };
}
