// PostHog 01a1886b: on Android the load-time icon sync can run while no
// activity is in front. expo-alternate-app-icons then reports the default icon
// (`getAppIconName()` is null without an activity) and `setAlternateAppIcon`
// rejects with a NullPointerException from its `currentActivity!!`. The sync
// must wait for the foreground and try again instead of reporting it.
//
// PostHog 01a185ab: iOS refuses the change unless the app is in front, so a
// background launch rejected with "The operation was cancelled." That waits for
// the foreground too.

const mockPlatform = { OS: 'android' };
const mockAppState = { currentState: 'active' };
const mockGetAppIconName = jest.fn<string | null, []>();
const mockSetAlternateAppIcon = jest.fn<Promise<string | null>, [string | null]>();
type ChangeListener = (state: string) => void;
const mockListeners = new Set<ChangeListener>();
const mockAddEventListener = jest.fn((_type: string, listener: ChangeListener) => {
  mockListeners.add(listener);
  return { remove: () => mockListeners.delete(listener) };
});

jest.mock('react-native', () => ({
  Platform: mockPlatform,
  AppState: {
    addEventListener: mockAddEventListener,
    get currentState() {
      return mockAppState.currentState;
    },
  },
}));
jest.mock('expo-alternate-app-icons', () => ({
  supportsAlternateIcons: true,
  getAppIconName: () => mockGetAppIconName(),
  setAlternateAppIcon: (name: string | null) => mockSetAlternateAppIcon(name),
}));

import { startAppIconSync } from '~/services/appIcon.native';

const noActivityError = new Error(
  "Call to function 'ExpoAlternateAppIcons.setAlternateAppIcon' has been rejected.\n" +
    '→ Caused by: java.lang.NullPointerException',
);

const flush = () => new Promise((resolve) => setImmediate(resolve));
const emitAppState = (state: string) => {
  for (const listener of [...mockListeners]) listener(state);
};

