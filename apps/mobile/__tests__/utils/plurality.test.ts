import { pluralityOf } from '~/utils/plurality';

describe('pluralityOf', () => {
  it.each([
    ['ru', 1, 'one'],
    ['ru', 1991, 'one'],
    ['ru', 11, 'many'],
    ['ru', 1992, 'few'],
    ['ru', 12, 'many'],
    ['ru', 637, 'many'],
    ['uk', 583, 'few'],
    ['pl', 21, 'many'],
    ['pl', 1, 'one'],
    ['pl', 24, 'few'],
    ['pl', 114, 'many'],
    ['en', 1, 'one'],
    ['en', 1992, 'other'],
    ['ja', 5, 'other'],
  ])('%s %i is %s', (locale, count, form) => {
    expect(pluralityOf(count, locale)).toBe(form);
  });
});
