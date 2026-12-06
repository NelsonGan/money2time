import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

import { OUTPUT, renderTaxCopy } from "../../../scripts/sync-tax-copy.mjs";
import { taxGroupGuide, taxLineGuide, taxLineTitle, taxSectionName, taxSectionNote } from "./copy.ts";
import { taxCountryRules } from "./engine.ts";

test("the tax line titles are the app's: run `node scripts/sync-tax-copy.mjs` when this fails", async () => {
  assert.equal(await readFile(OUTPUT, "utf8"), await renderTaxCopy());
});

test("every line the rules can give has an English title", () => {
  const rules = taxCountryRules("MY")!;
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
  for (const { year } of rules.years) {
    const yearRules = rules.rules(year, everything)!;
    for (const line of yearRules.lines) {
      assert.notEqual(taxLineTitle(line, "en"), line.key, `YA${year} ${line.key}`);
      const guide = taxLineGuide(line, "en");
      assert.ok(guide.allowed.length > 0, `YA${year} ${line.key} allowed`);
      assert.ok(guide.notAllowed.length > 0, `YA${year} ${line.key} notAllowed`);
    }
    for (const group of yearRules.groups) {
      const guide = taxGroupGuide(group.key, "en");
      assert.ok(guide.allowed.length > 0, `YA${year} group ${group.key} allowed`);
      assert.ok(guide.notAllowed.length > 0, `YA${year} group ${group.key} notAllowed`);
    }
  }
  const sg = taxCountryRules("SG")!;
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
  for (const { year } of sg.years) {
    for (const line of sg.rules(year, sgEverything)!.lines) {
      assert.notEqual(taxLineTitle(line, "en"), line.key, `SG ${sg.yearLabel(year)} ${line.key}`);
      const guide = taxLineGuide(line, "en");
      assert.ok(guide.allowed.length > 0, `SG ${sg.yearLabel(year)} ${line.key} allowed`);
      assert.ok(guide.notAllowed.length > 0, `SG ${sg.yearLabel(year)} ${line.key} notAllowed`);
    }
  }
  assert.equal(taxSectionName("sg_adjustments", "en"), "Donations & rebates");
  assert.ok(taxSectionNote("spending", "en").length > 0);
  assert.ok(taxSectionNote("sg_adjustments", "en").length > 0);
});

test("a regional locale reads its language's titles, and an unknown one English", () => {
  const line = { key: "lifestyle" };
  assert.equal(taxLineTitle(line, "en-my"), taxLineTitle(line, "en"));
  assert.equal(taxLineTitle(line, "xx"), taxLineTitle(line, "en"));
  assert.notEqual(taxLineTitle(line, "ms"), taxLineTitle(line, "en"));
  assert.equal(taxSectionName("spending", "en"), "Your spending");
});
