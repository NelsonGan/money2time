import { Check, Eye, EyeOff, X } from 'lucide-react-native';
import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AccountLogo } from '~/components/ui/AccountLogo';
import { Text } from '~/components/ui/text';
import { ThemeModal } from '~/components/ui/theme-modal';
import { TitleTabs } from '~/components/ui/TitleTabs';
import { useApp, useTransactions } from '~/context/AppContext';
import { soloAccountIds } from '~/features/investments/lib/soloInvestments';
import { useSheetColumnStyle } from '~/hooks/useSheetColumnStyle';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { Account, AccountGroup } from '~/types';
import { cn } from '~/utils';
import { isAccountArchived } from '~/utils/accountArchive';
import { getNetAssetContribution } from '~/utils/accountBalances';
import { formatAmount } from '~/utils/formatters';

type PickerSide = 'accounts' | 'investments';

interface AccountPickerSheetBaseProps {
  visible: boolean;
  onClose: () => void;
  accounts: Account[];
  accountGroups: AccountGroup[];
  disabledId?: string | null;
  /** Defaults to "Accounts". */
  title?: string;
  /** Lists an investment on its own too, for a caller that has already left out those it cannot use. */
  includeSolo?: boolean;
  /**
   * For either end of a transfer: also lists an investment on its own that is
   * tracked by its worth, as moving money in or out of one is all there is to
   * record. A friend's payback into an account is one too. One counted in units still takes money only through its own Buy.
   */
  forTransfer?: boolean;
  /** Render as an absolute-fill View instead of a native Modal (for use inside another modal). */
  overlay?: boolean;
}

/** Something to pick that is not an account, such as "Not tracked". */
export interface AccountPickerChoice {
  value: string;
  label: string;
  icon: React.ReactNode;
}

interface AccountPickerSheetSingleProps extends AccountPickerSheetBaseProps {
  selectedAccountId: string | null;
  /** Given a choice's `value` when one of `choices` is picked. */
  onSelect: (accountId: string) => void;
  /** Shown above the accounts. */
  choices?: AccountPickerChoice[];
  selectedIds?: never;
  onToggleSelect?: never;
}

interface AccountPickerSheetMultiProps extends AccountPickerSheetBaseProps {
  selectedIds: string[];
  onToggleSelect: (accountId: string) => void;
  /** Optional handler — when provided, renders a "Clear" button in the header while there are selections. */
  onClear?: () => void;
  selectedAccountId?: never;
  onSelect?: never;
  choices?: never;
}

export type AccountPickerSheetProps = AccountPickerSheetSingleProps | AccountPickerSheetMultiProps;

/** Size of the icon in each tile, for a caller drawing its own `choices`. */
export const ACCOUNT_PICKER_ICON_SIZE = 28;

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  sheet: {
    height: '75%',
  },
  absoluteFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 100,
  },
});

/**
 * Each account's balance, formatted the way the Accounts tab shows it: in the
 * account's own currency, or as hours in time mode. Read in the sheet's body,
 * which only mounts while the sheet is open, so the many screens that keep a
 * picker mounted do not re-render on every transaction write.
 */
function useAccountBalanceLabel(enabled: boolean, cashOnly: boolean) {
  const { settings, currentMonthWage, investmentHoldings } = useApp();
  const { accountBalances } = useTransactions();
  const trueHourlyRate = currentMonthWage?.trueHourlyRate ?? 0;
  const balanceById = useMemo(() => {
    // Money can only come out of a portfolio's cash, not its holdings. An
    // investment on its own is worth all of it.
    const solo = cashOnly ? new Set<string>() : soloAccountIds(investmentHoldings);
    return new Map(
      accountBalances.map(({ accountId, balance, cash }) => [
        accountId,
        { balance: solo.has(accountId) ? balance : (cash ?? balance), solo: solo.has(accountId) },
      ]),
    );
  }, [accountBalances, cashOnly, investmentHoldings]);
  return useCallback(
    (account: Account): { text: string; negative: boolean } | null => {
      if (!enabled) return null;
      // An account with no rows yet has no balance entry; it holds its
      // starting balance.
      const entry = balanceById.get(account.id);
      const balance = entry?.balance ?? account.startingBalance;
      const amount = formatAmount(balance, settings, {
        trueHourlyRate,
        currencyCode: account.currency,
      });
      return {
        // Said, as its card on the Investments tab shows what all of it is worth.
        text:
          account.type === 'investment' && !entry?.solo
            ? `${I18n.t('investments.cash')} ${amount}`
            : amount,
        // For a card or loan a positive balance is money owed, so "against
        // you" is the net-asset sign, not the raw one.
        negative: getNetAssetContribution(account.type, balance) < 0,
      };
    },
    [balanceById, enabled, settings, trueHourlyRate],
  );
}

