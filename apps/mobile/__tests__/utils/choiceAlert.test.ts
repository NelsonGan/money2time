import { choiceAlertButtons } from '~/utils/choiceAlert';

describe('choiceAlertButtons', () => {
  const cancel = { text: 'Cancel', style: 'cancel' as const };
  const choices = (count: number) =>
    Array.from({ length: count }, (_, index) => ({ text: `Choice ${index + 1}` }));

  it('ends with Cancel on iOS, however many choices there are', () => {
    expect(choiceAlertButtons('ios', choices(3), cancel)).toEqual([...choices(3), cancel]);
    expect(choiceAlertButtons('ios', choices(2), cancel)).toEqual([...choices(2), cancel]);
  });

  it('keeps Cancel on Android while it fits in three buttons', () => {
    expect(choiceAlertButtons('android', choices(2), cancel)).toEqual([...choices(2), cancel]);
  });

  it('leaves Cancel out on Android where it would be a fourth button that never shows', () => {
    // Android's alert drops every button after the third, so the receipt
    // prompt (camera, library, file) kept no way to cancel.
    expect(choiceAlertButtons('android', choices(3), cancel)).toEqual(choices(3));
  });
});
