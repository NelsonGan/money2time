import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { test } from "node:test";

import { OUTPUT_DIR, renderTaxCopy } from "../../../scripts/sync-tax-copy.mjs";
import { fillCopy, type TaxCopy, taxGroupGuide, taxGroupTitle, taxLineGuide, taxLineTitle, taxSectionName, taxSectionNote } from "./copy.ts";
import { TAX_COUNTRY_RULES, taxCountryRules, type TaxYearRules } from "./engine.ts";

const copyOf = async (language: string) => JSON.parse(await readFile(new URL(`${language}.json`, OUTPUT_DIR), "utf8")) as TaxCopy;

test("the tax copy is the app's: run `node scripts/sync-tax-copy.mjs` when this fails", async () => {
  const files = await renderTaxCopy();
  assert.deepEqual((await readdir(OUTPUT_DIR)).sort(), Object.keys(files).sort());
  for (const [name, text] of Object.entries(files)) assert.equal(await readFile(new URL(name, OUTPUT_DIR), "utf8"), text, name);
});

/** Every line and shared limit of a year has a name and its notes. */
function checkNamed(copy: TaxCopy, label: string, rules: TaxYearRules) {
  for (const line of rules.lines) {
    assert.notEqual(taxLineTitle(copy, line), line.key, `${label} ${line.key}`);
    const guide = taxLineGuide(copy, line);
    assert.ok(guide.allowed.length > 0, `${label} ${line.key} allowed`);
    assert.ok(line.kind === "auto" || guide.notAllowed.length > 0, `${label} ${line.key} notAllowed`);
  }
  for (const group of rules.groups) {
    assert.notEqual(taxGroupTitle(copy, group.key), group.key, `${label} group ${group.key}`);
    assert.ok(taxGroupGuide(copy, group.key).allowed.length > 0, `${label} group ${group.key} allowed`);
  }
}

test("every line the rules can give has an English title", async () => {
  const copy = await copyOf("en");
  const malaysia = taxCountryRules("MY")!;
  const everything = {
    marital: "married",
    spouseIncome: "none",
    spouseDisabled: true,
    disabled: true,
    incomeTypes: ["salary", "business", "rental", "investment"],
    children: {
      under18: 1,
      preUniversity: 0,
      higherEducation: 0,
      disabled: 0,
      disabledStudying: 0,
    },
    youngestChild: "upTo2",
    parents: true,
    firstHome: "upTo500k",
    zakat: true,
  };
  for (const { year } of malaysia.years) checkNamed(copy, malaysia.yearLabel(year), malaysia.rules(year, everything)!);
  const singapore = taxCountryRules("SG")!;
  const sgEverything = {
    resident: true,
    citizenship: "citizen_pr",
    ageBand: "under55",
    marital: "married",
    disabled: true,
    incomeTypes: ["salary", "business", "rental", "investment"],
    spouseSupport: "disabled_spouse",
    children: { qualifying: 2, disabled: 1 },
    workingMother: true,
    wmcrPre2024: 1,
    wmcrFrom2024: 1,
    grandparentCaregiver: true,
    hasPtr: true,
    parents: { staying: 1, notStaying: 1, stayingDisabled: 0, notStayingDisabled: 0 },
    disabledSiblings: 1,
    nsmanSelf: "general_active",
    nsmanFamily: "parent",
  };
  for (const { year } of singapore.years) checkNamed(copy, `SG ${singapore.yearLabel(year)}`, singapore.rules(year, sgEverything)!);
  assert.equal(taxSectionName(copy, "sg_adjustments"), "Donations & rebates");
  assert.ok(taxSectionNote(copy, "spending").length > 0);
  assert.ok(taxSectionNote(copy, "sg_adjustments").length > 0);
});

test("so does every line of the countries written as data, for the answers they start from", async () => {
  const copy = await copyOf("en");
  for (const country of TAX_COUNTRY_RULES) {
    if (!country.questions) continue;
    for (const { year } of country.years) checkNamed(copy, `${country.code} ${country.yearLabel(year)}`, country.rules(year, country.defaultAnswers())!);
  }
});

test("every date of a year has a name", async () => {
  const { deadlines } = await copyOf("en");
  for (const country of TAX_COUNTRY_RULES) {
    if (!country.questions) continue;
    for (const { year } of country.years) {
      const { schedule } = country.filing(year, { incomeTypes: ["salary", "business", "rental", "investment"] });
      for (const { copy } of schedule) assert.ok(deadlines[copy.key.split(".").pop()!], `${country.code} ${copy.key}`);
    }
  }
});

test("each language says it in its own words, and blanks are filled", async () => {
  const [en, ms] = await Promise.all([copyOf("en"), copyOf("ms")]);
  const line = { key: "lifestyle" };
  assert.notEqual(taxLineTitle(ms, line), taxLineTitle(en, line));
  assert.equal(taxSectionName(en, "spending"), "Your spending");
  assert.equal(fillCopy(en.formName, { form: "BE" }), "Form BE");
  assert.match(fillCopy(en.disclaimer, { authority: "HMRC" }), /HMRC/);
});
