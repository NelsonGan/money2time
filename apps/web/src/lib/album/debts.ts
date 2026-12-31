/**
 * Who owes whom in a shared album's group: the app's
 * `features/albums/lib/groupDebts.ts` and the totals of its `albumGroup.ts`,
 * the same rules line for line, so the website and every phone show the same
 * debts and record the same payments. Pure: no fetch, no clock.
 *
 * - `openShares`: each share owed to its bill's payer, less the payments made
 *   on it; a payment past what was owed is owed back, and so is a payment
 *   recorded on no bill.
 * - `pairwiseDebts`: each pair's net. `simplifyDebts`: the same nets with
 *   fewer payments (Simplify group debts), nobody in the middle; paying one
 *   leaves the others as they were.
 * - `settleDebt`: a payment between two members as payments on bills.
 * - `evenPayments`: what closes a group that came out even.
 */

import { cents } from "../backup/album-group.ts";
import type { Bill, Payment } from "./group";

/** A group's live payments by the bill they are for. */
function settlementsByBill<T extends Pick<Payment, "expenseId" | "deleted">>(payments: readonly T[]): Map<string, T[]> {
  const byBill = new Map<string, T[]>();
  for (const item of payments) {
    if (item.deleted || !item.expenseId) continue;
    const list = byBill.get(item.expenseId);
    if (list) list.push(item);
    else byBill.set(item.expenseId, [item]);
  }
  return byBill;
}

/** A group's spending in one currency, and one member's part in it. */
type GroupSpending = { total: number; selfPaid: number; selfShare: number };

/** What the group spent, and what one member paid and their share of it, per currency. */
export function groupTotals(bills: readonly Bill[], selfId: string | null): Map<string, GroupSpending> {
  const totals = new Map<string, { total: number; selfPaid: number; selfShare: number }>();
  for (const bill of bills) {
    if (bill.deleted) continue;
    const entry = totals.get(bill.currency) ?? { total: 0, selfPaid: 0, selfShare: 0 };
    entry.total += cents(bill.amount);
    if (bill.paidBy === selfId) entry.selfPaid += cents(bill.amount);
    for (const share of bill.shares) if (share.memberId === selfId) entry.selfShare += cents(share.amount);
    totals.set(bill.currency, entry);
  }
  return new Map([...totals].map(([currency, entry]) => [currency, { total: entry.total / 100, selfPaid: entry.selfPaid / 100, selfShare: entry.selfShare / 100 }]));
}

/**
 * What one bill is to one member, as a bill's row shows it beside who paid: the
 * share they borrowed when someone else paid, what they lent the others when
 * they paid, the whole bill when it was theirs alone, or nothing when they are
 * not on it. The bill as split, not what is still owed: payments do not change it.
 * The app's `features/albums/lib/billEffect.ts`, the same rules.
 */
export type BillEffect = { kind: "borrowed" | "lent" | "paid"; amount: number } | { kind: "none" };

export function billEffect(bill: Pick<Bill, "amount" | "paidBy" | "shares">, selfId: string | null): BillEffect {
  if (!selfId) return { kind: "none" };
  const mine = bill.shares.filter((share) => share.memberId === selfId).reduce((sum, share) => sum + cents(share.amount), 0);
  if (bill.paidBy === selfId) {
    const lent = cents(bill.amount) - mine;
    return lent > 0 ? { kind: "lent", amount: lent / 100 } : { kind: "paid", amount: cents(bill.amount) / 100 };
  }
  return mine > 0 ? { kind: "borrowed", amount: mine / 100 } : { kind: "none" };
}

type DebtBill = Pick<Bill, "id" | "date" | "amount" | "currency" | "paidBy" | "shares" | "deleted">;
type DebtPayment = Pick<Payment, "id" | "expenseId" | "fromMember" | "toMember" | "amount" | "currency" | "deleted">;

