import AppIntents
import SwiftUI
import WidgetKit

// MARK: - Buttons

private struct WidgetOriginKey: EnvironmentKey {
  static let defaultValue = ""
}

private struct MarkRoomKey: EnvironmentKey {
  static let defaultValue: CGFloat = 0
}

extension EnvironmentValues {
  /// Room a title row leaves at its end, for the gallery's Pro mark.
  var markRoom: CGFloat {
    get { self[MarkRoomKey.self] }
    set { self[MarkRoomKey.self] = newValue }
  }

  /// The widget being drawn, which its links name so the app knows what was tapped.
  var widgetOrigin: String {
    get { self[WidgetOriginKey.self] }
    set { self[WidgetOriginKey.self] = newValue }
  }
}

/// Where the buttons that add an entry go.
enum EntryLink {
  static let income = "money2time://quick-add?type=income"
  static let expense = "money2time://quick-add?type=expense"
}

func widgetLink(_ url: String, from origin: String) -> String {
  origin.isEmpty ? url : "\(url)\(url.contains("?") ? "&" : "?")from=\(origin)"
}

/// Opens a link from a widget of any size: small ones take buttons only. Behind
/// the Pro lock it opens nothing, so that a tap anywhere is the paywall's.
struct WidgetTap<Content: View>: View {
  let url: String
  var isSmall = false
  @Environment(\.widgetOrigin) private var origin
  @Environment(\.isEnabled) private var isEnabled
  @ViewBuilder let content: Content

  var body: some View {
    let link = widgetLink(url, from: origin)
    if !isEnabled {
      content
    } else if isSmall {
      Button(intent: OpenMoney2TimeIntent(link)) { content }.buttonStyle(.plain)
    } else {
      Link(destination: URL(string: link) ?? URL(string: "money2time://")!) { content }
    }
  }
}

/// Add an income or an expense: a plus and a minus, in the colors the app gives
/// the two. The expense is the one people come for, so it alone is filled in.
struct EntryButton: View {
  let isIncome: Bool
  /// Its name is only spoken: the sign says as much, in any language.
  let strings: WidgetStrings?
  /// In a small widget, which takes another kind of link.
  var isSmall = false
  let style: WidgetStyle

  var body: some View {
    WidgetTap(url: isIncome ? EntryLink.income : EntryLink.expense, isSmall: isSmall) {
      Image(systemName: isIncome ? "plus" : "minus")
        .font(.system(size: 17, weight: .heavy))
        .foregroundStyle(isIncome ? style.good : style.onButton)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(isIncome ? style.wash(style.good) : style.button, in: Capsule())
    }
    .accessibilityLabel(
      isIncome ? strings?.income ?? "Income" : strings?.expense ?? "Expense")
  }
}

// MARK: - Monthly Spend

struct MonthlySpendView: View {
  let data: MonthlySpendData
  let strings: WidgetStrings?
  let style: WidgetStyle

  var body: some View {
    ZStack(alignment: .bottom) {
      if let chart = data.chart, !chart.previous.isEmpty || chart.current.contains(where: { $0 > 0 }) {
        MonthLine(
          days: chart.days, current: chart.current, previous: chart.previous,
          color: style.accent, style: style, previousLabel: data.previousMonthLabel ?? "")
          // Its highest point stays under the headline on the smallest phones.
          .padding(.top, 90)
      }
      HStack(alignment: .top, spacing: 12) {
        WidgetHeadline(
          label: data.monthLabel ?? "", figure: data.expenseLabel,
          caption: data.timeEquivalentLabel, style: style)
        Spacer(minLength: 0)
        HStack(spacing: 8) {
          EntryButton(isIncome: true, strings: strings, style: style)
          EntryButton(isIncome: false, strings: strings, style: style)
        }
        .frame(width: 92, height: 42)
      }
      .padding(16)
      .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    }
  }
}

// MARK: - Quick Add

