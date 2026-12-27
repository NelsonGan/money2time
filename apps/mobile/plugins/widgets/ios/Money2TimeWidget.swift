import SwiftUI
import WidgetKit

// MARK: - Timeline

struct SnapshotEntry: TimelineEntry {
  let date: Date
  let snapshot: WidgetSnapshot?
  /// Month Overview's chosen tile.
  var tile: String?
  /// In the gallery every widget shows made-up figures, Pro ones with a mark,
  /// so people see what they are choosing. A placed one shows only their own.
  var isGallery = false
}

struct SnapshotProvider: TimelineProvider {
  let widget: SnapshotWidget

  /// Greyed out by iOS while it draws the widget: a shape, so without the Pro mark.
  func placeholder(in context: Context) -> SnapshotEntry {
    SnapshotEntry(date: Date(), snapshot: WidgetStore.gallerySnapshot())
  }

  func getSnapshot(in context: Context, completion: @escaping (SnapshotEntry) -> Void) {
    completion(context.isPreview ? gallery() : entries(from: Date())[0])
  }

  /// The day as it is now, then the later ones the app has already worked out.
  /// `.never`: the app reloads the widgets whenever it writes a new snapshot.
  func getTimeline(in context: Context, completion: @escaping (Timeline<SnapshotEntry>) -> Void) {
    completion(Timeline(entries: entries(from: Date()), policy: .never))
  }

  private func gallery() -> SnapshotEntry {
    SnapshotEntry(date: Date(), snapshot: WidgetStore.gallerySnapshot(), isGallery: true)
  }

  private func entries(from now: Date) -> [SnapshotEntry] {
    let tile = WidgetStore.defaults?.string(forKey: WidgetStore.overviewTileKey)
    guard let snapshot = WidgetStore.snapshot() else {
      return [SnapshotEntry(date: now, snapshot: nil)]
    }
    let today = WidgetDay.key(for: now)
    var entries = [SnapshotEntry(date: now, snapshot: snapshot.on(today), tile: tile)]
    // A locked one shows the gallery's sample, the same every day.
    if widget.isPro, !snapshot.isPro { return entries }
    // Only the days that change this widget, or change it back: iOS draws and
    // keeps every entry, and a goal's photo is the same all week.
    var isChanged = snapshot.frame(on: today).map(widget.changes) ?? false
    for frame in snapshot.frames {
      guard let day = frame.dayKey, day > today, let date = WidgetDay.start(of: day) else { continue }
      let wasChanged = isChanged
      isChanged = widget.changes(in: frame)
      if isChanged || wasChanged {
        entries.append(
          SnapshotEntry(date: date, snapshot: WidgetSnapshot(snapshot, on: frame), tile: tile))
      }
    }
    return entries
  }
}

// MARK: - Kinds

/// Every widget drawn from the snapshot. The raw value is its WidgetKit kind,
/// which a widget already on someone's Home Screen is found by: never change one.
enum SnapshotWidget: String {
  case monthlySpend = "Money2TimeMonthlyExpenseQuickLog"
  case quickAdd = "Money2TimeQuickAddSmall"
  case today = "Money2TimeToday"
  case waysToAdd = "Money2TimeWaysToAdd"
  case priceInHours = "Money2TimePriceInHours"
  case scanReceipt = "Money2TimeScanReceipt"
  case weekly = "Money2TimeWeeklyExpense"
  case calendar = "Money2TimeCalendarMonth"
  case savingsRate = "Money2TimeSavingsRate"
  case savingsHistory = "Money2TimeSavingsHistory"
  case budget = "Money2TimeBudgetRing"
  case budgetBreakdown = "Money2TimeBudgetBreakdown"
  case upcomingBills = "Money2TimeUpcomingBills"
  case topCategories = "Money2TimeTopCategories"
  case monthOverview = "Money2TimeMonthOverview"
  case goal = "Money2TimeGoal"
  case workDays = "Money2TimeWorkDays"
  case moneyChick = "Money2TimeMoneyChick"

  /// Its id in services/widgetRegistry.ts.
  var id: String {
    switch self {
    case .monthlySpend: return "monthly_expense_quick_log"
    case .quickAdd: return "quick_add_small"
    case .today: return "today"
    case .waysToAdd: return "ways_to_add"
    case .priceInHours: return "price_in_hours"
    case .scanReceipt: return "scan_receipt"
    case .weekly: return "weekly_expense"
    case .calendar: return "calendar_month"
    case .savingsRate: return "savings_rate"
    case .savingsHistory: return "savings_history"
    case .budget: return "budget_ring"
    case .budgetBreakdown: return "budget_breakdown"
    case .upcomingBills: return "upcoming_bills"
    case .topCategories: return "top_categories"
    case .monthOverview: return "month_overview"
    case .goal: return "goal"
    case .workDays: return "work_days"
    case .moneyChick: return "money_chick"
    }
  }

