import React, { useState } from 'react';

import { Input, SelectField, useFormValidation } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { EntryFormLayout } from '~/features/investments/components/EntryFormLayout';
import { InvestmentLogo } from '~/features/investments/components/InvestmentLogo';
import { useHoldingEntry } from '~/features/investments/hooks/useHoldingEntry';
import { useHoldingGate } from '~/features/investments/hooks/useHoldingGate';
import type {
  HoldingView,
  InvestmentAccountView,
} from '~/features/investments/hooks/useInvestmentAccounts';
import { useMoveTargets } from '~/features/investments/hooks/useMoveTargets';
import { formatQuantity } from '~/features/investments/lib/investmentFormat';
import { roundingSlack, unitsToTake } from '~/features/investments/lib/investmentMath';
import { useNewAccountGate } from '~/hooks/useNewAccountGate';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { currencySymbolForCode } from '~/utils/currency';
import { formatAmount } from '~/utils/formatters';
import {
  filledMoney,
  filledNumber,
  parseTypedAmount,
  parseTypedDecimal,
} from '~/utils/typedAmount';

const SINGLE = '__single__';

/**
 * Takes some or all of a holding to another account today, with what it cost.
 * There is no date to pick: moving changes nothing in total, and one put before
 * a later sale could take units that were already gone.
 */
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
  item: { holding, position },
  onClose,
  onMoved,
}: {
  view: InvestmentAccountView;
  item: HoldingView;
  onClose: () => void;
  onMoved: (all: boolean) => void;
}) {
  const { settings, moveInvestment } = useApp();
  const canAddAccount = useNewAccountGate();
  const canAddHolding = useHoldingGate();
  const form = useFormValidation();
  const { portfolios, canBeSingle } = useMoveTargets(view, holding);
  const byValue = holding.unit === 'value';
  const [target, setTarget] = useState(portfolios[0]?.id ?? SINGLE);
  // It can be deleted or archived since, on another phone: that asks again.
  const canGoThere = target === SINGLE ? canBeSingle : portfolios.some(({ id }) => id === target);
  const filled = byValue
    ? filledMoney(position.quantity, holding.currency)
    : filledNumber(position.quantity);
  const [quantity, setQuantity] = useState(filled?.text ?? '');

  const typed = byValue
    ? parseTypedAmount(quantity, holding.currency, filled)
    : parseTypedDecimal(quantity, filled);
  const slack = roundingSlack(holding, position.quantity);
  const errors = {
    target: !canGoThere && I18n.t('transactions.editor.choose_account'),
    quantity:
      typed === null
        ? I18n.t(quantity.trim() ? 'form_errors.amount_invalid' : 'form_errors.amount_required')
        : typed <= 0
          ? I18n.t('form_errors.amount_positive')
          : typed > position.quantity + slack &&
            I18n.t('investments.only_have', {
              quantity: byValue
                ? formatAmount(position.quantity, settings, { currencyCode: holding.currency })
                : formatQuantity(position.quantity, holding),
            }),
  };

  const handleSave = () => {
    if (!form.validate(errors) || typed === null) return;
    const single = target === SINGLE;
    if (!(single ? canAddAccount('investment') : canAddHolding(target, holding))) return;
    const units = unitsToTake(position.quantity, typed);
    moveInvestment(holding.id, { quantity: units, accountId: single ? null : target });
    void triggerHaptic('success');
    onMoved(units === position.quantity);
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
        error={form.errorFor(errors.target)}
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
    </EntryFormLayout>
  );
}
