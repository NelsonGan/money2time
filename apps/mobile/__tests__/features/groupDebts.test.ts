import {
  evenPayments,
  type GroupDebt,
  matchesGroupDebt,
  openShares,
  paidFrom,
  pairwiseDebts,
  recordPaymentRows,
  settleDebt,
  settlesGroupDebt,
  simplifyDebts,
} from '~/features/albums/lib/groupDebts';
import type { AlbumExpense, AlbumSettlement } from '~/types';

const at = '2026-11-12T00:00:00.000Z';

/** A bill `paidBy` paid, with what each other member owes of it. */
function bill(
  id: string,
  paidBy: string,
  owes: Record<string, number>,
  overrides: Partial<AlbumExpense> = {},
): AlbumExpense {
  const shares = Object.entries(owes).map(([memberId, amount]) => ({ memberId, amount }));
  return {
    id,
    groupId: 'bali',
    date: '2026-11-12',
    note: id,
    amount: shares.reduce((sum, share) => sum + share.amount, 0),
    currency: 'MYR',
    category: 'other',
    paidBy,
    shares,
    createdBy: null,
    createdAt: at,
    updatedAt: at,
    deletedAt: null,
    ...overrides,
  };
}

function payment(id: string, expenseId: string | null, from: string, to: string, amount: number) {
  return {
    id,
    groupId: 'bali',
    expenseId,
    fromMember: from,
    toMember: to,
    amount,
    currency: 'MYR',
    date: '2026-11-13',
    createdBy: null,
    createdAt: at,
    updatedAt: at,
    deletedAt: null,
  } satisfies AlbumSettlement;
}

const text = (debts: GroupDebt[]) =>
  debts.map((debt) => `${debt.from}>${debt.to} ${debt.currency} ${debt.amount}`);

/** The group after `payments` are recorded on its bills. */
function after(
  expenses: AlbumExpense[],
  payments: { expenseId: string | null; from: string; to: string; amount: number }[],
  currency = 'MYR',
) {
  return openShares(
    expenses,
    payments.map((item, index) => ({
      ...payment(`p${index}`, item.expenseId, item.from, item.to, item.amount),
      currency,
    })),
  );
}

describe('who owes whom', () => {
  it('is each share still owed to the bill’s payer, per currency, each pair netted', () => {
    const expenses = [
      bill('dinner', 'nelson', { nelson: 30, aisha: 30, ben: 30 }),
      bill('taxi', 'aisha', { aisha: 10, nelson: 10 }),
      bill('sushi', 'ben', { ben: 1500, nelson: 1500 }, { currency: 'JPY' }),
      bill('gone', 'ben', { nelson: 99 }, { deletedAt: at }),
    ];
    const open = openShares(expenses, [payment('s1', 'dinner', 'ben', 'nelson', 12)]);
    expect(open).toEqual([
      { expenseId: 'dinner', from: 'aisha', to: 'nelson', currency: 'MYR', amount: 30 },
      { expenseId: 'dinner', from: 'ben', to: 'nelson', currency: 'MYR', amount: 18 },
      { expenseId: 'sushi', from: 'nelson', to: 'ben', currency: 'JPY', amount: 1500 },
      { expenseId: 'taxi', from: 'nelson', to: 'aisha', currency: 'MYR', amount: 10 },
    ]);
    expect(text(pairwiseDebts(open))).toEqual([
      'nelson>ben JPY 1500',
      'aisha>nelson MYR 20',
      'ben>nelson MYR 18',
    ]);
  });
});

describe('a bill whose currency changed after a payment', () => {
  it('keeps the payment, owed back in its own currency, and settles when paid back', () => {
    // Ben paid Nelson MYR 30 on dinner; then dinner was changed to USD.
    const dinner = bill('dinner', 'nelson', { nelson: 10, ben: 10 }, { currency: 'USD' });
    const paid = payment('s1', 'dinner', 'ben', 'nelson', 30);
    expect(openShares([dinner], [paid])).toEqual([
      { expenseId: 'dinner', from: 'ben', to: 'nelson', currency: 'USD', amount: 10 },
      { expenseId: 'dinner', from: 'nelson', to: 'ben', currency: 'MYR', amount: 30 },
    ]);
    // Paying the ringgit back on the bill closes that side.
    const back = { ...payment('s2', 'dinner', 'nelson', 'ben', 30) };
    expect(openShares([dinner], [paid, back])).toEqual([
      { expenseId: 'dinner', from: 'ben', to: 'nelson', currency: 'USD', amount: 10 },
    ]);
  });
});

describe('a payment on no bill (Record a payment)', () => {
  it('is owed back by whoever got it, set off against the pair’s bills', () => {
    // Aisha owes Nelson 20 on dinner; she hands him 50 in cash.
    const expenses = [bill('dinner', 'nelson', { nelson: 20, aisha: 20 })];
    const open = after(expenses, [{ expenseId: null, from: 'aisha', to: 'nelson', amount: 50 }]);
    expect(open).toEqual([
      { expenseId: 'dinner', from: 'aisha', to: 'nelson', currency: 'MYR', amount: 20 },
      { expenseId: null, from: 'nelson', to: 'aisha', currency: 'MYR', amount: 50 },
    ]);
    expect(text(pairwiseDebts(open))).toEqual(['nelson>aisha MYR 30']);
    expect(text(simplifyDebts(open))).toEqual(['nelson>aisha MYR 30']);
  });

  it('nets payments on no bill both ways, each currency apart, and leaves deleted ones out', () => {
    const open = openShares(
      [],
      [
        payment('p0', null, 'ben', 'nelson', 40),
        payment('p1', null, 'nelson', 'ben', 15),
        { ...payment('p2', null, 'nelson', 'ben', 99), deletedAt: at },
        { ...payment('p3', null, 'ben', 'nelson', 1000), currency: 'JPY' },
      ],
    );
    expect(text(pairwiseDebts(open))).toEqual(['nelson>ben JPY 1000', 'nelson>ben MYR 25']);
  });

  it('is paid back on no bill, both when simplified and not', () => {
    const expenses = [bill('dinner', 'nelson', { nelson: 20, aisha: 20 })];
    const paid = [{ expenseId: null, from: 'aisha', to: 'nelson', amount: 50 }];
    for (const simplified of [false, true]) {
      const open = after(expenses, paid);
      const [debt] = simplified ? simplifyDebts(open) : pairwiseDebts(open);
      expect(debt).toEqual({ from: 'nelson', to: 'aisha', currency: 'MYR', amount: 30 });
      const back = settleDebt(open, debt, { simplified });
      expect(back.some((item) => item.expenseId === null)).toBe(true);
      expect(paidFrom(back, 'nelson')).toBe(30);
      expect(after(expenses, [...paid, ...back])).toEqual([]);
    }
  });

  it('keeps nobody in the middle when simplified', () => {
    // Nelson owes Aisha 30 on no bill; Aisha owes Ben 10 on a bill.
    const expenses = [bill('taxi', 'ben', { ben: 10, aisha: 10 })];
    const open = after(expenses, [{ expenseId: null, from: 'aisha', to: 'nelson', amount: 30 }]);
    expect(text(simplifyDebts(open))).toEqual(['nelson>aisha MYR 20', 'nelson>ben MYR 10']);
    for (const debt of simplifyDebts(open)) {
      expect(paidFrom(settleDebt(open, debt), 'nelson')).toBe(debt.amount);
    }
  });

  it('closes with the rest of an even group', () => {
    // Nelson gave Ben 30 and Ben's bill had Nelson's share of 30: even.
    const expenses = [bill('taxi', 'ben', { ben: 30, nelson: 30 })];
    const open = after(expenses, [{ expenseId: null, from: 'nelson', to: 'ben', amount: 30 }]);
    expect(simplifyDebts(open)).toEqual([]);
    const closing = evenPayments(open);
    expect(
      after(expenses, [{ expenseId: null, from: 'nelson', to: 'ben', amount: 30 }, ...closing]),
    ).toEqual([]);
  });
});

