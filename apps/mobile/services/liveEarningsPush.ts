import AsyncStorage from '@react-native-async-storage/async-storage';

import type { LiveEarningsSession } from '~/features/widgets/lib/liveEarnings';
import { sendSigned, signingHeaders } from '~/services/requestSigning';

/**
 * Registers a running live-earnings session with the push Worker, so the card's
 * amount keeps moving while the phone is locked.
 *
 * This is the whole reason the figure can tick. ActivityKit repaints only the
 * card's time-derived views on its own, and an app on the Lock Screen is
 * suspended and cannot run code, so the only thing left that can move the money
 * string is an ActivityKit push. The Worker holds (start, end, rate, symbol) and
 * pushes the current figure once a minute for the life of the session.
 *
 * Worth being clear about what this is not: an ActivityKit push shows no
 * banner, makes no sound, never reaches Notification Center, and does not need
 * notification permission - Live Activity delivery is independent of an app's
 * notification settings. Nothing here asks the user for anything.
 *
 * Every call is best-effort and swallows its own failures. A session whose
 * registration fails is not broken, it is merely back to being refreshed on
 * foreground, which is where the feature was before any of this existed.
 */

/** How long a register/unregister may take before we stop waiting on it. */
const REQUEST_TIMEOUT_MS = 8000;

/**
 * The token this process last registered, so an unregister has something to
 * name and - more to the point - so it can tell "nothing to clear" from "clear
 * whatever is there".
 *
 * Without it the refresh path fires an unregister on every single foreground
 * transition for every user, including the overwhelming majority who have never
 * started a session. That is a request per app switch, forever, to say nothing.
 */
let registeredToken: string | null = null;

/**
 * Where the armed schedule's push-to-start token is remembered, and why it is
 * on disk rather than in a module variable like the one above.
 *
 * A schedule outlives the process that armed it - it is the one thing here
 * that survives the app being closed for a week - so "is anything armed?" has
 * to survive a relaunch too. Two things follow from having the answer locally:
 *
 *  - the overwhelming majority of users, who never turn auto-start on, never
 *    send a request to say so. Without this, every foreground of every install
 *    would POST a clear for a row that has never existed.
 *  - a clear can always name its token, even when the OS has stopped offering
 *    one - which is exactly what switching Live Activities off does, and one
 *    of the moments a schedule most needs disarming. Clearing by account
 *    instead would reach across and disarm the user's other phone.
 */
const SCHEDULE_TOKEN_KEY = 'm2t.live_earnings.schedule_token';

async function rememberScheduleToken(token: string | null): Promise<void> {
  try {
    if (token) await AsyncStorage.setItem(SCHEDULE_TOKEN_KEY, token);
    else await AsyncStorage.removeItem(SCHEDULE_TOKEN_KEY);
  } catch {
    // Storage is best-effort like everything else here. The cost of losing it
    // is a stale row the Worker sweeps on its own once the app stops
    // confirming it.
  }
}

async function armedScheduleToken(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(SCHEDULE_TOKEN_KEY);
  } catch {
    return null;
  }
}

function baseUrl(): string | null {
  const raw = process.env.EXPO_PUBLIC_MONEY2TIME_WORKERS_LIVE_EARNINGS?.trim();
  return raw ? raw.replace(/\/+$/, '') : null;
}

/**
 * Which APNs gateway minted the token. A token from a development build is
 * rejected outright by the production gateway and vice versa, and only the app
 * knows which kind of build it is - so it says, rather than leaving the Worker
 * to guess or to try both.
 */
function apnsEnvironment(): 'sandbox' | 'production' {
  return __DEV__ ? 'sandbox' : 'production';
}

/**
 * What was last acknowledged, so a foreground that would send the very same
 * body again sends nothing. The Worker upserts either way; the repeat only
 * cost a request (and its connection) on every app switch. Each is confirmed
 * again after a while regardless: the Worker drops a schedule nobody has
 * confirmed in 45 days, and a session row is cheap to refresh.
 */
