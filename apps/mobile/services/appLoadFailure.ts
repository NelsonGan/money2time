import { AppState } from 'react-native';

import { addErrorStep, reportError } from '~/services/errorReporting';

/**
 * Reports a failed data load (`refreshAll`, the app's hard-failure path) to
 * error tracking, unless it failed in the background.
 *
 * A background launch (the auto-backup task, a notification) can find the
 * database unreadable for a while: "disk I/O error" from the pragmas, "Could
 * not open database" from the open itself (PostHog 01a1893c and 01a14b3a,
 * every one with the app in the background). AppContext retries the load the
 * moment the app comes to the front, which heals it, so nobody saw that
 * failure, and reporting it made a healed launch look like a broken one. It
 * leaves a step instead: if the retry in front fails too, that report is sent
 * as usual and shows the load had already failed in the background.
 */
export function reportAppLoadFailure(error: unknown): void {
  if (AppState.currentState === 'background') {
    addErrorStep('Data load failed in the background', {
      message: error instanceof Error ? error.message : String(error),
    });
    return;
  }
  reportError(error, { scope: 'app_load' });
}
