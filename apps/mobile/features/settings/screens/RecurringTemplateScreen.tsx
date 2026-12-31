import React, { useMemo, useState } from 'react';

import {
  newRecurringRuleBridge,
  type RecurringTemplateSession,
} from '~/features/settings/lib/recurringRuleBridge';
import {
  newRecurringDetails,
  pickNextRun,
  type RecurringDetails,
  type RecurringTemplate,
} from '~/features/settings/lib/recurringRuleDraft';
import { TransactionEditorScreen } from '~/features/transactions/components';
import { I18n } from '~/lib/i18n';

const RULE_TYPES = ['expense' as const, 'income' as const, 'transfer' as const];
const noSubmit = () => {};

interface RecurringTemplateScreenProps {
  /** The rule whose transaction this is. Null starts a new rule. */
  session: RecurringTemplateSession | null;
  onClose: () => void;
  /** Opens the new rule's own page over this one. */
  onNext: () => void;
}

/**
 * The transaction a recurring rule writes, in the editor every transaction is
 * made in. A new rule starts here and goes on to when it repeats; a saved
 * rule's page opens this for its transaction.
 */
export function RecurringTemplateScreen({
  session,
  onClose,
  onNext,
}: RecurringTemplateScreenProps) {
  /** The new rule's other page as it was left, for coming back to it. */
  const [details, setDetails] = useState<RecurringDetails | null>(null);

  const handleReady = (
    transaction: RecurringTemplate['transaction'],
    transferFee: RecurringTemplate['transferFee'],
  ) => {
    const template = { transaction, transferFee };
    if (session) {
      session.onDone(template);
      onClose();
      return;
    }
    const nextRunDate = transaction.date;
    const next = details
      ? { ...details, ...pickNextRun(details, nextRunDate) }
      : newRecurringDetails(nextRunDate);
    setDetails(next);
    newRecurringRuleBridge.set({ template, details: next, onDetailsChange: setDetails });
    onNext();
  };

  const initialValues = useMemo(() => {
    if (!session) return undefined;
    const { transaction } = session.template;
    return {
      type: transaction.type,
      amount: String(transaction.amount),
      // Without this the editor falls back to the account's currency, and
      // saving would silently redenominate a rule entered in another one.
      currency: transaction.currency,
      date: session.nextRunDate,
      accountId: transaction.accountId ?? null,
      fromAccountId: transaction.fromAccountId ?? null,
      toAccountId: transaction.toAccountId ?? null,
      categoryId: transaction.categoryId ?? null,
      countsAsExpense: transaction.countsAsExpense,
      countsAsIncome: transaction.countsAsIncome,
      note: transaction.note ?? '',
    };
  }, [session]);

  return (
    <TransactionEditorScreen
      mode={session ? 'edit' : 'create'}
      onClose={onClose}
      onSubmit={noSubmit}
      restrictTypeOptions={RULE_TYPES}
      submitLabelOverride={I18n.t(session ? 'common.done' : 'common.next')}
      initialTransferFee={session?.template.transferFee ?? null}
      initialValues={initialValues}
      recurringTemplate={{ date: details?.nextRunDate, onReady: handleReady }}
    />
  );
}
