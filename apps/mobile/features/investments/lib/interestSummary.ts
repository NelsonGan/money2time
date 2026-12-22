import { I18n } from '~/lib/i18n';
import type { InvestmentEntry } from '~/types';
import { formatShortDate } from '~/utils/formatters';

import { hasMatured, termOn } from './interest';
import { type Earning, rateOn } from './interestLines';
import { formatRate, scheduleLabel } from './investmentFormat';

/** What something earns in a line: `3.55% · Sep 13, 2027` while its term runs, or `2.75% · Daily`. */
export function interestSummary(
  { interest }: Earning,
  entries: readonly InvestmentEntry[],
  today: string,
  locale: string,
): string {
  const term = termOn(interest, today);
  const end = term && formatShortDate(term.end, locale);
  const when = !end
    ? scheduleLabel(interest.every)
    : hasMatured(interest, today)
      ? I18n.t('investments.interest.matured', { date: end })
      : end;
  return `${formatRate(rateOn(entries, today))} · ${when}`;
}