/** What one member still owes another on one bill. */
export interface OpenShare {
  /** The bill; null for payments recorded on no bill (`openShares`). */
  expenseId: string | null;
  /** The member who owes. */
  from: string;
  /** The member owed: the bill's payer, or someone who paid past their share. */
  to: string;
  currency: string;
  amount: number;
}

/** A debt between two members: `from` owes `to`. */
export interface GroupDebt {
  from: string;
  to: string;
  currency: string;
  amount: number;
}

/** A payment on one bill, from the member who owes a share of it to the one who paid it. */
interface BillPayment {
  expenseId: string | null;
  from: string;
  to: string;
  amount: number;
}

/**
 * What is still owed on each of the group's bills, oldest bill first: each
 * share owed to the bill's payer, less the payments made on it. A payment is
 * money one member gave another for that bill, so it is set off against what
 * they owed each other on it: past a share (an edit lowered it, the payer
 * changed, or the bill was deleted, which leaves its payments standing), the
 * difference is owed back the other way.
 */
export function openShares(expenses: readonly DebtBill[], settlements: readonly DebtPayment[]): OpenShare[] {
  const open: OpenShare[] = [];
  const paid = settlementsByBill(settlements);
  const bills = expenses
    .filter((bill) => !bill.deleted || paid.has(bill.id))
    .sort((a, b) => (a.date !== b.date ? (a.date < b.date ? -1 : 1) : a.id < b.id ? -1 : 1));
  for (const bill of bills) {
    // The bill's own currency first; a payment in another one (the bill's
    // currency was changed after it) sets nothing off and is owed back in its
    // own, as on a deleted bill.
    const graphs = new Map<string, Graph>([[bill.currency, new Map()]]);
    const graphOf = (currency: string): Graph => {
      const known = graphs.get(currency);
      if (known) return known;
      const graph: Graph = new Map();
      graphs.set(currency, graph);
      return graph;
    };
    if (!bill.deleted) {
      for (const share of bill.shares) {
        if (share.memberId === bill.paidBy) continue;
        addNet(graphOf(bill.currency), share.memberId, bill.paidBy, cents(share.amount));
      }
    }
    for (const payment of paid.get(bill.id) ?? []) {
      addNet(graphOf(payment.currency || bill.currency), payment.toMember, payment.fromMember, Math.max(0, cents(payment.amount)));
    }
    const currencies = [bill.currency, ...[...graphs.keys()].filter((currency) => currency !== bill.currency).sort()];
    for (const currency of currencies) {
      for (const debt of debtsOf(graphs.get(currency)!, currency)) {
        open.push({ expenseId: bill.id, ...debt });
      }
    }
  }
  // Payments on no bill (Record a payment in the app): money one member gave
  // another, owed back the other way, after the bills.
  const direct = new Map<string, Graph>();
  for (const payment of settlements) {
    if (payment.deleted || payment.expenseId || !payment.currency) continue;
    const graph = direct.get(payment.currency) ?? new Map();
    direct.set(payment.currency, graph);
    addNet(graph, payment.toMember, payment.fromMember, Math.max(0, cents(payment.amount)));
  }
  for (const currency of [...direct.keys()].sort()) {
    for (const debt of debtsOf(direct.get(currency)!, currency)) {
      open.push({ expenseId: null, ...debt });
    }
  }
  return open;
}

/** Debts of one currency in cents: who owes (`from`), whom, how much. */
type Graph = Map<string, Map<string, number>>;

const owed = (graph: Graph, from: string, to: string) => graph.get(from)?.get(to) ?? 0;

function setOwed(graph: Graph, from: string, to: string, amount: number): void {
  const row = graph.get(from) ?? new Map<string, number>();
  if (amount > 0) row.set(to, amount);
  else row.delete(to);
  if (row.size) graph.set(from, row);
  else graph.delete(from);
}