interface PickerTileProps {
  icon: React.ReactNode;
  label: string;
  labelLines?: number;
  isSelected: boolean;
  isDisabled?: boolean;
  onPress: () => void;
  /** Lines under the label. */
  children?: React.ReactNode;
}

function PickerTile({
  icon,
  label,
  labelLines = 1,
  isSelected,
  isDisabled = false,
  onPress,
  children,
}: PickerTileProps) {
  const themeColors = useThemeColors();
  return (
    <View className="w-1/2 px-1 mb-2">
      <Pressable
        onPress={onPress}
        disabled={isDisabled}
        style={({ pressed }) => ({
          opacity: isDisabled ? 0.45 : pressed ? 0.6 : 1,
        })}
        className={cn(
          'rounded-2xl px-3 py-3 flex-row items-center gap-2',
          isSelected
            ? 'bg-primary/15 border border-primary/30'
            : isDisabled
              ? 'bg-secondary/20 border border-transparent'
              : 'bg-secondary/40 border border-transparent',
        )}
      >
        {icon}
        <View className="flex-1">
          <Text
            variant="body"
            numberOfLines={labelLines}
            className={cn(
              isSelected && 'text-primary font-medium',
              isDisabled && !isSelected && 'text-muted-foreground',
            )}
          >
            {label}
          </Text>
          {children}
        </View>
        {isSelected ? <Check size={14} color={themeColors.primary} /> : null}
      </Pressable>
    </View>
  );
}

interface AccountPickerSectionsProps {
  choices?: AccountPickerChoice[];
  sections: { key: string; label: string; accounts: Account[] }[];
  showBalances: boolean;
  /** Only an investment's cash can be picked, one on its own too. */
  cashOnly: boolean;
  /** Space below the last row, so it can scroll clear of the home indicator. */
  bottomInset: number;
  disabledId?: string | null;
  isAccountSelected: (accountId: string) => boolean;
  onPressAccount: (accountId: string) => void;
}

