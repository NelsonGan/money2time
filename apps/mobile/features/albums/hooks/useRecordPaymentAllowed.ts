import { FEATURE_FLAGS, useFeatureFlag } from '~/services/featureFlags';

import { sharedAlbumsAllowed } from '../lib/sharedAlbumsRollout';

/**
 * Whether Record a payment shows on a group's Balances: the
 * `album_record_payment` flag, read as a plain rollout (no
 * `$feature_flag_called`), on in a development build without flags. A
 * payment someone else recorded is read and counted either way.
 */
export function useRecordPaymentAllowed(): boolean {
  const flag = useFeatureFlag(FEATURE_FLAGS.albumRecordPayment, { sendEvent: false });
  return sharedAlbumsAllowed(flag, __DEV__);
}