describe('recording and editing cash payments', () => {
  const cash = { from: 'a', to: 'b', currency: 'MYR', amount: 30 };
  const hotel = bill('hotel', 'b', { a: 100 });
  const flight = bill('flight', 'a', { b: 255 });
  const prior = [payment('old1', 'hotel', 'a', 'b', 15), payment('old2', 'hotel', 'a', 'b', 6.11)];

  it('keeps the old payment on the hotel despite a larger debt in reverse', () => {
    const expenses = [hotel, flight];
    const open = openShares(expenses, []);
    expect(text(pairwiseDebts(openShares(expenses, prior)))).toEqual(['b>a MYR 176.11']);
    for (const previous of [[], prior]) {
      const rows = recordPaymentRows(open, cash, previous);
      expect(rows).toEqual([{ expenseId: 'hotel', from: 'a', to: 'b', amount: 30 }]);
      expect(text(pairwiseDebts(after(expenses, rows)))).toEqual(['b>a MYR 185']);
      expect(text(pairwiseDebts(open))).toEqual(['b>a MYR 155']);
    }
  });

  it('closes opposite bills when paying the net, and splits a large write without dropping cash', () => {
    const expenses = [hotel, bill('flight', 'a', { b: 70 })];
    const open = openShares(expenses, []);
    for (const previous of [[], prior]) {
      const rows = recordPaymentRows(open, cash, previous);
      expect(paidFrom(rows, 'a')).toBe(30);
      expect(after(expenses, rows)).toEqual([]);
    }
    const many = [bill('one', 'b', { a: 10 }), bill('two', 'b', { a: 15 })];
    const first = recordPaymentRows(openShares(many, []), cash, [], 1);
    expect(first).toHaveLength(1);
    const rest = recordPaymentRows(after(many, first), {
      ...cash,
      amount: cash.amount - paidFrom(first, 'a'),
    });
    expect(rest.map((item) => item.amount)).toEqual([15, 5]);
    expect(paidFrom([...first, ...rest], 'a')).toBe(30);
  });

  it('uses the original bill first, then other matching shares, then only the excess on no bill', () => {
    const open = openShares(
      [
        bill('earlier', 'b', { a: 0.01 }),
        hotel,
        flight,
        bill('foreign', 'b', { a: 100 }, { currency: 'JPY' }),
        bill('gone', 'b', { a: 100 }, { deletedAt: at }),
      ],
      [],
    );
    const rows = recordPaymentRows(open, { ...cash, amount: 100.02 }, prior);
    expect(rows.map((item) => [item.expenseId, item.amount])).toEqual([
      ['hotel', 100],
      ['earlier', 0.01],
      [null, 0.01],
    ]);
    expect(paidFrom(rows, 'a')).toBe(100.02);
    expect(recordPaymentRows(open, { ...cash, from: 'b', to: 'a' }, prior)[0].expenseId).toBe(
      'flight',
    );
    expect(recordPaymentRows(open, { ...cash, currency: 'JPY' }, prior)[0].expenseId).toBe(
      'foreign',
    );
  });

  it('preserves a simplified route, without paying an intermediary when one leg is missing', () => {
    const expenses = [
      bill('one', 'c', { a: 25 }),
      bill('two', 'b', { c: 25 }),
      bill('direct', 'b', { a: 2 }),
    ];
    const legs = [payment('x.0', 'one', 'a', 'c', 20), payment('x.1', 'two', 'c', 'b', 20)];
    const rows = recordPaymentRows(openShares(expenses, []), cash, legs);
    expect(rows.map((item) => [item.expenseId, item.amount])).toEqual([
      ['one', 25],
      ['two', 25],
      ['direct', 2],
      [null, 3],
    ]);
    expect(paidFrom(rows, 'c')).toBe(0);
    expect(paidFrom(rows, 'a')).toBe(30);
    expect(text(simplifyDebts(after(expenses, rows)))).toEqual(['b>a MYR 3']);
    const broken = recordPaymentRows(openShares(expenses.slice(1), []), cash, legs);
    expect(broken.map((item) => item.expenseId)).toEqual(['direct', null]);
    expect(recordPaymentRows(openShares(expenses, []), cash).map((item) => item.expenseId)).toEqual(
      ['direct', null],
    );
    // Changing currency or flipping direction ignores an unrelated routed history
    // and still closes opposite bills when paying the net.
    const usd = [
      bill('usd1', 'b', { a: 100 }, { currency: 'USD' }),
      bill('usd2', 'a', { b: 70 }, { currency: 'USD' }),
    ];
    const inUsd = recordPaymentRows(openShares(usd, []), { ...cash, currency: 'USD' }, legs);
    expect(paidFrom(inUsd, 'a')).toBe(30);
    expect(after(usd, inUsd, 'USD')).toEqual([]);
    const opposite = [hotel, bill('back', 'a', { b: 70 })];
    const brokenAtNet = recordPaymentRows(openShares(opposite, []), cash, legs);
    expect(after(opposite, brokenAtNet)).toEqual([]);
    // Editing an off-bill payment after a bill exists moves it onto the bill.
    const offBill = [payment('rec-1.0', null, 'a', 'b', 20)];
    expect(recordPaymentRows(openShares([hotel], []), cash, offBill)).toEqual([
      { expenseId: 'hotel', from: 'a', to: 'b', amount: 30 },
    ]);
  });

  it('does not invent a bill, count a deleted payment, or record zero or self payments', () => {
    expect(recordPaymentRows([], cash)).toEqual([
      { expenseId: null, from: 'a', to: 'b', amount: 30 },
    ]);
    expect(recordPaymentRows([], { ...cash, amount: 0 })).toEqual([]);
    expect(recordPaymentRows([], { ...cash, to: 'a' })).toEqual([]);
    const open = openShares([hotel], [{ ...prior[0], deletedAt: at }, prior[1]]);
    expect(recordPaymentRows(open, { ...cash, amount: 100 }).map((row) => row.amount)).toEqual([
      93.89, 6.11,
    ]);
  });

  it('pays a simplified debt along its bills before recording what goes past it', () => {
    // a owes b on the hotel, b owes c on the car: simplified, a owes c 100.
    const expenses = [bill('hotel', 'b', { a: 100 }), bill('car', 'c', { b: 100 })];
    const open = openShares(expenses, []);
    expect(text(simplifyDebts(open))).toEqual(['a>c MYR 100']);
    const exact = settleDebt(open, { from: 'a', to: 'c', currency: 'MYR', amount: 100 });
    for (const [amount, extra] of [
      [101, 1],
      [100.01, 0.01],
    ]) {
      const rows = recordPaymentRows(
        open,
        { from: 'a', to: 'c', currency: 'MYR', amount },
        [],
        Infinity,
        true,
      );
      expect(rows).toEqual([...exact, { expenseId: null, from: 'a', to: 'c', amount: extra }]);
      expect(paidFrom(rows, 'a')).toBe(amount);
      // Both bills are paid; only the extra is owed back, by c.
      const left = after(expenses, rows);
      expect(left.filter((share) => share.expenseId !== null)).toEqual([]);
      expect(text(simplifyDebts(left))).toEqual([`c>a MYR ${extra}`]);
    }
    // Within the debt, and in a group that does not simplify, as before.
    const within = { from: 'a', to: 'c', currency: 'MYR', amount: 40 };
    expect(recordPaymentRows(open, within, [], Infinity, true)).toEqual(settleDebt(open, within));
    expect(recordPaymentRows(open, { ...within, amount: 101 })).toEqual([
      { expenseId: null, from: 'a', to: 'c', amount: 101 },
    ]);
  });

  it('pays the simplified debt when a payment on no bill is changed to more', () => {
    const expenses = [bill('hotel', 'b', { a: 100 }), bill('car', 'c', { b: 100 })];
    const open = openShares(expenses, []);
    const old = [payment('old', null, 'a', 'c', 40)];
    const exact = settleDebt(open, { from: 'a', to: 'c', currency: 'MYR', amount: 100 });
    expect(
      recordPaymentRows(
        open,
        { from: 'a', to: 'c', currency: 'MYR', amount: 101 },
        old,
        Infinity,
        true,
      ),
    ).toEqual([...exact, { expenseId: null, from: 'a', to: 'c', amount: 1 }]);
  });

  it('stops at the row limit inside a simplified debt, leaving the rest of it for the next act', () => {
    // Four legs; three rows hold only the RM50 that two legs carry.
    const expenses = [
      bill('hotel', 'b', { a: 50 }),
      bill('hostel', 'b', { a: 50 }),
      bill('car', 'c', { b: 50 }),
      bill('van', 'c', { b: 50 }),
    ];
    const open = openShares(expenses, []);
    const toCy = { from: 'a', to: 'c', currency: 'MYR', amount: 101 };
    const first = recordPaymentRows(open, toCy, [], 3, true);
    expect(first.length).toBeLessThanOrEqual(3);
    expect(first.every((row) => row.expenseId !== null)).toBe(true);
    const rest = recordPaymentRows(
      after(expenses, first),
      { ...toCy, amount: toCy.amount - paidFrom(first, 'a') },
      [],
      Infinity,
      true,
    );
    const all = [...first, ...rest];
    expect(paidFrom(all, 'a')).toBe(101);
    expect(after(expenses, all).filter((share) => share.expenseId !== null)).toEqual([]);
    expect(all.filter((row) => row.expenseId === null)).toEqual([
      { expenseId: null, from: 'a', to: 'c', amount: 1 },
    ]);
  });

  it('pays the rest of a simplified overpayment on the two’s own bills, then on none', () => {
    // a owes c 100 through b, and a also owes c 20 on a bill of c's own: all
    // of it is the simplified debt; past it, the money goes on no bill.
    const expenses = [
      bill('hotel', 'b', { a: 100 }),
      bill('car', 'c', { b: 100 }),
      bill('taxi', 'c', { a: 20 }),
    ];
    const open = openShares(expenses, []);
    expect(text(simplifyDebts(open))).toEqual(['a>c MYR 120']);
    const rows = recordPaymentRows(
      open,
      { from: 'a', to: 'c', currency: 'MYR', amount: 125 },
      [],
      Infinity,
      true,
    );
    expect(paidFrom(rows, 'a')).toBe(125);
    expect(after(expenses, rows).filter((share) => share.expenseId !== null)).toEqual([]);
    expect(rows.filter((row) => row.expenseId === null)).toEqual([
      { expenseId: null, from: 'a', to: 'c', amount: 5 },
    ]);
  });

  it("pays the two's own bill first in a simplified group, not another member's", () => {
    // a owes c on the dinner and d on the boat, d owes c on the taxi, c owes
    // b on the car: simplified, a owes b 60 and c 60. a paying c their 60
    // pays the dinner, as without Simplify, not d's boat and taxi.
    const expenses = [
      bill('dinner', 'c', { a: 60 }),
      bill('car', 'b', { c: 60 }),
      bill('boat', 'd', { a: 60 }),
      bill('taxi', 'c', { d: 60 }),
    ];
    const open = openShares(expenses, []);
    const toC = { from: 'a', to: 'c', currency: 'MYR', amount: 60 };
    expect(recordPaymentRows(open, toC, [], Infinity, true)).toEqual([
      { expenseId: 'dinner', from: 'a', to: 'c', amount: 60 },
    ]);
    // Past it: the dinner, then the rest on no bill, still not d's bills.
    expect(recordPaymentRows(open, { ...toC, amount: 61 }, [], Infinity, true)).toEqual([
      { expenseId: 'dinner', from: 'a', to: 'c', amount: 60 },
      { expenseId: null, from: 'a', to: 'c', amount: 1 },
    ]);
  });

  it('conserves cents across equal, opposite and partial debts with or without prior payments', () => {
    for (const forward of [0, 1, 29, 30, 31, 100])
      for (const reverse of [0, 1, 29, 30, 31, 100]) {
        const expenses = [
          bill('hotel', 'b', { a: forward / 100 }),
          bill('flight', 'a', { b: reverse / 100 }),
        ];
        for (const previous of [[], prior]) {
          const rows = recordPaymentRows(
            openShares(expenses, []),
            { ...cash, amount: 0.3 },
            previous,
          );
          expect(paidFrom(rows, 'a')).toBe(0.3);
          expect(
            paidFrom(
              rows.filter((row) => row.expenseId),
              'a',
            ),
          ).toBe(Math.min(30, forward) / 100);
          const net = forward - reverse - 30;
          expect(text(pairwiseDebts(after(expenses, rows)))).toEqual(
            net ? [`${net > 0 ? 'a>b' : 'b>a'} MYR ${Math.abs(net) / 100}`] : [],
          );
        }
      }
  });

  it('agrees with pre-#899 apps (which ignore null expenseId) on every bill-backed payment', () => {
    const pre899Debts = (
      expenses: AlbumExpense[],
      rows: { expenseId: string | null; from: string; to: string; amount: number }[],
      currency = 'MYR',
    ) =>
      text(
        simplifyDebts(
          after(
            expenses,
            rows.filter((row) => row.expenseId !== null),
            currency,
          ),
        ),
      );

    // 1. Reverse-net edit of a legacy two-row payment stays on the hotel bill.
    const reverseExpenses = [hotel, flight];
    const reverseRows = recordPaymentRows(openShares(reverseExpenses, []), cash, prior);
    expect(reverseRows.every((row) => row.expenseId !== null)).toBe(true);
    expect(pre899Debts(reverseExpenses, reverseRows)).toEqual(
      text(simplifyDebts(after(reverseExpenses, reverseRows))),
    );

    // 2. Routed simplified edit stays bill-backed and keeps intermediary balanced.
    const chainExpenses = [bill('one', 'c', { a: 30 }), bill('two', 'b', { c: 30 })];
    const chainLegs = [payment('x.0', 'one', 'a', 'c', 20), payment('x.1', 'two', 'c', 'b', 20)];
    const chainRows = recordPaymentRows(openShares(chainExpenses, []), cash, chainLegs);
    expect(chainRows.every((row) => row.expenseId !== null)).toBe(true);
    expect(pre899Debts(chainExpenses, chainRows)).toEqual(
      text(simplifyDebts(after(chainExpenses, chainRows))),
    );

    // 3. Paying on a deleted bill's old payment moves onto live matching shares when available.
    const deletedHotel = bill('hotel', 'b', { a: 100 }, { deletedAt: at });
    const liveDinner = bill('dinner', 'b', { a: 50 });
    const movedRows = recordPaymentRows(openShares([deletedHotel, liveDinner], []), cash, prior);
    expect(movedRows).toEqual([{ expenseId: 'dinner', from: 'a', to: 'b', amount: 30 }]);
    expect(pre899Debts([deletedHotel, liveDinner], movedRows)).toEqual(
      text(simplifyDebts(after([deletedHotel, liveDinner], movedRows))),
    );
  });
});

