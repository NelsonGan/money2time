import Foundation

/// What the app hands its widgets: one JSON string in the App Group, written by
/// services/widgetSnapshot.ts. Every label arrives translated and formatted, so
/// a widget only lays it out. Artwork (category icons, logos, a goal's photo)
/// comes as files beside it, named in the JSON.

// MARK: - Sections

struct MonthChartData: Decodable {
  /// Slots along the chart: the days of the financial month.
  let days: Int
  /// The running total at the end of each day, up to today.
  let current: [Double]
  /// Last month's, for the whole of it. Empty when nothing was logged.
  let previous: [Double]
}

struct MonthlySpendData: Decodable {
  let expenseLabel: String
  let timeEquivalentLabel: String
  let incomeUrl: String
  let expenseUrl: String
  // Missing from a snapshot an app before the widget refresh wrote.
  let monthLabel: String?
  /// "RM66 less than Nov"; empty without a last month to compare with.
  let deltaLabel: String?
  /// "Nov", naming the dashed line.
  let previousMonthLabel: String?
  let chart: MonthChartData?
}

struct QuickCategoryData: Decodable {
  let name: String
  let emoji: String
  let icon: String?
  let url: String
}

struct QuickAddData: Decodable {
  let expenseLabel: String
  let timeEquivalentLabel: String
  let incomeUrl: String
  let expenseUrl: String
  let monthLabel: String?
  let categories: [QuickCategoryData]?
}

struct TodayData: Decodable {
  let title: String
  let amountLabel: String
  /// "RM42", for the ring on the Lock Screen.
  let shortLabel: String
  let timeLabel: String
  /// "Usual day RM56"; empty until enough days are logged to know one.
  let usualLabel: String
  /// Today against a usual day, from 0; past 1 is more than usual.
  let ratio: Double
  let isOver: Bool
}

struct WeeklyDayData: Decodable {
  let dayKey: String?
  let weekdayLabel: String
  let amount: Double
  let barLabel: String
  let isToday: Bool
}

struct WeeklyExpenseData: Decodable {
  let totalLabel: String
  let maxAmount: Double
  let days: [WeeklyDayData]
  let titleLabel: String?
  /// "RM39 a day".
  let averageLabel: String?
  let averageAmount: Double?
}

struct CalendarDayData: Decodable {
  let dayKey: String
  let dayNumber: Int
  let expenseLabel: String
  let incomeLabel: String
  /// 0 for nothing spent, then 1 to 4 by how the day compares with the others.
  let level: Int?
}

struct CalendarMonthData: Decodable {
  let monthLabel: String
  let weekdayLabels: [String]
  let leadingSpacers: Int
  let expenseLabel: String
  let days: [CalendarDayData]
  let monthName: String?
}

struct SavingsRateData: Decodable {
  let savingsRate: Double
  let rateLabel: String
  let expenseLabel: String
  let savedLabel: String
  let savedCaption: String
  let isPositive: Bool
  let hasIncome: Bool
  let timeEquivalentLabel: String
  let titleLabel: String?
  let spentCaption: String?
  let hintLabel: String?
}

struct SavingsHistoryMonthData: Decodable {
  let monthLabel: String
  let saved: Double?
  let savedLabel: String
  let hasActivity: Bool
}

struct SavingsHistoryData: Decodable {
  /// Most recent first.
  let months: [SavingsHistoryMonthData]
  let totalSavedLabel: String
  let totalIsPositive: Bool
  let titleLabel: String?
  let averageLabel: String?
}

struct BudgetRingData: Decodable {
  let hasBudget: Bool
  let usageRatio: Double
  let isOver: Bool
  /// Most of it gone, and sooner than most of the month.
  let isRunningOut: Bool?
  let remainingLabel: String
  let captionLabel: String
  let paceRatio: Double
  let setupLabel: String
  let budgetUrl: String
  let leftWord: String?
}

struct BudgetLineData: Decodable {
  let name: String
  let emoji: String
  let icon: String?
  let usageRatio: Double
  let isOver: Bool
  let isRunningOut: Bool?
  let leftLabel: String?
  let spentLabel: String
  let budgetedLabel: String
}

struct BudgetBreakdownData: Decodable {
  let monthLabel: String
  let hasBudget: Bool
  let usageRatio: Double
  let isOver: Bool
  let isRunningOut: Bool?
  let remainingLabel: String
  let paceRatio: Double
  let categories: [BudgetLineData]
  let setupLabel: String
  let budgetUrl: String
  let detailLabel: String?
}

struct BillData: Decodable {
  let name: String
  let amountLabel: String
  /// "Tomorrow", "Tue 29".
  let whenLabel: String
  let emoji: String
  let icon: String?
}

