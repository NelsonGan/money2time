const fs = require('fs');
const path = require('path');

const {
  AndroidConfig,
  withAndroidManifest,
  withDangerousMod,
  withEntitlementsPlist,
  withInfoPlist,
  withXcodeProject,
} = require('expo/config-plugins');

const GALLERY = require('./widgets/gallery.json');
const WIDGET_IMAGES = require('./widgets/images');

/**
 * The home screen, Lock Screen and Control Center widgets, and live earnings.
 *
 * The widgets are ordinary Swift and Kotlin files in `plugins/widgets/`, copied
 * into the generated projects here; edit them there, never in `ios/` or
 * `android/`. `scripts/render-widgets` draws the Swift ones on a Mac in
 * seconds. What they show is worked out by the app and handed over as JSON
 * (services/widgetSnapshot.shared.ts).
 *
 * Live earnings, a Live Activity with a counting widget of its own, is written
 * out below: its Swift is shared between the app and the extension in parts.
 */

const APP_GROUP = 'group.com.nelsongan.money2time.widgets';
const SNAPSHOT_KEY = 'snapshot';
/** The gallery's made-up month in the user's language and currency. */
const GALLERY_KEY = 'snapshot_gallery';
// The live-earnings widget's precomputed timeline, written on its own key
// rather than inside the big snapshot: the snapshot is rebuilt from app data
// on a cadence of its own, and a rebuild must never wipe out a running
// session. Written by 'services/liveEarningsWidget.ts'.
const LIVE_EARNINGS_KEY = 'live_earnings';
// The live-earnings widget's WidgetKit kind. Shared because it is written in
// two places that must agree - the widget declares it, the app reloads it by
// name - and a drift between them fails silently: the timeline simply stops
// being refreshed, with a '.never' policy meaning iOS never asks either.
const LIVE_EARNINGS_WIDGET_KIND = 'Money2TimeLiveEarningsTicker';
const IOS_APP_TARGET_NAME = 'Money2Time';
const IOS_WIDGET_TARGET_NAME = 'Money2TimeWidget';
const IOS_WIDGET_BUNDLE_ID = 'com.nelsongan.money2time.Money2TimeWidget';

const WIDGETS_DIR = path.join(__dirname, 'widgets');
const IOS_SOURCES_DIR = path.join(WIDGETS_DIR, 'ios');
const ANDROID_SOURCES_DIR = path.join(WIDGETS_DIR, 'android');
/** The intents a widget's buttons name, which the app's own target runs. */
const INTENTS_FILE = 'WidgetIntents.swift';
const APP_INTENTS_FILE = 'Money2TimeWidgetIntents.swift';
const STRING_CATALOG = 'Localizable.xcstrings';

const iosSources = () => fs.readdirSync(IOS_SOURCES_DIR).filter((file) => file.endsWith('.swift'));

/** The sample the gallery shows until the app has written one of its own. */
const sampleJson = () =>
  JSON.stringify(JSON.parse(fs.readFileSync(path.join(WIDGETS_DIR, 'sample.json'), 'utf8')));

// The ActivityKit attributes for the live-earnings activity. Compiled into
// both the app target and the widget extension (ActivityKit pairs them by
// type name), so it lives here as one string rather than two files that can
// drift apart.
const LIVE_ACTIVITY_ATTRIBUTES_SWIFT = `/// Live "salary ticking up" activity.
///
/// This declaration is compiled into BOTH the app target (which starts,
/// updates and ends the activity) and the widget extension (which draws it).
/// ActivityKit pairs the two by type name, so the two copies must stay byte
/// identical - they are emitted from one template in
/// 'plugins/withMoney2TimeWidgets.js', never hand-edited in 'ios/'.
///
/// Everything the extension renders as text is resolved in JS and passed
/// through, the same way the home-screen widget snapshot carries preformatted
/// labels: the extension has no access to the app's i18n catalog or its
/// currency settings.
struct Money2TimeEarningsAttributes: ActivityAttributes {
  public struct ContentState: Codable, Hashable {
    /// Money earned since 'startedAt', formatted by the app (e.g. "$42.31").
    var earnedText: String
    /// The same figure unformatted. Only 'contentTransition(.numericText)'
    /// reads it: the digit-roll animation needs a number to interpolate, and
    /// it cannot get one out of the localized string above.
    var earned: Double
    /// When the figures above were computed, in epoch milliseconds. Never
    /// drawn - it is here so two consecutive updates are never equal, since
    /// ContentState is Hashable and an update carrying an identical state can
    /// be coalesced away.
    ///
    /// A Double rather than a Date, and that is load-bearing for the push path:
    /// a pushed 'content-state' is decoded by a JSONDecoder with **default**
    /// strategies, and the default for Date is 'deferredToDate' - seconds since
    /// the 2001 reference date, not the Unix epoch every server on earth sends.
    /// A number would decode without complaint and land 31 years out. Epoch
    /// millis as a plain Double has no such ambiguity in either direction.
    var asOfMillis: Double
  }

  /// Session start, in epoch **milliseconds**, and session end likewise.
  ///
  /// Millis rather than 'Date' for exactly the reason spelled out on
  /// 'asOfMillis' above, and here it is not a nicety: a scheduled shift is
  /// started by an APNs **push-to-start**, whose 'attributes' dictionary is
  /// decoded by a JSONDecoder with default strategies. The default for a Swift
  /// 'Date' is seconds since the 2001 reference date, so a Unix timestamp would
  /// decode without complaint and put the shift 31 years out. A plain number
  /// reads the same whether the activity was raised by the app or by a push.
  ///
  /// The two dates below are computed, so they are neither encoded nor decoded
  /// and every view keeps reading 'attributes.startedAt' as before. The elapsed
  /// clock and the progress bar run from them, and those two ARE live:
  /// 'Text(timerInterval:)' and 'ProgressView(timerInterval:)' are repainted by
  /// the system itself.
  var startedAtMillis: Double
  /// iOS also force-ends any Live Activity 8 hours after it starts.
  var endsAtMillis: Double

  var startedAt: Date { Date(timeIntervalSince1970: startedAtMillis / 1000) }
  var endsAt: Date { Date(timeIntervalSince1970: endsAtMillis / 1000) }
  /// The true hourly rate this session accrues at. Never drawn: it is carried
  /// so the app can rebuild the session after a relaunch and keep counting
  /// from the rate the user actually started with, even if their wage
  /// settings changed in between.
  var hourlyRate: Double
  /// The activity's headline, the lead-in above the amount.
  var titleText: String
  /// "$18.00/hr" - the true hourly rate this session accrues at.
  var rateText: String
  /// "Ends 5:00 PM".
  var endsText: String
  /// "$180.00" - what the whole session is worth if it runs to the end. The
  /// bar fills between zero and this, so the live element reads as money
  /// rather than as an abstract proportion.
  var totalText: String
  /// Accessibility label for the refresh button. Localized in JS like the
  /// rest of the copy; the intent's own title never reaches the user.
  var refreshText: String
  /// The user's theme colour, as 0xRRGGBB, in its light and dark variants.
  /// The extension cannot read the app's theme, so the app hands both over and
  /// the card picks per appearance - a Live Activity is supposed to look like
  /// it came from the app it belongs to.
  var accentLightHex: UInt32
  var accentDarkHex: UInt32
}
`;

