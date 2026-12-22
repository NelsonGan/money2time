import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, StyleSheet, View, type ViewInstance } from 'react-native';

import { useBottomNavMinimize } from '~/components/navigation/BottomNavMinimize';
import { AddIconButton } from '~/components/ui/AddIconButton';
import { Button } from '~/components/ui/button';
import { ClayIcon } from '~/components/ui/ClayIcon';
import {
  type InsightSubTabOption,
  InsightSubTabs,
} from '~/features/insights/components/InsightSubTabs';
import {
  type AssetsPaneChrome,
  AssetsPaneProvider,
} from '~/features/items/components/AssetsHeader';
import { useStableSafeAreaInsets } from '~/hooks/useStableSafeAreaInsets';
import { I18n } from '~/lib/i18n';
import { consumeInvestmentsRequest } from '~/services/assetsNavigation';
import { triggerHaptic } from '~/services/haptics';

type AssetsTabName = 'accounts' | 'investments' | 'goals' | 'items';

interface AssetsTabProps {
  renderAccounts: () => React.ReactNode;
  /** Only the investment accounts, which Accounts can list too. */
  renderInvestments: () => React.ReactNode;
  onOpenInvestmentSettings: () => void;
  onAddInvestment: () => void;
  /** Savings-goals pane. */
  renderGoals: () => React.ReactNode;
  renderItems: () => React.ReactNode;
  onAddItem: () => void;
  /**
   * Top-right action for the Goals sub-tab (the gated add-goal button). A
   * node rather than a callback so the Pro gate can live in a leaf component
   * instead of subscribing this shell to goal state.
   */
  goalsActions: React.ReactNode;
  /** Opens account settings, from the gear on Accounts. */
  onOpenAccountSettings: () => void;
  /**
   * Opens the account editor for a new account. Without this the only way to
   * create one is settings -> a group card -> "add account", which buries
   * every account type (loans especially) four taps deep.
   */
  onAddAccount: () => void;
  /** Bumping this token resets the view back to the Accounts sub-tab. */
  resetToAccountsToken?: number;
}

const styles = StyleSheet.create({
  pane: { ...StyleSheet.absoluteFill },
  paneVisible: { opacity: 1 },
  paneHidden: { opacity: 0 },
});

/** Skips the page itself when only the selected tab changed. */
const PaneBody = React.memo(function PaneBodyImpl({ render }: { render: () => React.ReactNode }) {
  return <>{render()}</>;
});

function MountedPane({
  active,
  chrome,
  render,
}: {
  active: boolean;
  chrome: AssetsPaneChrome;
  render: () => React.ReactNode;
}) {
  // Mount on first activation and keep mounted so the pane's state (e.g. the
  // accounts month pager) survives a tab switch. Hidden panes stay laid out but
  // invisible and non-interactive, mirroring the shell's MountedTab.
  const hasBeenActiveRef = useRef(active);
  if (active) hasBeenActiveRef.current = true;
  return (
    <View
      pointerEvents={active ? 'auto' : 'none'}
      // Every pane draws the tabs, so a screen reader must only find one set.
      accessibilityElementsHidden={!active}
      importantForAccessibility={active ? 'auto' : 'no-hide-descendants'}
      style={[styles.pane, active ? styles.paneVisible : styles.paneHidden]}
    >
      {hasBeenActiveRef.current ? (
        <AssetsPaneProvider value={chrome}>
          <PaneBody render={render} />
        </AssetsPaneProvider>
      ) : null}
    </View>
  );
}

/**
 * Host for the assets page (Accounts | Investments | Goals | Items). Each pane
 * draws its own `AssetsHeader`, with its figure, and takes the tabs and the
 * buttons beside the figure from here. Panes stay mounted so their state (month
 * pager, scroll) survives a tab switch. They do not manage the top safe-area
 * inset: this host provides it once.
 */
