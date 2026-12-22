import React from 'react';

import { SelectField } from '~/components/ui';
import { I18n } from '~/lib/i18n';
import { RECURRENCE_FREQUENCIES, type RecurrenceFrequency } from '~/utils/recurringRules';

const NEVER = 'never';

/** How often money is added by itself; null for only this once, where that is offered. */
export function RepeatField({
  value,
  onChange,
  canStop = false,
}: {
  value: RecurrenceFrequency | null;
  onChange: (frequency: RecurrenceFrequency | null) => void;
  /** Offers never repeating. */
  canStop?: boolean;
}) {
  const options = canStop ? [NEVER, ...RECURRENCE_FREQUENCIES] : RECURRENCE_FREQUENCIES;
  return (
    <SelectField
      label={String(I18n.t('transactions.editor.repeat'))}
      value={value ?? NEVER}
      onChange={(next) => onChange(RECURRENCE_FREQUENCIES.find((known) => known === next) ?? null)}
      options={options.map((option) => ({
        value: option,
        label: String(I18n.t(`transactions.editor.${option}`)),
      }))}
      optionsLayout="list"
      listItemAlignment="center"
    />
  );
}
