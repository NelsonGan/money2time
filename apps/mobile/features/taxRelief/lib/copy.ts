import { I18n } from '~/lib/i18n';

import { taxCountryRules } from '../countries/core';
import type { TaxProfile } from '../types';
import type { TaxLine } from './rules';

/** A line's copy: `title`, `info` or `examples`, from its own or its year's variant key. */
export function lineCopy(
  line: Pick<TaxLine, 'key' | 'copyKey'>,
  field: 'title' | 'info' | 'examples',
) {
  return I18n.t(`tax_relief.lines.${line.copyKey ?? line.key}.${field}`, {
    defaultValue: '',
  });
}

export function lineTitle(line: Pick<TaxLine, 'key' | 'copyKey'>): string {
  return lineCopy(line, 'title') || line.key;
}

/** A shared limit's name ("Medical"), from `tax_relief.groups.<key>`. */
export function groupTitle(groupKey: string): string {
  return I18n.t(`tax_relief.groups.${groupKey}.title`, {
    defaultValue: groupKey,
  });
}

/** How a profile reads in the switcher: "Nelson · YA2026", the year as its country names it. */
export function profileLabel(profile: Pick<TaxProfile, 'name' | 'country' | 'year'>): string {
  const year = taxCountryRules(profile.country)?.yearLabel(profile.year) ?? String(profile.year);
  return I18n.t('tax_relief.profile_label', { name: profile.name, year });
}