  var isPro: Bool {
    switch self {
    case .monthlySpend, .quickAdd, .scanReceipt: return false
    default: return true
    }
  }

  /// Whether a later day has something else for this widget to show.
  func changes(in frame: WidgetSnapshot) -> Bool {
    switch self {
    case .waysToAdd, .scanReceipt: return false
    // They also mark which day it is.
    case .calendar, .upcomingBills: return true
    case .monthlySpend: return frame.monthly != nil
    case .quickAdd: return frame.quickAdd != nil
    case .today: return frame.today != nil
    case .priceInHours: return frame.priceInHours != nil
    case .weekly: return frame.weekly != nil
    case .savingsRate: return frame.savingsRate != nil
    case .savingsHistory: return frame.savingsHistory != nil
    case .budget: return frame.budgetRing != nil
    case .budgetBreakdown: return frame.budgetBreakdown != nil
    case .topCategories: return frame.topCategories != nil
    case .monthOverview: return frame.monthOverview != nil
    case .goal: return frame.goal != nil
    case .workDays: return frame.workDays != nil
    case .moneyChick: return frame.moneyChick != nil
    }
  }

  /// Where a tap that is not on a button goes.
  func link(_ snapshot: WidgetSnapshot, family: WidgetFamily) -> String {
    // The round Lock Screen one is a single button.
    if case .accessoryCircular = family, self == .quickAdd {
      return "money2time://quick-add?type=expense"
    }
    switch self {
    case .scanReceipt: return "money2time://add?action=scan"
    case .monthlySpend, .quickAdd, .today, .calendar, .moneyChick: return "money2time://calendar"
    case .waysToAdd: return "money2time://add?action=quick"
    case .priceInHours: return snapshot.priceInHours?.url ?? "money2time://hourly-value"
    case .workDays: return snapshot.workDays?.url ?? "money2time://hourly-value"
    case .weekly, .topCategories, .monthOverview:
      return "money2time://insights?focus=expense_breakdown"
    case .savingsRate, .savingsHistory: return "money2time://insights?focus=savings_rate"
    case .budget: return snapshot.budgetRing?.budgetUrl ?? "money2time://budget"
    case .budgetBreakdown: return snapshot.budgetBreakdown?.budgetUrl ?? "money2time://budget"
    case .upcomingBills: return snapshot.upcomingBills?.url ?? "money2time://recurring"
    case .goal: return snapshot.goal?.url ?? "money2time://goals"
    }
  }
}

// MARK: - Faces

/// What a widget shows once it has its figures. One this snapshot has none for,
/// as one written by an older app may not, asks for the app to be opened.
struct WidgetFace: View {
  let widget: SnapshotWidget
  let snapshot: WidgetSnapshot
  let family: WidgetFamily
  var tile: String?
  var isInteractive = true
  let style: WidgetStyle