export function AssetsTab({
  renderAccounts,
  renderInvestments,
  onOpenInvestmentSettings,
  onAddInvestment,
  renderGoals,
  renderItems,
  onAddItem,
  goalsActions,
  onOpenAccountSettings,
  onAddAccount,
  resetToAccountsToken,
}: AssetsTabProps) {
  const insets = useStableSafeAreaInsets();
  const [tab, setTab] = useState<AssetsTabName>('accounts');
  const { resetMinimize } = useBottomNavMinimize();
  const selectedTabRefs = useRef<Partial<Record<AssetsTabName, ViewInstance | null>>>({});
  const tabPressedRef = useRef(false);
  const handleTabChange = useCallback(
    (nextTab: AssetsTabName) => {
      resetMinimize();
      setTab(nextTab);
    },
    [resetMinimize],
  );

  useEffect(() => {
    // Opening the page starts on Accounts, unless a link asked for Investments.
    if (resetToAccountsToken !== undefined) {
      handleTabChange(consumeInvestmentsRequest() ? 'investments' : 'accounts');
    }
  }, [handleTabChange, resetToAccountsToken]);

  useEffect(() => {
    // The tab just pressed is in the pane that is now hidden, so a screen
    // reader is moved to the same tab on the page that took its place.
    if (!tabPressedRef.current) return;
    tabPressedRef.current = false;
    void AccessibilityInfo.isScreenReaderEnabled().then((enabled) => {
      const selectedTab = selectedTabRefs.current[tab];
      if (enabled && selectedTab) AccessibilityInfo.sendAccessibilityEvent(selectedTab, 'focus');
    });
  }, [tab]);

  const topInset = insets.top;
  const tabs: (InsightSubTabOption & { value: AssetsTabName })[] = [
    { value: 'accounts', label: String(I18n.t('assets.tab_accounts')), icon: 'settings/accounts' },
    {
      value: 'investments',
      label: String(I18n.t('assets.tab_investments')),
      icon: 'settings/investments',
    },
    {
      value: 'goals',
      label: String(I18n.t('assets.tab_goals')),
      icon: 'insights/piggy-bank-coins',
    },
    { value: 'items', label: String(I18n.t('assets.tab_items')), icon: 'settings/items' },
  ];

  const chromeFor = (pane: AssetsTabName): AssetsPaneChrome => ({
    leading:
      pane === 'accounts' || pane === 'investments' ? (
        <Button
          size="icon"
          variant="secondary"
          haptic="selection"
          className="h-10 w-10 rounded-full"
          accessibilityLabel={I18n.t(
            pane === 'investments' ? 'settings.title' : 'settings.account_settings',
          )}
          onPress={pane === 'investments' ? onOpenInvestmentSettings : onOpenAccountSettings}
        >
          <ClayIcon name="ui/settings" size={24} flatSize={18} />
        </Button>
      ) : null,
    trailing:
      pane === 'items' ? (
        <AddIconButton onPress={onAddItem} accessibilityLabel={I18n.t('items.add')} />
      ) : pane === 'goals' ? (
        goalsActions
      ) : (
        <AddIconButton
          onPress={pane === 'investments' ? onAddInvestment : onAddAccount}
          accessibilityLabel={I18n.t('accounts.new_account')}
        />
      ),
    tabs: (
      <InsightSubTabs
        options={tabs}
        selectedValue={pane}
        selectedTabRef={(node) => {
          selectedTabRefs.current[pane] = node;
        }}
        onSelect={(next) => {
          if (next === pane) return;
          void triggerHaptic('selection');
          tabPressedRef.current = true;
          handleTabChange(next as AssetsTabName);
        }}
      />
    ),
  });

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: topInset }}>
      <View className="flex-1">
        <MountedPane
          active={tab === 'accounts'}
          chrome={chromeFor('accounts')}
          render={renderAccounts}
        />
        <MountedPane
          active={tab === 'investments'}
          chrome={chromeFor('investments')}
          render={renderInvestments}
        />
        <MountedPane active={tab === 'goals'} chrome={chromeFor('goals')} render={renderGoals} />
        <MountedPane active={tab === 'items'} chrome={chromeFor('items')} render={renderItems} />
      </View>
    </View>
  );
}
