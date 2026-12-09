import { Directory, File, Paths } from 'expo-file-system/next';

import type { ConversationState } from '../agent/loop';
import type { StepErrorCode } from '../agent/protocol';
import type { ParsedAnswer } from '../answer/parse';
import { deleteAllChatAttachments, deleteChatAttachments } from './attachmentFiles';
import type { ChatAttachment } from './attachmentRules';
import type { AssistantQuote } from './quote';
import {
  currentAssistantThreadId,
  forgetAssistantChat,
  setCurrentAssistantThreadId,
} from './savedChat';

/**
 * Chats kept on this phone, listed in Assistant › Chats. Each chat is a JSON
 * file (its questions, answers and the conversation the model saw, with the
 * charts' data), next to one index file the list reads. They are never synced
 * or backed up, and erasing or replacing the data deletes them.
 */

/** A question and its answer as the chat shows them. */
export interface ThreadTurn {
  id: string;
  question: string;
  quote?: AssistantQuote;
  /** Photos and PDFs sent with the question. */
  attachments?: ChatAttachment[];
  status: 'running' | 'done' | 'error';
  working: string[];
  answer?: ParsedAnswer;
  error?: StepErrorCode;
}

export interface ThreadSummary {
  id: string;
  /** The account and ledger the chat belongs to. */
  key: string;
  /** The first question. */
  title: string;
  createdAt: number;
  updatedAt: number;
  questions: number;
}

interface SavedThread extends ThreadSummary {
  turns: ThreadTurn[];
  conversation: ConversationState;
}

/** The most chats kept; the oldest go first. */
export const MAX_THREADS = 50;

const DIR = 'assistant-chats';
const INDEX = 'index.json';

// ── The list, as pure functions (tested) ─────────────────────────────────────

const DAY_MS = 24 * 60 * 60 * 1000;