describe('simplify group debts', () => {
  it('passes a debt along a chain', () => {
    // Anna owes Bob, Bob owes Charlie: Anna pays Charlie.
    const open = openShares(
      [bill('a', 'bob', { anna: 20 }), bill('b', 'charlie', { bob: 20 })],
      [],
    );
    expect(text(pairwiseDebts(open))).toEqual(['anna>bob MYR 20', 'bob>charlie MYR 20']);
    expect(text(simplifyDebts(open))).toEqual(['anna>charlie MYR 20']);
  });

  it('drops a circle, and leaves separate debts alone', () => {
    const circle = openShares(
      [bill('a', 'b', { a: 10 }), bill('b', 'c', { b: 10 }), bill('c', 'a', { c: 10 })],
      [],
    );
    expect(simplifyDebts(circle)).toEqual([]);
    // Nothing joins the two pairs, so neither can pay the other's debt.
    const apart = openShares([bill('a', 'b', { a: 10 }), bill('b', 'd', { c: 10 })], []);
    expect(text(simplifyDebts(apart))).toEqual(['a>b MYR 10', 'c>d MYR 10']);
  });

  it('keeps what everyone owes or is owed in total, with nobody in the middle', () => {
    const expenses = [
      bill('hotel', 'nelson', { nelson: 100, aisha: 100, ben: 100, chen: 100 }),
      bill('dinner', 'aisha', { nelson: 40, aisha: 40, ben: 40 }),
      bill('taxi', 'ben', { chen: 15, ben: 15 }),
      bill('snacks', 'chen', { aisha: 8, nelson: 8 }),
    ];
    const open = openShares(expenses, []);
    const debts = pairwiseDebts(open);
    const simple = simplifyDebts(open);
    const net = (list: GroupDebt[]) => {
      const totals: Record<string, number> = {};
      for (const debt of list) {
        totals[debt.from] = (totals[debt.from] ?? 0) - Math.round(debt.amount * 100);
        totals[debt.to] = (totals[debt.to] ?? 0) + Math.round(debt.amount * 100);
      }
      return Object.fromEntries(Object.entries(totals).filter(([, value]) => value !== 0));
    };
    expect(net(simple)).toEqual(net(debts));
    const payers = new Set(simple.map((debt) => debt.from));
    expect(simple.some((debt) => payers.has(debt.to))).toBe(false);
    expect(simple.length).toBeLessThan(debts.length);
  });

  it('finds the fewest payments when the bills can carry them', () => {
    // A dinner one paid and a boat another paid, each split four ways.
    const open = openShares(
      [
        bill('dinner', 'me', { me: 30, aisha: 30, ben: 30, chen: 30 }),
        bill('boat', 'aisha', { me: 40, aisha: 40, ben: 40, chen: 40 }),
      ],
      [],
    );
    expect(pairwiseDebts(open)).toHaveLength(5);
    expect(text(simplifyDebts(open))).toEqual([
      'ben>aisha MYR 70',
      'chen>aisha MYR 20',
      'chen>me MYR 50',
    ]);
  });
});

