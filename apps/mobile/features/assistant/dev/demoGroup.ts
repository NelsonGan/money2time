import { openShares, pairwiseDebts, simplifyDebts } from '~/features/albums/lib/groupDebts';
import type { TransactionWithRelations } from '~/types';

import { addDays } from '../engine/data';
import type { AssistantData, AssistantGroup, AssistantGroupBill } from '../engine/types';

/**
 * Shared groups for the demo data, for tests and the evaluation harness:
 *
 * - Japan Trip: a week in Japan split four ways, in yen with one ringgit
 *   bill, a payment made, a bill the user is not on, and the debts simplified
 *   the way the group's Balances tab shows them.
 * - Housemates: a flat's bills in ringgit, rent split unevenly, the debts
 *   pair by pair (not simplified), payments on the rent, and a member who
 *   left once settled.
 *
 * The user's own entries (their shares) join the ledger as the app writes
 * them: on the card for bills they paid, on no account for the others'.
 */

interface GroupSpec {
  id: string;
  name: string;
  place: string;
  /** Days before today the first bill is on. */
  startsAgo: number;
  members: { id: string; name: string; self: boolean; left: boolean }[];
  /** [day offset from the start, title, group category, amount, currency, payer, split between: ids (even) or id → part]. */
  bills: [number, string, string, number, string, string, string[] | Record<string, number>][];
  /** [day offset, from, to, amount, currency, the bill's index or null]. */
  payments: [number, string, string, number, string, number | null][];
  simplified: boolean;
}

const JAPAN: GroupSpec = {
  id: 'group_japan',
  name: 'Japan Trip',
  place: 'Tokyo and Kyoto',
  // The trip ended three weeks before today.
  startsAgo: 27,
  members: [
    { id: 'm_me', name: 'You', self: true, left: false },
    { id: 'm_aina', name: 'Aina', self: false, left: false },
    { id: 'm_ben', name: 'Ben', self: false, left: false },
    { id: 'm_chloe', name: 'Chloe', self: false, left: false },
  ],
  bills: [
    [
      0,
      'Hotel Gracery Shinjuku',
      'Stay',
      96000,
      'JPY',
      'm_aina',
      ['m_me', 'm_aina', 'm_ben', 'm_chloe'],
    ],
    [
      0,
      'Skyliner tickets',
      'Transport',
      10280,
      'JPY',
      'm_me',
      ['m_me', 'm_aina', 'm_ben', 'm_chloe'],
    ],
    [1, 'Ichiran ramen', 'Food', 5920, 'JPY', 'm_ben', ['m_me', 'm_aina', 'm_ben', 'm_chloe']],
    [
      1,
      'teamLab Planets',
      'Activities',
      15200,
      'JPY',
      'm_me',
      ['m_me', 'm_aina', 'm_ben', 'm_chloe'],
    ],
    [
      2,
      'Tsukiji breakfast',
      'Food',
      8400,
      'JPY',
      'm_chloe',
      ['m_me', 'm_aina', 'm_ben', 'm_chloe'],
    ],
    [
      2,
      'Shinkansen to Kyoto',
      'Transport',
      55600,
      'JPY',
      'm_ben',
      ['m_me', 'm_aina', 'm_ben', 'm_chloe'],
    ],
    // Chloe flew home from Tokyo.
    [3, 'Kyoto ryokan', 'Stay', 84000, 'JPY', 'm_aina', ['m_me', 'm_aina', 'm_ben']],
    [4, 'Nishiki Market lunch', 'Food', 7350, 'JPY', 'm_me', ['m_me', 'm_aina', 'm_ben']],
    // The user stayed in that night.
    [5, 'Karaoke in Gion', 'Activities', 6000, 'JPY', 'm_ben', ['m_aina', 'm_ben']],
    [6, 'Grab from KLIA', 'Transport', 96, 'MYR', 'm_me', ['m_me', 'm_aina', 'm_ben']],
  ],
  // Ben paid Aina back his part of the Tokyo hotel.
  payments: [[5, 'm_ben', 'm_aina', 24000, 'JPY', 0]],
  simplified: true,
};

const HOUSEMATES: GroupSpec = {
  id: 'group_house',
  name: 'Housemates',
  place: 'Mont Kiara',
  startsAgo: 40,
  members: [
    { id: 'h_me', name: 'You', self: true, left: false },
    { id: 'h_daniel', name: 'Daniel', self: false, left: false },
    { id: 'h_farah', name: 'Farah', self: false, left: false },
    { id: 'h_jun', name: 'Jun', self: false, left: true },
  ],
  bills: [
    // The user has the master bedroom.
    [0, 'Rent November', 'Rent', 2400, 'MYR', 'h_me', { h_me: 900, h_daniel: 750, h_farah: 750 }],
    [3, 'TNB electricity', 'Utilities', 186.4, 'MYR', 'h_daniel', ['h_me', 'h_daniel', 'h_farah']],
    [5, 'Unifi internet', 'Utilities', 129, 'MYR', 'h_farah', ['h_me', 'h_daniel', 'h_farah']],
    [9, "Lotus's groceries", 'Groceries', 212.6, 'MYR', 'h_farah', ['h_me', 'h_daniel', 'h_farah']],
    // Jun's goodbye, before moving out; the user was away.
    [12, "Jun's farewell dinner", 'Food', 240, 'MYR', 'h_daniel', ['h_daniel', 'h_farah', 'h_jun']],
    [30, 'Rent December', 'Rent', 2400, 'MYR', 'h_me', { h_me: 900, h_daniel: 750, h_farah: 750 }],
    [33, 'Cleaning supplies', 'Household', 58.9, 'MYR', 'h_me', ['h_me', 'h_daniel', 'h_farah']],
  ],
  payments: [
    [2, 'h_daniel', 'h_me', 750, 'MYR', 0],
    [4, 'h_farah', 'h_me', 750, 'MYR', 0],
    [13, 'h_jun', 'h_daniel', 80, 'MYR', 4],
  ],
  simplified: false,
};

