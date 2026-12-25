import {
  buildWrite,
  decodeRow,
  deletedElsewhere,
  diffRevs,
  encodeRow,
  generatedElsewhere,
  groupEntryStands,
  makeRev,
  sameExceptUpdatedAt,
} from '~/features/cloudSync/lib/rowCodec';

describe('encodeRow', () => {
  it('stores the row as JSON and omits never-set null columns on UUID-keyed tables', () => {
    const json = encodeRow('transactions', { id: 't1', amount: 12.5, note: null }, null);
    expect(JSON.parse(json)).toEqual({ id: 't1', amount: 12.5 });
  });

  it('keeps explicit null when clearing a previously stored column (backward-compatible UPDATE)', () => {
    const stored = JSON.stringify({ id: 't1', amount: 12.5, note: 'Lunch' });
    const json = encodeRow('transactions', { id: 't1', amount: 12.5, note: null }, stored);
    expect(JSON.parse(json)).toEqual({ id: 't1', amount: 12.5, note: null });
  });

  it('keeps pre-existing null keys in legacy stored JSON to avoid unnecessary rewrites', () => {
    const stored = JSON.stringify({ id: 't1', amount: 12.5, note: null });
    const json = encodeRow('transactions', { id: 't1', amount: 12.5, note: null }, stored);
    expect(JSON.parse(json)).toEqual({ id: 't1', amount: 12.5, note: null });
  });

  it('keeps explicit null columns on singleton tables (settings, ledgers)', () => {
    const settingsJson = encodeRow('settings', { id: 'primary', profile_avatar_uri: null }, null);
    expect(JSON.parse(settingsJson)).toEqual({ id: 'primary', profile_avatar_uri: null });
    const ledgerJson = encodeRow('ledgers', { id: 'default', emoji: null }, null);
    expect(JSON.parse(ledgerJson)).toEqual({ id: 'default', emoji: null });
  });

  it('keeps fields a newer app version stored that this phone does not have', () => {
    const stored = JSON.stringify({ id: 't1', amount: 1, future_column: 'kept' });
    const json = encodeRow('transactions', { id: 't1', amount: 2 }, stored);
    expect(JSON.parse(json)).toEqual({ id: 't1', amount: 2, future_column: 'kept' });
  });

  it('never sends device-local settings', () => {
    const json = encodeRow(
      'settings',
      { id: 'primary', app_user_id: 'm2t_x', theme_color: 'rosewood', biometric_lock_enabled: 1 },
      null,
    );
    expect(JSON.parse(json)).toEqual({ id: 'primary', theme_color: 'rosewood' });
  });

  it('drops device-local settings an older copy still holds', () => {
    const stored = JSON.stringify({ id: 'primary', app_user_id: 'm2t_old' });
    const json = encodeRow('settings', { id: 'primary', locale: 'en' }, stored);
    expect(JSON.parse(json)).toEqual({ id: 'primary', locale: 'en' });
  });

  it('survives unreadable stored JSON', () => {
    expect(JSON.parse(encodeRow('items', { id: 'i1' }, '{nope'))).toEqual({ id: 'i1' });
  });
});

describe('decodeRow', () => {
  const columns = new Set(['id', 'amount', 'note']);

  it('keeps only the columns this phone has', () => {
    const row = decodeRow(
      'transactions',
      JSON.stringify({ id: 't1', amount: 3, note: 'x', unknown: 1 }),
      columns,
    );
    expect(row).toEqual({ id: 't1', amount: 3, note: 'x' });
  });

  it('never overwrites this phone’s device-local settings', () => {
    const row = decodeRow(
      'settings',
      JSON.stringify({ id: 'primary', app_user_id: 'm2t_other', app_icon: 'x', locale: 'fr' }),
      new Set(['id', 'app_user_id', 'app_icon', 'locale']),
    );
    expect(row).toEqual({ id: 'primary', locale: 'fr' });
  });

  it('rejects rows without an id and broken JSON', () => {
    expect(decodeRow('transactions', JSON.stringify({ amount: 1 }), columns)).toBeNull();
    expect(decodeRow('transactions', 'not json', columns)).toBeNull();
    expect(decodeRow('transactions', '[1,2]', columns)).toBeNull();
  });
});