describe('settling a debt', () => {
  it('pays a simplified debt through the bills in between', () => {
    const expenses = [bill('a', 'bob', { anna: 20 }), bill('b', 'charlie', { bob: 20 })];
    const open = openShares(expenses, []);
    const [debt] = simplifyDebts(open);
    const payments = settleDebt(open, debt);
    expect(payments).toEqual([
      { expenseId: 'a', from: 'anna', to: 'bob', amount: 20 },
      { expenseId: 'b', from: 'bob', to: 'charlie', amount: 20 },
    ]);
    expect(after(expenses, payments)).toEqual([]);
  });

  it('closes both ways between two people', () => {
    const expenses = [bill('x', 'c', { a: 10 }), bill('y', 'a', { c: 4 })];
    const open = openShares(expenses, []);
    expect(text(pairwiseDebts(open))).toEqual(['a>c MYR 6']);
    const payments = settleDebt(open, { from: 'a', to: 'c', currency: 'MYR', amount: 6 });
    expect(payments).toEqual([
      { expenseId: 'x', from: 'a', to: 'c', amount: 10 },
      { expenseId: 'y', from: 'c', to: 'a', amount: 4 },
    ]);
    // Nothing is owed along the way: nothing to record.
    expect(settleDebt(open, { from: 'c', to: 'b', currency: 'MYR', amount: 5 })).toEqual([]);
    expect(settleDebt(open, { from: 'a', to: 'c', currency: 'USD', amount: 5 })).toEqual([]);
  });

  it('settles the whole group once every simplified debt is paid', () => {
    const expenses = [
      bill('hotel', 'nelson', { nelson: 100, aisha: 100, ben: 100, chen: 100 }),
      bill('dinner', 'aisha', { nelson: 40, aisha: 40, ben: 40 }),
      bill('taxi', 'ben', { chen: 15, ben: 15 }),
      bill('snacks', 'chen', { aisha: 8, nelson: 8 }),
      bill('museum', 'chen', { ben: 30, chen: 30 }),
    ];
    const recorded: { expenseId: string | null; from: string; to: string; amount: number }[] = [];
    for (let round = 0; round < 10; round += 1) {
      const open = after(expenses, recorded);
      const [debt] = simplifyDebts(open);
      if (!debt) break;
      const payments = settleDebt(open, debt);
      expect(payments.length).toBeGreaterThan(0);
      recorded.push(...payments);
    }
    expect(after(expenses, recorded)).toEqual([]);
  });

  it('pays part of a simplified debt along the chain, and the rest stays owed', () => {
    const expenses = [bill('a', 'bob', { anna: 20 }), bill('b', 'charlie', { bob: 20 })];
    const open = openShares(expenses, []);
    const payments = settleDebt(open, { from: 'anna', to: 'charlie', currency: 'MYR', amount: 5 });
    expect(payments).toEqual([
      { expenseId: 'a', from: 'anna', to: 'bob', amount: 5 },
      { expenseId: 'b', from: 'bob', to: 'charlie', amount: 5 },
    ]);
    expect(text(simplifyDebts(after(expenses, payments)))).toEqual(['anna>charlie MYR 15']);
  });

  it('closes every bill when shares do not divide evenly', () => {
    // RM100 three ways, twice, paid by different people: odd cents either way.
    const expenses = [
      bill('one', 'a', { a: 33.34, b: 33.33, c: 33.33 }),
      bill('two', 'b', { a: 33.33, b: 33.34, c: 33.33 }),
      bill('three', 'c', { a: 0.01, c: 0.02 }),
    ];
    const recorded: { expenseId: string | null; from: string; to: string; amount: number }[] = [];
    for (let round = 0; round < 10; round += 1) {
      const open = after(expenses, recorded);
      const [debt] = simplifyDebts(open);
      if (!debt) {
        // Even now: what is left goes round in circles, and closes (as the app does next).
        recorded.push(...evenPayments(open));
        break;
      }
      recorded.push(...settleDebt(open, debt));
    }
    expect(after(expenses, recorded)).toEqual([]);
    // Nobody was asked to pay more than their shares came to.
    const paidBy = (member: string) =>
      Math.round(
        recorded
          .filter((item) => item.from === member)
          .reduce((sum, item) => sum + item.amount * 100, 0),
      );
    expect(paidBy('c')).toBe(6666);
    expect(paidBy('a')).toBe(3334);
    expect(paidBy('b')).toBe(3333);
  });

  it('pays part of a debt across several bills, the oldest first', () => {
    const expenses = [
      bill('late', 'b', { a: 10 }, { date: '2026-11-14' }),
      bill('early', 'b', { a: 10 }, { date: '2026-11-10' }),
    ];
    expect(
      settleDebt(openShares(expenses, []), { from: 'a', to: 'b', currency: 'MYR', amount: 15 }),
    ).toEqual([
      { expenseId: 'early', from: 'a', to: 'b', amount: 10 },
      { expenseId: 'late', from: 'a', to: 'b', amount: 5 },
    ]);
  });

  it('leaves other pairs alone when debts are not simplified', () => {
    // b, c and d owe round in a circle, b owes a, and a owes x.
    const expenses = [
      bill('ab', 'a', { b: 10 }),
      bill('bc', 'b', { c: 10 }),
      bill('cd', 'c', { d: 10 }),
      bill('db', 'd', { b: 10 }),
      bill('xa', 'x', { a: 5 }),
    ];
    const open = openShares(expenses, []);
    const debt = { from: 'a', to: 'x', currency: 'MYR', amount: 5 };
    expect(settleDebt(open, debt, { simplified: false })).toEqual([
      { expenseId: 'xa', from: 'a', to: 'x', amount: 5 },
    ]);
    // A part payment between two moves only their own lines.
    const part = settleDebt(
      open,
      { from: 'b', to: 'a', currency: 'MYR', amount: 4 },
      {
        simplified: false,
      },
    );
    expect(part).toEqual([{ expenseId: 'ab', from: 'b', to: 'a', amount: 4 }]);
    expect(text(pairwiseDebts(after(expenses, part)))).toEqual([
      'a>x MYR 5',
      'b>a MYR 6',
      'b>d MYR 10',
      'c>b MYR 10',
      'd>c MYR 10',
    ]);
  });

  it("sets off only the two people's own debts when not simplified", () => {
    const expenses = [bill('x', 'c', { a: 10 }), bill('y', 'a', { c: 4 })];
    const payments = settleDebt(
      openShares(expenses, []),
      { from: 'a', to: 'c', currency: 'MYR', amount: 6 },
      { simplified: false },
    );
    expect(payments).toEqual([
      { expenseId: 'x', from: 'a', to: 'c', amount: 10 },
      { expenseId: 'y', from: 'c', to: 'a', amount: 4 },
    ]);
  });
});

