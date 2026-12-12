const mockStorage = new Map<string, string>();
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async (key: string) => mockStorage.get(key) ?? null),
    setItem: jest.fn(async (key: string, value: string) => {
      mockStorage.set(key, value);
    }),
    removeItem: jest.fn(async (key: string) => {
      mockStorage.delete(key);
    }),
  },
}));
jest.mock('~/services/requestSigning', () => ({
  ...jest.requireActual('~/services/requestSigning'),
  signingHeaders: () => ({}),
}));

// Live Earnings sends what changed, not the same body on every app switch.

// Each `load()` resets the module registry, which also clears jest.fn call
// records here, so requests are recorded by hand.
const requested: string[] = [];
let nextOk: boolean[] = [];
const fetchMock = async (url: string) => {
  requested.push(url.replace('https://le.test', ''));
  return { ok: nextOk.shift() ?? true, status: 200 };
};
const originalFetch = global.fetch;
const originalUrl = process.env.EXPO_PUBLIC_MONEY2TIME_WORKERS_LIVE_EARNINGS;

const session = { startedAt: 1_000, endsAt: 9_000_000, hourlyRate: 30 };
const schedule = {
  pushToStartToken: 'start-token',
  timeZone: 'Asia/Kuala_Lumpur',
  days: [1, 2, 3, 4, 5],
  hour: 9,
  minute: 0,
  durationMinutes: 480,
  hourlyRate: 30,
  currencySymbol: 'RM',
  titleText: 'Earning',
  rateText: 'RM30/h',
  endsText: 'Ends 17:00',
  totalText: 'Total',
  refreshText: 'Refresh',
  zeroText: 'RM0.00',
  alertTitle: 'Shift started',
  alertBody: 'Tracking',
  accentLightHex: 1,
  accentDarkHex: 2,
};

function load() {
  jest.resetModules();
  return jest.requireActual<typeof import('~/services/liveEarningsPush')>(
    '~/services/liveEarningsPush',
  );
}

const paths = () => requested;

beforeEach(() => {
  mockStorage.clear();
  requested.length = 0;
  nextOk = [];
  global.fetch = fetchMock as unknown as typeof fetch;
  process.env.EXPO_PUBLIC_MONEY2TIME_WORKERS_LIVE_EARNINGS = 'https://le.test';
  Object.assign(global, { __DEV__: false });
});
afterAll(() => {
  global.fetch = originalFetch;
  process.env.EXPO_PUBLIC_MONEY2TIME_WORKERS_LIVE_EARNINGS = originalUrl;
});

describe('live earnings registrations', () => {
  it('registers a running session once, and again when it changes', async () => {
    const push = load();
    const args = { appUserId: 'm2t_a', pushToken: 'tok', session, currencySymbol: 'RM' };
    await push.registerLiveEarningsPush(args);
    await push.registerLiveEarningsPush(args);
    expect(paths()).toEqual(['/live-earnings/register']);
    await push.registerLiveEarningsPush({ ...args, session: { ...session, hourlyRate: 31 } });
    expect(paths()).toEqual(['/live-earnings/register', '/live-earnings/register']);
  });

  it('retries a register the Worker did not accept', async () => {
    const push = load();
    const args = { appUserId: 'm2t_a', pushToken: 'tok', session, currencySymbol: 'RM' };
    nextOk = [false];
    await push.registerLiveEarningsPush(args);
    await push.registerLiveEarningsPush(args);
    expect(paths()).toHaveLength(2);
  });

  it('registers again after an unregister', async () => {
    const push = load();
    const args = { appUserId: 'm2t_a', pushToken: 'tok', session, currencySymbol: 'RM' };
    await push.registerLiveEarningsPush(args);
    await push.unregisterLiveEarningsPush('m2t_a');
    await push.registerLiveEarningsPush(args);
    expect(paths()).toEqual([
      '/live-earnings/register',
      '/live-earnings/unregister',
      '/live-earnings/register',
    ]);
  });

  it('arms an unchanged schedule once a day across launches', async () => {
    await load().registerLiveEarningsSchedule('m2t_a', schedule);
    await load().registerLiveEarningsSchedule('m2t_a', schedule);
    expect(paths()).toEqual(['/live-earnings/schedule']);

    await load().registerLiveEarningsSchedule('m2t_a', { ...schedule, hour: 10 });
    expect(paths()).toHaveLength(2);

    const sent = JSON.parse(mockStorage.get('m2t.live_earnings.schedule_sent')!);
    mockStorage.set(
      'm2t.live_earnings.schedule_sent',
      JSON.stringify({ ...sent, at: sent.at - 25 * 60 * 60 * 1000 }),
    );
    await load().registerLiveEarningsSchedule('m2t_a', { ...schedule, hour: 10 });
    expect(paths()).toHaveLength(3);
  });

  it('does not let a schedule send that finishes after a clear count as sent', async () => {
    const push = load();
    let release!: () => void;
    let held = false;
    global.fetch = (async (url: string) => {
      requested.push(url.replace('https://le.test', ''));
      if (url.endsWith('/live-earnings/schedule') && !held) {
        held = true;
        await new Promise<void>((resolve) => (release = resolve));
      }
      return { ok: true, status: 200 };
    }) as unknown as typeof fetch;
    const arming = push.registerLiveEarningsSchedule('m2t_a', schedule);
    await new Promise((resolve) => setImmediate(resolve));
    await push.unregisterLiveEarningsSchedule('m2t_a');
    release();
    await arming;
    await push.registerLiveEarningsSchedule('m2t_a', schedule);
    expect(paths()).toEqual([
      '/live-earnings/schedule',
      '/live-earnings/schedule/clear',
      '/live-earnings/schedule',
    ]);
  });

  it('does not send a schedule that a clear overtook before it was sent', async () => {
    const push = load();
    const arming = push.registerLiveEarningsSchedule('m2t_a', schedule);
    const clearing = push.unregisterLiveEarningsSchedule('m2t_a');
    await Promise.all([arming, clearing]);
    expect(paths()).not.toContain('/live-earnings/schedule');
    await push.registerLiveEarningsSchedule('m2t_a', schedule);
    expect(paths().filter((path) => path === '/live-earnings/schedule')).toHaveLength(1);
  });

  it('arms again after the schedule was cleared', async () => {
    await load().registerLiveEarningsSchedule('m2t_a', schedule);
    await load().unregisterLiveEarningsSchedule('m2t_a');
    await load().registerLiveEarningsSchedule('m2t_a', schedule);
    expect(paths()).toEqual([
      '/live-earnings/schedule',
      '/live-earnings/schedule/clear',
      '/live-earnings/schedule',
    ]);
  });
});