// Shared by the widget extension (which reads the timeline) and the app (whose
// process runs the card's refresh button), so it is emitted from one template
// into both, like the attributes above.
const LIVE_EARNINGS_FEED_SWIFT = `/// The live-earnings feed: every figure a session will ever show, precomputed.
///
/// A widget is the one iOS surface with a *timeline* - you hand the system
/// future entries and it renders each at its date with no app process, no
/// network and no push - and money accruing at a fixed rate is entirely
/// predictable. So nothing here computes money; it only looks up the frame in
/// force at a given instant. The app writes this (see
/// 'services/liveEarningsWidget.ts'), which is also what keeps currency
/// formatting where the user's settings are.
struct Money2TimeEarningsTick: Decodable {
  /// Epoch milliseconds, the same wire format the rest of the bridge uses.
  let at: Double
  let label: String
  let value: Double
  let progress: Double

  var date: Date { Date(timeIntervalSince1970: at / 1000) }
}

struct Money2TimeEarningsFeed: Decodable {
  /// False when no session is running; the widget then shows 'idleText'.
  let active: Bool
  let startedAt: Double
  let endsAt: Double
  let rateText: String
  let totalText: String
  let endsText: String
  let idleText: String
  let openUrl: String
  let ticks: [Money2TimeEarningsTick]

  /// The frame in force at 'date': the last tick that has already begun.
  /// Ticks are written in ascending order, so this stops at the first one that
  /// is still in the future.
  func tick(at date: Date) -> Money2TimeEarningsTick? {
    var current: Money2TimeEarningsTick?
    for tick in ticks {
      if tick.date <= date {
        current = tick
      } else {
        break
      }
    }
    return current ?? ticks.first
  }
}

/// One place to trace the refresh button from, since the intent can be run in
/// more than one process and only the app's can actually reach ActivityKit.
enum Money2TimeEarningsLog {
  static func refresh(_ message: String) {
    os_log("live-earnings refresh: %{public}@", log: .default, type: .info, message)
  }
}

enum Money2TimeEarningsFeedStore {
  static func load() -> Money2TimeEarningsFeed? {
    guard
      let defaults = UserDefaults(suiteName: "${APP_GROUP}"),
      let json = defaults.string(forKey: "${LIVE_EARNINGS_KEY}"),
      let data = json.data(using: .utf8)
    else { return nil }
    return try? JSONDecoder().decode(Money2TimeEarningsFeed.self, from: data)
  }
}

/// Brings the card's amount up to date from the Lock Screen, without opening
/// the app.
///
/// The whole point of 'LiveActivityIntent' is that the system runs it in the
/// *app's* process, which is what lets it call ActivityKit at all; a plain
/// 'AppIntent' would run in the extension, where 'Activity.update' is not
/// available. With 'openAppWhenRun' false on the button, tapping it never
/// leaves the Lock Screen.
///
/// It reads the figure out of the feed rather than recomputing it, so the
/// amount the button shows and the amount the widget shows come from the same
/// precomputed table and can never disagree.
@available(iOS 17.0, *)
struct Money2TimeRefreshEarningsIntent: LiveActivityIntent {
  static let title: LocalizedStringResource = "Refresh earnings"
  /// Tapping it must not leave the Lock Screen.
  static let openAppWhenRun: Bool = false

  // Deliberately NOT 'isDiscoverable = false', tempting as it looks for an
  // action that only makes sense on the card it sits on: that keeps the app's
  // copy out of the AppIntents metadata index, and the system then has nothing
  // to route to but the widget extension's copy - where 'Activity.activities'
  // is always empty, so the button silently does nothing.

  init() {}

  func perform() async throws -> some IntentResult {
    guard let feed = Money2TimeEarningsFeedStore.load() else {
      Money2TimeEarningsLog.refresh("no feed")
      return .result()
    }
    guard let activity = Activity<Money2TimeEarningsAttributes>.activities.first else {
      // Reached when the intent runs anywhere but the app's own process: an
      // extension has no view of the app's activities.
      Money2TimeEarningsLog.refresh("no activity in this process")
      return .result()
    }

    let now = Date()
    guard let tick = feed.tick(at: now) else {
      Money2TimeEarningsLog.refresh("no tick")
      return .result()
    }

    await activity.update(
      ActivityContent(
        state: Money2TimeEarningsAttributes.ContentState(
          earnedText: tick.label,
          earned: tick.value,
          asOfMillis: now.timeIntervalSince1970 * 1000),
        staleDate: nil))
    Money2TimeEarningsLog.refresh("updated to " + tick.label)
    return .result()
  }
}
`;

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function writeFileIfChanged(filePath, contents) {
  ensureDir(path.dirname(filePath));
  if (fs.existsSync(filePath) && fs.readFileSync(filePath, 'utf8') === contents) return;
  fs.writeFileSync(filePath, contents);
}

function copyFileIfChanged(sourcePath, destinationPath) {
  if (!fs.existsSync(sourcePath)) {
    // A bare ENOENT from copyFileSync buries the cause in a stack of config
    // plugin frames. Name the missing asset so the next rename is obvious.
    throw new Error(
      `withMoney2TimeWidgets: missing asset "${sourcePath}". ` +
        'A widget asset was renamed or deleted without updating this plugin.',
    );
  }
  ensureDir(path.dirname(destinationPath));
  if (
    fs.existsSync(destinationPath) &&
    fs.readFileSync(sourcePath).equals(fs.readFileSync(destinationPath))
  ) {
    return;
  }
  fs.copyFileSync(sourcePath, destinationPath);
}

/**
 * The names and descriptions in the widget picker. The extension's Swift names
 * each by its English text, which is the catalog's key.
 */
function stringCatalog() {
  const strings = {};
  for (const { name, description } of Object.values(GALLERY)) {
    for (const translations of [name, description]) {
      strings[translations.en] = {
        localizations: Object.fromEntries(
          Object.entries(translations).map(([locale, value]) => [
            // The app's "zh" is Simplified Chinese, which iOS names by script.
            locale === 'zh' ? 'zh-Hans' : locale,
            { stringUnit: { state: 'translated', value } },
          ]),
        ),
      };
    }
  }
  return JSON.stringify({ sourceLanguage: 'en', strings, version: '1.0' }, null, 2);
}

function patchMainApplication(androidRoot) {
  const candidates = [
    path.join(androidRoot, 'app/src/main/java/com/nelsongan/money2time/MainApplication.kt'),
    path.join(androidRoot, 'app/src/main/java/com/nelsongan/money2time/MainApplication.java'),
  ];
  const filePath = candidates.find((candidate) => fs.existsSync(candidate));
  if (!filePath) return;

  let source = fs.readFileSync(filePath, 'utf8');
  if (source.includes('Money2TimeWidgetPackage')) return;

  if (filePath.endsWith('.kt')) {
    source = source.replace(
      /package com\.nelsongan\.money2time\n/,
      'package com.nelsongan.money2time\n\nimport com.nelsongan.money2time.widgets.Money2TimeWidgetPackage\n',
    );
    source = source.replace(
      /(PackageList\(this\)\.packages\s*)/,
      '$1\n          .also { packages -> packages.add(Money2TimeWidgetPackage()) }',
    );
  } else {
    source = source.replace(
      /package com\.nelsongan\.money2time;\n/,
      'package com.nelsongan.money2time;\n\nimport com.nelsongan.money2time.widgets.Money2TimeWidgetPackage;\n',
    );
    source = source.replace(
      /(List<ReactPackage> packages = new PackageList\(this\)\.getPackages\(\);)/,
      '$1\n          packages.add(new Money2TimeWidgetPackage());',
    );
  }

  fs.writeFileSync(filePath, source);
}

/**
 * The Android widgets, by their name in gallery.json: the provider the launcher
 * finds a placed one by (never rename one), the cells it takes when added, and
 * the fewest it can be resized to. One that has several iPhone sizes changes
 * its face as it is resized instead.
 */
const ANDROID_WIDGETS = {
  monthly_spend: { provider: 'Money2TimeWidgetProvider', cells: [4, 2], least: [3, 2] },
  quick_add: { provider: 'Money2TimeQuickAddWidgetProvider', cells: [2, 2], least: [2, 2] },
  today: { provider: 'Money2TimeTodayWidgetProvider', cells: [2, 2], least: [2, 2] },
  ways_to_add: { provider: 'Money2TimeWaysToAddWidgetProvider', cells: [4, 1], least: [2, 1] },
  price_in_hours: {
    provider: 'Money2TimePriceInHoursWidgetProvider',
    cells: [2, 2],
    least: [2, 2],
  },
  month_overview: {
    provider: 'Money2TimeMonthOverviewWidgetProvider',
    cells: [4, 4],
    least: [3, 3],
  },
  upcoming_bills: {
    provider: 'Money2TimeUpcomingBillsWidgetProvider',
    cells: [4, 2],
    least: [2, 2],
  },
  top_categories: {
    provider: 'Money2TimeTopCategoriesWidgetProvider',
    cells: [4, 2],
    least: [3, 2],
  },
  past_7_days: { provider: 'Money2TimeWeeklyExpenseWidgetProvider', cells: [4, 2], least: [3, 2] },
  calendar: { provider: 'Money2TimeCalendarWidgetProvider', cells: [4, 4], least: [3, 3] },
  goal: { provider: 'Money2TimeGoalWidgetProvider', cells: [4, 2], least: [2, 2] },
  work_days: { provider: 'Money2TimeWorkDaysWidgetProvider', cells: [4, 2], least: [3, 2] },
  money_chick: { provider: 'Money2TimeMoneyChickWidgetProvider', cells: [2, 2], least: [2, 2] },
  savings_rate: { provider: 'Money2TimeSavingsRateWidgetProvider', cells: [4, 2], least: [2, 2] },
  savings_history: {
    provider: 'Money2TimeSavingsHistoryWidgetProvider',
    cells: [4, 4],
    least: [3, 3],
  },
  budget: { provider: 'Money2TimeBudgetRingWidgetProvider', cells: [2, 2], least: [2, 2] },
  budget_breakdown: {
    provider: 'Money2TimeBudgetBreakdownWidgetProvider',
    cells: [4, 4],
    least: [3, 2],
  },
};

/** The folder Android looks for a language's strings in. */
const ANDROID_STRINGS_FOLDER = {
  en: 'values',
  fil: 'values-b+fil',
  id: 'values-in',
  'zh-Hant': 'values-b+zh+Hant',
};

/** The launcher's own rule of thumb for the width or height of some cells. */
const cellsToDp = (cells) => cells * 70 - 30;