function groupOf(spec: GroupSpec, today: string): AssistantGroup {
  const start = addDays(today, -spec.startsAgo);
  const bills: AssistantGroupBill[] = spec.bills.map(
    ([day, title, category, amount, currency, paidBy, between], index) => {
      let shares: { memberId: string; amount: number }[];
      if (Array.isArray(between)) {
        // Even parts, the cents left over on the first, as the app splits.
        const each = Math.floor((amount * 100) / between.length) / 100;
        const rest = Math.round((amount - each * between.length) * 100) / 100;
        shares = between.map((memberId, i) => ({
          memberId,
          amount: i === 0 ? Math.round((each + rest) * 100) / 100 : each,
        }));
      } else {
        shares = Object.entries(between).map(([memberId, part]) => ({ memberId, amount: part }));
      }
      return {
        id: `${spec.id}_bill${index + 1}`,
        date: addDays(start, day),
        title,
        category,
        amount,
        currency,
        paidBy,
        shares,
      };
    },
  );
  const payments = spec.payments.map(([day, from, to, amount, currency, bill], index) => ({
    id: `${spec.id}_pay${index + 1}`,
    expenseId: bill === null ? null : bills[bill].id,
    fromMember: from,
    toMember: to,
    amount,
    currency,
    date: addDays(start, day),
    createdAt: `${addDays(start, day)}T10:00:00Z`,
    deletedAt: null,
  }));
  const open = openShares(
    bills.map((bill) => ({ ...bill, shares: [...bill.shares], deletedAt: null })),
    payments,
  );
  const debts = spec.simplified ? simplifyDebts(open) : pairwiseDebts(open);
  return {
    id: spec.id,
    name: spec.name,
    members: spec.members,
    bills,
    payments: payments.map((payment, index) => ({
      date: payment.date,
      from: payment.fromMember,
      to: payment.toMember,
      amount: payment.amount,
      currency: payment.currency,
      bill: (() => {
        const bill = spec.payments[index][5];
        return bill === null ? null : bills[bill].title;
      })(),
    })),
    debts: debts.map(({ from, to, amount, currency }) => ({ from, to, amount, currency })),
    simplified: spec.simplified,
  };
}

/** Where each group category lands among the user's own categories. */
const PERSONAL: Record<string, string> = {
  Stay: 'Travel',
  Activities: 'Travel',
  Transport: 'Transport',
  Food: 'Eating Out',
  Rent: 'Rent',
  Utilities: 'Utilities',
  Groceries: 'Groceries',
  Household: 'Groceries',
};

/** The demo data with the shared groups added: their album lines, their records and the user's entries. */
export function withDemoGroup(data: AssistantData): AssistantData {
  return [JAPAN, HOUSEMATES].reduce((acc, spec) => withGroup(acc, spec), data);
}

function withGroup(data: AssistantData, spec: GroupSpec): AssistantData {
  const group = groupOf(spec, data.today);
  const self = spec.members.find((member) => member.self)!.id;

  // The user's share of each bill they are on, as their own entry.
  const card = data.accounts.find((account) => account.type === 'credit') ?? data.accounts[0];
  const template = (name: string) =>
    data.transactions.find(
      (tx) =>
        tx.type === 'expense' &&
        !tx.deletedAt &&
        (tx.categoryName === name || tx.categoryParentName === name),
    ) ?? data.transactions.find((tx) => tx.type === 'expense')!;
  const entries: TransactionWithRelations[] = group.bills.flatMap((bill) => {
    const share = bill.shares.find((item) => item.memberId === self)?.amount ?? 0;
    if (share <= 0) return [];
    const base = template(PERSONAL[bill.category] ?? 'Travel');
    const rate = data.toReporting(1, bill.currency);
    const mine = bill.paidBy === self;
    return [
      {
        ...base,
        id: bill.id,
        amount: share,
        currency: bill.currency,
        reportingAmount: Math.round(share * rate * 100) / 100,
        fxRate: rate,
        accountAmount:
          mine && bill.currency !== card.currency ? Math.round(share * rate * 100) / 100 : null,
        accountId: mine ? card.id : null,
        date: `${bill.date}T12:00:00`,
        note: bill.title,
        details: null,
        placeName: null,
        receiptUri: null,
        splits: undefined,
        splitsSummary: undefined,
      },
    ];
  });
  const transactions = [...data.transactions, ...entries];
  const ids = new Set(entries.map((tx) => tx.id));
  const line = { id: spec.id, name: spec.name, icon: null };
  return {
    ...data,
    transactions,
    albums: [
      ...(data.albums ?? []),
      {
        ...line,
        kind: 'group',
        archived: false,
        autoAdd: false,
        startDate: null,
        endDate: null,
        placeName: spec.place,
        transactionIds: entries.map((tx) => tx.id),
      },
    ],
    albumOf: (id) => (ids.has(id) ? line : (data.albumOf?.(id) ?? null)),
    settledInGroups: new Set([...(data.settledInGroups ?? []), ...ids]),
    groups: [...(data.groups ?? []), group],
  };
}
