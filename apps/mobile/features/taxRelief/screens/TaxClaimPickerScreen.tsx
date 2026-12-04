import React, { useCallback, useMemo, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TabletContentContainer } from '~/components/layout/TabletContentContainer';
import { FatButton, SegmentedToggle, SettingsHeader, Text } from '~/components/ui';
import { PRO_LIMITS } from '~/constants/proLimits';
import { useApp, useTransactions } from '~/context/AppContext';
import { useIsPro } from '~/context/ProContext';
import { ActivityTransactionList } from '~/features/transactions/components/ActivityTransactionList';
import { useProGate } from '~/hooks/useProGate';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import type { TransactionWithRelations } from '~/types';

import { useTaxClaimCount } from '../hooks/useTaxClaimCount';
import { useTaxProfileView } from '../hooks/useTaxProfileView';
import { lineTitle } from '../lib/copy';
import { claimableEntries, matchesLine } from '../lib/suggest';

interface TaxClaimPickerScreenProps {
  profileId: string;
  lineKey: string;
  suggestedOnly?: boolean;
  onClose: () => void;
}

/**
 * Picks the year's entries to claim on one line: the likely ones first, or all
 * of the year's expenses (income, for an income line). Entries claimed on
 * another line of the profile are left out; ones on this line start ticked, so
 * unticking takes them off.
 */
export function TaxClaimPickerScreen({
  profileId,
  lineKey,
  suggestedOnly = true,
  onClose,
}: TaxClaimPickerScreenProps) {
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
          .map((claim) => [claim.transaction?.id ?? '', claim.claim.id]),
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
  const suggested = useMemo(
    () =>
      line
        ? candidates.filter((entry) => onThisLine.has(entry.id) || matchesLine(entry, line))
        : [],
    [candidates, line, onThisLine],
  );
  const [scope, setScope] = useState<'suggested' | 'all'>(
    suggestedOnly && suggested.length > onThisLine.size ? 'suggested' : 'all',
  );
  const shown = scope === 'suggested' ? suggested : candidates;

  const toggleOne = useCallback((transaction: TransactionWithRelations) => {
    setSelectedIds((prev) =>
      prev.includes(transaction.id)
        ? prev.filter((id) => id !== transaction.id)
        : [...prev, transaction.id],
    );
  }, []);
  const toggleDay = useCallback((ids: string[]) => {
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
    const toRemove = [...onThisLine.entries()]
      .filter(([transactionId]) => !selectedIds.includes(transactionId))
      .map(([, claimId]) => claimId);
    // Removals always apply; adds past the free limit open the paywall instead.
    if (toRemove.length > 0) removeTaxClaims(toRemove);
    if (toAdd.length > 0) {
      if (!isPro && claimCount - toRemove.length + toAdd.length > PRO_LIMITS.FREE_MAX_TAX_CLAIMS) {
        checkLimit('tax_claims', PRO_LIMITS.FREE_MAX_TAX_CLAIMS);
        return;
      }
      claimTaxTransactions(profileId, line.key, toAdd);
      void trackEvent(AnalyticsEvents.TAX_CLAIMS_ADDED, {
        line: line.key,
        count: toAdd.length,
        source: 'picker',
      });
    }
    onClose();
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
  ]);

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      <TabletContentContainer style={{ flex: 1 }}>
        <SettingsHeader
          className="px-5 pt-5 pb-3"
          title={line ? I18n.t('tax_relief.picker.title', { line: lineTitle(line) }) : ''}
          onBack={onClose}
        />
        <View className="px-5 pb-2">
          <SegmentedToggle
            value={scope}
            onChange={setScope}
            options={[
              { value: 'suggested', label: I18n.t('tax_relief.picker.suggested') },
              { value: 'all', label: I18n.t('tax_relief.picker.all', { year }) },
            ]}
          />
        </View>
        <View className="flex-1">
          <ActivityTransactionList
            transactions={shown}
            displaySettings={settings}
            getDisplayValueForTransaction={getDisplayValueForTransaction}
            getTrueHourlyRateForDate={getTrueHourlyRateForDate}
            reimbursementsCountAsExpense={settings.reimbursementsCountAsExpense}
            onTransactionPress={toggleOne}
            onToggleDaySelection={toggleDay}
            selectedTransactionIds={selectedIds}
            selectionMode
            emptyTitle={
              scope === 'suggested'
                ? I18n.t('tax_relief.picker.empty_suggested', { year })
                : I18n.t('tax_relief.picker.empty', { year })
            }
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
