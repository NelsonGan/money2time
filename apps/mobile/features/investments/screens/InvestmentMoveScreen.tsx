import React, { useState } from 'react';

import { Input, SelectField, useFormValidation } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { EntryFormLayout } from '~/features/investments/components/EntryFormLayout';
import { PastDateField } from '~/features/investments/components/InvestmentFields';
import { InvestmentLogo } from '~/features/investments/components/InvestmentLogo';
import { useHoldingEntry } from '~/features/investments/hooks/useHoldingEntry';
import type {
  HoldingView,
  InvestmentAccountView,
} from '~/features/investments/hooks/useInvestmentAccounts';
import { useMoveTargets } from '~/features/investments/hooks/useMoveTargets';
import {
  decimalInputValue,
  formatQuantity,
  parseDecimal,
} from '~/features/investments/lib/investmentFormat';
import { holdingPosition } from '~/features/investments/lib/investmentMath';
import { countAccountsTowardFreeLimit } from '~/features/transactions/lib/accountEntryGate';
import { useProGate } from '~/hooks/useProGate';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { currencySymbolForCode } from '~/utils/currency';
import { dayKeyFromDateLocal, formatAmount } from '~/utils/formatters';

const SINGLE = '__single__';
/** All of it typed back from a rounded figure is still all of it. */
const ALL_TOLERANCE = 1e-6;

/** Takes some or all of a holding to another account, with what it cost. */
export function InvestmentMoveScreen({
  holdingId,
  onClose,
  onMoved,
}: {
  holdingId: string;
  onClose: () => void;
  /** Leaves once it has moved: with all of it gone, the holding's page has nothing to show. */
  onMoved: (all: boolean) => void;
}) {
  const found = useHoldingEntry(holdingId, undefined, onClose);
  return found ? <MoveForm {...found} onClose={onClose} onMoved={onMoved} /> : null;
}

function MoveForm({
  view,
  item: { holding, entries, position },
  onClose,
  onMoved,
}: {
  view: InvestmentAccountView;
  item: HoldingView;
  onClose: () => void;
  onMoved: (all: boolean) => void;
}) {
  const { accounts, settings, moveInvestment } = useApp();
  const { checkLimit } = useProGate();
  const form = useFormValidation();
  const { portfolios, canBeSingle } = useMoveTargets(view);
  const byValue = holding.unit === 'value';
  const [target, setTarget] = useState(portfolios[0]?.id ?? SINGLE);
  const [quantity, setQuantity] = useState(decimalInputValue(position.quantity));
  const [date, setDate] = useState(dayKeyFromDateLocal(new Date()));

  // No more than was held that day, nor than is left of it now.
  const available = Math.min(position.quantity, holdingPosition(holding, entries, date).quantity);
  const typed = parseDecimal(quantity);
  const errors = {
    quantity:
      typed === null
        ? I18n.t(quantity.trim() ? 'form_errors.amount_invalid' : 'form_errors.amount_required')
        : typed <= 0
          ? I18n.t('form_errors.amount_positive')
          : typed > available * (1 + ALL_TOLERANCE) &&
            I18n.t('investments.only_have', {
              quantity: byValue
                ? formatAmount(available, settings, { currencyCode: holding.currency })
                : formatQuantity(available, holding),
            }),
  };

  const handleSave = () => {
    if (!form.validate(errors) || typed === null) return;
    const single = target === SINGLE;
    if (single && !checkLimit('accounts', countAccountsTowardFreeLimit(accounts))) return;
    const all = typed >= position.quantity * (1 - ALL_TOLERANCE);
    moveInvestment(holding.id, {
      quantity: Math.min(typed, available),
      date,
      accountId: single ? null : target,
    });
    void triggerHaptic('success');
    onMoved(all);
  };

  return (
    <EntryFormLayout
      title={String(I18n.t('investments.move'))}
      holdingName={holding.name}
      form={form}
      onClose={onClose}
      onSave={handleSave}
    >
      <SelectField
        label={String(I18n.t('investments.move_to'))}
        value={target}
        onChange={setTarget}
        options={[
          ...portfolios.map((account) => ({ value: account.id, label: account.name })),
          ...(canBeSingle
            ? [
                {
                  value: SINGLE,
                  label: String(I18n.t('investments.single')),
                  icon: <InvestmentLogo logoId={holding.logoId} kind={holding.kind} size={26} />,
                },
              ]
            : []),
        ]}
        optionsLayout="list"
        listItemAlignment="center"
      />
      <Input
        ref={form.field('quantity')}
        label={I18n.t(byValue ? 'investments.amount' : `investments.unit.${holding.unit}`)}
        required
        error={form.errorFor(errors.quantity)}
        variant={byValue ? 'currency' : 'numeric'}
        currencySymbol={byValue ? currencySymbolForCode(holding.currency) : undefined}
        value={quantity}
        onChangeText={setQuantity}
        placeholder="0"
      />
      <PastDateField value={date} onChange={setDate} />
    </EntryFormLayout>
  );
}