struct BillDayData: Decodable {
  let dayKey: String
  let weekdayLabel: String
  let dayNumber: Int
  /// The first bill's artwork, and how many more fall on the day.
  let icon: String?
  let emoji: String?
  let billCount: Int
}

struct UpcomingBillsData: Decodable {
  let hasBills: Bool
  /// "3 bills in 7 days".
  let titleLabel: String
  let totalLabel: String
  let monthTitle: String
  let monthTotalLabel: String
  let week: [BillDayData]
  let next: [BillData]
  /// Others due the same day as the next one.
  let alsoDue: Int
  let weekdayLabels: [String]
  let leadingSpacers: Int
  let month: [BillDayData]
  let setupLabel: String
  let url: String
}

struct CategoryShareData: Decodable {
  let name: String
  let emoji: String
  let icon: String?
  let share: Double
  let percentLabel: String
  let amountLabel: String
}

struct TopCategoriesData: Decodable {
  let titleLabel: String
  let totalLabel: String
  let items: [CategoryShareData]
  let emptyLabel: String
}

struct OverviewTileData: Decodable {
  /// spent, income, saved or day.
  let key: String
  let label: String
  let value: String
  /// One point per day of the month so far.
  let series: [Double]
  /// Last month's, dashed behind it. Empty for none.
  let previous: [Double]
}

struct MonthOverviewData: Decodable {
  let titleLabel: String
  /// "Nov", naming the dashed line.
  let previousLabel: String
  let days: Int
  let tiles: [OverviewTileData]
}

struct GoalData: Decodable {
  let hasGoal: Bool
  let name: String
  let emoji: String
  let icon: String?
  let cover: String?
  let ratio: Double
  let leftLabel: String
  let setupLabel: String
  let url: String
}

struct PriceRowData: Decodable {
  let price: String
  let time: String
}

struct PriceInHoursData: Decodable {
  let hasRate: Bool
  let titleLabel: String
  let rows: [PriceRowData]
  let setupLabel: String
  let url: String
}

struct WorkDaysData: Decodable {
  let hasRate: Bool
  let titleLabel: String
  /// "10.7 work days".
  let figureLabel: String
  let captionLabel: String
  /// The month's spending, and the month's work, both in days.
  let used: Double
  let total: Int
  let setupLabel: String
  let url: String
}

struct MoneyChickData: Decodable {
  /// below, level, above or quiet.
  let mood: String
  let titleLabel: String
  let valueLabel: String
}

struct WidgetStrings: Decodable {
  let income: String
  let expense: String
  let type: String
  let scan: String
  let speak: String
  let split: String
  let unlock: String
  let open: String
}

// MARK: - Snapshot

struct WidgetSnapshot: Decodable {
  let isPro: Bool
  /// The day it stands on. Missing from one an app before the widget refresh wrote.
  private(set) var dayKey: String?
  let accentLight: String?
  let accentDark: String?
  /// "light" or "dark" whatever the phone is; anything else follows it.
  let theme: String?
  let hideAmounts: Bool?
  let strings: WidgetStrings?
  let proUnlockUrlByWidgetId: [String: String]
  /// Later days, each holding only the sections that change by then if nothing
  /// more is logged. They are what turns "Today" back to nothing at midnight
  /// and December into January while the app stays closed.
  let frames: [WidgetSnapshot]

  let monthly: MonthlySpendData?
  let quickAdd: QuickAddData?
  let today: TodayData?
  let weekly: WeeklyExpenseData?
  let calendar: CalendarMonthData?
  let savingsRate: SavingsRateData?
  let savingsHistory: SavingsHistoryData?
  let budgetRing: BudgetRingData?
  let budgetBreakdown: BudgetBreakdownData?
  let upcomingBills: UpcomingBillsData?
  let topCategories: TopCategoriesData?
  let monthOverview: MonthOverviewData?
  let goal: GoalData?
  let priceInHours: PriceInHoursData?
  let workDays: WorkDaysData?
  let moneyChick: MoneyChickData?

  private enum CodingKeys: String, CodingKey {
    case isPro, dayKey, accentLight, accentDark, theme, hideAmounts, strings
    case proUnlockUrlByWidgetId, frames
    case monthly = "monthlyExpenseQuickLog"
    case quickAdd = "quickAddSmall"
    case today
    case weekly = "weeklyExpense"
    case calendar = "calendarMonth"
    case savingsRate, savingsHistory, budgetRing, budgetBreakdown
    case upcomingBills, topCategories, monthOverview, goal, priceInHours, workDays, moneyChick
  }

