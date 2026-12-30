import {
  ArrowDownUp,
  ArrowUpDown,
  CalendarHeart,
  Check,
  FolderOpen,
  GripVertical,
  History,
  LayoutTemplate,
  Repeat,
  Sigma,
  WalletCards,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type Animated from 'react-native-reanimated';
import { type AnimatedRef, useAnimatedRef } from 'react-native-reanimated';
import Sortable from 'react-native-sortables';

import {
  ClayIcon,
  HeaderIconButton,
  SettingsRow,
  SettingsRowGroup,
  SettingsRowsPage,
  SettingsSelectRow,
  SettingsSwitchRow,
  Text,
} from '~/components/ui';
import { SETTINGS_HORIZONTAL_PADDING } from '~/components/ui/settings';
import { useApp } from '~/context/AppContext';
import { countRepeating } from '~/features/investments/lib/contributions';
import { itemsSortOf } from '~/features/items/lib/itemOrder';
import {
  MONEY_PAGE_META,
  type MoneyPage,
  parseMoneyPages,
  serializeMoneyPages,
} from '~/features/money/lib/moneyPages';
import { CALENDAR_DESIGN_NAME_KEYS } from '~/features/settings/components/CalendarDesignPicker';
import { TotalsCurrencyRow } from '~/features/settings/components/TotalsCurrencyRow';
import { useDeviceLayout } from '~/hooks/useDeviceLayout';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { triggerHaptic } from '~/services/haptics';
import type { ItemsSort } from '~/types';
import { isAccountArchived } from '~/utils/accountArchive';

const ORDER_ROW_HEIGHT = 56;

interface MoneySettingsScreenProps {
  onBack: () => void;
  onOpenPage: (page: MoneyPage) => void;
  onOpenAccountGroups: () => void;
  onOpenBudgetTemplates: () => void;
  onOpenCalendarDesign: () => void;
}

/**
 * One page for everything the Money tab holds: a section for each of its
 * pages, with how many there are and its settings. The gear on a page opens it
 * at that page's section. The button at the top puts the pages in another
 * order, here, on the tab and in Settings.
 */
export function MoneySettingsScreen({ onBack, onOpenPage, ...open }: MoneySettingsScreenProps) {
  const { settings, updateSettings } = useApp();
  const themeColors = useThemeColors();
  const [ordering, setOrdering] = useState(false);
  const pages = useMemo(() => parseMoneyPages(settings.moneyPagesJson), [settings.moneyPagesJson]);
  const counts = usePageCounts();
  const scrollRef = useAnimatedRef<Animated.ScrollView>();

  const saveOrder = (next: MoneyPage[]) => {
    void triggerHaptic('selection');
    updateSettings({ moneyPagesJson: serializeMoneyPages(next) });
    void trackEvent(AnalyticsEvents.MONEY_PAGES_REORDERED, { pages: next.join(',') });
  };

  return (
    <SettingsRowsPage
      // Another page to the scroll view, so each starts at its top.
      key={ordering ? 'order' : 'sections'}
      title={I18n.t('settings.section_money')}
      onBack={onBack}
      scrollRef={scrollRef}
      rightAccessory={
        <HeaderIconButton
          onPress={() => setOrdering(!ordering)}
          icon={
            ordering ? (
              <Check size={18} color={themeColors.primary} strokeWidth={2.4} />
            ) : (
              <ArrowUpDown size={18} color={themeColors.textMuted} />
            )
          }
          label={I18n.t(ordering ? 'common.done' : 'common.reorder')}
        />
      }
    >
      {ordering ? (
        <PageOrder pages={pages} scrollRef={scrollRef} onChange={saveOrder} />
      ) : (
        <>
          <SettingsRowGroup>
            <SettingsSwitchRow
              icon={History}
              label={I18n.t('settings.stay_on_last_page')}
              info={I18n.t('settings.stay_on_last_page_hint')}
              value={settings.stayOnMoneyPage}
              onValueChange={(value) => updateSettings({ stayOnMoneyPage: value })}
            />
          </SettingsRowGroup>
          {pages.map((page) => (
            <SettingsRowGroup key={page}>
              <SettingsRow
                heading
                // Centred over the small icons of its rows, so the labels line up.
                leading={
                  <View className="-mx-1.5">
                    <ClayIcon name={MONEY_PAGE_META[page].icon} size={30} flatSize={20} />
                  </View>
                }
                label={I18n.t(MONEY_PAGE_META[page].labelKey)}
                value={counts[page] ? String(counts[page]) : undefined}
                onPress={() => onOpenPage(page)}
              />
              <SectionRows page={page} {...open} />
            </SettingsRowGroup>
          ))}
        </>
      )}
    </SettingsRowsPage>
  );
}

/** How many of each there are now; finished and archived ones are left out. */
function usePageCounts(): Partial<Record<MoneyPage, number>> {
  const { accounts, items, recurringRules, investmentHoldings, instalmentPlans, taxProfiles } =
    useApp();
  return useMemo(() => {
    const open = accounts.filter((account) => !isAccountArchived(account));
    const ofType = (type: 'goal' | 'investment') =>
      open.filter((account) => account.type === type).length;
    return {
      accounts: open.length - ofType('goal') - ofType('investment'),
      investments: ofType('investment'),
      goals: ofType('goal'),
      items: items.length,
      recurring: countRepeating(
        recurringRules.filter((rule) => rule.isActive),
        investmentHoldings,
      ),
      instalments: instalmentPlans.filter((plan) => !plan.complete).length,
      taxRelief: taxProfiles.length,
    };
  }, [accounts, instalmentPlans, investmentHoldings, items, recurringRules, taxProfiles]);
}

/** The settings of one page. Goals, Instalments and Tax Relief have none. */
function SectionRows({
  page,
  onOpenAccountGroups,
  onOpenBudgetTemplates,
  onOpenCalendarDesign,
}: { page: MoneyPage } & Pick<
  MoneySettingsScreenProps,
  'onOpenAccountGroups' | 'onOpenBudgetTemplates' | 'onOpenCalendarDesign'
>) {
  const { settings, updateSettings, accountGroups, budgetTemplates, items } = useApp();
  switch (page) {
    case 'accounts':
      return (
        <>
          <SettingsRow
            icon={FolderOpen}
            label={I18n.t('accounts.groups_title')}
            value={String(accountGroups.length)}
            onPress={onOpenAccountGroups}
          />
          <TotalsCurrencyRow />
        </>
      );
    case 'investments':
      return (
        <>
          <SettingsSwitchRow
            icon={WalletCards}
            label={I18n.t('investments.show_in_accounts')}
            value={settings.showInvestmentsInAccounts}
            onValueChange={(value) => updateSettings({ showInvestmentsInAccounts: value })}
          />
          <SettingsSwitchRow
            icon={Sigma}
            label={I18n.t('investments.include_in_net_assets')}
            value={settings.includeInvestmentsInTotals}
            onValueChange={(value) => updateSettings({ includeInvestmentsInTotals: value })}
          />
        </>
      );
    case 'budget':
      return (
        <SettingsRow
          icon={LayoutTemplate}
          label={I18n.t('budget.templates_title')}
          value={String(budgetTemplates.length)}
          onPress={onOpenBudgetTemplates}
        />
      );
    case 'items':
      return (
        <SettingsSelectRow
          icon={ArrowDownUp}
          label={I18n.t('items.sort_label')}
          value={itemsSortOf(settings.itemsSort, items)}
          options={[
            { value: 'date', label: I18n.t('items.purchase_date_label') },
            { value: 'custom', label: I18n.t('items.sort_custom') },
          ]}
          onChange={(value) => updateSettings({ itemsSort: value as ItemsSort })}
        />
      );
    case 'recurring':
      return (
        <>
          <SettingsSwitchRow
            icon={Repeat}
            label={I18n.t('recurring.highlight_label')}
            info={I18n.t('recurring.highlight_hint')}
            value={settings.highlightRecurringTransactions}
            onValueChange={(value) => {
              updateSettings({ highlightRecurringTransactions: value });
              void trackEvent(AnalyticsEvents.RECURRING_HIGHLIGHT_TOGGLED, { enabled: value });
            }}
          />
          <SettingsRow
            icon={CalendarHeart}
            label={I18n.t('recurring.calendar_design')}
            value={I18n.t(CALENDAR_DESIGN_NAME_KEYS[settings.recurringCalendarDesign])}
            onPress={onOpenCalendarDesign}
          />
        </>
      );
    default:
      return null;
  }
}

/** The pages as rows to drag. */
function PageOrder({
  pages,
  scrollRef,
  onChange,
}: {
  pages: MoneyPage[];
  scrollRef: AnimatedRef<Animated.ScrollView>;
  onChange: (pages: MoneyPage[]) => void;
}) {
  const themeColors = useThemeColors();
  // Rows are absolutely positioned while one is dragged, so they need a width.
  const { contentWidth } = useDeviceLayout();
  const width = Math.max(contentWidth - SETTINGS_HORIZONTAL_PADDING * 2, 0);
  return (
    <Sortable.Flex
      activeItemScale={1.02}
      activeItemShadowOpacity={0.08}
      customHandle
      dragActivationDelay={0}
      flexDirection="column"
      flexWrap="nowrap"
      gap={8}
      inactiveItemOpacity={1}
      onDragEnd={({ fromIndex, toIndex, order }) => {
        if (fromIndex !== toIndex) onChange(order(pages));
      }}
      scrollableRef={scrollRef}
      width="fill"
    >
      {pages.map((page) => {
        const { icon, labelKey } = MONEY_PAGE_META[page];
        const label = I18n.t(labelKey);
        return (
          <View
            key={page}
            className="flex-row items-center gap-3 rounded-2xl border border-border/30 bg-card pl-4"
            style={{ width, height: ORDER_ROW_HEIGHT }}
          >
            <ClayIcon name={icon} size={30} flatSize={20} />
            <Text variant="bodyStrong" numberOfLines={1} className="flex-1">
              {label}
            </Text>
            <Sortable.Handle>
              <View
                accessible
                accessibilityRole="button"
                accessibilityLabel={`${I18n.t('common.reorder')} ${label}`}
                style={styles.handle}
              >
                <GripVertical size={18} color={themeColors.textMuted} />
              </View>
            </Sortable.Handle>
          </View>
        );
      })}
    </Sortable.Flex>
  );
}

const styles = StyleSheet.create({
  handle: {
    width: 52,
    height: ORDER_ROW_HEIGHT - 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