describe('a bill changed or deleted after it was paid', () => {
  it('owes back what was paid past a share an edit lowered', () => {
    // Ben paid his 30 of Dinner; then it was edited down to 20 each.
    const paid = [payment('p1', 'dinner', 'ben', 'me', 30)];
    const edited = [bill('dinner', 'me', { me: 20, ben: 20, tess: 20 })];
    expect(text(pairwiseDebts(openShares(edited, paid)))).toEqual([
      'me>ben MYR 10',
      'tess>me MYR 20',
    ]);
  });

  it('keeps the payments of a deleted bill, owed back to whoever paid them', () => {
    const paid = [payment('p1', 'dinner', 'ben', 'me', 30)];
    const deleted = [
      bill(
        'dinner',
        'me',
        { me: 30, ben: 30, tess: 30 },
        { deletedAt: '2026-11-14T00:00:00.000Z' },
      ),
    ];
    expect(text(pairwiseDebts(openShares(deleted, paid)))).toEqual(['me>ben MYR 30']);
    // A deleted bill nobody paid anything on owes nothing.
    expect(openShares(deleted, [])).toEqual([]);
  });

  it('a payment to someone who no longer paid the bill is owed back by them', () => {
    // Ben paid me for Dinner; then the payer was changed to Tess.
    const paid = [payment('p1', 'dinner', 'ben', 'me', 30)];
    const changed = [bill('dinner', 'tess', { me: 30, ben: 30, tess: 30 })];
    expect(text(pairwiseDebts(openShares(changed, paid)))).toEqual([
      'ben>tess MYR 30',
      'me>ben MYR 30',
      'me>tess MYR 30',
    ]);
  });

  it('settling what is owed back closes it', () => {
    const edited = [bill('dinner', 'me', { me: 20, ben: 20 })];
    const paid = [payment('p1', 'dinner', 'ben', 'me', 30)];
    const open = openShares(edited, paid);
    const [owedBack] = pairwiseDebts(open);
    expect(owedBack).toMatchObject({ from: 'me', to: 'ben', amount: 10 });
    const back = settleDebt(open, owedBack, { simplified: false });
    expect(back).toEqual([{ expenseId: 'dinner', from: 'me', to: 'ben', amount: 10 }]);
    const settled = [...paid, payment('p2', 'dinner', 'me', 'ben', 10)];
    expect(openShares(edited, settled)).toEqual([]);
  });
});

