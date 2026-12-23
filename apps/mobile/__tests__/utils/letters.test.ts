import { splitLetters } from '~/utils/letters';

describe('splitLetters', () => {
  it('takes plain text apart', () => {
    expect(splitLetters('Bahasa')).toEqual(['B', 'a', 'h', 'a', 's', 'a']);
    expect(splitLetters('日本語')).toEqual(['日', '本', '語']);
    expect(splitLetters('')).toEqual([]);
  });

  it('keeps an accent written as its own character on its letter', () => {
    expect(splitLetters('Hạ')).toEqual(['H', 'ạ']);
    expect(splitLetters('Ha\u0323')).toEqual(['H', 'a\u0323']);
  });

  it('keeps Thai vowel signs and tone marks on their consonant', () => {
    expect(splitLetters('สวัสดี')).toEqual(['ส', 'วั', 'ส', 'ดี']);
    expect(splitLetters('น้ำคำ')).toEqual(['น้ำ', 'คำ']);
  });

  it('keeps a Hindi conjunct whole', () => {
    expect(splitLetters('नमस्ते')).toEqual(['न', 'म', 'स्ते']);
    expect(splitLetters('मुद्रा')).toEqual(['मु', 'द्रा']);
  });

  it('does not pull a space into the letter before it', () => {
    expect(splitLetters('महान् देश')).toEqual(['म', 'हा', 'न्', ' ', 'दे', 'श']);
  });
});