const xmlText = (text) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/(['"\\])/g, '\\$1');

function androidProviderInfo(name, { cells, least }) {
  return `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
  android:minWidth="${cellsToDp(cells[0])}dp"
  android:minHeight="${cellsToDp(cells[1])}dp"
  android:targetCellWidth="${cells[0]}"
  android:targetCellHeight="${cells[1]}"
  android:minResizeWidth="${cellsToDp(least[0])}dp"
  android:minResizeHeight="${cellsToDp(least[1])}dp"
  android:resizeMode="horizontal|vertical"
  android:updatePeriodMillis="0"
  android:initialLayout="@layout/m2t_widget"
  android:description="@string/m2t_widget_${name}_description"
  android:previewImage="@drawable/m2t_widget_preview_${name}"
  android:widgetCategory="home_screen" />
`;
}

function androidStrings(locale) {
  const lines = Object.keys(ANDROID_WIDGETS).flatMap((name) => {
    const { name: title, description } = GALLERY[name];
    return [
      `  <string name="m2t_widget_${name}">${xmlText(title[locale])}</string>`,
      `  <string name="m2t_widget_${name}_description">${xmlText(description[locale])}</string>`,
    ];
  });
  return `<?xml version="1.0" encoding="utf-8"?>
<resources>
${lines.join('\n')}
</resources>
`;
}

function addAndroidWidgetReceivers(config) {
  return withAndroidManifest(config, (cfg) => {
    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(cfg.modResults);
    const names = new Set(
      Object.values(ANDROID_WIDGETS).map(({ provider }) => `.widgets.${provider}`),
    );
    const others = (app.receiver ?? []).filter(({ $ }) => !names.has($?.['android:name']));
    app.receiver = [
      ...others,
      ...Object.entries(ANDROID_WIDGETS).map(([name, { provider }]) => ({
        $: {
          'android:name': `.widgets.${provider}`,
          'android:exported': 'false',
          'android:label': `@string/m2t_widget_${name}`,
        },
        'intent-filter': [
          {
            action: [
              'android.appwidget.action.APPWIDGET_UPDATE',
              // One of them turns them all to another day (WidgetClock).
              ...(provider === ANDROID_WIDGETS.monthly_spend.provider
                ? ['android.intent.action.TIME_SET', 'android.intent.action.TIMEZONE_CHANGED']
                : []),
            ].map((action) => ({ $: { 'android:name': action } })),
          },
        ],
        'meta-data': [
          {
            $: {
              'android:name': 'android.appwidget.provider',
              'android:resource': `@xml/m2t_widget_${name}`,
            },
          },
        ],
      })),
    ];
    return cfg;
  });
}

/** Every file under a folder, by its path from there. */
function filesUnder(dir, from = dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(dir, entry.name);
    return entry.isDirectory() ? filesUnder(entryPath, from) : [path.relative(from, entryPath)];
  });
}

function addAndroidWidgetFiles(config) {
  return withDangerousMod(config, [
    'android',
    (cfg) => {
      const projectRoot = cfg.modRequest.projectRoot;
      const androidRoot = path.join(projectRoot, 'android');
      const kotlinRoot = path.join(
        androidRoot,
        'app/src/main/java/com/nelsongan/money2time/widgets',
      );
      const resRoot = path.join(androidRoot, 'app/src/main/res');
      const copy = (from, to) => copyFileIfChanged(from, path.join(resRoot, to));

      for (const file of filesUnder(path.join(ANDROID_SOURCES_DIR, 'kotlin'))) {
        copyFileIfChanged(
          path.join(ANDROID_SOURCES_DIR, 'kotlin', file),
          path.join(kotlinRoot, file),
        );
      }
      for (const file of filesUnder(path.join(ANDROID_SOURCES_DIR, 'res'))) {
        copy(path.join(ANDROID_SOURCES_DIR, 'res', file), file);
      }
      for (const [name, asset] of Object.entries(WIDGET_IMAGES)) {
        copy(path.join(projectRoot, asset), `drawable-nodpi/m2t_${name.replace(/-/g, '_')}`);
      }
      for (const [weight, file] of [
        ['semibold', '600SemiBold/WorkSans_600SemiBold.ttf'],
        ['bold', '700Bold/WorkSans_700Bold.ttf'],
      ]) {
        const font = require.resolve(`@expo-google-fonts/work-sans/${file}`, {
          paths: [projectRoot],
        });
        copy(font, `font/m2t_work_sans_${weight}.ttf`);
      }
      writeFileIfChanged(path.join(resRoot, 'raw/m2t_widget_sample.json'), sampleJson());
      // The pictures are looked up by name, which resource shrinking cannot see.
      writeFileIfChanged(
        path.join(resRoot, 'raw/m2t_widget_keep.xml'),
        `<?xml version="1.0" encoding="utf-8"?>
<resources xmlns:tools="http://schemas.android.com/tools" tools:keep="@drawable/m2t_*" />
`,
      );
      for (const [name, widget] of Object.entries(ANDROID_WIDGETS)) {
        // Shown until the app draws the picker's previews itself, which needs
        // Android 15. Cut from those, in English and dollars.
        copy(
          path.join(ANDROID_SOURCES_DIR, 'previews', `${name}.webp`),
          `drawable-nodpi/m2t_widget_preview_${name}.webp`,
        );
        writeFileIfChanged(
          path.join(resRoot, `xml/m2t_widget_${name}.xml`),
          androidProviderInfo(name, widget),
        );
      }
      for (const locale of Object.keys(GALLERY.today.name)) {
        const folder = ANDROID_STRINGS_FOLDER[locale] ?? `values-${locale}`;
        writeFileIfChanged(
          path.join(resRoot, folder, 'm2t_widget_strings.xml'),
          androidStrings(locale),
        );
      }
      patchMainApplication(androidRoot);

      return cfg;
    },
  ]);
}

