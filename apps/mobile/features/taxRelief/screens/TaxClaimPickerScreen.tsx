import React, { useCallback, useMemo, useState } from 'react';
import { Alert, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TabletContentContainer } from '~/components/layout/TabletContentContainer';
import { FatButton, SettingsHeader, Text } from '~/components/ui';
import { PRO_LIMITS } from '~/constants/proLimits';
import { useApp, useTransactions } from '~/context/AppContext';
import { useIsPro } from '~/context/ProContext';
import { ActivityTransactionList } from '~/features/transactions/components/ActivityTransactionList';
import { useProGate } from '~/hooks/useProGate';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { triggerHaptic } from '~/services/haptics';
import type { TransactionWithRelations } from '~/types';
import { dayKeyFromIsoLocal } from '~/utils/formatters';

import { useTaxClaimCount } from '../hooks/useTaxClaimCount';
import { useTaxProfileView } from '../hooks/useTaxProfileView';
import { entryClaimLabel, roundMoney } from '../lib/claimMath';
import { lineTitle } from '../lib/copy';
import { claimableEntries } from '../lib/entries';

interface TaxClaimPickerScreenProps {
  profileId: string;
  lineKey: string;
  onClose: () => void;
}

/**
 * Picks the year's entries to claim on one line: its expenses (income, for an
 * income line). Each one picked becomes an amount of its own, filled in from
 * it. Entries tagged on another line of the profile are left out; ones on
 * this line start ticked, so unticking takes their amount off (asking first
 * when receipts were added to it).
 */
