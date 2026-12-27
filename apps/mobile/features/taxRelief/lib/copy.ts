import { I18n } from '~/lib/i18n';

import { loadTaxCopy } from '../copy';
import { taxCountryRules } from '../countries/core';
import type { TaxProfile } from '../types';
import type { TaxCopy, TaxCountryCopy, TaxCountryRules, TaxFilingInfo } from './country';
import type { TaxLineResult } from './estimate';
import { formatTaxDate, formatTaxMoney, formatTaxPercent } from './format';
import type { TaxLine } from './rules';

type Params = Readonly<Record<string, string | number>>;

/** Text a country names (its guide, a deadline), with any day in it written out. */
export function copyText({ key, params }: TaxCopy): string {
  loadTaxCopy();
  return I18n.t(key, {
    ...Object.fromEntries(
      Object.entries(params ?? {}).map(([name, value]) => [
        name,
        typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
          ? formatTaxDate(value)
          : value,
      ]),
    ),
  });
}

/** One of the shared screens' words, as this country has it, with its own names filled in. */
export function countryText(
  country: Pick<TaxCountryRules, 'copy' | 'terms'>,
  word: keyof TaxCountryCopy,
  params: Params = {},
): string {
  return copyText({ key: country.copy[word], params: { ...country.terms, ...params } });
}

/** Text of the tax copy itself (`copy/en.ts`); empty when it has none. */
export function taxText(key: string, params: Params = {}): string {
  loadTaxCopy();
  return I18n.t(`tax_country.${key}`, { defaultValue: '', ...params });
}

/** How many entries a row has: "1 item", "3 items". */
export function itemCount(count: number): string {
  return count === 1
    ? I18n.t('tax_relief.item_count_one')
    : I18n.t('tax_relief.item_count', { count });
}

/** The return's name: "PIT-37", or "Form BE" for one known by letters. */
export function formName(filing: Pick<TaxFilingInfo, 'form' | 'formIsName'>): string {
  return filing.formIsName ? filing.form : I18n.t('tax_relief.form_name', { form: filing.form });
}

/** A line's copy: `title`, `info`, `examples`, `allowed` or `not_allowed`, from its own or its year's variant key. */
export function lineCopy(
  line: Pick<TaxLine, 'key' | 'copyKey' | 'law'>,
  field: 'title' | 'info' | 'examples' | 'allowed' | 'not_allowed',
) {
  const path = `lines.${line.copyKey ?? line.key}.${field}`;
  return I18n.t(`tax_relief.${path}`, { defaultValue: '' }) || taxText(path);
}

export function lineTitle(line: Pick<TaxLine, 'key' | 'copyKey' | 'law'>): string {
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
export function lineGuide(line: Pick<TaxLine, 'key' | 'copyKey' | 'law'>): TaxRuleGuide {
  return {
    allowed: splitGuideLines(lineCopy(line, 'allowed')),
    notAllowed: splitGuideLines(lineCopy(line, 'not_allowed')),
  };
}

/**
 * What a line does, written from its own figures: what comes off, how much of
 * it, above what and up to what, then where it goes on the return and the law
 * behind it. Empty for Malaysia and Singapore, whose text says it already.
 */
export function lineRules(result: TaxLineResult, currency: string): string[] {
  const { line } = result;
  if (!line.law) return [];
  const money = (amount: number) => formatTaxMoney(amount, currency);
  const say = (rule: string, params?: Params) => taxText(`rules.${rule}`, params);
  const off = line.effect === 'tax' ? 'off_tax' : 'off_income';
  const share = line.rate != null && line.rate !== 1 ? formatTaxPercent(line.rate) : null;
  const floorShare = line.floorShare != null ? formatTaxPercent(line.floorShare) : null;
  return [
    line.rule
      ? say(line.rule)
      : line.gives && line.rate == null
        ? say(`scale_${off}`)
        : share
          ? say(`part_${off}`, { percent: share })
          : say(off),
    line.per ? say(`per_${line.per.unit}`, { amount: money(line.per.amount) }) : '',
    line.refundable ? say('refundable') : '',
    line.floorOf
      ? say('above_formula')
      : floorShare && line.floor
        ? say('above_lower', { amount: money(line.floor), percent: floorShare })
        : floorShare
          ? say('above_share', { percent: floorShare })
          : line.floor
            ? say('above', { amount: money(line.floor) })
            : '',
    line.capShare != null ? say('up_to_share', { percent: formatTaxPercent(line.capShare) }) : '',
    line.capWith
      ? say('shares', { name: lineTitle({ key: line.capWith }) })
      : line.capOf && line.capWith === undefined && line.capShare == null
        ? say('follows_income')
        : '',
    line.each ? say(`each_${line.each}`) : '',
    line.noCash ? say('no_cash') : '',
    line.both ? say('both') : '',
    line.beats ? say('beats', { amount: money(line.beats) }) : '',
    result.assumed ? say('estimated') : '',
    [line.official ? say('on_return', { name: line.official }) : '', line.law]
      .filter(Boolean)
      .join(' · '),
  ].filter(Boolean);
}

/** A shared limit's name ("Medical"), from `tax_relief.groups.<key>`. */
export function groupTitle(groupKey: string): string {
  return groupCopy(groupKey, 'title') || groupKey;
}

function groupCopy(groupKey: string, field: 'title' | 'allowed' | 'not_allowed'): string {
  const path = `groups.${groupKey}.${field}`;
  return I18n.t(`tax_relief.${path}`, { defaultValue: '' }) || taxText(path);
}

/** How a shared limit works ("These share one RM10,000 limit"). */
export function groupInfo(groupKey: string, cap: string): string {
  return (
    I18n.t(`tax_relief.groups.${groupKey}.info`, { defaultValue: '', cap }) ||
    taxText('rules.group', { cap })
  );
}

/** Concrete "Allowed" and "Not allowed" bullet lines for a shared-limit group. */
export function groupGuide(groupKey: string): TaxRuleGuide {
  return {
    allowed: splitGuideLines(groupCopy(groupKey, 'allowed')),
    notAllowed: splitGuideLines(groupCopy(groupKey, 'not_allowed')),
  };
}

/** Short helper note under an overview section heading (`tax_relief.section_note.<key>`). */
export function sectionNote(sectionKey: string): string {
  return (
    I18n.t(`tax_relief.section_note.${sectionKey}`, { defaultValue: '' }) ||
    taxText(`section_note.${sectionKey}`)
  );
}

/** How a profile reads in the switcher: "Nelson · YA2026", the year as its country names it. */
export function profileLabel(profile: Pick<TaxProfile, 'name' | 'country' | 'year'>): string {
  const year = taxCountryRules(profile.country)?.yearLabel(profile.year) ?? String(profile.year);
  return I18n.t('tax_relief.profile_label', { name: profile.name, year });
}
