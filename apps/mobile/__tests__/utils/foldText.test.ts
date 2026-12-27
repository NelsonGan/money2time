import { foldText } from '~/utils/foldText';

it('forgets case, accents and letters of their own', () => {
  expect(foldText('México')).toBe('mexico');
  expect(foldText('  ÖSTERREICH,  Łódź ')).toBe('osterreich lodz');
  expect(foldText('Đài Loan')).toBe('dai loan');
});

it('keeps the vowels of Thai and Hindi', () => {
  expect(foldText('ไทย')).toBe('ไทย');
  expect(foldText('भारत')).toBe('भारत');
});
