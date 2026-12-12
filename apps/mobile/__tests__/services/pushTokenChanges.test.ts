import { onPushTokenChange } from '~/services/notifications.shared';

/**
 * Every push token fetch makes expo-notifications report the token again, and
 * the app fetches one in answer to a change: a repeat taken for a change
 * fetched about four times a second for as long as the app was open.
 */
describe('onPushTokenChange', () => {
  it('answers a different token only', () => {
    const onChange = jest.fn();
    const report = onPushTokenChange(onChange);
    // The first token seen: the app's own fetch when it opened.
    report('token-a');
    report('token-a');
    report('token-a');
    expect(onChange).not.toHaveBeenCalled();
    // The OS handed out a new one.
    report('token-b');
    expect(onChange).toHaveBeenCalledTimes(1);
    // The fetch that answered it reports token-b again.
    report('token-b');
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
