import React, { useState } from 'react';
import { View } from 'react-native';

import { Input, Text, useFormValidation } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { EntryFormLayout } from '~/features/investments/components/EntryFormLayout';
import { DayField } from '~/features/investments/components/InvestmentFields';
import { useDeleteEntry } from '~/features/investments/hooks/useDeleteEntry';
import { useHoldingEntry } from '~/features/investments/hooks/useHoldingEntry';
import type { HoldingView } from '~/features/investments/hooks/useInvestmentAccounts';
import { formatQuantity } from '~/features/investments/lib/investmentFormat';
import { breaksHistory, positionBefore } from '~/features/investments/lib/investmentMath';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { InvestmentEntry } from '~/types';
import { dayKeyFromDateLocal } from '~/utils/formatters';
import { filledNumber, parseTypedDecimal } from '~/utils/typedAmount';

/** Records, or corrects, a split: every so many units becoming more, or fewer. */
export function InvestmentSplitScreen({
  holdingId,
  entryId,
  onClose,
}: {
  holdingId: string;
  entryId?: string;
  onClose: () => void;
}) {
  const found = useHoldingEntry(holdingId, entryId, onClose);
  return found ? <SplitForm item={found.item} entry={found.entry} onClose={onClose} /> : null;
}

function SplitForm({
  item: { holding, entries },
  entry,
  onClose,
}: {
  item: HoldingView;
  entry: InvestmentEntry | null;
  onClose: () => void;
}) {
  const { saveInvestmentSplit } = useApp();
  const form = useFormValidation();
  const confirmDelete = useDeleteEntry();
  const filled = { to: filledNumber(entry?.quantity), from: filledNumber(entry?.price) };
  const [to, setTo] = useState(filled.to?.text ?? '');
  const [from, setFrom] = useState(filled.from?.text ?? '1');
  const [date, setDate] = useState(entry?.date ?? dayKeyFromDateLocal(new Date()));

  const before = positionBefore(holding, entries, date, entry);
  const [typedTo, typedFrom] = [
    parseTypedDecimal(to, filled.to),
    parseTypedDecimal(from, filled.from),
  ];
  const positive = (value: number | null, text: string) =>
    value === null
      ? I18n.t(text.trim() ? 'form_errors.amount_invalid' : 'form_errors.amount_required')
      : value <= 0 && I18n.t('form_errors.amount_positive');
  // What was sold or moved after it still has to be there.
  const breaksLater =
    typedTo !== null &&
    typedFrom !== null &&
    breaksHistory(holding, entries, [
      ...entries.filter(({ id }) => id !== entry?.id),
      {
        type: 'split',
        date,
        quantity: typedTo,
        price: typedFrom,
        fee: 0,
        cashAmount: null,
        createdAt: entry?.createdAt ?? new Date().toISOString(),
      },
    ]);
  const errors = {
    to:
      positive(typedTo, to) ||
      (typedTo === typedFrom && I18n.t('form_errors.amount_invalid')) ||
      (before.quantity <= 0 && I18n.t('investments.nothing_held')) ||
      (breaksLater && I18n.t('investments.move_used')),
    from: positive(typedFrom, from),
  };
  const after =
    typedTo && typedFrom && typedTo > 0 && typedFrom > 0 && before.quantity > 0
      ? (before.quantity * typedTo) / typedFrom
      : null;

  const handleSave = () => {
    if (!form.validate(errors) || typedTo === null || typedFrom === null) return;
    saveInvestmentSplit(holding.id, { date, from: typedFrom, to: typedTo }, entry?.id);
    void triggerHaptic('success');
    onClose();
  };

  return (
    <EntryFormLayout
      title={String(I18n.t('investments.split'))}
      holdingName={holding.name}
      form={form}
      onClose={onClose}
      onSave={handleSave}
      onDelete={entry && entries.length > 1 ? () => confirmDelete(entry) : undefined}
    >
      <View className="flex-row gap-3">
        <View className="flex-1">
          <Input
            ref={form.field('to')}
            label={I18n.t('investments.split_new')}
            required
            error={form.errorFor(errors.to)}
            variant="numeric"
            value={to}
            onChangeText={setTo}
            placeholder="10"
            autoFocus={!entry}
          />
        </View>
        <View className="flex-1">
          <Input
            ref={form.field('from')}
            label={I18n.t('investments.split_old')}
            required
            error={form.errorFor(errors.from)}
            variant="numeric"
            value={from}
            onChangeText={setFrom}
            placeholder="1"
          />
        </View>
      </View>
      <DayField value={date} onChange={setDate} />
      {after !== null ? (
        <View className="mt-1 flex-row items-center justify-between px-1">
          <Text variant="label" tone="muted">
            {I18n.t(`investments.unit.${holding.unit}`)}
          </Text>
          <Text variant="monoLg">
            {`${formatQuantity(before.quantity, holding)} → ${formatQuantity(after, holding)}`}
          </Text>
        </View>
      ) : null}
    </EntryFormLayout>
  );
}
