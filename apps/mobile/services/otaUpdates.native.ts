/**
 * Over-the-air JavaScript updates through HotUpdater, from our own Cloudflare
 * Worker (README: OTA updates).
 *
 * Launch never waits for an update. HotUpdater's native loader starts the
 * built-in bundle or the last one that rendered, and a newly installed bundle
 * starts as a candidate: if that launch fails before its first render, the
 * next launch returns to the previous bundle by itself (automatic rollback).
 * This module only looks for updates in the background:
 *
 * - the first check waits until the app has been up a while
 *   (FIRST_CHECK_DELAY_MS), so it never competes with startup;
 * - later checks run on return to the foreground, plus one early retry
 *   for a check or download the network interrupted. Checks and downloads
 *   start only while active;
 * - a found update downloads without blocking and runs at the next cold
 *   start. Only a bundle deployed with force update reloads sooner, and then
 *   only when the user comes back to the app, never in the middle of a task.
 *
 * A TestFlight install follows the `beta` channel, which CI deploys every app
 * merge to an hour before production (README: OTA updates). TestFlight and the
 * App Store install the same binary, built on `production`, so the channel is
 * chosen at each check (`updateChannel`) rather than when the app is built.
 *
 * `HotUpdater.init` has to run at module scope, before the first render: it
 * receives the native launch result (applied, recovered) and connects the
 * native crash-recovery check. index.ts imports this module first.
 *
 * The SDK is loaded only when its native module is in the binary. Every store
 * build has it, but a development client built before HotUpdater replaced
 * expo-updates does not, and the SDK's import alone would throw there
 * (`TurboModuleRegistry.getEnforcing`); such a client runs without OTA until it
 * is rebuilt.
 */

import type { HotUpdaterInstance, NotifyAppReadyResult } from '@hot-updater/react-native';
import { AppState, type AppStateStatus, TurboModuleRegistry } from 'react-native';

import {
  OTA_BASE_URL,
  OTA_BETA_CHANNEL,
  OTA_PRODUCTION_CHANNEL,
  OTA_UPDATE_STRATEGY,
} from '~/constants/ota';
import { getInstallSourceModule } from '~/modules/install-source';

import { type OtaStatus, setOtaStatus } from './otaStatus';

const IS_DEVELOPMENT = typeof __DEV__ !== 'undefined' && __DEV__;

/** How long after the first render the first check waits. */
export const FIRST_CHECK_DELAY_MS = 15_000;
/** Usual interval for foreground checks, except for one network retry. */
export const FOREGROUND_CHECK_INTERVAL_MS = 30 * 60_000;
const NETWORK_RETRY_MS = 30_000;
/**
 * How long one request may take. HotUpdater's default of 5 seconds gave up on
 * slow mobile connections. Only a check from the Version page shows the wait.
 */
const REQUEST_TIMEOUT_MS = 15_000;

const API_KEY = process.env.EXPO_PUBLIC_HOT_UPDATER_API_KEY?.trim() ?? '';

function report(error: unknown, context: Record<string, unknown> = {}): void {
  // Lazy, so PostHog (which reads this module's context) loads first.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { reportError } = require('./errorReporting') as typeof import('./errorReporting');
  reportError(error, { scope: 'ota_updates', ...context });
}

let launchResult: NotifyAppReadyResult | null = null;

// A failed check is retried at the next foreground; the Version page shows it.
function reportLifecycleError(error: unknown): void {
  if (!IS_DEVELOPMENT) report(error, { stage: 'lifecycle' });
}

/**
 * Whether a request failed without an answer from the server: offline, cut off
 * as the user left, or timed out. HotUpdater gives these no code, only the
 * messages it matches itself (`updateError.ts`): its own timeout, and what
 * Expo's fetch (iOS, with a translated reason) and XMLHttpRequest (Android)
 * reject with. An HTTP error is an answer. A connection lost partway through
 * the answer on iOS has only a translated message, so it is not matched.
 */
function isNetworkFailure(error: unknown): boolean {
  return (
    error instanceof Error &&
    /^(Request timed out$|fetch failed:|Network request (failed|timed out)$)/.test(error.message)
  );
}

