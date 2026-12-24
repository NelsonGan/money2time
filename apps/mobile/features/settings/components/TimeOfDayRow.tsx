import { Clock } from 'lucide-react-native';
import React, { useState } from 'react';

import { TimeOfDayWheels } from '~/components/datePicker/TimeOfDayWheels';
import { SettingsSheetRow } from '~/components/ui';
import { formatTimeOfDay } from '~/utils/formatters';

/** A time to the minute, picked on wheels in a sheet. */
export function TimeOfDayRow({
  label,
  hour,
  minute,
  onChange,
  onOpenChange,
}: {
  label: string;
  hour: number;
  minute: number;
  onChange: (time: { hour: number; minute: number }) => void;
  onOpenChange?: (open: boolean) => void;
}) {
  // Kept after the sheet closes, so it slides away as it was.
  const [draft, setDraft] = useState(hour * 60 + minute);
  return (
    <SettingsSheetRow
      icon={Clock}
      label={label}
      value={formatTimeOfDay(hour, minute)}
      onOpenChange={onOpenChange}
      onOpen={() => setDraft(hour * 60 + minute)}
      onDone={() => onChange({ hour: Math.floor(draft / 60), minute: draft % 60 })}
    >
      <TimeOfDayWheels value={draft} onChange={(change) => setDraft(change)} />
    </SettingsSheetRow>
  );
}
