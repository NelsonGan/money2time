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
 * - later checks run when the app returns to the foreground, at most once per
 *   FOREGROUND_CHECK_INTERVAL_MS;
 * - a found update downloads in the background and runs at the next cold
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

const IS_DEVELOPMENT = typeof __DEV__ !== 'undefined' && __DEV__;

/** How long after the first render the first check waits. */
export const FIRST_CHECK_DELAY_MS = 15_000;
/** The least time between two checks started by coming back to the app. */
export const FOREGROUND_CHECK_INTERVAL_MS = 30 * 60_000;

const API_KEY = process.env.EXPO_PUBLIC_HOT_UPDATER_API_KEY?.trim() ?? '';

function report(error: unknown, context: Record<string, unknown> = {}): void {
  // Lazy, so PostHog (which reads this module's context) loads first.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { reportError } = require('./errorReporting') as typeof import('./errorReporting');
  reportError(error, { scope: 'ota_updates', ...context });
}

let launchResult: NotifyAppReadyResult | null = null;

function initHotUpdater(): HotUpdaterInstance | null {
  if (TurboModuleRegistry.get('HotUpdater') == null) return null;
  const { HotUpdater, insights } =
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    require('@hot-updater/react-native') as typeof import('@hot-updater/react-native');
  return HotUpdater.init({
    baseURL: OTA_BASE_URL,
    requestHeaders: API_KEY ? { 'x-api-key': API_KEY } : {},
    plugins: [insights()],
    onError: (error) => {
      // A failed check is retried at the next foreground; nothing to show.
      if (!IS_DEVELOPMENT) report(error, { stage: 'lifecycle' });
    },
    onNotifyAppReady: (result) => {
      launchResult = result;
      reportLaunch(result);
    },
  });
}

/** The app's HotUpdater instance; null without the native module. */
export const hotUpdater = initHotUpdater();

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
/** A forced update is staged and waits for the user to come back to the app. */
let reloadOnReturn = false;
let started = false;

async function checkAndStage(instance: HotUpdaterInstance): Promise<void> {
  nextCheckAt = Date.now() + FOREGROUND_CHECK_INTERVAL_MS;
  const channel = updateChannel(instance);
  // HotUpdater refuses to check another channel while the install is switched
  // to one (an App Store install that kept a TestFlight install's `beta`), so
  // the switch is undone first. That stages the built-in bundle, which the
  // check below replaces with the production update, if there is one.
  if (channel && instance.isChannelSwitched() && instance.getChannel() !== channel) {
    await instance.resetChannel();
  }
  const update = await instance.checkForUpdate({
    updateStrategy: OTA_UPDATE_STRATEGY,
    ...(channel ? { channel } : {}),
  });
  // null: nothing to do, or a failure onError already reported.
  if (!update) return;
  const staged = await update.updateBundle();
  if (!staged) {
    report(new Error('OTA update could not be prepared'), {
      stage: 'download',
      bundle_id: update.id,
    });
    return;
  }
  // Only a new bundle deployed with force update reloads early. HotUpdater marks
  // a rollback (a disabled bundle, back to an older or the built-in one) as
  // forced too, but a rollback waits for the next launch like any update: the
  // bundle being left already rendered, so nothing is urgent.
  if (update.status === 'UPDATE' && update.shouldForceUpdate) reloadOnReturn = true;
}

/** Starts a check unless one is running; never throws. */
export function checkForOtaUpdate(): Promise<void> {
  if (IS_DEVELOPMENT || !API_KEY || !hotUpdater) return Promise.resolve();
  checking ??= checkAndStage(hotUpdater)
    .catch((error: unknown) => report(error, { stage: 'check' }))
    .finally(() => {
      checking = null;
    });
  return checking;
}

let previousAppState: string | null = AppState.currentState ?? null;

function handleAppStateChange(next: AppStateStatus): void {
  const returned = previousAppState === 'background' && next === 'active';
  previousAppState = next;
  if (!returned) return;
  if (reloadOnReturn && hotUpdater) {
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
  // The first check, and the earliest one coming back to the app may start.
  // A check that ran since (from a foreground) pushes nextCheckAt on.
  nextCheckAt = Date.now() + FIRST_CHECK_DELAY_MS;
  setTimeout(() => {
    if (Date.now() >= nextCheckAt) void checkForOtaUpdate();
  }, FIRST_CHECK_DELAY_MS);
  AppState.addEventListener('change', handleAppStateChange);
}
