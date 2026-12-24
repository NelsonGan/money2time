import { distinctPersonColors } from '~/features/albums/lib/insightPeople';
import { debtPartyKey } from '~/features/transactions/lib/debtParty';
import { AVATAR_COLORS, avatarColor } from '~/features/transactions/lib/personAvatar';

describe('distinctPersonColors', () => {
  it('gives the user the theme colour and moves someone whose colour sits close to it', () => {
    // Two names hashing to the same avatar colour, and one in the theme's rose.
    const names = ['Aisha', 'Ben', 'Chloe', 'Dan', 'Eve', 'Farid', 'Gita', 'Hana'];
    const rose = names.find((name) => avatarColor(debtPartyKey(name)) === '#B94A78');
    const people = [
      { key: 'self', name: 'Me', isSelf: true },
      ...names.map((name) => ({ key: name, name, isSelf: false })),
    ];
    const colors = distinctPersonColors(people, '#B1525F');
    expect(colors.get('self')).toBe('#B1525F');
    expect(rose).toBeDefined();
    expect(colors.get(rose!)).not.toBe('#B94A78');
    // The dark theme's lighter pink, too.
    expect(distinctPersonColors(people, '#DF8693').get(rose!)).not.toBe('#B94A78');
    const others = names.map((name) => colors.get(name));
    // While the palette lasts, no two people share a line colour.
    const distinctCount = new Set(others.slice(0, 4)).size;
    expect(distinctCount).toBe(4);
    expect(others.every((color) => color === '#B1525F' || AVATAR_COLORS.includes(color!))).toBe(
      true,
    );
  });
});