function initHotUpdater(): HotUpdaterInstance | null {
  if (TurboModuleRegistry.get('HotUpdater') == null) return null;
  const { HotUpdater, insights } =
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    require('@hot-updater/react-native') as typeof import('@hot-updater/react-native');
  return HotUpdater.init({
    baseURL: OTA_BASE_URL,
    requestHeaders: API_KEY ? { 'x-api-key': API_KEY } : {},
    requestTimeout: REQUEST_TIMEOUT_MS,
    plugins: [insights()],
    onError: reportLifecycleError,
    onNotifyAppReady: (result) => {
      launchResult = result;
      reportLaunch(result);
    },
  });
}

/** The app's HotUpdater instance; null without the native module. */
export const hotUpdater = initHotUpdater();

// Checks never run in these builds (checkForOtaUpdate), so say so up front.
if (IS_DEVELOPMENT || !hotUpdater || !API_KEY) setOtaStatus({ phase: 'unavailable' });

/**
 * What this launch runs, read once at startup: a download staged later in the
 * session changes `getBundleId()`, but not the code that is running.
 */
const runningBundle = (() => {
  try {
    if (!hotUpdater) return { bundleId: null, release: null, channel: null };
    return {
      bundleId: hotUpdater.getBundleId(),
      release: hotUpdater.getReleaseLabel(),
      channel: hotUpdater.getChannel(),
    };
  } catch {
    return { bundleId: null, release: null, channel: null };
  }
})();

/**
 * Super properties for PostHog (services/posthog.native.ts), so every event
 * and exception names the bundle it came from. `ota_bundle_id` is the
 * built-in bundle's id until an OTA has been applied; `ota_release` is the
 * release label (`v12` in `hot-updater bundle list`), or `builtin`.
 */
export function getOtaContext(): Record<string, string> {
  if (!hotUpdater) return {};
  const context: Record<string, string> = {
    ota_release: runningBundle.release === null ? 'builtin' : `v${runningBundle.release}`,
  };
  if (runningBundle.bundleId) context.ota_bundle_id = runningBundle.bundleId;
  if (runningBundle.channel) context.ota_channel = runningBundle.channel;
  return context;
}

/**
 * The OTA release this launch runs (`v12` in `hot-updater bundle list` is 12),
 * or null on the built-in bundle. Settings shows it next to the app version.
 */
export function getRunningOtaRelease(): number | null {
  return runningBundle.release;
}

/**
 * Restarts into the bundle a download staged, when the user asks for it on
 * the Version page. Never called on its own: that waits for the next launch.
 */
export function restartToApplyOtaUpdate(): void {
  if (!hotUpdater || !staged) return;
  hotUpdater.reload().catch((error: unknown) => report(error, { stage: 'reload' }));
}

/** The launch result HotUpdater reported for this launch, once it has. */
export function getLaunchResult(): NotifyAppReadyResult | null {
  return launchResult;
}

function reportLaunch(result: NotifyAppReadyResult): void {
  if (result.status === 'UNCHANGED') return;
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { AnalyticsEvents, trackEvent } = require('./analytics') as typeof import('./analytics');
  // Release ids, the ones `hot-updater bundle list` shows and `getBundleId()`
  // (the `ota_bundle_id` super property) returns; the artifact ids behind them
  // only when a side has no release (the built-in bundle).
  const properties = {
    from_bundle_id: result.fromReleaseId ?? result.fromBundleId,
    to_bundle_id: result.toReleaseId ?? result.toBundleId,
  };
  if (result.status === 'UPDATE_APPLIED') {
    void trackEvent(AnalyticsEvents.OTA_UPDATE_APPLIED, properties);
  } else {
    void trackEvent(AnalyticsEvents.OTA_UPDATE_RECOVERED, properties);
    // A bundle that crashed before its first render: also an error, so it is
    // seen next to the crash it caused.
    report(new Error(`OTA bundle ${properties.from_bundle_id} failed to launch; recovered`), {
      stage: 'recovered',
      ...properties,
    });
  }
}

/**
 * The channel to check: `beta` in a TestFlight install, `production` in any
 * other store install. Always named, never left to HotUpdater's saved choice:
 * the App Store version installed over a TestFlight one of the same build
 * keeps that install's data, and with it the switch to `beta`, which
 * `checkAndStage` undoes. A build made on another channel (a local test build,
 * README: OTA updates) keeps its own. Android has no TestFlight check (it
 * cannot tell a Play testing track from production), so it always checks
 * `production`.
 */
