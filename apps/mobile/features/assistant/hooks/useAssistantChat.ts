import { useCallback, useEffect, useRef, useState } from 'react';

import { useApp } from '~/context/AppContext';
import { useCloudSync } from '~/features/cloudSync/CloudSyncContext';
import { useSignedIn } from '~/features/cloudSync/components/SignInGate';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { newId } from '~/utils/id';

import { AssistantConversation } from '../agent/loop';
import { type CreditsState, StepError } from '../agent/protocol';
import { parseAnswer } from '../answer/parse';
import { type AssistantScreenContext, buildContextBlock } from '../engine/context';
import type { Dataset } from '../engine/types';
import { discardAttachment, keepAttachments, pruneChatAttachments } from '../lib/attachmentFiles';
import type { ChatAttachment } from '../lib/attachmentRules';
import { getAssistantPrefs } from '../lib/prefs';
import { type AssistantQuote, questionWithQuote } from '../lib/quote';
import {
  forgetAssistantChat,
  saveAssistantChat,
  setCurrentAssistantThreadId,
  takeAssistantChat,
} from '../lib/savedChat';
import {
  lastThreadsClear,
  listAllThreadIds,
  listThreads,
  loadThread,
  saveThread,
  subscribeThreads,
  type ThreadTurn,
} from '../lib/threads';
import {
  cancelQuestion,
  fetchAssistantCredits,
  isAssistantAvailable,
  workerTransport,
} from '../services/assistantApi';
import { assistantLanguage, useAssistantData } from './useAssistantData';

/**
 * A question and its answer. Its id is also the question's id at the Worker:
 * a retry under it costs no second credit. `working` holds the tool names of
 * the step running now, for the progress line.
 */
export type AssistantTurn = ThreadTurn;

interface AskOptions {
  /** How the question was asked, for analytics. */
  via: 'typed' | 'suggestion' | 'context';
  /** The page it was asked from, quoted above the question. */
  quote?: AssistantQuote;
  /** Photos and PDFs attached to it (temporary copies; kept with the chat once asked). */
  attachments?: readonly ChatAttachment[];
}

/**
 * What the model reads when a question is only files: the person sent a
 * photo or a PDF without a word, as one does in ChatGPT.
 */
const FILES_ONLY_QUESTION =
  'Look at what I attached and tell me what matters in it for my money (amounts, dates, who and what).';

interface SavedChat {
  /** The page the context block was last sent for. */
  page: string;
  turns: AssistantTurn[];
  conversation: AssistantConversation;
  contextSent: boolean;
  createdAt: number;
}

interface ChatOptions {
  /** Start a new chat, not the one kept from a moment ago (a question from a page). */
  fresh?: boolean;
}

export type { AssistantQuote };

const NO_DATASETS: ReadonlyMap<string, Dataset> = new Map();

/**
 * One assistant conversation: the questions and answers on screen, the
 * credits left, and the conversation the model sees (which stays on the
 * phone; the Worker keeps none of it).
 */