/** Adds a debt, set off against what `to` already owes `from`. */
function addNet(graph: Graph, from: string, to: string, amount: number): void {
  const back = owed(graph, to, from);
  const cancelled = Math.min(back, amount);
  if (cancelled > 0) setOwed(graph, to, from, back - cancelled);
  if (amount > cancelled) setOwed(graph, from, to, owed(graph, from, to) + amount - cancelled);
}

function byCurrency<T extends { currency: string }>(rows: readonly T[]): Map<string, T[]> {
  const groups = new Map<string, T[]>();
  for (const row of rows) {
    const group = groups.get(row.currency);
    if (group) group.push(row);
    else groups.set(row.currency, [row]);
  }
  return groups;
}

/** The graph's debts as a list, in an order every phone agrees on. */
function debtsOf(graph: Graph, currency: string): GroupDebt[] {
  return [...graph.keys()]
    .sort()
    .flatMap((from) =>
      [...graph.get(from)!.keys()]
        .sort()
        .map((to) => ({ from, to, currency, amount: owed(graph, from, to) / 100 })),
    );
}

/** Each pair's net in each currency: who owes whom now. */
export function pairwiseDebts(open: readonly OpenShare[]): GroupDebt[] {
  return [...byCurrency(open)]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .flatMap(([currency, shares]) => {
      const graph: Graph = new Map();
      for (const share of shares) addNet(graph, share.from, share.to, cents(share.amount));
      return debtsOf(graph, currency);
    });
}

/** A path of members from `from` to `to` along debts that still have room, shortest first. */
function findPath(graph: Graph, from: string, to: string): string[] | null {
  const cameFrom = new Map<string, string>();
  const queue = [from];
  for (let i = 0; i < queue.length; i += 1) {
    const member = queue[i];
    for (const next of [...(graph.get(member)?.keys() ?? [])].sort()) {
      if (next === from || cameFrom.has(next)) continue;
      cameFrom.set(next, member);
      if (next === to) {
        const path = [to];
        while (path[0] !== from) path.unshift(cameFrom.get(path[0])!);
        return path;
      }
      queue.push(next);
    }
  }
  return null;
}

/** Members going round in a circle of debts, or null when there is none. */
function findCircle(graph: Graph): string[] | null {
  for (const start of [...graph.keys()].sort()) {
    for (const next of [...graph.get(start)!.keys()].sort()) {
      if (next === start) continue;
      const back = findPath(graph, next, start);
      if (back) return [start, ...back];
    }
  }
  return null;
}

/** Each debt along `path` (members in order) changed by `amount` in `graph`. */
function addAlong(graph: Graph, path: readonly string[], amount: number): void {
  for (let i = 0; i + 1 < path.length; i += 1) {
    setOwed(graph, path[i], path[i + 1], owed(graph, path[i], path[i + 1]) + amount);
  }
}

/** The smallest debt along `path` (members in order). */
const leastAlong = (graph: Graph, path: readonly string[]) =>
  Math.min(...path.slice(0, -1).map((member, i) => owed(graph, member, path[i + 1])));

const copyGraph = (graph: Graph): Graph =>
  new Map([...graph].map(([from, row]) => [from, new Map(row)]));

/** Every debt in a graph, as (who owes, whom), in an order every phone agrees on. */
const edgesOf = (graph: Graph): [string, string][] =>
  [...graph.keys()]
    .sort()
    .flatMap((from) =>
      [...graph.get(from)!.keys()].sort().map((to): [string, string] => [from, to]),
    );

/** Each member's net in cents: what they are owed above zero, what they owe below. */
function netsOf(graph: Graph): Map<string, number> {
  const net = new Map<string, number>();
  for (const [from, to] of edgesOf(graph)) {
    net.set(from, (net.get(from) ?? 0) - owed(graph, from, to));
    net.set(to, (net.get(to) ?? 0) + owed(graph, from, to));
  }
  return net;
}