  var body: some View {
    let isSmall = family == .systemSmall
    let isLarge = family == .systemLarge
    let expenseUrl = snapshot.quickAdd?.expenseUrl ?? "money2time://quick-add?type=expense"
    switch widget {
    case .monthlySpend:
      if let data = snapshot.monthly {
        MonthlySpendView(data: data, strings: snapshot.strings, style: style)
      } else {
        needsApp
      }
    case .quickAdd:
      if let data = snapshot.quickAdd {
        if isSmall || (data.categories ?? []).isEmpty {
          QuickAddSmallView(
            data: data, strings: snapshot.strings, isSmall: isSmall, style: style)
        } else {
          QuickCategoriesView(data: data, strings: snapshot.strings, style: style)
        }
      } else {
        needsApp
      }
    case .today:
      if let data = snapshot.today {
        TodayView(data: data, expenseUrl: expenseUrl, strings: snapshot.strings, style: style)
      } else {
        needsApp
      }
    case .waysToAdd:
      WaysToAddView(strings: snapshot.strings, isSmall: isSmall, style: style)
    case .priceInHours:
      if let data = snapshot.priceInHours {
        if data.hasRate {
          PriceInHoursView(data: data, style: style)
        } else {
          SetupView(art: "setup-hourly-value.png", label: data.setupLabel, style: style)
        }
      } else {
        needsApp
      }
    case .weekly:
      if let data = snapshot.weekly {
        WeeklyExpenseView(data: data, today: snapshot.dayKey, style: style)
      } else {
        needsApp
      }
    case .calendar:
      if let data = snapshot.calendar {
        CalendarView(data: data, today: snapshot.dayKey, style: style)
      } else {
        needsApp
      }
    case .savingsRate:
      if let data = snapshot.savingsRate {
        if isSmall {
          SavingsRingView(data: data, style: style)
        } else {
          SavingsRateView(data: data, style: style)
        }
      } else {
        needsApp
      }
    case .savingsHistory:
      if let data = snapshot.savingsHistory {
        SavingsHistoryView(data: data, style: style)
      } else {
        needsApp
      }
    case .budget:
      if let data = snapshot.budgetRing {
        if data.hasBudget {
          BudgetRingView(data: data, style: style)
        } else {
          SetupView(art: "setup-budget.png", label: data.setupLabel, style: style)
        }
      } else {
        needsApp
      }
    case .budgetBreakdown:
      if let data = snapshot.budgetBreakdown {
        if data.hasBudget {
          BudgetBreakdownView(data: data, isLarge: isLarge, style: style)
        } else {
          SetupView(art: "setup-budget.png", label: data.setupLabel, style: style)
        }
      } else {
        needsApp
      }
    case .upcomingBills:
      if let data = snapshot.upcomingBills {
        if !data.hasBills {
          SetupView(art: "setup-recurring.png", label: data.setupLabel, style: style)
        } else if isSmall {
          NextBillView(data: data, style: style)
        } else if isLarge {
          BillsMonthView(data: data, today: snapshot.dayKey, style: style)
        } else {
          BillsWeekView(data: data, style: style)
        }
      } else {
        needsApp
      }
    case .topCategories:
      if let data = snapshot.topCategories {
        TopCategoriesView(data: data, isLarge: isLarge, style: style)
      } else {
        needsApp
      }
    case .monthOverview:
      if let data = snapshot.monthOverview {
        MonthOverviewView(
          data: data, selected: tile, isInteractive: isInteractive, style: style)
      } else {
        needsApp
      }
    case .goal:
      if let data = snapshot.goal {
        if data.hasGoal {
          GoalView(data: data, isSmall: isSmall, style: style)
        } else {
          SetupView(art: "setup-goal.png", label: data.setupLabel, style: style)
        }
      } else {
        needsApp
      }
    case .workDays:
      if let data = snapshot.workDays {
        if data.hasRate {
          WorkDaysView(data: data, style: style)
        } else {
          SetupView(art: "setup-hourly-value.png", label: data.setupLabel, style: style)
        }
      } else {
        needsApp
      }
    case .moneyChick:
      if let data = snapshot.moneyChick {
        MoneyChickView(data: data, style: style)
      } else {
        needsApp
      }
    case .scanReceipt:
      EmptyView()
    }
  }

  private var needsApp: some View {
    SetupView(art: "app-logo.png", label: snapshot.strings?.open ?? "Open Money2Time", style: style)
  }
}

/// A widget with nothing of its own to show yet, and what would change that.
struct SetupView: View {
  let art: String
  let label: String
  let style: WidgetStyle

  var body: some View {
    VStack(spacing: 10) {
      if let image = WidgetArtwork.image(art, side: 50) {
        image.artwork().scaledToFit()
          .frame(width: 50, height: 50)
          .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
      }
      Text(label)
        .font(.system(size: 14.5, weight: .semibold, design: .rounded))
        .foregroundStyle(style.ink)
        .multilineTextAlignment(.center)
        .lineLimit(3)
        .minimumScaleFactor(0.75)
    }
    .padding(16)
    .frame(maxWidth: .infinity, maxHeight: .infinity)
  }
}

/// A Pro widget without Pro: itself, out of focus, behind the way in.
struct LockedView<Preview: View>: View {
  let label: String
  let style: WidgetStyle
  @ViewBuilder let preview: Preview

  var body: some View {
    ZStack {
      preview.blur(radius: 7).opacity(0.55).accessibilityHidden(true)
      HStack(spacing: 6) {
        Image(systemName: "lock.fill").font(.system(size: 12, weight: .bold))
        Text(label)
          .font(.system(size: 14, weight: .bold, design: .rounded))
          .lineLimit(1)
          .minimumScaleFactor(0.7)
      }
      .foregroundStyle(style.onButton)
      .padding(.horizontal, 14)
      .frame(height: 38)
      .background(style.button, in: Capsule())
      .padding(.horizontal, 12)
    }
  }
}

