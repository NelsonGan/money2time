import React, { useState } from 'react';

import { useFormValidation } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { EntryFormLayout } from '~/features/investments/components/EntryFormLayout';
import { RateInput } from '~/features/investments/components/InterestFields';
import { DayField } from '~/features/investments/components/InvestmentFields';
import { useDeleteEntry } from '~/features/investments/hooks/useDeleteEntry';
import { useHoldingEntry } from '~/features/investments/hooks/useHoldingEntry';
import { interestErrors, newInterest } from '~/features/investments/lib/interestForm';
import { rateOn } from '~/features/investments/lib/interestLines';
import { decimalInputValue } from '~/features/investments/lib/investmentFormat';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { InvestmentEntry, InvestmentHolding } from '~/types';
import { dayKeyFromDateLocal } from '~/utils/formatters';
import { parseTypedPercent } from '~/utils/typedAmount';

interface InvestmentRateScreenProps {
  holdingId: string;
  entryId?: string;
  onClose: () => void;
}

/** Records the rate something earns from a day on, or corrects one: what it earned before stays. */
export function InvestmentRateScreen({ holdingId, entryId, onClose }: InvestmentRateScreenProps) {
  const found = useHoldingEntry(holdingId, entryId, onClose);
  if (!found) return null;
  const { entry, item } = found;
  return (
    <RateForm
      holding={item.holding}
      entry={entry}
      // Without any it would stop earning, which is a rate of nothing instead. One that
      // came with a move has the interest that moved.
      canDelete={!entry?.moveId && item.entries.filter(({ type }) => type === 'rate').length > 1}
      known={rateOn(item.entries, dayKeyFromDateLocal(new Date()))}
      onClose={onClose}
    />
  );
}

function RateForm({
  holding,
  entry,
  canDelete,
  known,
  onClose,
}: {
  holding: InvestmentHolding;
  entry: InvestmentEntry | null;
  canDelete: boolean;
  known: number;
  onClose: () => void;
}) {
  const { saveInvestmentRate } = useApp();
  const form = useFormValidation();
  const confirmDelete = useDeleteEntry();
  const [rate, setRate] = useState(entry ? decimalInputValue(entry.price) : '');
  const [date, setDate] = useState(entry?.date ?? dayKeyFromDateLocal(new Date()));
  const draft = { ...newInterest('daily', holding.currency, false), rate };
  const errors = { rate: interestErrors(draft, date, true).rate };

  const handleSave = () => {
    const typed = parseTypedPercent(rate);
    if (!form.validate(errors) || typed === null) return;
    saveInvestmentRate(holding.id, { date, rate: typed }, entry?.id);
    void triggerHaptic('success');
    onClose();
  };

  return (
    <EntryFormLayout
      title={String(I18n.t('investments.interest.change_rate'))}
      holdingName={holding.name}
      form={form}
      onClose={onClose}
      onSave={handleSave}
      onDelete={entry && canDelete ? () => confirmDelete(entry) : undefined}
    >
      <RateInput
        value={rate}
        onChange={setRate}
        form={form}
        error={errors.rate}
        required
        autoFocus={!entry}
        known={known}
      />
      {entry?.moveId ? null : (
        <DayField
          value={date}
          onChange={setDate}
          label={String(I18n.t('investments.interest.from'))}
        />
      )}
    </EntryFormLayout>
  );
}
