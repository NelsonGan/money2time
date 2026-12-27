import AppIntents
import SwiftUI
import WidgetKit

// MARK: - Savings

struct SavingsRateView: View {
  let data: SavingsRateData
  let style: WidgetStyle

  var body: some View {
    let kept = data.isPositive ? min(max(data.savingsRate, 0), 1) : 0
    let color = data.isPositive ? style.good : style.over
    VStack(alignment: .leading, spacing: 0) {
      WidgetHeadline(
        label: data.titleLabel ?? "", figure: data.rateLabel, size: 40,
        color: data.hasIncome ? color : style.faint, style: style)
      WidgetCaption(
        text: data.hasIncome ? data.timeEquivalentLabel : (data.hintLabel ?? ""), style: style)
      Spacer(minLength: 6)
      if data.hasIncome {
        GeometryReader { geo in
          HStack(spacing: 3) {
            // What went out, then what stayed.
            if kept < 1 {
              Capsule().fill(style.accent.opacity(0.32))
            }
            if kept > 0 {
              Capsule().fill(color)
                .frame(width: max(14, (geo.size.width - 3) * CGFloat(kept)))
                .widgetAccentable()
            }
          }
        }
        .frame(height: 14)
        HStack {
          WidgetCaption(text: "\(data.spentCaption ?? "") \(data.expenseLabel)", style: style)
          Spacer(minLength: 8)
          WidgetCaption(text: "\(data.savedCaption) \(data.savedLabel)", style: style)
        }
        .padding(.top, 6)
      }
    }
    .padding(16)
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
  }
}

struct SavingsRingView: View {
  let data: SavingsRateData
  let style: WidgetStyle

  var body: some View {
    let color = data.isPositive ? style.good : style.over
    WidgetRing(
      ratio: data.isPositive ? data.savingsRate : 0, color: color, style: style
    ) {
      VStack(spacing: 0) {
        WidgetFigure(
          text: data.rateLabel, size: 30, color: data.hasIncome ? color : style.faint,
          style: style)
        WidgetCaption(text: data.hasIncome ? data.savedCaption : "", size: 12, style: style)
      }
    }
    .padding(14)
    .frame(maxWidth: .infinity, maxHeight: .infinity)
  }
}

/// The last six months as columns: kept above the line, overspent below it.
struct SavingsHistoryView: View {
  let data: SavingsHistoryData
  let style: WidgetStyle

  var body: some View {
    let months = Array(data.months.reversed())
    let values = months.map { $0.saved ?? 0 }
    let high = max(values.max() ?? 0, 0)
    let low = min(values.min() ?? 0, 0)
    VStack(alignment: .leading, spacing: 0) {
      WidgetHeadline(
        label: data.titleLabel ?? "", figure: data.totalSavedLabel,
        caption: data.averageLabel ?? "", color: data.totalIsPositive ? nil : style.over,
        style: style)
      GeometryReader { geo in
        // Room for a value over the tallest column and under the lowest, also
        // where one is no taller than the least a column is drawn at.
        let least: CGFloat = 5
        let label = least + 18
        let room = geo.size.height - label - (low < 0 ? label : 0)
        let span = high > low ? high - low : 1
        // At the foot when nothing was saved yet, where columns will stand.
        let zero = label + room * CGFloat(high > low ? high / span : 1)
        ZStack(alignment: .topLeading) {
          HStack(alignment: .top, spacing: 10) {
            ForEach(Array(months.enumerated()), id: \.offset) { index, month in
              let value = month.saved ?? 0
              let height = max(month.hasActivity ? least : 0, room * CGFloat(abs(value) / span))
              let isLast = index == months.count - 1
              ZStack(alignment: .top) {
                Text(month.hasActivity ? month.savedLabel : "")
                  .font(.system(size: 11.5, weight: .bold, design: .rounded))
                  .foregroundStyle(isLast ? style.ink : style.soft)
                  .lineLimit(1)
                  .minimumScaleFactor(0.6)
                  .offset(y: value >= 0 ? zero - height - 17 : zero + height + 3)
                RoundedRectangle(cornerRadius: 9, style: .continuous)
                  .fill(
                    value < 0 ? style.over : isLast ? style.good : style.good.opacity(0.38))
                  .frame(height: height)
                  .offset(y: value >= 0 ? zero - height : zero)
                  .widgetAccentable()
              }
              .frame(maxWidth: .infinity)
            }
          }
          Rectangle().fill(style.track).frame(height: 1.5).offset(y: zero)
        }
      }
      .padding(.top, 10)
      HStack(spacing: 10) {
        ForEach(Array(months.enumerated()), id: \.offset) { index, month in
          Text(month.monthLabel)
            .font(.system(size: 12, weight: .semibold, design: .rounded))
            .foregroundStyle(index == months.count - 1 ? style.ink : style.soft)
            .lineLimit(1)
            .minimumScaleFactor(0.7)
            .frame(maxWidth: .infinity)
        }
      }
      .padding(.top, 8)
    }
    .padding(16)
  }
}