function addIosWidgetFiles(config) {
  return withDangerousMod(config, [
    'ios',
    (cfg) => {
      const projectRoot = cfg.modRequest.projectRoot;
      const iosRoot = path.join(projectRoot, 'ios/Money2TimeWidget');
      const appRoot = path.join(projectRoot, 'ios/Money2Time');

      for (const file of iosSources()) {
        copyFileIfChanged(path.join(IOS_SOURCES_DIR, file), path.join(iosRoot, file));
      }
      copyFileIfChanged(
        path.join(IOS_SOURCES_DIR, INTENTS_FILE),
        path.join(appRoot, APP_INTENTS_FILE),
      );
      for (const [name, asset] of Object.entries(WIDGET_IMAGES)) {
        copyFileIfChanged(path.join(projectRoot, asset), path.join(iosRoot, name));
      }
      writeFileIfChanged(path.join(iosRoot, STRING_CATALOG), stringCatalog());
      writeFileIfChanged(
        path.join(iosRoot, 'WidgetSample.swift'),
        `/// Generated from plugins/widgets/sample.json.
let sampleSnapshotJSON = ${JSON.stringify(sampleJson())}
`,
      );

      writeFileIfChanged(
        path.join(iosRoot, 'Info.plist'),
        `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleDevelopmentRegion</key>
  <string>$(DEVELOPMENT_LANGUAGE)</string>
  <key>CFBundleDisplayName</key>
  <string>Money2Time</string>
  <key>CFBundleExecutable</key>
  <string>$(EXECUTABLE_NAME)</string>
  <key>CFBundleIdentifier</key>
  <string>$(PRODUCT_BUNDLE_IDENTIFIER)</string>
  <key>CFBundleInfoDictionaryVersion</key>
  <string>6.0</string>
  <key>CFBundleName</key>
  <string>$(PRODUCT_NAME)</string>
  <key>CFBundlePackageType</key>
  <string>$(PRODUCT_BUNDLE_PACKAGE_TYPE)</string>
  <key>CFBundleShortVersionString</key>
  <string>$(MARKETING_VERSION)</string>
  <key>CFBundleVersion</key>
  <string>$(CURRENT_PROJECT_VERSION)</string>
  <key>NSExtension</key>
  <dict>
    <key>NSExtensionPointIdentifier</key>
    <string>com.apple.widgetkit-extension</string>
  </dict>
</dict>
</plist>
`,
      );

      writeFileIfChanged(
        path.join(iosRoot, 'Money2TimeWidget.entitlements'),
        `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>com.apple.security.application-groups</key>
  <array>
    <string>${APP_GROUP}</string>
  </array>
</dict>
</plist>
`,
      );

      writeFileIfChanged(
        path.join(appRoot, 'Money2TimeWidgetModule.swift'),
        `import Foundation
import React
import WidgetKit

@objc(Money2TimeWidget)
class Money2TimeWidget: NSObject {
  @objc
  static func requiresMainQueueSetup() -> Bool {
    false
  }

  @objc(writeSnapshot:resolver:rejecter:)
  func writeSnapshot(
    _ json: String,
    resolver resolve: RCTPromiseResolveBlock,
    rejecter reject: RCTPromiseRejectBlock
  ) {
    guard let defaults = UserDefaults(suiteName: "${APP_GROUP}") else {
      reject("widget_app_group_unavailable", "Money2Time widget App Group is unavailable.", nil)
      return
    }

    defaults.set(json, forKey: "${SNAPSHOT_KEY}")
    defaults.synchronize()
    WidgetCenter.shared.reloadAllTimelines()
    resolve(nil)
  }

  /// The made-up month the widget gallery shows, in the user's own language,
  /// currency and theme. Nothing is reloaded: no placed widget reads it.
  @objc(writeGallery:resolver:rejecter:)
  func writeGallery(
    _ json: String,
    resolver resolve: RCTPromiseResolveBlock,
    rejecter reject: RCTPromiseRejectBlock
  ) {
    guard let defaults = UserDefaults(suiteName: "${APP_GROUP}") else {
      reject("widget_app_group_unavailable", "Money2Time widget App Group is unavailable.", nil)
      return
    }

    defaults.set(json, forKey: "${GALLERY_KEY}")
    resolve(true)
  }

  /// Hands the live-earnings widget its precomputed timeline. Only that
  /// widget's kind is reloaded: this fires on every foreground transition
  /// while a session runs, and rebuilding every snapshot widget each time
  /// would spend the reload budget on work none of them need.
  @objc(writeLiveEarnings:resolver:rejecter:)
  func writeLiveEarnings(
    _ json: String,
    resolver resolve: RCTPromiseResolveBlock,
    rejecter reject: RCTPromiseRejectBlock
  ) {
    guard let defaults = UserDefaults(suiteName: "${APP_GROUP}") else {
      reject("widget_app_group_unavailable", "Money2Time widget App Group is unavailable.", nil)
      return
    }

    defaults.set(json, forKey: "${LIVE_EARNINGS_KEY}")
    defaults.synchronize()
    WidgetCenter.shared.reloadTimelines(ofKind: "${LIVE_EARNINGS_WIDGET_KIND}")
    resolve(nil)
  }

  @objc(reloadAll:rejecter:)
  func reloadAll(
    _ resolve: RCTPromiseResolveBlock,
    rejecter reject: RCTPromiseRejectBlock
  ) {
    WidgetCenter.shared.reloadAllTimelines()
    resolve(nil)
  }

  /// The link whose tap started the app, if one did. From here on the app
  /// follows links as they come.
  @objc(takeWaitingLink:rejecter:)
  func takeWaitingLink(
    _ resolve: @escaping RCTPromiseResolveBlock,
    rejecter reject: @escaping RCTPromiseRejectBlock
  ) {
    Task { @MainActor in resolve(AppLinks.takeWaiting()) }
  }
}
`,
      );

      writeFileIfChanged(
        path.join(appRoot, 'Money2TimeLiveEarningsIntent.swift'),
        `import ActivityKit
import AppIntents
import Foundation
import os

${LIVE_EARNINGS_FEED_SWIFT}`,
      );

      writeFileIfChanged(
        path.join(appRoot, 'Money2TimeWidgetModule.m'),
        `#import <React/RCTBridgeModule.h>

@interface RCT_EXTERN_MODULE(Money2TimeWidget, NSObject)

RCT_EXTERN_METHOD(writeSnapshot:(NSString *)json
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

RCT_EXTERN_METHOD(writeGallery:(NSString *)json
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

RCT_EXTERN_METHOD(writeLiveEarnings:(NSString *)json
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

RCT_EXTERN_METHOD(reloadAll:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

RCT_EXTERN_METHOD(takeWaitingLink:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

@end
`,
      );

      writeFileIfChanged(
        path.join(iosRoot, 'Money2TimeLiveEarnings.swift'),
        `import ActivityKit
import AppIntents
import os
import SwiftUI
import UIKit
import WidgetKit

${LIVE_ACTIVITY_ATTRIBUTES_SWIFT}
${LIVE_EARNINGS_FEED_SWIFT}
// MARK: - Theme
//
// The card borrows the user's own theme colour (Apple: a Live Activity should
// feel visually connected to the app through shared colours), and spends it on
// exactly one thing - the earned amount - so the number is what the eye lands
// on. Everything else is '.primary' / '.secondary', which are the only colours
// that stay legible both over the Lock Screen and in light contexts.

private extension Color {
  init(liveHex: UInt32) {
    self.init(
      .sRGB,
      red: Double((liveHex >> 16) & 0xFF) / 255,
      green: Double((liveHex >> 8) & 0xFF) / 255,
      blue: Double(liveHex & 0xFF) / 255,
      opacity: 1)
  }

  static func liveAdaptive(light: UInt32, dark: UInt32) -> Color {
    Color(
      UIColor { traits in
        traits.userInterfaceStyle == .dark
          ? UIColor(Color(liveHex: dark))
          : UIColor(Color(liveHex: light))
      })
  }
}

private func liveAccent(_ attributes: Money2TimeEarningsAttributes) -> Color {
  Color.liveAdaptive(light: attributes.accentLightHex, dark: attributes.accentDarkHex)
}

private func liveRange(_ attributes: Money2TimeEarningsAttributes) -> ClosedRange<Date> {
  let start = attributes.startedAt
  let end = attributes.endsAt
  return start <= end ? start...end : start...start.addingTimeInterval(1)
}

/// Where a tap on the card lands. Without this the card only foregrounds the
/// app on whatever screen it was left on, which is rarely the one the person
/// tapping a running session wants. Same route the ticker widget opens, so
/// both surfaces for one session agree.
private let liveEarningsOpenUrl = URL(string: "money2time://live-earnings")

// MARK: - Pieces

private struct LiveBadge: View {
  let text: String

  var body: some View {
    Text(text)
      .font(.system(size: 12.5, weight: .semibold, design: .rounded))
      .foregroundStyle(.secondary)
      .lineLimit(1)
  }
}

private struct SessionBar: View {
  let range: ClosedRange<Date>
  let accent: Color

  var body: some View {
    // Live without an update: the system fills this from the two dates alone,
    // which is what keeps the card from ever looking frozen between refreshes.
    ProgressView(
      timerInterval: range,
      countsDown: false,
      label: { EmptyView() },
      currentValueLabel: { EmptyView() }
    )
    .progressViewStyle(.linear)
    .tint(accent)
  }
}

/// Elapsed clock and the session end, side by side on their own row.
///
/// The clock lives down here at footnote size on purpose. Next to the big
/// amount it had to fight for width, and a 'Text(timerInterval:)' that is not
/// given the width it reserved silently renders '1:--' instead of the time.
private struct SessionFooter: View {
  let range: ClosedRange<Date>
  let endsText: String

  var body: some View {
    HStack(spacing: 8) {
      // The clock gets a fixed box, and both halves of that are load-bearing.
      //
      // A 'Text(timerInterval:)' reserves the width of the widest time its
      // range can reach ("3:59:59" on a four-hour session) and renders "3:--"
      // the moment it is handed less, which is what the Lock Screen did - it is
      // narrower there than in Notification Center. So the clock has to be
      // given its width rather than left to compete for it.
      //
      // But that reservation must be FINITE. 'fixedSize(horizontal: true)' is
      // the obvious way to say "take what you need" and it proposes an
      // unspecified width instead; the system's own ideal width for a timer
      // text is not finite there, and the nan came back out through the
      // sibling progress bar as 'view origin is invalid: (nan, 3.0)' - a trap
      // in SwiftUI's layout that killed WidgetRenderer_Activities outright.
      // That crash takes every presentation of the activity with it: the whole
      // card and every Dynamic Island state render as blank black.
      //
      // 72pt fits "0:00:00" at this size with room to spare, and leaves the
      // end time the rest of the row.
      Text(timerInterval: range, countsDown: false)
        .monospacedDigit()
        .lineLimit(1)
        .frame(width: 72, alignment: .leading)
      Spacer(minLength: 8)
      Text(endsText)
        .lineLimit(1)
        .minimumScaleFactor(0.8)
    }
    .font(.system(size: 12.5, weight: .medium, design: .rounded))
    .foregroundStyle(.secondary)
  }
}

/// The card's one interactive element.
///
/// A Live Activity cannot repaint its own money figure - only time-derived
/// views redraw without an update - so this is the manual lever: the intent
/// runs in the app's process (that is what 'LiveActivityIntent' buys) and
/// pushes the current amount, all without leaving the Lock Screen or waking
/// the app to the foreground.
@available(iOS 17.0, *)
private struct RefreshEarningsButton: View {
  let accent: Color
  let label: String

  var body: some View {
    Button(intent: Money2TimeRefreshEarningsIntent()) {
      Image(systemName: "arrow.clockwise")
        .font(.system(size: 12, weight: .bold))
        .foregroundStyle(accent)
        .frame(width: 28, height: 28)
        .background(Circle().fill(.quaternary))
    }
    .buttonStyle(.plain)
    .accessibilityLabel(Text(label))
  }
}

/// The hero number. 'numericText' is Apple's own recommendation for a counting
/// figure: the digits that changed roll over instead of the whole string
/// swapping, which is what makes the update read as counting rather than
/// blinking.
private struct EarnedAmount: View {
  let text: String
  let value: Double
  let accent: Color
  let size: CGFloat

  var body: some View {
    Text(text)
      .font(.system(size: size, weight: .heavy, design: .rounded))
      .monospacedDigit()
      .contentTransition(.numericText(value: value))
      .lineLimit(1)
      .minimumScaleFactor(0.5)
      .foregroundStyle(accent)
  }
}

// MARK: - Lock Screen / banner

private struct LiveEarningsLockScreenView: View {
  let context: ActivityViewContext<Money2TimeEarningsAttributes>

  var body: some View {
    let accent = liveAccent(context.attributes)

    VStack(alignment: .leading, spacing: 8) {
      HStack(alignment: .center, spacing: 8) {
        // The headline is a sentence now, not a one-word badge, so it takes
        // the row's space first: if anything has to truncate on a narrow
        // device it should be the rate, which the card repeats nowhere else
        // but which is the lesser of the two.
        LiveBadge(text: context.attributes.titleText)
          .layoutPriority(1)
        Spacer(minLength: 8)
        Text(context.attributes.rateText)
          .font(.system(size: 12.5, weight: .medium, design: .rounded))
          .foregroundStyle(.secondary)
          .lineLimit(1)
      }

      // The amount leads the row and takes its space first. What sits beside
      // it is deliberately static: a 'Text(timerInterval:)' here would reserve
      // the width of the widest time it could ever show and shove the amount
      // off the row entirely, which is why the clock stays in the footer.
      HStack(alignment: .firstTextBaseline, spacing: 8) {
        EarnedAmount(
          text: context.state.earnedText,
          value: context.state.earned,
          accent: accent,
          size: 40)
          .layoutPriority(1)

        // Scales the bar below into money: without it the fill is an abstract
        // proportion, and the one element that moves on its own says nothing
        // about what has been earned.
        Text(context.attributes.totalText)
          .font(.system(size: 13, weight: .medium, design: .rounded))
          .foregroundStyle(.secondary)
          .lineLimit(1)

        Spacer(minLength: 4)

        if #available(iOS 17.0, *) {
          RefreshEarningsButton(
            accent: accent,
            label: context.attributes.refreshText)
        }
      }

      SessionBar(range: liveRange(context.attributes), accent: accent)
        .padding(.top, 2)

      SessionFooter(
        range: liveRange(context.attributes),
        endsText: context.attributes.endsText)
    }
    // Apple's spec for a Lock Screen Live Activity: 14pt margins all round.
    .padding(14)
  }
}

// MARK: - Widget

struct Money2TimeLiveEarningsWidget: Widget {
  var body: some WidgetConfiguration {
    ActivityConfiguration(for: Money2TimeEarningsAttributes.self) { context in
      LiveEarningsLockScreenView(context: context)
        // No background tint on purpose: the system material is what the rest
        // of the iOS 26 Lock Screen is made of, and a flat colour behind this
        // card makes it the one opaque brick in the stack. The foreground
        // colour still drives the auto-generated dismiss button.
        .activitySystemActionForegroundColor(liveAccent(context.attributes))
        .widgetURL(liveEarningsOpenUrl)
    } dynamicIsland: { context in
      let accent = liveAccent(context.attributes)

      return DynamicIsland {
        DynamicIslandExpandedRegion(.leading) {
          EarnedAmount(
            text: context.state.earnedText,
            value: context.state.earned,
            accent: accent,
            size: 26)
            .padding(.leading, 4)
        }
        DynamicIslandExpandedRegion(.trailing) {
          Text(context.attributes.rateText)
            .font(.system(size: 13, weight: .semibold, design: .rounded))
            .foregroundStyle(.secondary)
            .lineLimit(1)
            .padding(.trailing, 4)
        }
        DynamicIslandExpandedRegion(.bottom) {
          VStack(spacing: 7) {
            SessionBar(range: liveRange(context.attributes), accent: accent)
            SessionFooter(
              range: liveRange(context.attributes),
              endsText: context.attributes.endsText)
          }
          .padding(.top, 2)
          // The expanded region runs edge to edge, and its corners clip: without
          // this the clock loses its first digit and the end time loses its
          // last letter.
          .padding(.horizontal, 6)
        }
      } compactLeading: {
        EarnedAmount(
          text: context.state.earnedText,
          value: context.state.earned,
          accent: accent,
          size: 13)
          .frame(maxWidth: 64)
      } compactTrailing: {
        Text(timerInterval: liveRange(context.attributes), countsDown: false)
          .font(.system(size: 13, weight: .semibold, design: .rounded))
          .monospacedDigit()
          .lineLimit(1)
          .frame(maxWidth: 68)
          .multilineTextAlignment(.trailing)
          .foregroundStyle(.secondary)
      } minimal: {
        // A ring rather than a logo: the HIG asks the minimal state to still
        // say something about the activity, and this one fills itself from the
        // session dates, so it is both informative and alive.
        ProgressView(
          timerInterval: liveRange(context.attributes),
          countsDown: false,
          label: { EmptyView() },
          currentValueLabel: { EmptyView() }
        )
        .progressViewStyle(.circular)
        .tint(accent)
      }
      .keylineTint(accent)
      .widgetURL(liveEarningsOpenUrl)
    }
  }
}

// MARK: - Live earnings widget
//
// The counterpart to the card above, and the only one of the two whose figure
// moves by itself. A Live Activity repaints just its time-derived views, so
// its amount is only ever as fresh as the last update; a widget, by contrast,
// is handed a *timeline* of future entries and the system renders each at its
// date with no app process involved. Money accruing at a fixed rate is
// perfectly predictable, so the app precomputes the whole session (see
// 'features/widgets/lib/liveEarningsWidget.ts') and the number climbs on its
// own on the Lock Screen.

/// Stands in only before the app has ever written a feed - the widget gallery
/// on a fresh install. Everything else the widget says is localized in JS.
private let earningsTickerIdleFallback = "Not tracking"

private struct EarningsTickerEntry: TimelineEntry {
  let date: Date
  let feed: Money2TimeEarningsFeed?
  let tick: Money2TimeEarningsTick?
  /// How the user set their widgets to look, which the app writes with the
  /// figures of the others.
  let look: WidgetSnapshot?

  var isRunning: Bool { feed?.active == true && tick != nil }
  var amountText: String {
    guard let tick, isRunning else { return feed?.idleText ?? earningsTickerIdleFallback }
    return look?.hideAmounts == true ? "••••" : tick.label
  }
  /// The hourly value, which is money too.
  var captionText: String {
    isRunning && look?.hideAmounts != true ? (feed?.rateText ?? "") : ""
  }
  var footnoteText: String { isRunning ? (feed?.endsText ?? "") : "" }
  var progress: Double { min(max(tick?.progress ?? 0, 0), 1) }

  var url: URL? { URL(string: feed?.openUrl ?? "money2time://live-earnings") }
}

private struct EarningsTickerProvider: TimelineProvider {
  func placeholder(in context: Context) -> EarningsTickerEntry {
    entry(at: Date())
  }

  func getSnapshot(in context: Context, completion: @escaping (EarningsTickerEntry) -> Void) {
    let current = entry(at: Date())
    completion(context.isPreview && !current.isRunning ? sample() ?? current : current)
  }

  /// The gallery shows a clock that runs, whether or not one does: what the
  /// other widgets' sample spent today, earned at the hourly value of that sample.
  private func sample() -> EarningsTickerEntry? {
    guard
      let look = WidgetStore.gallerySnapshot(), let earned = look.today,
      let hour = look.priceInHours
    else { return nil }
    let feed = Money2TimeEarningsFeed(
      active: true, startedAt: 0, endsAt: 0, rateText: hour.titleLabel, totalText: "",
      endsText: "", idleText: "", openUrl: "money2time://live-earnings", ticks: [])
    // An hour and a half into a day of eight.
    let tick = Money2TimeEarningsTick(at: 0, label: earned.amountLabel, value: 0, progress: 0.2)
    return EarningsTickerEntry(date: Date(), feed: feed, tick: tick, look: look)
  }

  func getTimeline(
    in context: Context,
    completion: @escaping (Timeline<EarningsTickerEntry>) -> Void
  ) {
    let now = Date()
    let feed = Money2TimeEarningsFeedStore.load()
    let look = WidgetStore.snapshot()

    guard let feed, feed.active, !feed.ticks.isEmpty else {
      let idle = EarningsTickerEntry(date: now, feed: feed, tick: nil, look: look)
      completion(Timeline(entries: [idle], policy: .never))
      return
    }

    // The first entry is 'now' rather than the next tick, so the widget is
    // right the instant it reloads instead of holding the previous figure
    // until the following minute.
    var entries = [EarningsTickerEntry(date: now, feed: feed, tick: feed.tick(at: now), look: look)]
    for tick in feed.ticks where tick.date > now {
      entries.append(EarningsTickerEntry(date: tick.date, feed: feed, tick: tick, look: look))
    }

    // '.never': the app rewrites the feed on every foreground transition, and
    // the last entry is the session's final total - so a timeline that runs
    // out leaves the right answer on screen rather than a stale one.
    completion(Timeline(entries: entries, policy: .never))
  }

  private func entry(at date: Date) -> EarningsTickerEntry {
    let feed = Money2TimeEarningsFeedStore.load()
    let tick = feed?.active == true ? feed?.tick(at: date) : nil
    return EarningsTickerEntry(date: date, feed: feed, tick: tick, look: WidgetStore.snapshot())
  }
}

private extension View {
  @ViewBuilder
  func earningsTickerBackground(_ color: Color) -> some View {
    if #available(iOSApplicationExtension 17.0, *) {
      self.containerBackground(color, for: .widget)
    } else {
      self.background(color)
    }
  }
}

/// Lock Screen, below the clock. Accessory widgets are rendered in a single
/// vibrant tint, so this one spends its space on size and hierarchy rather
/// than colour, which would be thrown away.
private struct EarningsTickerRectangular: View {
  let entry: EarningsTickerEntry

  var body: some View {
    VStack(alignment: .leading, spacing: 1) {
      if !entry.captionText.isEmpty {
        Text(entry.captionText)
          .font(.system(size: 12, weight: .medium, design: .rounded))
          .lineLimit(1)
      }
      Text(entry.amountText)
        .font(.system(size: 21, weight: .heavy, design: .rounded))
        .minimumScaleFactor(0.5)
        .lineLimit(1)
        .widgetAccentable()
      if entry.isRunning {
        ProgressView(value: entry.progress)
          .progressViewStyle(.linear)
      }
    }
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
  }
}

private struct EarningsTickerCircular: View {
  let entry: EarningsTickerEntry

  @ViewBuilder
  var body: some View {
    if entry.isRunning {
      Gauge(value: entry.progress) {
        EmptyView()
      } currentValueLabel: {
        Text(entry.amountText)
          .font(.system(size: 13, weight: .semibold, design: .rounded))
          .minimumScaleFactor(0.4)
          .lineLimit(1)
      }
      .gaugeStyle(.accessoryCircular)
    } else {
      // A sentence like "Not tracking" cannot be squeezed into a circular
      // complication at any legible size, so idle says the same thing with a
      // glyph instead of shrinking text to nothing.
      Image(systemName: "clock")
        .font(.system(size: 18, weight: .semibold))
    }
  }
}

/// Home Screen and StandBy, in the palette of the other widgets.
private struct EarningsTickerSmall: View {
  let entry: EarningsTickerEntry
  @Environment(\\.colorScheme) private var scheme
  @Environment(\\.widgetRenderingMode) private var mode
  @Environment(\\.showsWidgetContainerBackground) private var hasGround

  var body: some View {
    let style = WidgetStyle.resolve(
      entry.look, scheme: scheme, mode: mode, hasGround: hasGround)
    VStack(alignment: .leading, spacing: 6) {
      if !entry.captionText.isEmpty { WidgetCaption(text: entry.captionText, style: style) }

      // Idle drops out of the hero treatment: "Not tracking" set at 27pt heavy
      // reads as something having gone wrong rather than as nothing running.
      Text(entry.amountText)
        .font(
          .system(
            size: entry.isRunning ? 27 : 17,
            weight: entry.isRunning ? .heavy : .semibold,
            design: .rounded))
        .foregroundStyle(entry.isRunning ? style.accent : style.soft)
        .minimumScaleFactor(0.5)
        .lineLimit(1)

      if entry.isRunning {
        WidgetBar(ratio: entry.progress, color: style.accent, height: 8, style: style)
      }

      Spacer(minLength: 0)

      if !entry.footnoteText.isEmpty {
        WidgetCaption(text: entry.footnoteText, size: 11.5, style: style)
      }
    }
    .padding(14)
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    .earningsTickerBackground(style.ground)
  }
}

private struct EarningsTickerRoot: View {
  @Environment(\\.widgetFamily) private var family
  let entry: EarningsTickerEntry

  var body: some View {
    content
      .widgetURL(entry.url)
  }

  @ViewBuilder
  private var content: some View {
    switch family {
    case .accessoryCircular:
      EarningsTickerCircular(entry: entry)
    case .accessoryInline:
      // Inline sits beside the Lock Screen clock and takes a single view, so
      // it gets the one thing worth saying there.
      Text(entry.amountText)
    case .accessoryRectangular:
      EarningsTickerRectangular(entry: entry)
    default:
      EarningsTickerSmall(entry: entry)
    }
  }
}

struct Money2TimeEarningsTickerWidget: Widget {
  // Matches the kind the app reloads after writing a feed.
  let kind = "${LIVE_EARNINGS_WIDGET_KIND}"

  var body: some WidgetConfiguration {
    StaticConfiguration(kind: kind, provider: EarningsTickerProvider()) { entry in
      EarningsTickerRoot(entry: entry)
    }
    .configurationDisplayName("Live Earnings")
    .description("Your pay counting up while the clock runs.")
    .supportedFamilies([.systemSmall, .accessoryRectangular, .accessoryCircular, .accessoryInline])
    .contentMarginsDisabled()
  }
}
`,
      );

      writeFileIfChanged(
        path.join(appRoot, 'Money2TimeLiveActivityModule.swift'),
        `import ActivityKit
import Foundation
import React

${LIVE_ACTIVITY_ATTRIBUTES_SWIFT}
@objc(Money2TimeLiveActivity)
class Money2TimeLiveActivity: NSObject {
  @objc
  static func requiresMainQueueSetup() -> Bool {
    false
  }

  private typealias EarningsActivity = Activity<Money2TimeEarningsAttributes>

  /// The device's push-to-start token, hex-encoded.
  ///
  /// This one belongs to the activity *type*, not to any card: it is how the
  /// Worker raises a scheduled shift on a phone that is not running the app.
  /// It survives every card started from it, and iOS may rotate it, which is
  /// why the app re-registers it on every foreground.
  private static var observedPushToStartToken: String?

  /// The update token of the running card, remembered by activity id.
  ///
  /// 'activity.pushToken' is nil for a moment after a card appears, and the
  /// moment that matters most is a card raised by a push while the app was not
  /// running: iOS wakes the app for a few seconds, and if that read comes back
  /// nil the amount cannot be pushed until the user next opens the app. So the
  /// stream is observed and the answer cached, and 'describe' falls back to it.
  private static var observedUpdateToken: (activityId: String, token: String)?

  private static var observing = false

  /// Set while the manual start path is between ending the old card and
  /// requesting the new one.
  ///
  /// Without it the reaper below could see that pair as a duplicate and end the
  /// card the user just asked for - the one failure here that would be visible
  /// on every single tap of Start.
  private static var startingByHand = false

  /// Starts the token observers, once per process.
  ///
  /// Called from 'init', so the first JS call into this module arms it - which
  /// on a background wake is the app's own startup, well before anything asks
  /// what is running. Both sequences replay their current value to a late
  /// subscriber, so arming late costs nothing.
  private static func beginObserving() {
    guard !observing else { return }
    observing = true

    if #available(iOS 17.2, *) {
      Task {
        for await data in EarningsActivity.pushToStartTokenUpdates {
          observedPushToStartToken = hexString(data)
        }
      }
    }

    Task {
      for await activity in EarningsActivity.activityUpdates {
        await reapDuplicates()
        Task {
          for await data in activity.pushTokenUpdates {
            observedUpdateToken = (activity.id, hexString(data))
          }
        }
      }
    }
  }

  /// Leaves at most one card up.
  ///
  /// A push-to-start raises a card whether or not one is already running. The
  /// Worker will not send one to an account that has a session registered, but
  /// it cannot see a session the app never got as far as registering, so this
  /// is the backstop.
  ///
  /// The one that has been accruing longest survives: a shift already in
  /// progress is the one with something to lose, and a scheduled start that
  /// slipped past the server's check would otherwise reset it to zero. The flag
  /// above is what makes that safe - the deliberate replacement in 'start'
  /// below is the only other way two of these ever coexist.
  private static func reapDuplicates() async {
    guard !startingByHand else { return }
    let running = EarningsActivity.activities.filter { $0.activityState == .active }
    guard running.count > 1 else { return }
    let keep = running.min { $0.attributes.startedAtMillis < $1.attributes.startedAtMillis }
    for activity in running where activity.id != keep?.id {
      await activity.end(nil, dismissalPolicy: .immediate)
    }
  }

  override init() {
    super.init()
    Money2TimeLiveActivity.beginObserving()
  }

  private static func date(_ payload: NSDictionary, _ key: String) -> Date? {
    guard let millis = payload[key] as? NSNumber else { return nil }
    return Date(timeIntervalSince1970: millis.doubleValue / 1000)
  }

  private static func text(_ payload: NSDictionary, _ key: String) -> String {
    (payload[key] as? String) ?? ""
  }

  private static func number(_ payload: NSDictionary, _ key: String) -> Double {
    (payload[key] as? NSNumber)?.doubleValue ?? 0
  }

  private static func hex(_ payload: NSDictionary, _ key: String, fallback: UInt32) -> UInt32 {
    guard let value = payload[key] as? NSNumber else { return fallback }
    return UInt32(truncatingIfNeeded: value.intValue)
  }

  /// ActivityKit hands the push token over as raw bytes; APNs addresses a
  /// device by their hex.
  private static func hexString(_ data: Data) -> String {
    data.map { String(format: "%02x", $0) }.joined()
  }

  private static func describe(_ activity: EarningsActivity) -> [String: Any] {
    var payload: [String: Any] = [
      "id": activity.id,
      "startedAt": activity.attributes.startedAtMillis,
      "endsAt": activity.attributes.endsAtMillis,
      "hourlyRate": activity.attributes.hourlyRate,
      "earnedText": activity.content.state.earnedText,
    ]
    // Carried on every read, not just on start: ActivityKit can rotate a token
    // mid-session, and the app re-registers whenever it sees a new one. The
    // observed fallback covers the seconds right after a card appears, when
    // 'pushToken' is still nil - see 'observedUpdateToken'.
    if let token = activity.pushToken {
      payload["pushToken"] = hexString(token)
    } else if let observed = observedUpdateToken, observed.activityId == activity.id {
      payload["pushToken"] = observed.token
    }
    return payload
  }

  /// Whether the device can show Live Activities at all, and whether the user
  /// has left them switched on for Money2Time. There is no prompt to raise:
  /// the toggle lives in Settings, so the UI has to read it rather than ask.
  @objc(getStatus:rejecter:)
  func getStatus(
    _ resolve: @escaping RCTPromiseResolveBlock,
    rejecter _: @escaping RCTPromiseRejectBlock
  ) {
    let info = ActivityAuthorizationInfo()
    resolve([
      "supported": true,
      "enabled": info.areActivitiesEnabled,
    ])
  }

  /// The token a scheduled shift is started through, or nil when this device
  /// cannot be pushed to (iOS below 17.2, Live Activities switched off, or a
  /// token that has simply not been minted yet - it arrives asynchronously,
  /// like an activity's own).
  ///
  /// Reads the static property first and the observed stream second: the first
  /// is authoritative the moment it exists, the second covers a build where it
  /// has not been populated yet but the stream has already yielded.
  @objc(getPushToStartToken:rejecter:)
  func getPushToStartToken(
    _ resolve: @escaping RCTPromiseResolveBlock,
    rejecter _: @escaping RCTPromiseRejectBlock
  ) {
    if #available(iOS 17.2, *) {
      if let token = EarningsActivity.pushToStartToken {
        resolve(Money2TimeLiveActivity.hexString(token))
        return
      }
      resolve(Money2TimeLiveActivity.observedPushToStartToken)
      return
    }
    resolve(nil)
  }

  @objc(getCurrent:rejecter:)
  func getCurrent(
    _ resolve: @escaping RCTPromiseResolveBlock,
    rejecter _: @escaping RCTPromiseRejectBlock
  ) {
    // ActivityKit is the source of truth for what is on the Lock Screen: the
    // activity outlives the JS runtime, so the app has to ask rather than
    // remember. Only ever one at a time.
    guard let activity = EarningsActivity.activities.first else {
      resolve(nil)
      return
    }
    resolve(Money2TimeLiveActivity.describe(activity))
  }

  @objc(start:resolver:rejecter:)
  func start(
    _ payload: NSDictionary,
    resolver resolve: @escaping RCTPromiseResolveBlock,
    rejecter reject: @escaping RCTPromiseRejectBlock
  ) {
    guard ActivityAuthorizationInfo().areActivitiesEnabled else {
      reject(
        "live_activity_disabled",
        "Live Activities are turned off for Money2Time in iOS Settings.",
        nil)
      return
    }

    guard
      let startedAt = Money2TimeLiveActivity.date(payload, "startedAt"),
      let endsAt = Money2TimeLiveActivity.date(payload, "endsAt"),
      endsAt > startedAt
    else {
      reject("live_activity_invalid_payload", "Live Activity needs a valid time range.", nil)
      return
    }

    let attributes = Money2TimeEarningsAttributes(
      startedAtMillis: startedAt.timeIntervalSince1970 * 1000,
      endsAtMillis: endsAt.timeIntervalSince1970 * 1000,
      hourlyRate: (payload["hourlyRate"] as? NSNumber)?.doubleValue ?? 0,
      titleText: Money2TimeLiveActivity.text(payload, "titleText"),
      rateText: Money2TimeLiveActivity.text(payload, "rateText"),
      endsText: Money2TimeLiveActivity.text(payload, "endsText"),
      totalText: Money2TimeLiveActivity.text(payload, "totalText"),
      refreshText: Money2TimeLiveActivity.text(payload, "refreshText"),
      accentLightHex: Money2TimeLiveActivity.hex(payload, "accentLightHex", fallback: 0x1F8A6F),
      accentDarkHex: Money2TimeLiveActivity.hex(payload, "accentDarkHex", fallback: 0x34C99A))

    let state = Money2TimeEarningsAttributes.ContentState(
      earnedText: Money2TimeLiveActivity.text(payload, "earnedText"),
      earned: Money2TimeLiveActivity.number(payload, "earned"),
      asOfMillis: Date().timeIntervalSince1970 * 1000)

    Task {
      // Replace rather than stack: two "you are earning" cards on one Lock
      // Screen is never what the user asked for. The flag holds the reaper off
      // for the moment the old card and the new one both exist.
      Money2TimeLiveActivity.startingByHand = true
      defer { Money2TimeLiveActivity.startingByHand = false }
      for existing in EarningsActivity.activities {
        await existing.end(nil, dismissalPolicy: .immediate)
      }

      do {
        // '.token' rather than nil: this is what makes the card's amount able to
        // move at all. ActivityKit repaints only its time-derived views on its
        // own, and the app is suspended on the Lock Screen, so the figure is
        // pushed from the live-earnings Worker for the life of the session.
        let activity = try EarningsActivity.request(
          attributes: attributes,
          content: ActivityContent(state: state, staleDate: endsAt),
          pushType: .token)
        // Deliberately does NOT wait for a push token. 'request' returns
        // before ActivityKit has minted one, and waiting means a Start button
        // that sits disabled for however long the guess was - measured on a
        // simulator, the first token of an install does not arrive within
        // several seconds, so the wait mostly bought a stall and no token.
        //
        // 'describe' still carries the token when there already is one, which
        // is the case from the second session onwards. When there is not, the
        // very next transition out of the foreground registers it, and that is
        // the moment before the user looks at their Lock Screen anyway.
        resolve(Money2TimeLiveActivity.describe(activity))
      } catch {
        reject("live_activity_start_failed", error.localizedDescription, error)
      }
    }
  }

  /// Pushes a freshly computed amount into the running activity. ActivityKit
  /// only repaints on an update like this one, so the app calls it whenever it
  /// gets the chance - above all right before it goes to the background, which
  /// is the moment just before the user looks at the Lock Screen.
  @objc(update:resolver:rejecter:)
  func update(
    _ payload: NSDictionary,
    resolver resolve: @escaping RCTPromiseResolveBlock,
    rejecter _: @escaping RCTPromiseRejectBlock
  ) {
    let earnedText = Money2TimeLiveActivity.text(payload, "earnedText")
    let earned = Money2TimeLiveActivity.number(payload, "earned")

    Task {
      guard let activity = EarningsActivity.activities.first else {
        resolve(false)
        return
      }
      let state = Money2TimeEarningsAttributes.ContentState(
        earnedText: earnedText,
        earned: earned,
        asOfMillis: Date().timeIntervalSince1970 * 1000)
      await activity.update(
        ActivityContent(state: state, staleDate: activity.attributes.endsAt))
      resolve(true)
    }
  }

  @objc(end:rejecter:)
  func end(
    _ resolve: @escaping RCTPromiseResolveBlock,
    rejecter _: @escaping RCTPromiseRejectBlock
  ) {
    Task {
      for activity in EarningsActivity.activities {
        await activity.end(nil, dismissalPolicy: .immediate)
      }
      resolve(nil)
    }
  }
}
`,
      );

      writeFileIfChanged(
        path.join(appRoot, 'Money2TimeLiveActivityModule.m'),
        `#import <React/RCTBridgeModule.h>

@interface RCT_EXTERN_MODULE(Money2TimeLiveActivity, NSObject)

RCT_EXTERN_METHOD(getStatus:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

RCT_EXTERN_METHOD(getCurrent:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

RCT_EXTERN_METHOD(getPushToStartToken:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

RCT_EXTERN_METHOD(start:(NSDictionary *)payload
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

RCT_EXTERN_METHOD(update:(NSDictionary *)payload
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

RCT_EXTERN_METHOD(end:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

@end
`,
      );

      return cfg;
    },
  ]);
}

