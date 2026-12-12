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
    throw new Error(`expo_${path.split('/').pop()}_${response.status}: ${text.slice(0, 200)}`);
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
    const chunk = messages.slice(start, start + SEND_CHUNK);
    try {
      const body = (await post(env, '/--/api/v2/push/send', chunk)) as { data?: unknown };
      const data = Array.isArray(body?.data) ? (body.data as ExpoTicket[]) : [];
      chunk.forEach((_, index) => {
        tickets.push(data[index] ?? { status: 'error', message: 'no_ticket' });
      });
    } catch (error) {
      console.error('[notifications] expo send failed', error instanceof Error ? error.message : '');
      chunk.forEach(() => tickets.push({ status: 'error', message: 'request_failed' }));
    }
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
