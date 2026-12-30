import { itemsSortOf, sortItems } from '~/features/items/lib/itemOrder';

const item = (id: string, purchaseDate: string, sortOrder: number) => ({
  id,
  purchaseDate,
  sortOrder,
});

describe('itemsSortOf', () => {
  it('is by date until the items are dragged', () => {
    expect(itemsSortOf(null, [])).toBe('date');
    expect(itemsSortOf(null, [item('b', '2026-01-01', -2), item('a', '2026-02-01', -1)])).toBe(
      'date',
    );
  });

  it('keeps an order made by dragging, with a newer item on top of it', () => {
    expect(itemsSortOf(null, [item('new', '2026-01-01', -1), item('a', '2026-02-01', 0)])).toBe(
      'custom',
    );
  });

  it('is what the user picked, dragged or not', () => {
    expect(itemsSortOf('date', [item('a', '2026-01-01', 0)])).toBe('date');
    expect(itemsSortOf('custom', [item('a', '2026-01-01', -1)])).toBe('custom');
  });
});

describe('sortItems', () => {
  const stored = [
    item('old', '2024-03-01', 0),
    item('tie1', '2026-05-01', 1),
    item('new', '2026-11-01', 2),
    item('tie2', '2026-05-01', 3),
  ];
  const ids = (sort: 'date' | 'custom') => sortItems(stored, sort).map(({ id }) => id);

  it('lists the newest purchase first, and one day in the dragged order', () => {
    expect(ids('date')).toEqual(['new', 'tie1', 'tie2', 'old']);
  });

  it('leaves the custom order as it is stored', () => {
    expect(ids('custom')).toEqual(['old', 'tie1', 'new', 'tie2']);
  });
});
