import {
  addFee,
  applyPercentToItems,
  buildDraftFromPersisted,
  buildDraftFromSeed,
  computeDraft,
  draftItemsSubtotal,
  draftToRepositoryInput,
  isSharedEqually,
  ME_PERSON_ID,
  type ReceiptSplitDraft,
  withoutEmptyFees,
  withPeopleCount,
} from '~/features/transactions/components/receiptSplit/receiptSplitDraft';
import type { ReceiptSplit } from '~/types';

// A delivery order: what each person had, and a fee they all share.

const order = (): ReceiptSplitDraft => {
  const draft = buildDraftFromSeed(
    {
      items: [
        { name: 'Hojicha latte', quantity: 1, lineTotal: 12 },
        { name: 'Matcha latte', quantity: 1, lineTotal: 11 },
      ],
      merchant: null,
      currency: 'MYR',
      date: '2026-12-31',
      receiptUri: null,
      categoryId: null,
      accountId: null,
    },
    { currency: 'MYR', date: '2026-12-31', accountId: null },
  );
  const friend = draft.people[1]!.id;
  const [mine, theirs] = draft.items;
  return {
    ...draft,
    items: [
      { ...mine!, shares: [{ personId: ME_PERSON_ID, weight: 1 }] },
      { ...theirs!, shares: [{ personId: friend, weight: 1 }] },
    ],
  };
};
const withFee = (amount: string, name = 'Delivery fee') => {
  const draft = addFee(order(), name);
  const fee = draft.items[draft.items.length - 1]!;
  return { ...draft, items: [...draft.items.slice(0, -1), { ...fee, lineTotal: amount }] };
};
const totals = (draft: ReceiptSplitDraft) =>
  computeDraft(draft).perPerson.map((person) => person.total);

describe('fees on a split receipt', () => {
  it('adds the fee to the bill and shares it equally, to the cent', () => {
    const draft = withFee('6.51');
    expect(draftItemsSubtotal(draft)).toBe(29.51);
    expect(computeDraft(draft).unassignedItemIds).toEqual([]);
    expect(totals(draft)).toEqual([15.26, 14.25]);
  });

  it('includes a friend added later, and not one taken off', () => {
    const three = withPeopleCount(withFee('6.00'), 3);
    const fee = three.items[2]!;
    expect(isSharedEqually(fee, three.people)).toBe(true);
    expect(totals(three)).toEqual([14, 13, 2]);
    // The items people had are nobody else's.
    expect(three.items[0]!.shares).toHaveLength(1);
    expect(totals(withPeopleCount(three, 2))).toEqual([15, 14]);
  });

  it('leaves a fee the user gave to some people alone', () => {
    const draft = withFee('6.00');
    const mine = {
      ...draft,
      items: draft.items.map((item) =>
        item.isFee ? { ...item, shares: item.shares.slice(0, 1) } : item,
      ),
    };
    expect(withPeopleCount(mine, 3).items[2]!.shares).toHaveLength(1);
  });

  it('keeps its amount when tax is applied to the items', () => {
    const items = applyPercentToItems(withFee('6.50').items, 10);
    expect(items.map((item) => item.lineTotal)).toEqual(['13.20', '12.10', '6.50']);
  });

  it('drops a fee left without an amount, and nothing else', () => {
    expect(withoutEmptyFees(withFee('')).items).toHaveLength(2);
    const draft = withFee('6.50');
    expect(withoutEmptyFees(draft)).toBe(draft);
  });

  it('is still a fee, shared by everyone, when the bill is opened again', () => {
    const draft = withFee('6.50');
    const names = new Map(draft.people.map((person) => [person.id, person.isSelf ? '' : 'Mei']));
    const saved = draftToRepositoryInput(draft, 'manual', names);
    const record = {
      ...saved,
      merchant: null,
      receiptImageUri: null,
      items: saved.items.map((item, index) => ({ ...item, id: `i${index}`, sortOrder: index })),
    } as unknown as ReceiptSplit;
    const opened = buildDraftFromPersisted(record, [], {
      date: '2026-12-31',
      categoryId: null,
      accountId: null,
    });
    const fee = opened.items[2]!;
    expect(fee).toMatchObject({ name: 'Delivery fee', lineTotal: '6.50', isFee: true });
    expect(isSharedEqually(fee, opened.people)).toBe(true);
  });
});
