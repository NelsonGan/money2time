import assert from "node:assert/strict";
import { test } from "node:test";

import { decimalMark, evaluateAmount, parseAmount, parseDecimal, pointAmount } from "./typed-amount.ts";

test("a typed amount reads as it does in the app's Quick entry", () => {
  const cases: [text: string, value: number, currency?: string, mark?: string][] = [
    ["12,50", 12.5],
    ["12.5", 12.5],
    ["1,200", 1200],
    ["1.200", 1200],
    ["-1,200", -1200],
    ["1,234.56", 1234.56],
    ["1.234,56", 1234.56],
    ["1,234,567", 1234567],
    ["1,20,000", 120000],
    ["0,500", 0.5],
    // Three decimals: the reader's own mark is the decimal one, the other groups.
    ["1.250", 1.25, "KWD", "."],
    ["1,200", 1200, "KWD", "."],
    ["12,500", 12.5, "TND", ","],
    ["1.200", 1200, "TND", ","],
    ["12,500", 12500, "EUR", ","],
    // A mark that is neither, as in Arabic, says nothing: either is a decimal.
    ["1.250", 1.25, "KWD", "٫"],
    ["1,250", 1.25, "KWD", "٫"],
    ["1,234.500", 1234.5, "KWD", ","],
  ];
  for (const [text, value, currency = "USD", mark = "."] of cases) assert.equal(Number(pointAmount(text, currency, mark)), value, `${text} ${currency} ${mark}`);
});

test("the decimal mark follows the language", () => {
  assert.equal(decimalMark("en"), ".");
  assert.equal(decimalMark("fr"), ",");
});

test("a form's amount is one amount or a sum, else nothing, in every language", () => {
  const cases: [text: string, en: number | null, de: number | null][] = [
    ["12,50", 12.5, 12.5],
    ["12.50", 12.5, 12.5],
    ["1200", 1200, 1200],
    [".5", 0.5, 0.5],
    ["-5", -5, -5],
    ["1,234.56", 1234.56, 1234.56],
    ["1.234,56", 1234.56, 1234.56],
    // The browser's own mark is a decimal mark, the other one groups.
    ["1,200", 1200, 1.2],
    ["1.200", 1.2, 1200],
    ["1,200+50", 1250, 51.2],
    ["1.200+50", 51.2, 1250],
    ["12+3.5", 15.5, 15.5],
    ["30/3", 10, 10],
    ["4x2,5", 10, 10],
    ["100-2x10", 80, 80],
    ["1,234,567+1", 1234568, null],
    ["1.234.567+1", null, 1234568],
    ["1.234.56", null, null],
    ["1,234,56", null, null],
    ["12.500.00", null, null],
    ["12,500,00", null, null],
    ["1.2.3", null, null],
    ["1,2,3", null, null],
    ["1.2.3+5", null, null],
    ["5+1.234.56", null, null],
    ["1,2.5", null, null],
    ["5+", null, null],
    ["5++5", null, null],
    ["abc", null, null],
    ["", null, null],
  ];
  for (const [text, en, de] of cases) {
    assert.equal(evaluateAmount(text, "en"), en, `${text} en`);
    for (const locale of ["de", "fr", "pl", "id"]) assert.equal(evaluateAmount(text, locale), de, `${text} ${locale}`);
  }
});

test("a rate keeps its decimals, and either mark can be the decimal one", () => {
  // Before, the mark that is not the browser's was dropped: "3,5" in English was 35.
  const cases: [text: string, en: number | null, de: number | null, percent: number | null][] = [
    ["3,5", 3.5, 3.5, 3.5],
    ["3.5", 3.5, 3.5, 3.5],
    ["4.725", 4.725, 4725, 4.725],
    ["4,725", 4725, 4.725, 4.725],
    ["0,125", 0.125, 0.125, 0.125],
    ["0.1234", 0.1234, 0.1234, 0.1234],
    ["16,500", 16500, 16.5, 16.5],
    ["1,234.5678", 1234.5678, 1234.5678, 1234.5678],
    ["16 500", 16500, 16500, 16500],
    ["360", 360, 360, 360],
    ["1.2.3", null, null, null],
    ["1.234.56", null, null, null],
    ["5.", null, null, null],
    ["abc", null, null, null],
    ["", null, null, null],
  ];
  for (const [text, en, de, percent] of cases) {
    assert.equal(parseDecimal(text, "."), en, `${text} en`);
    assert.equal(parseDecimal(text, ","), de, `${text} de`);
    assert.equal(parseDecimal(text), percent, `${text} percent`);
  }
});

test("a share typed in a split is one amount of money, or nothing", () => {
  assert.equal(parseAmount("12,50", "USD", "."), 12.5);
  assert.equal(parseAmount("1.200", "EUR", ","), 1200);
  assert.equal(parseAmount("1.250", "KWD", "."), 1.25);
  assert.equal(parseAmount("1,250", "TND", ","), 1.25);
  // On the way to the next digit, as on the phone.
  assert.equal(parseAmount("12.", "USD", "."), 12);
  assert.equal(parseAmount("12,", "EUR", ","), 12);
  assert.equal(parseAmount("1,234.", "USD", "."), 1234);
  assert.equal(parseAmount("1.234,", "EUR", ","), 1234);
  for (const text of ["1.2.3", "1,2,3", "1.2.", "12..", "1,2.", "."]) assert.equal(parseAmount(text, "USD", "."), null, text);
  assert.equal(parseAmount("", "USD", "."), null);
});
