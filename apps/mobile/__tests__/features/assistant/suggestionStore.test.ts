// The phone's copy of the suggested questions: shown from AsyncStorage at
// once, checked with the Worker at most every 15 minutes, kept when the
// Worker cannot be reached.
const storage = new Map<string, string>();
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async (key: string) => storage.get(key) ?? null),
    setItem: jest.fn(async (key: string, value: string) => void storage.set(key, value)),
  },
}));

const fetchSuggestionCatalog = jest.fn();
jest.mock('~/features/assistant/services/suggestionsApi', () => ({
  fetchSuggestionCatalog: (...args: unknown[]) => fetchSuggestionCatalog(...args),
}));
jest.mock('~/features/assistant/services/assistantApi', () => ({
  isAssistantAvailable: () => true,
}));

type Store = typeof import('~/features/assistant/lib/suggestionStore');

const catalog = (version: string, locale = 'en') => ({
  version,
  locale,
  questions: { month_total: `${locale} ${version}` },
  pages: { calendar: [{ q: 'month_total' }] },
});

let store: Store;
let now = 1_000_000;
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

beforeEach(() => {
  storage.clear();
  fetchSuggestionCatalog.mockReset();
  jest.spyOn(Date, 'now').mockImplementation(() => now);
  jest.isolateModules(() => {
    store = require('~/features/assistant/lib/suggestionStore');
  });
});

afterEach(() => jest.restoreAllMocks());

it('fetches once, then waits 15 minutes before checking with the version it has', async () => {
  fetchSuggestionCatalog.mockResolvedValueOnce(catalog('v1'));
  store.refreshSuggestions('en');
  await settle();
  expect(store.heldCatalog('en')?.version).toBe('v1');
  expect(JSON.parse(storage.get('money2time.assistant.suggestions')!).catalog.version).toBe('v1');

  now += 10 * 60 * 1000;
  store.refreshSuggestions('en');
  await settle();
  expect(fetchSuggestionCatalog).toHaveBeenCalledTimes(1);

  now += 6 * 60 * 1000;
  fetchSuggestionCatalog.mockResolvedValueOnce('current');
  store.refreshSuggestions('en');
  await settle();
  expect(fetchSuggestionCatalog).toHaveBeenLastCalledWith('en', 'v1');
  expect(store.heldCatalog('en')?.version).toBe('v1');
});

it("shows the stored copy at once and keeps it when the Worker can't be reached", async () => {
  storage.set(
    'money2time.assistant.suggestions',
    JSON.stringify({ locale: 'en', checkedAt: now - 60 * 60 * 1000, catalog: catalog('v1') }),
  );
  fetchSuggestionCatalog.mockResolvedValueOnce(null);
  store.refreshSuggestions('en');
  await settle();
  expect(fetchSuggestionCatalog).toHaveBeenCalledWith('en', 'v1');
  expect(store.heldCatalog('en')?.version).toBe('v1');
  // A failed check is not repeated within the minute.
  store.refreshSuggestions('en');
  await settle();
  expect(fetchSuggestionCatalog).toHaveBeenCalledTimes(1);
});

it('checks a stored copy dated ahead of the clock (the clock was set back)', async () => {
  storage.set(
    'money2time.assistant.suggestions',
    JSON.stringify({ locale: 'en', checkedAt: now + 24 * 60 * 60 * 1000, catalog: catalog('v1') }),
  );
  fetchSuggestionCatalog.mockResolvedValueOnce('current');
  store.refreshSuggestions('en');
  await settle();
  expect(fetchSuggestionCatalog).toHaveBeenCalledWith('en', 'v1');
  expect(store.heldCatalog('en')?.version).toBe('v1');
});

it('drops a slower answer for the language the app has left', async () => {
  let answerEnglish: (value: unknown) => void = () => {};
  fetchSuggestionCatalog
    .mockImplementationOnce(() => new Promise((resolve) => (answerEnglish = resolve)))
    .mockResolvedValueOnce(catalog('v1', 'ms'));
  store.refreshSuggestions('en');
  await settle();
  store.refreshSuggestions('ms');
  await settle();
  answerEnglish(catalog('v1', 'en'));
  await settle();
  expect(store.heldCatalog('ms')?.questions.month_total).toBe('ms v1');
  expect(store.heldCatalog('en')).toBeNull();
});
