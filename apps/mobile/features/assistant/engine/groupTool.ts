import { money, normalize, partialMatch, ratio, readRange } from './data';
import type {
  AssistantData,
  AssistantGroup,
  AssistantGroupBill,
  Cell,
  Column,
  Row,
  ToolError,
  ToolOutput,
} from './types';

/**
 * get_group: a shared group as its page shows it, for questions asked about a
 * trip or a flat split with others. Unlike get_albums and the albums filter,
 * which read only the user's own entries, it reads the whole group: every
 * member's bills, who paid each, everyone's share and who owes whom now (the
 * Balances tab's lines). Each bill keeps its own currency; figures are given
 * in the reporting currency, with the bill's own amount beside them when it
 * was in another.
 */

type Input = Record<string, unknown>;

const VIEWS = ['members', 'debts', 'bills', 'categories', 'payments'] as const;
type View = (typeof VIEWS)[number];
const MAX_ROWS = 50;
const FOREIGN_DEBTS =
  'each debt is owed in its own currency (original): give that amount, the reporting one only as "about", and never net one currency against another';
const DEFAULT_BILLS = 20;

function str(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

/** The group the model named, else the only one there is. */
export function resolveGroup(data: AssistantData, name: unknown): AssistantGroup | ToolError {
  const groups = data.groups ?? [];
  const hint = groups.length
    ? `Groups: ${groups.map((group) => group.name).join(', ')}`
    : "There are no shared groups. Albums of the user's own have no members: get_albums.";
  if (groups.length === 0) return { error: 'There are no shared groups', hint };
  const wanted = str(name);
  if (!wanted) {
    return groups.length === 1
      ? groups[0]
      : { error: 'There are several groups: name one, and call once per group', hint };
  }
  const key = normalize(wanted);
  const exact = groups.find((group) => group.id === wanted || normalize(group.name) === key);
  if (exact) return exact;
  const partial = partialMatch(groups, (group) => group.name, key);
  if (partial.match) return partial.match;
  if (partial.ambiguous.length) {
    return {
      error: `More than one group matches "${wanted}" (${partial.ambiguous.join(', ')}): give the full name`,
      hint,
    };
  }
  const ended = (data.albums ?? []).find(
    (album) => album.kind === 'group' && normalize(album.name) === key,
  );
  if (ended) {
    return {
      error: `${ended.name} is no longer shared, so its members' bills are not on this phone`,
      hint: "What the user spent in it: get_albums, and the albums filter for the user's own entries.",
    };
  }
  return { error: `No shared group named "${wanted}"`, hint };
}

/** "45 USD" for an amount in a currency other than the reporting one, else null. */
function original(data: AssistantData, amount: number, currency: string): string | null {
  return currency === data.currency ? null : `${money(amount)} ${currency}`;
}

/** Per currency, when the group has more than one: "JPY total 82,400, …; MYR total 450, …". */
function byCurrency(
  bills: readonly AssistantGroupBill[],
  selfId: string | null,
): string | undefined {
  const totals = new Map<string, { total: number; paid: number; share: number }>();
  for (const bill of bills) {
    const entry = totals.get(bill.currency) ?? { total: 0, paid: 0, share: 0 };
    entry.total += bill.amount;
    if (bill.paidBy === selfId) entry.paid += bill.amount;
    for (const share of bill.shares) {
      if (share.memberId === selfId) entry.share += share.amount;
    }
    totals.set(bill.currency, entry);
  }
  if (totals.size < 2) return undefined;
  return [...totals]
    .map(
      ([currency, entry]) =>
        `${currency} total ${money(entry.total)}, user paid ${money(entry.paid)}, user's share ${money(entry.share)}`,
    )
    .join('; ');
}

export function getGroup(data: AssistantData, input: Input, ref: string): ToolOutput {
  const group = resolveGroup(data, input.group);
  if ('error' in group) return group;
  const view = (str(input.view) ?? 'members') as View;
  if (!VIEWS.includes(view)) return { error: `view must be ${VIEWS.join(', ')}` };

  const members = new Map(group.members.map((member) => [member.id, member]));
  const self = group.members.find((member) => member.self) ?? null;
  const nameOf = (id: string) => members.get(id)?.name ?? 'Someone';
  const toRep = group.toReporting ?? data.toReporting;
  const rep = (amount: number, currency: string) => money(toRep(amount, currency));

  /** A member by name ("me" for the user), else an error naming the members. */
  const findMember = (name: string): string | ToolError => {
    const key = normalize(name);
    const exact =
      group.members.find((item) => normalize(item.name) === key) ??
      (['me', 'you', 'i', 'user', 'myself'].includes(key) ? self : null);
    if (exact) return exact.id;
    const hint = `Members: ${group.members.map((item) => item.name).join(', ')}`;
    const partial = partialMatch(group.members, (item) => item.name, key);
    if (partial.match) return partial.match.id;
    if (partial.ambiguous.length) {
      return {
        error: `More than one member of ${group.name} matches "${name}" (${partial.ambiguous.join(', ')}): give the full name, or ask the user which one`,
        hint,
      };
    }
    return { error: `No member of ${group.name} named "${name}"`, hint };
  };
  // Only one member's bills (paid by them or shared with them), debts, payments.
  let member: string | null = null;
  const memberName = str(input.member);
  if (memberName) {
    const found = findMember(memberName);
    if (typeof found !== 'string') return found;
    member = found;
  }

  // Bills by date: from/to only when asked; else the group's whole life.
  const given = (value: unknown) => value !== undefined && value !== null && value !== '';
  const dated = given(input.from) || given(input.to);
  const range = dated ? readRange(data, input, { from: '0000-01-01', to: '9999-12-31' }) : null;
  if (range && 'error' in range) return range;
  const bills = group.bills.filter(
    (bill) => !range || (bill.date >= range.from && bill.date <= range.to),
  );
  const onBill = (bill: AssistantGroupBill, id: string) =>
    bill.paidBy === id || bill.shares.some((share) => share.memberId === id && share.amount > 0);
  const shareOf = (bill: AssistantGroupBill, id: string) =>
    bill.shares
      .filter((share) => share.memberId === id)
      .reduce((sum, share) => sum + share.amount, 0);

  let total = 0;
  for (const bill of bills) total += rep(bill.amount, bill.currency);
  // Where the user stands now, whatever the dates: the Balances tab's lines.
  let owedToYou = 0;
  let youOwe = 0;
  for (const debt of group.debts) {
    if (!self) break;
    if (debt.to === self.id) owedToYou += rep(debt.amount, debt.currency);
    if (debt.from === self.id) youOwe += rep(debt.amount, debt.currency);
  }
  // The user's standing in each currency, as the Balances tab's totals show it,
  // when not all of it is in the reporting currency.
  const perCurrency = new Map<string, { owed: number; owes: number }>();
  for (const debt of group.debts) {
    if (!self || (debt.to !== self.id && debt.from !== self.id)) continue;
    const entry = perCurrency.get(debt.currency) ?? { owed: 0, owes: 0 };
    if (debt.to === self.id) entry.owed += debt.amount;
    else entry.owes += debt.amount;
    perCurrency.set(debt.currency, entry);
  }
  const userByCurrency =
    perCurrency.size > 1 || [...perCurrency.keys()].some((code) => code !== data.currency)
      ? [...perCurrency]
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([code, entry]) =>
            [
              entry.owed ? `user is owed ${money(entry.owed)} ${code}` : null,
              entry.owes ? `user owes ${money(entry.owes)} ${code}` : null,
            ]
              .filter(Boolean)
              .join(', '),
          )
          .join('; ')
      : null;
  const currencies = [...new Set(group.bills.map((bill) => bill.currency))].sort();
  const meta: Record<string, Cell> = {
    group: group.name,
    members: group.members.filter((item) => !item.left).length,
    bills: bills.length,
    total: money(total),
    currencies: currencies.join(', ') || data.currency,
  };
  if (range) Object.assign(meta, { from: range.from, to: range.to });
  const split = byCurrency(bills, self?.id ?? null);
  if (split) meta.by_currency = split;
  const open = { screen: 'album' as const, id: group.id };

  if (view === 'payments') {
    const rows: Row[] = group.payments
      .filter(
        (payment) =>
          (!member || payment.from === member || payment.to === member) &&
          (!range || (payment.date >= range.from && payment.date <= range.to)),
      )
      .map((payment, index) => ({
        _key: `payment:${index}`,
        date: payment.date,
        label: `${nameOf(payment.from)} → ${nameOf(payment.to)}`,
        from: nameOf(payment.from),
        to: nameOf(payment.to),
        value: rep(payment.amount, payment.currency),
        original: original(data, payment.amount, payment.currency),
        for_bill: payment.bill,
      }))
      .sort((a, b) => String(b.date).localeCompare(String(a.date)));
    return {
      ref,
      kind: 'breakdown',
      columns: [
        { key: 'date', format: 'date' },
        { key: 'label', format: 'text' },
        { key: 'value', format: 'money' },
      ],
      rows,
      meta: {
        group: group.name,
        ...(member ? { member: nameOf(member) } : {}),
        payments: rows.length,
        total: money(rows.reduce((sum, row) => sum + Number(row.value), 0)),
        counts:
          'money one member gave another to settle up (already taken off the debts); for_bill is the bill it paid towards',
      },
      open,
    };
  }

  if (view === 'debts') {
    const rows: Row[] = group.debts
      .filter((debt) => !member || debt.from === member || debt.to === member)
      .map((debt) => {
        const value = rep(debt.amount, debt.currency);
        return {
          _key: `${debt.from}>${debt.to}:${debt.currency}`,
          label: `${nameOf(debt.from)} → ${nameOf(debt.to)}`,
          from: nameOf(debt.from),
          to: nameOf(debt.to),
          value,
          original: original(data, debt.amount, debt.currency),
          for_user:
            self && debt.to === self.id
              ? 'owed to user'
              : self && debt.from === self.id
                ? 'user owes'
                : null,
        };
      })
      .sort((a, b) => Number(b.value) - Number(a.value));
    return {
      ref,
      kind: 'breakdown',
      columns: [
        { key: 'label', format: 'text' },
        { key: 'value', format: 'money' },
      ],
      rows,
      meta: {
        group: group.name,
        debts: rows.length,
        settled: group.debts.length === 0,
        // Sums and a net across currencies are no figure anyone pays: each
        // debt is owed in its own currency.
        ...(userByCurrency
          ? { user_by_currency: userByCurrency, currencies: FOREIGN_DEBTS }
          : {
              owed_to_user: money(owedToYou),
              user_owes: money(youOwe),
              user_net: money(owedToYou - youOwe),
            }),
        simplified: group.simplified,
        payments_made: group.payments.length,
      },
      open,
    };
  }

  if (view === 'bills') {
    const sort = str(input.sort) === 'amount' ? 'amount' : 'date';
    let payer: string | null = null;
    const payerName = str(input.paid_by);
    if (payerName) {
      const found = findMember(payerName);
      if (typeof found !== 'string') return found;
      payer = found;
    }
    const search = str(input.search) ? normalize(String(input.search)) : null;
    const matched = bills
      .filter(
        (bill) =>
          (!member || onBill(bill, member)) &&
          (!payer || bill.paidBy === payer) &&
          (!search ||
            normalize(bill.title ?? '').includes(search) ||
            normalize(bill.category).includes(search)),
      )
      .map((bill) => {
        const parts = bill.shares.filter((share) => share.amount > 0);
        // Equal parts (to the cent the split leaves over) read as names; others with each part.
        const even = parts.every(
          (share) => Math.abs(share.amount - parts[0].amount) <= 0.011 * parts.length,
        );
        const people = parts.map((share) =>
          even
            ? nameOf(share.memberId)
            : `${nameOf(share.memberId)} ${money(share.amount)}${bill.currency === data.currency ? '' : ` ${bill.currency}`}`,
        );
        const row: Row = {
          _key: `bill:${bill.id}`,
          date: bill.date,
          label: bill.title?.trim() || bill.category,
          category: bill.category,
          value: rep(bill.amount, bill.currency),
          original: original(data, bill.amount, bill.currency),
          paid_by: nameOf(bill.paidBy),
          user_share: self ? rep(shareOf(bill, self.id), bill.currency) : null,
          split_between: even && people.length > 6 ? `${people.length} people` : people.join(', '),
          ...(even ? {} : { split: 'uneven: each part given' }),
        };
        if (member && member !== self?.id)
          row.member_share = rep(shareOf(bill, member), bill.currency);
        return row;
      })
      .sort((a, b) =>
        sort === 'amount'
          ? Number(b.value) - Number(a.value)
          : String(b.date).localeCompare(String(a.date)),
      );
    const limit = Math.max(1, Math.min(MAX_ROWS, Math.round(Number(input.limit) || DEFAULT_BILLS)));
    const shown = matched.slice(0, limit);
    const matchedTotal = matched.reduce((sum, row) => sum + Number(row.value), 0);
    const columns: Column[] = [
      { key: 'date', format: 'date' },
      { key: 'label', format: 'text' },
      { key: 'value', format: 'money' },
      { key: 'paid_by', format: 'text' },
      { key: 'user_share', format: 'money' },
      // Another member's part of each bill, when the bills are theirs.
      ...(member && member !== self?.id ? [{ key: 'member_share', format: 'money' } as const] : []),
    ];
    return {
      ref,
      kind: 'breakdown',
      columns,
      rows: shown,
      meta: {
        ...meta,
        ...(member ? { member: nameOf(member) } : {}),
        ...(payer ? { paid_by: nameOf(payer) } : {}),
        ...(search ? { search: String(input.search) } : {}),
        matched: matched.length,
        matched_total: money(matchedTotal),
        shown_total: money(shown.reduce((sum, row) => sum + Number(row.value), 0)),
        ...(matched.length > shown.length ? { more: matched.length - shown.length } : {}),
      },
      open,
    };
  }

  if (view === 'categories') {
    const totals = new Map<string, { value: number; count: number; own: Map<string, number> }>();
    let sum = 0;
    for (const bill of bills) {
      if (member && !onBill(bill, member)) continue;
      const own = member ? shareOf(bill, member) : bill.amount;
      const value = rep(own, bill.currency);
      if (value === 0) continue;
      const entry = totals.get(bill.category) ?? { value: 0, count: 0, own: new Map() };
      entry.value += value;
      entry.count += 1;
      entry.own.set(bill.currency, (entry.own.get(bill.currency) ?? 0) + own);
      totals.set(bill.category, entry);
      sum += value;
    }
    const rows: Row[] = [...totals]
      .map(([label, entry]) => ({
        _key: `category:${label}`,
        label,
        value: money(entry.value),
        // What it came to in the bills' own currencies, when any is not the reporting one.
        original: [...entry.own.keys()].some((code) => code !== data.currency)
          ? [...entry.own].map(([code, own]) => `${money(own)} ${code}`).join(' + ')
          : null,
        count: entry.count,
        share: ratio(entry.value, sum),
      }))
      .sort((a, b) => b.value - a.value);
    return {
      ref,
      kind: 'breakdown',
      columns: [
        { key: 'label', format: 'text' },
        { key: 'value', format: 'money' },
        { key: 'count', format: 'count' },
        { key: 'share', format: 'percent' },
      ],
      rows,
      meta: {
        ...meta,
        ...(member
          ? { member: nameOf(member), counts: "the member's shares" }
          : { counts: 'whole bills' }),
        total: money(sum),
      },
      open,
    };
  }

  // members: what each paid for the group's bills and what the bills cost them.
  const paid = new Map<string, number>();
  const shares = new Map<string, number>();
  const counts = new Map<string, number>();
  for (const bill of bills) {
    const value = rep(bill.amount, bill.currency);
    paid.set(bill.paidBy, (paid.get(bill.paidBy) ?? 0) + value);
    for (const id of new Set([bill.paidBy, ...bill.shares.map((share) => share.memberId)])) {
      if (onBill(bill, id)) counts.set(id, (counts.get(id) ?? 0) + 1);
    }
    for (const share of bill.shares) {
      shares.set(
        share.memberId,
        (shares.get(share.memberId) ?? 0) + rep(share.amount, bill.currency),
      );
    }
  }
  const net = new Map<string, number>();
  for (const debt of group.debts) {
    const value = rep(debt.amount, debt.currency);
    net.set(debt.to, (net.get(debt.to) ?? 0) + value);
    net.set(debt.from, (net.get(debt.from) ?? 0) - value);
  }
  const rows: Row[] = group.members
    .filter((item) => !item.left || counts.has(item.id) || net.has(item.id))
    .filter((item) => !member || item.id === member)
    .map((item) => {
      const row: Row = {
        _key: `member:${item.id}`,
        label: item.name,
        user: item.self,
        // What they paid for the group's bills (the bars' length).
        value: money(paid.get(item.id) ?? 0),
        // Their part of the bills, in money (`share` is a ratio in every chart).
        share_of_bills: money(shares.get(item.id) ?? 0),
        bills: counts.get(item.id) ?? 0,
      };
      // What they are owed (+) or owe (−) now; dates do not change it.
      if (!range) row.net = money(net.get(item.id) ?? 0);
      if (item.left) row.status = 'left';
      return row;
    })
    .sort((a, b) => Number(b.value) - Number(a.value));
  const columns: Column[] = [
    { key: 'label', format: 'text' },
    { key: 'value', format: 'money' },
    { key: 'share_of_bills', format: 'money' },
  ];
  if (!range) columns.push({ key: 'net', format: 'signed_money' });
  columns.push({ key: 'bills', format: 'count' });
  return {
    ref,
    kind: 'breakdown',
    columns,
    rows,
    meta: {
      ...meta,
      value: "what each member paid for the group's bills",
      // The table names the value column after it (app only).
      _value_name: 'paid',
      ...(self
        ? {
            user_paid: money(paid.get(self.id) ?? 0),
            user_share: money(shares.get(self.id) ?? 0),
            ...(userByCurrency ? {} : { user_net: money(owedToYou - youOwe) }),
          }
        : {}),
      // Any member's net shown, not only the user's, adds debts in other currencies.
      ...(!range &&
      group.debts.some(
        (debt) =>
          debt.currency !== data.currency &&
          (!member || debt.from === member || debt.to === member),
      )
        ? { net: `converted at today's rates; who owes whom in each currency: view debts` }
        : {}),
      simplified: group.simplified,
    },
    open,
  };
}
