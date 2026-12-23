import React from 'react';

import { InsightSubTabs } from '~/features/insights/components/InsightSubTabs';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

/** Whether the chart shows one total or each type, as the tabs of Breakdown. */
export function WorthTabs({
  byKind,
  onChange,
}: {
  byKind: boolean;
  onChange: (byKind: boolean) => void;
}) {
  return (
    <InsightSubTabs
      options={[
        { value: 'total', label: String(I18n.t('investments.total')) },
        { value: 'kind', label: String(I18n.t('investments.by_type')) },
      ]}
      selectedValue={byKind ? 'kind' : 'total'}
      onSelect={(value) => {
        if ((value === 'kind') === byKind) return;
        void triggerHaptic('selection');
        onChange(value === 'kind');
      }}
      accessibilityLabel={String(I18n.t('investments.worth_over_time'))}
    />
  );
}
