// Ad conversions (README: Ad-conversions Worker), served at
// workers-ad-conversions.money2time.com:
//
//   POST /revenuecat   RevenueCat's webhook, authorized by the header value
//                      set in RevenueCat (secret REVENUECAT_WEBHOOK_AUTH)
//
// RevenueCat has no TikTok integration, so this Worker turns the event the app
// cannot see, a free trial converting to paid, into TikTok Events API app
// events (tiktok.ts decides which, and for whom); the app reports trial starts
// and purchases itself. Useful only once TikTok enables Events API app events
// for the ad account. It stores nothing: TikTok drops a repeated event_id,
// which is RevenueCat's event id, so a webhook RevenueCat retries is counted
// once. Logs carry the event type and the outcome, never a user id, an IP
// address or a price.

import { checkWebhookAuth } from './auth';
import { parseWebhook } from './revenuecat';
import { accessTokenFor, buildTikTokEvents, sendTikTokEvents, type TikTokEnv } from './tiktok';

export interface Env extends TikTokEnv {
  // The Authorization header value RevenueCat sends (its webhook settings).
  REVENUECAT_WEBHOOK_AUTH?: string;
}

// RevenueCat's webhook bodies are a few KB; anything far bigger is not one.
const MAX_BODY_BYTES = 64 * 1024;

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export async function handleRequest(
  request: Request,
  env: Env,
  fetcher: typeof fetch = fetch,
): Promise<Response> {
  const url = new URL(request.url);
  if (url.pathname !== '/revenuecat') return json({ error: 'not_found' }, 404);
  if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  const auth = await checkWebhookAuth(
    request.headers.get('Authorization'),
    env.REVENUECAT_WEBHOOK_AUTH,
  );
  // 503 and 401 both make RevenueCat retry, which is right: once the secret
  // is set or fixed, the retried deliveries go through.
  if (auth === 'not_configured') return json({ error: 'not_configured' }, 503);
  if (auth === 'unauthorized') return json({ error: 'unauthorized' }, 401);

  const declared = Number(request.headers.get('Content-Length') ?? 0);
  if (declared > MAX_BODY_BYTES) return json({ error: 'too_large' }, 413);
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) return json({ error: 'too_large' }, 413);

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return json({ error: 'invalid_json' }, 400);
  }
  const event = parseWebhook(body);
  if (!event) return json({ error: 'invalid_event' }, 400);

  const plan = await buildTikTokEvents(event, env);
  if (plan.kind === 'skip') {
    console.log(JSON.stringify({ type: event.type, outcome: 'skipped', reason: plan.reason }));
    // 200: RevenueCat must not retry an event we chose not to send.
    return json({ ok: true, sent: 0, skipped: plan.reason });
  }

  const accessToken = accessTokenFor(plan.platform, env);
  if (!accessToken) {
    console.log(JSON.stringify({ type: event.type, outcome: 'not_configured' }));
    // RevenueCat retries, so events that arrive before the token is set are
    // not lost if it is set within about 2.5 hours.
    return json({ error: 'not_configured' }, 503);
  }
  const result = await sendTikTokEvents(plan, accessToken, fetcher);
  console.log(
    JSON.stringify({
      type: event.type,
      events: plan.events.map((e) => e.event),
      test: plan.testEventCode !== null,
      outcome: result.ok ? 'sent' : result.retryable ? 'failed' : 'upstream_rejected',
      ...(result.ok ? {} : { status: result.status, code: result.code }),
    }),
  );
  if (!result.ok && result.retryable) {
    // A 502 makes RevenueCat retry later (5 times, over about 2.5 hours), and
    // TikTok drops the copies of anything that did arrive by event_id.
    return json({ error: 'upstream' }, 502);
  }
  if (!result.ok) {
    // TikTok refused the request itself (a 4xxxx code: parameters, token or
    // permission). Retrying would fail the same way, so it is acknowledged and
    // logged as `upstream_rejected` to fix at the source.
    return json({ ok: false, sent: 0, error: 'upstream_rejected', code: result.code });
  }
  return json({ ok: true, sent: plan.events.length });
}

export default {
  fetch(request: Request, env: Env): Promise<Response> {
    return handleRequest(request, env);
  },
};