// MARK: - Budget

/// The accent while there is room, amber once it is running out, red when over.
private func budgetColor(isOver: Bool, isRunningOut: Bool?, style: WidgetStyle) -> Color {
  if isOver { return style.over }
  if isRunningOut == true, !style.isTinted {
    return Color(hex: style.isDark ? 0xE8AD4A : 0xE59A2E)
  }
  return style.accent
}

struct BudgetRingView: View {
  let data: BudgetRingData
  let style: WidgetStyle

  var body: some View {
    WidgetRing(
      ratio: data.usageRatio,
      color: budgetColor(isOver: data.isOver, isRunningOut: data.isRunningOut, style: style),
      pace: data.paceRatio, style: style
    ) {
      VStack(spacing: 0) {
        WidgetFigure(
          text: data.remainingLabel, size: 25, color: data.isOver ? style.over : nil,
          style: style)
        WidgetCaption(text: data.leftWord ?? data.captionLabel, size: 12, style: style)
      }
    }
    .padding(14)
    .frame(maxWidth: .infinity, maxHeight: .infinity)
  }
}

struct BudgetLine: View {
  let line: BudgetLineData
  let style: WidgetStyle

  var body: some View {
    HStack(spacing: 10) {
      WidgetIcon(icon: line.icon, emoji: line.emoji, size: 32, style: style)
      VStack(spacing: 5) {
        HStack(alignment: .firstTextBaseline, spacing: 8) {
          Text(line.name)
            .font(.system(size: 14, weight: .semibold, design: .rounded))
            .foregroundStyle(style.ink)
          Spacer(minLength: 0)
          Text(line.leftLabel ?? "\(line.spentLabel) / \(line.budgetedLabel)")
            .font(.system(size: 12.5, weight: .semibold, design: .rounded))
            .foregroundStyle(line.isOver ? style.over : style.soft)
            .layoutPriority(1)
        }
        .lineLimit(1)
        WidgetBar(
          // One with nothing budgeted has no ratio to be over by.
          ratio: line.isOver ? 1 : line.usageRatio,
          color: budgetColor(isOver: line.isOver, isRunningOut: line.isRunningOut, style: style),
          height: 9, style: style)
      }
    }
  }
}

struct BudgetBreakdownView: View {
  let data: BudgetBreakdownData
  let isLarge: Bool
  let style: WidgetStyle
  @Environment(\.markRoom) private var markRoom

  var body: some View {
    let room = isLarge ? 4 : 3
    let lines = Array(data.categories.prefix(room))
    // Medium is its categories alone, unless the budget has none.
    let hasTotal = isLarge || lines.isEmpty
    VStack(alignment: .leading, spacing: 0) {
      if hasTotal {
        WidgetHeadline(
          label: data.monthLabel, figure: data.remainingLabel,
          caption: data.detailLabel ?? "", color: data.isOver ? style.over : nil, style: style)
        WidgetBar(
          ratio: data.usageRatio,
          color: budgetColor(isOver: data.isOver, isRunningOut: data.isRunningOut, style: style),
          height: 14, pace: data.paceRatio, style: style)
          .padding(.top, 12)
      }
      ForEach(Array(lines.enumerated()), id: \.offset) { index, line in
        if isLarge || index > 0 { Spacer(minLength: 4) }
        BudgetLine(line: line, style: style)
          .padding(.trailing, !hasTotal && index == 0 ? markRoom : 0)
      }
      if hasTotal, lines.count < room { Spacer(minLength: 0) }
    }
    .padding(16)
  }
}

// MARK: - Upcoming Bills

private struct BillMark: View {
  let icon: String?
  let emoji: String
  let size: CGFloat
  let style: WidgetStyle

