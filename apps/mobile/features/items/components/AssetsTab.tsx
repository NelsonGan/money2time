import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useBottomNavMinimize } from '~/components/navigation/BottomNavMinimize';
import { MonthControlsHeader } from '~/components/navigation/MonthControlsHeader';
import { AddIconButton } from '~/components/ui/AddIconButton';
import { Button } from '~/components/ui/button';
import { ClayIcon } from '~/components/ui/ClayIcon';
import {
  type InsightSubTabOption,
  InsightSubTabs,
} from '~/features/insights/components/InsightSubTabs';
import { useStableSafeAreaInsets } from '~/hooks/useStableSafeAreaInsets';
import { useWideTabColumns } from '~/hooks/useWideTabColumns';
import { I18n } from '~/lib/i18n';
import { consumeInvestmentsRequest } from '~/services/assetsNavigation';
import { triggerHaptic } from '~/services/haptics';

type AssetsTabName = 'accounts' | 'investments' | 'goals' | 'items';

interface AssetsTabProps {
  /**
   * Whether balances are masked on every sub-tab but Items. The host
   * passes the saved setting, so the eye's choice survives a restart.
   */
  hideBalances: boolean;
  onToggleBalances: () => void;
  renderAccounts: () => React.ReactNode;
  /** Only the investment accounts, which Accounts can list too. */
  renderInvestments: () => React.ReactNode;
  onOpenInvestmentSettings: () => void;
  onAddInvestment: () => void;
  /** Savings-goals pane; shares the balance-visibility toggle with Accounts. */
  renderGoals: () => React.ReactNode;
  renderItems: () => React.ReactNode;
  onAddItem: () => void;
  /**
   * Top-right action for the Goals sub-tab (the gated add-goal button). A
   * node rather than a callback so the Pro gate can live in a leaf component
   * instead of subscribing this shell to goal state.
   */
  goalsActions: React.ReactNode;
  /** Opens account settings (the gear button now lives on the tab bar). */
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

function MountedPane({ active, children }: { active: boolean; children: React.ReactNode }) {
  // Mount on first activation and keep mounted so the pane's state (e.g. the
  // accounts month pager) survives a tab switch. Hidden panes stay laid out but
  // invisible and non-interactive, mirroring the shell's MountedTab.
  const hasBeenActiveRef = useRef(active);
  if (active) hasBeenActiveRef.current = true;
  return (
    <View
      pointerEvents={active ? 'auto' : 'none'}
      style={[styles.pane, active ? styles.paneVisible : styles.paneHidden]}
    >
      {hasBeenActiveRef.current ? children : null}
    </View>
  );
}

/**
 * Host for the assets page. Renders an underline tab bar (Accounts |
 * Investments | Goals | Items) and, on its top-right, the actions for the
 * active tab — settings + eye + add on Accounts and Investments, the eye + add-goal buttons on
 * Goals, the add button on Items. Sub-screens stay mounted so
 * their state (month pager, scroll) survives a tab switch. Child screens
 * manage their own content but not the top safe-area inset — this host
 * provides it once, above the tab bar.
 */
export function AssetsTab({
  hideBalances,
  onToggleBalances,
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

  const topInset = insets.top;
  // The header spans the same wide column as the page under it.
  const { maxWidth: wideMaxWidth } = useWideTabColumns();

  // Shared by the sub-tabs with balances, which share the visibility state.
  const balancesToggle = (
    <Button
      size="icon"
      variant="secondary"
      haptic="selection"
      className="h-10 w-10 rounded-full"
      accessibilityLabel={
        hideBalances ? I18n.t('accounts.show_balances') : I18n.t('accounts.hide_balances')
      }
      onPress={onToggleBalances}
    >
      <ClayIcon name={hideBalances ? 'ui/eye-off' : 'ui/eye'} size={24} flatSize={18} />
    </Button>
  );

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

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: topInset }}>
      <MonthControlsHeader
        title={tabs.find(({ value }) => value === tab)?.label}
        monthLabel=""
        onPrevMonth={() => {}}
        onNextMonth={() => {}}
        hideNavigation
        contentMaxWidth={wideMaxWidth}
        showAccent={false}
        subNavigation={
          <InsightSubTabs
            options={tabs}
            selectedValue={tab}
            onSelect={(next) => {
              if (next === tab) return;
              void triggerHaptic('selection');
              handleTabChange(next as AssetsTabName);
            }}
          />
        }
        actions={
          tab === 'items' ? (
            <AddIconButton onPress={onAddItem} accessibilityLabel={I18n.t('items.add')} />
          ) : tab === 'goals' ? (
            <>
              {balancesToggle}
              {goalsActions}
            </>
          ) : (
            <>
              <Button
                size="icon"
                variant="secondary"
                haptic="selection"
                className="h-10 w-10 rounded-full"
                accessibilityLabel={I18n.t(
                  tab === 'investments' ? 'settings.title' : 'settings.account_settings',
                )}
                onPress={tab === 'investments' ? onOpenInvestmentSettings : onOpenAccountSettings}
              >
                <ClayIcon name="ui/settings" size={24} flatSize={18} />
              </Button>
              {balancesToggle}
              <AddIconButton
                onPress={tab === 'investments' ? onAddInvestment : onAddAccount}
                accessibilityLabel={I18n.t('accounts.new_account')}
              />
            </>
          )
        }
      />

      <View className="flex-1">
        <MountedPane active={tab === 'accounts'}>{renderAccounts()}</MountedPane>
        <MountedPane active={tab === 'investments'}>{renderInvestments()}</MountedPane>
        <MountedPane active={tab === 'goals'}>{renderGoals()}</MountedPane>
        <MountedPane active={tab === 'items'}>{renderItems()}</MountedPane>
      </View>
    </View>
  );
}
