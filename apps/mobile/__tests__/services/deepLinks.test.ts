import { sharedAlbumFor } from '~/features/cloudSync/services/sharedLedgerStore';
import { setAppLocked } from '~/features/settings/lib/appLockState';
import { LIVE_EARNINGS_MIN_HOURS } from '~/features/widgets/lib/liveEarnings';
import { getActiveLedgerId } from '~/lib/db/ledgerScope';
import { requestRunAddAction } from '~/services/addActionNavigation';
import { requestOpenAlbumsTab } from '~/services/albumsNavigation';
import { trackEvent } from '~/services/analytics';
import { handleMoney2TimeDeepLink } from '~/services/deepLinks';
import { requestFocusInsight } from '~/services/insightsNavigation';
import { requestOpenLedger } from '~/services/ledgerNavigation';
import { consumePendingLiveEarningsStart } from '~/services/liveEarningsNavigation';
import { consumeMoneyPageRequest } from '~/services/moneyNavigation';
import { requestReviewZoom } from '~/services/reviewNavigation';
import { requestOpenSettingsScreen } from '~/services/settingsNavigation';
import { requestOpenTab } from '~/services/tabNavigation';

jest.mock('react-native', () => ({
  Linking: { addEventListener: jest.fn(), getInitialURL: jest.fn() },
  Keyboard: { dismiss: jest.fn() },
}));

jest.mock('~/utils/interactions', () => ({
  runAfterInteractions: (cb: () => void) => {
    cb();
    return { cancel: jest.fn() };
  },
}));

jest.mock('~/services/analytics', () => ({
  AnalyticsEvents: {
    WIDGET_OPENED: 'widget_opened',
    BACK_TAP_TRIGGERED: 'back_tap_triggered',
    GROUP_NOTIFICATION_OPENED: 'group_notification_opened',
  },
  trackEvent: jest.fn(),
}));

jest.mock('~/features/cloudSync/services/sharedLedgerStore', () => ({
  sharedAlbumFor: jest.fn(() => null),
}));

jest.mock('~/lib/db/ledgerScope', () => ({
  DEFAULT_LEDGER_ID: 'default',
  getActiveLedgerId: jest.fn(() => 'default'),
}));

jest.mock('~/services/albumsNavigation', () => ({ requestOpenAlbumsTab: jest.fn() }));

jest.mock('~/services/ledgerNavigation', () => ({ requestOpenLedger: jest.fn() }));

jest.mock('~/services/addActionNavigation', () => ({
  requestRunAddAction: jest.fn(),
}));

jest.mock('~/services/tabNavigation', () => ({
  requestOpenTab: jest.fn(),
}));

jest.mock('~/services/settingsNavigation', () => ({
  requestOpenSettingsScreen: jest.fn(),
}));

jest.mock('~/services/insightsNavigation', () => ({
  requestFocusInsight: jest.fn(),
}));

jest.mock('~/services/reviewNavigation', () => ({
  requestReviewZoom: jest.fn(),
  // The real module narrows the zoom param; keep that behaviour so a bad value
  // is still rejected rather than waved through by the mock.
  parseReviewZoomParam: (value: string | undefined) =>
    value === 'week' || value === 'month' || value === 'year' ? value : null,
}));

function makeNavigationRef(modalOpen = false) {
  // Mimics the root stack: just [Main] at rest, or [Main, AddTransaction] when a
  // modal (e.g. the quick-entry sheet) is already open from a prior widget tap.
  const routes = modalOpen
    ? [
        { name: 'Main', key: 'main-1' },
        { name: 'AddTransaction', key: 'add-1' },
      ]
    : [{ name: 'Main', key: 'main-1' }];
  return {
    navigate: jest.fn(),
    reset: jest.fn(),
    canGoBack: jest.fn(() => modalOpen),
    getRootState: jest.fn(() => ({ index: routes.length - 1, routes })),
  } as never;
}

function resetMock(ref: unknown) {
  return (ref as { reset: jest.Mock }).reset;
}

