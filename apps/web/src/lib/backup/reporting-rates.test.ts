import assert from "node:assert/strict";
import { test } from "node:test";
import { accountTotals, reportingRates } from "./reporting-rates.ts";

test("a currency switch uses the phone's new base even with a newer reverse quote", () => {
  const old = { id: "old", base_currency: "USD", quote_currency: "MYR", rate: 5, as_of_date: "2026-12-02" };
  const current = { id: "new", base_currency: "MYR", quote_currency: "USD", rate: 0.25, as_of_date: "2026-12-01" };
  assert.equal(reportingRates("MYR", [current, old]).get("USD"), 0.25);
  assert.equal(reportingRates("MYR", [old, current]).get("USD"), 0.25);
  assert.equal(reportingRates("MYR", [old]).get("USD"), 0.2);
  assert.equal(reportingRates("MYR").size, 0);
});

const quote = (base_currency: string, quote_currency: string, rate: number) => ({ id: base_currency + quote_currency, base_currency, quote_currency, rate });

test("account totals show in the picked currency only while it is offered and has a rate", () => {
  const rows = [quote("MYR", "USD", 0.25), quote("EUR", "MYR", 5)];
  const shown = (picked: string | null | undefined, offered: string[]) => accountTotals(picked, "MYR", offered, rows).currency;
  assert.equal(shown("USD", ["MYR", "USD"]), "USD");
  assert.equal(shown("USD", ["MYR"]), "MYR");
  assert.equal(shown("SGD", ["MYR", "SGD"]), "MYR");
  // The phone does not read a quote kept the other way round.
  assert.equal(shown("EUR", ["MYR", "EUR"]), "MYR");
  assert.equal(shown(null, ["MYR", "USD"]), "MYR");
  assert.equal(accountTotals(undefined, "MYR", ["MYR"]).currency, "MYR");
});

test("account totals convert as the phone does", () => {
  const { convert } = accountTotals("USD", "MYR", ["MYR", "USD"], [quote("MYR", "USD", 0.25), quote("EUR", "MYR", 5)]);
  assert.equal(convert(100, "USD"), 100);
  assert.equal(convert(100, "MYR"), 25);
  // Only quoted the other way round, so it counts as main currency.
  assert.equal(convert(100, "EUR"), 25);
  assert.equal(convert(100, "XXX"), 25);
});