const SCHEDULE_SENT_KEY = 'm2t.live_earnings.schedule_sent';
const SCHEDULE_RECONFIRM_MS = 24 * 60 * 60 * 1000;
const REGISTER_RECONFIRM_MS = 30 * 60 * 1000;
let registerSent: { key: string; at: number } | null = null;
/**
 * Bumped by every register and unregister (and schedule and clear), so a
 * request that finishes after a later call changed things does not record
 * itself as the last thing sent.
 */
let registerRevision = 0;
let scheduleRevision = 0;

async function readScheduleSent(): Promise<{ key: string; at: number } | null> {
  try {
    const raw = await AsyncStorage.getItem(SCHEDULE_SENT_KEY);
    const parsed = raw ? (JSON.parse(raw) as { key?: unknown; at?: unknown }) : null;
    return parsed && typeof parsed.key === 'string' && typeof parsed.at === 'number'
      ? { key: parsed.key, at: parsed.at }
      : null;
  } catch {
    return null;
  }
}

async function writeScheduleSent(sent: { key: string; at: number } | null): Promise<void> {
  try {
    if (sent) await AsyncStorage.setItem(SCHEDULE_SENT_KEY, JSON.stringify(sent));
    else await AsyncStorage.removeItem(SCHEDULE_SENT_KEY);
  } catch {
    // Best effort: without it the next foreground simply sends again.
  }
}

