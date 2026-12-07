import assert from "node:assert/strict";
import { test } from "node:test";

import type { Model, Tx } from "../../lib/backup/model.ts";
import { applyPerson } from "./filters.ts";

const tx = (id: string, person?: string) => ({ id, person }) as Tx;

const model = {
  txs: [tx("t1", "owner"), tx("t2", "user-a"), tx("t3", "user-a")],
  txById: new Map(),
  trips: [{ id: "trip", txIds: ["t1", "t2"] }],
  paybackRows: [tx("payback-row:a", "owner"), tx("payback-row:b", "user-a")],
  people: [
    { key: "owner", name: "Nelson", label: "Nelson", color: "#4F8A8B", current: true },
    { key: "user-a", name: "Aisha", label: "Aisha", color: "#7A6FB0", current: true },
  ],
  accounts: [{ id: "cash" }],
} as unknown as Model;

test("one person's page has only their entries, balances untouched", () => {
  const theirs = applyPerson(model, "user-a");
  assert.deepEqual(theirs.txs.map((t) => t.id), ["t2", "t3"]);
  assert.deepEqual([...theirs.txById.keys()], ["t2", "t3"]);
  assert.deepEqual(theirs.trips[0].txIds, ["t2"]);
  assert.deepEqual(theirs.paybackRows.map((t) => t.id), ["payback-row:b"]);
  assert.equal(theirs.accounts, model.accounts);
});

test("everyone, or someone not in this data, leaves the model as it is", () => {
  assert.equal(applyPerson(model, null), model);
  assert.equal(applyPerson(model, "user-gone"), model);
});
