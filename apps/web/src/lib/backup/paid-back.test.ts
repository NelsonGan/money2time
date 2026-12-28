import assert from "node:assert/strict";
import { test } from "node:test";

import { foldableRefunds, paidBackByExpense, refundTitles } from "./paid-back.ts";
import { foldPaybackDay } from "./paybacks.ts";

test("parts of a claim add up in the expense's own currency only", () => {
  const hotel = { id: "hotel", type: "expense" as const, amount: 400, currency: "MYR", reimbursement_of_id: null };
  const lunch = { id: "lunch", type: "expense" as const, amount: 60, currency: "MYR", reimbursement_of_id: null };
  const paidBack = paidBackByExpense(
    [
      hotel,
      lunch,
      { id: "a", type: "income" as const, amount: 100, currency: "MYR", reimbursement_of_id: "hotel" },
      { id: "b", type: "income" as const, amount: 140, currency: "MYR", reimbursement_of_id: "hotel" },
      { id: "c", type: "income" as const, amount: 20, currency: "USD", reimbursement_of_id: "hotel" },
    ],
    "MYR",
  );
  assert.equal(paidBack(hotel), 240);
  assert.equal(paidBack(lunch), 0);
});

test("reimbursements of several claims into one account fold into one card", () => {
  const back = (id: string, claim: string, accountId = "bank") => ({ id, accountId, reimbursementOfId: claim });
  const day = [{ id: "coffee" }, back("r1", "hotel"), { id: "lunch" }, back("r2", "taxi"), back("r3", "paper", "cash")];
  assert.deepEqual(
    foldPaybackDay(day).map((entry) => (entry.kind === "row" ? entry.tx.id : [entry.kind, entry.txs.map((tx) => tx.id)])),
    ["coffee", ["reimbursements", ["r1", "r2"]], "lunch", "r3"],
  );
  // Two parts of one claim are not several claims.
  assert.equal(foldableRefunds([back("a", "hotel"), back("b", "hotel")]).size, 0);
});

test("a card names its claims from the notes the app wrote", () => {
  assert.deepEqual(refundTitles([{ note: "Reimbursed: Hotel" }, { note: "Reimbursed: Hotel" }, { note: "Reimbursed: Taxi: airport" }, { note: "Reimbursed" }]), ["Hotel", "Taxi: airport"]);
});
