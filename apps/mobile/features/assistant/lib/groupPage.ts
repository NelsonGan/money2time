import { I18n } from '~/lib/i18n';
import { currencySymbolForCode } from '~/utils/currency';
import { formatCurrency } from '~/utils/formatters';

import type { AssistantGroup } from '../engine/types';
import type { GroupPageFacts } from './pageFacts';

/** Amounts per currency, each in its own: "¥82,400 + RM450". */
function perCurrency(totals: ReadonlyMap<string, number>): string | undefined {
  const parts = [...totals]
    .filter(([, value]) => Math.abs(value) >= 0.005)
    .map(([currency, value]) => formatCurrency(value, currencySymbolForCode(currency)));
  return parts.length ? parts.join(' + ') : undefined;
}

/**
 * What a group's page shows, for the Assistant button: the members, what the
 * group spent and the user's share (each currency apart, as Balances keeps
 * them), and who owes whom. The debts are written for the model ("Aina owes
 * the user ¥3,000"); `detail` is the line the page's quote shows the person.
 */
export function groupPageFacts(group: AssistantGroup): GroupPageFacts {
  const self = group.members.find((member) => member.self) ?? null;
  const names = new Map(group.members.map((member) => [member.id, member.name]));
  const who = (id: string) => (id === self?.id ? 'the user' : (names.get(id) ?? 'Someone'));
  const money = (amount: number, currency: string) =>
    formatCurrency(amount, currencySymbolForCode(currency));
  const total = new Map<string, number>();
  const share = new Map<string, number>();
  for (const bill of group.bills) {
    total.set(bill.currency, (total.get(bill.currency) ?? 0) + bill.amount);
    const mine = bill.shares
      .filter((item) => item.memberId === self?.id)
      .reduce((sum, item) => sum + item.amount, 0);
    share.set(bill.currency, (share.get(bill.currency) ?? 0) + mine);
  }
  // What the user owes and is owed, each side and each currency apart, as the
  // Balances tab's totals: owing Aina ¥1,000 while Ben owes ¥1,000 is not settled.
  const owe = new Map<string, number>();
  const owed = new Map<string, number>();
  for (const debt of group.debts) {
    if (!self) break;
    const side = debt.from === self.id ? owe : debt.to === self.id ? owed : null;
    side?.set(debt.currency, (side.get(debt.currency) ?? 0) + debt.amount);
  }
  const youOwe = owe.size > 0;
  const owedToYou = owed.size > 0;
  const yourShare = perCurrency(share);
  const line = (totals: ReadonlyMap<string, number>, key: string) =>
    [...totals].map(([currency, value]) => `${I18n.t(key)} ${money(value, currency)}`);
  const standing = [
    ...line(owe, 'transactions.settleUp.you_owe_tag'),
    ...line(owed, 'transactions.settleUp.owed_to_you'),
  ];
  if (!standing.length && group.bills.length && self)
    standing.push(String(I18n.t('transactions.settleUp.settled_up')));
  if (yourShare) standing.push(String(I18n.t('albums.activity.your_share', { money: yourShare })));
  return {
    others: group.members
      .filter((member) => !member.self && !member.left)
      .map((member) => member.name),
    bills: group.bills.length,
    total: perCurrency(total),
    yourShare,
    debts: group.debts.map(
      (debt) => `${who(debt.from)} owes ${who(debt.to)} ${money(debt.amount, debt.currency)}`,
    ),
    youOwe,
    owedToYou,
    detail: standing.join(' · ') || undefined,
  };
}