function AccountPickerSections({
  choices,
  sections,
  showBalances,
  cashOnly,
  bottomInset,
  disabledId,
  isAccountSelected,
  onPressAccount,
}: AccountPickerSectionsProps) {
  const balanceLabel = useAccountBalanceLabel(showBalances, cashOnly);

  return (
    <ScrollView
      className="flex-1 px-4"
      contentContainerStyle={{ paddingBottom: bottomInset }}
      showsVerticalScrollIndicator={false}
    >
      {choices?.length ? (
        <View className="flex-row flex-wrap -mx-1">
          {choices.map((choice) => (
            <PickerTile
              key={choice.value}
              icon={choice.icon}
              label={choice.label}
              labelLines={2}
              isSelected={isAccountSelected(choice.value)}
              onPress={() => onPressAccount(choice.value)}
            />
          ))}
        </View>
      ) : null}
      {sections.map((section, sectionIndex) => (
        <View key={section.key} className={cn((sectionIndex > 0 || !!choices?.length) && 'mt-4')}>
          {section.label ? (
            <Text variant="caption" tone="muted" className="mb-2 px-1 uppercase">
              {section.label}
            </Text>
          ) : null}
          <View className="flex-row flex-wrap -mx-1">
            {section.accounts.map((acct) => {
              const balance = balanceLabel(acct);
              return (
                <PickerTile
                  key={acct.id}
                  icon={
                    <AccountLogo
                      logoId={acct.logoId}
                      type={acct.type}
                      goalEmoji={acct.goalEmoji}
                      size={ACCOUNT_PICKER_ICON_SIZE}
                    />
                  }
                  label={acct.name}
                  isSelected={isAccountSelected(acct.id)}
                  isDisabled={disabledId === acct.id}
                  onPress={() => onPressAccount(acct.id)}
                >
                  {acct.note ? (
                    <Text variant="caption" tone="muted" numberOfLines={1}>
                      {acct.note}
                    </Text>
                  ) : null}
                  {balance ? (
                    <Text
                      variant="caption"
                      numberOfLines={1}
                      className={balance.negative ? 'text-destructive' : 'text-muted-foreground'}
                    >
                      {balance.text}
                    </Text>
                  ) : null}
                </PickerTile>
              );
            })}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

export function AccountPickerSheet(props: AccountPickerSheetProps) {
  const sheetColumnStyle = useSheetColumnStyle();
  const {
    visible,
    onClose,
    accounts,
    accountGroups,
    disabledId,
    title,
    choices,
    includeSolo = false,
    forTransfer = false,
    overlay = false,
  } = props;
  const isMultiSelect = 'selectedIds' in props && props.selectedIds !== undefined;
  const selectedIdSet = useMemo(
    () => new Set(isMultiSelect ? props.selectedIds : []),
    [isMultiSelect, props.selectedIds],
  );

  const themeColors = useThemeColors();
  const insets = useSafeAreaInsets();
  const { settings, updateSettings, investmentHoldings } = useApp();
  const showBalances = settings.showAccountPickerBalances;
  const handleToggleBalances = () => {
    void triggerHaptic('selection');
    updateSettings({ showAccountPickerBalances: !showBalances });
  };
  const singleSelectedId = isMultiSelect ? null : props.selectedAccountId;

  const isAccountSelected = (accountId: string) =>
    isMultiSelect ? selectedIdSet.has(accountId) : props.selectedAccountId === accountId;

  const handleAccountPress = (accountId: string) => {
    void triggerHaptic('selection');
    if (isMultiSelect) {
      props.onToggleSelect!(accountId);
    } else {
      props.onSelect!(accountId);
    }
  };

  const hasChoices = !!choices?.length;
  const sectionsBySide = useMemo(() => {
    const sectionsOf = (listed: Account[], label: string) => {
      type Section = { key: string; label: string; accounts: Account[] };
      const groupNames = new Set(accountGroups.map((g) => g.name));
      const buckets = new Map<string, Account[]>();
      const goals: Account[] = [];
      const archived: Account[] = [];
      const soloInvestments = soloAccountIds(investmentHoldings);
      const worthInvestments = new Set(
        investmentHoldings.flatMap(({ accountId, unit }) => (unit === 'value' ? [accountId] : [])),
      );
      for (const account of listed) {
        const isSelected = account.id === singleSelectedId || selectedIdSet.has(account.id);
        // An investment on its own takes money through its own Buy or Add money,
        // which says what it bought; a filter still lists it.
        if (
          soloInvestments.has(account.id) &&
          !includeSolo &&
          !(forTransfer && worthInvestments.has(account.id)) &&
          !isMultiSelect &&
          !isSelected
        ) {
          continue;
        }
        if (account.type === 'goal') {
          // Archived goals drop out (a currently selected one stays visible);
          // active goals sit under their own pinned section, never a bank group.
          if (account.goalArchivedAt != null && !isSelected) continue;
          goals.push(account);
          continue;
        }
        // An archived account (a closed card, a settled loan) is history: it
        // is not offered as somewhere to put an entry (a currently selected one
        // stays visible, as with goals). A filter (multi-select) still lists it,
        // always in its own section last so ticking it does not move it,
        // because its transactions still count in the views being filtered.
        if (isAccountArchived(account)) {
          if (isMultiSelect) {
            archived.push(account);
            continue;
          }
          if (!isSelected) continue;
        }
        const key = account.accountGroup?.trim() || '__ungrouped__';
        const list = buckets.get(key) ?? [];
        list.push(account);
        buckets.set(key, list);
      }
      const out: Section[] = [];
      for (const group of accountGroups) {
        const list = buckets.get(group.name);
        if (list && list.length > 0) {
          out.push({ key: group.id, label: group.name, accounts: list });
        }
      }
      for (const [key, list] of buckets) {
        if (key === '__ungrouped__') continue;
        if (groupNames.has(key)) continue;
        out.push({ key, label: key, accounts: list });
      }
      const ungrouped = buckets.get('__ungrouped__');
      if (ungrouped && ungrouped.length > 0) {
        out.push({
          key: '__ungrouped__',
          label:
            out.length > 0
              ? String(I18n.t('common.ungrouped'))
              : // Tells them apart from the choices above.
                hasChoices
                ? label
                : '',
          accounts: ungrouped,
        });
      }
      if (goals.length > 0) {
        out.push({
          key: '__goals__',
          label: String(I18n.t('goals.picker_group')),
          accounts: goals,
        });
      }
      if (archived.length > 0) {
        out.push({
          key: '__archived__',
          label: String(I18n.t('accounts.archived_section')),
          accounts: archived,
        });
      }
      return out;
    };
    const isInvestment = ({ type }: Account) => type === 'investment';
    return {
      accounts: sectionsOf(
        accounts.filter((account) => !isInvestment(account)),
        String(I18n.t('accounts.title')),
      ),
      investments: sectionsOf(
        accounts.filter(isInvestment),
        String(I18n.t('assets.tab_investments')),
      ),
    };
  }, [
    accounts,
    accountGroups,
    forTransfer,
    hasChoices,
    includeSolo,
    investmentHoldings,
    isMultiSelect,
    selectedIdSet,
    singleSelectedId,
  ]);

  // Opens on the side of what is picked, and on Accounts otherwise.
  const picked = accounts.filter(({ id }) => id === singleSelectedId || selectedIdSet.has(id));
  const selectedIsInvestment =
    picked.length > 0 && picked.every(({ type }) => type === 'investment');
  // Kept while it is open: clearing what is ticked is no reason to turn the page.
  const opensOn: PickerSide = selectedIsInvestment ? 'investments' : 'accounts';
  const [pickedSide, setPickedSide] = useState(opensOn);
  const [wasVisible, setWasVisible] = useState(visible);
  if (wasVisible !== visible) {
    setWasVisible(visible);
    if (visible) setPickedSide(opensOn);
  }
  const hasBothSides = sectionsBySide.accounts.length > 0 && sectionsBySide.investments.length > 0;
  const side: PickerSide = hasBothSides
    ? pickedSide
    : sectionsBySide.investments.length > 0
      ? 'investments'
      : 'accounts';

  // A hidden overlay renders nothing, so don't build its rows either. Hosts keep
  // the picker mounted and re-render it with their own state (the quick-add
  // sheet does as it closes on save), and with a few dozen accounts building
  // that tree only to discard it was a real slice of the save.
  if (overlay && !visible) return null;

  const sheetContent = (
    <View style={styles.backdrop}>
      {/* Keep dismissal outside the list's responder ancestry: a wrapping
          Pressable can claim Android swipes that start between account tiles. */}
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessible={false} />
      <View style={[styles.sheet, sheetColumnStyle]}>
        {/* The bottom inset pads the list rather than the card, so rows run
            to the screen edge instead of stopping mid-tile above an empty
            band, and the last row still scrolls clear of the home indicator. */}
        <View className="bg-card rounded-t-[28px] flex-1">
          <View className="px-5 pt-5 pb-5 flex-row items-center gap-2">
            {/* The two sides are the title; what it is for goes small above them. */}
            {hasBothSides ? (
              <View className="shrink">
                {title ? (
                  <Text variant="caption" tone="muted" numberOfLines={1}>
                    {title}
                  </Text>
                ) : null}
                <TitleTabs
                  value={side}
                  onChange={setPickedSide}
                  options={[
                    { value: 'accounts', label: String(I18n.t('assets.tab_accounts')) },
                    { value: 'investments', label: String(I18n.t('assets.tab_investments')) },
                  ]}
                />
              </View>
            ) : (
              <Text variant="subheading" numberOfLines={1} className="shrink">
                {title ?? I18n.t('accounts.title')}
              </Text>
            )}
            {isMultiSelect && props.onClear && selectedIdSet.size > 0 ? (
              <Pressable
                onPress={() => {
                  void triggerHaptic('selection');
                  props.onClear!();
                }}
                accessibilityRole="button"
                accessibilityLabel={I18n.t('common.clear')}
                className="shrink-0 rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 active:opacity-85"
              >
                <Text variant="caption" numberOfLines={1} className="text-primary font-medium">
                  {I18n.t('common.clear')}
                </Text>
              </Pressable>
            ) : null}
            <View className="flex-1" />
            {/* Hides the balances outright rather than masking them, so the
                tiles go back to one line. The choice is saved for every
                picker in the app. */}
            <Pressable
              onPress={handleToggleBalances}
              accessibilityRole="button"
              accessibilityLabel={I18n.t(
                showBalances ? 'accounts.hide_balances' : 'accounts.show_balances',
              )}
              hitSlop={8}
              className="h-9 w-9 rounded-full items-center justify-center bg-secondary/50 active:opacity-70"
            >
              {showBalances ? (
                <Eye size={18} color={themeColors.textMuted} />
              ) : (
                <EyeOff size={18} color={themeColors.textMuted} />
              )}
            </Pressable>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel={I18n.t('common.close')}
              hitSlop={8}
              className="h-9 w-9 rounded-full items-center justify-center bg-secondary/50 active:opacity-70"
            >
              <X size={18} color={themeColors.textMuted} />
            </Pressable>
          </View>
          <AccountPickerSections
            // Each side starts at its top.
            key={side}
            choices={choices}
            sections={sectionsBySide[side]}
            showBalances={showBalances}
            cashOnly={includeSolo}
            bottomInset={Math.max(insets.bottom, 16) + 8}
            disabledId={disabledId}
            isAccountSelected={isAccountSelected}
            onPressAccount={handleAccountPress}
          />
        </View>
      </View>
    </View>
  );

  if (overlay) {
    return <View style={styles.absoluteFill}>{sheetContent}</View>;
  }

  return (
    <ThemeModal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      {sheetContent}
    </ThemeModal>
  );
}
