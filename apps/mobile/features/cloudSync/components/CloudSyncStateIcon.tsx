import { Check, Cloud, CloudOff, RefreshCw } from 'lucide-react-native';
import React from 'react';
import { View } from 'react-native';

import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';

import { useCloudSync, useCloudSyncEnabled } from '../CloudSyncContext';
import { profileSyncState, type ProfileSyncTone } from '../lib/profileStatus';
import { Spinning } from './SyncStatusView';

export interface CloudSyncStateView {
  tone: ProfileSyncTone;
  /** The short status after "Cloud Sync" ("Synced", "Off"), or null for none. */
  statusText: string | null;
  /** Green when synced, the accent while busy or waiting, muted otherwise. */
  tint: string;
}

/** The live Cloud Sync state for a status pill or row; null in a build without Cloud Sync. */
export function useCloudSyncState(): CloudSyncStateView | null {
  const enabled = useCloudSyncEnabled();
  const { status, isSyncing, lastError, linked, phoneLimited } = useCloudSync();
  const colors = useThemeColors();
  const state = enabled
    ? profileSyncState({ status, isSyncing, lastError, linked, phoneLimited })
    : null;
  if (!state) return null;
  return {
    tone: state.tone,
    statusText: state.statusKey ? I18n.t(`cloud_sync.${state.statusKey}`) : null,
    tint:
      state.tone === 'on'
        ? colors.success
        : state.tone === 'busy' || state.tone === 'action'
          ? colors.primary
          : colors.textMuted,
  };
}

/** A cloud with a check when synced, turning arrows while busy, a crossed cloud on a problem.
 *  Every state fills the same box, so what sits beside it never moves. */
export function CloudSyncStateIcon(props: { tone: ProfileSyncTone; tint: string }) {
  return (
    <View className="h-[15px] w-[15px] items-center justify-center">
      <StateGlyph {...props} />
    </View>
  );
}

function StateGlyph({ tone, tint }: { tone: ProfileSyncTone; tint: string }) {
  const colors = useThemeColors();
  if (tone === 'busy') {
    return (
      <Spinning>
        <RefreshCw size={13} color={tint} strokeWidth={2.4} />
      </Spinning>
    );
  }
  if (tone === 'problem') return <CloudOff size={14} color={tint} strokeWidth={2.2} />;
  return (
    <View>
      <Cloud size={15} color={tint} strokeWidth={2.2} />
      {tone === 'on' ? (
        <View
          className="absolute -bottom-0.5 -right-1 h-[9px] w-[9px] items-center justify-center rounded-full"
          style={{ backgroundColor: colors.success }}
        >
          <Check size={7} color="#fff" strokeWidth={4} />
        </View>
      ) : null}
    </View>
  );
}
