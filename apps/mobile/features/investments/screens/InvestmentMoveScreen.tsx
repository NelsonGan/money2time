import React, { useState } from 'react';

import { Input, SelectField, useFormValidation } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { EntryFormLayout } from '~/features/investments/components/EntryFormLayout';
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
import { UNIT_TOLERANCE } from '~/features/investments/lib/investmentMath';
import { countAccountsTowardFreeLimit } from '~/features/transactions/lib/accountEntryGate';
import { useProGate } from '~/hooks/useProGate';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { currencySymbolForCode } from '~/utils/currency';
import { formatAmount } from '~/utils/formatters';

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
  const { accounts, settings, moveInvestment } = useApp();
  const { checkLimit } = useProGate();
  const form = useFormValidation();
  const { portfolios, canBeSingle } = useMoveTargets(view);
  const byValue = holding.unit === 'value';
  const [picked, setPicked] = useState<string | null>(null);
  // One picked and since deleted or archived, on another phone, is no target.
  const target =
    picked !== null &&
    (picked === SINGLE ? canBeSingle : portfolios.some(({ id }) => id === picked))
      ? picked
      : (portfolios[0]?.id ?? SINGLE);
  const [quantity, setQuantity] = useState(decimalInputValue(position.quantity));

  const typed = parseDecimal(quantity);
  const errors = {
    quantity:
      typed === null
        ? I18n.t(quantity.trim() ? 'form_errors.amount_invalid' : 'form_errors.amount_required')
        : typed <= 0
          ? I18n.t('form_errors.amount_positive')
          : typed > position.quantity * (1 + UNIT_TOLERANCE) &&
            I18n.t('investments.only_have', {
              quantity: byValue
                ? formatAmount(position.quantity, settings, { currencyCode: holding.currency })
                : formatQuantity(position.quantity, holding),
            }),
  };

  const handleSave = () => {
    if (!form.validate(errors) || typed === null) return;
    const single = target === SINGLE;
    if (single && !checkLimit('accounts', countAccountsTowardFreeLimit(accounts))) return;
    const all = typed >= position.quantity * (1 - UNIT_TOLERANCE);
    moveInvestment(holding.id, {
      quantity: Math.min(typed, position.quantity),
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
        onChange={setPicked}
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