struct QuickAddSmallView: View {
  let data: QuickAddData
  let strings: WidgetStrings?
  /// False in the medium size, which falls back to this without categories.
  let isSmall: Bool
  let style: WidgetStyle

  var body: some View {
    VStack(alignment: .leading, spacing: 0) {
      WidgetHeadline(
        label: data.monthLabel ?? "", figure: data.expenseLabel,
        caption: data.timeEquivalentLabel, size: 28, style: style)
        .layoutPriority(1)
      Spacer(minLength: 6)
      HStack(spacing: 8) {
        EntryButton(isIncome: true, strings: strings, isSmall: isSmall, style: style)
        EntryButton(isIncome: false, strings: strings, isSmall: isSmall, style: style)
      }
      .frame(minHeight: 36, maxHeight: 44)
    }
    .padding(16)
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
  }
}

/// The user's own most used categories, each opening an expense already filed.
struct QuickCategoriesView: View {
  let data: QuickAddData
  let strings: WidgetStrings?
  let style: WidgetStyle

  private let gap: CGFloat = 8

  var body: some View {
    let tiles = Array((data.categories ?? []).prefix(7))
    // One more tile than there are categories: the last adds to any of them. They
    // fill the widget however few they are, in two rows from the fifth on.
    let count = tiles.count + 1
    let isRow = count <= 4
    let across = isRow ? count : (count + 1) / 2
    GeometryReader { geo in
      let room = (geo.size.width - gap * CGFloat(across - 1)) / CGFloat(across) - 6
      let nameSize = max(
        10,
        WidgetText.nameSize(tiles.map(\.name), room: room, most: isRow ? 13 : 11.5))
      VStack(spacing: gap) {
        ForEach(Array(stride(from: 0, to: count, by: across)), id: \.self) { first in
          HStack(spacing: gap) {
            ForEach(first..<min(first + across, count), id: \.self) { index in
              if index < tiles.count {
                category(
                  tiles[index], iconSize: isRow ? 38 : 27, nameSize: nameSize,
                  hue: style.hue(index))
              } else {
                anyCategory
              }
            }
          }
        }
      }
    }
    .padding(12)
  }

  private func category(
    _ item: QuickCategoryData, iconSize: CGFloat, nameSize: CGFloat, hue: Color
  ) -> some View {
    WidgetTap(url: item.url) {
      VStack(spacing: 3) {
        WidgetIcon(icon: item.icon, emoji: item.emoji, size: iconSize, style: style)
        Text(item.name)
          .font(.system(size: nameSize, weight: .semibold, design: .rounded))
          .foregroundStyle(style.ink)
          .lineLimit(1)
          .minimumScaleFactor(0.75)
          .padding(.horizontal, 3)
      }
      .frame(maxWidth: .infinity, maxHeight: .infinity)
      .background(style.wash(hue), in: RoundedRectangle(cornerRadius: 15, style: .continuous))
    }
  }

  private var anyCategory: some View {
    WidgetTap(url: EntryLink.expense) {
      Image(systemName: "plus")
        .font(.system(size: 21, weight: .heavy))
        .foregroundStyle(style.onButton)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(style.button, in: RoundedRectangle(cornerRadius: 15, style: .continuous))
    }
    .accessibilityLabel(strings?.expense ?? "Expense")
  }
}

// MARK: - Today

struct TodayView: View {
  let data: TodayData
  let strings: WidgetStrings?
  let style: WidgetStyle
  @Environment(\.markRoom) private var markRoom