/** What each member owes each other on the group's bills in one currency, before any netting. */
function owedOnBills(shares: readonly OpenShare[]): Graph {
  const graph: Graph = new Map();
  for (const share of shares) {
    setOwed(graph, share.from, share.to, owed(graph, share.from, share.to) + cents(share.amount));
  }
  return graph;
}

/**
 * Moves up to `limit` from `from` to `to` along the debts in `room`, which it
 * changes: each debt it uses has that much less room, and as much room the
 * other way (to take it back, should a later path do better through there).
 * Returns what moved.
 */
function moveAlong(room: Graph, from: string, to: string, limit: number): number {
  let left = limit;
  while (left > 0) {
    const path = findPath(room, from, to);
    if (!path) break;
    const amount = Math.min(left, leastAlong(room, path));
    for (let i = 0; i + 1 < path.length; i += 1) {
      setOwed(room, path[i], path[i + 1], owed(room, path[i], path[i + 1]) - amount);
      setOwed(room, path[i + 1], path[i], owed(room, path[i + 1], path[i]) + amount);
    }
    left -= amount;
  }
  return limit - left;
}

/**
 * Up to `limit` from `from` to `to` along the debts in `room` (left as it
 * is): how much of each of those debts it takes. The money may go through
 * members in between, whose own books come out even; none of it goes round
 * in a circle.
 */
function flowAlong(
  room: Graph,
  from: string,
  to: string,
  limit: number,
): { flow: Graph; amount: number } {
  const left = copyGraph(room);
  const amount = moveAlong(left, from, to, limit);
  const flow: Graph = new Map();
  for (const [a, b] of edgesOf(room)) {
    const moved = owed(room, a, b) - owed(left, a, b);
    if (moved > 0) setOwed(flow, a, b, moved);
  }
  for (let circle = findCircle(flow); circle; circle = findCircle(flow)) {
    addAlong(flow, circle, -leastAlong(flow, circle));
  }
  return { flow, amount };
}

/** A simplified debt, and what pays it: how much of each debt on the bills it takes. */
interface PlannedDebt {
  from: string;
  to: string;
  /** In cents. */
  amount: number;
  route: Graph;
}

/**
 * A currency's simplified debts, and what is left on its bills once they are
 * all paid: debts that only go round in circles, which nobody has to pay.
 */
interface DebtPlan {
  debts: PlannedDebt[];
  circles: Graph;
}

/**
 * The simplified debts in a fixed order: each member who owes, by id, pays
 * each member owed, by id, as much as the one still owes, the other is still
 * owed, and the bills can carry from one to the other once the debts before
 * it took their part. Nobody in the
 * middle: whoever owes only pays, whoever is owed only gets paid. Whoever
 * still owes can always reach someone still owed along what is left, so
 * everyone's net is paid.
 *
 * The order never depends on how much anyone owes, so paying a debt, or part
 * of it, along its own route leaves every other debt as it was: the debts
 * before it are made from the same, and after it its two members have each
 * that much less, as the debt between them does.
 */
function fixedOrderPlan(onBills: Graph): DebtPlan {
  const room = copyGraph(onBills);
  const net = netsOf(onBills);
  const owing = [...net.keys()].filter((member) => net.get(member)! < 0).sort();
  const owedTo = [...net.keys()].filter((member) => net.get(member)! > 0).sort();
  const debts: PlannedDebt[] = [];
  for (const from of owing) {
    for (const to of owedTo) {
      const want = Math.min(-net.get(from)!, net.get(to)!);
      if (want <= 0) continue;
      const { flow, amount } = flowAlong(room, from, to, want);
      if (amount <= 0) continue;
      for (const [a, b] of edgesOf(flow)) setOwed(room, a, b, owed(room, a, b) - owed(flow, a, b));
      net.set(from, net.get(from)! + amount);
      net.set(to, net.get(to)! - amount);
      debts.push({ from, to, amount, route: flow });
    }
  }
  return { debts, circles: room };
}