  var body: some View {
    WidgetIcon(icon: icon, emoji: emoji, size: size, radius: size * 0.26, style: style)
  }
}

struct NextBillView: View {
  let data: UpcomingBillsData
  let style: WidgetStyle

  var body: some View {
    VStack(alignment: .leading, spacing: 0) {
      if let bill = data.next.first {
        HStack(alignment: .top) {
          BillMark(icon: bill.icon, emoji: bill.emoji, size: 46, style: style)
          Spacer(minLength: 0)
          if data.alsoDue > 0 {
            Text("+\(data.alsoDue)")
              .font(.system(size: 13, weight: .bold, design: .rounded))
              .foregroundStyle(style.soft)
              .padding(.horizontal, 9)
              .frame(height: 26)
              .background(style.tile, in: Capsule())
          }
        }
        Spacer(minLength: 6)
        WidgetFigure(text: bill.whenLabel, size: 23, style: style)
        WidgetCaption(text: bill.name, size: 13, style: style)
        WidgetFigure(text: bill.amountLabel, size: 15, style: style).padding(.top, 1)
      }
    }
    .padding(16)
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
  }
}

struct BillsWeekView: View {
  let data: UpcomingBillsData
  let style: WidgetStyle
  @Environment(\.markRoom) private var markRoom

  var body: some View {
    VStack(spacing: 0) {
      HStack(alignment: .firstTextBaseline) {
        WidgetLabel(text: data.titleLabel, style: style)
        Spacer(minLength: 8)
        WidgetFigure(text: data.totalLabel, size: 20, style: style)
      }
      .padding(.trailing, markRoom)
      // On the smallest iPad the days give way, not the words over them.
      .layoutPriority(2)
      Spacer(minLength: 8)
      HStack(spacing: 6) {
        ForEach(Array(data.week.enumerated()), id: \.offset) { index, day in
          VStack(spacing: 2) {
            Text(day.weekdayLabel)
              .font(.system(size: 11, weight: .semibold, design: .rounded))
              .foregroundStyle(style.soft)
            Text("\(day.dayNumber)")
              .font(.system(size: 15, weight: .bold, design: .rounded))
              .foregroundStyle(index == 0 ? style.accent : style.ink)
            Spacer(minLength: 0)
            if day.billCount > 0 {
              BillMark(icon: day.icon, emoji: day.emoji ?? "", size: 25, style: style)
                .modifier(BillCount(count: day.billCount, style: style))
            }
          }
          .padding(.vertical, 8)
          .frame(maxWidth: .infinity)
          .background(
            day.billCount > 0 ? style.wash(style.accent) : style.tile,
            in: RoundedRectangle(cornerRadius: 13, style: .continuous))
        }
      }
      .frame(maxHeight: 88)
      .layoutPriority(1)
    }
    .padding(16)
  }
}

/// How many bills share a day, on the corner of the first one's picture. The
/// picture is cut out around it, so the number reads where iOS tints the widget
/// and lets nothing be opaque.
private struct BillCount: ViewModifier {
  let count: Int
  let style: WidgetStyle

  private struct Around: Shape {
    func path(in rect: CGRect) -> Path {
      var path = Path(rect)
      path.addEllipse(in: CGRect(x: rect.maxX - 12, y: rect.maxY - 13, width: 19, height: 19))
      return path
    }
  }

  func body(content: Content) -> some View {
    if count > 1 {
      content
        .mask { Around().fill(style: FillStyle(eoFill: true)) }
        .overlay(alignment: .bottomTrailing) {
          Text("\(count)")
            .font(.system(size: 9.5, weight: .heavy, design: .rounded))
            .foregroundStyle(style.onButton)
            .frame(width: 15, height: 15)
            .background(style.button, in: Circle())
            .offset(x: 5, y: 4)
        }
    } else {
      content
    }
  }
}

struct BillsMonthView: View {
  let data: UpcomingBillsData
  let today: String?
  let style: WidgetStyle
  @Environment(\.markRoom) private var markRoom