/** Groups made from a fixed seed, so every run checks the same ones. */
function randomGroups(count: number, seed: number) {
  let state = seed;
  const random = () => {
    state = (state * 1103515245 + 12345) & 0x7fffffff;
    return state / 0x7fffffff;
  };
  const pick = (n: number) => Math.floor(random() * n);
  const groups: AlbumExpense[][] = [];
  for (let index = 0; index < count; index += 1) {
    const people = Array.from({ length: 2 + pick(6) }, (_, i) => `m${i}`);
    const kind = index % 3;
    const expenses: AlbumExpense[] = [];
    for (let b = 0, n = 1 + pick(10); b < n; b += 1) {
      const on = people.filter(() => random() < 0.6);
      if (!on.length) on.push(people[pick(people.length)]);
      const total = [30, 60, 90, 45][pick(4)];
      const owes = Object.fromEntries(
        on.map((member) => [
          member,
          kind === 0
            ? Math.round((total / on.length) * 100) / 100 // split evenly
            : kind === 1
              ? [10, 20, 30, 15, 7.77][pick(5)] // round amounts
              : (1 + pick(5000)) / 100, // anything
        ]),
      );
      expenses.push(
        bill(`b${b}`, on[pick(on.length)], owes, { currency: random() < 0.1 ? 'USD' : 'MYR' }),
      );
    }
    groups.push(expenses);
  }
  return groups;
}

const recordedRows = (
  payments: { expenseId: string | null; from: string; to: string; amount: number }[],
  currency: string,
  offset: number,
) =>
  payments.map((item, index) => ({
    ...payment(`r${offset + index}`, item.expenseId, item.from, item.to, item.amount),
    currency,
  }));

/** Each member's net per currency in cents, from a list of debts. */
const netsOf = (debts: GroupDebt[]) => {
  const net = new Map<string, number>();
  for (const debt of debts) {
    const add = (member: string, value: number) =>
      net.set(`${member} ${debt.currency}`, (net.get(`${member} ${debt.currency}`) ?? 0) + value);
    add(debt.from, -Math.round(debt.amount * 100));
    add(debt.to, Math.round(debt.amount * 100));
  }
  return [...net].filter(([, value]) => value !== 0).sort(([a], [b]) => (a < b ? -1 : 1));
};

/** How much each member's balance moves with these payments, in cents. */
const moved = (payments: { from: string; to: string; amount: number }[]) => {
  const change = new Map<string, number>();
  for (const item of payments) {
    change.set(item.from, (change.get(item.from) ?? 0) + Math.round(item.amount * 100));
    change.set(item.to, (change.get(item.to) ?? 0) - Math.round(item.amount * 100));
  }
  return [...change].filter(([, value]) => value !== 0).sort(([a], [b]) => (a < b ? -1 : 1));
};

describe('simplified debts, on many groups', () => {
  const groups = randomGroups(600, 7);

  it('keep everyone’s net, with nobody in the middle', () => {
    for (const expenses of groups) {
      const open = openShares(expenses, []);
      const simple = simplifyDebts(open);
      const pairs = pairwiseDebts(open);
      expect(netsOf(simple)).toEqual(netsOf(pairs));
      for (const currency of new Set(simple.map((debt) => debt.currency))) {
        const owing = new Set(
          simple.filter((debt) => debt.currency === currency).map((debt) => debt.from),
        );
        expect(simple.some((debt) => debt.currency === currency && owing.has(debt.to))).toBe(false);
      }
    }
  });

  it('pay in full or in part between the two alone, and leave every other debt as it was', () => {
    let checked = 0;
    for (const expenses of groups) {
      const open = openShares(expenses, []);
      const simple = simplifyDebts(open);
      for (const debt of simple) {
        for (const amount of [debt.amount, Math.max(0.01, Math.floor(debt.amount * 33) / 100)]) {
          const payments = settleDebt(open, { ...debt, amount });
          const cents = Math.round(amount * 100);
          expect(moved(payments)).toEqual(
            [
              [debt.from, cents],
              [debt.to, -cents],
            ].sort(([a], [b]) => (a < b ? -1 : 1)),
          );
          expect(paidFrom(payments, debt.from)).toBe(cents / 100);
          const now = openShares(expenses, recordedRows(payments, debt.currency, 0));
          const left = simplifyDebts(now);
          const expected = simple
            .map((item) =>
              item === debt
                ? { ...item, amount: Math.round((item.amount - amount) * 100) / 100 }
                : item,
            )
            .filter((item) => item.amount > 0);
          expect(text(left).sort()).toEqual(text(expected).sort());
          checked += 1;
        }
      }
    }
    expect(checked).toBeGreaterThan(3000);
  });

  it('settle every bill once each is paid and the circles left are closed', () => {
    for (const expenses of groups) {
      let settlements: AlbumSettlement[] = [];
      for (let round = 0; round < 40; round += 1) {
        const open = openShares(expenses, settlements);
        const [debt] = simplifyDebts(open);
        if (!debt) {
          settlements = settlements.concat(
            evenPayments(open).flatMap((item, index) =>
              recordedRows([item], item.currency, settlements.length + index),
            ),
          );
          break;
        }
        const payments = settleDebt(open, debt);
        expect(paidFrom(payments, debt.from)).toBe(debt.amount);
        settlements = settlements.concat(recordedRows(payments, debt.currency, settlements.length));
      }
      expect(openShares(expenses, settlements)).toEqual([]);
    }
  });
});

