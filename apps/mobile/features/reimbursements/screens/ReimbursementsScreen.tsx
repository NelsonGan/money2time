import { Check, ChevronDown, ChevronUp, RotateCcw, Settings2, Share2 } from 'lucide-react-native';
import React, { useCallback, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { EmptyState } from '~/components/feedback/EmptyState';
import { CategoryEmoji, SettingsHeader, SettingsPageLayout, Text } from '~/components/ui';
import { FatButton } from '~/components/ui/fat-button';
import { useSettingsBottomNavInset } from '~/components/ui/settings';
import { useApp, useTransactions } from '~/context/AppContext';
import {
  bucketReimbursements,
  byRecorded,
  owedByCurrency,
  pendingReimbursementTotal,
  refundsByExpense,
  shareOutPayment,
  withAmountLeft,
} from '~/features/reimbursements/lib/reimbursementMath';
import {
  OwedAmount,
  PaidBar,
  type PaymentLine,
  PaymentLines,
  SettledDisc,
} from '~/features/transactions/components/PartPayments';
import {
  type PaymentResult,
  PaymentSheet,
  type PaymentTarget,
} from '~/features/transactions/components/PaymentSheet';
import { pickPaybackAccountId } from '~/features/transactions/lib/entryDefaults';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { triggerHaptic } from '~/services/haptics';
import { exportPendingReimbursements } from '~/services/reimbursementExportService';
import type { TransactionWithRelations } from '~/types';
import { cn } from '~/utils';
import { currencySymbolForCode } from '~/utils/currency';
import { formatDayHeaderParts } from '~/utils/dayHeader';
import { dayKeyFromIsoLocal, formatCurrency, formatRelativeDate } from '~/utils/formatters';

interface ReimbursementsScreenProps {
  /** Omitted when the page sits in the bottom bar, which hides the back button. */
  onBack?: () => void;
  onOpenSettings: () => void;
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
  },
  actionBar: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 16,
  },
});

const formatNative = (value: number, currency: string) =>
  formatCurrency(value, currencySymbolForCode(currency));

const rowTitle = (transaction: TransactionWithRelations): string =>
  transaction.note?.trim() || transaction.categoryName || String(I18n.t('reimbursements.untitled'));

/** Where a claim's money lands unless told otherwise: the account it was paid from. */
const accountOf = (transaction: TransactionWithRelations) =>
  transaction.reimbursementAccountId ?? transaction.accountId ?? null;

const flip = (ids: ReadonlySet<string>, id: string): ReadonlySet<string> => {
  const next = new Set(ids);
  if (!next.delete(id)) next.add(id);
  return next;
};

/**
 * The checklist of expenses waiting to be paid back, and the ones that have
 * been. Reached from the Settings grid.
 *
 * Tick one claim or several, then Mark paid records one payment for all of
 * them, in full or in part, on the same sheet Balances uses (PaymentSheet). The
 * count-as-spending preference sits behind the header gear rather than on the
 * page, mirroring Settle Up.
 *
 * The page opens for everyone. Flagging an expense in the first place is the
 * Pro gate (see the editor's options panel), so a free user who has never
 * flagged anything simply sees the empty state.
 */
