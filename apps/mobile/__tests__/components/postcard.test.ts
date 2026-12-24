import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { placeForCurrency, placeForLocale, placeNameKey } from '~/components/postcard/places';
import { type PlaceId, POSTCARD_SCENES } from '~/components/postcard/scenes.generated';
import { ALL_CURRENCIES, MAJOR_CURRENCIES } from '~/constants/appDefaults';
import en from '~/lib/i18n/locales/en';

import { SUPPORTED_LOCALES } from '../../lib/i18n';

jest.mock('expo-localization', () => ({
  getLocales: jest.fn(() => [{ languageTag: 'en-US', languageCode: 'en', regionCode: 'US' }]),
}));

const PLACES = Object.keys(POSTCARD_SCENES) as PlaceId[];
const pictures = join(__dirname, '../../assets/postcards');

describe('where a postcard comes from', () => {
  it('has a place of its own for every language', () => {
    const lost = SUPPORTED_LOCALES.filter((locale) => placeForLocale(locale, null) === 'anywhere');
    expect(lost).toEqual([]);
  });

  it('has a place of its own for every currency onboarding offers', () => {
    const lost = MAJOR_CURRENCIES.map(({ code }) => code).filter(
      (code) => placeForCurrency(code, 'en', null) === 'anywhere',
    );
    expect(lost).toEqual([]);
  });

  it('shows no country in particular for the rest', () => {
    expect(placeForCurrency('ISK', 'en', 'IS')).toBe('anywhere');
    expect(placeNameKey('anywhere')).toBeNull();
    for (const { code } of ALL_CURRENCIES) {
      expect(PLACES).toContain(placeForCurrency(code, 'en', null));
    }
  });

  it.each([
    ['pt', null, 'rio-de-janeiro'],
    ['pt', 'BR', 'rio-de-janeiro'],
    ['pt', 'PT', 'lisbon'],
    ['es', 'ES', 'la-mancha'],
    ['es', 'MX', 'mexico-city'],
    ['en', 'US', 'kuala-lumpur'],
    ['en', null, 'kuala-lumpur'],
    ['ms', 'MY', 'kuala-lumpur'],
    ['en', 'MY', 'kuala-lumpur'],
    ['en', 'GB', 'london'],
    ['zh', 'CN', 'george-town'],
    ['zh', null, 'george-town'],
    ['zh', 'MY', 'george-town'],
    ['zh', 'SG', 'singapore'],
    ['zh', 'TW', 'taipei'],
    ['zh-Hant', 'TW', 'taipei'],
    ['zh-Hant', 'HK', 'hong-kong'],
    ['zh-Hant', 'MO', 'macau'],
    ['zh-Hant', 'SG', 'singapore'],
    ['zh-Hant', 'CN', 'george-town'],
    ['zh-Hant', 'MY', 'george-town'],
    ['zh-Hant', null, 'george-town'],
    ['fr', 'CA', 'banff'],
    ['ru', 'RU', 'saint-petersburg'],
    ['ru', 'UA', 'kyiv'],
  ])('sends %s on a phone set to %s to %s', (locale, region, place) => {
    expect(placeForLocale(locale, region)).toBe(place);
  });

  it('finds the euro at home: the phone first, then the language, then Paris', () => {
    expect(placeForCurrency('EUR', 'en', 'DE')).toBe('berlin');
    expect(placeForCurrency('EUR', 'it', 'MY')).toBe('rome');
    // The app's Portuguese is Brazil's, which does not pay in euros.
    expect(placeForCurrency('EUR', 'pt', 'BR')).toBe('paris');
    expect(placeForCurrency('EUR', 'pt', 'PT')).toBe('lisbon');
    expect(placeForCurrency('EUR', 'ms', 'MY')).toBe('paris');
  });
});

describe('the pictures', () => {
  it.each(['day', 'night'])('has the chick by %s', (mode) => {
    expect(existsSync(join(pictures, `chick-${mode}.webp`))).toBe(true);
  });

  it.each(PLACES)('%s is there by day and by night, and has a name', (place) => {
    expect(existsSync(join(pictures, `${place}-day.webp`))).toBe(true);
    expect(existsSync(join(pictures, `${place}-night.webp`))).toBe(true);
    const key = placeNameKey(place);
    if (key) {
      expect(en.postcard.places).toHaveProperty(key.replace('postcard.places.', ''));
    }
  });

  it.each(PLACES)('%s keeps every piece inside its picture, and has something moving', (place) => {
    const { size, pieces, petal } = POSTCARD_SCENES[place];
    for (const piece of pieces) {
      expect(piece.ax + piece.w).toBeLessThanOrEqual(size[0]);
      expect(piece.ay + piece.h).toBeLessThanOrEqual(size[1]);
    }
    expect(petal.ax + petal.size).toBeLessThanOrEqual(size[0]);
    expect(petal.ay + petal.size).toBeLessThanOrEqual(size[1]);
    expect(pieces.map(({ kind }) => kind)).toEqual(expect.arrayContaining(['back', 'ride']));
  });

  // The pieces of a place are keyed by where they stand.
  it.each(PLACES)('%s has no two pieces of a kind on the same spot', (place) => {
    const keys = POSTCARD_SCENES[place].pieces.map(({ kind, x, y }) => `${kind}-${x}-${y}`);
    expect(new Set(keys).size).toBe(keys.length);
  });
});