function getOrCreateGroup(project, name, groupPath) {
  const existingGroup = project.pbxGroupByName(name);
  if (existingGroup) {
    return project.findPBXGroupKey({ name });
  }

  const group = project.addPbxGroup([], name, groupPath);
  const mainGroupKey = project.getFirstProject().firstProject.mainGroup;
  project.hash.project.objects.PBXGroup[mainGroupKey].children.push({
    value: group.uuid,
    comment: name,
  });
  return group.uuid;
}

function updateBuildSettingsForTarget(project, targetUuid, updater) {
  const target = project.pbxNativeTargetSection()[targetUuid];
  const configurationList =
    project.hash.project.objects.XCConfigurationList[target.buildConfigurationList];

  configurationList.buildConfigurations.forEach((configurationRef) => {
    const configuration = project.hash.project.objects.XCBuildConfiguration[configurationRef.value];
    updater(configuration.buildSettings);
  });
}

function unquoteXcodeValue(value) {
  return typeof value === 'string' ? value.replace(/^"|"$/g, '') : value;
}

function findNativeTargetByName(project, name) {
  const targets = project.pbxNativeTargetSection();
  const entry = Object.entries(targets).find(([key, target]) => {
    if (key.endsWith('_comment')) return false;
    return unquoteXcodeValue(target.name) === name;
  });
  if (!entry) return null;
  return { uuid: entry[0], ...entry[1] };
}