describe('debts, on many groups with payments already made', () => {
  // Groups whose bills already have payments on them: past a share, on a
  // deleted bill, on no bill, in another currency than the bill's.
  const groups = randomGroups(300, 11).map((expenses, index) => {
    let state = index + 1;
    const random = () => {
      state = (state * 1103515245 + 12345) & 0x7fffffff;
      return state / 0x7fffffff;
    };
    const members = [...new Set(expenses.flatMap((item) => item.shares.map((s) => s.memberId)))];
    const bills = expenses.map((item) => (random() < 0.1 ? { ...item, deletedAt: at } : item));
    const settlements = Array.from({ length: Math.floor(random() * 4) }, (_, n) => {
      const on = random() < 0.8 ? bills[Math.floor(random() * bills.length)] : null;
      const from = members[Math.floor(random() * members.length)];
      const to = members.filter((member) => member !== from)[0] ?? from;
      return {
        ...payment(`p${n}`, on?.id ?? null, from, to, (1 + Math.floor(random() * 3000)) / 100),
        currency: on && random() < 0.9 ? on.currency : 'MYR',
      };
    }).filter((item) => item.fromMember !== item.toMember);
    return { bills, settlements, members };
  });
  /** What each member gave less what they got, from the bills and payments themselves. */
  const groupNets = (bills: AlbumExpense[], settlements: AlbumSettlement[]) => {
    const debts: GroupDebt[] = [];
    for (const item of bills) {
      if (item.deletedAt) continue;
      for (const share of item.shares) {
        debts.push({
          from: share.memberId,
          to: item.paidBy,
          currency: item.currency,
          amount: share.amount,
        });
      }
    }
    for (const item of settlements) {
      debts.push({
        from: item.toMember,
        to: item.fromMember,
        currency: item.currency,
        amount: item.amount,
      });
    }
    return netsOf(debts);
  };

  it('keep what everyone gave and got, simplified or not', () => {
    for (const { bills, settlements } of groups) {
      const open = openShares(bills, settlements);
      expect(netsOf(pairwiseDebts(open))).toEqual(groupNets(bills, settlements));
      expect(netsOf(simplifyDebts(open))).toEqual(groupNets(bills, settlements));
    }
  });

  it('pay any debt, in full or in part, moving only that line', () => {
    let checked = 0;
    for (const { bills, settlements } of groups) {
      const open = openShares(bills, settlements);
      for (const simplified of [true, false]) {
        const debts = simplified ? simplifyDebts(open) : pairwiseDebts(open);
        for (const debt of debts) {
          for (const amount of [debt.amount, Math.max(0.01, Math.floor(debt.amount * 50) / 100)]) {
            const payments = settleDebt(open, { ...debt, amount }, { simplified });
            expect(paidFrom(payments, debt.from)).toBe(amount);
            const now = openShares(bills, [
              ...settlements,
              ...recordedRows(payments, debt.currency, settlements.length),
            ]);
            const expected = debts
              .map((item) =>
                item === debt
                  ? { ...item, amount: Math.round((item.amount - amount) * 100) / 100 }
                  : item,
              )
              .filter((item) => item.amount > 0);
            const left = simplified ? simplifyDebts(now) : pairwiseDebts(now);
            expect(text(left).sort()).toEqual(text(expected).sort());
            checked += 1;
          }
        }
      }
    }
    expect(checked).toBeGreaterThan(2000);
  });

  it('record any amount between two members as exactly that money', () => {
    for (const [index, { bills, settlements, members }] of groups.entries()) {
      if (members.length < 2) continue;
      const open = openShares(bills, settlements);
      const [from, to] = index % 2 ? members : [...members].reverse();
      const amount = ((index * 37) % 9000) / 100 + 0.01;
      for (const simplified of [true, false]) {
        const rows = recordPaymentRows(
          open,
          { from, to, amount, currency: 'MYR' },
          [],
          Infinity,
          simplified,
        );
        expect(moved(rows)).toEqual(
          [
            [from, Math.round(amount * 100)],
            [to, -Math.round(amount * 100)],
          ].sort(([a], [b]) => (a < b ? -1 : 1)),
        );
        expect(rows.every((row) => row.amount > 0 && row.from !== row.to)).toBe(true);
      }
    }
  });
});

describe('a big album', () => {
  /** `people` sharing every bill evenly, each paid by one of them, nothing paid back yet. */
  function household(people: number, bills: number) {
    const members = Array.from({ length: people }, (_, i) => `m${i}`);
    return Array.from({ length: bills }, (_, b) =>
      bill(
        `b${String(b).padStart(4, '0')}`,
        members[(b * 7) % people],
        Object.fromEntries(members.map((member) => [member, 10 + ((b * 13) % 40)])),
      ),
    );
  }

  it('pays a debt with only the bills on its way, not every bill in the album', () => {
    const expenses = household(4, 200);
    const open = openShares(expenses, []);
    expect(open).toHaveLength(600);
    for (const debt of simplifyDebts(open)) {
      expect(settleDebt(open, debt).length).toBeLessThan(250);
    }
  });

  it('splits a payment past the row limit into acts that fit, paying all of it', () => {
    // One of two paid all 300 bills: the other's debt runs across every one.
    const expenses = Array.from({ length: 300 }, (_, b) => bill(`b${b}`, 'a', { a: 10, b: 10 }));
    let settlements: AlbumSettlement[] = [];
    const [debt] = simplifyDebts(openShares(expenses, []));
    let left = Math.round(debt.amount * 100);
    let acts = 0;
    while (left > 0) {
      const open = openShares(expenses, settlements);
      const payments = settleDebt(open, { ...debt, amount: left / 100 }, { maxRows: 100 });
      expect(payments.length).toBeGreaterThan(0);
      expect(payments.length).toBeLessThanOrEqual(100);
      expect(moved(payments).map(([member]) => member)).toEqual([debt.from, debt.to].sort());
      left -= Math.round(paidFrom(payments, debt.from) * 100);
      settlements = settlements.concat(recordedRows(payments, 'MYR', settlements.length));
      acts += 1;
    }
    expect(acts).toBe(3);
    expect(openShares(expenses, settlements)).toEqual([]);
  });

  it('closes an even group in parts that fit, staying even in between', () => {
    // Round in a circle, many bills each way: everyone is even.
    const expenses = Array.from({ length: 90 }, (_, b) =>
      bill(`b${b}`, ['a', 'b', 'c'][b % 3], { [['b', 'c', 'a'][b % 3]]: 10 }),
    );
    let settlements: AlbumSettlement[] = [];
    expect(simplifyDebts(openShares(expenses, []))).toEqual([]);
    for (let round = 0; round < 10; round += 1) {
      const open = openShares(expenses, settlements);
      const closing = evenPayments(open, 40);
      if (!closing.length) break;
      expect(closing.length).toBeLessThanOrEqual(40);
      expect(moved(closing)).toEqual([]);
      settlements = settlements.concat(
        closing.flatMap((item, index) =>
          recordedRows([item], item.currency, settlements.length + index),
        ),
      );
      expect(simplifyDebts(openShares(expenses, settlements))).toEqual([]);
    }
    expect(openShares(expenses, settlements)).toEqual([]);
  });
});

