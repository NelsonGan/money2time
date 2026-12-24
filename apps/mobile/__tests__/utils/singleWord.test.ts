import { isSingleWord } from '~/utils/singleWord';

describe('isSingleWord', () => {
  it('is a word that would break in the middle', () => {
    expect(isSingleWord('Benachrichtigungen')).toBe(true);
    expect(isSingleWord('Multi currency')).toBe(false);
  });

  it('is not a label in a script that breaks anywhere', () => {
    expect(isSingleWord('サブスクリプションを管理')).toBe(false);
    expect(isSingleWord('การแจ้งเตือน')).toBe(false);
  });
});
