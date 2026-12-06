import { I18n } from '~/lib/i18n';

import { taxCountryRules } from '../countries/core';
import type { TaxProfile } from '../types';
import type { TaxLine } from './rules';

/** A line's copy: `title`, `info`, `examples`, `allowed` or `not_allowed`, from its own or its year's variant key. */
export function lineCopy(
  line: Pick<TaxLine, 'key' | 'copyKey'>,
  field: 'title' | 'info' | 'examples' | 'allowed' | 'not_allowed',
) {
  return I18n.t(`tax_relief.lines.${line.copyKey ?? line.key}.${field}`, {
    defaultValue: '',
  });
}

export function lineTitle(line: Pick<TaxLine, 'key' | 'copyKey'>): string {
  return lineCopy(line, 'title') || line.key;
}

export interface TaxRuleGuide {
  allowed: string[];
  notAllowed: string[];
}

function splitGuideLines(raw: string): string[] {
  return raw
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean);
}

/** Concrete "Allowed" and "Not allowed" bullet lines for a single tax relief line. */
export function lineGuide(line: Pick<TaxLine, 'key' | 'copyKey'>): TaxRuleGuide {
  return {
    allowed: splitGuideLines(lineCopy(line, 'allowed')),
    notAllowed: splitGuideLines(lineCopy(line, 'not_allowed')),
  };
}

/** A shared limit's name ("Medical"), from `tax_relief.groups.<key>`. */
export function groupTitle(groupKey: string): string {
  return I18n.t(`tax_relief.groups.${groupKey}.title`, {
    defaultValue: groupKey,
  });
}

/** Concrete "Allowed" and "Not allowed" bullet lines for a shared-limit group. */
export function groupGuide(groupKey: string): TaxRuleGuide {
  return {
    allowed: splitGuideLines(I18n.t(`tax_relief.groups.${groupKey}.allowed`, { defaultValue: '' })),
    notAllowed: splitGuideLines(
      I18n.t(`tax_relief.groups.${groupKey}.not_allowed`, { defaultValue: '' }),
    ),
  };
}

/** Short helper note under an overview section heading (`tax_relief.section_note.<key>`). */
export function sectionNote(sectionKey: string): string {
  return I18n.t(`tax_relief.section_note.${sectionKey}`, { defaultValue: '' });
}

/** How a profile reads in the switcher: "Nelson · YA2026", the year as its country names it. */
export function profileLabel(profile: Pick<TaxProfile, 'name' | 'country' | 'year'>): string {
  const year = taxCountryRules(profile.country)?.yearLabel(profile.year) ?? String(profile.year);
  return I18n.t('tax_relief.profile_label', { name: profile.name, year });
}
