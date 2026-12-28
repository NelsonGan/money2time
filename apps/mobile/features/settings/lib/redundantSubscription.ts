import { Alert } from 'react-native';

import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { openStoreSubscriptions } from '~/utils/subscriptionSettings';

/**
 * Lifetime is a separate one-time product; an old subscription keeps renewing
 * until cancelled. Nudge the user to stop the double charge.
 */
export function promptToCancelRedundantSubscription() {
  Alert.alert(I18n.t('pro.lifetime_purchased_title'), I18n.t('pro.lifetime_purchased_body'), [
    {
      text: I18n.t('pro.cancel_subscription'),
      onPress: () => {
        void trackEvent(AnalyticsEvents.PRO_CANCEL_SUB_PROMPT_ACTIONED, { choice: 'cancel' });
        openStoreSubscriptions();
      },
    },
    {
      text: I18n.t('pro.not_now'),
      style: 'cancel',
      onPress: () =>
        void trackEvent(AnalyticsEvents.PRO_CANCEL_SUB_PROMPT_ACTIONED, { choice: 'not_now' }),
    },
  ]);
}
