import type { NavigationContainerRefWithCurrent } from '@react-navigation/native';
import { Keyboard, Linking, NativeModules } from 'react-native';

import { sharedAlbumFor } from '~/features/cloudSync/services/sharedLedgerStore';
import { whenAppUnlocked } from '~/features/settings/lib/appLockState';
import { selectTaxProfile } from '~/features/taxRelief/lib/selectedProfile';
import { getTutorial } from '~/features/tutorials/content/tutorials';
import { clampSessionHours } from '~/features/widgets/lib/liveEarnings';
import { DEFAULT_LEDGER_ID, getActiveLedgerId } from '~/lib/db/ledgerScope';
import type { RootStackParamList } from '~/navigation/rootStack';
import { requestRunAddAction } from '~/services/addActionNavigation';
import { requestOpenAlbumsTab } from '~/services/albumsNavigation';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { noteDeepLinkNavigation } from '~/services/appLevelPromptGate';
import { requestFocusInsight } from '~/services/insightsNavigation';
import { requestOpenLedger } from '~/services/ledgerNavigation';
import {
  clearPendingLiveEarningsStart,
  requestStartLiveEarnings,
} from '~/services/liveEarningsNavigation';
import { openMoneyPageFromWidget, requestOpenMoneyPage } from '~/services/moneyNavigation';
import { parseReviewZoomParam, requestReviewZoom } from '~/services/reviewNavigation';
import { requestOpenSettingsScreen } from '~/services/settingsNavigation';
import { requestOpenTab } from '~/services/tabNavigation';
import { ADD_BUTTON_ACTIONS, type AddButtonAction } from '~/types';
import { runAfterInteractions } from '~/utils/interactions';

type RootNavigationRef = NavigationContainerRefWithCurrent<RootStackParamList>;

let handledInitialUrl: string | null = null;
/** Counts the links handled, so that an entry can tell a later one has come. */
let latestLink = 0;

interface NativeWidgetLinks {
  takeWaitingLink?: () => Promise<string | null>;
}
const nativeWidgets = NativeModules.Money2TimeWidget as NativeWidgetLinks | undefined;

interface ParsedDeepLink {
  action: string;
  /** Path segments after the action, e.g. `['albums']` for `tutorial/albums`. */
  rest: string[];
  params: Record<string, string>;
}

// React Native's global `URL` does not reliably expose `searchParams`, so we
// parse the deep link by hand instead of depending on it. Handles both
// `money2time://action?query` and `money2time:action?query` shapes.
function parseMoney2TimeUrl(url: string): ParsedDeepLink | null {
  if (typeof url !== 'string' || url.length === 0) return null;

  const schemeSplit = url.indexOf('://');
  let remainder: string;
  if (schemeSplit >= 0) {
    remainder = url.slice(schemeSplit + 3);
  } else {
    const colon = url.indexOf(':');
    if (colon < 0) return null;
    remainder = url.slice(colon + 1);
  }

  const [pathPart, queryPart = ''] = remainder.split('?');
  const segments = pathPart.replace(/^\/+/, '').replace(/\/+$/, '').split('/').filter(Boolean);
  const action = segments[0];
  if (!action) return null;
  const rest = segments.slice(1);

  const params: Record<string, string> = {};
  for (const pair of queryPart.split('&')) {
    if (!pair) continue;
    const eq = pair.indexOf('=');
    const rawKey = eq >= 0 ? pair.slice(0, eq) : pair;
    const rawValue = eq >= 0 ? pair.slice(eq + 1) : '';
    try {
      params[decodeURIComponent(rawKey)] = decodeURIComponent(rawValue);
    } catch {
      params[rawKey] = rawValue;
    }
  }

  return { action, rest, params };
}

function normalizeQuickEntryType(value: string | undefined) {
  return value === 'income' || value === 'expense' ? value : null;
}

function normalizeBackTapAction(value: string | undefined): AddButtonAction | null {
  return ADD_BUTTON_ACTIONS.includes(value as AddButtonAction) ? (value as AddButtonAction) : null;
}