  var body: some View {
    VStack(alignment: .leading, spacing: 0) {
      // Clear of the button beside it, which the figure then runs under.
      WidgetLabel(text: data.title, style: style).padding(.trailing, 30 + markRoom)
        .padding(.bottom, 5)
      WidgetFigure(text: data.amountLabel, style: style)
      if !data.timeLabel.isEmpty { WidgetCaption(text: data.timeLabel, style: style) }
      Spacer(minLength: 4)
      if !data.usualLabel.isEmpty {
        WidgetBar(ratio: data.ratio, color: data.isOver ? style.over : style.accent, style: style)
        WidgetCaption(text: data.usualLabel, size: 12, style: style).padding(.top, 6)
      }
    }
    .padding(16)
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    .overlay(alignment: .topTrailing) {
      WidgetTap(url: EntryLink.expense, isSmall: true) {
        Image(systemName: "plus")
          .font(.system(size: 13, weight: .heavy))
          .foregroundStyle(style.onButton)
          .frame(width: 30, height: 30)
          .background(style.button, in: Circle())
          // Up to the corner, so that it is as easy to hit as any button.
          .padding(10)
          .contentShape(Rectangle())
      }
      .accessibilityLabel(strings?.expense ?? "Expense")
    }
  }
}

// MARK: - Past 7 Days

struct WeeklyExpenseView: View {
  let data: WeeklyExpenseData
  let today: String?
  let style: WidgetStyle

  /// The bars that carry their amount: today's, and the highest unless its
  /// amount would run into today's beside it.
  private func labelled(room: CGFloat, high: Double) -> [Int] {
    let days = data.days
    let current = days.firstIndex { $0.dayKey == today }
    var bars = current.map { [$0] } ?? []
    if let peak = days.indices.max(by: { days[$0].amount < days[$1].amount }), peak != current {
      let isClear = current.map {
        abs($0 - peak) > 1 || room * CGFloat((high - days[$0].amount) / high) > 14
      }
      if isClear ?? true { bars.append(peak) }
    }
    return bars.filter { days[$0].amount > 0 }
  }

  var body: some View {
    HStack(spacing: 18) {
      VStack(alignment: .leading, spacing: 0) {
        WidgetHeadline(
          label: data.titleLabel ?? "", figure: data.totalLabel, size: 30, style: style)
        Spacer(minLength: 4)
        WidgetCaption(text: data.averageLabel ?? "", style: style)
      }
      .frame(width: 104, alignment: .leading)
      GeometryReader { geo in
        let room = geo.size.height - 18
        let high = data.maxAmount > 0 ? data.maxAmount : 1
        let labelled = labelled(room: room - 20, high: high)
        ZStack(alignment: .bottom) {
          HStack(alignment: .bottom, spacing: 7) {
            ForEach(Array(data.days.enumerated()), id: \.offset) { index, day in
              let current = day.dayKey == today
              let share = CGFloat(day.amount / high)
              VStack(spacing: 5) {
                if labelled.contains(index) {
                  Text(day.barLabel)
                    .font(.system(size: 11, weight: .bold, design: .rounded))
                    .foregroundStyle(style.ink)
                    .lineLimit(1)
                    .fixedSize()
                    .frame(width: 0)
                }
                RoundedRectangle(cornerRadius: 7, style: .continuous)
                  .fill(
                    day.amount <= 0
                      ? style.track : current ? style.accent : style.accent.opacity(0.32))
                  .frame(height: day.amount <= 0 ? 5 : max(9, (room - 20) * share))
                  .widgetAccentable(day.amount > 0)
                Text(day.weekdayLabel)
                  .font(.system(size: 11, weight: current ? .bold : .semibold, design: .rounded))
                  .foregroundStyle(current ? style.ink : style.soft)
                  .frame(height: 13)
              }
              .frame(maxWidth: .infinity)
            }
          }
          if let average = data.averageAmount, average > 0 {
            Path { path in
              let y = room - (room - 20) * CGFloat(average / high)
              path.move(to: CGPoint(x: 0, y: y))
              path.addLine(to: CGPoint(x: geo.size.width, y: y))
            }
            .stroke(style.soft.opacity(0.7), style: StrokeStyle(lineWidth: 1.3, dash: [3, 4]))
          }
        }
        .frame(height: geo.size.height, alignment: .bottom)
      }
    }
    .padding(16)
  }
}

// MARK: - Calendar

