import SwiftUI
import WidgetKit

// MARK: - Widgets

private func configuration(
  _ widget: SnapshotWidget, _ name: LocalizedStringKey, _ description: LocalizedStringKey,
  _ families: [WidgetFamily]
) -> some WidgetConfiguration {
  StaticConfiguration(kind: widget.rawValue, provider: SnapshotProvider(widget: widget)) { entry in
    SnapshotWidgetScene(widget: widget, entry: entry)
  }
  .configurationDisplayName(name)
  .description(description)
  .supportedFamilies(families)
  .contentMarginsDisabled()
}

// Names and descriptions are translated in ../gallery.json, by their English.

struct MonthlySpendWidget: Widget {
  var body: some WidgetConfiguration {
    configuration(
      .monthlySpend, "Monthly Spend",
      "This month against last month, with buttons to add income and expenses.",
      [.systemMedium, .accessoryRectangular, .accessoryInline])
  }
}

struct QuickAddWidget: Widget {
  var body: some WidgetConfiguration {
    configuration(
      .quickAdd, "Quick Add", "Add income or an expense, or go straight to a category.",
      [.systemSmall, .systemMedium, .accessoryCircular])
  }
}

struct TodayWidget: Widget {
  var body: some WidgetConfiguration {
    configuration(
      .today, "Today", "What you spent today against a usual day.",
      [.systemSmall, .accessoryCircular, .accessoryRectangular, .accessoryInline])
  }
}

struct WaysToAddWidget: Widget {
  var body: some WidgetConfiguration {
    configuration(
      .waysToAdd, "Ways to Add", "Type, scan, speak or split an expense.",
      [.systemSmall, .systemMedium])
  }
}

struct PriceInHoursWidget: Widget {
  var body: some WidgetConfiguration {
    configuration(
      .priceInHours, "Price in Hours", "What prices cost in hours of your work.", [.systemSmall])
  }
}

struct ScanReceiptWidget: Widget {
  var body: some WidgetConfiguration {
    configuration(
      .scanReceipt, "Scan Receipt", "Opens the receipt scanner.", [.accessoryCircular])
  }
}

struct WeeklyWidget: Widget {
  var body: some WidgetConfiguration {
    configuration(
      .weekly, "Past 7 Days", "Your spending on each of the last 7 days.", [.systemMedium])
  }
}

struct CalendarWidget: Widget {
  var body: some WidgetConfiguration {
    configuration(
      .calendar, "Calendar", "Your month by day. Darker days cost more.", [.systemLarge])
  }
}

struct SavingsRateWidget: Widget {
  var body: some WidgetConfiguration {
    configuration(
      .savingsRate, "Savings Rate", "How much of this month's income you have kept.",
      [.systemSmall, .systemMedium])
  }
}

struct SavingsHistoryWidget: Widget {
  var body: some WidgetConfiguration {
    configuration(
      .savingsHistory, "Savings History", "What you saved in each of the last 6 months.",
      [.systemLarge])
  }
}

struct BudgetWidget: Widget {
  var body: some WidgetConfiguration {
    configuration(
      .budget, "Budget", "What is left of your budget, and for how long.", [.systemSmall])
  }
}

struct BudgetBreakdownWidget: Widget {
  var body: some WidgetConfiguration {
    configuration(
      .budgetBreakdown, "Budget Breakdown", "What is left in each budget category.",
      [.systemMedium, .systemLarge])
  }
}

struct UpcomingBillsWidget: Widget {
  var body: some WidgetConfiguration {
    configuration(
      .upcomingBills, "Upcoming Bills", "Your next bills and subscriptions.",
      [.systemSmall, .systemMedium, .systemLarge])
  }
}

struct TopCategoriesWidget: Widget {
  var body: some WidgetConfiguration {
    configuration(
      .topCategories, "Top Categories", "Where this month's money went.",
      [.systemMedium, .systemLarge])
  }
}

struct MonthOverviewWidget: Widget {
  var body: some WidgetConfiguration {
    configuration(
      .monthOverview, "Month Overview",
      "Spent, income, saved and a day's average. Tap one to see its line.", [.systemLarge])
  }
}

struct GoalWidget: Widget {
  var body: some WidgetConfiguration {
    configuration(
      .goal, "Goal", "Your first goal, with its photo.", [.systemSmall, .systemMedium])
  }
}

struct WorkDaysWidget: Widget {
  var body: some WidgetConfiguration {
    configuration(
      .workDays, "Work Days", "This month's spending in days of work.", [.systemMedium])
  }
}

struct MoneyChickWidget: Widget {
  var body: some WidgetConfiguration {
    configuration(
      .moneyChick, "Money Chick", "A chick that feels how your month is going.", [.systemSmall])
  }
}

// MARK: - Bundle

// The gallery lists them in this order. A builder takes ten at most.

struct EverydayWidgets: WidgetBundle {
  var body: some Widget {
    MonthlySpendWidget()
    QuickAddWidget()
    TodayWidget()
    WaysToAddWidget()
    PriceInHoursWidget()
    ScanReceiptWidget()
  }
}

struct MonthWidgets: WidgetBundle {
  var body: some Widget {
    MonthOverviewWidget()
    UpcomingBillsWidget()
    TopCategoriesWidget()
    WeeklyWidget()
    CalendarWidget()
    GoalWidget()
    WorkDaysWidget()
    MoneyChickWidget()
  }
}

struct SavingAndBudgetWidgets: WidgetBundle {
  var body: some Widget {
    SavingsRateWidget()
    SavingsHistoryWidget()
    BudgetWidget()
    BudgetBreakdownWidget()
  }
}

@main
struct Money2TimeWidgetBundle: WidgetBundle {
  var body: some Widget {
    EverydayWidgets().body
    MonthWidgets().body
    SavingAndBudgetWidgets().body
    Money2TimeLiveEarningsWidget()
    Money2TimeEarningsTickerWidget()
    if #available(iOS 18.0, *) {
      AddExpenseControl()
      ScanReceiptControl()
    }
  }
}
