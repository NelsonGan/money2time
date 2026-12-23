import React from 'react';
import { View } from 'react-native';

import { FaqList, Text } from '~/components/ui';
import { I18n } from '~/lib/i18n';

import { ACCOUNT_FAQ_KEYS, CLOUD_SYNC_FAQ_KEYS } from '../lib/faq';

/** Cloud Sync screen: tap a question to read its answer. One open at a time. */
export function CloudSyncFaq() {
  return (
    <FaqSection keys={CLOUD_SYNC_FAQ_KEYS} scope="cloud_sync.faq.items" testID="cloud-sync-faq" />
  );
}

/** The Sign in screen's questions: what an account is for, and what it is not. */
export function AccountFaq() {
  return <FaqSection keys={ACCOUNT_FAQ_KEYS} scope="settings.account_faq" testID="account-faq" />;
}

function FaqSection(props: { keys: readonly string[]; scope: string; testID: string }) {
  return (
    <View className="mt-6 gap-2.5" testID={props.testID}>
      <Text variant="label" tone="muted" className="px-1">
        {I18n.t('cloud_sync.faq.title')}
      </Text>
      <FaqList {...props} />
    </View>
  );
}