  var body: some View {
    let columns = Array(repeating: GridItem(.flexible(), spacing: 4), count: 7)
    let rows = max(1, (data.leadingSpacers + data.month.count + 6) / 7)
    VStack(alignment: .leading, spacing: 0) {
      HStack(alignment: .firstTextBaseline) {
        WidgetFigure(text: data.monthTitle, size: 20, style: style)
        Spacer(minLength: 8)
        WidgetFigure(text: data.monthTotalLabel, size: 20, style: style)
      }
      .padding(.trailing, markRoom)
      LazyVGrid(columns: columns, spacing: 0) {
        ForEach(Array(data.weekdayLabels.enumerated()), id: \.offset) { _, label in
          Text(label)
            .font(.system(size: 11, weight: .semibold, design: .rounded))
            .foregroundStyle(style.soft)
        }
      }
      .padding(.top, 6)
      .accessibilityHidden(true)
      GeometryReader { geo in
        let height = max(12, (geo.size.height - CGFloat(rows - 1) * 4) / CGFloat(rows))
        LazyVGrid(columns: columns, spacing: 4) {
          ForEach(0..<data.leadingSpacers, id: \.self) { _ in
            Color.clear.frame(height: height)
          }
          ForEach(data.month, id: \.dayKey) { day in
            let isPast = day.dayKey < (today ?? "")
            let shape = RoundedRectangle(cornerRadius: 9, style: .continuous)
            ZStack {
              if day.billCount > 0 {
                BillMark(
                  icon: day.icon, emoji: day.emoji ?? "", size: min(height - 4, 25), style: style)
                  .opacity(isPast ? 0.38 : 1)
              } else {
                Text("\(day.dayNumber)")
                  .font(.system(size: 12, weight: .semibold, design: .rounded))
                  .foregroundStyle(isPast ? style.faint : style.ink)
              }
            }
            .frame(maxWidth: .infinity)
            .frame(height: height)
            .background(
              day.billCount > 0 && !isPast ? style.wash(style.accent) : style.tile, in: shape)
            .overlay { if day.dayKey == today { shape.strokeBorder(style.ink, lineWidth: 2) } }
          }
        }
      }
      .padding(.top, 5)
      .accessibilityHidden(true)
      VStack(spacing: 8) {
        // Fewer under a financial month of more than six weeks.
        ForEach(Array(data.next.prefix(min(3, max(1, 9 - rows))).enumerated()), id: \.offset) {
          _, bill in
          HStack(spacing: 10) {
            BillMark(icon: bill.icon, emoji: bill.emoji, size: 28, style: style)
            Text(bill.name)
              .font(.system(size: 14, weight: .semibold, design: .rounded))
              .foregroundStyle(style.ink)
              .lineLimit(1)
              .minimumScaleFactor(0.7)
            WidgetCaption(text: bill.whenLabel, style: style)
            Spacer(minLength: 4)
            WidgetFigure(text: bill.amountLabel, size: 14, style: style)
              .layoutPriority(1)
          }
        }
      }
      // The month above gives way on a smaller phone, not these.
      .fixedSize(horizontal: false, vertical: true)
      .padding(.top, 12)
    }
    .padding(16)
  }
}

// MARK: - Top Categories

struct TopCategoriesView: View {
  let data: TopCategoriesData
  let isLarge: Bool
  let style: WidgetStyle

  var body: some View {
    VStack(alignment: .leading, spacing: 0) {
      WidgetHeadline(
        label: data.titleLabel, figure: data.totalLabel, size: isLarge ? 34 : 28, style: style)
        .layoutPriority(2)
      Spacer(minLength: 8)
      if data.items.isEmpty {
        WidgetCaption(text: data.emptyLabel, style: style)
      } else {
        GeometryReader { geo in
          let gaps = CGFloat(data.items.count - 1) * 3
          let widths = Self.widths(data.items.map(\.share), in: geo.size.width - gaps)
          HStack(alignment: .top, spacing: 3) {
            ForEach(Array(data.items.enumerated()), id: \.offset) { index, item in
              VStack(spacing: 5) {
                ZStack {
                  UnevenRoundedRectangle(
                    topLeadingRadius: index == 0 ? 13 : 5,
                    bottomLeadingRadius: index == 0 ? 13 : 5,
                    bottomTrailingRadius: index == data.items.count - 1 ? 13 : 5,
                    topTrailingRadius: index == data.items.count - 1 ? 13 : 5,
                    style: .continuous
                  )
                  .fill(style.hue(index))
                  .widgetAccentable()
                  WidgetIcon(icon: item.icon, emoji: item.emoji, size: 26, style: style)
                }
                .frame(height: max(28, geo.size.height - 20))
                Text(item.percentLabel)
                  .font(.system(size: 12, weight: .bold, design: .rounded))
                  .foregroundStyle(index == 0 ? style.ink : style.soft)
                  .lineLimit(1)
                  .fixedSize()
              }
              .frame(width: widths[index])
              .accessibilityElement(children: .ignore)
              .accessibilityLabel("\(item.name) \(item.percentLabel)")
            }
          }
        }
        .frame(maxHeight: 64)
        .layoutPriority(1)
        if isLarge {
          ForEach(Array(data.items.enumerated()), id: \.offset) { index, item in
            Spacer(minLength: 4)
            HStack(spacing: 10) {
              RoundedRectangle(cornerRadius: 3, style: .continuous)
                .fill(style.hue(index))
                .frame(width: 10, height: 10)
              Text(item.name)
                .font(.system(size: 15, weight: .semibold, design: .rounded))
                .foregroundStyle(style.ink)
                .lineLimit(1)
              Spacer(minLength: 8)
              WidgetFigure(text: item.amountLabel, size: 15, style: style)
                .layoutPriority(1)
            }
          }
        }
      }
    }
    .padding(16)
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
  }

