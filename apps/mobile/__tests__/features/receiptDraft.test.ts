import { PRO_LIMITS } from '~/constants/proLimits';
import {
  appendReceipts,
  MAX_RECEIPTS_PER_PICK,
  pendingReceiptCount,
  receiptPickLimit,
  receiptsDroppedByChange,
  receiptsToDeleteOnDiscard,
  receiptsToDeleteOnSave,
  removeReceiptAt,
  replaceReceiptAt,
} from '~/features/transactions/lib/receiptDraft';
import { splitReceipts } from '~/utils/receiptList';

const A = 'receipts/a.jpg';
const B = 'receipts/b.pdf';
const C = 'receipts/c.jpg';
const D = 'receipts/d.jpg';

describe('receipt list edits', () => {
  it('adds picks at the end, in order, without repeats', () => {
    expect(appendReceipts([A], [B, C, A])).toEqual([A, B, C]);
    expect(appendReceipts([], [B])).toEqual([B]);
  });

  it('replaces one in place, or adds it when the index is gone', () => {
    expect(replaceReceiptAt([A, B, C], 1, D)).toEqual([A, D, C]);
    expect(replaceReceiptAt([A], 3, D)).toEqual([A, D]);
  });

  it('removes one by index', () => {
    expect(removeReceiptAt([A, B, C], 0)).toEqual([B, C]);
    expect(removeReceiptAt([A], 0)).toEqual([]);
  });

  it('saves the first as receiptUri and the rest as extras', () => {
    expect(splitReceipts(removeReceiptAt([A, B, C], 0))).toEqual({
      receiptUri: B,
      extraReceiptUris: [C],
    });
  });
});

describe('which files go when', () => {
  it('deletes a file picked while editing as soon as it is replaced or removed', () => {
    // A was saved, C was picked here; C replaced by D, B removed.
    expect(receiptsDroppedByChange([A, B, C], [A, D], [A, B])).toEqual([C]);
  });

  it('keeps a saved file until a save drops it', () => {
    expect(receiptsDroppedByChange([A, B], [B], [A, B])).toEqual([]);
    expect(receiptsToDeleteOnSave([B, D], [A, B])).toEqual([A]);
  });

  it('deletes only the files picked here when the editor closes unsaved', () => {
    expect(receiptsToDeleteOnDiscard([A, C, D], [A, B])).toEqual([C, D]);
    expect(pendingReceiptCount([A, C, D], [A, B])).toBe(2);
  });
});

describe('receiptPickLimit', () => {
  it('lets Pro take a full pick', () => {
    expect(receiptPickLimit(true, 500)).toBe(MAX_RECEIPTS_PER_PICK);
  });

  it('caps a free pick at what the free limit leaves', () => {
    expect(receiptPickLimit(false, 0)).toBe(MAX_RECEIPTS_PER_PICK);
    expect(receiptPickLimit(false, PRO_LIMITS.FREE_MAX_RECEIPTS - 3)).toBe(3);
    expect(receiptPickLimit(false, PRO_LIMITS.FREE_MAX_RECEIPTS)).toBe(1);
  });
});
