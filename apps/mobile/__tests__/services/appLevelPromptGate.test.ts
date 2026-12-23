let mockAppState = 'active';
let mockKeyboardVisible = false;
jest.mock('react-native', () => ({
  AppState: {
    get currentState() {
      return mockAppState;
    },
  },
  Keyboard: { isVisible: () => mockKeyboardVisible },
}));

import {
  isScreenFreeForAppLevelPrompt,
  noteDeepLinkNavigation,
  resetAppLevelPromptGate,
} from '~/services/appLevelPromptGate';
import {
  markPromptVisible,
  resetGlobalPromptCoordinator,
} from '~/services/globalPromptCoordinator';
import {
  isAnyOverlayOpen,
  OVERLAY_CLOSE_SETTLE_MS,
  reportOverlayClosed,
  reportOverlayOpen,
  resetOverlayPresence,
  subscribeOverlayClosed,
  withReportedOverlay,
} from '~/services/overlayPresence';

const NOW = 1_000_000;

beforeEach(() => {
  jest.useFakeTimers();
  mockAppState = 'active';
  mockKeyboardVisible = false;
  resetAppLevelPromptGate();
  resetGlobalPromptCoordinator();
  resetOverlayPresence();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('overlayPresence', () => {
  it('counts an overlay until its dismiss has had time to finish', () => {
    const sheet = Symbol('sheet');
    reportOverlayOpen(sheet);
    expect(isAnyOverlayOpen()).toBe(true);
    reportOverlayClosed(sheet);
    jest.advanceTimersByTime(OVERLAY_CLOSE_SETTLE_MS - 1);
    expect(isAnyOverlayOpen()).toBe(true);
    jest.advanceTimersByTime(1);
    expect(isAnyOverlayOpen()).toBe(false);
  });

  it('keeps an overlay that opened again while it was closing', () => {
    const sheet = Symbol('sheet');
    reportOverlayOpen(sheet);
    reportOverlayClosed(sheet);
    reportOverlayOpen(sheet);
    jest.advanceTimersByTime(OVERLAY_CLOSE_SETTLE_MS * 2);
    expect(isAnyOverlayOpen()).toBe(true);
  });

  it('tells a waiting prompt once the overlay no longer counts', () => {
    const seen: boolean[] = [];
    const stop = subscribeOverlayClosed(() => seen.push(isAnyOverlayOpen()));
    const sheet = Symbol('sheet');
    reportOverlayOpen(sheet);
    reportOverlayClosed(sheet);
    expect(seen).toEqual([]);
    jest.advanceTimersByTime(OVERLAY_CLOSE_SETTLE_MS);
    expect(seen).toEqual([false]);
    stop();
    reportOverlayOpen(sheet);
    reportOverlayClosed(sheet);
    jest.advanceTimersByTime(OVERLAY_CLOSE_SETTLE_MS);
    expect(seen).toEqual([false]);
  });

  it('counts each overlay on its own', () => {
    const camera = Symbol('camera');
    const picker = Symbol('picker');
    reportOverlayOpen(camera);
    reportOverlayOpen(picker);
    reportOverlayClosed(picker);
    jest.advanceTimersByTime(OVERLAY_CLOSE_SETTLE_MS);
    expect(isAnyOverlayOpen()).toBe(true);
  });
});

describe('withReportedOverlay', () => {
  it('counts a system sheet until it is dismissed, also when it fails', async () => {
    let dismiss: (value: string) => void = () => undefined;
    const picked = withReportedOverlay(
      () =>
        new Promise<string>((resolve) => {
          dismiss = resolve;
        }),
    );
    expect(isAnyOverlayOpen()).toBe(true);
    dismiss('photo');
    await expect(picked).resolves.toBe('photo');
    jest.advanceTimersByTime(OVERLAY_CLOSE_SETTLE_MS);
    expect(isAnyOverlayOpen()).toBe(false);

    await expect(
      withReportedOverlay(() => Promise.reject(new Error('share failed'))),
    ).rejects.toThrow('share failed');
    jest.advanceTimersByTime(OVERLAY_CLOSE_SETTLE_MS);
    expect(isAnyOverlayOpen()).toBe(false);
  });
});

describe('isScreenFreeForAppLevelPrompt', () => {
  it('is free over a bare Main shell in the foreground', () => {
    expect(isScreenFreeForAppLevelPrompt(NOW)).toBe(true);
  });

  it('waits for the app to be in front', () => {
    mockAppState = 'background';
    expect(isScreenFreeForAppLevelPrompt(NOW)).toBe(false);
  });

  it('never pushes over the receipt camera, + sheet or voice capture a Back Tap opened', () => {
    reportOverlayOpen(Symbol('camera'));
    expect(isScreenFreeForAppLevelPrompt(NOW)).toBe(false);
  });

  it('never pushes while the keyboard is up', () => {
    mockKeyboardVisible = true;
    expect(isScreenFreeForAppLevelPrompt(NOW)).toBe(false);
  });

  it('yields to another app-level prompt', () => {
    markPromptVisible('reviewPrePrompt');
    expect(isScreenFreeForAppLevelPrompt(NOW)).toBe(false);
  });

  it('holds off while a widget or Back Tap link is still navigating', () => {
    noteDeepLinkNavigation(NOW);
    expect(isScreenFreeForAppLevelPrompt(NOW + OVERLAY_CLOSE_SETTLE_MS - 1)).toBe(false);
    expect(isScreenFreeForAppLevelPrompt(NOW + OVERLAY_CLOSE_SETTLE_MS)).toBe(true);
  });

  it('does not hold the prompt when the clock moved back after a link', () => {
    noteDeepLinkNavigation(NOW);
    expect(isScreenFreeForAppLevelPrompt(NOW - 60 * 60 * 1000)).toBe(true);
  });
});
