import * as fs from 'fs';
import * as path from 'path';

import { PRO_LIMITS } from '~/constants/proLimits';
import {
  announcementPageBody,
  announcementPagesForBuild,
  announcementPagesForPlatform,
  getFeatureAnnouncementById,
  getFeatureAnnouncementsNewestFirst,
  getLatestFeatureAnnouncement,
  getLatestUnseenFeatureAnnouncement,
  insightsCtaFocus,
  notificationReviewCtaTarget,
} from '~/features/news/featureAnnouncements';
import { settingsSearchAliases } from '~/features/settings/lib/settingsSearchAliases';
import { MAX_RECEIPT_BATCH } from '~/features/transactions/lib/receiptScanBatch';
import { I18n } from '~/lib/i18n';
import {
  featureAnnouncementStateTestUtils,
  getLatestUnseenAnnouncementForUser,
  getSeenFeatureAnnouncementIds,
  markCurrentFeatureAnnouncementsSeen,
  markFeatureAnnouncementSeen,
} from '~/services/featureAnnouncementState';
import { WIDGET_COUNT } from '~/services/widgetRegistry';

const LOCALES_DIR = path.join(__dirname, '../../lib/i18n/locales');
const SUPPORTED_LOCALE_FILES = fs
  .readdirSync(LOCALES_DIR)
  .filter((file) => file.endsWith('.ts'))
  .map((file) => file.replace(/\.ts$/, ''));
const loadLocale = (locale: string) => require(path.join(LOCALES_DIR, locale)).default as any;

const storage = new Map<string, string>();

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn((key: string) => Promise.resolve(storage.get(key) ?? null)),
  setItem: jest.fn((key: string, value: string) => {
    storage.set(key, value);
    return Promise.resolve();
  }),
}));

