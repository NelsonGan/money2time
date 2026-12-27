import AppIntents
import SwiftUI
import WidgetKit

/// The Lock Screen sizes. iOS draws them in one tint of its own, so they use
/// weight and size instead of color, and an amount hides with the phone's other
/// private content.

struct TodayAccessoryView: View {
  let data: TodayData
  let family: WidgetFamily
  /// In the gallery, where a Pro widget says that it is one. The ring has no room for it.
  let isMarked: Bool

  var body: some View {
    switch family {
    case .accessoryInline:
      Text("\(data.title) \(data.amountLabel)").privacySensitive()
    case .accessoryCircular:
      ZStack {
        AccessoryWidgetBackground()
        if data.usualLabel.isEmpty {
          VStack(spacing: 0) {
            Text(data.title).font(.system(size: 10, weight: .semibold, design: .rounded))
            Text(data.shortLabel).font(.system(size: 17, weight: .bold, design: .rounded))
              .privacySensitive()
          }
          .lineLimit(1)
          .minimumScaleFactor(0.5)
          .padding(8)
        } else {
          Gauge(value: min(max(data.ratio, 0), 1)) {
            Text(data.title)
          } currentValueLabel: {
            Text(data.shortLabel).privacySensitive()
          }
          .gaugeStyle(.accessoryCircularCapacity)
          .widgetAccentable()
        }
      }
    default:
      VStack(alignment: .leading, spacing: 0) {
        HStack(spacing: 5) {
          Text(data.title).font(.system(size: 13, weight: .semibold, design: .rounded))
          if isMarked {
            Text(verbatim: "PRO")
              .font(.system(size: 9, weight: .heavy, design: .rounded))
              .padding(.horizontal, 5)
              .overlay { Capsule().strokeBorder(lineWidth: 1) }
          }
        }
        Text(data.amountLabel).font(.system(size: 24, weight: .bold, design: .rounded))
          .widgetAccentable()
          .privacySensitive()
        Text(data.usualLabel.isEmpty ? data.timeLabel : data.usualLabel)
          .font(.system(size: 13, weight: .medium, design: .rounded))
          .foregroundStyle(.secondary)
          .privacySensitive()
      }
      .lineLimit(1)
      .minimumScaleFactor(0.6)
      .frame(maxWidth: .infinity, alignment: .leading)
    }
  }
}

struct MonthAccessoryView: View {
  let data: MonthlySpendData
  let family: WidgetFamily

  var body: some View {
    switch family {
    case .accessoryInline:
      Text("\(data.monthLabel ?? "") \(data.expenseLabel)").privacySensitive()
    default:
      let delta = data.deltaLabel ?? ""
      VStack(alignment: .leading, spacing: 0) {
        Text(data.monthLabel ?? "")
          .font(.system(size: 13, weight: .semibold, design: .rounded))
        Text(data.expenseLabel)
          .font(.system(size: 24, weight: .bold, design: .rounded))
          .widgetAccentable()
        Text(delta.isEmpty ? data.timeEquivalentLabel : delta)
          .font(.system(size: 13, weight: .medium, design: .rounded))
          .foregroundStyle(.secondary)
      }
      .privacySensitive()
      .lineLimit(1)
      .minimumScaleFactor(0.6)
      .frame(maxWidth: .infinity, alignment: .leading)
    }
  }
}

/// A Pro widget without Pro: nobody's figures, and the way in to it.
struct LockedAccessoryView: View {
  let label: String
  let family: WidgetFamily

  var body: some View {
    switch family {
    case .accessoryCircular:
      GlyphAccessoryView(symbol: "lock.fill", name: label)
    default:
      Label(label, systemImage: "lock.fill")
        .font(.system(size: 16, weight: .semibold, design: .rounded))
        .lineLimit(1)
        .minimumScaleFactor(0.6)
    }
  }
}

/// A round Lock Screen button: the whole widget is its tap target.
struct GlyphAccessoryView: View {
  let symbol: String
  let name: String

  var body: some View {
    ZStack {
      AccessoryWidgetBackground()
      Image(systemName: symbol)
        .font(.system(size: 26, weight: .semibold))
        .widgetAccentable()
    }
    .accessibilityLabel(name)
  }
}

// MARK: - Control Center

/// Buttons for Control Center, the Lock Screen's corners and the Action button.
@available(iOS 18.0, *)
struct AddExpenseControl: ControlWidget {
  var body: some ControlWidgetConfiguration {
    StaticControlConfiguration(kind: "Money2TimeAddExpenseControl") {
      ControlWidgetButton(
        action: OpenMoney2TimeIntent("money2time://quick-add?type=expense&from=control")
      ) {
        Label("Add Expense", systemImage: "plus")
      }
    }
    .displayName("Add Expense")
    .description("Opens a new expense.")
  }
}

@available(iOS 18.0, *)
struct ScanReceiptControl: ControlWidget {
  var body: some ControlWidgetConfiguration {
    StaticControlConfiguration(kind: "Money2TimeScanReceiptControl") {
      ControlWidgetButton(action: OpenMoney2TimeIntent("money2time://add?action=scan&from=control")) {
        Label("Scan Receipt", systemImage: "doc.viewfinder")
      }
    }
    .displayName("Scan Receipt")
    .description("Opens the receipt scanner.")
  }
}