export function updateChannel(instance: HotUpdaterInstance): string | undefined {
  if (instance.getDefaultChannel() !== OTA_PRODUCTION_CHANNEL) return undefined;
  let testFlight = false;
  try {
    testFlight = getInstallSourceModule()?.isTestFlight() ?? false;
  } catch (error) {
    report(error, { stage: 'channel' });
  }
  return testFlight ? OTA_BETA_CHANNEL : OTA_PRODUCTION_CHANNEL;
}

let checking: Promise<void> | null = null;
/** No check starts before this: startOtaUpdates() sets it to the first check. */
let nextCheckAt = Number.POSITIVE_INFINITY;
/**
 * What the next check retries. A failed check and a failed download each get
 * one early retry, so a cycle makes at most two.
 */
type Retry = 'check' | 'download' | null;
let nextRetry: Retry = null;
let checkTimer: ReturnType<typeof setTimeout> | null = null;
/** A forced update is staged and waits for the user to come back to the app. */
let reloadOnReturn = false;
/**
 * Whether this session downloaded a newer bundle, which a restart would run.
 * It outlives a later check that finds nothing or fails: that bundle is still
 * staged.
 */
let staged = false;

/** Where the Version page rests between checks. */
function showSettled(phase: 'idle' | 'up_to_date' | 'failed'): void {
  const status: OtaStatus = staged ? { phase: 'ready' } : { phase };
  setOtaStatus(status);
}
let started = false;

// iOS can suspend the app between the catalog request and the download.
// Recheck on return rather than keeping a stale selection or spending the
// normal half-hour interval on a transfer we never started.
function deferIfInactive(retry: Retry): boolean {
  if (AppState.currentState === 'active') return false;
  nextCheckAt = 0;
  nextRetry = retry;
  showSettled('idle');
  return true;
}

// The timer measures elapsed time. A wall-clock change must not swallow
// the check. If inactive when it fires, the check stays due on return.
function scheduleCheck(delay: number): void {
  nextCheckAt = Date.now() + delay;
  checkTimer = setTimeout(() => {
    checkTimer = null;
    nextCheckAt = 0;
    void checkForOtaUpdate();
  }, delay);
}

function scheduleNetworkRetry(retry: Retry): void {
  nextRetry = retry;
  scheduleCheck(NETWORK_RETRY_MS);
}

