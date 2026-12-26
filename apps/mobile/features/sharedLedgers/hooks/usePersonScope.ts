// Who the Insights and Budget pages of a shared ledger are about: everyone, or
// one person. Each of the two holds its own choice and provides it here, so its
// pages (Review included, which reads its own transactions) and the split
// strips on them agree on the people, their colours and short names.

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import type { TransactionWithRelations } from '~/types';

import type { LedgerPeople } from '../lib/ledgerPeople';
import {
  buildPeopleStyles,
  OWNER_KEY,
  personKey,
  type PersonPick,
  type PersonStyle,
  pickedPersonKey,
} from '../lib/personScope';

export interface PersonScope {
  /** Everyone in the ledger, then anyone else found on an entry, in the order the page shows them. */
  peopleOrder: string[];
  styleByKey: Map<string, PersonStyle>;
  /** The key a row's `member_id` counts under (`personKey`). */
  personKeyOf: (memberId: string | null) => string;
  /** The person the pages are about, or null for everyone. */
  selectedKey: string | null;
  select: (key: string | null) => void;
  /** Keeps only the picked person's rows; null while everyone is shown. */
  keep: ((transaction: Pick<TransactionWithRelations, 'memberId'>) => boolean) | null;
}

export const PersonScopeContext = createContext<PersonScope | null>(null);

/** The open shared ledger's person scope on Insights or Budget, or null when the ledger is not shared. */
export function usePersonScope(): PersonScope | null {
  return useContext(PersonScopeContext);
}

/**
 * The scope Insights and Budget provide: built from the ledger's people and the
 * entries (for anyone who left but still has some). The pick goes back to
 * everyone when another ledger is opened or the person is gone.
 */
export function usePersonScopeState(
  people: LedgerPeople | null,
  transactions: readonly Pick<TransactionWithRelations, 'memberId'>[],
): PersonScope | null {
  const [picked, setPicked] = useState<PersonPick | null>(null);

  const personKeyOf = useCallback(
    (memberId: string | null) =>
      people ? personKey(people.personFor(memberId)) : (memberId ?? OWNER_KEY),
    [people],
  );

  // Every key on an entry, so someone who left still has a colour and a
  // name. Kept as one string, so a new entry by someone already known does
  // not rebuild the people (and re-render every page reading them).
  const entryKeys = useMemo(() => {
    if (!people) return '';
    const keys = new Set<string>();
    for (const row of transactions) keys.add(personKeyOf(row.memberId ?? null));
    return [...keys].sort().join('\n');
  }, [people, personKeyOf, transactions]);

  const { peopleOrder, styleByKey } = useMemo(
    () => buildPeopleStyles(people, entryKeys ? entryKeys.split('\n') : []),
    [entryKeys, people],
  );

  const selectedKey = pickedPersonKey(people?.ledgerId ?? null, picked, styleByKey);

  // A stale pick (another ledger, a person gone) is dropped, not kept for later.
  useEffect(() => {
    if (picked && selectedKey === null) setPicked(null);
  }, [picked, selectedKey]);

  const ledgerId = people?.ledgerId ?? null;
  const select = useCallback(
    (key: string | null) => {
      setPicked(key && ledgerId ? { ledgerId, key } : null);
    },
    [ledgerId],
  );

  const keep = useMemo(
    () =>
      selectedKey === null
        ? null
        : (row: Pick<TransactionWithRelations, 'memberId'>) =>
            personKeyOf(row.memberId ?? null) === selectedKey,
    [personKeyOf, selectedKey],
  );

  return useMemo(
    () => (people ? { peopleOrder, styleByKey, personKeyOf, selectedKey, select, keep } : null),
    [keep, people, peopleOrder, personKeyOf, select, selectedKey, styleByKey],
  );
}