  /// Each section is read on its own: one a widget cannot read leaves that
  /// widget asking for the app to be opened, and the others as they were.
  init(from decoder: Decoder) throws {
    let values = try decoder.container(keyedBy: CodingKeys.self)
    func read<T: Decodable>(_ key: CodingKeys) -> T? {
      (try? values.decodeIfPresent(T.self, forKey: key)) ?? nil
    }
    isPro = read(.isPro) ?? false
    dayKey = read(.dayKey)
    accentLight = read(.accentLight)
    accentDark = read(.accentDark)
    theme = read(.theme)
    hideAmounts = read(.hideAmounts)
    strings = read(.strings)
    proUnlockUrlByWidgetId = read(.proUnlockUrlByWidgetId) ?? [:]
    frames = read(.frames) ?? []
    monthly = read(.monthly)
    quickAdd = read(.quickAdd)
    today = read(.today)
    weekly = read(.weekly)
    calendar = read(.calendar)
    savingsRate = read(.savingsRate)
    savingsHistory = read(.savingsHistory)
    budgetRing = read(.budgetRing)
    budgetBreakdown = read(.budgetBreakdown)
    upcomingBills = read(.upcomingBills)
    topCategories = read(.topCategories)
    monthOverview = read(.monthOverview)
    goal = read(.goal)
    priceInHours = read(.priceInHours)
    workDays = read(.workDays)
    moneyChick = read(.moneyChick)
  }

  /// This snapshot as it stands on a later day.
  init(_ base: WidgetSnapshot, on frame: WidgetSnapshot) {
    isPro = base.isPro
    dayKey = frame.dayKey ?? base.dayKey
    accentLight = base.accentLight
    accentDark = base.accentDark
    theme = base.theme
    hideAmounts = base.hideAmounts
    strings = base.strings
    proUnlockUrlByWidgetId = base.proUnlockUrlByWidgetId
    frames = []
    monthly = frame.monthly ?? base.monthly
    quickAdd = frame.quickAdd ?? base.quickAdd
    today = frame.today ?? base.today
    weekly = frame.weekly ?? base.weekly
    calendar = frame.calendar ?? base.calendar
    savingsRate = frame.savingsRate ?? base.savingsRate
    savingsHistory = frame.savingsHistory ?? base.savingsHistory
    budgetRing = frame.budgetRing ?? base.budgetRing
    budgetBreakdown = frame.budgetBreakdown ?? base.budgetBreakdown
    upcomingBills = frame.upcomingBills ?? base.upcomingBills
    topCategories = frame.topCategories ?? base.topCategories
    monthOverview = frame.monthOverview ?? base.monthOverview
    goal = frame.goal ?? base.goal
    priceInHours = frame.priceInHours ?? base.priceInHours
    workDays = frame.workDays ?? base.workDays
    moneyChick = frame.moneyChick ?? base.moneyChick
  }

  /// The frame in force on a day: the last one that has begun.
  func frame(on day: String) -> WidgetSnapshot? {
    frames.last { ($0.dayKey ?? "") <= day }
  }

  /// This snapshot as it stands on a day.
  func on(_ day: String) -> WidgetSnapshot {
    if let frame = frame(on: day) { return WidgetSnapshot(self, on: frame) }
    var snapshot = self
    snapshot.dayKey = dayKey ?? day
    return snapshot
  }
}

/// Calendar days as the snapshot names them, "2026-12-27", on this phone's clock.
enum WidgetDay {
  static func key(for date: Date) -> String {
    let parts = Calendar(identifier: .gregorian).dateComponents([.year, .month, .day], from: date)
    return String(format: "%04d-%02d-%02d", parts.year ?? 0, parts.month ?? 0, parts.day ?? 0)
  }

  static func start(of key: String) -> Date? {
    let parts = key.split(separator: "-").compactMap { Int($0) }
    guard parts.count == 3 else { return nil }
    return Calendar(identifier: .gregorian).date(
      from: DateComponents(year: parts[0], month: parts[1], day: parts[2]))
  }
}

// MARK: - Store

enum WidgetStore {
  static let appGroup = "group.com.nelsongan.money2time.widgets"
  /// The user's own figures.
  static let snapshotKey = "snapshot"
  /// Made-up figures in the user's language and currency, for the gallery.
  static let galleryKey = "snapshot_gallery"
  /// The tile last tapped on Month Overview.
  static let overviewTileKey = "overview_tile"
  static let imagesFolder = "widget-images"

  static var defaults: UserDefaults? { UserDefaults(suiteName: appGroup) }

  static func snapshot() -> WidgetSnapshot? { load(snapshotKey) }

  static func gallerySnapshot() -> WidgetSnapshot? {
    load(galleryKey) ?? decode(sampleSnapshotJSON)
  }

  static func decode(_ json: String) -> WidgetSnapshot? {
    try? JSONDecoder().decode(WidgetSnapshot.self, from: Data(json.utf8))
  }

  private static func load(_ key: String) -> WidgetSnapshot? {
    defaults?.string(forKey: key).flatMap(decode)
  }
}
