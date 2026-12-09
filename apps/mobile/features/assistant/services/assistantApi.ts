/**
 * Talks to the receipt-scanner Worker's assistant routes: POST /assistant runs
 * one model step, POST /assistant/credits reads the account's credits. Requests
 * are signed like scans and carry the Cloud Sync session token: only a
 * signed-in app may ask, and credits belong to the account. GET
 * /assistant/suggestions, the pages' suggested questions, is the same for
 * everyone and needs neither.
 */
import { signingHeaders } from '~/services/requestSigning';
import { getErrorMessage } from '~/utils/errorHandling';

import {
  type AssistantBlock,
  type ConversationMessage,
  type CreditsState,
  StepError,
  type StepErrorCode,
  type StepRequest,
  type StepResponse,
  type WireMessage,
} from '../agent/protocol';
import { attachmentBase64 } from '../lib/attachmentFiles';
import type { ChatAttachment } from '../lib/attachmentRules';
import { parseCatalog, type SuggestionCatalog } from '../lib/suggestionCatalog';

// The Worker gives a model call 40 s and may try a backup model.
const STEP_TIMEOUT_MS = 90000;
const CREDITS_TIMEOUT_MS = 15000;
const SUGGESTIONS_TIMEOUT_MS = 15000;

function apiBaseUrl(): string | null {
  const raw = process.env.EXPO_PUBLIC_MONEY2TIME_WORKERS_RECEIPT_SCANNER?.trim();
  return raw ? raw.replace(/\/+$/, '') : null;
}

export function isAssistantAvailable(): boolean {
  return apiBaseUrl() !== null;
}

export function parseCredits(value: unknown): CreditsState | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const raw = value as Record<string, unknown>;
  const number = (key: string) => (typeof raw[key] === 'number' ? (raw[key] as number) : 0);
  if (typeof raw.limit !== 'number' || typeof raw.resetsAt !== 'string') return undefined;
  return {
    plan: raw.plan === 'pro' ? 'pro' : 'free',
    limit: number('limit'),
    used: number('used'),
    remaining: number('remaining'),
    extra: number('extra'),
    resetsAt: raw.resetsAt,
  };
}

/** The signed-in account's session token, as the Cloud Sync context gives it. */
export type SessionToken = () => Promise<string>;

function errorCode(status: number, error: string | undefined): StepErrorCode {
  if (error === 'sign_in') return 'sign_in';
  if (status === 402 || error === 'no_credits') return 'no_credits';
  if (error === 'too_long' || status === 413) return 'too_long';
  if (status === 429) return 'rate_limited';
  if (status >= 500) return 'unavailable';
  return 'failed';
}