export function handleMoney2TimeDeepLink(url: string, navigationRef: RootNavigationRef): boolean {
  const parsed = parseMoney2TimeUrl(url);
  if (!parsed) return false;
  // The latest link wins over an entry still waiting for the app lock.
  latestLink += 1;
  const link = latestLink;

  if (parsed.action === 'quick-add') {
    const type = normalizeQuickEntryType(parsed.params.type);
    if (!type) return false;

    // A category tile on the Quick Add widget names its category. One deleted
    // since the widget was drawn is simply not found, and none is chosen.
    const categoryId = parsed.params.category;
    noteDeepLinkNavigation();
    // The entry sheet raises the keyboard, which would come up over the app lock.
    runAfterInteractions(() => {
      runWhenUnlocked(link, () => {
        runDeepLinkNavigation(navigationRef, {
          name: 'AddTransaction',
          params: { initialValues: categoryId ? { type, categoryId } : { type } },
        });
      });
    });
    trackWidgetOpened(parsed, {
      widget: 'quick_add',
      type,
      ...(categoryId ? { focus: 'category' } : {}),
    });
    return true;
  }

  // `money2time://add?action=quick|full|scan|voice` — the iOS Back Tap
  // shortcut. The intent reads the user's configured action from the App Group
  // catalog and puts it here; an unknown or missing action falls back to quick
  // entry rather than doing nothing, since a gesture that silently no-ops reads
  // as broken.
  if (parsed.action === 'add') {
    const action = normalizeBackTapAction(parsed.params.action) ?? 'quick';
    // Any app or page can open this URL, and voice and scan start the
    // microphone or camera at once, so nothing runs behind the app lock.
    runDeepLinkNavigation(navigationRef, null, () => {
      runWhenUnlocked(link, () => {
        // The sheet, camera or voice capture reports itself a render later.
        noteDeepLinkNavigation();
        requestRunAddAction(action);
      });
    });
    // The Ways to Add widget opens the same link, naming itself.
    if (parsed.params.from) trackWidgetOpened(parsed, { widget: 'add', type: action });
    else void trackEvent(AnalyticsEvents.BACK_TAP_TRIGGERED, { action });
    return true;
  }

  // Budget was an Insights page (`insights?focus=budget`) before it moved to the
  // Accounts tab.
  if (
    parsed.action === 'budget' ||
    (parsed.action === 'insights' && parsed.params.focus === 'budget')
  ) {
    runDeepLinkNavigation(navigationRef, null, () => openMoneyPageFromWidget('budget'));
    trackWidgetOpened(parsed, { widget: 'budget' });
    return true;
  }

  // `money2time://recurring` — the Upcoming Bills widget.
  if (parsed.action === 'recurring') {
    runDeepLinkNavigation(navigationRef, null, () => openMoneyPageFromWidget('recurring'));
    trackWidgetOpened(parsed, { widget: 'recurring' });
    return true;
  }

  // `money2time://goals?id=<accountId>` — the Goal widget, on the goal it
  // shows. The list of goals is behind it, where one since deleted leads.
  if (parsed.action === 'goals') {
    const accountId = parsed.params.id;
    runDeepLinkNavigation(
      navigationRef,
      accountId ? { name: 'GoalDetail', params: { accountId } } : null,
      () => openMoneyPageFromWidget('goals'),
    );
    trackWidgetOpened(parsed, { widget: 'goals' });
    return true;
  }

  // `money2time://hourly-value` — the Price in Hours and Work Days widgets.
  if (parsed.action === 'hourly-value') {
    runDeepLinkNavigation(navigationRef, { name: 'SettingsHourlyValue' });
    trackWidgetOpened(parsed, { widget: 'hourly_value' });
    return true;
  }

  // `money2time://tutorial?id=<slug>` (and the path form `tutorial/<slug>`)
  // opens one tutorial; with no id, or an id that is not in the catalog, it
  // falls back to the list rather than doing nothing. The website's
  // /tutorials/<slug> page hands over the same id, so a link shared with a user
  // lands on the right page whether or not they have the app.
  if (parsed.action === 'tutorial' || parsed.action === 'tutorials') {
    const id = parsed.params.id ?? parsed.rest[0];
    const tutorial = getTutorial(id);
    if (tutorial) {
      runDeepLinkNavigation(navigationRef, {
        name: 'TutorialDetail',
        params: { id: tutorial.id },
      });
      void trackEvent(AnalyticsEvents.TUTORIAL_OPENED, { tutorial: tutorial.id, source: 'link' });
    } else {
      runDeepLinkNavigation(navigationRef, { name: 'Tutorials' });
      void trackEvent(AnalyticsEvents.TUTORIAL_LIST_OPENED, { source: 'link' });
    }
    return true;
  }

  // `money2time://live-earnings?start=1&hours=<n>` — the auto-start reminder,
  // which is the fallback for a device the Worker cannot push a start to
  // (iOS below 17.2). It brings the user here and the screen starts the clock
  // on arrival, so it waits out the app lock: the running clock shows on the
  // phone's Lock Screen. Without `start=1` the link only opens the screen.
  if (parsed.action === 'live-earnings') {
    if (parsed.params.start === '1') {
      const hours = clampSessionHours(Number(parsed.params.hours));
      runWhenUnlocked(link, () => {
        requestStartLiveEarnings(hours);
        runDeepLinkNavigation(navigationRef, { name: 'SettingsLiveEarnings' });
      });
    } else {
      // A plain open must not inherit a start left pending by an earlier tap.
      clearPendingLiveEarningsStart();
      runDeepLinkNavigation(navigationRef, { name: 'SettingsLiveEarnings' });
    }
    void trackEvent(AnalyticsEvents.WIDGET_OPENED, {
      widget: 'live_earnings',
      ...(parsed.params.start === '1' ? { source: 'schedule' } : {}),
    });
    return true;
  }

  // `money2time://pair?r=…&pk=…&s=…` — the Web Dashboard's QR code, scanned
  // with the system camera instead of the app's own scanner. The screen still
  // asks before linking anything.
  if (parsed.action === 'pair') {
    runDeepLinkNavigation(navigationRef, { name: 'SettingsWebDashboard', params: { pair: url } });
    return true;
  }

  // `money2time://join/<code>` — a shared-ledger invite, handed over by the
  // page its link opens (`?kind=album` from an album's). The screen looks the
  // invite up and asks before joining.
  if (parsed.action === 'join') {
    const code = parsed.rest[0] ?? parsed.params.code;
    if (!code || !/^[A-Za-z0-9_-]{20,64}$/.test(code)) return false;
    const kind = parsed.params.kind === 'album' ? 'album' : undefined;
    runDeepLinkNavigation(navigationRef, {
      name: 'JoinLedger',
      params: kind ? { code, kind } : { code },
    });
    return true;
  }

  // `money2time://group/<albumId>` — a group's push notification (someone
  // added a bill or payment with the user): opens the group. Groups live in
  // the main ledger, so another open ledger gives way to it first. A group
  // this phone does not have (left, or not synced yet) opens the Groups tab.
  if (parsed.action === 'group') {
    const albumId = parsed.rest[0] ?? parsed.params.id;
    if (!albumId || !/^[A-Za-z0-9_-]{1,64}$/.test(albumId)) return false;
    const known = sharedAlbumFor(albumId) !== null;
    if (getActiveLedgerId() !== DEFAULT_LEDGER_ID) requestOpenLedger(DEFAULT_LEDGER_ID);
    if (known) {
      runDeepLinkNavigation(navigationRef, { name: 'AlbumDetail', params: { albumId } });
    } else {
      runDeepLinkNavigation(navigationRef, null, () => requestOpenAlbumsTab('groups'));
    }
    void trackEvent(AnalyticsEvents.GROUP_NOTIFICATION_OPENED, { known });
    return true;
  }

  // `money2time://pro-management` — the reminder before a free trial's first
  // charge, so the member can keep or cancel it there.
  if (parsed.action === 'pro-management') {
    runDeepLinkNavigation(navigationRef, null, () => {
      requestOpenTab('settings');
      requestOpenSettingsScreen('ProManagement');
    });
    return true;
  }

  // `money2time://tax-relief?profile=<id>` — a Tax Relief reminder, opening
  // on the return it is about (when that return is in the open ledger).
  if (parsed.action === 'tax-relief') {
    if (parsed.params.profile) selectTaxProfile(parsed.params.profile);
    runDeepLinkNavigation(navigationRef, null, () => requestOpenMoneyPage('taxRelief'));
    return true;
  }

  if (parsed.action === 'pro') {
    const source = parsed.params.source ?? 'widget';
    runDeepLinkNavigation(navigationRef, { name: 'ProPaywall', params: { source } });
    return true;
  }

  if (parsed.action === 'insights' || parsed.action === 'calendar') {
    const tab = parsed.action === 'calendar' ? 'calendar' : 'insights';
    const reviewZoom = parseReviewZoomParam(parsed.params.zoom);
    runDeepLinkNavigation(navigationRef, null, () => {
      requestOpenTab(tab);
      // `money2time://insights?focus=savings_rate` selects a specific insight.
      if (tab === 'insights' && parsed.params.focus) {
        requestFocusInsight(parsed.params.focus);
        // A review reminder also names the zoom it recapped, so the page opens
        // on the week/month that just closed rather than the last one viewed.
        if (parsed.params.focus === 'review' && reviewZoom) {
          requestReviewZoom(reviewZoom);
        }
      }
    });
    trackWidgetOpened(parsed, {
      widget: parsed.action,
      ...(parsed.params.focus ? { focus: parsed.params.focus } : {}),
    });
    return true;
  }

  return false;
}