async function checkAndStage(instance: HotUpdaterInstance, retry: Retry): Promise<void> {
  nextCheckAt = Date.now() + FOREGROUND_CHECK_INTERVAL_MS;
  // A staged update stays on the page while the next check runs.
  if (!staged) setOtaStatus({ phase: 'checking' });
  const channel = updateChannel(instance);
  // HotUpdater refuses to check another channel while the install is switched
  // to one (an App Store install that kept a TestFlight install's `beta`), so
  // the switch is undone first. That stages the built-in bundle, which the
  // check below replaces with the production update, if there is one.
  if (channel && instance.isChannelSwitched() && instance.getChannel() !== channel) {
    // A successful reset drops whatever was staged.
    if (await instance.resetChannel()) {
      staged = false;
      reloadOnReturn = false;
      setOtaStatus({ phase: 'checking' });
    }
    if (deferIfInactive(retry)) return;
  }
  let checkFailed = false;
  let retryCheck = false;
  const update = await instance.checkForUpdate({
    updateStrategy: OTA_UPDATE_STRATEGY,
    ...(channel ? { channel } : {}),
    onError: (error) => {
      checkFailed = true;
      // Phones lose their connection all the time, so the first failure is
      // only retried. One that fails again is reported, which keeps an update
      // server nobody can reach visible.
      retryCheck = retry === null && isNetworkFailure(error);
      if (!retryCheck) reportLifecycleError(error);
    },
  });
  // null: nothing to do, or a failure onError already handled.
  if (deferIfInactive(retryCheck ? 'check' : retry)) return;
  if (!update) {
    showSettled(checkFailed ? 'failed' : 'up_to_date');
    if (retryCheck) scheduleNetworkRetry('check');
    return;
  }
  // What the Version page shows for this one. A rollback (a disabled bundle,
  // back to an older or the built-in one) stages quietly for the next launch,
  // and so does a newer Release of a bundle already selected
  // (`ADOPT_RELEASE`): it downloads nothing, and when that bundle is the one
  // running there is nothing new to restart into.
  const isRollback = update.status === 'ROLLBACK';
  const adopts = update.transitionKind === 'ADOPT_RELEASE';
  const showsDownload = !isRollback && !adopts;
  // Whole percents, so the Version page redraws at most a hundred times.
  const stopProgress = showsDownload
    ? instance.addListener('onProgress', ({ progress }) => {
        setOtaStatus({ phase: 'downloading', progress: Math.floor(progress * 100) / 100 });
      })
    : () => {};
  if (showsDownload) setOtaStatus({ phase: 'downloading', progress: 0 });
  let didStage: boolean;
  try {
    didStage = await update.updateBundle();
  } catch (error) {
    // Native keeps any bundle staged earlier, so the page goes back to it.
    showSettled('failed');
    // The SDK also uses DOWNLOAD_FAILED for storage and protocol errors.
    // Only its native network classification, or the request for the download
    // links going unanswered, earns a single early retry.
    const info = (error as { userInfo?: { stage?: string; reason?: string } } | null)?.userInfo;
    const interrupted =
      (info?.stage === 'download' && info.reason === 'network') || isNetworkFailure(error);
    if (retry !== 'download' && interrupted) {
      scheduleNetworkRetry('download');
    }
    report(error, { stage: 'download', bundle_id: update.id });
    return;
  } finally {
    stopProgress();
  }
  if (!didStage) {
    showSettled('failed');
    report(new Error('OTA update could not be prepared'), {
      stage: 'download',
      bundle_id: update.id,
    });
    return;
  }
  if (isRollback) {
    // It replaced anything staged before, and waits for the next launch.
    staged = false;
    reloadOnReturn = false;
  } else if (!adopts) {
    staged = true;
  }
  // A newer Release of the staged bundle leaves it staged; of the running
  // one, there is still nothing new to restart into.
  showSettled('up_to_date');
  // Only a new bundle deployed with force update reloads early. HotUpdater marks
  // a rollback as forced too, but a rollback waits for the next launch like any
  // update: the bundle being left already rendered, so nothing is urgent.
  if (!isRollback && !adopts && update.shouldForceUpdate) reloadOnReturn = true;
}

/**
 * Starts a check unless one is running; never throws. `manual` is a tap on
 * the Version page: it gets its own early retry rather than using up one an
 * interrupted check or download is waiting on.
 */
export function checkForOtaUpdate({ manual = false }: { manual?: boolean } = {}): Promise<void> {
  if (checking) return checking;
  if (IS_DEVELOPMENT || !API_KEY || !hotUpdater || AppState.currentState !== 'active') {
    return Promise.resolve();
  }
  if (checkTimer !== null) clearTimeout(checkTimer);
  checkTimer = null;
  const retry = manual ? null : nextRetry;
  nextRetry = null;
  checking = checkAndStage(hotUpdater, retry)
    .catch((error: unknown) => {
      showSettled('failed');
      report(error, { stage: 'check' });
    })
    .finally(() => {
      checking = null;
    });
  return checking;
}

let wasBackgrounded = AppState.currentState === 'background';

function handleAppStateChange(next: AppStateStatus): void {
  if (next === 'background') wasBackgrounded = true;
  if (next !== 'active') return;
  // iOS can pass through inactive on its way back from the background.
  const returned = wasBackgrounded;
  wasBackgrounded = false;
  if (returned && reloadOnReturn && hotUpdater) {
    reloadOnReturn = false;
    hotUpdater.reload().catch((error: unknown) => report(error, { stage: 'reload' }));
    return;
  }
  if (Date.now() >= nextCheckAt) void checkForOtaUpdate();
}

/**
 * Begins background checks; App calls it once after its first render.
 * Development builds load JavaScript from Metro and never check.
 */
export function startOtaUpdates(): void {
  if (started || IS_DEVELOPMENT || !hotUpdater) return;
  started = true;
  if (!API_KEY) {
    report(new Error('EXPO_PUBLIC_HOT_UPDATER_API_KEY is missing; OTA updates are off'), {
      stage: 'config',
    });
    return;
  }
  scheduleCheck(FIRST_CHECK_DELAY_MS);
  AppState.addEventListener('change', handleAppStateChange);
}