function ensureSourceFile(project, filePath, targetUuid, groupKey) {
  const basename = path.basename(filePath);
  const existingFileReference = Object.values(project.pbxFileReferenceSection()).find(
    (entry) => entry && entry.name === `"${basename}"`,
  );
  if (existingFileReference) {
    existingFileReference.path = `"${filePath}"`;
  }

  const fileExists = Object.values(project.pbxBuildFileSection()).some(
    (entry) => entry && entry.fileRef_comment === basename,
  );
  if (fileExists) return;
  project.addSourceFile(filePath, { target: targetUuid }, groupKey);
}

function ensureResourceFile(project, filePath, targetUuid, groupKey, options = {}) {
  if (!project.pbxGroupByName('Resources')) {
    getOrCreateGroup(project, 'Resources', 'Resources');
  }

  const basename = path.basename(filePath);
  const existingFileReference = Object.values(project.pbxFileReferenceSection()).find(
    (entry) => entry && entry.name === `"${basename}"`,
  );
  if (existingFileReference) {
    existingFileReference.path = `"${filePath}"`;
  }

  const fileExists = Object.values(project.pbxBuildFileSection()).some(
    (entry) => entry && entry.fileRef_comment === basename,
  );
  if (fileExists) return;
  project.addResourceFile(filePath, { ...options, target: targetUuid }, groupKey);
}

