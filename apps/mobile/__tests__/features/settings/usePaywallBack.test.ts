import { usePaywallBack } from '~/features/settings/hooks/usePaywallBack';

const mockEffects: (() => (() => void) | undefined)[] = [];
jest.mock('react', () => ({
  useRef: (initial: unknown) => ({ current: initial }),
  useEffect: (effect: () => (() => void) | undefined) => mockEffects.push(effect),
}));

const mockHandlers = new Set<() => boolean>();
jest.mock('react-native', () => ({
  BackHandler: {
    addEventListener: (_event: string, handler: () => boolean) => {
      mockHandlers.add(handler);
      return { remove: () => mockHandlers.delete(handler) };
    },
  },
}));

function useMounted(onBack: (() => void) | undefined, busy: { current: boolean }) {
  mockEffects.length = 0;
  usePaywallBack(onBack, busy);
  const cleanups = mockEffects.map((effect) => effect());
  return () => cleanups.forEach((cleanup) => cleanup?.());
}
const pressBack = () => [...mockHandlers].some((handler) => handler());

afterEach(() => mockHandlers.clear());

it('goes back, but stays put while a purchase or restore is under way', () => {
  const onBack = jest.fn();
  const busy = { current: true };
  const unmount = useMounted(onBack, busy);
  // Taken either way, so Back never leaves the app from here.
  expect(pressBack()).toBe(true);
  expect(onBack).not.toHaveBeenCalled();
  busy.current = false;
  expect(pressBack()).toBe(true);
  expect(onBack).toHaveBeenCalledTimes(1);
  unmount();
  expect(pressBack()).toBe(false);
});

it('leaves Back to the navigator on a page a route holds', () => {
  useMounted(undefined, { current: false });
  expect(pressBack()).toBe(false);
});
