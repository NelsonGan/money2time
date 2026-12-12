jest.mock('react-native', () => ({ Platform: { OS: 'ios' } }));

import {
  FLOATING_NAV_HEIGHT,
  getFabWidth,
  getFloatingNavBottomGap,
  getFloatingNavReservedInset,
  getSideRailFootGap,
} from '~/components/navigation/floatingNav';

describe('getFloatingNavReservedInset', () => {
  it('clears the floating bottom bar by default', () => {
    expect(getFloatingNavReservedInset(34)).toBe(
      getFloatingNavBottomGap(34) + FLOATING_NAV_HEIGHT + 10,
    );
    expect(getFloatingNavReservedInset(34, 'bottom')).toBe(getFloatingNavReservedInset(34));
  });

  it('clears only the home indicator beside the side rail', () => {
    expect(getFloatingNavReservedInset(34, 'side')).toBe(getSideRailFootGap(34) + 10);
    expect(getFloatingNavReservedInset(34, 'side')).toBeLessThan(getFloatingNavReservedInset(34));
  });

  it('keeps the rail foot off the bottom edge without a home indicator', () => {
    expect(getSideRailFootGap(0)).toBe(12);
  });
});

describe('getFabWidth', () => {
  it('uses the same compact width for short labels and expands for either translation', () => {
    expect(getFabWidth(402, 'Ask', 'Add')).toBe(96);
    expect(getFabWidth(402, 'Fragen', 'Hinzufügen')).toBe(120);
    expect(getFabWidth(402, 'Preguntar', 'Añadir')).toBe(120);
  });

  it('reserves enough space between both pills for Today on narrow screens', () => {
    for (const width of [320, 360, 375]) {
      const pill = getFabWidth(width, 'Demander', 'Ajouter');
      expect(width - 2 * (pill + 20 + 12)).toBeGreaterThanOrEqual(64);
    }
  });
});
