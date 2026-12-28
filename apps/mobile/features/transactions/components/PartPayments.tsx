import { Check } from 'lucide-react-native';
import React, { type ReactNode } from 'react';
import { View } from 'react-native';

import { Text } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { cn } from '~/utils';
import { currencySymbolForCode } from '~/utils/currency';
import { formatDayHeaderParts } from '~/utils/dayHeader';
import { dayKeyFromIsoLocal, formatCurrency } from '~/utils/formatters';

// How money paid back in parts looks everywhere it is listed: Balances and
// Reimbursements draw it from these, so the two read the same.

/** What is still owed, over "of RM1,000" once some of it is paid. */
export function OwedAmount({
  owed,
  total,
  currency,
  partPaid,
}: {
  owed: number;
  total: number;
  currency: string;
  partPaid: boolean;
}) {
  const symbol = currencySymbolForCode(currency);
  return (
    <View className="items-end">
      <Text variant="bodyStrong">{formatCurrency(owed, symbol)}</Text>
      {partPaid ? (
        <Text variant="caption" tone="muted">
          {I18n.t('transactions.settleUp.share_of_total', { total: formatCurrency(total, symbol) })}
        </Text>
      ) : null}
    </View>
  );
}

/** How much of the total is paid, as a green bar. */
export function PaidBar({
  paid,
  total,
  currency,
}: {
  paid: number;
  total: number;
  currency: string;
}) {
  return (
    <View
      className="h-1.5 overflow-hidden rounded-full bg-secondary/60"
      accessibilityLabel={I18n.t('transactions.settleUp.share_paid', {
        paid: formatCurrency(paid, currencySymbolForCode(currency)),
      })}
    >
      <View
        className="h-full rounded-full bg-success"
        style={{ width: `${Math.max(4, Math.min(1, paid / total) * 100)}%` }}
      />
    </View>
  );
}

export interface PaymentLine {
  id: string;
  /** When it was paid; null leaves the day out. */
  date: string | null;
  amount: number;
  currency: string;
  /** Drawn after the amount (an Undo button). */
  action?: ReactNode;
}

/** The payments made so far, a line each: a tick, the day and the amount. */
export function PaymentLines({ payments, locale }: { payments: PaymentLine[]; locale: string }) {
  const themeColors = useThemeColors();
  return (
    <View className="mt-1.5">
      {payments.map((payment, index) => (
        <View
          key={payment.id}
          className={cn(
            'flex-row items-center gap-2 py-1.5',
            index > 0 && 'border-t border-border/15',
          )}
        >
          <Check size={13} color={themeColors.success} />
          <Text variant="caption" tone="muted" className="flex-1" numberOfLines={1}>
            {payment.date
              ? formatDayHeaderParts(dayKeyFromIsoLocal(payment.date), locale).dateLabel
              : ''}
          </Text>
          <Text variant="caption" tone="muted">
            {formatCurrency(payment.amount, currencySymbolForCode(payment.currency))}
          </Text>
          {payment.action}
        </View>
      ))}
    </View>
  );
}

/** The 40pt disc of something paid back in full: its icon with a green tick. */
export function SettledDisc({ children }: { children: ReactNode }) {
  const themeColors = useThemeColors();
  return (
    <View className="h-10 w-10 items-center justify-center rounded-full bg-secondary/50">
      {children}
      <View className="absolute -bottom-1 -right-1 h-4 w-4 items-center justify-center rounded-full border-2 border-background bg-success">
        <Check size={8} strokeWidth={3.5} color={themeColors.background} />
      </View>
    </View>
  );
}
