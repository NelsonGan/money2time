// Who sees the Assistant: the `assistant` feature flag in PostHog.

import { FEATURE_FLAGS, type FeatureFlagValue, useFeatureFlag } from '~/services/featureFlags';

import { isAssistantAvailable } from '../services/assistantApi';

/**
 * Whether the `assistant` flag lets this person see the Assistant. Only `true`
 * does: off, a variant string, or an unknown answer (flags not loaded yet,
 * PostHog unreachable or over quota) keeps it hidden everywhere, so someone
 * turned off never sees it, not even for a moment at launch. A development
 * build without flags (they load only with EXPO_PUBLIC_POSTHOG_DEV=1) counts
 * as on, so local work sees it; a loaded flag is obeyed there too.
 */
export function assistantAllowed(flag: FeatureFlagValue, isDev: boolean): boolean {
  if (flag !== undefined) return flag === true;
  return isDev;
}

/**
 * Whether the Assistant may show anywhere: the service is set up and the
 * `assistant` flag is on for this person. Every way in (the floating button,
 * the side rail's item, the Settings tile) and the Assistant's own pages ask
 * this. Read as a plain rollout, with no `$feature_flag_called`.
 */
export function useAssistantAllowed(): boolean {
  const flag = useFeatureFlag(FEATURE_FLAGS.assistant, { sendEvent: false });
  return assistantAllowed(flag, __DEV__) && isAssistantAvailable();
}