/// Marks a Pro widget in the gallery, before anyone adds it.
struct ProMark: View {
  var body: some View {
    Text(verbatim: "PRO")
      .font(.system(size: 10, weight: .heavy, design: .rounded))
      .foregroundStyle(Color(hex: 0x5A3A06))
      .padding(.horizontal, 7)
      .padding(.vertical, 3)
      .background(Color(hex: 0xF6B750), in: Capsule())
  }
}

extension View {
  /// The mark in a widget's corner, and the room its title leaves for it.
  func proMark(on widget: SnapshotWidget, isShown: Bool) -> some View {
    let (top, trailing): (CGFloat, CGFloat) =
      switch widget {
      // Beside the button it has in that corner.
      case .today: (16, 45)
      // Off the pictures on its tiles.
      case .waysToAdd: (5, 5)
      default: (9, 9)
      }
    return environment(\.markRoom, isShown ? 38 : 0)
      .overlay(alignment: .topTrailing) {
        if isShown { ProMark().padding(.top, top).padding(.trailing, trailing) }
      }
  }
}

// MARK: - Scene

struct SnapshotWidgetScene: View {
  let widget: SnapshotWidget
  let entry: SnapshotEntry
  @Environment(\.widgetFamily) private var family
  @Environment(\.colorScheme) private var scheme
  @Environment(\.widgetRenderingMode) private var mode
  @Environment(\.showsWidgetContainerBackground) private var hasGround

  private var isLocked: Bool {
    guard let snapshot = entry.snapshot, !entry.isGallery else { return false }
    return widget.isPro && !snapshot.isPro
  }

  private var link: URL? {
    guard let snapshot = entry.snapshot else { return nil }
    if isLocked {
      return URL(
        string: snapshot.proUnlockUrlByWidgetId[widget.id]
          ?? "money2time://pro?source=widget_\(widget.id)")
    }
    return URL(string: widgetLink(widget.link(snapshot, family: family), from: widget.id))
  }

  var body: some View {
    let style = WidgetStyle.resolve(
      entry.snapshot, scheme: scheme, mode: mode, hasGround: hasGround)
    content(style)
      .environment(\.widgetOrigin, widget.id)
      .widgetURL(link)
      .containerBackground(for: .widget) { ground(style) }
  }

  @ViewBuilder
  private func content(_ style: WidgetStyle) -> some View {
    switch family {
    case .accessoryCircular, .accessoryRectangular, .accessoryInline:
      accessory
    default:
      if let snapshot = entry.snapshot {
        if isLocked {
          LockedView(label: snapshot.strings?.unlock ?? "Unlock Pro", style: style) {
            WidgetFace(
              widget: widget, snapshot: WidgetStore.gallerySnapshot() ?? snapshot, family: family,
              isInteractive: false, style: style)
          }
        } else {
          WidgetFace(
            widget: widget, snapshot: snapshot, family: family, tile: entry.tile, style: style)
            .proMark(on: widget, isShown: entry.isGallery && widget.isPro)
        }
      } else {
        SetupView(art: "app-logo.png", label: "Open Money2Time", style: style)
      }
    }
  }

  @ViewBuilder
  private var accessory: some View {
    switch widget {
    case .today:
      if isLocked {
        LockedAccessoryView(label: entry.snapshot?.strings?.unlock ?? "Unlock Pro", family: family)
      } else if let data = entry.snapshot?.today {
        TodayAccessoryView(data: data, family: family, isMarked: entry.isGallery && widget.isPro)
      } else {
        GlyphAccessoryView(symbol: "creditcard", name: "Money2Time")
      }
    case .monthlySpend:
      if let data = entry.snapshot?.monthly {
        MonthAccessoryView(data: data, family: family)
      } else {
        GlyphAccessoryView(symbol: "creditcard", name: "Money2Time")
      }
    case .scanReceipt:
      GlyphAccessoryView(
        symbol: "doc.viewfinder", name: entry.snapshot?.strings?.scan ?? "Scan Receipt")
    default:
      GlyphAccessoryView(symbol: "plus", name: entry.snapshot?.strings?.expense ?? "Add Expense")
    }
  }

  @ViewBuilder
  private func ground(_ style: WidgetStyle) -> some View {
    let shown = isLocked ? WidgetStore.gallerySnapshot() : entry.snapshot
    if widget == .moneyChick {
      MoneyChickView.ground(shown?.moneyChick, style: style)
    } else {
      style.ground
    }
  }
}
