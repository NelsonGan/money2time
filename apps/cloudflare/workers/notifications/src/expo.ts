// Expo's push service (https://docs.expo.dev/push-notifications/sending-notifications/):
// it holds the app's APNs key and FCM credentials and delivers to both
// platforms. A send returns a ticket per message; a receipt per ticket comes
// later (`receipts.ts`), and both can say a token no longer reaches a phone.

import type { Env } from './env';

/** At most this many messages per request (Expo's limit). */
export const SEND_CHUNK = 100;
/** At most this many receipt ids per request (Expo's limit). */
export const RECEIPT_CHUNK = 1000;

export interface ExpoMessage {
  to: string;
  title?: string;
  body?: string;
  data?: Record<string, string>;
  sound?: 'default' | null;
  /** Android: the notification channel the app made (`groups`). */
  channelId?: string;
  /** Groups a conversation's notifications together (iOS thread-id; Android too on expo-notifications ≥ 58.1.1). */
  threadId?: string;
  priority?: 'default' | 'normal' | 'high';
  /** Seconds Apple and Google keep trying a phone that is off. */
  ttl?: number;
}

export type ExpoTicket =
  | { status: 'ok'; id: string }
  | { status: 'error'; message?: string; details?: { error?: string } };

export type ExpoReceipt =
  | { status: 'ok' }
  | { status: 'error'; message?: string; details?: { error?: string } };

function origin(env: Env): string {
  return (env.EXPO_PUSH_ORIGIN || 'https://exp.host').replace(/\/+$/, '');
}

function headers(env: Env): HeadersInit {
  return {
    accept: 'application/json',
    'accept-encoding': 'gzip, deflate',
    'content-type': 'application/json',
    ...(env.EXPO_ACCESS_TOKEN ? { authorization: `Bearer ${env.EXPO_ACCESS_TOKEN}` } : {}),
  };
}

/** A request Expo refused whole, with what it answered. */
export class ExpoRequestError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(message: string, status: number, body: unknown) {
    super(message);
    this.status = status;
    this.body = body;
  }
}

/** POSTs with one retry after a 429 or 5xx, as Expo asks. */
async function post(env: Env, path: string, body: unknown): Promise<unknown> {
  for (let attempt = 0; ; attempt += 1) {
    const response = await fetch(`${origin(env)}${path}`, {
      method: 'POST',
      headers: headers(env),
      body: JSON.stringify(body),
    });
    if (response.ok) return response.json();
    if (attempt === 0 && (response.status === 429 || response.status >= 500)) {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      continue;
    }
    const text = await response.text().catch(() => '');
    let answer: unknown = null;
    try {
      answer = JSON.parse(text);
    } catch {
      // Not JSON: only the text is logged.
    }
    throw new ExpoRequestError(
      `expo_${path.split('/').pop()}_${response.status}: ${text.slice(0, 200)}`,
      response.status,
      answer,
    );
  }
}

/** The most projects one refused request is split into. */
const MAX_PROJECTS = 5;

/**
 * Expo takes one Expo project's tokens per request. A request that mixed
 * them (a token from another app, registered under someone's account) is
 * refused whole, naming each project's tokens (`PUSH_TOO_MANY_EXPERIENCE_IDS`):
 * the messages' indexes, a group per project; null for any other refusal.
 */
export function projectGroups(error: unknown, messages: readonly ExpoMessage[]): number[][] | null {
  if (!(error instanceof ExpoRequestError)) return null;
  const errors = (error.body as { errors?: unknown } | null)?.errors;
  const refusal = Array.isArray(errors)
    ? (errors as ({ code?: unknown; details?: unknown } | null)[]).find(
        (item) => item?.code === 'PUSH_TOO_MANY_EXPERIENCE_IDS',
      )
    : undefined;
  if (!refusal?.details || typeof refusal.details !== 'object') return null;
  const projectOf = new Map<string, string>();
  for (const [project, tokens] of Object.entries(refusal.details as Record<string, unknown>)) {
    if (!Array.isArray(tokens)) continue;
    for (const token of tokens) if (typeof token === 'string') projectOf.set(token, project);
  }
  const groups = new Map<string, number[]>();
  messages.forEach((message, index) => {
    const project = projectOf.get(message.to) ?? '';
    const group = groups.get(project);
    if (group) group.push(index);
    else groups.set(project, [index]);
  });
  return groups.size > 1 ? [...groups.values()].slice(0, MAX_PROJECTS) : null;
}

/** One request's tickets. Refused for mixing projects, each project's part goes on its own. */
async function sendChunk(
  env: Env,
  chunk: readonly ExpoMessage[],
  split = true,
): Promise<ExpoTicket[]> {
  try {
    const body = (await post(env, '/--/api/v2/push/send', chunk)) as { data?: unknown };
    const data = Array.isArray(body?.data) ? (body.data as ExpoTicket[]) : [];
    return chunk.map((_, index) => data[index] ?? { status: 'error', message: 'no_ticket' });
  } catch (error) {
    const groups = split ? projectGroups(error, chunk) : null;
    if (groups) {
      // A project past MAX_PROJECTS keeps its error ticket.
      const tickets: ExpoTicket[] = chunk.map(() => ({
        status: 'error',
        message: 'request_failed',
      }));
      for (const indexes of groups) {
        const part = await sendChunk(
          env,
          indexes.map((index) => chunk[index]),
          false,
        );
        indexes.forEach((index, at) => {
          tickets[index] = part[at];
        });
      }
      return tickets;
    }
    console.error('[notifications] expo send failed', error instanceof Error ? error.message : '');
    return chunk.map(() => ({ status: 'error', message: 'request_failed' }));
  }
}

/**
 * Sends the messages, 100 per request. Returns a ticket per message, in
 * order; a request that failed whole gives each of its messages an error
 * ticket, so the rest still go.
 */
export async function sendToExpo(env: Env, messages: ExpoMessage[]): Promise<ExpoTicket[]> {
  const tickets: ExpoTicket[] = [];
  for (let start = 0; start < messages.length; start += SEND_CHUNK) {
    tickets.push(...(await sendChunk(env, messages.slice(start, start + SEND_CHUNK))));
  }
  return tickets;
}

/** Receipts for tickets, 1000 per request; a ticket with none yet is left out. */
export async function receiptsFromExpo(
  env: Env,
  ids: string[],
): Promise<Record<string, ExpoReceipt>> {
  const receipts: Record<string, ExpoReceipt> = {};
  for (let start = 0; start < ids.length; start += RECEIPT_CHUNK) {
    const body = (await post(env, '/--/api/v2/push/getReceipts', {
      ids: ids.slice(start, start + RECEIPT_CHUNK),
    })) as { data?: unknown };
    if (body?.data && typeof body.data === 'object') {
      Object.assign(receipts, body.data as Record<string, ExpoReceipt>);
    }
  }
  return receipts;
}

/** Whether a ticket or receipt says the token no longer reaches a phone. */
export function isGoneToken(result: ExpoTicket | ExpoReceipt): boolean {
  return result.status === 'error' && result.details?.error === 'DeviceNotRegistered';
}
