import {
  evenLines,
  faceOf,
  layOutPoster,
  signRuns,
  textEms,
} from '~/features/wrapped/lib/posterText';

describe('poster lettering', () => {
  it('uses the display font only when it has every letter', () => {
    expect(faceOf('RM1,992').display).toBe(true);
    expect(faceOf('Größter Monat').display).toBe(true);
    expect(faceOf('Рабочий год').display).toBe(true);
    expect(faceOf('Đến giờ tan ca').display).toBe(false);
    expect(faceOf('下班时间到').display).toBe(false);
    expect(faceOf('Food 🍜').display).toBe(false);
  });

  it('never sets a line wider than its measure', () => {
    for (const text of [
      'Food',
      'Time to clock out',
      'Rindfleischetikettierung',
      'Đến giờ tan ca',
    ]) {
      const { size, lines } = layOutPoster(text, { width: 350, max: 120, lines: 2 });
      expect(lines.length).toBeLessThanOrEqual(2);
      for (const line of lines) expect(textEms(line) * size).toBeLessThanOrEqual(350);
      expect(lines.join(' ')).toBe(text);
    }
  });

  it('shrinks one long word instead of cutting it', () => {
    const long = layOutPoster('A'.repeat(60), { width: 350, max: 120 });
    expect(long.lines).toEqual(['A'.repeat(60)]);
    expect(textEms(long.lines[0]) * long.size).toBeLessThanOrEqual(350);
    const longer = layOutPoster('W'.repeat(120), { width: 350, max: 120 });
    expect(textEms(longer.lines[0]) * longer.size).toBeLessThanOrEqual(350);
  });

  it('breaks Chinese between letters, but no line starts with a comma', () => {
    const { lines } = layOutPoster('到这天，你已经赚够了', { width: 200, max: 60, lines: 4 });
    expect(lines.length).toBeGreaterThan(1);
    expect(lines.join('')).toBe('到这天，你已经赚够了');
    for (const line of lines) expect(line).not.toMatch(/^[，。]/);
  });

  it('breaks where the translator marked a phrase, and drops the mark', () => {
    const { lines } = layOutPoster('下班\u200b时间到', { width: 170, max: 100, lines: 2 });
    expect(lines).toEqual(['下班', '时间到']);
  });

  it('leaves no word alone on the last line of small print', () => {
    const lines = evenLines('80 hours went to things that made you happy', 21).split('\n');
    expect(lines).toHaveLength(2);
    expect(lines[1].split(' ').length).toBeGreaterThan(2);
  });

  it('measures an emoji made of several characters as one', () => {
    expect(textEms('👨‍👩‍👧‍👦')).toBeCloseTo(textEms('🍜'));
    expect(textEms('👋🏽')).toBeCloseTo(textEms('🍜'));
    expect(textEms('☕️')).toBeCloseTo(textEms('🍜'));
  });

  it('keeps the lettering of an amount whose currency sign the font lacks', () => {
    for (const amount of ['₱29,289', '₹1,20,000', '₩3,400,000', '฿500', '12 ₫']) {
      expect(faceOf(amount).display).toBe(true);
    }
    expect(signRuns('₱29')).toEqual([
      { text: '₱', sign: true },
      { text: '29', sign: false },
    ]);
    expect(faceOf('₱').display).toBe(false);
  });

  it('survives an empty label', () => {
    expect(layOutPoster('', { width: 100, max: 40 }).lines).toEqual(['']);
  });

  it("sets everything in the phone's font when the lettering could not be loaded", () => {
    jest.isolateModules(() => {
      const poster = jest.requireActual<typeof import('~/features/wrapped/lib/posterText')>(
        '~/features/wrapped/lib/posterText',
      );
      const lettered = poster.layOutPoster('RM29,289', { width: 350, max: 150 });
      poster.setWithoutDisplayFont();
      const plain = poster.layOutPoster('RM29,289', { width: 350, max: 150 });
      expect(plain.face.display).toBe(false);
      expect(plain.size).toBeLessThan(lettered.size);
      expect(poster.textEms('RM29,289') * plain.size).toBeLessThanOrEqual(350);
    });
    expect(faceOf('RM29,289').display).toBe(true);
  });
});