export function TaxClaimPickerScreen({ profileId, lineKey, onClose }: TaxClaimPickerScreenProps) {
  const insets = useSafeAreaInsets();
  const isPro = useIsPro();
  const { checkLimit } = useProGate();
  const {
    settings,
    getDisplayValueForTransaction,
    getTrueHourlyRateForDate,
    claimTaxTransactions,
    removeTaxClaims,
  } = useApp();
  const { transactions } = useTransactions();
  const view = useTaxProfileView(profileId);
  const claimCount = useTaxClaimCount();
  const line = view?.lineByKey.get(lineKey) ?? null;

  const onThisLine = useMemo(
    () =>
      new Map(
        (view?.claimsByLine.get(lineKey) ?? [])
          .filter((claim) => claim.transaction)
          .map((claim) => [claim.transaction?.id ?? '', claim.claim]),
      ),
    [lineKey, view],
  );
  const [selectedIds, setSelectedIds] = useState<string[]>(() => [...onThisLine.keys()]);

  const year = view?.profile.year ?? new Date().getFullYear();
  const candidates = useMemo(() => {
    if (!view || !line) return [];
    return claimableEntries(transactions, line, year).filter(
      (entry) => onThisLine.has(entry.id) || !view.claimedIds.has(entry.id),
    );
  }, [line, onThisLine, transactions, view, year]);

  const toggleOne = useCallback((transaction: TransactionWithRelations) => {
    void triggerHaptic('selection');
    setSelectedIds((prev) =>
      prev.includes(transaction.id)
        ? prev.filter((id) => id !== transaction.id)
        : [...prev, transaction.id],
    );
  }, []);
  const toggleDay = useCallback((ids: string[]) => {
    void triggerHaptic('selection');
    setSelectedIds((prev) => {
      const set = new Set(prev);
      const allSelected = ids.every((id) => set.has(id));
      if (allSelected) ids.forEach((id) => set.delete(id));
      else ids.forEach((id) => set.add(id));
      return [...set];
    });
  }, []);

  const save = useCallback(() => {
    if (!line) return;
    const toAdd = selectedIds.filter((id) => !onThisLine.has(id));
    const unticked = [...onThisLine.entries()]
      .filter(([transactionId]) => !selectedIds.includes(transactionId))
      .map(([, claim]) => claim);
    const commit = () => {
      // Removals always apply; adds past the free limit open the paywall instead.
      if (unticked.length > 0) removeTaxClaims(unticked.map((claim) => claim.id));
      if (toAdd.length > 0) {
        if (
          !isPro &&
          claimCount - unticked.length + toAdd.length > PRO_LIMITS.FREE_MAX_TAX_CLAIMS
        ) {
          checkLimit('tax_claims', PRO_LIMITS.FREE_MAX_TAX_CLAIMS);
          return;
        }
        const byId = new Map(transactions.map((entry) => [entry.id, entry]));
        claimTaxTransactions(
          profileId,
          line.key,
          toAdd.flatMap((transactionId) => {
            const entry = byId.get(transactionId);
            if (!entry) return [];
            const value = view?.entryValue(transactionId);
            return [
              {
                transactionId,
                amount: value != null ? roundMoney(value) : null,
                label: entryClaimLabel(entry),
                date: dayKeyFromIsoLocal(entry.date),
              },
            ];
          }),
        );
        void trackEvent(AnalyticsEvents.TAX_CLAIMS_ADDED, {
          line: line.key,
          count: toAdd.length,
          source: 'picker',
        });
      }
      onClose();
    };
    // An entry unticked takes its amount off the line, with any receipts the
    // user added to it: say so first.
    const withReceipts = unticked.filter((claim) => claim.receiptUris.length > 0).length;
    if (withReceipts === 0) {
      commit();
      return;
    }
    void triggerHaptic('warning');
    Alert.alert(
      I18n.t('tax_relief.picker.remove_with_receipts_title'),
      withReceipts === 1
        ? I18n.t('tax_relief.picker.remove_with_receipts_one')
        : I18n.t('tax_relief.picker.remove_with_receipts', { count: withReceipts }),
      [
        { text: I18n.t('common.cancel'), style: 'cancel' },
        { text: I18n.t('tax_relief.line.remove'), style: 'destructive', onPress: commit },
      ],
    );
  }, [
    checkLimit,
    claimTaxTransactions,
    isPro,
    line,
    onClose,
    onThisLine,
    profileId,
    removeTaxClaims,
    selectedIds,
    claimCount,
    transactions,
    view,
  ]);

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      <TabletContentContainer style={{ flex: 1 }}>
        <SettingsHeader
          className="px-5 pt-5 pb-3"
          title={line ? I18n.t('tax_relief.picker.title', { line: lineTitle(line) }) : ''}
          onBack={onClose}
        />
        <View className="flex-1">
          <ActivityTransactionList
            transactions={candidates}
            displaySettings={settings}
            getDisplayValueForTransaction={getDisplayValueForTransaction}
            getTrueHourlyRateForDate={getTrueHourlyRateForDate}
            reimbursementsCountAsExpense={settings.reimbursementsCountAsExpense}
            onTransactionPress={toggleOne}
            onToggleDaySelection={toggleDay}
            selectedTransactionIds={selectedIds}
            selectionMode
            emptyTitle={I18n.t('tax_relief.picker.empty', { year })}
            emptyMessage=""
            contentPaddingBottom={24}
            disableItemAnimations
            compactItems
          />
        </View>
        <View
          className="border-t border-border/30 bg-background px-5 pt-3"
          style={{ paddingBottom: Math.max(insets.bottom, 12) }}
        >
          {!isPro ? (
            <Text variant="caption" tone="muted" className="mb-2 text-center">
              {I18n.t('tax_relief.picker.free_left', {
                count: Math.max(
                  0,
                  PRO_LIMITS.FREE_MAX_TAX_CLAIMS -
                    (claimCount - onThisLine.size + selectedIds.length),
                ),
                limit: PRO_LIMITS.FREE_MAX_TAX_CLAIMS,
              })}
            </Text>
          ) : null}
          <FatButton
            label={`${I18n.t('tax_relief.picker.save')} · ${I18n.t('tax_relief.picker.selected', {
              count: selectedIds.length,
            })}`}
            onPress={save}
            haptic="success"
          />
        </View>
      </TabletContentContainer>
    </View>
  );
}
