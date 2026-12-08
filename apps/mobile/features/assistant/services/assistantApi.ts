/**
 * Talks to the receipt-scanner Worker's assistant routes: POST /assistant runs
 * one model step, POST /assistant/credits reads the account's credits. Requests
 * are signed like scans and carry the Cloud Sync session token: only a
 * signed-in app may ask, and credits belong to the account.
 */
import { signingHeaders } from '~/services/requestSigning';
import { getErrorMessage } from '~/utils/errorHandling';

import {
  type AssistantBlock,
  type CreditsState,
  StepError,
  type StepErrorCode,
  type StepRequest,
  type StepResponse,
} from '../agent/protocol';

// The Worker gives a model call 40 s and may try a backup model.
const STEP_TIMEOUT_MS = 90000;
const CREDITS_TIMEOUT_MS = 15000;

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

/** A transport for AssistantConversation, signed as this app user and its account. */
export function workerTransport(appUserId: string, sessionToken: SessionToken) {
  return async (request: StepRequest, signal?: AbortSignal): Promise<StepResponse> => {
    const payload = (await post(
      '/assistant',
      { appUserId, ...request },
      sessionToken,
      STEP_TIMEOUT_MS,
      signal,
    )) as Record<string, unknown>;
    const stop = payload?.stopReason;
    return {
      content: readBlocks(payload?.content),
      stopReason:
        stop === 'tool_use' || stop === 'max_tokens' || stop === 'max_steps' ? stop : 'end_turn',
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