describe('paying one simplified debt', () => {
  it('leaves another pair’s debt alone (a review case that used to move)', () => {
    // m0 and m2 owe on m4's bill; m0 and m1 owe on m2's.
    const expenses = [
      bill('rent', 'm4', { m0: 20, m2: 30 }),
      bill('food', 'm2', { m0: 10, m1: 30 }),
    ];
    const open = openShares(expenses, []);
    const before = simplifyDebts(open);
    const [first] = before;
    const part = settleDebt(open, { ...first, amount: first.amount / 2 });
    const now = simplifyDebts(openShares(expenses, recordedRows(part, 'MYR', 0)));
    expect(text(now.filter((debt) => debt.from !== first.from))).toEqual(
      text(before.filter((debt) => debt.from !== first.from)),
    );
  });
});

describe('cases a review found', () => {
  it('keeps nobody in the middle where each pair’s own debts would put D there', () => {
    // D paid with A owing 10 and B 30; A paid with C owing 30 and D 20.
    const expenses = [bill('one', 'd', { a: 10, b: 30 }), bill('two', 'a', { c: 30, d: 20 })];
    const open = openShares(expenses, []);
    const simple = simplifyDebts(open);
    const owing = new Set(simple.map((debt) => debt.from));
    expect(simple.some((debt) => owing.has(debt.to))).toBe(false);
    // And paying any one, in full or half, leaves the others as they were.
    for (const debt of simple) {
      for (const amount of [debt.amount, debt.amount / 2]) {
        const paid = settleDebt(open, { ...debt, amount });
        const left = simplifyDebts(openShares(expenses, recordedRows(paid, 'MYR', 0)));
        expect(text(left.filter((item) => item.from !== debt.from || item.to !== debt.to))).toEqual(
          text(simple.filter((item) => item !== debt)),
        );
      }
    }
  });

  it('pays all of a debt spread over more bills than one act takes, part by part', () => {
    // 2500 bills D paid (A owes 10, B 30 on each), and one A paid (C owes 75,000, D 50,000).
    const expenses = [
      ...Array.from({ length: 2500 }, (_, n) => bill(`d${n}`, 'd', { a: 10, b: 30 })),
      bill('big', 'a', { c: 75000, d: 50000 }),
    ];
    let settlements: AlbumSettlement[] = [];
    const [debt] = simplifyDebts(openShares(expenses, [])).filter((item) => item.from === 'b');
    let left = Math.round(debt.amount * 100);
    for (let part = 0; left > 0; part += 1) {
      expect(part).toBeLessThan(5);
      const open = openShares(expenses, settlements);
      const current = simplifyDebts(open).find(
        (item) => item.from === debt.from && item.to === debt.to,
      );
      expect(current).toBeDefined();
      const payments = settleDebt(
        open,
        { ...debt, amount: Math.min(left / 100, current!.amount) },
        { maxRows: 2000 },
      );
      expect(payments.length).toBeLessThanOrEqual(2000);
      left -= Math.round(paidFrom(payments, debt.from) * 100);
      settlements = settlements.concat(recordedRows(payments, 'MYR', settlements.length));
    }
    // All of it paid: B's line to them is gone, every other line as it was.
    const before = simplifyDebts(openShares(expenses, []));
    expect(text(simplifyDebts(openShares(expenses, settlements)))).toEqual(
      text(before.filter((item) => item.from !== debt.from || item.to !== debt.to)),
    );
  });
});

describe('matchesGroupDebt', () => {
  const debts: GroupDebt[] = [
    { from: 'vanessa', to: 'me', currency: 'VND', amount: 1317373.33 },
    { from: 'me', to: 'ming', currency: 'MYR', amount: 42.5 },
  ];

  it('matches exact and partial payments on a live debt', () => {
    expect(
      matchesGroupDebt(debts, { from: 'vanessa', to: 'me', currency: 'VND', amount: 1317373.33 }),
    ).toBe(true);
    expect(
      matchesGroupDebt(debts, { from: 'vanessa', to: 'me', currency: 'VND', amount: 500000 }),
    ).toBe(true);
  });

  it('rejects overpayments, wrong direction, wrong currency, or zero', () => {
    expect(
      matchesGroupDebt(debts, { from: 'vanessa', to: 'me', currency: 'VND', amount: 1317373.34 }),
    ).toBe(false);
    expect(
      matchesGroupDebt(debts, { from: 'me', to: 'vanessa', currency: 'VND', amount: 100 }),
    ).toBe(false);
    expect(
      matchesGroupDebt(debts, { from: 'vanessa', to: 'me', currency: 'MYR', amount: 100 }),
    ).toBe(false);
    expect(matchesGroupDebt(debts, { from: 'vanessa', to: 'me', currency: 'VND', amount: 0 })).toBe(
      false,
    );
  });

  it('settlesGroupDebt requires simplified or prefilled in addition to matching a live debt', () => {
    const match = { from: 'vanessa', to: 'me', currency: 'VND', amount: 500000 };
    expect(settlesGroupDebt(debts, match, { simplified: false, prefilled: false })).toBe(false);
    expect(settlesGroupDebt(debts, match, { simplified: false, prefilled: true })).toBe(true);
    expect(settlesGroupDebt(debts, match, { simplified: true, prefilled: false })).toBe(true);
    expect(
      settlesGroupDebt(debts, { ...match, amount: 2000000 }, { simplified: true, prefilled: true }),
    ).toBe(false);
  });
});