/** `widget` is where the link goes; `from`, which widget it was tapped on. */
function trackWidgetOpened(
  { params }: ParsedDeepLink,
  properties: { widget: string; type?: string; focus?: string },
) {
  void trackEvent(AnalyticsEvents.WIDGET_OPENED, {
    ...properties,
    ...(params.from ? { from: params.from } : {}),
  });
}

type DeepLinkModal = { name: keyof RootStackParamList; params?: object };

// A deep link can arrive while a modal (e.g. the quick-entry sheet) is open —
// often with the keyboard up after backgrounding the app mid-entry, and a
// second widget tap can stack another modal on top. A widget tap should always
// land on a clean root, so we rebuild the stack as exactly [Main] (+ the target
// modal) rather than popping/pushing, which is non-deterministic while a modal
// is animating. The existing Main route is reused so its tab state — and the
// `requestOpenTab` listener — survive the reset instead of remounting.
//
// On iOS, mutating the stack while a TextInput is focused races with the
// keyboard dismissal and can leave the old sheet stuck, so we dismiss the
// keyboard first and defer the reset until in-flight interactions settle.
function runDeepLinkNavigation(
  navigationRef: RootNavigationRef,
  modal: DeepLinkModal | null,
  afterReset?: () => void,
) {
  // Before anything moves, so the periodic paywall cannot push on top of it.
  noteDeepLinkNavigation();
  Keyboard.dismiss();
  runAfterInteractions(() => {
    const rootState = navigationRef.getRootState();
    const existingMain = rootState?.routes.find((route) => route.name === 'Main');
    // Keep Main's own nested state (the Settings stack inside it). A reset
    // without it leaves that navigator with routes it no longer knows: its
    // pushes (Manage ledgers from the switcher) silently do nothing and the
    // page looks frozen after the deep-linked screen closes.
    const mainRoute = existingMain
      ? { name: 'Main', key: existingMain.key, params: existingMain.params }
      : { name: 'Main' };
    const routes = modal ? [mainRoute, { name: modal.name, params: modal.params }] : [mainRoute];
    navigationRef.reset({
      index: routes.length - 1,
      // Main's nested state rides along untyped: `reset` types a partial route.
      routes: existingMain?.state
        ? routes.map((route, index) =>
            index === 0 ? { ...route, state: existingMain.state } : route,
          )
        : routes,
    } as Parameters<typeof navigationRef.reset>[0]);
    noteDeepLinkNavigation();
    afterReset?.();
  });
}

