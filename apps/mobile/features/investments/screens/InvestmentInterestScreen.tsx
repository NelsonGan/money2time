import React, { useState } from 'react';

import { useFormValidation } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { EntryFormLayout } from '~/features/investments/components/EntryFormLayout';
import { InterestFields } from '~/features/investments/components/InterestFields';
import { DayField } from '~/features/investments/components/InvestmentFields';
import { type HoldingView, useHolding } from '~/features/investments/hooks/useInvestmentAccounts';
import {
  draftTerms,
  interestDraft,
  interestErrors,
  newInterest,
} from '~/features/investments/lib/interestForm';
import { parseDecimal } from '~/features/investments/lib/investmentFormat';
import { sortInvestmentEntries } from '~/features/investments/lib/investmentMath';
import { useDismissWhenMissing } from '~/hooks/useDismissWhenMissing';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { dayKeyFromDateLocal } from '~/utils/formatters';

interface InvestmentInterestScreenProps {
  holdingId: string;
  onClose: () => void;
}

/** How an investment earns interest by itself: starts it, or changes its terms. Its rate has a page of its own. */
export function InvestmentInterestScreen({ holdingId, onClose }: InvestmentInterestScreenProps) {
  const { isLoading } = useApp();
  const found = useHolding(holdingId);
  useDismissWhenMissing(found == null && !isLoading, onClose);
  return found ? <InterestForm item={found.item} onClose={onClose} /> : null;
}

function InterestForm({ item, onClose }: { item: HoldingView; onClose: () => void }) {
  const { saveInvestmentInterest } = useApp();
  const form = useFormValidation();
  const { holding, entries } = item;
  const today = dayKeyFromDateLocal(new Date());
  const firstRate = sortInvestmentEntries(entries).find(({ type }) => type === 'rate');
  const hasRate = firstRate !== undefined;
  const [draft, setDraft] = useState(() =>
    holding.interest
      ? interestDraft(holding.interest)
      : newInterest('monthly', holding.currency, false),
  );
  // Started today unless told otherwise: what it is worth has the interest from before in it.
  const [startDate, setStartDate] = useState(
    holding.interest?.startDate ?? firstRate?.date ?? today,
  );
  const errors = interestErrors(draft, startDate, !hasRate);

  const handleSave = () => {
    if (!form.validate(errors)) return;
    const rate = parseDecimal(draft.rate);
    saveInvestmentInterest(
      holding.id,
      draftTerms(draft, startDate),
      hasRate || rate === null ? null : { date: startDate, rate },
    );
    void triggerHaptic('success');
    onClose();
  };

  return (
    <EntryFormLayout
      title={String(I18n.t('investments.payout.interest'))}
      holdingName={holding.name}
      form={form}
      onClose={onClose}
      onSave={handleSave}
    >
      <InterestFields
        draft={draft}
        onChange={setDraft}
        startDate={startDate}
        currency={holding.currency}
        form={form}
        errors={errors}
        asksRate={!hasRate}
        rateRequired
      />
      {draft.term !== null || !hasRate ? (
        <DayField
          value={startDate}
          onChange={setStartDate}
          label={String(I18n.t('investments.interest.from'))}
        />
      ) : null}
    </EntryFormLayout>
  );
}
