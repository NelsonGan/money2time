import { ownBillIds } from '~/features/albums/lib/billEffect';

const bill = (id: string, paidBy: string, shares: Record<string, number>) => ({
  id,
  paidBy,
  amount: Object.values(shares).reduce((sum, amount) => sum + amount, 0),
  shares: Object.entries(shares).map(([memberId, amount]) => ({ memberId, amount })),
});

describe('ownBillIds', () => {
  const bills = [
    bill('coffee', 'me', { me: 12 }),
    bill('split', 'me', { me: 10, dan: 10 }),
    // Paid for someone else, or by someone else for the user: others are in it.
    bill('treat', 'me', { dan: 40 }),
    bill('covered', 'dan', { me: 15 }),
    bill('theirs', 'dan', { dan: 30 }),
    // A member left on the bill with nothing to pay is not in it.
    bill('zero', 'me', { me: 9, dan: 0 }),
  ];

  it('is the bills the user paid with nobody else on them', () => {
    expect([...ownBillIds(bills, 'me')]).toEqual(['coffee', 'zero']);
  });

  it("is each member's own", () => {
    expect([...ownBillIds(bills, 'dan')]).toEqual(['theirs']);
  });

  it('is nothing before the user is on the list', () => {
    expect(ownBillIds(bills, null).size).toBe(0);
  });
});
