/**
 * The people an album is split with. Pure, shared by the album screens, the
 * entry editor and the group sync.
 *
 * A shared album's people are its group's members (`AlbumMember`), everyone who
 * joined with its link, the user among them. An offline (non-shared) album
 * keeps its people on the album itself (`Album.splitWith`, stored in
 * `albums.split_with_json`), with no invite link or sign-in required. Either
 * way a person has an id, which the shares of the album's bills carry
 * (`TransactionSplit.albumMemberId`), and a name, which is what Balances
 * groups a person by.
 */

import type { AlbumMember, AlbumPerson } from '~/types';

/** The most people an album can be split with, the user aside (matches the Worker's limit). */
export const MAX_ALBUM_PEOPLE = 20;
const MAX_PERSON_NAME = 40;

/** A typed name as it is kept: single spaces, trimmed, bounded. */
export function cleanPersonName(name: string): string {
  return name.replace(/\s+/g, ' ').trim().slice(0, MAX_PERSON_NAME);
}

/** What two names are compared by: the kept name, case-folded. */
export function personNameKey(name: string | null | undefined): string {
  return cleanPersonName(name ?? '').toLowerCase();
}

/** Why a name was not taken: empty, duplicate in the album, or at capacity. */
export type PeopleEditError = 'blank' | 'taken' | 'full';

/** Parse `albums.split_with_json` defensively: corrupt or old rows read as []. */
export function parseSplitWithJson(raw: string | null | undefined): AlbumPerson[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seenIds = new Set<string>();
    const seenNames = new Set<string>();
    const people: AlbumPerson[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      const row = item as Record<string, unknown>;
      const id = typeof row.id === 'string' ? row.id.trim() : '';
      const name = typeof row.name === 'string' ? cleanPersonName(row.name) : '';
      const key = personNameKey(name);
      if (!id || !name || seenIds.has(id) || seenNames.has(key)) continue;
      seenIds.add(id);
      seenNames.add(key);
      people.push({ id, name });
      if (people.length >= MAX_ALBUM_PEOPLE) break;
    }
    return people;
  } catch {
    return [];
  }
}

/** Serialize offline album people back into `albums.split_with_json` (null when empty). */
export function serializeSplitWith(people: readonly AlbumPerson[]): string | null {
  if (people.length === 0) return null;
  return JSON.stringify(
    people.slice(0, MAX_ALBUM_PEOPLE).map((person) => ({
      id: person.id,
      name: cleanPersonName(person.name),
    })),
  );
}

/** `people` with someone added, or why not. */
export function withPersonAdded(
  people: readonly AlbumPerson[],
  name: string,
  id: string,
): AlbumPerson[] | PeopleEditError {
  const cleaned = cleanPersonName(name);
  if (!cleaned) return 'blank';
  const key = personNameKey(cleaned);
  if (people.some((person) => personNameKey(person.name) === key)) return 'taken';
  if (people.length >= MAX_ALBUM_PEOPLE) return 'full';
  return [...people, { id, name: cleaned }];
}

/** Adds a preset's missing people as a group, subject to the album's capacity. */
export function withPresetPeopleAdded(
  people: readonly AlbumPerson[],
  additions: readonly AlbumPerson[],
): AlbumPerson[] | PeopleEditError {
  let next = [...people];
  for (const { id, name } of additions) {
    const result = withPersonAdded(next, name, id);
    if (result === 'taken') continue;
    if (typeof result === 'string') return result;
    next = result;
  }
  return next;
}

/** `people` with one of them renamed, or why not. */
export function withPersonRenamed(
  people: readonly AlbumPerson[],
  id: string,
  name: string,
): AlbumPerson[] | PeopleEditError {
  const cleaned = cleanPersonName(name);
  if (!cleaned) return 'blank';
  const key = personNameKey(cleaned);
  if (people.some((person) => person.id !== id && personNameKey(person.name) === key)) {
    return 'taken';
  }
  return people.map((person) => (person.id === id ? { ...person, name: cleaned } : person));
}

export function withPersonRemoved(people: readonly AlbumPerson[], id: string): AlbumPerson[] {
  return people.filter((person) => person.id !== id);
}

/** A person of an album, the user included, whichever way the album keeps them. */
export interface AlbumGroupPerson {
  /** The person's `AlbumMember` or `AlbumPerson` id; null for the user in an offline album. */
  id: string | null;
  name: string;
  isSelf: boolean;
  /** Shared albums: whether this person has joined with an account. Offline friends are false. */
  joined: boolean;
}

/** The user's own member in a shared album's group, once they have one. */
export function selfMember(
  members: readonly AlbumMember[],
  userId: string | null | undefined,
): AlbumMember | null {
  if (!userId) return null;
  return members.find((member) => member.userId === userId && !member.deletedAt) ?? null;
}

/**
 * Everyone an album is split between, the user first. `members` are the
 * group's live members when the album is shared, else null (in which case
 * `offlinePeople` lists the offline friends saved on the album itself).
 */
export function albumPeople(
  members: readonly AlbumMember[] | null,
  userId: string | null | undefined,
  meLabel: string,
  offlinePeople: readonly AlbumPerson[] | null | undefined = [],
): AlbumGroupPerson[] {
  if (!members) {
    return [
      { id: null, name: meLabel, isSelf: true, joined: true },
      ...(offlinePeople ?? []).map((person) => ({
        id: person.id,
        name: person.name,
        isSelf: false,
        joined: false,
      })),
    ];
  }
  const live = members.filter((member) => !member.deletedAt);
  const self = selfMember(live, userId);
  const people: AlbumGroupPerson[] = live.map((member) => ({
    id: member.id,
    name: member.id === self?.id ? meLabel : member.name,
    isSelf: member.id === self?.id,
    joined: member.userId !== null,
  }));
  // The user first, the others as the group lists them.
  return [...people.filter((person) => person.isSelf), ...people.filter((p) => !p.isSelf)];
}

/**
 * The people a new bill starts split with: everyone but the user. For a shared
 * album (`sharedOnly = true`, default) only members who are still joined; for
 * an offline album (`sharedOnly = false`) every offline friend on the album.
 */
export function splitWithPeople(
  people: readonly AlbumGroupPerson[],
  sharedOnly = true,
): { id: string; name: string }[] {
  return people.flatMap((person) =>
    person.isSelf || !person.id || (sharedOnly && !person.joined)
      ? []
      : [{ id: person.id, name: person.name }],
  );
}

/**
 * Who a friend's row of a split bill is in a group: the member the row
 * already names, else the one of that name. Null when it is someone new.
 */
export function memberForRow(
  members: readonly AlbumMember[],
  selfId: string,
  row: { albumMemberId?: string | null; personName?: string | null },
): AlbumMember | null {
  const named = row.albumMemberId
    ? members.find((member) => member.id === row.albumMemberId && member.id !== selfId)
    : null;
  return named ?? memberByName(members, row.personName, selfId);
}

/**
 * The member a typed name stands for in a group: the one of that name, the
 * user aside. Names are unique in a group, compared case-folded.
 */
function memberByName(
  members: readonly AlbumMember[],
  name: string | null | undefined,
  selfId: string | null,
): AlbumMember | null {
  const key = personNameKey(name);
  if (!key) return null;
  return (
    members.find(
      (member) => !member.deletedAt && member.id !== selfId && personNameKey(member.name) === key,
    ) ?? null
  );
}
