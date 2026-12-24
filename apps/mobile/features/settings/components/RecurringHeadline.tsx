import React from 'react';

import { FigureHeadline } from '~/components/ui/FigureHeadline';
import { I18n } from '~/lib/i18n';

/**
 * What the shown month still costs (or did), over the calendar. The figure
 * rolls and the line under it changes as the pages turn; the pills, the
 * monthly average and what is left to pay this year, stay put.
 */
export const RecurringHeadline = React.memo(function RecurringHeadlineImpl({
  amount,
  caption,
  monthlyAverage,
  leftThisYear,
  width,
}: {
  amount: string;
  caption: string;
  monthlyAverage: string;
  leftThisYear: string;
  width: number;
}) {
  return (
    <FigureHeadline
      amount={amount}
      caption={caption}
      width={width}
      stats={[
        {
          icon: 'settings/recurring',
          value: monthlyAverage,
          label: I18n.t('recurring.monthly_average'),
        },
        {
          icon: 'insights/calendar-clock',
          value: leftThisYear,
          label: I18n.t('recurring.left_this_year'),
        },
      ]}
    />
  );
});