/**
 * A currency's simplified debts (`fixedOrderPlan`). Usually as few as, or
 * fewer than, each pair's own; in a rare sparse group a line or two more,
 * since keeping every other line still and nobody in the middle come first
 * (a switch to each pair's own debts would break both). Not always the fewest
 * there could be: that is a far harder problem, and its answer would change
 * under every payment.
 */
function planDebts(shares: readonly OpenShare[]): DebtPlan {
  return fixedOrderPlan(owedOnBills(shares));
}

/**
 * The group's debts with fewer payments, for the same nets: nobody pays or
 * gets more in total, and nobody both owes and is owed (`planDebts`).
 */
export function simplifyDebts(open: readonly OpenShare[]): GroupDebt[] {
  return [...byCurrency(open)]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .flatMap(([currency, shares]) => {
      const graph: Graph = new Map();
      for (const debt of planDebts(shares).debts) setOwed(graph, debt.from, debt.to, debt.amount);
      return debtsOf(graph, currency);
    });
}

/** `amount` of a route from `from` to `to`, taken path by path, shortest first. */
function partOf(route: Graph, from: string, to: string, amount: number): Graph {
  const left = copyGraph(route);
  const part: Graph = new Map();
  for (let rest = amount; rest > 0; ) {
    const path = findPath(left, from, to);
    if (!path) break;
    const step = Math.min(rest, leastAlong(left, path));
    addAlong(left, path, -step);
    addAlong(part, path, step);
    rest -= step;
  }
  return part;
}

/**
 * Closes, into `paid`, the circles of `circles` that run along a pair the
 * money in `paid` moved between: what nobody has to pay on the bills just
 * paid goes with it. Other circles are left for the group's last payment
 * (`evenPayments`), so every act stays the size of what it pays.
 */
function closeAlong(circles: Graph, paid: Graph): void {
  const touched = new Set(edgesOf(paid).flatMap(([a, b]) => [`${a}>${b}`, `${b}>${a}`]));
  for (;;) {
    let circle: string[] | null = null;
    for (const [a, b] of edgesOf(circles)) {
      if (!touched.has(`${a}>${b}`)) continue;
      const back = findPath(circles, b, a);
      if (back) {
        circle = [a, ...back];
        break;
      }
    }
    if (!circle) return;
    const amount = leastAlong(circles, circle);
    addAlong(circles, circle, -amount);
    addAlong(paid, circle, amount);
  }
}

/** What moves along each debt (`paid`, in cents) as payments on the bills, the oldest first. */
function onBillsOf(shares: readonly OpenShare[], paid: Graph): BillPayment[] {
  const left = copyGraph(paid);
  const payments: BillPayment[] = [];
  for (const share of shares) {
    const amount = Math.min(cents(share.amount), owed(left, share.from, share.to));
    if (amount <= 0) continue;
    setOwed(left, share.from, share.to, owed(left, share.from, share.to) - amount);
    payments.push({
      expenseId: share.expenseId,
      from: share.from,
      to: share.to,
      amount: amount / 100,
    });
  }
  return payments;
}

/** The payments for as much of `most` (in cents) as fit in `maxRows`: all of it when it fits. */
function asMuchAsFits(
  most: number,
  paymentsFor: (amount: number) => BillPayment[],
  maxRows: number,
): BillPayment[] {
  const all = paymentsFor(most);
  if (all.length <= maxRows) return all;
  // More money never takes fewer bills, so the most that fits is found by halving.
  let fits: BillPayment[] = [];
  for (let low = 0, high = most - 1; low < high; ) {
    const middle = Math.ceil((low + high) / 2);
    const payments = paymentsFor(middle);
    if (payments.length <= maxRows) {
      low = middle;
      fits = payments;
    } else {
      high = middle - 1;
    }
  }
  return fits;
}

