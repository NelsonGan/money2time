type Plurality = 'one' | 'few' | 'many' | 'other';

/** Which plural form of a string (`_one`, `_few`, `_many`, `_other`) a whole number takes. */
export function pluralityOf(count: number, locale: string): Plurality {
  const language = locale.split('-')[0];
  if (language === 'pl' || language === 'ru' || language === 'uk') {
    const lastDigit = count % 10;
    const lastTwoDigits = count % 100;
    if (
      (language === 'pl' && count === 1) ||
      (language !== 'pl' && lastDigit === 1 && lastTwoDigits !== 11)
    ) {
      return 'one';
    }
    if (lastDigit >= 2 && lastDigit <= 4 && (lastTwoDigits < 12 || lastTwoDigits > 14)) {
      return 'few';
    }
    return 'many';
  }
  return count === 1 ? 'one' : 'other';
}