struct CalendarView: View {
  let data: CalendarMonthData
  let today: String?
  let style: WidgetStyle
  @Environment(\.markRoom) private var markRoom

  private func level(_ day: CalendarDayData) -> Int {
    min(day.level ?? (day.expenseLabel.isEmpty ? 0 : 2), 4)
  }

  private func fill(_ level: Int) -> Color {
    guard level > 0 else { return style.tile }
    // Tinted, the figures are as white as the fill, so it stays faint.
    let strengths = style.isTinted ? [0.2, 0.28, 0.36, 0.46] : [0.16, 0.32, 0.52, 0.86]
    return style.accent.opacity(strengths[level - 1])
  }

  var body: some View {
    let columns = Array(repeating: GridItem(.flexible(), spacing: 5), count: 7)
    VStack(spacing: 0) {
      HStack(alignment: .firstTextBaseline) {
        WidgetFigure(text: data.monthName ?? data.monthLabel ?? "", size: 20, style: style)
        Spacer(minLength: 8)
        WidgetFigure(text: data.expenseLabel, size: 20, style: style)
      }
      .padding(.trailing, markRoom)
      LazyVGrid(columns: columns, spacing: 0) {
        ForEach(Array(data.weekdayLabels.enumerated()), id: \.offset) { _, label in
          Text(label)
            .font(.system(size: 11, weight: .semibold, design: .rounded))
            .foregroundStyle(style.soft)
        }
      }
      .padding(.top, 8)
      .padding(.bottom, 5)
      .accessibilityHidden(true)
      GeometryReader { geo in
        // A financial month can run well past 31 days, so the rows share the
        // height there is instead of asking for one.
        let rows = max(1, ceil(Double(data.leadingSpacers + data.days.count) / 7))
        let height = max(12, (geo.size.height - CGFloat(rows - 1) * 5) / CGFloat(rows))
        LazyVGrid(columns: columns, spacing: 5) {
          ForEach(0..<data.leadingSpacers, id: \.self) { _ in
            Color.clear.frame(height: height)
          }
          // LazyVGrid shares ids across its ForEach children: date keys keep
          // the days apart from the blank cells.
          ForEach(data.days, id: \.dayKey) { day in
            CalendarCell(
              day: day, fill: fill(level(day)), isStrong: level(day) == 4 && !style.isTinted,
              isToday: day.dayKey == today,
              isBlank: day.dayKey > (today ?? "9999") && level(day) == 0,
              height: height, style: style)
          }
        }
      }
      .accessibilityHidden(true)
    }
    .padding(16)
  }
}

struct CalendarCell: View {
  let day: CalendarDayData
  let fill: Color
  /// The deepest fill, which takes the button's text color.
  let isStrong: Bool
  let isToday: Bool
  /// Still to come, with nothing planned.
  let isBlank: Bool
  let height: CGFloat
  let style: WidgetStyle

  var body: some View {
    let shape = RoundedRectangle(cornerRadius: min(12, height * 0.28), style: .continuous)
    let ink = isStrong ? style.onButton : style.ink
    VStack(spacing: 0) {
      Text("\(day.dayNumber)")
        .font(.system(size: 12, weight: .semibold, design: .rounded))
        .foregroundStyle(isBlank ? style.faint : ink)
      if !day.expenseLabel.isEmpty, height > 30 {
        Text(day.expenseLabel)
          .font(.system(size: 9.5, weight: .semibold, design: .rounded))
          .foregroundStyle(ink.opacity(0.78))
          .lineLimit(1)
          .minimumScaleFactor(0.7)
      }
    }
    .frame(maxWidth: .infinity)
    .frame(height: height)
    .background(isBlank ? .clear : fill, in: shape)
    .overlay(alignment: .topTrailing) {
      if !day.incomeLabel.isEmpty {
        Circle().fill(style.good).frame(width: 6, height: 6).padding(5)
      }
    }
    .overlay { if isToday { shape.strokeBorder(style.ink, lineWidth: 2) } }
  }
}
