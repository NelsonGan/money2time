import { createNativeStackSwipeHapticListeners } from '~/navigation/swipeBackHaptics';
import { triggerNavigationHaptic } from '~/services/haptics';

jest.mock('~/services/haptics', () => ({ triggerNavigationHaptic: jest.fn() }));

type ListenerCtx = {
  route: { key: string; name: string };
  navigation: { getState: () => { index: number; routes: { key: string }[] } };
};

function makeContext(routeKey: string, routeName: string, topKey = routeKey): ListenerCtx {
  return {
    route: { key: routeKey, name: routeName },
    navigation: {
      getState: () => ({ index: 0, routes: [{ key: topKey }] }),
    },
  };
}

function makeEvent(closing: boolean) {
  return { data: { closing } } as Parameters<
    ReturnType<ReturnType<typeof createNativeStackSwipeHapticListeners>>['transitionStart']
  >[0];
}

describe('createNativeStackSwipeHapticListeners', () => {
  beforeEach(() => jest.clearAllMocks());

  it('does nothing when the transition is not closing', () => {
    const listeners = createNativeStackSwipeHapticListeners()(makeContext('a', 'Main'));
    listeners.transitionStart(makeEvent(false));
    expect(triggerNavigationHaptic).not.toHaveBeenCalled();
  });

  it('skips routes named in skipRouteNames', () => {
    const listeners = createNativeStackSwipeHapticListeners({ skipRouteNames: ['Settings'] })(
      makeContext('a', 'Settings'),
    );
    listeners.transitionStart(makeEvent(true));
    expect(triggerNavigationHaptic).not.toHaveBeenCalled();
  });

  it('skips when shouldSuppress returns true', () => {
    const suppress = jest.fn(() => true);
    const listeners = createNativeStackSwipeHapticListeners({ shouldSuppress: suppress })(
      makeContext('a', 'Main'),
    );
    listeners.transitionStart(makeEvent(true));
    expect(suppress).toHaveBeenCalled();
    expect(triggerNavigationHaptic).not.toHaveBeenCalled();
  });

  it('skips when the route is not the top of the stack', () => {
    const listeners = createNativeStackSwipeHapticListeners()(makeContext('a', 'Main', 'b'));
    listeners.transitionStart(makeEvent(true));
    expect(triggerNavigationHaptic).not.toHaveBeenCalled();
  });

  it('plays once on a normal closing transition', () => {
    const listeners = createNativeStackSwipeHapticListeners()(makeContext('a', 'Main'));
    listeners.transitionStart(makeEvent(true));
    expect(triggerNavigationHaptic).toHaveBeenCalledTimes(1);
  });
});
