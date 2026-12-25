import assert from "node:assert/strict";
import { test } from "node:test";

import { decimalMark, evaluateAmount, pointAmount } from "./typed-amount.ts";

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
