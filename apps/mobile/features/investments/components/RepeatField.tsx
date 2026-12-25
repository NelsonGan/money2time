import React from 'react';

import { SelectField } from '~/components/ui';
import { I18n } from '~/lib/i18n';
import { RECURRENCE_FREQUENCIES, type RecurrenceFrequency } from '~/utils/recurringRules';

/** How often money is added by itself. */
export function RepeatField({
  value,
  onChange,
}: {
  value: RecurrenceFrequency;
  onChange: (frequency: RecurrenceFrequency) => void;
}) {
  return (
    <SelectField
      label={String(I18n.t('transactions.editor.repeat'))}
      value={value}
      onChange={(next) => {
        const frequency = RECURRENCE_FREQUENCIES.find((known) => known === next);
        if (frequency) onChange(frequency);
      }}
      options={RECURRENCE_FREQUENCIES.map((option) => ({
        value: option,
        label: String(I18n.t(`transactions.editor.${option}`)),
      }))}
      optionsLayout="list"
      listItemAlignment="center"
    />
  );
}