  /// Each block by its share, none too narrow for its picture: those that
  /// would be take the least there is, and the rest share what is left.
  static func widths(_ shares: [Double], in total: CGFloat) -> [CGFloat] {
    let least = min(34, total / CGFloat(max(shares.count, 1)))
    var isNarrow = shares.map { _ in false }
    var perShare: CGFloat = 0
    for _ in shares {
      let wide = zip(shares, isNarrow).filter { !$1 }.map(\.0).reduce(0, +)
      let spare = total - least * CGFloat(isNarrow.filter { $0 }.count)
      perShare = spare / CGFloat(max(wide, 0.0001))
      let narrow = zip(shares, isNarrow).map { $1 || CGFloat($0) * perShare < least }
      if narrow == isNarrow { break }
      isNarrow = narrow
    }
    return zip(shares, isNarrow).map { $1 ? least : CGFloat($0) * perShare }
  }
}

// MARK: - Month Overview

/// Chooses the tile whose line Month Overview draws.
struct ShowOverviewTileIntent: AppIntent {
  static let title: LocalizedStringResource = "Show on Month Overview"
  static let isDiscoverable = false

  @Parameter(title: "Tile")
  var tile: String

  init() {}

  init(_ tile: String) {
    self.tile = tile
  }

  func perform() async throws -> some IntentResult {
    WidgetStore.defaults?.set(tile, forKey: WidgetStore.overviewTileKey)
    return .result()
  }
}

struct MonthOverviewView: View {
  let data: MonthOverviewData
  let selected: String?
  /// False behind the Pro lock, where a tap opens the paywall instead.
  var isInteractive = true
  let style: WidgetStyle

  private func color(_ key: String) -> Color {
    switch key {
    case "income", "saved": return style.good
    default: return style.accent
    }
  }

  var body: some View {
    let current = data.tiles.first { $0.key == selected } ?? data.tiles.first
    VStack(alignment: .leading, spacing: 0) {
      VStack(spacing: 8) {
        ForEach([0, 2], id: \.self) { row in
          HStack(spacing: 8) {
            ForEach(Array(data.tiles.dropFirst(row).prefix(2).enumerated()), id: \.offset) {
              _, tile in
              let face = OverviewTile(
                tile: tile, isOn: tile.key == current?.key, color: color(tile.key), style: style)
              if isInteractive {
                Button(intent: ShowOverviewTileIntent(tile.key)) { face }.buttonStyle(.plain)
              } else {
                face
              }
            }
          }
        }
      }
      .padding([.horizontal, .top], 14)
      if let current {
        HStack(spacing: 16) {
          LineKey(label: data.titleLabel, color: color(current.key), style: style)
          if !current.previous.isEmpty {
            LineKey(label: data.previousLabel, color: style.soft, isDashed: true, style: style)
          }
        }
        .padding(.leading, 27)
        .padding(.top, 13)
        MonthLine(
          days: data.days, current: current.series, previous: current.previous,
          color: color(current.key), style: style, lineWidth: 3)
      }
    }
  }
}

private struct OverviewTile: View {
  let tile: OverviewTileData
  let isOn: Bool
  let color: Color
  let style: WidgetStyle

