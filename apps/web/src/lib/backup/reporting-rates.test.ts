import assert from "node:assert/strict";
import { test } from "node:test";
import { reportingRates } from "./reporting-rates.ts";

test("a currency switch uses the phone's new base even with a newer reverse quote", () => {
  const old = { id: "old", base_currency: "USD", quote_currency: "MYR", rate: 5, as_of_date: "2026-12-02" };
  const current = { id: "new", base_currency: "MYR", quote_currency: "USD", rate: 0.25, as_of_date: "2026-12-01" };
  assert.equal(reportingRates("MYR", [current, old]).get("USD"), 0.25);
  assert.equal(reportingRates("MYR", [old, current]).get("USD"), 0.25);
  assert.equal(reportingRates("MYR", [old]).get("USD"), 0.2);
  assert.equal(reportingRates("MYR").size, 0);
});
