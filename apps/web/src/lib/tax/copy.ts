import { TAX_COPY } from "./copy.generated.ts";
import type { TaxLine, TaxLineSection } from "./engine.ts";

/** The app's catalog for a website locale: `en-my` reads `en`'s. */
function catalog(locale: string) {
  return TAX_COPY[locale] ?? TAX_COPY[locale.split("-")[0]] ?? TAX_COPY.en;
}

/** A line's title as the app has it (`lineTitle`), in the page's language, else English, else its key. */
export function taxLineTitle(line: Pick<TaxLine, "key" | "copyKey">, locale: string): string {
  const key = line.copyKey ?? line.key;
  return catalog(locale).lines[key] ?? TAX_COPY.en.lines[key] ?? line.key;
}

/** A shared limit's name as the app has it (`groupTitle`): "Medical". */
export function taxGroupTitle(groupKey: string, locale: string): string {
  return catalog(locale).groups?.[groupKey] ?? TAX_COPY.en.groups?.[groupKey] ?? groupKey;
}

/** A section's heading as the app has it (`tax_relief.section.<section>`). */
export function taxSectionName(section: TaxLineSection | string, locale: string): string {
  return catalog(locale).sections[section] ?? TAX_COPY.en.sections[section] ?? section;
}
