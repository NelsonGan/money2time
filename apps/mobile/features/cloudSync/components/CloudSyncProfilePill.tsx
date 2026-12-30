import { ChevronRight } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { withColorAlpha } from '~/utils/color';
import { FONT } from '~/utils/fonts';

import { CloudSyncStateIcon, useCloudSyncState } from './CloudSyncStateIcon';

/** The statuses every sync passes through; the pill is wide enough for them unless it is off. */
const RESERVED_STATUSES = ['status_syncing', 'status_on'] as const;

/**
 * Cloud Sync's shortcut on the Settings profile card: a pill under the name
 * with the live sync state. Opens the same screen as Settings > Data > Cloud
 * Sync, which does its own sign-in and Pro gating. No PRO tag here: the
 * Settings tile carries it.
 */
export function CloudSyncProfilePill({ onPress }: { onPress: () => void }) {
  const state = useCloudSyncState();
  const colors = useThemeColors();
  if (!state) return null;

  const title = I18n.t('cloud_sync.tile_label');
  const { statusText, tint } = state;
  // Off is where the pill stays, so it fits its text; before that no status is known.
  const settledOff = state.tone === 'off' && statusText !== null;
  const background = withColorAlpha(tint, tint === colors.primary ? 0.1 : 0.12);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        statusText ? I18n.t('cloud_sync.profile_a11y_label', { status: statusText }) : title
      }
      accessibilityHint={I18n.t('cloud_sync.profile_a11y_hint')}
      accessibilityState={{ busy: state.tone === 'busy' }}
      testID="settings-profile-cloud-sync"
      hitSlop={6}
      onPress={() => {
        void triggerHaptic('selection');
        onPress();
      }}
      className="mt-2 flex-row items-center gap-1.5 self-start rounded-full py-1 pl-2.5 pr-1.5 active:opacity-70"
      style={{ backgroundColor: background, maxWidth: '100%' }}
    >
      <CloudSyncStateIcon tone={state.tone} tint={tint} />
      <View className="shrink">
        <PillLabel title={title} statusText={statusText} tint={tint} />
        {/* Takes no height, only the width of the longest everyday status, so
            the pill keeps its size as a launch goes from loading to synced. */}
        <View
          className="h-0 overflow-hidden"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {settledOff
            ? null
            : RESERVED_STATUSES.map((key) => (
                <PillLabel key={key} title={title} statusText={I18n.t(`cloud_sync.${key}`)} />
              ))}
        </View>
      </View>
      <ChevronRight size={14} color={colors.textMuted} />
    </Pressable>
  );
}

function PillLabel({
  title,
  statusText,
  tint,
}: {
  title: string;
  statusText: string | null;
  tint?: string;
}) {
  return (
    <Text variant="caption" numberOfLines={1} className="text-xs">
      <Text variant="caption" className="text-xs" style={{ fontFamily: FONT.bold }}>
        {title}
      </Text>
      {statusText ? (
        <Text variant="caption" className="text-xs" style={tint ? { color: tint } : undefined}>
          {` · ${statusText}`}
        </Text>
      ) : null}
    </Text>
  );
}