  var body: some View {
    let shape = RoundedRectangle(cornerRadius: 16, style: .continuous)
    VStack(alignment: .leading, spacing: 0) {
      WidgetCaption(text: tile.label, size: 13, style: style)
      WidgetFigure(text: tile.value, size: 21, style: style)
    }
    .padding(.horizontal, 13)
    .padding(.vertical, 9)
    .frame(maxWidth: .infinity, alignment: .leading)
    .background(isOn ? style.wash(color) : style.tile, in: shape)
    .overlay { if isOn { shape.strokeBorder(color, lineWidth: 2).widgetAccentable() } }
    .accessibilityElement(children: .combine)
    .accessibilityAddTraits(isOn ? .isSelected : [])
  }
}

// MARK: - Goal

struct GoalView: View {
  let data: GoalData
  let isSmall: Bool
  let style: WidgetStyle

  var body: some View {
    GeometryReader { geo in
      let photo = WidgetArtwork.photo(data.cover, filling: geo.size)
      ZStack {
        // Not the widget's ground, which iOS takes away with a tint.
        photo?.artwork()
        words(onPhoto: photo != nil)
      }
    }
  }

  private func words(onPhoto: Bool) -> some View {
    let text = onPhoto ? Color.white : style.ink
    return VStack(alignment: .leading, spacing: 0) {
      if !onPhoto {
        WidgetIcon(
          icon: data.icon, emoji: data.emoji.isEmpty ? "🎯" : data.emoji,
          size: isSmall ? 38 : 44, style: style)
      }
      Spacer(minLength: 0)
      if isSmall {
        WidgetFigure(text: data.name, size: 21, color: text, style: style)
        WidgetFigure(text: data.leftLabel, size: 13.5, color: text.opacity(0.9), style: style)
      } else {
        HStack(alignment: .firstTextBaseline) {
          WidgetFigure(text: data.name, size: 24, color: text, style: style)
          Spacer(minLength: 8)
          WidgetFigure(text: data.leftLabel, size: 16, color: text, style: style)
        }
      }
      GeometryReader { geo in
        ZStack(alignment: .leading) {
          Capsule().fill(onPhoto ? .white.opacity(0.34) : style.track)
          if data.ratio > 0 {
            Capsule().fill(onPhoto ? .white : style.accent)
              .frame(width: max(9, geo.size.width * CGFloat(min(data.ratio, 1))))
              .widgetAccentable()
          }
        }
      }
      .frame(height: 9)
      .padding(.top, 8)
    }
    .padding(16)
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
  }
}

// MARK: - Price in Hours

/// What a few prices cost in the user's own hours, to glance at in a shop.
struct PriceInHoursView: View {
  let data: PriceInHoursData
  let style: WidgetStyle

  /// One size for every row, small enough for the longest of them.
  private func scale(in room: CGFloat) -> CGFloat {
    let longest = data.rows.map {
      WidgetText.width($0.price, size: 15, weight: .semibold)
        + WidgetText.width($0.time, size: 17, weight: .bold)
    }.max()
    return min(1, (room - 10) / max(longest ?? 1, 1))
  }

  var body: some View {
    GeometryReader { geo in
      let scale = scale(in: geo.size.width)
      VStack(alignment: .leading, spacing: 0) {
        WidgetLabel(text: data.titleLabel, style: style)
        Spacer(minLength: 4)
        ForEach(Array(data.rows.enumerated()), id: \.offset) { index, row in
          if index > 0 { Spacer(minLength: 0) }
          HStack(alignment: .firstTextBaseline, spacing: 6) {
            Text(row.price)
              .font(.system(size: 15 * scale, weight: .semibold, design: .rounded))
              .foregroundStyle(style.soft)
            Spacer(minLength: 0)
            Text(row.time)
              .font(.system(size: 17 * scale, weight: .bold, design: .rounded))
              .foregroundStyle(style.accent)
              .widgetAccentable()
          }
          .lineLimit(1)
          .minimumScaleFactor(0.65)
        }
      }
    }
    .padding(16)
  }
}

// MARK: - Work Days

/// The month's work as a row of days: the ones its spending took, then the
/// ones still kept.
struct WorkDaysView: View {
  let data: WorkDaysData
  let style: WidgetStyle

