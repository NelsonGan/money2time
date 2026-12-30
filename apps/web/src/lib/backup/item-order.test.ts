import assert from "node:assert/strict";
import { test } from "node:test";
import { orderItemRows } from "./item-order.ts";
import type { ItemRow, SettingsRow } from "./types.ts";

const item = (id: string, purchase_date: string, sort_order: number) => ({ id, name: id, purchase_date, sort_order }) as ItemRow;
const settings = (items_sort?: string | null) => ({ id: "primary", ...(items_sort === undefined ? {} : { items_sort }) }) as SettingsRow;
const ids = (rows: ItemRow[], sort?: string | null) => orderItemRows(rows, settings(sort)).map((row) => row.id);

const untouched = [item("newer", "2026-06-01", -1), item("older", "2024-01-01", -2)];
const dragged = [item("older", "2024-01-01", 0), item("newer", "2026-06-01", 1)];

test("lists the newest purchase first until the items are dragged", () => {
  assert.deepEqual(ids(untouched, null), ["newer", "older"]);
  assert.deepEqual(ids(dragged, null), ["older", "newer"]);
});

test("follows what was chosen on the phone", () => {
  assert.deepEqual(ids(dragged, "date"), ["newer", "older"]);
  assert.deepEqual(ids(untouched, "custom"), ["older", "newer"]);
});

test("keeps the stored order of a backup from before the choice", () => {
  assert.deepEqual(ids(untouched), ["older", "newer"]);
});
