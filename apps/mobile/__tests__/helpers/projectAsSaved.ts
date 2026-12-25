import { settlementBatchOf } from '~/features/albums/lib/albumGroup';
import { selfMember } from '~/features/albums/lib/albumPeople';
import { type GroupEnv, projectGroup } from '~/features/albums/services/albumGroupSync';
import { getSQLite } from '~/lib/db/client';
import { albumGroupsRepository } from '~/lib/repositories/albumGroupsRepository';

/**
 * Brings a group in step as the phone its user keeps it on does: each bill
 * and payment they recorded was saved here, from `accountId`. `projectGroup`
 * alone leaves what it was never told on no account.
 */
export function projectAsSaved(
  accountId: string,
  groupId: string,
  env: GroupEnv,
  options: Parameters<typeof projectGroup>[2] = {},
): boolean {
  const has = (sql: string, id: string) => !!getSQLite().getFirstSync(sql, [id]);
  const members = albumGroupsRepository.listAllMembers(groupId);
  const self = selfMember(members, env.userId);
  if (!self) return projectGroup(groupId, env, options);
  const mine = albumGroupsRepository
    .listSettlements(groupId)
    .filter((item) => !item.deletedAt && [item.fromMember, item.toMember].includes(self.id));
  // What an act came to for the user: money that reached them goes to "paid to".
  const nets = new Map<string, number>();
  const actOf = (id: string, currency: string) => `${settlementBatchOf(id) ?? id}|${currency}`;
  for (const item of mine) {
    const act = actOf(item.id, item.currency);
    nets.set(act, (nets.get(act) ?? 0) + (item.toMember === self.id ? 1 : -1) * item.amount);
  }
  const accounts = new Map<string, string | null>();
  for (const item of mine) {
    if (item.fromMember !== self.id || item.createdBy !== env.userId) continue;
    if ((nets.get(actOf(item.id, item.currency)) ?? 0) >= 0) continue;
    if (has('SELECT 1 FROM transaction_splits WHERE settlement_id = ?', item.id)) continue;
    accounts.set(item.id, accountId);
  }
  for (const [id, picked] of options.hints?.accounts ?? []) accounts.set(id, picked);
  const saved = albumGroupsRepository
    .listExpenses(groupId)
    .filter(
      (bill) =>
        !bill.deletedAt &&
        bill.paidBy === self.id &&
        bill.createdBy === env.userId &&
        bill.id !== options.expenseId &&
        !has('SELECT 1 FROM transactions WHERE id = ?', bill.id),
    );
  let changed = false;
  for (const bill of saved) {
    const hints = { entry: { accountId }, accounts };
    changed = projectGroup(groupId, env, { expenseId: bill.id, hints }) || changed;
  }
  return (
    projectGroup(groupId, env, { ...options, hints: { ...options.hints, accounts } }) || changed
  );
}