describe('startAppIconSync', () => {
  beforeEach(() => {
    mockPlatform.OS = 'android';
    mockAppState.currentState = 'active';
    mockGetAppIconName.mockReset();
    mockSetAlternateAppIcon.mockReset();
    mockAddEventListener.mockClear();
    mockListeners.clear();
  });

  it('holds an Android sync that ran with no activity until the app is in front', async () => {
    // No activity: the module reads "default" although Purse is live.
    mockGetAppIconName.mockReturnValue(null);
    mockSetAlternateAppIcon.mockRejectedValueOnce(noActivityError);
    const onError = jest.fn();

    startAppIconSync('purse', onError);
    await flush();

    expect(mockSetAlternateAppIcon).toHaveBeenCalledWith('Purse');
    expect(onError).not.toHaveBeenCalled();
    expect(mockListeners.size).toBe(1);

    // Going to the background is not the moment to retry.
    emitAppState('background');
    await flush();
    expect(mockSetAlternateAppIcon).toHaveBeenCalledTimes(1);

    // In front, through the Purse alias: already in step, nothing to change.
    mockGetAppIconName.mockReturnValue('Purse');
    emitAppState('active');
    await flush();

    expect(mockSetAlternateAppIcon).toHaveBeenCalledTimes(1);
    expect(onError).not.toHaveBeenCalled();
    expect(mockListeners.size).toBe(0);
  });

  it('still carries out a real repair once the app is in front', async () => {
    mockGetAppIconName.mockReturnValue(null);
    mockSetAlternateAppIcon.mockRejectedValueOnce(noActivityError).mockResolvedValueOnce('Purse');
    const onError = jest.fn();

    startAppIconSync('purse', onError);
    await flush();
    emitAppState('active');
    await flush();

    expect(mockSetAlternateAppIcon).toHaveBeenCalledTimes(2);
    expect(onError).not.toHaveBeenCalled();
  });

  it('reports an Android failure that repeats with the app in front', async () => {
    mockGetAppIconName.mockReturnValue(null);
    const stillFailing = new Error('still failing');
    mockSetAlternateAppIcon
      .mockRejectedValueOnce(noActivityError)
      .mockRejectedValueOnce(stillFailing);
    const onError = jest.fn();

    startAppIconSync('purse', onError);
    await flush();
    emitAppState('active');
    await flush();

    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError).toHaveBeenCalledWith(stillFailing);
    expect(mockListeners.size).toBe(0);
  });

  it('drops the pending retry when the effect is cleaned up', async () => {
    mockGetAppIconName.mockReturnValue(null);
    mockSetAlternateAppIcon.mockRejectedValueOnce(noActivityError);
    const onError = jest.fn();

    const stop = startAppIconSync('purse', onError);
    await flush();
    stop();
    emitAppState('active');
    await flush();

    expect(mockSetAlternateAppIcon).toHaveBeenCalledTimes(1);
    expect(mockListeners.size).toBe(0);
    expect(onError).not.toHaveBeenCalled();
  });

  it('does not retry if cleanup runs earlier in the same active event dispatch', async () => {
    mockGetAppIconName.mockReturnValue(null);
    mockSetAlternateAppIcon.mockRejectedValueOnce(noActivityError);
    const onError = jest.fn();

    let stop: () => void = () => {};
    mockListeners.add((state) => {
      if (state === 'active') stop();
    });
    stop = startAppIconSync('purse', onError);
    await flush();

    emitAppState('active');
    await flush();

    expect(mockSetAlternateAppIcon).toHaveBeenCalledTimes(1);
    expect(onError).not.toHaveBeenCalled();
  });

  it('does nothing when the launcher already shows the chosen icon', async () => {
    mockGetAppIconName.mockReturnValue('Purse');
    const onError = jest.fn();

    startAppIconSync('purse', onError);
    await flush();

    expect(mockSetAlternateAppIcon).not.toHaveBeenCalled();
    expect(mockListeners.size).toBe(0);
    expect(onError).not.toHaveBeenCalled();
  });

  it('reports any other Android failure at once, without waiting', async () => {
    mockGetAppIconName.mockReturnValue(null);
    const missingAlias = new Error(
      'Component class com.nelsongan.money2time.MainActivityPurse does not exist',
    );
    mockSetAlternateAppIcon.mockRejectedValueOnce(missingAlias);
    const onError = jest.fn();

    startAppIconSync('purse', onError);
    await flush();

    expect(onError).toHaveBeenCalledWith(missingAlias);
    expect(mockListeners.size).toBe(0);
    emitAppState('active');
    await flush();
    expect(mockSetAlternateAppIcon).toHaveBeenCalledTimes(1);
  });

  it('retries at once when the app came to the front while the first try was failing', async () => {
    mockGetAppIconName.mockReturnValue(null);
    let rejectFirstTry: (error: Error) => void = () => {};
    mockSetAlternateAppIcon.mockImplementationOnce(
      () => new Promise((_resolve, reject) => (rejectFirstTry = reject)),
    );
    const onError = jest.fn();

    startAppIconSync('purse', onError);
    await flush();
    // The new activity resumes before the rejection reaches JS.
    mockGetAppIconName.mockReturnValue('Purse');
    emitAppState('active');
    rejectFirstTry(noActivityError);
    await flush();

    expect(mockSetAlternateAppIcon).toHaveBeenCalledTimes(1);
    expect(mockGetAppIconName).toHaveBeenCalledTimes(2);
    expect(mockListeners.size).toBe(0);
    expect(onError).not.toHaveBeenCalled();
  });

  it('keeps waiting when the app came to the front and left again during the first try', async () => {
    mockGetAppIconName.mockReturnValue(null);
    let rejectFirstTry: (error: Error) => void = () => {};
    mockSetAlternateAppIcon
      .mockImplementationOnce(() => new Promise((_resolve, reject) => (rejectFirstTry = reject)))
      .mockResolvedValue('Purse');
    const onError = jest.fn();

    startAppIconSync('purse', onError);
    await flush();
    emitAppState('active');
    emitAppState('background');
    rejectFirstTry(noActivityError);
    await flush();

    // No retry in the background, where it would fail the same way.
    expect(mockSetAlternateAppIcon).toHaveBeenCalledTimes(1);
    expect(mockListeners.size).toBe(1);

    emitAppState('active');
    await flush();
    expect(mockSetAlternateAppIcon).toHaveBeenCalledTimes(2);
    expect(onError).not.toHaveBeenCalled();
  });

  it('still reports a real fault that lands after cleanup, and drops a no-activity one', async () => {
    mockGetAppIconName.mockReturnValue(null);
    const rejecters: ((error: Error) => void)[] = [];
    mockSetAlternateAppIcon.mockImplementation(
      () => new Promise((_resolve, reject) => rejecters.push(reject)),
    );
    const onError = jest.fn();

    const stopFirst = startAppIconSync('purse', onError);
    const stopSecond = startAppIconSync('purse', onError);
    await flush();
    stopFirst();
    stopSecond();
    const missingAlias = new Error('Component class MainActivityPurse does not exist');
    rejecters[0](missingAlias);
    rejecters[1](noActivityError);
    await flush();
    emitAppState('active');
    await flush();

    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError).toHaveBeenCalledWith(missingAlias);
    expect(mockSetAlternateAppIcon).toHaveBeenCalledTimes(2);
    expect(mockListeners.size).toBe(0);
  });

  it('retries only once, on the first time the app comes to the front', async () => {
    mockGetAppIconName.mockReturnValue(null);
    mockSetAlternateAppIcon.mockRejectedValueOnce(noActivityError).mockResolvedValue('Purse');
    const onError = jest.fn();

    startAppIconSync('purse', onError);
    await flush();
    emitAppState('active');
    await flush();
    emitAppState('background');
    emitAppState('active');
    await flush();

    expect(mockSetAlternateAppIcon).toHaveBeenCalledTimes(2);
    expect(onError).not.toHaveBeenCalled();
  });

  it('reports an iOS failure at once when the app was in front throughout', async () => {
    mockPlatform.OS = 'ios';
    mockGetAppIconName.mockReturnValue(null);
    const refused = new Error('refused');
    mockSetAlternateAppIcon.mockRejectedValueOnce(refused);
    const onError = jest.fn();

    startAppIconSync('purse', onError);
    await flush();

    expect(onError).toHaveBeenCalledWith(refused);
    expect(mockListeners.size).toBe(0);
  });

  it('holds an iOS sync refused in the background until the app is in front', async () => {
    mockPlatform.OS = 'ios';
    // Launched in the background (the auto-backup task), home screen out of step.
    mockAppState.currentState = 'background';
    mockGetAppIconName.mockReturnValue(null);
    mockSetAlternateAppIcon
      .mockRejectedValueOnce(new Error('The operation was cancelled.'))
      .mockResolvedValueOnce('Purse');
    const onError = jest.fn();

    startAppIconSync('purse', onError);
    await flush();

    expect(onError).not.toHaveBeenCalled();
    expect(mockListeners.size).toBe(1);

    mockAppState.currentState = 'active';
    emitAppState('active');
    await flush();

    expect(mockSetAlternateAppIcon).toHaveBeenCalledTimes(2);
    expect(onError).not.toHaveBeenCalled();
    expect(mockListeners.size).toBe(0);
  });

  it('holds an iOS sync that was refused after the app left the front', async () => {
    mockPlatform.OS = 'ios';
    mockGetAppIconName.mockReturnValue(null);
    let rejectFirstTry: (error: Error) => void = () => {};
    mockSetAlternateAppIcon.mockImplementationOnce(
      () => new Promise((_resolve, reject) => (rejectFirstTry = reject)),
    );
    const onError = jest.fn();

    startAppIconSync('purse', onError);
    await flush();
    mockAppState.currentState = 'inactive';
    emitAppState('inactive');
    rejectFirstTry(new Error('The operation was cancelled.'));
    await flush();

    expect(onError).not.toHaveBeenCalled();
    expect(mockListeners.size).toBe(1);

    mockSetAlternateAppIcon.mockResolvedValueOnce('Purse');
    mockAppState.currentState = 'active';
    emitAppState('active');
    await flush();

    expect(mockSetAlternateAppIcon).toHaveBeenCalledTimes(2);
    expect(onError).not.toHaveBeenCalled();
    expect(mockListeners.size).toBe(0);
  });

  it('retries an iOS sync refused while the app was away and back before the answer', async () => {
    mockPlatform.OS = 'ios';
    mockGetAppIconName.mockReturnValue(null);
    let rejectFirstTry: (error: Error) => void = () => {};
    mockSetAlternateAppIcon
      .mockImplementationOnce(() => new Promise((_resolve, reject) => (rejectFirstTry = reject)))
      .mockResolvedValueOnce('Purse');
    const onError = jest.fn();

    startAppIconSync('purse', onError);
    await flush();
    // Started in front, left, and came back before iOS answered the first try.
    mockAppState.currentState = 'background';
    emitAppState('background');
    mockAppState.currentState = 'active';
    emitAppState('active');
    rejectFirstTry(new Error('The operation was cancelled.'));
    await flush();

    expect(onError).not.toHaveBeenCalled();
    expect(mockSetAlternateAppIcon).toHaveBeenCalledTimes(2);
    expect(mockListeners.size).toBe(0);
  });

  it('reports an iOS failure that repeats with the app in front', async () => {
    mockPlatform.OS = 'ios';
    mockAppState.currentState = 'background';
    mockGetAppIconName.mockReturnValue(null);
    const stillFailing = new Error('still failing');
    mockSetAlternateAppIcon
      .mockRejectedValueOnce(new Error('The operation was cancelled.'))
      .mockRejectedValueOnce(stillFailing);
    const onError = jest.fn();

    startAppIconSync('purse', onError);
    await flush();
    mockAppState.currentState = 'active';
    emitAppState('active');
    await flush();

    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError).toHaveBeenCalledWith(stillFailing);
    expect(mockListeners.size).toBe(0);
  });
});