// An entry asked for while locked opens once the person unlocks, but only if no
// other link has come since, and only soon after: an unlock much later, for some
// other reason, must not start the microphone or camera out of nowhere.
const LOCKED_ENTRY_TTL_MS = 60_000;

function runWhenUnlocked(link: number, run: () => void) {
  const requestedAt = Date.now();
  void whenAppUnlocked().then(() => {
    if (link !== latestLink) return;
    if (Date.now() - requestedAt > LOCKED_ENTRY_TTL_MS) return;
    // After the lock overlay's own modal has gone, so two native modals never
    // overlap (that freezes touch input on iOS).
    runAfterInteractions(run);
  });
}

export function subscribeMoney2TimeDeepLinks(navigationRef: RootNavigationRef) {
  const subscription = Linking.addEventListener('url', ({ url }) => {
    handleMoney2TimeDeepLink(url, navigationRef);
  });

  void Linking.getInitialURL().then((url) => {
    if (!url) return;
    if (handledInitialUrl === url) return;
    handledInitialUrl = url;
    handleMoney2TimeDeepLink(url, navigationRef);
  });

  // An iPhone button that opens the app runs before it listens here, so its
  // link waits natively to be asked for (AppLinks, plugins/widgets/ios).
  void nativeWidgets?.takeWaitingLink?.().then((url) => {
    if (url) handleMoney2TimeDeepLink(url, navigationRef);
  });

  return () => subscription.remove();
}
