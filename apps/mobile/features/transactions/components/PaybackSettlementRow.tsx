import { ArrowRight, ChevronDown, ChevronRight, ChevronUp, UsersRound } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import type { TransactionDisplaySettings } from '~/features/transactions/components/ActivityTransactionList';
import { PersonAvatar } from '~/features/transactions/components/PersonAvatar';
import {
  LONG_PRESS_DELAY_MS,
  TransactionAccountBadge,
} from '~/features/transactions/components/TransactionItem';
import { debtPartyKey } from '~/features/transactions/lib/debtParty';
import { isPaybackRow, type PaybackLink } from '~/features/transactions/lib/paybackGroups';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { Account, TransactionWithRelations } from '~/types';
import { cn } from '~/utils';
import { currencySymbolForCode } from '~/utils/currency';
import { formatAmount, formatCurrency, normalizeMoneyAmount } from '~/utils/formatters';

interface PaybackSettlementRowProps {
  /** Everyone whose shares it paid: one person, or several in one settlement. */
  personNames: readonly string[];
  personKey: string | null;
  albumGroupId: string | null;
  albumName: string | null;
  billCount: number;
  transactions: TransactionWithRelations[];
  paybackIndex: ReadonlyMap<string, PaybackLink>;
  /** Open regardless of the toggle (it holds the row the list is flashing). */
  forceOpen: boolean;
  onPressTransaction?: (transaction: TransactionWithRelations) => void;
  onLongPressTransaction?: (transaction: TransactionWithRelations) => void;
  /** Long press on the card header: start selecting the underlying transfers. */
  onLongPress?: () => void;
  /** Navigate to the shared album for this group settlement, when available. */
  onOpenAlbum?: () => void;
  compact: boolean;
  settings: TransactionDisplaySettings;
}

/**
 * Total destination-currency amount when every row is a cross-currency transfer
 * into the same destination currency (different from the single source currency),
 * so the user can match the lump sum against their receiving account statement.
 */
function destinationTotalOf(
  transactions: readonly TransactionWithRelations[],
  fromTotals: ReadonlyMap<string, number>,
  getAccountById: (id: string) => Account | undefined,
): { currency: string; amount: number } | null {
  if (fromTotals.size !== 1) return null;
  const [fromCurrency] = fromTotals.keys();
  let toCurrency: string | null = null;
  let total = 0;
  for (const tx of transactions) {
    if (isPaybackRow(tx) || tx.toAmount == null || !tx.toAccountId) return null;
    const accountCurrency = getAccountById(tx.toAccountId)?.currency ?? null;
    if (!accountCurrency || accountCurrency === fromCurrency) return null;
    if (toCurrency === null) toCurrency = accountCurrency;
    else if (toCurrency !== accountCurrency) return null;
    total += tx.toAmount;
  }
  if (!toCurrency) return null;
  return { currency: toCurrency, amount: normalizeMoneyAmount(total) };
}

/**
 * A person's lump-sum payback covering two or more bills on one day (such as
 * settling up a shared album/group debt or settling multiple bills with a
 * friend). Shows the person, group/bill count, account flow, and total lump
 * sum; tapping expands a clean bill-by-bill breakdown inside the same card.
 */
