import type { LedgerPeople, LedgerPerson } from '~/features/sharedLedgers/lib/ledgerPeople';
import {
  distinctSeedColors,
  PERSON_COLORS,
  seedColor,
} from '~/features/sharedLedgers/lib/personColors';
import { distinctShortNames } from '~/features/sharedLedgers/lib/personNames';
import { buildPeopleStyles, OWNER_KEY, personKey } from '~/features/sharedLedgers/lib/personScope';

// The people of a shared ledger as its pages draw them: colours and short
// names. Pure: no database, no React.

function person(memberId: string | null, name: string, color = '#4F8A8B'): LedgerPerson {
  return {
    color,
    memberId,
    name,
    named: true,
    avatarUri: null,
    avatarFileUri: null,
    role: memberId ? 'member' : 'owner',
    isSelf: false,
  };
}

function peopleOf(list: LedgerPerson[]): LedgerPeople {
  return {
    ledgerId: 'home',
    people: list,
    personFor: (memberId) =>
      list.find((entry) => entry.memberId === (memberId ?? null)) ??
      person(memberId ?? null, 'Member'),
  };
}

describe('person colours', () => {
  it('gives six people six different colours, the first its own', () => {
    const seeds = ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => `user-${id}`);
    const colors = distinctSeedColors(seeds);
    expect(new Set(colors).size).toBe(PERSON_COLORS.length);
    expect(colors[0]).toBe(seedColor(seeds[0]!));
  });

  it('moves the second of two accounts that hash to one colour', () => {
    const target = seedColor('user-a');
    let clash: string | null = null;
    for (let index = 0; index < 500 && !clash; index += 1) {
      if (seedColor(`user-x${index}`) === target) clash = `user-x${index}`;
    }
    expect(clash).not.toBeNull();
    const [a, b] = distinctSeedColors(['user-a', clash!]);
    expect(a).toBe(target);
    expect(b).not.toBe(target);
  });
});

describe('buildPeopleStyles', () => {
  it('styles the ledger’s people and anyone else found on an entry', () => {
    const owner = person(null, 'Aisha', PERSON_COLORS[1]);
    const daniel = person('user-d', 'Daniel', PERSON_COLORS[2]);
    const { peopleOrder, styleByKey } = buildPeopleStyles(peopleOf([owner, daniel]), [
      OWNER_KEY,
      'user-gone',
    ]);
    expect(peopleOrder).toEqual([OWNER_KEY, 'user-d']);
    expect([...styleByKey.keys()]).toEqual([OWNER_KEY, 'user-d', 'user-gone']);
    expect(styleByKey.get(OWNER_KEY)?.person.name).toBe('Aisha');
    expect(styleByKey.get(OWNER_KEY)?.label).toBe('Aisha');
    expect(personKey(styleByKey.get('user-gone')!.person)).toBe('user-gone');
    // Everyone is drawn in the colour their rows show.
    expect(styleByKey.get(OWNER_KEY)?.person.color).toBe(PERSON_COLORS[1]);
    expect(styleByKey.get('user-d')?.person.color).toBe(PERSON_COLORS[2]);
  });

  it('is empty outside a shared ledger', () => {
    expect(buildPeopleStyles(null, []).styleByKey.size).toBe(0);
  });
});

describe('distinctShortNames', () => {
  it('uses first names, and more only where two people share one', () => {
    expect(
      distinctShortNames(['Siti Nurhaliza binti Abdullah', 'Kumaresan Rajendran', 'Mei']),
    ).toEqual(['Siti', 'Kumaresan', 'Mei']);
    expect(distinctShortNames(['Alex Tan', 'Alex Lim', 'Mei'])).toEqual([
      'Alex Tan',
      'Alex Lim',
      'Mei',
    ]);
    // Two people with the same full name (two unnamed members, say).
    expect(distinctShortNames(['Member', 'Member', 'You'])).toEqual(['Member', 'Member 2', 'You']);
    // A number someone's own name already reads as is skipped.
    expect(distinctShortNames(['Member', 'Member', 'Member 2'])).toEqual([
      'Member',
      'Member 3',
      'Member 2',
    ]);
  });
});
