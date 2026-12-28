import {
  albumsByKind,
  isGroupAlbum,
  mapStartAlbumId,
  reorderWithin,
} from '~/features/albums/lib/albumTabs';
import type { Album } from '~/types';

const album = (id: string, extra: Partial<Album> = {}): Album => ({
  id,
  name: id,
  coverPhotoUri: null,
  icon: null,
  isActive: false,
  startDate: null,
  endDate: null,
  latitude: null,
  longitude: null,
  placeId: null,
  placeName: null,
  placeAdmin: null,
  countryCode: null,
  archivedAt: null,
  shareEndedAt: null,
  hideOwnSpending: false,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
  deletedAt: null,
  ...extra,
});

describe('isGroupAlbum', () => {
  it('is a group while shared, and after its sharing ended', () => {
    const shared = new Set(['bali']);
    expect(isGroupAlbum(album('bali'), shared)).toBe(true);
    expect(isGroupAlbum(album('flat', { shareEndedAt: '2026-11-30T00:00:00.000Z' }), shared)).toBe(
      true,
    );
    expect(isGroupAlbum(album('tokyo'), shared)).toBe(false);
  });
});

describe('albumsByKind', () => {
  it('puts each album in its tab, archived apart, in the albums own order', () => {
    const lists = albumsByKind(
      [
        album('flat', { shareEndedAt: '2026-11-30T00:00:00.000Z', archivedAt: '2026-11-30' }),
        album('tokyo'),
        album('bali'),
        album('birthday', { archivedAt: '2026-11-01' }),
        album('ski'),
      ],
      new Set(['bali']),
    );
    expect(lists.albums.current.map((a) => a.id)).toEqual(['tokyo', 'ski']);
    expect(lists.albums.archived.map((a) => a.id)).toEqual(['birthday']);
    expect(lists.groups.current.map((a) => a.id)).toEqual(['bali']);
    expect(lists.groups.archived.map((a) => a.id)).toEqual(['flat']);
  });
});

describe('reorderWithin', () => {
  it("moves one tab's albums within the places they held, leaving the other tab's", () => {
    // a, c, e are albums; b, d are groups. The albums tab drags e to the top.
    expect(reorderWithin(['a', 'b', 'c', 'd', 'e'], ['e', 'a', 'c'])).toEqual([
      'e',
      'b',
      'a',
      'd',
      'c',
    ]);
    // The groups tab swaps its two.
    expect(reorderWithin(['a', 'b', 'c', 'd', 'e'], ['d', 'b'])).toEqual(['a', 'd', 'c', 'b', 'e']);
  });

  it('keeps the order when nothing moved', () => {
    expect(reorderWithin(['a', 'b'], ['a'])).toEqual(['a', 'b']);
  });
});

describe('mapStartAlbumId', () => {
  const placed = { latitude: 1, longitude: 2 };
  const archived = { archivedAt: '2026-11-30T00:00:00.000Z' };

  it('opens on the active album when it has a place', () => {
    expect(mapStartAlbumId([album('bali', placed), album('tokyo', placed)], 'tokyo')).toBe('tokyo');
  });

  it('else on the first placed album that is not archived', () => {
    expect(
      mapStartAlbumId(
        [album('old', { ...placed, ...archived }), album('bali', placed), album('tokyo', placed)],
        'nowhere',
      ),
    ).toBe('bali');
  });

  it('else on an archived one, and on none without a placed album', () => {
    expect(mapStartAlbumId([album('old', { ...placed, ...archived })], null)).toBe('old');
    expect(mapStartAlbumId([], null)).toBeNull();
  });
});
