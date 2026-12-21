/**
 * Web / test fallback: over-the-air updates exist only in the native app. The
 * real module is `otaUpdates.native.ts`.
 */

import { setOtaStatus } from './otaStatus';

setOtaStatus({ phase: 'unavailable' });

export const FIRST_CHECK_DELAY_MS = 15_000;
export const FOREGROUND_CHECK_INTERVAL_MS = 30 * 60_000;

export function getOtaContext(): Record<string, string> {
  return {};
}

export function getRunningOtaRelease(): null {
  return null;
}

export function restartToApplyOtaUpdate(): void {}

export function getLaunchResult(): null {
  return null;
}

export function checkForOtaUpdate(_options: { manual?: boolean } = {}): Promise<void> {
  return Promise.resolve();
}

export function startOtaUpdates(): void {}