describe('buildWrite', () => {
  it('updates an existing row by id', () => {
    const [sql, params] = buildWrite('transactions', { id: 't1', amount: 2, note: null }, true);
    expect(sql).toBe('UPDATE "transactions" SET "amount" = ?, "note" = ? WHERE id = ?');
    expect(params).toEqual([2, null, 't1']);
  });

  it('inserts a new row', () => {
    const [sql, params] = buildWrite('items', { id: 'i1', name: 'Bike' }, false);
    expect(sql).toBe('INSERT INTO "items" ("id", "name") VALUES (?, ?)');
    expect(params).toEqual(['i1', 'Bike']);
  });

  it('does nothing for an id-only update', () => {
    expect(buildWrite('items', { id: 'i1' }, true)).toEqual(['SELECT 1', []]);
  });
});

describe('makeRev', () => {
  it('is unique per device and counter', () => {
    expect(makeRev('dev', 1000, 1)).not.toBe(makeRev('dev', 1000, 2));
    expect(makeRev('a', 1000, 1)).not.toBe(makeRev('b', 1000, 1));
  });
});

describe('diffRevs', () => {
  it('finds rows changed elsewhere and rows removed from the cloud', () => {
    const remote = [
      { table: 'transactions', id: 'same', rev: 'r1' },
      { table: 'transactions', id: 'changed', rev: 'r9' },
      { table: 'transactions', id: 'new', rev: 'r1' },
    ];
    const local = [
      { table: 'transactions', id: 'same', rev: 'r1' },
      { table: 'transactions', id: 'changed', rev: 'r2' },
      { table: 'transactions', id: 'gone', rev: 'r1' },
    ];
    const diff = diffRevs(remote, local);
    expect(diff.changed.map((e) => e.id).sort()).toEqual(['changed', 'new']);
    expect(diff.removed).toEqual([{ table: 'transactions', id: 'gone' }]);
  });

  it('keeps tables apart when ids repeat', () => {
    const diff = diffRevs(
      [{ table: 'accounts', id: 'x', rev: '1' }],
      [{ table: 'categories', id: 'x', rev: '1' }],
    );
    expect(diff.changed).toEqual([{ table: 'accounts', id: 'x', rev: '1' }]);
    expect(diff.removed).toEqual([{ table: 'categories', id: 'x' }]);
  });
});

describe("a shared ledger's preferences", () => {
  const ledger = {
    id: 'home',
    name: 'Home',
    prefs_json: '{"paymentAlertAccounts":{"apple":"mine"}}',
  };

  it('never go up, and drop what another member left in the cloud copy', () => {
    const stored = JSON.stringify({ id: 'home', name: 'Old', prefs_json: '{"theirs":1}' });
    expect(JSON.parse(encodeRow('ledgers', ledger, stored, true))).toEqual({
      id: 'home',
      name: 'Home',
    });
  });

  it('are never taken from the cloud copy', () => {
    const cols = new Set(['id', 'name', 'prefs_json']);
    expect(decodeRow('ledgers', JSON.stringify(ledger), cols, true)).toEqual({
      id: 'home',
      name: 'Home',
    });
  });

  it("still sync between the owner's phones while not shared", () => {
    expect(JSON.parse(encodeRow('ledgers', ledger, null))).toEqual(ledger);
  });
});

describe('deletedElsewhere', () => {
  const live = { id: 'r1', deleted_at: null };
  const tombstone = { data: JSON.stringify({ id: 'r1', deleted_at: '2026-10-29' }), rev: 'b' };

  it('lets the delete win over a stale edit', () => {
    expect(deletedElsewhere('a', tombstone, live)).toBe(true);
  });

  it('keeps a row missing from the cloud copy (its ledger was shared meanwhile)', () => {
    expect(deletedElsewhere('a', undefined, live)).toBe(false);
  });

  it('sends an edit made after this phone saw the delete (a row revived here)', () => {
    expect(deletedElsewhere('b', tombstone, live)).toBe(false);
  });

  it('sends a row this channel never synced, and a live cloud copy as before', () => {
    expect(deletedElsewhere(null, undefined, live)).toBe(false);
    expect(deletedElsewhere('a', { data: JSON.stringify(live), rev: 'b' }, live)).toBe(false);
  });
});

