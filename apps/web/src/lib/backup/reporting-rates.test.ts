import assert from "node:assert/strict";
import { test } from "node:test";
import { reportingRates, totalsCurrency } from "./reporting-rates.ts";

test("a currency switch uses the phone's new base even with a newer reverse quote", () => {
  const old = { id: "old", base_currency: "USD", quote_currency: "MYR", rate: 5, as_of_date: "2026-12-02" };
  const current = { id: "new", base_currency: "MYR", quote_currency: "USD", rate: 0.25, as_of_date: "2026-12-01" };
  assert.equal(reportingRates("MYR", [current, old]).get("USD"), 0.25);
  assert.equal(reportingRates("MYR", [old, current]).get("USD"), 0.25);
  assert.equal(reportingRates("MYR", [old]).get("USD"), 0.2);
  assert.equal(reportingRates("MYR").size, 0);
});

test("account totals show in the picked currency only while it is offered and has a rate", () => {
  const quote = (base_currency: string, quote_currency: string) => ({ id: base_currency + quote_currency, base_currency, quote_currency, rate: 0.25 });
  const rates = [quote("MYR", "USD"), quote("EUR", "MYR")];
  assert.equal(totalsCurrency("USD", "MYR", ["MYR", "USD"], rates), "USD");
  assert.equal(totalsCurrency("USD", "MYR", ["MYR"], rates), "MYR");
  assert.equal(totalsCurrency("SGD", "MYR", ["MYR", "SGD"], rates), "MYR");
  // The phone does not read a quote kept the other way round.
  assert.equal(totalsCurrency("EUR", "MYR", ["MYR", "EUR"], rates), "MYR");
  assert.equal(totalsCurrency(null, "MYR", ["MYR", "USD"], rates), "MYR");
  assert.equal(totalsCurrency(undefined, "MYR", ["MYR"], rates), "MYR");
});
