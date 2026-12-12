// Push notifications, through the notifications Worker (apps/cloudflare/
// workers/notifications), reached over the NOTIFICATIONS service binding.
// This Worker holds the accounts, so it registers a signed-in phone's push
// token for its account and asks for the sends (src/albumPush.ts); the
// notifications Worker keeps the tokens, writes each phone's text in its
// language and sends through Expo.
//
//   PUT    /v1/push/device {token, platform, locale, topics, appUserId, appVersion}
//   DELETE /v1/push/device {token}

import type {
  NotificationsRpc,
  PushLine,
  PushRequest,
  PushValue,
} from '../../notifications/src/contract';
import type { Env } from './env';
import { json, readJson } from './http';
import { isValidAppUserId } from './revenuecat';

// The notifications Worker's own types (its src/contract.ts), so this
// Worker's calls fail its typecheck when that Worker changes them.
export type { NotificationsRpc, PushLine, PushRequest, PushValue };

const MAX_TOKEN_CHARS = 256;

/** PUT and DELETE /v1/push/device. */
export async function pushDeviceRoute(
  request: Request,
  env: Env,
  userId: string,
): Promise<Response> {
  const service = env.NOTIFICATIONS;
  const body = await readJson<{
    token: unknown;
    platform: unknown;
    locale: unknown;
    topics: unknown;
    appUserId: unknown;
    appVersion: unknown;
  }>(request);
  const token = typeof body?.token === 'string' ? body.token : '';
  if (!token || token.length > MAX_TOKEN_CHARS) return json({ error: 'bad_request' }, 400);
  if (!service) return json({ error: 'not_available' }, 503);
  if (request.method === 'DELETE') {
    await service.unregisterDevice(userId, token);
    return json({ ok: true });
  }
  const registered = await service.registerDevice({
    userId,
    token,
    platform: typeof body?.platform === 'string' ? body.platform : '',
    locale: typeof body?.locale === 'string' ? body.locale.slice(0, 20) : 'en',
    topics: Array.isArray(body?.topics)
      ? body.topics.filter((topic): topic is string => typeof topic === 'string').slice(0, 10)
      : [],
    installId: isValidAppUserId(body?.appUserId) ? body.appUserId : null,
    appVersion: typeof body?.appVersion === 'string' ? body.appVersion.slice(0, 20) : null,
  });
  return registered ? json({ ok: true }) : json({ error: 'bad_request' }, 400);
}

/** Runs a notifications Worker call that must never fail the request it rides on. */
export async function quietly(work: Promise<unknown> | undefined, what: string): Promise<void> {
  try {
    await work;
  } catch (error) {
    console.error('[cloud-sync] push', what, error instanceof Error ? error.message : 'unknown');
  }
}
