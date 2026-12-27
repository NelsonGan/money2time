/**
 * Regenerates src/lib/tax/copy/<language>.json: what the app calls each Tax
 * Relief line, section and shared limit, with what counts and what does not,
 * in every language this website has. Read from the app's catalogs
 * (apps/mobile/lib/i18n/locales, for Malaysia and Singapore) and its tax copy
 * (apps/mobile/features/taxRelief/copy, for every other country). The
 * dashboard shows them as the phone does, without a second translation to
 * keep in step, and loads only the page's language.
 *
 * Run after the app's tax copy changes:  node scripts/sync-tax-copy.mjs
 * `src/lib/tax/copy.test.ts` fails while a generated file is stale.
 */
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const LOCALES_DIR = new URL("../../mobile/lib/i18n/locales/", import.meta.url);
const TAX_COPY_DIR = new URL("../../mobile/features/taxRelief/copy/", import.meta.url);
const MESSAGES_DIR = new URL("../messages/", import.meta.url);
export const OUTPUT_DIR = new URL("../src/lib/tax/copy/", import.meta.url);

/** The website's full catalogs (`en-my` and the like borrow `en`'s). */
function webLocales() {
  return readdirSync(MESSAGES_DIR)
    .filter((file) => file.endsWith(".json") && !file.includes("-"))
    .map((file) => file.replace(/\.json$/, ""))
    .sort();
}

/** What the dates of a year are called (`TaxDeadline.copy`); copy.test.ts knows when one is missing. */
const DEADLINES = [
  "instalment",
  "interim",
  "th_half_year",
  "vn_rent_return",
  "vn_employer",
  "vn_business_return",
  "cn_business_return",
  "gb_register",
];

/** Titles by key, and the allowed / not allowed notes of those that have them. */
function named(entries = {}) {
  const titled = Object.entries(entries).filter(([, copy]) => typeof copy?.title === "string" && copy.title);
  return {
    titles: Object.fromEntries(titled.map(([key, copy]) => [key, copy.title])),
    notes: Object.fromEntries(
      Object.entries(entries)
        .filter(([, copy]) => copy?.allowed || copy?.not_allowed)
        .map(([key, copy]) => [key, { allowed: copy.allowed ?? "", notAllowed: copy.not_allowed ?? "" }]),
    ),
  };
}

/** One language's copy, or null when the app has no such language. */
async function readLocale(locale) {
  const read = async (dir) => {
    try {
      return (await import(new URL(`${locale}.ts`, dir).href)).default;
    } catch (error) {
      if (error?.code === "ERR_MODULE_NOT_FOUND") return null;
      throw error;
    }
  };
  const app = (await read(LOCALES_DIR))?.tax_relief;
  if (!app) return null;
  const countries = await read(TAX_COPY_DIR);
  if (!countries) throw new Error(`The app has no tax copy for ${locale}.`);
  const lines = named({ ...app.lines, ...countries.lines });
  const groups = named({ ...app.groups, ...countries.groups });
  return {
    formName: app.form_name,
    disclaimer: countries.disclaimer,
    deadlines: Object.fromEntries(DEADLINES.map((key) => [key, countries[key]])),
    deductions: countries.deductions,
    estimated: countries.estimated,
    sections: { ...app.section, ...countries.section },
    sectionNotes: { ...app.section_note, ...countries.section_note },
    lines: lines.titles,
    lineNotes: lines.notes,
    groups: groups.titles,
    groupNotes: groups.notes,
  };
}

/** Each generated file's text, by its name. */
export async function renderTaxCopy() {
  const files = {};
  for (const locale of webLocales()) {
    const copy = await readLocale(locale);
    if (copy) files[`${locale}.json`] = `${JSON.stringify(copy, null, 2)}\n`;
  }
  if (!files["en.json"]) throw new Error("No tax copy in the app's en catalog.");
  return files;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files = await renderTaxCopy();
  rmSync(OUTPUT_DIR, { recursive: true, force: true });
  mkdirSync(OUTPUT_DIR, { recursive: true });
  for (const [name, text] of Object.entries(files)) writeFileSync(new URL(name, OUTPUT_DIR), text);
  console.log(`Wrote ${Object.keys(files).length} languages to ${fileURLToPath(OUTPUT_DIR)}`);
}