describe('feature announcement state', () => {
  beforeEach(() => {
    storage.clear();
  });

  it('announces the new widgets and their settings on both platforms', () => {
    const latest = getLatestFeatureAnnouncement()!;
    expect(latest).toMatchObject({
      id: 'widgets_your_way_2026_12',
      i18nKey: 'widgets_your_way',
      announcementNumber: 35,
      pages: [
        { key: 'more', visual: 'newWidgets' },
        { key: 'quickAdd', visual: 'quickCategories' },
        { key: 'customize', visual: 'customizeWidgets', cta: 'openWidgets' },
      ],
    });
    expect(latest.requiresCapability).toBeUndefined();
    expect(announcementPagesForPlatform(latest, 'ios')).toHaveLength(3);
    expect(announcementPagesForPlatform(latest, 'android')).toHaveLength(3);
  });

  it('counts every widget in announcement 35', () => {
    const announcement = getFeatureAnnouncementById('widgets_your_way_2026_12')!;
    const translate = jest.spyOn(I18n, 't');
    announcementPageBody(announcement, announcement.pages[0]!);
    expect(translate).toHaveBeenCalledWith('news.widgets_your_way.more.body', {
      count: WIDGET_COUNT,
    });
    translate.mockRestore();
  });

  it('uses the real feature labels in every language for announcement 35', () => {
    for (const locale of SUPPORTED_LOCALE_FILES) {
      const { news, nav, widgets } = loadLocale(locale);
      const { more, quickAdd, customize } = news.widgets_your_way;
      const expectNames = (text: string, names: string[]) => {
        for (const name of names) {
          expect([locale, text]).toEqual([locale, expect.stringContaining(name)]);
        }
      };
      expectNames(more.body, ['{{count}}']);
      // It says what the widgets do, not which plan they are on.
      expect([locale, JSON.stringify(news.widgets_your_way)]).toEqual([
        locale,
        expect.not.stringMatching(/\bPro\b|\{\{free\}\}/),
      ]);
      expectNames(quickAdd.body, [widgets.quick_add]);
      expectNames(customize.body, [
        `${nav.tab_settings} > ${widgets.settings_title}`,
        widgets.quick_add,
      ]);
      expect([locale, JSON.stringify(news.widgets_your_way)]).toEqual([
        locale,
        expect.not.stringMatching(/[–—]/),
      ]);
    }
  });

  it('announces the pages of the Accounts tab, their order and the bottom bar on both platforms', () => {
    const latest = getFeatureAnnouncementById('money_in_one_tab_2026_12')!;
    expect(latest).toMatchObject({
      id: 'money_in_one_tab_2026_12',
      i18nKey: 'money_in_one_tab',
      announcementNumber: 34,
      pages: [
        { key: 'oneTab', visual: 'moneyTab', cta: 'openAccountsTab' },
        { key: 'budget', visual: 'periodBudgets', cta: 'openBudget' },
        { key: 'order', visual: 'moneyOrder', cta: 'openMoneySettings' },
        { key: 'bottomBar', visual: 'barDefault', cta: 'openBottomBar' },
      ],
    });
    expect(latest.requiresCapability).toBeUndefined();
    expect(announcementPagesForPlatform(latest, 'ios')).toHaveLength(4);
    expect(announcementPagesForPlatform(latest, 'android')).toHaveLength(4);
  });

  it('uses the real feature labels in every language for announcement 34', () => {
    for (const locale of SUPPORTED_LOCALE_FILES) {
      const { news, nav, assets, settings, budget: budgetPage } = loadLocale(locale);
      const { oneTab, budget, order, bottomBar } = news.money_in_one_tab;
      const expectNames = (text: string, names: string[]) => {
        for (const name of names) {
          expect([locale, text]).toEqual([locale, expect.stringContaining(name)]);
        }
      };
      const money = [nav.tab_settings, settings.section_money];
      expectNames(oneTab.body, [nav.tab_accounts]);
      expectNames(budget.body, [nav.tab_accounts, nav.tab_insights, budgetPage.title]);
      expectNames(order.body, [...money, settings.stay_on_last_page]);
      expectNames(bottomBar.body, [
        assets.tab_goals,
        nav.tab_recurring,
        nav.tab_instalments,
        nav.tab_tax_relief,
        nav.tab_accounts,
        nav.tab_calendar,
        ...money,
      ]);
      expect([locale, JSON.stringify(news.money_in_one_tab)]).toEqual([
        locale,
        expect.not.stringMatching(/[–—]/),
      ]);
    }
  });

  it('announces the calendar, payment cards, settings search and display currency on both platforms', () => {
    const latest = getFeatureAnnouncementById('calendar_cards_search_totals_2026_12')!;
    expect(latest).toMatchObject({
      id: 'calendar_cards_search_totals_2026_12',
      i18nKey: 'calendar_cards_search_totals',
      announcementNumber: 33,
      pages: [
        { key: 'calendar', visual: 'recurringCalendar', cta: 'openRecurring' },
        { key: 'paymentCards', visual: 'paymentCard', cta: 'openInstalments' },
        { key: 'search', visual: 'settingsSearch' },
        { key: 'totals', visual: 'displayCurrency', cta: 'openDisplaySettings' },
      ],
    });
    expect(latest.requiresCapability).toBeUndefined();
    expect(announcementPagesForPlatform(latest, 'ios')).toHaveLength(4);
    expect(announcementPagesForPlatform(latest, 'android')).toHaveLength(4);
  });

  it('uses the real feature labels in every language for announcement 33', () => {
    for (const locale of SUPPORTED_LOCALE_FILES) {
      const strings = loadLocale(locale);
      const news = strings.news.calendar_cards_search_totals;
      const expectNames = (text: string, names: string[]) => {
        for (const name of names) {
          expect([locale, text]).toEqual([locale, expect.stringContaining(name)]);
        }
      };
      expectNames(news.calendar.body, ['{{count}}']);
      expectNames(news.paymentCards.body, [strings.instalments.pay_now]);
      // The showcase types this word first, so the copy names it.
      expectNames(news.search.body, [
        settingsSearchAliases('settings.theme', locale)[0]!,
        strings.nav.tab_settings,
        strings.settings.display,
      ]);
      expectNames(news.totals.body, [strings.nav.tab_accounts, strings.assets.tab_investments]);
      expect([locale, JSON.stringify(news)]).toEqual([locale, expect.not.stringMatching(/[–—]/)]);
    }
  });

  it('announces investments, tags, card designs, bill reminders and loans on both platforms', () => {
    const latest = getFeatureAnnouncementById('investments_tags_cards_loans_2026_12')!;
    expect(latest).toMatchObject({
      id: 'investments_tags_cards_loans_2026_12',
      i18nKey: 'investments_tags_cards_loans',
      announcementNumber: 32,
      pages: [
        { key: 'investments', visual: 'investments', cta: 'openInvestments' },
        { key: 'tags', visual: 'transactionTags', cta: 'openAddTransaction' },
        { key: 'bankDesigns', visual: 'bankDesigns', cta: 'openAccounts' },
        { key: 'billReminders', visual: 'billReminders', cta: 'openNotifications' },
        { key: 'loansAhead', visual: 'loansAhead' },
      ],
    });
    expect(latest.pages.at(-1)!.cta).toBeUndefined();
    expect(latest.requiresCapability).toBeUndefined();
    expect(announcementPagesForPlatform(latest, 'ios')).toHaveLength(5);
    expect(announcementPagesForPlatform(latest, 'android')).toHaveLength(5);
  });

  it('uses the real feature labels in every language for announcement 32', () => {
    for (const locale of SUPPORTED_LOCALE_FILES) {
      const strings = loadLocale(locale);
      const news = strings.news.investments_tags_cards_loans;
      const expectNames = (text: string, names: string[]) => {
        for (const name of names) {
          expect([locale, text]).toEqual([locale, expect.stringContaining(name)]);
        }
      };
      expectNames(news.investments.body, [strings.assets.tab_investments]);
      // The showcase searches for the second example tag, so the copy names it.
      expectNames(news.tags.body, [
        strings.transactions.tags.examples.split(' ')[1],
        strings.nav.tab_calendar,
        strings.transactions.tags.title,
        strings.nav.tab_settings,
      ]);
      expectNames(news.bankDesigns.body, [strings.accounts.card_design.label]);
      expectNames(news.billReminders.body, [
        strings.notifications.bill_due.label,
        strings.nav.tab_settings,
        strings.notifications.title,
      ]);
      expectNames(strings.news.cta.open_investments, [strings.assets.tab_investments]);
      expectNames(strings.news.cta.open_notifications, [strings.notifications.title]);
      expect(news.loansAhead.body.trim()).not.toBe('');
      expect([locale, JSON.stringify(news)]).toEqual([locale, expect.not.stringMatching(/[–—]/)]);
    }
  });

  it('announces transfer recognition after AI assistants and before receipts and albums on both platforms', () => {
    const latest = getFeatureAnnouncementById('assistants_receipts_albums_2026_12')!;
    expect(latest).toMatchObject({
      id: 'assistants_receipts_albums_2026_12',
      i18nKey: 'assistants_receipts_albums',
      announcementNumber: 31,
      pages: [
        { key: 'mcp', accent: 'primary', visual: 'mcpAssistants', cta: 'openMcp' },
        {
          key: 'notificationTransfers',
          accent: 'success',
          visual: 'notificationTransfers',
          cta: 'openNotificationReview',
        },
        {
          key: 'receiptsExport',
          accent: 'sky',
          visual: 'receiptsExport',
          cta: 'openReceipts',
        },
        { key: 'multiReceipts', accent: 'success', visual: 'multiReceipts', cta: 'openTaxRelief' },
        { key: 'bulkAlbum', accent: 'lavender', visual: 'bulkAlbum' },
      ],
    });
    // Moving to an album happens from a selection, so the last page ends on Done.
    expect(latest.pages.at(-1)!.cta).toBeUndefined();
    expect(latest.requiresCapability).toBeUndefined();
    expect(announcementPagesForPlatform(latest, 'ios')).toHaveLength(5);
    expect(announcementPagesForPlatform(latest, 'android')).toHaveLength(5);
    // The MCP page goes with Settings' MCP tile: only in a build with Cloud Sync.
    expect(announcementPagesForBuild(latest.pages, true).map((page) => page.key)).toEqual([
      'mcp',
      'notificationTransfers',
      'receiptsExport',
      'multiReceipts',
      'bulkAlbum',
    ]);
    expect(announcementPagesForBuild(latest.pages, false).map((page) => page.key)).toEqual([
      'notificationTransfers',
      'receiptsExport',
      'multiReceipts',
      'bulkAlbum',
    ]);
  });

  it('uses the real feature labels in every language for announcement 31', () => {
    for (const locale of SUPPORTED_LOCALE_FILES) {
      const strings = loadLocale(locale);
      const news = strings.news.assistants_receipts_albums;
      const expectNames = (text: string, names: string[]) => {
        for (const name of names) {
          expect([locale, text]).toEqual([locale, expect.stringContaining(name)]);
        }
      };
      expectNames(news.mcp.body, [strings.nav.tab_settings, 'MCP', 'Pro', 'Cloud Sync']);
      expect(news.notificationTransfers.title.trim()).not.toBe('');
      expectNames(news.notificationTransfers.body, [strings.payment_alerts.ai_title]);
      expectNames(news.receiptsExport.body, [strings.receipts.title, 'ZIP']);
      expectNames(news.bulkAlbum.body, [
        strings.transactions.selection.update,
        strings.albums.title,
        strings.common.none,
      ]);
      expectNames(news.multiReceipts.body, [strings.tax_relief.title, 'PDF']);
      // A free pick can take fewer than Pro's, so the page promises no number.
      expect([locale, news.multiReceipts.body]).toEqual([
        locale,
        expect.not.stringMatching(/\{\{count\}\}|10/),
      ]);
      expectNames(strings.news.cta.open_mcp, ['MCP']);
      expectNames(strings.news.cta.open_receipts, [strings.receipts.title]);
      for (const key of ['mcp_answer'] as const) {
        expectNames(strings.news.showcase[key], ['{{amount}}', '{{count}}']);
      }
      expectNames(strings.news.showcase.mcp_proposal, ['{{title}}', '{{amount}}']);
      for (const key of ['mcp_question', 'mcp_approve', 'clinic_visit', 'bulk_train']) {
        expect([locale, key, strings.news.showcase[key]]).toEqual([
          locale,
          key,
          expect.any(String),
        ]);
      }
      expect([locale, JSON.stringify(news)]).toEqual([locale, expect.not.stringMatching(/[–—]/)]);
    }
  });

  it('announces the Groups update, times on transactions and receipt zoom on both platforms', () => {
    const latest = getFeatureAnnouncementById('groups_times_receipts_2026_12')!;
    expect(latest).toMatchObject({
      id: 'groups_times_receipts_2026_12',
      i18nKey: 'groups_times_receipts',
      announcementNumber: 30,
      pages: [
        { key: 'groups', accent: 'sky', visual: 'groupsUpdate', cta: 'openGroups' },
        {
          key: 'transactionTime',
          accent: 'primary',
          visual: 'transactionTime',
          cta: 'openDisplaySettings',
        },
        { key: 'receiptZoom', accent: 'lavender', visual: 'receiptZoom' },
      ],
    });
    // Zoom is the last page, so its button is Done rather than a link away.
    expect(latest.pages[2]!.cta).toBeUndefined();
    expect(latest.requiresCapability).toBeUndefined();
    expect(announcementPagesForPlatform(latest, 'ios')).toHaveLength(3);
    expect(announcementPagesForPlatform(latest, 'android')).toHaveLength(3);
  });

  it('names the real Balances, Insights, Settings and Display labels in every language for the Groups update', () => {
    for (const locale of SUPPORTED_LOCALE_FILES) {
      const strings = loadLocale(locale);
      const news = strings.news.groups_times_receipts;
      for (const name of [strings.albums.balances.tab, strings.albums.tab_insights]) {
        expect([locale, news.groups.body]).toEqual([locale, expect.stringContaining(name)]);
      }
      // Times only show once this Display setting is on, so the page names it.
      for (const name of [
        strings.nav.tab_settings,
        strings.settings.display,
        strings.settings.show_transaction_time,
      ]) {
        expect([locale, news.transactionTime.body]).toEqual([
          locale,
          expect.stringContaining(name),
        ]);
      }
      expect([locale, strings.news.cta.open_display_settings]).toEqual([
        locale,
        expect.stringContaining(strings.settings.display),
      ]);
      expect([locale, strings.news.showcase.group_payment]).toEqual([
        locale,
        expect.stringMatching(/\{\{from\}\}[\s\S]*\{\{to\}\}/),
      ]);
      expect([locale, news.title, news.groups.title, news.transactionTime.title]).toEqual([
        locale,
        expect.any(String),
        expect.any(String),
        expect.any(String),
      ]);
      expect([locale, strings.news.badge.new]).toEqual([locale, expect.any(String)]);
      expect([locale, JSON.stringify(news)]).toEqual([locale, expect.not.stringMatching(/[–—]/)]);
    }
  });

  it('announces Tax Relief, account notes, reimbursement export, hiding Net Assets, Friend groups and instalment fees on both platforms', () => {
    const latest = getFeatureAnnouncementById('tax_relief_2026_12')!;
    expect(latest).toMatchObject({
      id: 'tax_relief_2026_12',
      i18nKey: 'tax_relief',
      announcementNumber: 29,
      pages: [
        { key: 'overview', accent: 'success', visual: 'taxRelief', cta: 'openTaxRelief' },
        { key: 'accountNotes', accent: 'primary', visual: 'accountNotes', cta: 'openAccounts' },
        {
          key: 'reimbursementExport',
          accent: 'sky',
          visual: 'reimbursementExport',
          cta: 'openReimbursements',
        },
        {
          key: 'hideNetAssets',
          accent: 'lavender',
          visual: 'hideNetAssets',
          cta: 'openAccountsTab',
        },
        { key: 'friendGroups', accent: 'sky', visual: 'splitMethods', cta: 'openFriendGroups' },
        {
          key: 'instalmentFees',
          accent: 'primary',
          visual: 'instalmentPlans',
          cta: 'openInstalments',
        },
      ],
    });
    expect(latest.requiresCapability).toBeUndefined();
    expect(announcementPagesForPlatform(latest, 'ios')).toHaveLength(6);
    expect(announcementPagesForPlatform(latest, 'android')).toHaveLength(6);
  });

  it('names the real screen and field labels in every language for the December 2026 announcement', () => {
    const malaysiaPattern =
      /Malays|Malasi|Malais|Maleisi|Malezj|Malás|Малайз|Malezy|マレーシア|말레이시아|मलेशिया|มาเลเซีย|马来西亚|馬來西亞/i;
    const singaporePattern =
      /Singap|Сингапур|Сінгапур|シンガポール|싱가포르|सिंगापुर|สิงคโปร์|新加坡/i;
    for (const locale of SUPPORTED_LOCALE_FILES) {
      const strings = loadLocale(locale);
      const news = strings.news.tax_relief;
      const overviewBody: string = news.overview.body;
      for (const name of [strings.nav.tab_settings, strings.tax_relief.tile_label]) {
        expect([locale, overviewBody]).toEqual([locale, expect.stringContaining(name)]);
      }
      expect([locale, news.overview.title]).toEqual([
        locale,
        expect.stringMatching(malaysiaPattern),
      ]);
      expect([locale, news.overview.title]).toEqual([
        locale,
        expect.stringMatching(singaporePattern),
      ]);
      expect([locale, overviewBody]).toEqual([locale, expect.stringMatching(malaysiaPattern)]);
      expect([locale, overviewBody]).toEqual([locale, expect.stringMatching(singaporePattern)]);
      expect([locale, news.accountNotes.body]).toEqual([
        locale,
        expect.stringContaining(strings.accounts.note_label),
      ]);
      expect([locale, news.reimbursementExport.body]).toEqual([
        locale,
        expect.stringContaining(strings.reimbursements.title),
      ]);
      for (const name of [
        strings.accounts.net_assets,
        strings.accounts.assets,
        strings.accounts.debt,
        strings.accounts.title,
      ]) {
        expect([locale, news.hideNetAssets.body]).toEqual([locale, expect.stringContaining(name)]);
      }
      expect([locale, strings.news.cta.open_tax_relief]).toEqual([
        locale,
        expect.stringContaining(strings.tax_relief.title),
      ]);
      expect([locale, strings.news.cta.open_reimbursements]).toEqual([
        locale,
        expect.stringContaining(strings.reimbursements.title),
      ]);
      expect([locale, strings.news.cta.open_accounts_tab]).toEqual([
        locale,
        expect.stringContaining(strings.accounts.title),
      ]);
      expect([locale, JSON.stringify(news)]).toEqual([locale, expect.not.stringMatching(/[–—]/)]);
    }
  });

  it('names the real Balances and Friend groups labels in every language', () => {
    for (const locale of SUPPORTED_LOCALE_FILES) {
      const strings = loadLocale(locale);
      const { friendGroups } = strings.news.tax_relief;
      for (const name of [strings.transactions.settleUp.title, strings.friend_groups.title]) {
        expect([locale, friendGroups.body]).toEqual([locale, expect.stringContaining(name)]);
      }
    }
  });

  it('announces the Groups tab, opening it, on both platforms', () => {
    const latest = getFeatureAnnouncementById('groups_tab_2026_12')!;
    expect(latest).toMatchObject({
      id: 'groups_tab_2026_12',
      i18nKey: 'groups_tab',
      announcementNumber: 28,
      pages: [{ key: 'groups', visual: 'groupsTab', cta: 'openGroups' }],
    });
    expect(latest.requiresCapability).toBeUndefined();
    expect(announcementPagesForPlatform(latest, 'ios')).toHaveLength(1);
    expect(announcementPagesForPlatform(latest, 'android')).toHaveLength(1);
  });

  it('names the real Albums and Groups tabs, and the new website, in every language', () => {
    for (const locale of SUPPORTED_LOCALE_FILES) {
      const strings = loadLocale(locale);
      const body: string = strings.news.groups_tab.groups.body;
      for (const name of [
        strings.albums.title,
        strings.albums.tab_groups,
        'group.money2time.com',
      ]) {
        expect([locale, body]).toEqual([locale, expect.stringContaining(name)]);
      }
      expect([locale, strings.news.cta.open_groups]).toEqual([
        locale,
        expect.stringContaining(strings.albums.tab_groups),
      ]);
    }
  });

  it('announces location tagging, without the withdrawn monthly free scans, on both platforms', () => {
    const latest = getFeatureAnnouncementById('free_scans_locations_2026_11')!;
    expect(latest).toMatchObject({
      // The id is unchanged so the trimmed announcement never shows twice.
      id: 'free_scans_locations_2026_11',
      i18nKey: 'location_tagging',
      announcementNumber: 27,
      pages: [{ key: 'locations', visual: 'locationTagging', cta: 'openLocations' }],
    });
    expect(latest.requiresCapability).toBeUndefined();
    expect(announcementPagesForPlatform(latest, 'ios')).toHaveLength(1);
    expect(announcementPagesForPlatform(latest, 'android')).toHaveLength(1);
    for (const locale of SUPPORTED_LOCALE_FILES) {
      const news = loadLocale(locale).news;
      expect([locale, news.free_scans_locations]).toEqual([locale, undefined]);
      expect([locale, Object.keys(news.location_tagging).sort()]).toEqual([
        locale,
        ['locations', 'title'],
      ]);
      expect([locale, JSON.stringify(news.location_tagging)]).toEqual([
        locale,
        expect.not.stringMatching(/[–—]/),
      ]);
    }
  });

  it('names the real Locations, Display and Spending map labels in every language', () => {
    for (const locale of SUPPORTED_LOCALE_FILES) {
      const strings = loadLocale(locale);
      const news = strings.news.location_tagging;
      for (const name of [
        strings.locations.settings_title,
        strings.settings.display,
        strings.locations.map_title,
      ]) {
        expect([locale, news.locations.body]).toEqual([locale, expect.stringContaining(name)]);
      }
    }
  });

  it('announces shared albums, bills a friend paid, split methods and album icons', () => {
    const latest = getFeatureAnnouncementById('split_bills_album_icons_2026_11')!;
    expect(latest).toMatchObject({
      id: 'split_bills_album_icons_2026_11',
      announcementNumber: 26,
      pages: [
        { key: 'sharedAlbums', visual: 'sharedAlbums', cta: 'openAlbums' },
        { key: 'friendPaid', visual: 'splitFriendPaid', cta: 'openSettleUp' },
        { key: 'splitMethods', visual: 'splitMethods', cta: 'openAddTransaction' },
        { key: 'albumIcons', visual: 'albumIcons', cta: 'openAlbums' },
      ],
    });
    expect(latest.requiresCapability).toBeUndefined();
    expect(announcementPagesForPlatform(latest, 'ios')).toHaveLength(4);
    expect(announcementPagesForPlatform(latest, 'android')).toHaveLength(4);
  });

  it('names the real Albums, Groups and People, and the website, in every language', () => {
    for (const locale of SUPPORTED_LOCALE_FILES) {
      const strings = loadLocale(locale);
      const body: string = strings.news.split_bills_album_icons.sharedAlbums.body;
      for (const name of [
        strings.albums.title,
        strings.albums.tab_groups,
        strings.albums.people.title,
        'group.money2time.com',
      ]) {
        expect([locale, body]).toEqual([locale, expect.stringContaining(name)]);
      }
    }
  });

  it('names the real Split Bill, Paid by, Balances and method labels, in every language', () => {
    for (const locale of SUPPORTED_LOCALE_FILES) {
      const strings = loadLocale(locale);
      const split = strings.transactions.editor.split;
      const news = strings.news.split_bills_album_icons;
      const friendPaid: string = news.friendPaid.body;
      const methods: string = news.splitMethods.body;
      for (const name of [split.button_label, split.paid_by_label, strings.nav.tab_settle_up]) {
        expect([locale, friendPaid]).toEqual([locale, expect.stringContaining(name)]);
      }
      // The control's own labels: the two words, and % and +/− as it draws them.
      for (const name of [split.method_amount, split.method_shares, '%', '+/−']) {
        expect([locale, methods]).toEqual([locale, expect.stringContaining(name)]);
      }
      expect([locale, JSON.stringify(news)]).toEqual([locale, expect.not.stringMatching(/[–—]/)]);
    }
  });

  it('announces period budgets, part paybacks, batch scans and archiving on both platforms', () => {
    const latest = getFeatureAnnouncementById('budgets_splits_scans_archive_2026_11')!;
    expect(latest).toMatchObject({
      id: 'budgets_splits_scans_archive_2026_11',
      announcementNumber: 25,
      pages: [
        { key: 'budgets', visual: 'periodBudgets', cta: 'openBudget' },
        { key: 'partPayments', visual: 'splitPartPayments', cta: 'openSettleUp' },
        { key: 'batchScan', visual: 'batchScan', cta: 'openScanReceipt' },
        { key: 'archive', visual: 'archiveAccounts', cta: 'openAccounts' },
      ],
    });
    expect(latest.requiresCapability).toBeUndefined();
    expect(announcementPagesForPlatform(latest, 'ios')).toHaveLength(4);
    expect(announcementPagesForPlatform(latest, 'android')).toHaveLength(4);
  });

  it('takes the batch scan limit in the new announcement from the scan code', () => {
    const latest = getFeatureAnnouncementById('budgets_splits_scans_archive_2026_11')!;
    const batchScan = latest.pages.find((page) => page.key === 'batchScan')!;
    const t = jest.spyOn(I18n, 't');
    announcementPageBody(latest, batchScan);
    expect(t).toHaveBeenCalledWith('news.budgets_splits_scans_archive.batchScan.body', {
      count: MAX_RECEIPT_BATCH,
    });
    t.mockRestore();
    // Every language takes the number as a placeholder, never as written text,
    // and writes the new announcement without dashes.
    for (const locale of SUPPORTED_LOCALE_FILES) {
      const news = loadLocale(locale).news.budgets_splits_scans_archive;
      expect([locale, news.batchScan.body]).toEqual([locale, expect.stringContaining('%{count}')]);
      expect([locale, JSON.stringify(news)]).toEqual([locale, expect.not.stringMatching(/[–—]/)]);
    }
  });

  it('names the real Scan receipt button in the batch scan page, in every language', () => {
    for (const locale of SUPPORTED_LOCALE_FILES) {
      const strings = loadLocale(locale);
      const body: string = strings.news.budgets_splits_scans_archive.batchScan.body;
      expect([locale, body]).toEqual([
        locale,
        expect.stringContaining(strings.add_action.scan_title),
      ]);
    }
  });

  it('says several budget periods need Pro only while the free plan allows one template', () => {
    // The budgets page says "Running several periods at once is part of Pro" in
    // every language. Raise the free limit and that sentence must change too.
    expect(PRO_LIMITS.FREE_MAX_BUDGET_TEMPLATES).toBe(1);
  });

  it('announces Cloud Sync and shared ledgers on both platforms', () => {
    const latest = getFeatureAnnouncementById('cloud_sync_shared_ledgers_2026_11')!;
    expect(latest).toMatchObject({
      id: 'cloud_sync_shared_ledgers_2026_11',
      announcementNumber: 24,
      pages: [
        { key: 'cloudSync', visual: 'cloudSync', cta: 'openCloudSync' },
        { key: 'sharedLedgers', visual: 'sharedLedgers', cta: 'openLedgers' },
      ],
    });
    expect(latest.requiresCapability).toBeUndefined();
    expect(announcementPagesForPlatform(latest, 'ios')).toHaveLength(2);
    expect(announcementPagesForPlatform(latest, 'android')).toHaveLength(2);
  });

  it('writes the Cloud Sync announcement without dashes, in every language', () => {
    for (const locale of SUPPORTED_LOCALE_FILES) {
      const text = JSON.stringify(loadLocale(locale).news.cloud_sync_shared_ledgers);
      expect([locale, text]).toEqual([locale, expect.not.stringMatching(/[–—]/)]);
    }
  });

  it('announces auto-review, the Insights redesign and instalments on both platforms', () => {
    const latest = getFeatureAnnouncementById('auto_review_insights_instalments_2026_11')!;
    expect(latest).toMatchObject({
      id: 'auto_review_insights_instalments_2026_11',
      announcementNumber: 23,
      pages: [
        { key: 'autoReview', visual: 'autoReview', cta: 'openNotificationReview' },
        { key: 'insights', visual: 'insightsRedesign', cta: 'openInsights' },
        { key: 'instalments', visual: 'instalmentPlans', cta: 'openInstalments' },
      ],
    });
    expect(latest.requiresCapability).toBeUndefined();
    expect(announcementPagesForPlatform(latest, 'ios')).toHaveLength(3);
    expect(announcementPagesForPlatform(latest, 'android')).toHaveLength(3);
  });

  it('takes the free limits in the auto-review announcement from the plan limits', () => {
    const latest = getFeatureAnnouncementById('auto_review_insights_instalments_2026_11')!;
    const [autoReview, , instalments] = latest.pages;
    const t = jest.spyOn(I18n, 't');
    announcementPageBody(latest, autoReview);
    announcementPageBody(latest, instalments);
    expect(t).toHaveBeenCalledWith('news.auto_review_insights_instalments.autoReview.body', {
      count: PRO_LIMITS.FREE_MAX_NOTIFICATION_AI_REVIEWS,
    });
    expect(t).toHaveBeenCalledWith('news.auto_review_insights_instalments.instalments.body', {
      count: PRO_LIMITS.FREE_MAX_INSTALMENT_PLANS,
    });
    t.mockRestore();
    // Every language takes the number as a placeholder, never as written text.
    for (const locale of SUPPORTED_LOCALE_FILES) {
      const news = loadLocale(locale).news.auto_review_insights_instalments;
      expect(news.autoReview.body).toContain('%{count}');
      expect(news.instalments.body).toContain('%{count}');
    }
  });

  it('opens Breakdown for a free user and Trends, which is Pro, for a Pro user', () => {
    expect(insightsCtaFocus(false)).toBe('expense_breakdown');
    expect(insightsCtaFocus(true)).toBe('expense_trend');
  });

  it('opens notification review only when logging works, and its setup otherwise', () => {
    expect(notificationReviewCtaTarget({ reviewAvailable: true, loggingSetUp: true })).toBe(
      'review',
    );
    expect(notificationReviewCtaTarget({ reviewAvailable: true, loggingSetUp: false })).toBe(
      'setup',
    );
    // A build without the review service has no Auto-review card to land on.
    expect(notificationReviewCtaTarget({ reviewAvailable: false, loggingSetUp: true })).toBe(
      'setup',
    );
  });

  it('never says AI in the auto-review announcement, in any language', () => {
    // UI copy calls the feature Auto-review; AI and its translations stay out.
    const ai = /(^|[^\p{L}])(AI|KI|IA|ИИ|ШІ)([^\p{L}]|$)|人工智/u;
    for (const locale of SUPPORTED_LOCALE_FILES) {
      const news = loadLocale(locale).news;
      const strings = [
        JSON.stringify(news.auto_review_insights_instalments),
        news.cta.open_notification_review,
        news.cta.open_insights,
        news.cta.open_instalments,
      ];
      for (const text of strings)
        expect([locale, text]).toEqual([locale, expect.not.stringMatching(ai)]);
    }
  });

  it('kept announcement 22 to ledgers, from when Cloud Sync was allow-listed', () => {
    const announcement = getFeatureAnnouncementById('cloud_sync_ledgers_2026_10')!;
    expect(announcement).toMatchObject({
      announcementNumber: 22,
      pages: [{ key: 'ledgers', visual: 'ledgers', cta: 'openLedgers' }],
    });
    expect(announcementPagesForPlatform(announcement, 'ios')).toHaveLength(1);
    expect(announcementPagesForPlatform(announcement, 'android')).toHaveLength(1);
  });

  it('keeps all five web dashboard pages on both platforms', () => {
    const announcement = getFeatureAnnouncementById('web_dashboard_2026_10')!;
    expect(announcement.pages.map((page) => page.key)).toEqual([
      'webDashboard',
      'notificationReview',
      'fasterScans',
      'cardDesigns',
      'bottomBar',
    ]);
    expect(announcementPagesForPlatform(announcement, 'ios')).toHaveLength(5);
    expect(announcementPagesForPlatform(announcement, 'android')).toHaveLength(5);
  });

  it('keeps the transaction updates screenshot page on Android only', () => {
    const announcement = getFeatureAnnouncementById('transaction_updates_2026_10')!;
    expect(announcementPagesForPlatform(announcement, 'android').map((page) => page.key)).toEqual([
      'androidScreenshot',
      'accountLabels',
      'amountSearch',
    ]);
    expect(announcementPagesForPlatform(announcement, 'ios').map((page) => page.key)).toEqual([
      'accountLabels',
      'amountSearch',
    ]);
  });

  it('drops a platform-only page off that platform, keeping the rest', () => {
    const latest = getFeatureAnnouncementById('month_cycle_live_earnings_2026_09')!;
    // The Live Activity page is iOS only; the other three apply everywhere, so
    // the announcement itself must survive on Android rather than being gated.
    expect(announcementPagesForPlatform(latest, 'ios').map((page) => page.key)).toEqual([
      'monthCycle',
      'liveEarnings',
      'appIcon',
      'loanInterest',
    ]);
    expect(announcementPagesForPlatform(latest, 'android').map((page) => page.key)).toEqual([
      'monthCycle',
      'appIcon',
      'loanInterest',
    ]);
  });

  it('keeps every page of an announcement that gates none of them', () => {
    for (const announcement of getFeatureAnnouncementsNewestFirst()) {
      if (announcement.pages.some((page) => page.platform)) continue;
      expect(announcementPagesForPlatform(announcement, 'android')).toEqual(announcement.pages);
    }
  });

  it('only auto-selects the latest eligible announcement, not older unseen announcements', () => {
    const latest = getLatestFeatureAnnouncement();
    expect(latest).not.toBeNull();
    // Grant every capability so the newest announcement is eligible regardless of gating.
    const caps = { availableCapabilities: ['voice', 'autoLog'] as const, platformOS: 'ios' };
    expect(getLatestUnseenFeatureAnnouncement([], caps)?.id).toBe(latest?.id);
    expect(getLatestUnseenFeatureAnnouncement([latest!.id], caps)).toBeNull();
  });

  it('skips capability-gated announcements on devices without the capability', () => {
    // The catalog contains capability-gated announcements (voice, autoLog).
    const gatedCapabilities = getFeatureAnnouncementsNewestFirst()
      .filter((a) => a.requiresCapability)
      .map((a) => a.requiresCapability);
    expect(gatedCapabilities).toEqual(expect.arrayContaining(['voice', 'autoLog']));
    // With no capabilities available, the auto-popup never surfaces a gated announcement.
    const surfaced = getLatestUnseenFeatureAnnouncement([], { platformOS: 'ios' });
    expect(surfaced).not.toBeNull();
    expect(surfaced?.requiresCapability).toBeUndefined();
    // Android-like device: voice may exist but autoLog never does. The newest
    // (autoLog-gated) announcement is skipped and a supported one surfaces.
    const androidSurfaced = getLatestUnseenFeatureAnnouncement([], {
      availableCapabilities: ['voice'],
      platformOS: 'android',
    });
    expect(androidSurfaced).not.toBeNull();
    expect(androidSurfaced?.requiresCapability).not.toBe('autoLog');
  });

  it('never auto-selects an announcement with no page for this platform', () => {
    // The modal renders nothing for such an announcement, but the caller has
    // already marked the prompt visible — so it would never be dismissed, never
    // be marked seen, and would block the cloud-backup prompt for the session.
    for (const platformOS of ['ios', 'android']) {
      const surfaced = getLatestUnseenFeatureAnnouncement([], {
        availableCapabilities: ['voice', 'autoLog'],
        platformOS,
      });
      expect(surfaced).not.toBeNull();
      expect(announcementPagesForPlatform(surfaced!, platformOS).length).toBeGreaterThan(0);
    }
  });

  it('stores seen announcement ids per app user', async () => {
    await markFeatureAnnouncementSeen('user-a', 'feature-1');
    await markFeatureAnnouncementSeen('user-a', 'feature-1');
    await markFeatureAnnouncementSeen('user-b', 'feature-2');

    await expect(getSeenFeatureAnnouncementIds('user-a')).resolves.toEqual(['feature-1']);
    await expect(getSeenFeatureAnnouncementIds('user-b')).resolves.toEqual(['feature-2']);
  });

  it('silences existing announcements for a new user without affecting another user', async () => {
    await markCurrentFeatureAnnouncementsSeen('new-user');

    await expect(
      getLatestUnseenAnnouncementForUser('new-user', ['voice', 'autoLog'], 'ios'),
    ).resolves.toBeNull();
    await expect(
      getLatestUnseenAnnouncementForUser('returning-user', ['voice', 'autoLog'], 'ios'),
    ).resolves.toMatchObject({ id: getLatestFeatureAnnouncement()?.id });
    expect(await getSeenFeatureAnnouncementIds('new-user')).toHaveLength(
      getFeatureAnnouncementsNewestFirst().length,
    );
  });

  it('returns the latest unseen announcement for a user until it is marked seen', async () => {
    const latest = getLatestFeatureAnnouncement();
    expect(latest).not.toBeNull();

    await expect(
      getLatestUnseenAnnouncementForUser('user-a', ['voice', 'autoLog'], 'ios'),
    ).resolves.toMatchObject({
      id: latest!.id,
    });

    await markFeatureAnnouncementSeen('user-a', latest!.id);
    await expect(
      getLatestUnseenAnnouncementForUser('user-a', ['voice', 'autoLog'], 'ios'),
    ).resolves.toBeNull();
  });

  it('ignores corrupted seen-state payloads', () => {
    expect(featureAnnouncementStateTestUtils.parseSeenIds('{bad json')).toEqual([]);
    expect(featureAnnouncementStateTestUtils.parseSeenIds(JSON.stringify([1, 'valid']))).toEqual([
      'valid',
    ]);
  });
});