  var body: some View {
    let total = max(data.total, Int(data.used.rounded(.up)), 1)
    VStack(alignment: .leading, spacing: 0) {
      WidgetHeadline(
        label: data.titleLabel, figure: data.figureLabel, caption: data.captionLabel, size: 28,
        style: style)
      Spacer(minLength: 8)
      HStack(spacing: total > 24 ? 3 : 4) {
        ForEach(0..<min(total, 31), id: \.self) { index in
          let part = min(max(data.used - Double(index), 0), 1)
          GeometryReader { geo in
            ZStack(alignment: .bottom) {
              Rectangle().fill(style.good.opacity(style.isTinted ? 0.2 : style.isDark ? 0.34 : 0.28))
              // A day only part spent fills from the bottom.
              Rectangle().fill(style.accent)
                .frame(height: geo.size.height * CGFloat(part))
                .widgetAccentable()
            }
          }
          .clipShape(RoundedRectangle(cornerRadius: 5, style: .continuous))
        }
      }
      .frame(height: 38)
    }
    .padding(16)
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
  }
}

// MARK: - Money Chick

/// The chick, in the mood this month's spending puts it in.
struct MoneyChickView: View {
  let data: MoneyChickData
  let style: WidgetStyle
  @Environment(\.markRoom) private var markRoom

  static func ground(_ data: MoneyChickData?, style: WidgetStyle) -> Color {
    guard !style.isTinted else { return .clear }
    switch data?.mood {
    case "below": return Color(hex: style.isDark ? 0x1F3A2F : 0xDDF0E3)
    case "above": return Color(hex: style.isDark ? 0x432824 : 0xFBDCD2)
    case "level": return Color(hex: style.isDark ? 0x3D321D : 0xFFF0C9)
    default: return Color(hex: style.isDark ? 0x25303F : 0xE4ECF6)
    }
  }

  private var pose: String {
    switch data.mood {
    case "below": return "chick-relaxing.png"
    case "above": return "chick-shocked.png"
    case "level": return "chick-happy.png"
    default: return "chick-sleeping.png"
    }
  }

  var body: some View {
    ZStack(alignment: .bottomTrailing) {
      if let image = WidgetArtwork.image(pose, side: 100) {
        image.artwork().scaledToFit()
          .frame(height: 100)
          .offset(x: -4, y: 5)
      }
      VStack(alignment: .leading, spacing: 0) {
        WidgetLabel(text: data.titleLabel, style: style).padding(.trailing, markRoom)
        WidgetFigure(text: data.valueLabel, size: 23, style: style)
        Spacer(minLength: 0)
      }
      .padding(16)
      .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    }
  }
}

// MARK: - Ways to Add

struct WaysToAddView: View {
  let strings: WidgetStrings?
  let isSmall: Bool
  let style: WidgetStyle

  private var ways: [(name: String, icon: String, url: String)] {
    [
      (strings?.type ?? "Type", "add-keypad.png", "money2time://add?action=quick"),
      (strings?.scan ?? "Scan", "add-scan-receipt.png", "money2time://add?action=scan"),
      (strings?.speak ?? "Speak", "add-mic.png", "money2time://add?action=voice"),
      (strings?.split ?? "Split", "add-split-notes.png", "money2time://add?action=split"),
    ]
  }

  var body: some View {
    let gap: CGFloat = 8
    VStack(spacing: gap) {
      ForEach(isSmall ? [0, 2] : [0], id: \.self) { row in
        HStack(spacing: gap) {
          ForEach(Array(ways.dropFirst(row).prefix(isSmall ? 2 : 4).enumerated()), id: \.offset) {
            _, way in
            WidgetTap(url: way.url, isSmall: isSmall) {
              VStack(spacing: isSmall ? 1 : 8) {
                WidgetIcon(icon: way.icon, emoji: "", size: isSmall ? 34 : 46, style: style)
                Text(way.name)
                  .font(.system(size: isSmall ? 11.5 : 14, weight: .semibold, design: .rounded))
                  .foregroundStyle(style.ink)
                  .lineLimit(1)
                  .minimumScaleFactor(0.65)
                  .padding(.horizontal, 4)
              }
              .frame(maxWidth: .infinity, maxHeight: .infinity)
              .background(
                style.tile, in: RoundedRectangle(cornerRadius: 17, style: .continuous))
            }
          }
        }
      }
    }
    .padding(12)
  }
}
