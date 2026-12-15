import assert from "node:assert/strict";
import { test } from "node:test";

import { rowReceipts } from "./receipts.ts";

test("a row's receipts are its first, then its extras, repeats dropped", () => {
  assert.deepEqual(rowReceipts({ receipt_uri: "receipts/a.jpg", extra_receipt_uris: '["receipts/b.pdf","receipts/a.jpg","receipts/c.jpg"]' }), [
    "receipts/a.jpg",
    "receipts/b.pdf",
    "receipts/c.jpg",
  ]);
});

test("an older backup's row has only its one receipt, or none", () => {
  assert.deepEqual(rowReceipts({ receipt_uri: "receipts/a.jpg" }), ["receipts/a.jpg"]);
  assert.deepEqual(rowReceipts({ receipt_uri: null, extra_receipt_uris: null }), []);
  assert.deepEqual(rowReceipts({}), []);
  assert.deepEqual(rowReceipts(null), []);
});

test("a list that is not a JSON array of paths holds no extras", () => {
  assert.deepEqual(rowReceipts({ receipt_uri: "receipts/a.jpg", extra_receipt_uris: "[not json" }), ["receipts/a.jpg"]);
  assert.deepEqual(rowReceipts({ receipt_uri: "receipts/a.jpg", extra_receipt_uris: '["receipts/b.jpg"' }), ["receipts/a.jpg"]);
  // A lone path, as the app's own reader takes it (assetRefsInColumnValue).
  assert.deepEqual(rowReceipts({ extra_receipt_uris: "receipts/b.jpg" }), ["receipts/b.jpg"]);
  assert.deepEqual(rowReceipts({ extra_receipt_uris: '[1, null, "", "receipts/b.jpg"]' }), ["receipts/b.jpg"]);
  // The first receipt cleared by an older app, the rest kept.
  assert.deepEqual(rowReceipts({ receipt_uri: "", extra_receipt_uris: '["receipts/b.jpg"]' }), ["receipts/b.jpg"]);
});
