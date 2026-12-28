import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  markWrappedOpened,
  openedWrappedYear,
  resetWrappedOpened,
  subscribeWrappedOpened,
} from '~/services/wrappedOpened';

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: { getItem: jest.fn(), setItem: jest.fn() },
}));

const getItem = jest.mocked(AsyncStorage.getItem);
const setItem = jest.mocked(AsyncStorage.setItem);
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

beforeEach(() => {
  resetWrappedOpened();
  getItem.mockReset().mockResolvedValue(null);
  setItem.mockReset().mockResolvedValue(undefined);
});

it('says nothing until the phone has answered, and asks it once', async () => {
  const changed = jest.fn();
  const stop = subscribeWrappedOpened(changed);
  expect(openedWrappedYear('a')).toBeUndefined();
  expect(openedWrappedYear('a')).toBeUndefined();
  await settle();
  expect(openedWrappedYear('a')).toBe(0);
  expect(getItem).toHaveBeenCalledTimes(1);
  expect(changed).toHaveBeenCalledTimes(1);
  stop();
});

it('remembers an opening for that person and that year', async () => {
  markWrappedOpened('a', 2026);
  expect(openedWrappedYear('a')).toBe(2026);
  expect(setItem).toHaveBeenCalledWith('money2time.wrapped.openedYear:a', '2026');
  resetWrappedOpened();
  getItem.mockImplementation(async (key) => (key.endsWith(':a') ? '2026' : null));
  openedWrappedYear('a');
  openedWrappedYear('b');
  await settle();
  expect(openedWrappedYear('a')).toBe(2026);
  expect(openedWrappedYear('b')).toBe(0);
});

it('keeps an opening that came while the phone was still answering', async () => {
  openedWrappedYear('a');
  markWrappedOpened('a', 2026);
  await settle();
  expect(openedWrappedYear('a')).toBe(2026);
});

it('stands out again when the phone cannot say', async () => {
  getItem.mockRejectedValue(new Error('storage'));
  openedWrappedYear('a');
  await settle();
  expect(openedWrappedYear('a')).toBe(0);
});