describe('sameExceptUpdatedAt', () => {
  const row = (extra: Record<string, unknown>) =>
    JSON.stringify({ id: 'primary', locale: 'en', updated_at: '2026-11-07T00:00:00Z', ...extra });

  it('ignores a new updated_at alone', () => {
    expect(sameExceptUpdatedAt(row({}), row({ updated_at: '2026-11-08T00:00:00Z' }))).toBe(true);
  });

  it('sees any other change', () => {
    expect(
      sameExceptUpdatedAt(row({}), row({ locale: 'fr', updated_at: '2026-11-08T00:00:00Z' })),
    ).toBe(false);
  });

  it('treats a row without updated_at, or unreadable JSON, as changed', () => {
    expect(sameExceptUpdatedAt('{"id":"a","n":1}', '{"id":"a","n":2}')).toBe(false);
    expect(sameExceptUpdatedAt('not json', 'not json either')).toBe(false);
  });
});

describe('groupEntryStands', () => {
  const entry = (created: string, account: string | null, extra = {}) => ({
    id: 'bill',
    album_group_id: 'trip',
    created_at: created,
    account_id: account,
    ...extra,
  });

  it('keeps the entry made first, and one with an account over one without', () => {
    expect(groupEntryStands('transactions', entry('1', 'dong'), entry('2', 'bank'))).toBe(true);
    expect(groupEntryStands('transactions', entry('2', 'bank'), entry('1', 'dong'))).toBe(false);
    expect(groupEntryStands('transactions', entry('2', 'dong'), entry('1', null))).toBe(true);
    expect(groupEntryStands('transactions', entry('1', null), entry('2', 'dong'))).toBe(false);
  });

  it('leaves ordinary edits, and everything that is not a shared album’s, to the later one', () => {
    expect(groupEntryStands('transactions', entry('1', 'dong'), entry('1', 'bank'))).toBe(false);
    const own = { album_group_id: null };
    expect(groupEntryStands('transactions', entry('1', 'a', own), entry('2', 'b', own))).toBe(
      false,
    );
    expect(groupEntryStands('albums', entry('1', 'a'), entry('2', 'b'))).toBe(false);
  });

  it('knows a payback’s transfer and a share by their ids', () => {
    const made = (created_at: string) => ({ id: 'bill:t:s1', created_at, from_account_id: 'dong' });
    expect(groupEntryStands('transactions', made('1'), made('2'))).toBe(true);
    const share = (created_at: string) => ({
      id: 'bill:aisha',
      transaction_id: 'bill',
      created_at,
      payback_account_id: 'dong',
    });
    expect(groupEntryStands('transaction_splits', share('1'), share('2'))).toBe(true);
  });
});

describe('generatedElsewhere', () => {
  const at = '2026-10-29T00:00:00.000Z';
  const here = { id: 'ic:c1:2026-10-25', created_at: at, updated_at: at, deleted_at: null };
  const cloud = { id: here.id, deleted_at: null };

  it('keeps what was corrected or deleted elsewhere over one only added here', () => {
    expect(generatedElsewhere(cloud, here)).toBe(true);
    expect(generatedElsewhere({ ...cloud, deleted_at: at }, here)).toBe(true);
  });

  it('sends one edited here too, unless it was deleted elsewhere', () => {
    const edited = { ...here, updated_at: '2026-10-30T00:00:00.000Z' };
    expect(generatedElsewhere(cloud, edited)).toBe(false);
    expect(generatedElsewhere({ ...cloud, deleted_at: at }, edited)).toBe(true);
    expect(generatedElsewhere(cloud, { ...here, deleted_at: at })).toBe(false);
  });

  it('is about contributions alone', () => {
    expect(generatedElsewhere({ id: 'r1', deleted_at: at }, { ...here, id: 'r1' })).toBe(false);
  });
});