export function useAssistantChat(
  screen: AssistantScreenContext | null,
  chatOptions: ChatOptions = {},
) {
  const { settings } = useApp();
  const appUserId = settings.appUserId;
  const { getData, userName } = useAssistantData();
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
  const [restored] = useState(() => {
    const kept = takeAssistantChat<SavedChat>(key);
    const chat = chatOptions.fresh ? null : kept;
    // The files of chats that are gone (not kept in Chats, not this one).
    pruneChatAttachments(new Set([...listAllThreadIds(), ...(chat ? [chat.conversation.id] : [])]));
    return chat;
  });
  const [turns, setTurns] = useState<AssistantTurn[]>(
    () => restored?.turns.filter((turn) => turn.status !== 'running') ?? [],
  );
  const [credits, setCredits] = useState<CreditsState | null>(null);
  const conversationRef = useRef<AssistantConversation | null>(restored?.conversation ?? null);
  const abortRef = useRef<AbortController | null>(null);
  /** The question running now (its turn id), to cancel when it is dropped. */
  const runningRef = useRef<string | null>(null);
  const mountedRef = useRef(true);
  const contextSentRef = useRef(restored?.page === page ? restored.contextSent : false);
  const createdAtRef = useRef(restored?.createdAt ?? Date.now());
  const turnsRef = useRef(turns);
  turnsRef.current = turns;
  // Set when a question settles, so the chat is written to Chats once after it.
  const [unsaved, setUnsaved] = useState(false);

  // Keep the conversation when the screen closes; a question still running is
  // dropped (dropRunning: its request stops and its credit comes back).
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
              createdAt: createdAtRef.current,
            }
          : null,
      );
    },
    [key, page],
  );
  const busy = turns.some((turn) => turn.status === 'running');

  // The open chat, for Chats to mark (and to forget when it is deleted there).
  const threadId = turns.length ? (conversationRef.current?.id ?? null) : null;
  useEffect(() => setCurrentAssistantThreadId(threadId), [threadId]);
  // Deleted in Chats (or all of them in settings) while open under it: start over.
  const savedRef = useRef(
    !!restored && listThreads(key).some((thread) => thread.id === restored.conversation.id),
  );
  const clearsSeenRef = useRef(lastThreadsClear().count);
  useEffect(
    () =>
      subscribeThreads(() => {
        const id = conversationRef.current?.id;
        // "Delete all" also takes a chat not saved yet (its first question running).
        const clear = lastThreadsClear();
        const cleared =
          clear.count !== clearsSeenRef.current && (clear.key === undefined || clear.key === key);
        clearsSeenRef.current = clear.count;
        if (!id) return;
        if (!cleared) {
          if (!savedRef.current) return;
          if (listThreads(key).some((thread) => thread.id === id)) return;
        }
        savedRef.current = false;
        dropRef.current();
        conversationRef.current = null;
        contextSentRef.current = false;
        setTurns([]);
      }),
    [key],
  );

  // Kept in Chats once a question settles (when the person keeps their chats).
  useEffect(() => {
    if (!unsaved || busy) return;
    setUnsaved(false);
    const chat = conversationRef.current;
    const first = turns[0];
    if (!chat || !first || !getAssistantPrefs().keepHistory) return;
    // Only a chat that is listed can be "deleted while open": a failed write
    // must not make the next change to the list wipe this chat.
    const saved = saveThread({
      id: chat.id,
      key,
      title: first.question || first.attachments?.map((file) => file.name).join(', ') || '',
      createdAt: createdAtRef.current,
      updatedAt: Date.now(),
      questions: turns.length,
      turns,
      conversation: chat.snapshot(),
    });
    if (saved) savedRef.current = true;
  }, [busy, key, turns, unsaved]);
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

  /**
   * Drops the question running now (New chat, another chat, leaving the
   * screen): its request stops, and the Worker gives its credit back, as it
   * was never answered.
   */
  const dropRunning = useCallback(() => {
    const controller = abortRef.current;
    abortRef.current = null;
    // A question asked next must not wait for the dropped one to settle.
    busyRef.current = false;
    const id = runningRef.current;
    runningRef.current = null;
    if (!controller) return;
    controller.abort();
    if (id && appUserId) {
      void cancelQuestion(appUserId, sessionToken, id).then((next) => {
        if (next && mountedRef.current) setCredits(next);
      });
    }
  }, [appUserId, sessionToken]);
  const dropRef = useRef(dropRunning);
  dropRef.current = dropRunning;

  useEffect(
    () => () => {
      mountedRef.current = false;
      dropRef.current();
    },
    [],
  );

  // Another user or ledger (the screen stays mounted under pushed pages): its
  // chat is not this one. The old chat was kept under its own key above.
  const keyRef = useRef(key);
  useEffect(() => {
    if (keyRef.current === key) return;
    keyRef.current = key;
    dropRef.current();
    conversationRef.current = null;
    contextSentRef.current = false;
    createdAtRef.current = Date.now();
    savedRef.current = false;
    setTurns([]);
  }, [key]);

  const update = (id: string, patch: Partial<AssistantTurn>) =>
    setTurns((list) => list.map((turn) => (turn.id === id ? { ...turn, ...patch } : turn)));

  const ask = useCallback(
    async (question: string, options: AskOptions, retryOf?: string) => {
      const text = question.trim();
      const files = options.attachments ?? [];
      if ((!text && !files.length) || busyRef.current || !accountId) {
        // Not asked: a new question's files go with it (a retry keeps its turn's).
        if (!retryOf) files.forEach(discardAttachment);
        return;
      }
      busyRef.current = true;
      const id = retryOf ?? newId();
      const asked: AssistantTurn = {
        id,
        question: text,
        quote: options.quote,
        ...(files.length ? { attachments: [...files] } : {}),
        status: 'running',
        working: [],
      };
      setTurns((list) =>
        retryOf ? list.map((turn) => (turn.id === retryOf ? asked : turn)) : [...list, asked],
      );
      const controller = new AbortController();
      abortRef.current = controller;
      runningRef.current = id;
      const started = Date.now();
      try {
        const chat = conversation();
        const context = contextSentRef.current
          ? undefined
          : buildContextBlock(getData(), {
              language: assistantLanguage(),
              userName,
              screen,
            });
        // Kept with the chat first, so they outlive the picker's temporary copies.
        const attachments = await keepAttachments(chat.id, files);
        if (controller.signal.aborted) throw new StepError('failed', 'cancelled');
        if (attachments.length) update(id, { attachments });
        const result = await chat.ask(
          questionWithQuote(text || FILES_ONLY_QUESTION, options.quote),
          {
            questionId: id,
            attachments,
            context,
            signal: controller.signal,
            onProgress: (event) => update(id, { working: event.names }),
          },
        );
        // Dropped by New chat or another chat meanwhile: the chat open now is not this one.
        if (abortRef.current !== controller || controller.signal.aborted) return;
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
          empty: answer.parts.length === 0,
          ms: Date.now() - started,
          credits_left: result.credits?.remaining ?? null,
          attachments: files.length,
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
            attachments: files.length,
          });
        }
      } finally {
        // A question dropped by New chat settles after the next one started: leave that one be.
        if (abortRef.current === controller) {
          abortRef.current = null;
          runningRef.current = null;
          busyRef.current = false;
          if (!controller.signal.aborted) setUnsaved(true);
        }
      }
    },
    [accountId, conversation, getData, screen, userName],
  );

  /** Asks a failed question again under its id, so it costs no second credit. */
  const retry = useCallback(
    (turnId: string) => {
      const turn = turnsRef.current.find((item) => item.id === turnId);
      if (turn?.status === 'error') {
        void ask(
          turn.question,
          { via: 'typed', quote: turn.quote, attachments: turn.attachments },
          turn.id,
        );
      }
    },
    [ask],
  );

  /** Starts over: a new conversation, the context sent again. */
  const reset = useCallback(() => {
    dropRunning();
    forgetAssistantChat();
    conversationRef.current = null;
    contextSentRef.current = false;
    createdAtRef.current = Date.now();
    savedRef.current = false;
    setTurns([]);
  }, [dropRunning]);

  /**
   * Opens a chat kept in Chats, to read it or carry on with it. Returns how
   * many questions it holds, or null when it cannot be opened. The chat open
   * now stays in Chats as last saved; a question still running in it is
   * dropped, as New chat drops it.
   */
  const openThread = useCallback(
    (id: string): number | null => {
      if (turnsRef.current.length && conversationRef.current?.id === id) {
        return turnsRef.current.length;
      }
      const thread = loadThread(id);
      if (!thread || thread.key !== key) return null;
      dropRunning();
      conversationRef.current = new AssistantConversation(
        workerTransport(appUserId, sessionToken),
        getData,
        thread.conversation,
      );
      // Its dates may be days old: the next question carries today's context.
      contextSentRef.current = false;
      createdAtRef.current = thread.createdAt;
      savedRef.current = true;
      const kept = thread.turns.filter((turn) => turn.status !== 'running');
      setTurns(kept);
      return kept.length;
    },
    [appUserId, dropRunning, getData, key, sessionToken],
  );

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
    openThread,
    datasets,
    signedIn: !!accountId,
    getData,
    userName,
  };
}