/**
 * `debt.from` paying `debt.to` up to `debt.amount`, as payments on the
 * group's bills: along the bills its simplified debt was planned on
 * (`planDebts`), through the members in between, whose own books come out
 * even, and never more than that debt. Circles of what nobody has to pay that
 * run along the bills just paid close with it (`closeAlong`). Empty when the
 * two have no such debt.
 *
 * With `simplified` off the album lists each pair's own net, so the money
 * moves only along the debts between the two, and only the two's debts to
 * each other are set off: nobody else's line changes.
 *
 * At most `maxRows` payments: past that, as much of it as fits, and the rest
 * is paid by another act (the planner takes `MAX_WRITE_ROWS` rows at once).
 * What it pays is what the payer's payments come to (`paidFrom`).
 */
export function settleDebt(
  open: readonly OpenShare[],
  debt: GroupDebt,
  { simplified = true, maxRows = Infinity }: { simplified?: boolean; maxRows?: number } = {},
): BillPayment[] {
  const shares = open.filter((share) => share.currency === debt.currency);
  const want = cents(debt.amount);
  if (!(want > 0)) return [];
  if (simplified) {
    const plan = planDebts(shares);
    const planned = plan.debts.find((item) => item.from === debt.from && item.to === debt.to);
    if (!planned) return [];
    const paidFor = (amount: number, close: boolean) => {
      const paid = partOf(planned.route, debt.from, debt.to, amount);
      if (close) closeAlong(copyGraph(plan.circles), paid);
      return onBillsOf(shares, paid);
    };
    const most = Math.min(want, planned.amount);
    const closed = paidFor(most, true);
    return closed.length <= maxRows
      ? closed
      : asMuchAsFits(most, (amount) => paidFor(amount, false), maxRows);
  }
  const onBills = owedOnBills(shares);
  const most = Math.min(want, owed(onBills, debt.from, debt.to));
  if (most <= 0) return [];
  const paidFor = (amount: number, close: boolean) => {
    const paid: Graph = new Map();
    // The two's debts to each other set off: what is then owed both ways closes.
    const back = close
      ? Math.min(owed(onBills, debt.from, debt.to) - amount, owed(onBills, debt.to, debt.from))
      : 0;
    setOwed(paid, debt.from, debt.to, amount + back);
    setOwed(paid, debt.to, debt.from, back);
    return onBillsOf(shares, paid);
  };
  const closed = paidFor(most, true);
  return closed.length <= maxRows
    ? closed
    : asMuchAsFits(most, (amount) => paidFor(amount, false), maxRows);
}

/** `open` less the payments in `paid`, in `currency`, share by share. */
function lessPaid(
  open: readonly OpenShare[],
  paid: readonly BillPayment[],
  currency: string,
): OpenShare[] {
  const key = (item: { expenseId: string | null; from: string; to: string }) =>
    JSON.stringify([item.expenseId, item.from, item.to]);
  const left = new Map<string, number>();
  for (const payment of paid) {
    left.set(key(payment), (left.get(key(payment)) ?? 0) + cents(payment.amount));
  }
  return open.flatMap((share) => {
    if (share.currency !== currency) return [share];
    const taken = Math.min(left.get(key(share)) ?? 0, cents(share.amount));
    if (taken <= 0) return [share];
    left.set(key(share), (left.get(key(share)) ?? 0) - taken);
    const rest = cents(share.amount) - taken;
    return rest > 0 ? [{ ...share, amount: rest / 100 }] : [];
  });
}

/**
 * Record actual cash, even when the receiver owes more in the other direction.
 * The pair's net is useful for the preview but is not a limit on what the
 * payer can pay on a bill. Prefer the bills being edited, then oldest first.
 * Only money without a matching share needs the newer, bill-less format.
 */