async function post(
  path: string,
  body: Record<string, unknown> & { appUserId: string },
  sessionToken: SessionToken,
  timeoutMs: number,
  signal?: AbortSignal,
): Promise<unknown> {
  const base = apiBaseUrl();
  if (!base) throw new StepError('unavailable', 'The assistant is not configured.');
  let token: string;
  try {
    token = await sessionToken();
  } catch {
    throw new StepError('sign_in', 'Not signed in.');
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  const abort = () => controller.abort();
  signal?.addEventListener('abort', abort);
  try {
    const response = await fetch(`${base}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...signingHeaders(body.appUserId),
      },
      signal: controller.signal,
      body: JSON.stringify(body),
    });
    let payload: unknown = null;
    try {
      payload = await response.json();
    } catch {
      // Mapped by status below.
    }
    if (!response.ok) {
      const error = (payload as { error?: string } | null)?.error;
      throw new StepError(
        errorCode(response.status, error),
        error ?? `Assistant failed (${response.status}).`,
        parseCredits((payload as { credits?: unknown } | null)?.credits),
      );
    }
    return payload;
  } catch (err) {
    if (err instanceof StepError) throw err;
    if (signal?.aborted) throw new StepError('failed', 'cancelled');
    throw new StepError('unavailable', getErrorMessage(err, 'Network request failed.'));
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener('abort', abort);
  }
}

function readBlocks(value: unknown): AssistantBlock[] {
  if (!Array.isArray(value)) return [];
  const blocks: AssistantBlock[] = [];
  for (const item of value) {
    if (!item || typeof item !== 'object') continue;
    const block = item as Record<string, unknown>;
    if (block.type === 'text' && typeof block.text === 'string') {
      blocks.push({ type: 'text', text: block.text });
    } else if (block.type === 'reasoning' && Array.isArray(block.details)) {
      // Its source says whether it may go back to the model (only Claude's own does).
      blocks.push({
        type: 'reasoning',
        details: block.details,
        ...(typeof block.source === 'string' ? { source: block.source } : {}),
      });
    } else if (
      block.type === 'tool_use' &&
      typeof block.id === 'string' &&
      typeof block.name === 'string'
    ) {
      const input =
        block.input && typeof block.input === 'object'
          ? (block.input as Record<string, unknown>)
          : {};
      blocks.push({ type: 'tool_use', id: block.id, name: block.name, input });
    }
  }
  return blocks;
}

/** Files read for this transport's requests, by attachment id: every step of a question sends them. */
type FileCache = Map<string, string | null>;
/** The most file bytes (as base64) held in memory between steps. */
const FILE_CACHE_CHARS = 24 * 1024 * 1024;

async function readAttachment(cache: FileCache, attachment: ChatAttachment) {
  if (cache.has(attachment.id)) return cache.get(attachment.id) ?? null;
  const data = await attachmentBase64(attachment);
  let held = [...cache.values()].reduce((sum, value) => sum + (value?.length ?? 0), 0);
  // Oldest first, until the new one fits.
  for (const key of cache.keys()) {
    if (held + (data?.length ?? 0) <= FILE_CACHE_CHARS) break;
    held -= cache.get(key)?.length ?? 0;
    cache.delete(key);
  }
  cache.set(attachment.id, data);
  return data;
}

/**
 * The messages as they travel: each attachment read into an image or a
 * document block. One no longer on the phone becomes a line saying so, so the
 * rest of the chat still goes.
 */
export async function toWireMessages(
  messages: readonly ConversationMessage[],
  cache: FileCache = new Map(),
): Promise<WireMessage[]> {
  const out: WireMessage[] = [];
  for (const message of messages) {
    if (message.role === 'assistant') {
      out.push(message);
      continue;
    }
    const content: Extract<WireMessage, { role: 'user' }>['content'] = [];
    for (const block of message.content) {
      if (block.type !== 'attachment') {
        content.push(block);
        continue;
      }
      const { attachment } = block;
      const data = await readAttachment(cache, attachment);
      if (data === null) {
        content.push({
          type: 'text',
          text: `[Attached ${attachment.kind === 'pdf' ? 'PDF' : 'photo'} "${attachment.name}": no longer on this phone]`,
        });
      } else if (attachment.kind === 'pdf') {
        content.push({
          type: 'document',
          media_type: 'application/pdf',
          data,
          name: attachment.name,
        });
      } else {
        content.push({ type: 'image', media_type: 'image/jpeg', data });
      }
    }
    out.push({ role: 'user', content });
  }
  return out;
}

/** A transport for AssistantConversation, signed as this app user and its account. */
export function workerTransport(appUserId: string, sessionToken: SessionToken) {
  const files: FileCache = new Map();
  return async (request: StepRequest, signal?: AbortSignal): Promise<StepResponse> => {
    const messages = await toWireMessages(request.messages, files);
    const payload = (await post(
      '/assistant',
      { appUserId, ...request, messages },
      sessionToken,
      STEP_TIMEOUT_MS,
      signal,
    )) as Record<string, unknown>;
    const stop = payload?.stopReason;
    return {
      content: readBlocks(payload?.content),
      stopReason: stop === 'tool_use' || stop === 'max_tokens' ? stop : 'end_turn',
      credits: parseCredits(payload?.credits),
    };
  };
}

export async function fetchAssistantCredits(
  appUserId: string,
  sessionToken: SessionToken,
): Promise<CreditsState | null> {
  const payload = (await post(
    '/assistant/credits',
    { appUserId },
    sessionToken,
    CREDITS_TIMEOUT_MS,
  )) as { credits?: unknown };
  return parseCredits(payload?.credits) ?? null;
}

/**
 * The suggested questions in `locale`, or 'current' when the catalog of
 * `version` the phone holds is still the latest. Null when they could not be
 * read (offline, the Worker failing): the phone keeps what it has.
 */
export async function fetchSuggestionCatalog(
  locale: string,
  version?: string,
): Promise<SuggestionCatalog | 'current' | null> {
  const base = apiBaseUrl();
  if (!base) return null;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), SUGGESTIONS_TIMEOUT_MS);
  try {
    const response = await fetch(
      `${base}/assistant/suggestions?locale=${encodeURIComponent(locale)}`,
      {
        headers: version ? { 'If-None-Match': `"${version}"` } : undefined,
        signal: controller.signal,
      },
    );
    if (response.status === 304) return version ? 'current' : null;
    if (!response.ok) return null;
    return parseCatalog(await response.json());
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
