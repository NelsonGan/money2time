// Sending: each request names an account, a topic and what to say; every
// phone of the account that takes the topic gets it, written in its own
// language.

import { devicesFor, dropTokens, isUserId } from './devices';
import type { Env } from './env';
import { type ExpoMessage, isGoneToken, sendToExpo } from './expo';
import { isPushKey, type PushLine, type PushValue, renderBody, renderLine } from './messages';
import { isTopic, type Topic } from './topics';

/** One notification for one account. */
export interface PushRequest {
  userId: string;
  topic: Topic;
  /** The title: text as it is (a group's name), or one of the app's strings. */
  title: string | PushLine;
  /** The body, a line each. */
  lines: PushLine[];
  /** Handed to the app with a tap (`url`: the deep link it opens, whatever the topic). */
  data?: Record<string, string>;
  /** Notifications with the same thread are shown together (a group's). */
  threadId?: string;
}

export interface SendResult {
  /** Requests taken (well formed and under the account's rate). */
  accepted: number;
  /** Pushes Expo accepted. */
  sent: number;
}

/** The most requests one call takes. */
export const MAX_REQUESTS = 200;
const MAX_LINES = 6;
const MAX_TITLE = 100;
const MAX_DATA_VALUE = 200;
/** A notice still worth showing a day late (phone off); after that it is old news. */
const TTL_SECONDS = 24 * 60 * 60;

function isValue(value: unknown): value is PushValue {
  if (typeof value === 'string' || typeof value === 'number') return true;
  if (!value || typeof value !== 'object') return false;
  const object = value as Record<string, unknown>;
  if ('money' in object) {
    return typeof object.money === 'number' && typeof object.currency === 'string';
  }
  return 'text' in object && isPushKey(object.text);
}

function parseLine(value: unknown): PushLine | null {
  const line = value as { key?: unknown; values?: unknown } | null;
  if (!line || typeof line !== 'object' || !isPushKey(line.key)) return null;
  const values: Record<string, PushValue> = {};
  if (line.values && typeof line.values === 'object') {
    for (const [name, item] of Object.entries(line.values as Record<string, unknown>)) {
      if (/^\w{1,32}$/.test(name) && isValue(item)) values[name] = item;
    }
  }
  return { key: line.key, values };
}

/** A request as a caller sent it, checked; null when it is not one. */
export function parseRequest(input: unknown): PushRequest | null {
  const value = input as Partial<Record<keyof PushRequest, unknown>> | null;
  if (!value || typeof value !== 'object') return null;
  if (!isUserId(value.userId) || !isTopic(value.topic)) return null;
  const title =
    typeof value.title === 'string' ? value.title.slice(0, MAX_TITLE) : parseLine(value.title);
  if (title === null || !Array.isArray(value.lines)) return null;
  const lines = value.lines
    .slice(0, MAX_LINES)
    .map(parseLine)
    .filter((line): line is PushLine => line !== null);
  if (!lines.length) return null;
  const data: Record<string, string> = {};
  if (value.data && typeof value.data === 'object') {
    for (const [key, item] of Object.entries(value.data as Record<string, unknown>)) {
      if (/^\w{1,32}$/.test(key) && typeof item === 'string') {
        data[key] = item.slice(0, MAX_DATA_VALUE);
      }
    }
  }
  const threadId =
    typeof value.threadId === 'string' && /^[\w:.-]{1,100}$/.test(value.threadId)
      ? value.threadId
      : undefined;
  return { userId: value.userId, topic: value.topic, title, lines, data, threadId };
}

/** The pushes for the requests' phones, each in its phone's language. */
export function expoMessages(
  requests: readonly PushRequest[],
  devices: readonly { token: string; user_id: string; locale: string; topics: string }[],
): ExpoMessage[] {
  const messages: ExpoMessage[] = [];
  for (const request of requests) {
    for (const device of devices) {
      if (device.user_id !== request.userId) continue;
      if (!device.topics.split(',').includes(request.topic)) continue;
      const title =
        typeof request.title === 'string'
          ? request.title.replace(/\s+/g, ' ').trim()
          : renderLine(request.title, device.locale);
      const body = renderBody(request.lines, device.locale);
      if (!body) continue;
      messages.push({
        to: device.token,
        ...(title ? { title } : {}),
        body,
        data: request.data ?? {},
        sound: 'default',
        // The app makes an Android channel per topic, with the topic's id.
        channelId: request.topic,
        ...(request.threadId ? { threadId: request.threadId } : {}),
        priority: 'high',
        ttl: TTL_SECONDS,
      });
    }
  }
  return messages;
}

/**
 * Sends the requests to every phone of their accounts that takes their
 * topic. Requests past an account's rate are dropped. Expo's tickets are kept
 * for their receipts, and a token Expo says is gone is dropped at once.
 */
export async function sendPushes(
  env: Env,
  input: readonly unknown[],
  now = Date.now(),
): Promise<SendResult> {
  const parsed = input
    .slice(0, MAX_REQUESTS)
    .map(parseRequest)
    .filter((request): request is PushRequest => request !== null);
  const limiter = env.RECIPIENT_LIMITER;
  const allowed = await Promise.all(
    parsed.map(
      async (request) =>
        !limiter || (await limiter.limit({ key: `${request.userId}:${request.topic}` })).success,
    ),
  );
  const requests = parsed.filter((_, index) => allowed[index]);
  if (!requests.length) return { accepted: 0, sent: 0 };
  const topics = [...new Set(requests.map((request) => request.topic))];
  const devices = (
    await Promise.all(
      topics.map((topic) =>
        devicesFor(
          env,
          requests.filter((request) => request.topic === topic).map((request) => request.userId),
          topic,
        ),
      ),
    )
  ).flat();
  const messages = expoMessages(requests, devices);
  if (!messages.length) return { accepted: requests.length, sent: 0 };
  const tickets = await sendToExpo(env, messages);
  const kept: { id: string; token: string }[] = [];
  const gone: string[] = [];
  tickets.forEach((ticket, index) => {
    const token = messages[index].to;
    if (ticket.status === 'ok' && typeof ticket.id === 'string') kept.push({ id: ticket.id, token });
    else if (isGoneToken(ticket)) gone.push(token);
    else console.warn('[notifications] push refused', ticket.status === 'error' ? ticket.message : '');
  });
  const db = env.NOTIFICATIONS_DB;
  for (let start = 0; start < kept.length; start += 100) {
    await db.batch(
      kept
        .slice(start, start + 100)
        .map(({ id, token }) =>
          db
            .prepare(
              'INSERT INTO push_tickets (id, token, created_at) VALUES (?1, ?2, ?3) ON CONFLICT (id) DO NOTHING',
            )
            .bind(id, token, now),
        ),
    );
  }
  if (gone.length) await dropTokens(env, gone);
  return { accepted: requests.length, sent: kept.length };
}