export function PaybackSettlementRow({
  personNames,
  personKey,
  albumGroupId,
  albumName,
  billCount,
  transactions,
  paybackIndex,
  forceOpen,
  onPressTransaction,
  onLongPressTransaction,
  onLongPress,
  onOpenAlbum,
  compact,
  settings,
}: PaybackSettlementRowProps) {
  const themeColors = useThemeColors();
  const { getAccountById } = useApp();
  const [open, setOpen] = useState(false);
  const expanded = open || forceOpen;

  const totals = new Map<string, number>();
  for (const tx of transactions) {
    totals.set(tx.currency, (totals.get(tx.currency) ?? 0) + tx.amount);
  }
  const destinationTotal = destinationTotalOf(transactions, totals, getAccountById);

  const personName = personNames.length ? personNames.join(', ') : null;
  const displayName = personName ?? I18n.t('transactions.settleUp.someone');
  // Match the avatar color used in Balances & Settle Up for the same person.
  const avatarPartyKey = personName ? debtPartyKey(personName) : (personKey ?? '');
  const billsLabel = I18n.t('transactions.settleUp.payback_bills', { count: billCount });
  const subtitle = albumName
    ? `${albumName} · ${billsLabel}`
    : `${I18n.t('transactions.settleUp.section_paid')} · ${billsLabel}`;

  const Chevron = expanded ? ChevronUp : ChevronDown;

  // Source and destination account summary across all bills in this lump sum,
  // including any same-account payback rows mixed with cross-account transfers.
  const moved = transactions.filter((tx) => !isPaybackRow(tx));
  const firstSource = moved[0] ?? transactions[0];
  const fromIds = new Set(transactions.map((tx) => tx.fromAccountId ?? ''));
  const fromAccount = firstSource?.fromAccountId
    ? getAccountById(firstSource.fromAccountId)
    : undefined;
  const fromName: string =
    firstSource?.fromAccountName || fromAccount?.name || I18n.t('common.no_account');
  const fromLabel = fromIds.size > 1 ? `${fromName} +${fromIds.size - 1}` : fromName;

  const firstMoved = moved[0];
  const toIds = new Set(transactions.map((tx) => tx.toAccountId ?? ''));
  const toAccount = firstMoved?.toAccountId ? getAccountById(firstMoved.toAccountId) : undefined;
  const toName: string =
    firstMoved?.toAccountName || toAccount?.name || I18n.t('common.no_account');
  const toLabel = toIds.size > 1 ? `${toName} +${toIds.size - 1}` : toName;
  const badgeClassName = compact ? 'min-w-[40px] shrink' : 'min-w-[44px] shrink';

  const totalLines = [...totals].map(([currency, total]) =>
    formatAmount(normalizeMoneyAmount(total), settings, {
      neutralSign: true,
      trueHourlyRate: 0,
      currencyCode: currency,
    }),
  );
  const destinationText = destinationTotal
    ? `→ ${formatCurrency(destinationTotal.amount, currencySymbolForCode(destinationTotal.currency))}`
    : null;
  const headerA11yLabel = [displayName, subtitle, totalLines.join(' + '), destinationText]
    .filter(Boolean)
    .join(', ');

  return (
    <View
      className={cn(
        'border border-success/20 bg-success/5 shadow-soft overflow-hidden',
        compact ? 'mb-1 rounded-[18px]' : 'mb-1.5 rounded-[22px]',
      )}
    >
      <Pressable
        onPress={() => {
          void triggerHaptic('selection');
          setOpen(!expanded);
        }}
        onLongPress={
          onLongPress
            ? () => {
                void triggerHaptic('medium');
                onLongPress();
              }
            : undefined
        }
        delayLongPress={LONG_PRESS_DELAY_MS}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={headerA11yLabel}
        className={cn(
          'flex-row items-center active:opacity-80',
          compact ? 'gap-2 py-2 pl-2.5 pr-2.5' : 'gap-3 py-3 pl-0 pr-3.5',
        )}
      >
        {!compact ? (
          <View
            className="ml-1 w-[3px] self-stretch rounded-full"
            style={{ backgroundColor: themeColors.success, opacity: 0.5 }}
          />
        ) : null}
        <View className="relative shrink-0">
          <PersonAvatar name={personName} partyKey={avatarPartyKey} size={compact ? 32 : 40} />
          <View className="absolute -bottom-1 -right-1 h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-background bg-success px-1">
            <Text className="text-[10px] font-bold leading-[12px] text-white">{billCount}</Text>
          </View>
        </View>
        <View className="min-w-0 flex-1 pr-1">
          <View className="flex-row items-center gap-1.5">
            <Text
              variant="bodyStrong"
              numberOfLines={1}
              className={cn(
                'shrink text-foreground',
                compact ? 'text-[13px] leading-[16px]' : 'text-[15px] leading-[20px]',
              )}
            >
              {displayName}
            </Text>
            {albumGroupId ? (
              <UsersRound size={compact ? 11 : 12} color={themeColors.textMuted} />
            ) : null}
          </View>
          <Text
            variant="caption"
            tone="muted"
            numberOfLines={1}
            className={compact ? '' : 'mt-0.5'}
          >
            {subtitle}
          </Text>
          {firstMoved ? (
            <View
              collapsable={false}
              accessibilityLabel={`${fromLabel} → ${toLabel}`}
              className={cn(
                'min-w-0 flex-row items-center gap-1',
                compact ? 'mt-[2px]' : 'mt-[3px]',
              )}
            >
              <TransactionAccountBadge
                account={fromAccount}
                label={fromLabel}
                compact={compact}
                className={badgeClassName}
              />
              <View className="shrink-0">
                <ArrowRight size={compact ? 10 : 12} color={themeColors.textMuted} />
              </View>
              <TransactionAccountBadge
                account={toAccount}
                label={toLabel}
                compact={compact}
                className={badgeClassName}
              />
            </View>
          ) : (
            <TransactionAccountBadge
              account={fromAccount}
              label={fromLabel}
              compact={compact}
              className={compact ? 'mt-[2px]' : 'mt-[3px]'}
            />
          )}
        </View>
        <View className="shrink-0 items-end">
          {totalLines.map((line, lineIndex) => (
            <Text
              key={`${lineIndex}:${line}`}
              variant="mono"
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
              className={cn(
                'text-foreground',
                compact ? 'text-[13px] leading-[16px]' : 'text-[15px] leading-[20px]',
              )}
            >
              {line}
            </Text>
          ))}
          {destinationText ? (
            <Text
              variant="label"
              tone="muted"
              numberOfLines={1}
              className={compact ? '' : 'mt-0.5'}
            >
              {destinationText}
            </Text>
          ) : null}
        </View>
        <Chevron size={16} color={themeColors.textMuted} />
      </Pressable>

      {expanded ? (
        <View className={cn(compact ? 'pb-2 pl-4 pr-2.5' : 'pb-3 pl-5 pr-3.5')}>
          <View className="border-l-2 border-success/25 pl-3">
            {transactions.map((tx, index) => {
              const link = paybackIndex.get(tx.id);
              const billTitle =
                link?.billTitle ?? tx.note ?? I18n.t('transactions.settleUp.untitled_bill');
              const rowIsVirtual = isPaybackRow(tx);
              const txFromAccount = tx.fromAccountId ? getAccountById(tx.fromAccountId) : undefined;
              const txToAccount = tx.toAccountId ? getAccountById(tx.toAccountId) : undefined;
              const txFromName =
                tx.fromAccountName || txFromAccount?.name || I18n.t('common.no_account');
              const txToName = tx.toAccountName || txToAccount?.name || I18n.t('common.no_account');
              const accountFlow = rowIsVirtual
                ? `${I18n.t('transactions.settleUp.section_paid')} · ${txFromName}`
                : `${txFromName} → ${txToName}`;
              const txFlow =
                personNames.length > 1 && link?.personName
                  ? `${link.personName} · ${accountFlow}`
                  : accountFlow;
              const txAmountText = formatAmount(normalizeMoneyAmount(tx.amount), settings, {
                neutralSign: true,
                trueHourlyRate: 0,
                currencyCode: tx.currency,
              });
              const txToCurrency =
                !rowIsVirtual && tx.toAmount != null && tx.toAccountId
                  ? getAccountById(tx.toAccountId)?.currency
                  : undefined;
              const txToText =
                txToCurrency && txToCurrency !== tx.currency && tx.toAmount != null
                  ? `→ ${formatCurrency(normalizeMoneyAmount(tx.toAmount), currencySymbolForCode(txToCurrency))}`
                  : null;

              return (
                <Pressable
                  key={tx.id}
                  onPress={onPressTransaction ? () => onPressTransaction(tx) : undefined}
                  onLongPress={
                    !rowIsVirtual && onLongPressTransaction
                      ? () => {
                          void triggerHaptic('medium');
                          onLongPressTransaction(tx);
                        }
                      : undefined
                  }
                  delayLongPress={LONG_PRESS_DELAY_MS}
                  accessibilityRole="button"
                  accessibilityLabel={`${billTitle}, ${txFlow}, ${txAmountText}`}
                  className={cn(
                    'flex-row items-center justify-between gap-2 active:opacity-70',
                    compact ? 'py-1.5' : 'py-2',
                    index > 0 ? 'border-t border-success/10' : null,
                  )}
                >
                  <View className="min-w-0 flex-1">
                    <Text
                      variant="bodyStrong"
                      numberOfLines={1}
                      className={cn(
                        'text-foreground',
                        compact ? 'text-[12px] leading-[15px]' : 'text-[13.5px] leading-[18px]',
                      )}
                    >
                      {billTitle}
                    </Text>
                    <Text
                      variant="caption"
                      tone="muted"
                      numberOfLines={1}
                      className={compact ? 'text-[10.5px]' : 'text-[11.5px]'}
                    >
                      {txFlow}
                    </Text>
                  </View>
                  <View className="shrink-0 items-end">
                    <Text
                      variant="mono"
                      className={cn(
                        'text-foreground',
                        compact ? 'text-[12px] leading-[15px]' : 'text-[13.5px] leading-[18px]',
                      )}
                    >
                      {txAmountText}
                    </Text>
                    {txToText ? (
                      <Text variant="label" tone="muted" numberOfLines={1}>
                        {txToText}
                      </Text>
                    ) : null}
                  </View>
                </Pressable>
              );
            })}
          </View>

          {albumGroupId && albumName && onOpenAlbum ? (
            <Pressable
              onPress={() => {
                void triggerHaptic('selection');
                onOpenAlbum();
              }}
              accessibilityRole="button"
              accessibilityLabel={I18n.t('transactions.settleUp.open_group', { name: albumName })}
              className="mt-2 self-center flex-row items-center gap-1 rounded-full bg-success/15 px-3.5 py-1.5 active:opacity-75"
            >
              <Text variant="caption" className="font-semibold text-success" numberOfLines={1}>
                {I18n.t('transactions.settleUp.open_group', { name: albumName })}
              </Text>
              <ChevronRight size={13} color={themeColors.success} />
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
