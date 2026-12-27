import type { TaxLine, TaxLineSection } from "./engine.ts";

/** What the app calls Tax Relief's lines, sections and limits in one language (`copy/<language>.json`, by `scripts/sync-tax-copy.mjs`). */
export type TaxCopy = {
  /** "Form {{form}}", for returns known by letters. */
  formName: string;
  /** Estimates only, from {{authority}}. */
  disclaimer: string;
  /** Payment and other dates by name: "Instalment {{n}} of {{count}}". */
  deadlines: Record<string, string>;
  /** What comes off income, where a country has no reliefs of its own name. */
  deductions: string;
  /** On an amount worked out from pay, until the real one is claimed. */
  estimated: string;
  sections: Record<string, string>;
  sectionNotes: Record<string, string>;
  lines: Record<string, string>;
  lineNotes: Record<string, TaxNotes>;
  groups: Record<string, string>;
  groupNotes: Record<string, TaxNotes>;
};
type TaxNotes = { allowed: string; notAllowed: string };
type Guide = { allowed: string[]; notAllowed: string[] };

/** The languages the app has: any other page language reads English. */
const LANGUAGES = new Set(
  "da de en es fil fr hi id it ja ko ms nb nl pl pt ru sv th tr uk vi zh".split(" "),
);

const loaded = new Map<string, Promise<TaxCopy>>();

/** The app's tax copy for a page language (`en-my` reads `en`'s), loaded when Tax Relief opens and kept. */
export function loadTaxCopy(locale: string): Promise<TaxCopy> {
  const base = locale.toLowerCase().split("-")[0] ?? "en";
  const language = LANGUAGES.has(base) ? base : "en";
  let copy = loaded.get(language);
  if (!copy) {
    copy = import(`./copy/${language}.json`).then((module) => module.default as TaxCopy);
    // A failed download is asked for again next time.
    copy.catch(() => loaded.delete(language));
    loaded.set(language, copy);
  }
  return copy;
}

/** The app's `{{name}}` blanks, filled. */
export function fillCopy(text: string, params: Readonly<Record<string, string | number>> = {}): string {
  return text.replace(/\{\{(\w+)\}\}/g, (blank, name: string) => String(params[name] ?? blank));
}

function toGuide(notes: TaxNotes | undefined): Guide {
  const split = (raw = "") =>
    raw
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean);
  return { allowed: split(notes?.allowed), notAllowed: split(notes?.notAllowed) };
}

/** A line's title as the app has it (`lineTitle`), else its key. */
export function taxLineTitle(copy: TaxCopy, line: Pick<TaxLine, "key" | "copyKey">): string {
  return copy.lines[line.copyKey ?? line.key] ?? line.key;
}

/** Allowed / Not allowed bullet points for a single line. */
export function taxLineGuide(copy: TaxCopy, line: Pick<TaxLine, "key" | "copyKey">): Guide {
  return toGuide(copy.lineNotes[line.copyKey ?? line.key]);
}

/** A shared limit's name as the app has it (`groupTitle`): "Medical". */
export function taxGroupTitle(copy: TaxCopy, groupKey: string): string {
  return copy.groups[groupKey] ?? groupKey;
}

/** Allowed / Not allowed bullet points for a shared-limit group. */
export function taxGroupGuide(copy: TaxCopy, groupKey: string): Guide {
  return toGuide(copy.groupNotes[groupKey]);
}

/** A section's heading as the app has it. */
export function taxSectionName(copy: TaxCopy, section: TaxLineSection | string): string {
  return copy.sections[section] ?? section;
}

/** A section's short helper note as the app has it. */
export function taxSectionNote(copy: TaxCopy, section: TaxLineSection | string): string {
  return copy.sectionNotes[section] ?? "";
}