export function recordPaymentRows(
  open: readonly OpenShare[],
  debt: GroupDebt,
  previous: readonly {
    expenseId: string | null;
    fromMember: string;
    toMember: string;
    amount: number;
    currency?: string;
    deletedAt?: string | null;
    deleted?: boolean;
  }[] = [],
  maxRows = Infinity,
  simplified = false,
): BillPayment[] {
  let left = cents(debt.amount);
  if (left <= 0 || debt.from === debt.to) return [];
  const bills = open.filter(
    (share) => share.expenseId !== null && share.currency === debt.currency,
  );
  // Keep Settle up's offset for an ordinary payment within the net.
  // Otherwise two equal, opposite shares could stay open after settling.
  const pair = bills.filter(
    (share) =>
      (share.from === debt.from && share.to === debt.to) ||
      (share.from === debt.to && share.to === debt.from),
  );
  const net = cents(paidFrom(pair, debt.from));
  const prior = previous
    .filter((item) => !item.deletedAt && !item.deleted && item.currency === debt.currency)
    .map((item) => ({
      expenseId: item.expenseId,
      from: item.fromMember,
      to: item.toMember,
      amount: item.amount,
    }));
  const sameEndpoints = paidFrom(prior, debt.from) > 0 && paidFrom(prior, debt.to) < 0;
  const route = sameEndpoints
    ? (() => {
        const key = (item: BillPayment) => JSON.stringify([item.expenseId, item.from, item.to]);
        const keys = new Set(prior.map(key));
        return bills.filter((share) => keys.has(key(share)));
      })()
    : [];
  // A group that simplifies its debts lists the two's simplified debt, which
  // can run along other members' bills. A new payment, or a changed one with
  // no leg left open on a bill, that the two's own bills don't cover pays
  // those bills first, then as much of the simplified debt as is left along
  // its route, as Settle up would, and only the rest is recorded as below.
  // Without this, a payment past the two's own bills would pay no other
  // bill. A payment their own bills cover takes the path below, as without
  // Simplify. Cut short by `maxRows`, the part paid is all of this act: the
  // rest of the debt goes first in the next one.
  if (simplified && !route.length && net < left) {
    const own =
      net > 0
        ? settleDebt(pair, { ...debt, amount: net / 100 }, { simplified: false, maxRows })
        : [];
    const room = maxRows - own.length;
    if (room <= 0) return own;
    const afterOwn = lessPaid(open, own, debt.currency);
    const remaining = left - cents(paidFrom(own, debt.from));
    const rest = { ...debt, amount: remaining / 100 };
    const whole = settleDebt(afterOwn, rest, { simplified: true });
    const along =
      whole.length <= room
        ? whole
        : settleDebt(afterOwn, rest, { simplified: true, maxRows: room });
    if (along !== whole) return [...own, ...along];
    const paid = cents(paidFrom(along, debt.from));
    if (along.length || own.length) {
      const after =
        paid < remaining
          ? recordPaymentRows(
              lessPaid(afterOwn, along, debt.currency),
              { ...debt, amount: (remaining - paid) / 100 },
              [],
              room - along.length,
            )
          : [];
      return [...own, ...along, ...after];
    }
  }
  // A simplified payment can go through another member. Keep that path
  // only for the original endpoints, on legs still open on the same bills.
  const routedFlow =
    route.length &&
    route.some(
      (share) =>
        (share.from !== debt.from && share.from !== debt.to) ||
        (share.to !== debt.from && share.to !== debt.to),
    )
      ? flowAlong(owedOnBills(route), debt.from, debt.to, left)
      : null;
  const routed = (routedFlow?.amount ?? 0) > 0;
  if (!routed && (net === left || (!previous.length && net > left))) {
    return settleDebt(pair, debt, { simplified: false, maxRows });
  }
  const rows: BillPayment[] = [];
  const used = new Set<OpenShare>();
  if (sameEndpoints && route.length) {
    const { flow, amount } = routedFlow ?? flowAlong(owedOnBills(route), debt.from, debt.to, left);
    const onRoute = onBillsOf(route, flow);
    if (onRoute.length <= maxRows) {
      rows.push(...onRoute);
      left -= amount;
      // If money remains every direct share on this route was exhausted.
      for (const share of route) used.add(share);
    }
  }
  for (const share of pair) {
    if (!left || rows.length >= maxRows) break;
    if (used.has(share) || share.from !== debt.from || share.to !== debt.to) continue;
    const amount = Math.min(left, cents(share.amount));
    rows.push({ expenseId: share.expenseId, from: debt.from, to: debt.to, amount: amount / 100 });
    left -= amount;
  }
  if (left > 0 && rows.length < maxRows)
    rows.push({ expenseId: null, from: debt.from, to: debt.to, amount: left / 100 });
  return rows;
}

