import { I18n } from '~/lib/i18n';

import type { TaxProfileView } from '../hooks/useTaxProfileView';
import { countryText, formName, lineTitle, taxText } from './copy';
import { formatTaxMoney } from './format';
import { isReliefLine } from './rules';

/**
 * The profile as plain text to copy into e-Filing: each relief that counts,
 * in the page's order and by the return's own name for it, then income,
 * donations and zakat, then the estimate. Reads the current locale.
 */
export function filingSummaryText(view: TaxProfileView): string {
  const { profile, rules, estimate, filing } = view;
  const money = (amount: number) => formatTaxMoney(amount, rules.currency);
  const lines: string[] = [
    I18n.t('tax_relief.filing.summary_header', {
      name: profile.name,
      year: view.country.yearLabel(profile.year),
      form: formName(filing),
    }),
    '',
    I18n.t('tax_relief.filing.summary_reliefs'),
  ];
  for (const result of estimate.lines) {
    if (!isReliefLine(result.line) || result.allowed <= 0) continue;
    // One that gives nothing beside another (dues that real costs hold already) is not for the return.
    if (result.line.gives && result.value <= 0 && !result.line.reported) continue;
    const count = view.claimsByLine.get(result.line.key)?.length ?? 0;
    const note = result.assumed
      ? taxText('estimated')
      : count > 1
        ? I18n.t('tax_relief.item_count', { count })
        : count === 1
          ? I18n.t('tax_relief.item_count_one')
          : '';
    const place = result.line.official ? ` [${result.line.official}]` : '';
    const amount = money(result.line.grossed ? result.value : result.allowed);
    lines.push(`- ${lineTitle(result.line)}${place}: ${amount}${note ? ` (${note})` : ''}`);
  }
  lines.push(
    ...(rules.compute
      ? [
          `${countryText(view.country, 'reliefsLabel')}: ${money(estimate.reliefs)}`,
          ...(estimate.rebates > 0
            ? [`${countryText(view.country, 'rebatesLabel')}: ${money(estimate.rebates)}`]
            : []),
        ]
      : [`${I18n.t('tax_relief.filing.summary_total')}: ${money(estimate.reliefs)}`]),
    '',
  );

  const other = estimate.lines.filter((result) => !isReliefLine(result.line) && result.claimed > 0);
  if (other.length > 0) {
    lines.push(countryText(view.country, 'summaryOther'));
    for (const result of other) lines.push(`- ${lineTitle(result.line)}: ${money(result.claimed)}`);
    lines.push('');
  }
  if (estimate.hasIncome) {
    lines.push(
      `${I18n.t('tax_relief.income.chargeable')}: ${money(estimate.chargeableIncome)}`,
      `${I18n.t('tax_relief.income.tax')}: ${money(estimate.taxPayable)}`,
    );
    if (view.country.withholdsFromPay || estimate.paid > 0) {
      lines.push(
        `${I18n.t('tax_relief.income.already_paid')}: ${money(estimate.paid)}`,
        `${estimate.balance < 0 ? I18n.t('tax_relief.income.refund') : I18n.t('tax_relief.income.balance_to_pay')}: ${money(Math.abs(estimate.balance))}`,
      );
    }
    lines.push('');
  }
  lines.push(countryText(view.country, 'summaryFooter'));
  return lines.join('\n');
}
