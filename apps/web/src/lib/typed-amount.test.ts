import assert from "node:assert/strict";
import { test } from "node:test";

import { decimalMark, pointAmount } from "./typed-amount.ts";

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
