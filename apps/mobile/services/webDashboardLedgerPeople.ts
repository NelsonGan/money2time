import type { LedgerPeople } from '~/features/sharedLedgers/lib/ledgerPeople';
import { buildPeopleStyles, OWNER_KEY, personKey } from '~/features/sharedLedgers/lib/personScope';
import type { BackupData } from '~/services/dataManagementService';

/**
 * The data as the Web Dashboard is sent it, with the open shared ledger's
 * people, so its pages can be shown for one person or split by person as the
 * app's Insights are. Built here, from what this phone shows, so the names,
 * short labels and colours are the app's own: the share the owner's colour
 * comes from is not in the data. Anyone found only on an entry (someone who
 * left) is listed too. Nothing is added outside a shared ledger.
 *
 *   web_ledger_people { id, member_id, name, label, color, role, is_self,
 *                       current, sort_order }
 *
 * `id` is the key a row's `member_id` counts under: the account id, or
 * `owner` for the owner, whose entries hold null. `current` is false for
 * someone no longer in the ledger.
 */
export function withWebDashboardLedgerPeople(
  data: BackupData,
  peopleFor: (ledgerId: string) => LedgerPeople | null,
): BackupData {
  // The phone may have switched ledgers since the export read its rows.
  const ledgerId = data.tables.ledgers?.[0]?.id;
  if (typeof ledgerId !== 'string') return data;
  const people = peopleFor(ledgerId);
  if (!people) return data;
  const entryKeys = new Set<string>();
  for (const row of data.tables.transactions) {
    if (row.deleted_at) continue;
    const memberId = typeof row.member_id === 'string' ? row.member_id : null;
    entryKeys.add(personKey(people.personFor(memberId)));
  }
  const { peopleOrder, styleByKey } = buildPeopleStyles(people, entryKeys);
  const current = new Set(peopleOrder);
  const rows = [...styleByKey].map(([key, style], index) => ({
    id: key,
    member_id: key === OWNER_KEY ? null : key,
    name: style.person.name,
    label: style.label,
    color: style.person.color,
    role: style.person.role,
    is_self: style.person.isSelf,
    current: current.has(key),
    sort_order: index,
  }));
  return { ...data, tables: { ...data.tables, web_ledger_people: rows } };
}
