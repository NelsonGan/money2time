import { markInvitedToRecap, resetRecapInvite, wasInvitedToRecap } from '~/services/recapInvite';

const mockStored = new Map<string, string>();
let mockFull = false;

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async (key: string) => mockStored.get(key) ?? null),
    setItem: jest.fn(async (key: string, value: string) => {
      if (mockFull) throw new Error('disk full');
      mockStored.set(key, value);
    }),
  },
}));

describe('the recap invitation', () => {
  beforeEach(() => {
    mockStored.clear();
    mockFull = false;
    resetRecapInvite();
  });

  it('is offered once a year', async () => {
    expect(await wasInvitedToRecap('user', 2026)).toBe(false);
    await markInvitedToRecap('user', 2026);
    expect(await wasInvitedToRecap('user', 2026)).toBe(true);
    expect(await wasInvitedToRecap('user', 2027)).toBe(false);
  });

  it('is remembered after the app restarts, for that person only', async () => {
    await markInvitedToRecap('user', 2026);
    resetRecapInvite();
    expect(await wasInvitedToRecap('user', 2026)).toBe(true);
    expect(await wasInvitedToRecap('someone-else', 2026)).toBe(false);
  });

  it('is not repeated in a session that cannot save', async () => {
    mockFull = true;
    await markInvitedToRecap('user', 2026);
    expect(await wasInvitedToRecap('user', 2026)).toBe(true);
  });
});
