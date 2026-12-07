import { TAX_COPY, type TaxGuideCopy } from "./copy.generated.ts";
import type { TaxLine, TaxLineSection } from "./engine.ts";

/** The app's catalog for a website locale: `en-my` reads `en`'s. */
function catalog(locale: string) {
  return TAX_COPY[locale] ?? TAX_COPY[locale.split("-")[0]] ?? TAX_COPY.en;
}

function splitGuide(raw: string): string[] {
  return raw
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function toGuide(entry: TaxGuideCopy | undefined): { allowed: string[]; notAllowed: string[] } {
  return {
    allowed: splitGuide(entry?.allowed ?? ""),
    notAllowed: splitGuide(entry?.notAllowed ?? ""),
  };
}

/** A line's title as the app has it (`lineTitle`), in the page's language, else English, else its key. */
export function taxLineTitle(line: Pick<TaxLine, "key" | "copyKey">, locale: string): string {
  const key = line.copyKey ?? line.key;
  return catalog(locale).lines[key] ?? TAX_COPY.en.lines[key] ?? line.key;
}

/** Allowed / Not allowed bullet points for a single line, in the page's language, else English. */
export function taxLineGuide(line: Pick<TaxLine, "key" | "copyKey">, locale: string): { allowed: string[]; notAllowed: string[] } {
  const key = line.copyKey ?? line.key;
  return toGuide(catalog(locale).lineNotes?.[key] ?? TAX_COPY.en.lineNotes?.[key]);
}

/** A shared limit's name as the app has it (`groupTitle`): "Medical". */
export function taxGroupTitle(groupKey: string, locale: string): string {
  return catalog(locale).groups?.[groupKey] ?? TAX_COPY.en.groups?.[groupKey] ?? groupKey;
}

/** Allowed / Not allowed bullet points for a shared-limit group, in the page's language, else English. */
export function taxGroupGuide(groupKey: string, locale: string): { allowed: string[]; notAllowed: string[] } {
  return toGuide(catalog(locale).groupNotes?.[groupKey] ?? TAX_COPY.en.groupNotes?.[groupKey]);
}

/** A section's heading as the app has it (`tax_relief.section.<section>`). */
export function taxSectionName(section: TaxLineSection | string, locale: string): string {
  return catalog(locale).sections[section] ?? TAX_COPY.en.sections[section] ?? section;
}

/** A section's short helper note as the app has it (`tax_relief.section_note.<section>`). */
export function taxSectionNote(section: TaxLineSection | string, locale: string): string {
  return catalog(locale).sectionNotes?.[section] ?? TAX_COPY.en.sectionNotes?.[section] ?? "";
}