describe('handleMoney2TimeDeepLink', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('Back Tap (money2time://add)', () => {
    // The action waits for `whenAppUnlocked()`, which resolves on a later tick.
    const settle = () => new Promise((resolve) => setImmediate(resolve));

    it('runs the configured entry action', async () => {
      for (const action of ['quick', 'full', 'scan', 'voice', 'split', 'splitScan']) {
        jest.clearAllMocks();
        const handled = handleMoney2TimeDeepLink(
          `money2time://add?action=${action}`,
          makeNavigationRef(),
        );
        expect(handled).toBe(true);
        await settle();
        expect(requestRunAddAction).toHaveBeenCalledWith(action);
      }
    });

    it('falls back to quick entry rather than no-opping on a missing or unknown action', async () => {
      // A Back Tap that silently does nothing reads as a broken feature.
      for (const url of ['money2time://add', 'money2time://add?action=bogus']) {
        jest.clearAllMocks();
        expect(handleMoney2TimeDeepLink(url, makeNavigationRef())).toBe(true);
        await settle();
        expect(requestRunAddAction).toHaveBeenCalledWith('quick');
      }
    });

    it('starts nothing behind the app lock until the person unlocks', async () => {
      // Any app can open this URL, and voice starts the microphone at once.
      setAppLocked(true);
      try {
        handleMoney2TimeDeepLink('money2time://add?action=voice', makeNavigationRef());
        await settle();
        expect(requestRunAddAction).not.toHaveBeenCalled();
        setAppLocked(false);
        await settle();
        expect(requestRunAddAction).toHaveBeenCalledWith('voice');
      } finally {
        setAppLocked(false);
      }
    });

    it('runs only the latest Back Tap made while locked', async () => {
      setAppLocked(true);
      try {
        handleMoney2TimeDeepLink('money2time://add?action=voice', makeNavigationRef());
        handleMoney2TimeDeepLink('money2time://add?action=scan', makeNavigationRef());
        setAppLocked(false);
        await settle();
        expect(requestRunAddAction).toHaveBeenCalledTimes(1);
        expect(requestRunAddAction).toHaveBeenCalledWith('scan');
      } finally {
        setAppLocked(false);
      }
    });

    it('drops a Back Tap when the unlock comes much later', async () => {
      const now = jest.spyOn(Date, 'now').mockReturnValue(1_000_000);
      setAppLocked(true);
      try {
        handleMoney2TimeDeepLink('money2time://add?action=voice', makeNavigationRef());
        now.mockReturnValue(1_000_000 + 61_000);
        setAppLocked(false);
        await settle();
        expect(requestRunAddAction).not.toHaveBeenCalled();
      } finally {
        setAppLocked(false);
        now.mockRestore();
      }
    });

    it('resets to a clean root before running the action', () => {
      // Mirrors the widget behaviour: a modal left open from a previous tap
      // must not stack another entry sheet on top.
      const ref = makeNavigationRef(true);
      handleMoney2TimeDeepLink('money2time://add?action=quick', ref);
      expect(resetMock(ref)).toHaveBeenCalledWith({
        index: 0,
        routes: [{ name: 'Main', key: 'main-1', params: undefined }],
      });
    });
  });

  it('opens the insights tab for the weekly-expense widget', () => {
    const ref = makeNavigationRef();
    const handled = handleMoney2TimeDeepLink('money2time://insights', ref);
    expect(handled).toBe(true);
    expect(requestOpenTab).toHaveBeenCalledWith('insights');
  });

  it('opens the calendar tab for the calendar widget', () => {
    const ref = makeNavigationRef();
    const handled = handleMoney2TimeDeepLink('money2time://calendar', ref);
    expect(handled).toBe(true);
    expect(requestOpenTab).toHaveBeenCalledWith('calendar');
  });

  it('opens Tax Relief in the Accounts tab for its reminder', () => {
    expect(handleMoney2TimeDeepLink('money2time://tax-relief', makeNavigationRef())).toBe(true);
    expect(requestOpenTab).toHaveBeenCalledWith('accounts');
    expect(consumeMoneyPageRequest()).toBe('taxRelief');
  });

  it('focuses the savings-rate insight for the savings widget', () => {
    const ref = makeNavigationRef();
    const handled = handleMoney2TimeDeepLink('money2time://insights?focus=savings_rate', ref);
    expect(handled).toBe(true);
    expect(requestOpenTab).toHaveBeenCalledWith('insights');
    expect(requestFocusInsight).toHaveBeenCalledWith('savings_rate');
  });

  // The weekly / monthly review reminders deep-link here when tapped.
  it('opens the review insight at the zoom the reminder recapped', () => {
    for (const zoom of ['week', 'month', 'year']) {
      jest.clearAllMocks();
      const ref = makeNavigationRef();
      const handled = handleMoney2TimeDeepLink(
        `money2time://insights?focus=review&zoom=${zoom}`,
        ref,
      );
      expect(handled).toBe(true);
      expect(requestOpenTab).toHaveBeenCalledWith('insights');
      expect(requestFocusInsight).toHaveBeenCalledWith('review');
      expect(requestReviewZoom).toHaveBeenCalledWith(zoom);
    }
  });

  it('still opens review when the reminder carries no zoom', () => {
    const ref = makeNavigationRef();
    handleMoney2TimeDeepLink('money2time://insights?focus=review', ref);
    expect(requestFocusInsight).toHaveBeenCalledWith('review');
    expect(requestReviewZoom).not.toHaveBeenCalled();
  });

  it('ignores a zoom it does not recognise', () => {
    const ref = makeNavigationRef();
    handleMoney2TimeDeepLink('money2time://insights?focus=review&zoom=decade', ref);
    expect(requestFocusInsight).toHaveBeenCalledWith('review');
    expect(requestReviewZoom).not.toHaveBeenCalled();
  });

  it('does not request a zoom for a non-review insight', () => {
    const ref = makeNavigationRef();
    handleMoney2TimeDeepLink('money2time://insights?focus=savings_rate&zoom=week', ref);
    expect(requestReviewZoom).not.toHaveBeenCalled();
  });

  it('opens Budget in the Accounts tab, also from a link to its old Insights page', () => {
    for (const url of ['money2time://budget', 'money2time://insights?focus=budget']) {
      jest.clearAllMocks();
      handleMoney2TimeDeepLink(url, makeNavigationRef());
      expect(consumeMoneyPageRequest()).toBe('budget');
      expect(requestOpenTab).toHaveBeenCalledWith('accounts');
      expect(requestFocusInsight).not.toHaveBeenCalled();
    }
  });

  it('opens insights without focusing when no focus param is present', () => {
    const ref = makeNavigationRef();
    handleMoney2TimeDeepLink('money2time://insights', ref);
    expect(requestOpenTab).toHaveBeenCalledWith('insights');
    expect(requestFocusInsight).not.toHaveBeenCalled();
  });

  it('resets the stack to Main before switching tabs when a modal is open', () => {
    const ref = makeNavigationRef(true);
    handleMoney2TimeDeepLink('money2time://calendar', ref);
    expect(resetMock(ref)).toHaveBeenCalledWith({
      index: 0,
      routes: [{ name: 'Main', key: 'main-1', params: undefined }],
    });
  });

  it('opens Pro management from the trial reminder', () => {
    const ref = makeNavigationRef(true);
    expect(handleMoney2TimeDeepLink('money2time://pro-management', ref)).toBe(true);
    expect(resetMock(ref)).toHaveBeenCalledWith({
      index: 0,
      routes: [{ name: 'Main', key: 'main-1', params: undefined }],
    });
    expect(requestOpenTab).toHaveBeenCalledWith('settings');
    expect(requestOpenSettingsScreen).toHaveBeenCalledWith('ProManagement');
  });

  it('still routes quick-add and pro deep links', () => {
    const ref = makeNavigationRef();
    expect(handleMoney2TimeDeepLink('money2time://quick-add?type=income', ref)).toBe(true);
    expect(handleMoney2TimeDeepLink('money2time://pro?source=widget_x', ref)).toBe(true);
    expect(requestOpenTab).not.toHaveBeenCalled();
  });

  it('replaces an open modal with a single fresh quick-add modal', () => {
    const ref = makeNavigationRef(true);
    handleMoney2TimeDeepLink('money2time://quick-add?type=expense', ref);
    // Exactly [Main, AddTransaction] — the prior modal is dropped, not stacked.
    expect(resetMock(ref)).toHaveBeenCalledWith({
      index: 1,
      routes: [
        { name: 'Main', key: 'main-1', params: undefined },
        { name: 'AddTransaction', params: { initialValues: { type: 'expense' } } },
      ],
    });
  });

  it('returns false for unknown actions', () => {
    const ref = makeNavigationRef();
    expect(handleMoney2TimeDeepLink('money2time://open', ref)).toBe(false);
  });

  describe('a group notification (money2time://group/<id>)', () => {
    const resetTo = (ref: unknown) => resetMock(ref).mock.calls[0]?.[0]?.routes;

    it("opens the group's page", () => {
      (sharedAlbumFor as jest.Mock).mockReturnValueOnce({ ledgerId: 'album-1', kind: 'album' });
      const ref = makeNavigationRef(true);
      expect(handleMoney2TimeDeepLink('money2time://group/album-1', ref)).toBe(true);
      expect(resetTo(ref)).toEqual([
        { name: 'Main', key: 'main-1', params: undefined },
        { name: 'AlbumDetail', params: { albumId: 'album-1' } },
      ]);
      expect(requestOpenLedger).not.toHaveBeenCalled();
      expect(trackEvent).toHaveBeenCalledWith('group_notification_opened', { known: true });
    });

    it('opens the main ledger first when another one is open', () => {
      (sharedAlbumFor as jest.Mock).mockReturnValueOnce({ ledgerId: 'album-1', kind: 'album' });
      (getActiveLedgerId as jest.Mock).mockReturnValueOnce('work');
      handleMoney2TimeDeepLink('money2time://group/album-1', makeNavigationRef());
      expect(requestOpenLedger).toHaveBeenCalledWith('default');
    });

    it("opens the Groups tab for a group this phone doesn't have", () => {
      const ref = makeNavigationRef();
      expect(handleMoney2TimeDeepLink('money2time://group/gone-1', ref)).toBe(true);
      expect(resetTo(ref)).toEqual([{ name: 'Main', key: 'main-1', params: undefined }]);
      expect(requestOpenAlbumsTab).toHaveBeenCalledWith('groups');
      expect(trackEvent).toHaveBeenCalledWith('group_notification_opened', { known: false });
    });

    it('refuses a missing or malformed id', () => {
      expect(handleMoney2TimeDeepLink('money2time://group', makeNavigationRef())).toBe(false);
      expect(handleMoney2TimeDeepLink('money2time://group/a%20b', makeNavigationRef())).toBe(false);
      expect(requestOpenAlbumsTab).not.toHaveBeenCalled();
    });
  });

  describe('live-earnings', () => {
    // The bridge is real here, not mocked: the pending start is the whole
    // contract between the reminder tap and the screen.
    afterEach(() => consumePendingLiveEarningsStart());

    it('opens the screen and leaves a pending start', () => {
      const ref = makeNavigationRef();
      expect(handleMoney2TimeDeepLink('money2time://live-earnings?start=1&hours=6', ref)).toBe(
        true,
      );
      expect(resetMock(ref)).toHaveBeenCalledWith({
        index: 1,
        routes: [
          { name: 'Main', key: 'main-1', params: undefined },
          { name: 'SettingsLiveEarnings', params: undefined },
        ],
      });
      expect(consumePendingLiveEarningsStart()).toEqual({ hours: 6 });
    });

    it('clamps an out-of-range duration to the 24-hour maximum', () => {
      handleMoney2TimeDeepLink('money2time://live-earnings?start=1&hours=99', makeNavigationRef());
      expect(consumePendingLiveEarningsStart()).toEqual({ hours: 24 });
    });

    it('preserves a scheduled duration over 8 hours with minute precision', () => {
      handleMoney2TimeDeepLink(
        'money2time://live-earnings?start=1&hours=12.5',
        makeNavigationRef(),
      );
      expect(consumePendingLiveEarningsStart()).toEqual({ hours: 12.5 });
    });

    it('falls back to the minimum when the duration is missing or junk', () => {
      handleMoney2TimeDeepLink('money2time://live-earnings?start=1', makeNavigationRef());
      expect(consumePendingLiveEarningsStart()).toEqual({ hours: LIVE_EARNINGS_MIN_HOURS });
    });

    it('opens the screen without starting anything when start is absent', () => {
      const ref = makeNavigationRef();
      expect(handleMoney2TimeDeepLink('money2time://live-earnings', ref)).toBe(true);
      expect(consumePendingLiveEarningsStart()).toBeNull();
    });

    it('a plain open clears a start left pending by an earlier tap', () => {
      handleMoney2TimeDeepLink('money2time://live-earnings?start=1&hours=4', makeNavigationRef());
      handleMoney2TimeDeepLink('money2time://live-earnings', makeNavigationRef());
      expect(consumePendingLiveEarningsStart()).toBeNull();
    });

    it('hands the pending start over exactly once', () => {
      handleMoney2TimeDeepLink('money2time://live-earnings?start=1&hours=3', makeNavigationRef());
      expect(consumePendingLiveEarningsStart()).toEqual({ hours: 3 });
      expect(consumePendingLiveEarningsStart()).toBeNull();
    });
  });
});