export function ReimbursementsScreen({ onBack, onOpenSettings }: ReimbursementsScreenProps) {
  const themeColors = useThemeColors();
  const bottomNavInset = useSettingsBottomNavInset();
  // Mark paid sits just above the tab bar, whose inset has a gap of its own.
  const actionBarInset = useSettingsBottomNavInset(0);
  const { settings, accounts, getAccountById, recordReimbursements, unmarkTransactionReimbursed } =
    useApp();
  const { transactions } = useTransactions();

  const { waiting, settled, refunds } = useMemo(() => {
    const buckets = bucketReimbursements(transactions);
    return {
      waiting: buckets.pending,
      settled: buckets.settled,
      refunds: refundsByExpense(transactions),
    };
  }, [transactions]);
  // What the page adds up, exports and marks paid: only what is still owed.
  const pending = useMemo(
    () => waiting.map((transaction) => withAmountLeft(transaction, refunds.get(transaction.id))),
    [refunds, waiting],
  );
  const pendingTotal = useMemo(
    () => pendingReimbursementTotal(pending, settings.currencyCode),
    [pending, settings.currencyCode],
  );

  const [isExporting, setIsExporting] = useState(false);
  const [tickedIds, setTickedIds] = useState<ReadonlySet<string>>(() => new Set());
  // Claims paid in parts whose payments are shown.
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(() => new Set());
  // The claims are kept as the sheet opened on them: when one changed elsewhere
  // meanwhile, nothing is recorded and the page shows how they stand now.
  const [paying, setPaying] = useState<
    | (PaymentTarget & {
        claims: { id: string; date: string; left: number; currency: string }[];
      })
    | null
  >(null);

  // Read from what is pending, so a claim settled or deleted elsewhere
  // (another phone, the dashboard) stops counting.
  const ticked = pending.filter((transaction) => tickedIds.has(transaction.id));
  const allTicked = pending.length > 0 && ticked.length === pending.length;
  const tickedTotals = owedByCurrency(
    ticked.map(({ amount, currency }) => ({ left: amount, currency })),
  );
  const tickedText = tickedTotals
    .map(({ left, currency }) => formatNative(left, currency))
    .join(' + ');

  const handleExport = useCallback(async () => {
    if (isExporting || pending.length === 0) return;
    void triggerHaptic('selection');
    setIsExporting(true);
    try {
      const shared = await exportPendingReimbursements(pending);
      if (shared) {
        void trackEvent(AnalyticsEvents.REIMBURSEMENTS_EXPORTED, { count: pending.length });
      }
    } catch (error) {
      Alert.alert(
        I18n.t('data_management.export_excel_error_title'),
        error instanceof Error
          ? error.message
          : I18n.t('data_management.export_excel_error_message'),
      );
    } finally {
      setIsExporting(false);
    }
  }, [isExporting, pending]);

  const openPayment = () => {
    if (accounts.length === 0) {
      Alert.alert(I18n.t('reimbursements.no_account'));
      return;
    }
    // Claims that share an account go back to it, otherwise where paybacks
    // usually go.
    const first = accountOf(ticked[0]);
    const shared = ticked.every((transaction) => accountOf(transaction) === first) ? first : null;
    const oneCurrency = tickedTotals.length === 1;
    const { left, currency } = tickedTotals[0];
    setPaying({
      label: ticked.map(rowTitle).join(', '),
      owed: left,
      total: oneCurrency
        ? waiting.reduce((sum, { id, amount }) => (tickedIds.has(id) ? sum + amount : sum), 0)
        : left,
      currency,
      accountId: shared ?? pickPaybackAccountId(accounts, settings.defaultPaybackAccountId),
      pickDate: true,
      wholeAmountText: oneCurrency ? undefined : tickedText,
      claims: ticked.map((claim) => ({
        id: claim.id,
        date: claim.date,
        left: claim.amount,
        currency: claim.currency,
      })),
    });
  };

  const handleRecord = ({ amount, accountId, date }: PaymentResult) => {
    if (!paying) return;
    if (!accountId) {
      Alert.alert(I18n.t('reimbursements.no_account'));
      return;
    }
    const claimOf = new Map(paying.claims.map((claim) => [claim.id, claim]));
    const parts = (
      paying.wholeAmountText
        ? paying.claims.map(({ id, left }) => ({ id, amount: left }))
        : (shareOutPayment(paying.claims, amount) ?? [])
    ).map((part) => {
      const { left, currency } = claimOf.get(part.id)!;
      return { ...part, left, currency };
    });
    setPaying(null);
    if (recordReimbursements(parts, { accountId, date })) setTickedIds(new Set());
    else Alert.alert(I18n.t('errors.generic_operation_failed'));
  };

  const handleUndo = useCallback(
    (transaction: TransactionWithRelations, paymentId?: string) => {
      void triggerHaptic('warning');
      Alert.alert(I18n.t('reimbursements.undo_title'), I18n.t('reimbursements.undo_message'), [
        { text: I18n.t('common.cancel'), style: 'cancel' },
        {
          text: I18n.t('reimbursements.undo_action'),
          style: 'destructive',
          onPress: () => unmarkTransactionReimbursed(transaction.id, paymentId),
        },
      ]);
    },
    [unmarkTransactionReimbursed],
  );

  /** A claim's payments, oldest first. */
  const paymentsOf = (transaction: TransactionWithRelations): PaymentLine[] =>
    [...(refunds.get(transaction.id) ?? [])]
      .sort(byRecorded)
      .map(({ id, date, amount, currency }) => ({ id, date, amount, currency }));

  /** Takes back the payment it is drawn beside, the newest. */
  const renderUndo = (transaction: TransactionWithRelations, paymentId?: string) => (
    <Pressable
      onPress={() => handleUndo(transaction, paymentId)}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={`${I18n.t('reimbursements.undo_action')} · ${rowTitle(transaction)}`}
      className="h-8 w-8 items-center justify-center rounded-full bg-secondary/60 active:opacity-70"
    >
      <RotateCcw size={15} color={themeColors.textMuted} />
    </Pressable>
  );

  const renderIcon = (transaction: TransactionWithRelations) => (
    <CategoryEmoji icon={transaction.categoryIcon} size={22} className="text-[19px]" />
  );

  /** `claim.amount` is what is still owed; `waiting` has the whole of it. */
  const renderPending = (claim: TransactionWithRelations, index: number) => {
    const checked = tickedIds.has(claim.id);
    const total = waiting[index].amount;
    const payments = paymentsOf(claim);
    const partPaid = payments.length > 0;
    const newest = payments[payments.length - 1];
    if (newest) newest.action = renderUndo(claim, newest.id);
    return (
      <View
        key={claim.id}
        className={cn(checked && 'bg-primary/10', index > 0 && 'border-t border-border/20')}
      >
        <Pressable
          onPress={() => {
            void triggerHaptic('selection');
            setTickedIds((ids) => flip(ids, claim.id));
          }}
          accessibilityRole="checkbox"
          accessibilityState={{ checked }}
          className="flex-row items-center gap-3 px-4 py-3 active:opacity-70"
        >
          <CheckMark checked={checked} />
          <View className="h-10 w-10 items-center justify-center rounded-full bg-secondary/50">
            {renderIcon(claim)}
          </View>
          <View className="min-w-0 flex-1">
            <Text variant="bodyStrong" numberOfLines={1}>
              {rowTitle(claim)}
            </Text>
            <Text variant="caption" tone="muted" numberOfLines={1}>
              {formatRelativeDate(claim.date)}
            </Text>
          </View>
          <OwedAmount
            owed={claim.amount}
            total={total}
            currency={claim.currency}
            partPaid={partPaid}
          />
        </Pressable>
        {partPaid ? (
          <View className="pb-2 pl-[92px] pr-4">
            <PaidBar paid={total - claim.amount} total={total} currency={claim.currency} />
            <PaymentLines payments={payments} locale={settings.locale} />
          </View>
        ) : null}
      </View>
    );
  };

  const renderSettled = (transaction: TransactionWithRelations) => {
    const account = transaction.reimbursementAccountId
      ? getAccountById(transaction.reimbursementAccountId)
      : null;
    const payments = paymentsOf(transaction);
    const inParts = payments.length > 1;
    const open = inParts && expandedIds.has(transaction.id);
    const Chevron = open ? ChevronUp : ChevronDown;
    const lastPaid = formatDayHeaderParts(
      dayKeyFromIsoLocal(
        payments[payments.length - 1]?.date ?? transaction.reimbursedAt ?? transaction.date,
      ),
      settings.locale,
    ).dateLabel;
    const caption = inParts
      ? I18n.t('transactions.settleUp.paid_in_payments', { count: payments.length, date: lastPaid })
      : [I18n.t('transactions.settleUp.paid_on', { date: lastPaid }), account?.name]
          .filter(Boolean)
          .join(' · ');
    const newest = payments[payments.length - 1];
    if (inParts) newest!.action = renderUndo(transaction, newest!.id);
    // Undo stays out of the pressable header, where VoiceOver could not reach it.
    return (
      <View
        key={transaction.id}
        className="rounded-2xl border border-border/15 bg-secondary/20 px-4 py-3"
      >
        <View className="flex-row items-center gap-3">
          <Pressable
            disabled={!inParts}
            onPress={() => {
              void triggerHaptic('selection');
              setExpandedIds((ids) => flip(ids, transaction.id));
            }}
            accessibilityRole={inParts ? 'button' : undefined}
            accessibilityState={inParts ? { expanded: open } : undefined}
            className="min-w-0 flex-1 flex-row items-center gap-3 active:opacity-80"
          >
            <SettledDisc>{renderIcon(transaction)}</SettledDisc>
            <View className="min-w-0 flex-1">
              <Text variant="bodyStrong" numberOfLines={1}>
                {rowTitle(transaction)}
              </Text>
              <Text variant="caption" tone="muted" numberOfLines={1}>
                {caption}
              </Text>
            </View>
            <Text variant="bodyStrong" tone="muted">
              {formatNative(transaction.amount, transaction.currency)}
            </Text>
            {inParts ? <Chevron size={14} color={themeColors.textMuted} /> : null}
          </Pressable>
          {inParts ? null : renderUndo(transaction, newest?.id)}
        </View>
        {open ? (
          <View className="pl-[46px]">
            <PaymentLines payments={payments} locale={settings.locale} />
          </View>
        ) : null}
      </View>
    );
  };

  return (
    <SettingsPageLayout
      actionBar={
        ticked.length > 0 ? (
          <View style={[styles.actionBar, actionBarInset]}>
            <FatButton
              // Amounts in several currencies do not fit a long language; the sheet has them.
              label={[
                I18n.t('transactions.editor.split.mark_paid'),
                tickedTotals.length === 1 ? tickedText : null,
              ]
                .filter(Boolean)
                .join(' · ')}
              onPress={openPayment}
            />
          </View>
        ) : null
      }
    >
      <SettingsHeader
        className="px-5 pt-5 pb-3"
        onBack={onBack}
        title={I18n.t('reimbursements.title')}
        infoTooltip={I18n.t('reimbursements.subtitle')}
        rightAccessory={
          <View className="flex-row items-center gap-2">
            {pending.length > 0 ? (
              <Pressable
                onPress={() => void handleExport()}
                disabled={isExporting}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={I18n.t('reimbursements.export_label')}
                accessibilityState={{ disabled: isExporting, busy: isExporting }}
                className="h-9 w-9 items-center justify-center rounded-full bg-secondary/60 active:opacity-70"
              >
                <Share2 size={17} color={themeColors.textMuted} />
              </Pressable>
            ) : null}
            <Pressable
              onPress={() => {
                void triggerHaptic('selection');
                onOpenSettings();
              }}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={I18n.t('reimbursements.settings_title')}
              className="h-9 w-9 items-center justify-center rounded-full bg-secondary/60 active:opacity-70"
            >
              <Settings2 size={18} color={themeColors.textMuted} />
            </Pressable>
          </View>
        }
      />

      <ScrollView
        className="flex-1"
        contentContainerStyle={[styles.scrollContent, ticked.length > 0 ? null : bottomNavInset]}
      >
        {pending.length === 0 && settled.length === 0 ? (
          <View className="mt-6">
            <EmptyState
              title={I18n.t('reimbursements.empty_title')}
              message={I18n.t('reimbursements.empty_message')}
              mascotName="receipt"
            />
          </View>
        ) : null}

        {pending.length > 0 ? (
          <View className="mt-4">
            <View className="flex-row items-center gap-3">
              {pending.length > 1 ? (
                <Pressable
                  onPress={() => {
                    void triggerHaptic('selection');
                    setTickedIds(allTicked ? new Set() : new Set(pending.map(({ id }) => id)));
                  }}
                  hitSlop={12}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: allTicked }}
                  accessibilityLabel={I18n.t('reimbursements.pending_title')}
                  className="ml-[15px] active:opacity-70"
                >
                  <CheckMark checked={allTicked} />
                </Pressable>
              ) : null}
              <Text variant="bodyStrong" numberOfLines={1} className="flex-1">
                {I18n.t('reimbursements.pending_title')}
              </Text>
              {pendingTotal != null ? (
                <Text variant="bodyStrong">
                  {formatNative(pendingTotal, settings.currencyCode)}
                </Text>
              ) : null}
            </View>
            <View className="mt-3 overflow-hidden rounded-2xl border border-border/25 bg-card/60">
              {pending.map(renderPending)}
            </View>
          </View>
        ) : null}

        {settled.length > 0 ? (
          <View className="mb-4 mt-6">
            <Text variant="bodyStrong">{I18n.t('reimbursements.settled_title')}</Text>
            <View className="mt-3 gap-2">{settled.map(renderSettled)}</View>
          </View>
        ) : null}
      </ScrollView>

      <PaymentSheet target={paying} onClose={() => setPaying(null)} onRecord={handleRecord} />
    </SettingsPageLayout>
  );
}

function CheckMark({ checked }: { checked: boolean }) {
  return (
    <View
      className={cn(
        'h-[22px] w-[22px] items-center justify-center rounded-full border',
        checked ? 'border-primary bg-primary' : 'border-muted-foreground/40 bg-card',
      )}
    >
      {checked ? <Check size={14} strokeWidth={3} color="#fff" /> : null}
    </View>
  );
}