/** What `member` paid out, less what they got, over `payments`: what an act of theirs paid. */
export function paidFrom(
  payments: readonly { from: string; to: string; amount: number }[],
  member: string,
): number {
  const total = payments.reduce(
    (sum, payment) =>
      sum +
      (payment.from === member ? cents(payment.amount) : 0) -
      (payment.to === member ? cents(payment.amount) : 0),
    0,
  );
  return total / 100;
}

/**
 * A group where nobody owes anything on balance (`simplifyDebts` lists
 * nothing) has nothing left to pay: what is still open on its bills only goes
 * round in circles. These close it: every open share, or, past `maxRows`, as
 * many whole circles as fit (the rest closes with the next call, and the
 * group stays even in between). Empty when nothing is open.
 */
export function evenPayments(open: readonly OpenShare[], maxRows = Infinity): OpenShare[] {
  if (open.length <= maxRows) return open.map((share) => ({ ...share }));
  const closing: OpenShare[] = [];
  for (const [currency, shares] of [...byCurrency(open)].sort(([a], [b]) => (a < b ? -1 : 1))) {
    const left = owedOnBills(shares);
    let paid: Graph = new Map();
    let payments: BillPayment[] = [];
    let full = false;
    for (let circle = findCircle(left); circle; circle = findCircle(left)) {
      const amount = leastAlong(left, circle);
      const next = copyGraph(paid);
      addAlong(next, circle, amount);
      const nextPayments = onBillsOf(shares, next);
      if (closing.length + nextPayments.length > maxRows) {
        if (!payments.length && !closing.length) {
          // One circle alone is too long: as much of it as fits.
          const base = paid;
          const ring = circle;
          payments = asMuchAsFits(
            amount,
            (part) => {
              const some = copyGraph(base);
              addAlong(some, ring, part);
              return onBillsOf(shares, some);
            },
            maxRows,
          );
        }
        full = true;
        break;
      }
      paid = next;
      payments = nextPayments;
      addAlong(left, circle, -amount);
    }
    closing.push(...payments.map((payment) => ({ ...payment, currency })));
    if (full) break;
  }
  return closing;
}

/** A short id-safe hash (FNV-1a, two seeds) of a group's state. */
function stateHash(groupId: string, parts: readonly string[]): string {
  const text = [groupId, ...parts].join('\n');
  let a = 0x811c9dc5;
  let b = 0x01000193 ^ 0x5bd1e995;
  for (let index = 0; index < text.length; index += 1) {
    const code = text.charCodeAt(index);
    a = Math.imul(a ^ code, 0x01000193) >>> 0;
    b = Math.imul(b ^ code, 0x5bd1e995) >>> 0;
  }
  return a.toString(36) + b.toString(36);
}

/**
 * The act that closes an even group (`evenPayments`), named after what it
 * closes: two writers closing the same even group (two phones, a phone and the
 * Worker) write the same rows, so the group is never paid twice.
 */
export function evenBatchId(groupId: string, open: readonly OpenShare[]): string {
  return `even-${stateHash(
    groupId,
    open.map(
      (share) => `${share.expenseId}|${share.from}|${share.to}|${share.currency}|${share.amount}`,
    ),
  )}`;
}