function localDayKey(at: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}`;
}

/**
 * Which heading a chat sits under, as ChatGPT groups its history: Today,
 * Yesterday, Previous 7 days, Previous 30 days, then one heading per month.
 */
export function chatGroupOf(at: number, now: Date): string {
  const day = localDayKey(new Date(at));
  if (day === localDayKey(now)) return 'today';
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (day === localDayKey(yesterday)) return 'yesterday';
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  if (at >= startOfToday - 7 * DAY_MS) return 'week';
  if (at >= startOfToday - 30 * DAY_MS) return 'month';
  return day.slice(0, 7);
}

/** The list with `summary` first (newest first), at most MAX_THREADS long. */
export function upsertSummary(
  list: readonly ThreadSummary[],
  summary: ThreadSummary,
): { list: ThreadSummary[]; dropped: string[] } {
  const next = [summary, ...list.filter((item) => item.id !== summary.id)].sort(
    (a, b) => b.updatedAt - a.updatedAt,
  );
  return { list: next.slice(0, MAX_THREADS), dropped: next.slice(MAX_THREADS).map((t) => t.id) };
}

export function parseIndex(raw: string | null): ThreadSummary[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return value.filter(
      (item): item is ThreadSummary =>
        !!item &&
        typeof item.id === 'string' &&
        typeof item.key === 'string' &&
        typeof item.title === 'string' &&
        typeof item.updatedAt === 'number',
    );
  } catch {
    return [];
  }
}

// ── On disk ──────────────────────────────────────────────────────────────────

function dir(): Directory {
  return new Directory(Paths.document, DIR);
}

function threadFile(id: string): File {
  // Ids are the app's own (letters, digits, dashes); anything else never reaches a path.
  return new File(dir(), `${id.replace(/[^a-zA-Z0-9_-]/g, '')}.json`);
}

let cache: ThreadSummary[] | null = null;
const listeners = new Set<() => void>();

function readIndex(): ThreadSummary[] {
  if (cache) return cache;
  try {
    const file = new File(dir(), INDEX);
    cache = file.exists ? parseIndex(file.textSync()) : [];
  } catch {
    cache = [];
  }
  return cache;
}

function writeIndex(list: ThreadSummary[]) {
  cache = list;
  try {
    const folder = dir();
    if (!folder.exists) folder.create({ intermediates: true, idempotent: true });
    new File(folder, INDEX).writeSync(JSON.stringify(list));
  } catch {
    // The list holds in memory until the app restarts.
  }
  listeners.forEach((listener) => listener());
}

/** Every kept chat's id, whoever's: their files stay. */
export function listAllThreadIds(): string[] {
  return readIndex().map((item) => item.id);
}

/** The chats of one account's ledger, newest first. */
export function listThreads(key: string): ThreadSummary[] {
  return readIndex().filter((item) => item.key === key);
}

export function subscribeThreads(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function loadThread(id: string): SavedThread | null {
  try {
    const file = threadFile(id);
    if (!file.exists) return null;
    const thread = JSON.parse(file.textSync()) as SavedThread;
    return thread && Array.isArray(thread.turns) && thread.conversation ? thread : null;
  } catch {
    return null;
  }
}

/** Writes the chat and lists it; false when the file could not be written. */
export function saveThread(thread: SavedThread): boolean {
  try {
    const folder = dir();
    if (!folder.exists) folder.create({ intermediates: true, idempotent: true });
    threadFile(thread.id).writeSync(JSON.stringify(thread));
  } catch {
    return false;
  }
  const summary: ThreadSummary = {
    id: thread.id,
    key: thread.key,
    title: thread.title,
    createdAt: thread.createdAt,
    updatedAt: thread.updatedAt,
    questions: thread.questions,
  };
  const { list, dropped } = upsertSummary(readIndex(), summary);
  for (const id of dropped) deleteFile(id);
  writeIndex(list);
  return true;
}

function deleteFile(id: string) {
  deleteChatAttachments(id);
  try {
    const file = threadFile(id);
    if (file.exists) file.delete();
  } catch {
    // An orphan file is harmless; the list no longer names it.
  }
}

export function deleteThread(id: string) {
  // The chat kept in memory for a moment is this one: it goes too.
  if (currentAssistantThreadId() === id) {
    forgetAssistantChat();
    setCurrentAssistantThreadId(null);
  }
  deleteFile(id);
  writeIndex(readIndex().filter((item) => item.id !== id));
}

/**
 * The latest "delete all", counted: a chat open now that is not saved yet (its
 * first question still running) was meant too, though no saved chat names it.
 */
let lastClear: { count: number; key?: string } = { count: 0 };

export function lastThreadsClear(): { count: number; key?: string } {
  return lastClear;
}

/** Deletes every kept chat: all of them, or one account's ledger's (`key`). */
export function deleteAllThreads(key?: string) {
  forgetAssistantChat();
  setCurrentAssistantThreadId(null);
  // Before the list changes, so its listeners see it.
  lastClear = { count: lastClear.count + 1, key };
  if (key === undefined) {
    deleteAllChatAttachments();
    try {
      const folder = dir();
      if (folder.exists) folder.delete();
    } catch {
      // Fall through: the list is emptied either way.
    }
    writeIndex([]);
    return;
  }
  const [gone, kept] = readIndex().reduce<[ThreadSummary[], ThreadSummary[]]>(
    ([out, keep], item) => (item.key === key ? [[...out, item], keep] : [out, [...keep, item]]),
    [[], []],
  );
  gone.forEach((item) => deleteFile(item.id));
  writeIndex(kept);
}

/** Deletes the kept chats about one ledger (any account's); the other ledgers keep theirs. */
export function deleteLedgerThreads(ledgerId: string) {
  forgetAssistantChat();
  setCurrentAssistantThreadId(null);
  const suffix = `:${ledgerId}`;
  const list = readIndex();
  const kept = list.filter((item) => !item.key.endsWith(suffix));
  if (kept.length === list.length) return;
  list.filter((item) => item.key.endsWith(suffix)).forEach((item) => deleteFile(item.id));
  writeIndex(kept);
}