/** True when the Worker accepted the request. */
async function post(
  path: string,
  appUserId: string,
  body: Record<string, unknown>,
): Promise<boolean> {
  const url = baseUrl();
  if (!url) return false;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await sendSigned(() =>
      fetch(`${url}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...signingHeaders(appUserId) },
        body: JSON.stringify({ appUserId, ...body }),
        signal: controller.signal,
      }),
    );
    // Being best-effort is right in production and awful while developing: a
    // rejected registration is invisible from the app, and the only symptom is
    // a card that never ticks. (That is not hypothetical - the first cut of the
    // Worker rejected every real push token as too long, and this is what it
    // would have taken to notice.)
    if (__DEV__ && !response.ok) {
      console.warn(
        `live-earnings push ${path} rejected: ${response.status} ${await response.text()}`,
      );
    }
    return response.ok;
  } catch {
    // Offline, Worker down, request aborted. The card keeps whatever figure it
    // has and the next foreground both refreshes it and re-registers.
    return false;
  } finally {
    clearTimeout(timer);
  }
}

export interface RegisterLiveEarningsPushArgs {
  appUserId: string;
  pushToken: string;
  session: LiveEarningsSession;
  currencySymbol: string;
}

/**
 * Idempotent: the Worker upserts on the push token, so calling this on every
 * foreground transition is how a rotated token gets picked up without any extra
 * bookkeeping on this side.
 *
 * In practice that transition is also where the FIRST registration happens.
 * ActivityKit mints the token per activity and asynchronously, so it does not
 * exist when `Activity.request()` returns - which is why the caller reads it
 * back from the running activity rather than taking it from the start result.
 */
export async function registerLiveEarningsPush({
  appUserId,
  pushToken,
  session,
  currencySymbol,
}: RegisterLiveEarningsPushArgs): Promise<void> {
  if (!appUserId || !pushToken) return;
  registeredToken = pushToken;
  const body = {
    pushToken,
    environment: apnsEnvironment(),
    startedAt: session.startedAt,
    endsAt: session.endsAt,
    hourlyRate: session.hourlyRate,
    currencySymbol,
  };
  const key = JSON.stringify([appUserId, body]);
  const now = Date.now();
  if (registerSent?.key === key && now - registerSent.at < REGISTER_RECONFIRM_MS) return;
  const revision = ++registerRevision;
  const accepted = await post('/live-earnings/register', appUserId, body);
  if (accepted && revision === registerRevision) registerSent = { key, at: now };
}

/**
 * Stops the pushes. Called when the user stops the clock, when the app finds a
 * session that has run out, and when it finds no activity at all.
 *
 * Skips the request entirely when there is nothing this process registered and
 * no token was named: that is the common case on every foreground transition,
 * and there is nothing on the server to clear. It is safe to skip because the
 * Worker heals itself from both ends - it reaps a row once the session's end
 * has passed, and it drops a token the moment APNs reports it dead, which is
 * exactly what a card the user swiped away produces.
 */
export async function unregisterLiveEarningsPush(
  appUserId: string,
  pushToken?: string,
): Promise<void> {
  if (!appUserId) return;
  const token = pushToken ?? registeredToken;
  if (!token) return;
  registeredToken = null;
  registerSent = null;
  registerRevision += 1;
  await post('/live-earnings/unregister', appUserId, { pushToken: token });
}

export interface LiveEarningsScheduleRegistration {
  pushToStartToken: string;
  timeZone: string;
  /** Weekdays the shift starts on, 0 = Sunday. */
  days: number[];
  hour: number;
  minute: number;
  durationMinutes: number;
  hourlyRate: number;
  currencySymbol: string;
  titleText: string;
  rateText: string;
  endsText: string;
  totalText: string;
  refreshText: string;
  /** The formatted zero the card opens at, e.g. "RM0.00". */
  zeroText: string;
  alertTitle: string;
  alertBody: string;
  accentLightHex: number;
  accentDarkHex: number;
}

/**
 * Arms the shift schedule on the server, so the card appears at the start of
 * the shift with nothing tapped and the app not running.
 *
 * Everything the card will show is sent prerendered, for the same reason the
 * update path sends a formatted amount: the Worker has no i18n catalog and no
 * idea what currency the user reports in. A scheduled shift is fixed in
 * advance - same time, same length, same rate - so there is nothing left to
 * format when the push goes out.
 *
 * Idempotent and called on every foreground, which is what refreshes that copy
 * after a change of wage, currency, language or theme, repairs a registration
 * that failed while offline, and picks up a rotated push-to-start token.
 */
export async function registerLiveEarningsSchedule(
  appUserId: string,
  registration: LiveEarningsScheduleRegistration,
): Promise<void> {
  if (!appUserId || !registration.pushToStartToken) return;
  // Claimed before any await, so a clear that starts meanwhile wins.
  const revision = ++scheduleRevision;
  await rememberScheduleToken(registration.pushToStartToken);
  const body = { ...registration, environment: apnsEnvironment() };
  const key = JSON.stringify([appUserId, body]);
  const now = Date.now();
  const sent = await readScheduleSent();
  if (revision !== scheduleRevision) return;
  if (sent?.key === key && now - sent.at < SCHEDULE_RECONFIRM_MS) return;
  const accepted = await post('/live-earnings/schedule', appUserId, body);
  if (accepted && revision === scheduleRevision) await writeScheduleSent({ key, at: now });
}

/**
 * Disarms it: auto-start switched off, days all deselected, Live Activities
 * turned off in iOS Settings, or the wage cleared.
 *
 * Named by token, never by account alone. A schedule is per device - two
 * phones are two rows and two independent settings - so clearing the account's
 * would disarm a phone whose owner never asked for it. With no token to name,
 * this device has nothing registered to clear, and a row left behind by a
 * token iOS has since rotated is dropped by APNs reporting it dead or by the
 * Worker's own sweep of schedules the app has stopped confirming.
 */
export async function unregisterLiveEarningsSchedule(
  appUserId: string,
  pushToStartToken?: string,
): Promise<void> {
  if (!appUserId) return;
  // The remembered token decides whether there is anything to clear at all,
  // whichever token the caller offers: nothing armed means nothing to say, and
  // this runs on every foreground for every user who has auto-start off.
  scheduleRevision += 1;
  const armed = await armedScheduleToken();
  if (!armed) return;
  await rememberScheduleToken(null);
  await writeScheduleSent(null);
  await post('/live-earnings/schedule/clear', appUserId, {
    pushToStartToken: pushToStartToken ?? armed,
  });
}