function ensureIosWidgetXcodeTarget(config) {
  return withXcodeProject(config, (cfg) => {
    const project = cfg.modResults;
    const appTarget = findNativeTargetByName(project, IOS_APP_TARGET_NAME);
    if (!appTarget) return cfg;

    const appGroupKey = getOrCreateGroup(project, IOS_APP_TARGET_NAME, IOS_APP_TARGET_NAME);
    ensureSourceFile(
      project,
      'Money2Time/Money2TimeWidgetModule.swift',
      appTarget.uuid,
      appGroupKey,
    );
    ensureSourceFile(project, 'Money2Time/Money2TimeWidgetModule.m', appTarget.uuid, appGroupKey);
    ensureSourceFile(
      project,
      'Money2Time/Money2TimeLiveActivityModule.swift',
      appTarget.uuid,
      appGroupKey,
    );
    ensureSourceFile(
      project,
      'Money2Time/Money2TimeLiveEarningsIntent.swift',
      appTarget.uuid,
      appGroupKey,
    );
    ensureSourceFile(
      project,
      'Money2Time/Money2TimeLiveActivityModule.m',
      appTarget.uuid,
      appGroupKey,
    );
    ensureSourceFile(project, `Money2Time/${APP_INTENTS_FILE}`, appTarget.uuid, appGroupKey);

    let widgetTarget = findNativeTargetByName(project, IOS_WIDGET_TARGET_NAME);
    if (!widgetTarget) {
      widgetTarget = project.addTarget(
        IOS_WIDGET_TARGET_NAME,
        'app_extension',
        IOS_WIDGET_TARGET_NAME,
        IOS_WIDGET_BUNDLE_ID,
      );
      project.addBuildPhase([], 'PBXSourcesBuildPhase', 'Sources', widgetTarget.uuid);
      project.addBuildPhase([], 'PBXFrameworksBuildPhase', 'Frameworks', widgetTarget.uuid);
      project.addBuildPhase([], 'PBXResourcesBuildPhase', 'Resources', widgetTarget.uuid);
    }

    const widgetGroupKey = getOrCreateGroup(
      project,
      IOS_WIDGET_TARGET_NAME,
      IOS_WIDGET_TARGET_NAME,
    );
    for (const file of [...iosSources(), 'WidgetSample.swift', 'Money2TimeLiveEarnings.swift']) {
      ensureSourceFile(project, file, widgetTarget.uuid, widgetGroupKey);
    }
    for (const file of Object.keys(WIDGET_IMAGES)) {
      ensureResourceFile(project, file, widgetTarget.uuid, widgetGroupKey);
    }
    ensureResourceFile(project, STRING_CATALOG, widgetTarget.uuid, widgetGroupKey, {
      lastKnownFileType: 'text.json.xcstrings',
    });

    updateBuildSettingsForTarget(project, widgetTarget.uuid, (buildSettings) => {
      buildSettings.APPLICATION_EXTENSION_API_ONLY = 'YES';
      buildSettings.CODE_SIGN_ENTITLEMENTS = 'Money2TimeWidget/Money2TimeWidget.entitlements';
      buildSettings.CURRENT_PROJECT_VERSION = buildSettings.CURRENT_PROJECT_VERSION || '1';
      buildSettings.DEVELOPMENT_TEAM = 'A9QF26PBRS';
      buildSettings.GENERATE_INFOPLIST_FILE = 'NO';
      buildSettings.INFOPLIST_FILE = 'Money2TimeWidget/Info.plist';
      // contentMarginsDisabled() requires iOS 17; the widget extension targets
      // 17 while the host app stays on its lower minimum.
      buildSettings.IPHONEOS_DEPLOYMENT_TARGET = '17.0';
      buildSettings.MARKETING_VERSION = config.version || buildSettings.MARKETING_VERSION || '1.0';
      buildSettings.PRODUCT_BUNDLE_IDENTIFIER = IOS_WIDGET_BUNDLE_ID;
      buildSettings.PRODUCT_NAME = IOS_WIDGET_TARGET_NAME;
      buildSettings.SKIP_INSTALL = 'YES';
      buildSettings.SWIFT_VERSION = '5.0';
      // Tells WidgetIntents.swift, compiled into both, which side it is on.
      buildSettings.SWIFT_ACTIVE_COMPILATION_CONDITIONS = '"$(inherited) MONEY2TIME_WIDGET"';
      buildSettings.TARGETED_DEVICE_FAMILY = '"1,2"';
    });

    project.addTargetAttribute('CreatedOnToolsVersion', '15.0', widgetTarget);
    project.addTargetAttribute('ProvisioningStyle', 'Manual', widgetTarget);
    project.addTargetAttribute(
      'SystemCapabilities',
      {
        'com.apple.ApplicationGroups.iOS': {
          enabled: 1,
        },
      },
      widgetTarget,
    );

    return cfg;
  });
}

