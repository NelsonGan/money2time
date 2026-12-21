import assert from "node:assert/strict";
import { test } from "node:test";

import { readBackup } from "./parse.ts";
import { hasTags, tagsOf, transactionSearchText } from "./tags.ts";

test("phone backups can mix tagged transactions and older untagged rows", () => {
  const backup = readBackup({ version: 3, tables: { transactions: [{ tags: "#Work #旅費 #work" }, { note: "Order #123" }] } });
  const [current, older] = backup.tables.transactions.map((tx) => tagsOf(tx.tags));
  assert.deepEqual(current, ["#work", "#旅費"]);
  assert.deepEqual(older, []);
  assert.deepEqual(tagsOf(42), []);
  assert.equal(hasTags(older, []), true);
  assert.equal(hasTags(current, ["#旅費", "#work"]), true);
  assert.equal(hasTags(current, ["#work", "#other"]), false);
  assert.equal(hasTags(["#workout"], ["#work"]), false);
});

test("tag search preserves existing title, category and amount phrases", () => {
  const tx = { note: "Train", originalAmount: 12 };
  assert.equal(transactionSearchText(tx, "Transport"), "train transport 12");
  assert.equal(transactionSearchText({ ...tx, tags: ["#work", "#travel"] }, "Transport"), "train transport 12\n#work #travel");
});
