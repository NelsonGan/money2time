import React, { useMemo } from 'react';

import { PaymentSheet } from '~/features/transactions/components/PaymentSheet';

/** The unpaid row of a share that a payment is recorded against. */
export interface SplitPaymentTarget {
  splitId: string;
  /** Who paid, or which bill (the row's label on the page it opened from). */
  label: string;
  /** Still owed on this row. */
  owed: number;
  /** The whole share, paid parts included. */
  shareTotal: number;
  currency: string;
  paybackAccountId: string | null;
  /** False for a bill paid from no account: the payback lands nowhere, so no Paid to. */
  billHasAccount?: boolean;
  /**
   * `pay` when it is the user paying a friend back for a bill that friend
   * paid, so the account is where the money left from. A friend paying the
   * user back by default.
   */
  direction?: 'receive' | 'pay';
  /** A friend's payback on the user's own bill: it can go to an investment too. */
  canInvest?: boolean;
}

interface SplitPaymentSheetProps {
  target: SplitPaymentTarget | null;
  onClose: () => void;
  onRecord: (amount: number, paybackAccountId: string | null) => void;
}

/**
 * Balances' Mark paid, for one share of a split bill. The same sheet serves a
 * friend paying the user back and the user paying a friend back (`direction`).
 */
export function SplitPaymentSheet({ target, onClose, onRecord }: SplitPaymentSheetProps) {
  const payment = useMemo(
    () =>
      target && {
        label: target.label,
        owed: target.owed,
        total: target.shareTotal,
        currency: target.currency,
        accountId: target.paybackAccountId,
        hasAccount: target.billHasAccount !== false,
        direction: target.direction,
        canInvest: target.canInvest,
      },
    [target],
  );
  return (
    <PaymentSheet
      target={payment}
      onClose={onClose}
      onRecord={({ amount, accountId }) => onRecord(amount, accountId)}
    />
  );
}
