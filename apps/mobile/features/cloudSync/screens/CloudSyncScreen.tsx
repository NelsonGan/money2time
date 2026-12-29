import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useRef } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import {
  SETTINGS_HORIZONTAL_PADDING,
  SettingsHeader,
  SettingsPageLayout,
  useSettingsBottomNavInset,
} from '~/components/ui';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';

import { type CloudSyncStatus, useCloudSync } from '../CloudSyncContext';
import { useConfirmSignOut } from '../components/AccountActions';
import { CloudSyncFaq } from '../components/CloudSyncFaq';
import { KeepDataChoice } from '../components/KeepDataChoice';
import { LinkingView } from '../components/LinkingView';
import { SignedOutView } from '../components/SignedOutView';
import { SyncLoader } from '../components/SyncLoader';
import { SyncOffView } from '../components/SyncOffView';
import { SyncPausedView } from '../components/SyncPausedView';
import { SyncStatusView } from '../components/SyncStatusView';
import { purchaseAccountMessage } from '../lib/messages';
import { NATIVE_PROVIDERS } from '../services/nativeSignIn';

const VIEWED_KEY = 'm2t.cloudSync.screenViewed.v1';

/** Analytics values for the status the screen first settles on. */
const VIEWED_STATUS: Partial<Record<CloudSyncStatus, string>> = {
  signedOut: 'signed_out',
  syncOff: 'sync_off',
  linking: 'linking',
  needsChoice: 'needs_choice',
  ready: 'ready',
  notPro: 'not_pro',
};

let viewedThisLaunch = false;

/**
 * Sends `Cloud Sync Screen Viewed` the first time this install opens the
 * screen, once its status is known, so the rollout's exposure is measurable.
 */
function useTrackFirstView(status: CloudSyncStatus) {
  const viewedStatus = VIEWED_STATUS[status];
  useEffect(() => {
    if (!viewedStatus || viewedThisLaunch) return;
    viewedThisLaunch = true;
    void (async () => {
      const seen = await AsyncStorage.getItem(VIEWED_KEY).catch(() => null);
      if (seen) return;
      await AsyncStorage.setItem(VIEWED_KEY, String(Date.now())).catch(() => undefined);
      void trackEvent(AnalyticsEvents.CLOUD_SYNC_SCREEN_VIEWED, { status: viewedStatus });
    })();
  }, [viewedStatus]);
}

/**
 * Says that this phone's Pro is linked to another account, and offers to sign
 * out to get back to it. Here rather than in the off view, which leaves the
 * screen while Cloud Sync sets up. Returns whether that sign-out is running.
 */
function useExplainPurchaseElsewhere(): boolean {
  const { status, purchaseAccounts, clearPurchaseAccounts } = useCloudSync();
  const { confirmBecause, busy } = useConfirmSignOut();
  const confirmRef = useRef(confirmBecause);
  confirmRef.current = confirmBecause;
  useEffect(() => {
    if (!purchaseAccounts || status !== 'syncOff') return;
    let cancelled = false;
    void Promise.all([
      NATIVE_PROVIDERS.apple.isAvailable(),
      NATIVE_PROVIDERS.google.isAvailable(),
    ]).then(([apple, google]) => {
      if (cancelled) return;
      clearPurchaseAccounts();
      confirmRef.current(
        I18n.t('cloud_sync.pro_elsewhere_title'),
        purchaseAccountMessage(purchaseAccounts, { apple, google }),
      );
    });
    return () => {
      cancelled = true;
    };
  }, [purchaseAccounts, status, clearPurchaseAccounts]);
  return busy;
}

interface CloudSyncScreenProps {
  onBack: () => void;
  onOpenProPaywall: (source: string) => void;
}

/** Settings > Cloud Sync: one view per state of the provider. */
export function CloudSyncScreen({ onBack, onOpenProPaywall }: CloudSyncScreenProps) {
  const sync = useCloudSync();
  const bottomNavInset = useSettingsBottomNavInset();
  useTrackFirstView(sync.status);
  const signingOut = useExplainPurchaseElsewhere();

  let content: React.ReactNode;
  switch (sync.status) {
    case 'loading':
    case 'unavailable':
      // Where the sign-in hero's art sits, so the page does not jump when
      // the state arrives.
      content = (
        <View style={styles.center}>
          <SyncLoader width={280} accessibilityLabel={I18n.t('common.loading')} />
        </View>
      );
      break;
    case 'linking':
      content = <LinkingView />;
      break;
    case 'needsChoice':
      // The provider sets the choice together with this status.
      content = sync.choice ? <KeepDataChoice choice={sync.choice} /> : <LinkingView />;
      break;
    case 'ready':
      content = <SyncStatusView />;
      break;
    case 'notPro':
      content = <SyncPausedView onOpenProPaywall={onOpenProPaywall} />;
      break;
    case 'signedOut':
      content = <SignedOutView />;
      break;
    case 'syncOff':
      content = <SyncOffView signingOut={signingOut} onOpenProPaywall={onOpenProPaywall} />;
      break;
  }

  return (
    <SettingsPageLayout>
      <SettingsHeader
        className="px-5 pt-5 pb-3"
        onBack={onBack}
        title={I18n.t('cloud_sync.title')}
      />
      <ScrollView
        className="flex-1"
        contentContainerStyle={[styles.scrollContent, bottomNavInset]}
        keyboardShouldPersistTaps="handled"
      >
        {content}
        {/* Not while linking or choosing: those screens ask for one thing. */}
        {sync.status === 'signedOut' ||
        sync.status === 'syncOff' ||
        sync.status === 'ready' ||
        sync.status === 'notPro' ? (
          <CloudSyncFaq />
        ) : null}
      </ScrollView>
    </SettingsPageLayout>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: SETTINGS_HORIZONTAL_PADDING,
    paddingTop: 4,
  },
  center: {
    paddingTop: 4,
    alignItems: 'center',
  },
});
