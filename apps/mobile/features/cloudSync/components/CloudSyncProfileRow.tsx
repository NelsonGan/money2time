import React from 'react';
import { View } from 'react-native';

import { SettingsRow, Text } from '~/components/ui';
import { I18n } from '~/lib/i18n';

import { CloudSyncStateIcon, useCloudSyncState } from './CloudSyncStateIcon';

/**
 * Cloud Sync on the Settings profile card, with the live sync state. Opens the
 * same screen as Settings > Data > Cloud Sync, which does its own sign-in and
 * Pro gating. No PRO tag here: the Settings tile carries it.
 */
export function CloudSyncProfileRow({ onPress }: { onPress: () => void }) {
  const state = useCloudSyncState();
  if (!state) return null;
  const { statusText, tone, tint } = state;
  return (
    <View className="border-t border-border/40">
      <SettingsRow
        leading={
          <View className="w-5 items-center">
            <CloudSyncStateIcon tone={tone} tint={tint} />
          </View>
        }
        label={I18n.t('cloud_sync.tile_label')}
        accessibilityValue={statusText ?? undefined}
        onPress={onPress}
      >
        {statusText ? (
          <Text variant="body" numberOfLines={1} className="max-w-[55%]" style={{ color: tint }}>
            {statusText}
          </Text>
        ) : null}
      </SettingsRow>
    </View>
  );
}
