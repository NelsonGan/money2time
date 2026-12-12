import { sha256 } from 'js-sha256';

// The Workers reject a timestamp more than 5 minutes from their own clock, so
// a phone whose clock is wrong fails every signed request. A 401 carries the
// server's time in its Date header: when that is more than this from the time
// the app signs with, the clock was the reason, so later signatures use the
// server's time instead. Just under the Workers' window: a 401 from a phone
// closer than that failed for another reason and is not resent. (The header
// has 1 s resolution plus the round trip.) Phones only: a browser cannot read
// a cross-origin Date header the Workers do not expose.
const CLOCK_RESYNC_THRESHOLD_MS = 4 * 60 * 1000;

/** Server time minus the phone's, learned from a rejected request. */
let serverClockOffsetMs = 0;

/**
 * Shared-secret request signature for the Workers. When a signing key is
 * configured, sign `<timestamp>.<appUserId>` with HMAC-SHA256 and send it
 * alongside the request; the Worker recomputes and validates it (rejecting
 * stale or unsigned calls). Returns no headers when the key is unset so
 * preview/dev builds still work.
 */
export function signingHeaders(appUserId: string): Record<string, string> {
  const key = process.env.EXPO_PUBLIC_REQUEST_SIGNING_KEY?.trim();
  if (!key) return {};
  const timestamp = Math.round(Date.now() + serverClockOffsetMs).toString();
  const signature = sha256.hmac(key, `${timestamp}.${appUserId}`);
  return { 'X-Timestamp': timestamp, 'X-Signature': signature };
}

/**
 * Whether a response was a signature rejection caused by the phone's clock;
 * if so, later signatures follow the server's clock. A 401 for any other
 * reason (the time the app signs with is within the threshold) changes nothing.
 */
function adoptServerClock(response: Response): boolean {
  if (response.status !== 401) return false;
  const serverMs = Date.parse(response.headers?.get('Date') ?? '');
  if (!Number.isFinite(serverMs)) return false;
  const offsetMs = serverMs - Date.now();
  if (Math.abs(offsetMs - serverClockOffsetMs) < CLOCK_RESYNC_THRESHOLD_MS) return false;
  serverClockOffsetMs = offsetMs;
  return true;
}

/**
 * Sends a signed request, and sends it once more with a fresh signature when
 * the Worker rejected it because the phone's clock is off: either this 401
 * shows it, or a request running alongside learned the server's time while
 * this one was signed with the old one. `send` must build its headers with
 * `signingHeaders` each time it runs.
 */
export async function sendSigned(send: () => Promise<Response>): Promise<Response> {
  const signedWithOffsetMs = serverClockOffsetMs;
  const response = await send();
  if (response.status !== 401) return response;
  const learned = adoptServerClock(response);
  return learned || serverClockOffsetMs !== signedWithOffsetMs ? send() : response;
}

/** Test hook: forget the learned server clock. */
export function resetServerClockForTests(): void {
  serverClockOffsetMs = 0;
}
