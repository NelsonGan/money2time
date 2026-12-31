import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { TabletContentContainer } from '~/components/layout/TabletContentContainer';
import { useBottomNavMinimize } from '~/components/navigation/BottomNavMinimize';
import { TabActiveContext } from '~/components/navigation/TabActiveContext';
import { SettingsHeader, SettingsPageLayout } from '~/components/ui';
import { Button } from '~/components/ui/button';
import { ClayIcon } from '~/components/ui/ClayIcon';
import { TransactionsWhileVisible } from '~/context/AppContext';
import {
  type AssetsPaneChrome,
  AssetsPaneProvider,
} from '~/features/items/components/AssetsHeader';
import { MoneyTabStrip } from '~/features/money/components/MoneyTabStrip';
import { MONEY_PAGE_META, type MoneyPage } from '~/features/money/lib/moneyPages';
import { useStableSafeAreaInsets } from '~/hooks/useStableSafeAreaInsets';
import { useWideTabColumns } from '~/hooks/useWideTabColumns';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import {
  consumeMoneyPageRequest,
  lastMoneyPage,
  loadLastMoneyPage,
  pendingMoneyPageRequest,
  rememberMoneyPage,
} from '~/services/moneyNavigation';

interface AssetsTabProps {
  /** The pages, in the user's order. */
  pages: readonly MoneyPage[];
  render: Record<MoneyPage, () => React.ReactNode>;
  /**
   * The button at the top right of each page, which adds to it. Nodes rather
   * than callbacks, so a Pro gate can live in a leaf component instead of
   * subscribing this shell to what it counts.
   */
  addButtons: Record<MoneyPage, React.ReactNode>;
  /** Opens the Money settings on a page's section, from the gear. */
  onOpenSettings: (page: MoneyPage) => void;
  /** Opens on the page it was left on, instead of the first one. */
  stayOnPage: boolean;
  /** Bumping this token opens the first page, or the one asked for. */
  resetToken?: number;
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
  // Not while the tab is hidden: putting another page first must not open it.
  const isTabActive = useContext(TabActiveContext);
  const isShown = isTabActive && active;
  const hasBeenShownRef = useRef(isShown);
  if (isShown) hasBeenShownRef.current = true;
  return (
    <View
      pointerEvents={active ? 'auto' : 'none'}
      accessibilityElementsHidden={!active}
      importantForAccessibility={active ? 'auto' : 'no-hide-descendants'}
      style={[styles.pane, active ? styles.paneVisible : styles.paneHidden]}
    >
      {hasBeenShownRef.current ? (
        <TransactionsWhileVisible visible={isShown}>
          <TabActiveContext.Provider value={isShown}>
            <AssetsPaneProvider value={chrome}>
              <PaneBody render={render} />
            </AssetsPaneProvider>
          </TabActiveContext.Provider>
        </TransactionsWhileVisible>
      ) : null}
    </View>
  );
}

/** The buttons beside a page's figure. */
function chromeOf(
  page: MoneyPage,
  add: React.ReactNode,
  onOpenSettings: (page: MoneyPage) => void,
): AssetsPaneChrome {
  return {
    settings: (
      <Button
        size="icon"
        variant="secondary"
        haptic="selection"
        className="h-10 w-10 rounded-full border border-border/30 bg-card shadow-soft"
        accessibilityLabel={I18n.t('settings.title')}
        onPress={() => onOpenSettings(page)}
      >
        <ClayIcon name="ui/settings" size={24} flatSize={18} />
      </Button>
    ),
    add,
  };
}

/** One page of the Money tab with a place of its own in the bottom bar. */
export function MoneyPageTab({
  page,
  render,
  addButton,
  onOpenSettings,
}: {
  page: MoneyPage;
  render: () => React.ReactNode;
  addButton: React.ReactNode;
  onOpenSettings: (page: MoneyPage) => void;
}) {
  const { maxWidth } = useWideTabColumns();
  const chrome = useMemo(
    () => chromeOf(page, addButton, onOpenSettings),
    [addButton, onOpenSettings, page],
  );
  return (
    <SettingsPageLayout contentMaxWidth={maxWidth}>
      <SettingsHeader className="px-5 pb-1 pt-5" title={I18n.t(MONEY_PAGE_META[page].labelKey)} />
      <AssetsPaneProvider value={chrome}>
        <PaneBody render={render} />
      </AssetsPaneProvider>
    </SettingsPageLayout>
  );
}

/**
 * Host for the Money tab (Accounts in the bottom bar): what the user has,
 * saves, plans and owes, a page each, under one row of tabs. Every pane draws
 * its own `AssetsHeader`, with its figure, and takes the buttons beside it from
 * here. Panes stay mounted so their state (month pager, scroll) survives a tab
 * switch. They do not manage the top safe-area inset: this host provides it once.
 */
export function AssetsTab({
  pages,
  render,
  addButtons,
  onOpenSettings,
  stayOnPage,
  resetToken,
}: AssetsTabProps) {
  const insets = useStableSafeAreaInsets();
  const firstPage = pages[0]!;
  // None while the last page is still being read, which it can be when the tab
  // is home and mounts as the app starts.
  const [page, setPage] = useState<MoneyPage | null>(() => {
    const asked = consumeMoneyPageRequest();
    if (!asked && stayOnPage) return lastMoneyPage();
    const start = asked ?? firstPage;
    rememberMoneyPage(start);
    return start;
  });
  const { resetMinimize } = useBottomNavMinimize();
  const { maxWidth } = useWideTabColumns();
  const openPage = useCallback(
    (next: MoneyPage) => {
      resetMinimize();
      setPage(next);
      rememberMoneyPage(next);
    },
    [resetMinimize],
  );

  // A tap on the open tab goes to its first page, a link to the one it asked
  // for: from the first render, so the page it was on is not opened on the way.
  const [openedToken, setOpenedToken] = useState(resetToken);
  const shownPage = openedToken === resetToken ? page : (pendingMoneyPageRequest() ?? firstPage);
  useEffect(() => {
    if (openedToken === resetToken) return;
    setOpenedToken(resetToken);
    openPage(consumeMoneyPageRequest() ?? firstPage);
  }, [firstPage, openPage, openedToken, resetToken]);

  const pagesRef = useRef(pages);
  pagesRef.current = pages;
  useEffect(() => {
    if (page) return undefined;
    let isMounted = true;
    void loadLastMoneyPage().then((last) => {
      if (isMounted) setPage((current) => current ?? last ?? pagesRef.current[0]!);
    });
    return () => {
      isMounted = false;
    };
  }, [page]);

  // Back to the first page once the tab is left, so it is there on the next visit.
  const isTabActive = useContext(TabActiveContext);
  useEffect(() => {
    if (isTabActive || stayOnPage) return;
    setPage(firstPage);
    rememberMoneyPage(firstPage);
  }, [firstPage, isTabActive, stayOnPage]);

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      <TabletContentContainer maxWidth={maxWidth}>
        <MoneyTabStrip
          pages={pages}
          selected={shownPage ?? firstPage}
          onSelect={(next) => {
            if (next === shownPage) return;
            void triggerHaptic('selection');
            openPage(next);
          }}
        />
      </TabletContentContainer>
      <View className="flex-1">
        {pages.map((pane) => (
          <MountedPane
            key={pane}
            active={pane === shownPage}
            chrome={chromeOf(pane, addButtons[pane], onOpenSettings)}
            render={render[pane]}
          />
        ))}
      </View>
    </View>
  );
}