function addIosEntitlements(config) {
  return withEntitlementsPlist(config, (cfg) => {
    const groups = cfg.modResults['com.apple.security.application-groups'] ?? [];
    if (!groups.includes(APP_GROUP)) {
      cfg.modResults['com.apple.security.application-groups'] = [...groups, APP_GROUP];
    }
    return cfg;
  });
}

function addIosInfoPlist(config) {
  return withInfoPlist(config, (cfg) => {
    cfg.modResults.CFBundleURLTypes = cfg.modResults.CFBundleURLTypes ?? [];
    // The only thing Apple asks for before an app may run a Live Activity.
    // There is no entitlement and no review step; without this key
    // ActivityKit refuses every request at runtime.
    cfg.modResults.NSSupportsLiveActivities = true;
    // Raises the ActivityKit push delivery budget. The live-earnings Worker
    // pushes the card's amount about once a minute for the life of a session,
    // which is well past what Apple budgets for an app that does not declare
    // this; without it the pushes are simply dropped part-way through a shift
    // and the figure freezes again with nothing to say why.
    cfg.modResults.NSSupportsLiveActivitiesFrequentUpdates = true;
    return cfg;
  });
}

module.exports = function withMoney2TimeWidgets(config) {
  config = addAndroidWidgetReceivers(config);
  config = addAndroidWidgetFiles(config);
  config = addIosEntitlements(config);
  config = addIosInfoPlist(config);
  config = addIosWidgetFiles(config);
  config = ensureIosWidgetXcodeTarget(config);
  return config;
};
