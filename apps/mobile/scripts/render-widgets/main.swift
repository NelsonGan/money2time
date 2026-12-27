import AppKit
import SwiftUI
import WidgetKit

// Draws every widget of one snapshot to a sheet per look. See render-widgets.sh.

let arguments = CommandLine.arguments
let snapshot = WidgetStore.decode(try! String(contentsOfFile: arguments[1], encoding: .utf8))!
WidgetArtwork.folder = URL(fileURLWithPath: arguments[2])
let out = arguments[3]

/// Points of a small widget, and of a medium and a large one's sides.
func points(_ small: CGFloat, _ wide: CGFloat, _ tall: CGFloat) -> [WidgetFamily: CGSize] {
  [
    .systemSmall: CGSize(width: small, height: small),
    .systemMedium: CGSize(width: wide, height: small),
    .systemLarge: CGSize(width: wide, height: tall),
  ]
}

/// An iPhone 18 Pro's, or the smallest there are: an iPhone SE's and an iPad mini's.
let sizes: [WidgetFamily: CGSize] =
  if arguments.contains("--small") {
    points(148, 321, 324)
  } else if arguments.contains("--ipad") {
    points(141, 305.5, 305.5)
  } else {
    points(158, 338, 354)
  }

/// What WidgetBundle.swift offers of each.
let families: [(SnapshotWidget, [WidgetFamily])] = [
  (.monthlySpend, [.systemMedium]), (.quickAdd, [.systemSmall, .systemMedium]),
  (.today, [.systemSmall]), (.waysToAdd, [.systemSmall, .systemMedium]),
  (.priceInHours, [.systemSmall]), (.monthOverview, [.systemLarge]),
  (.upcomingBills, [.systemSmall, .systemMedium, .systemLarge]),
  (.topCategories, [.systemMedium, .systemLarge]), (.weekly, [.systemMedium]),
  (.calendar, [.systemLarge]), (.goal, [.systemSmall, .systemMedium]), (.workDays, [.systemMedium]),
  (.moneyChick, [.systemSmall]), (.savingsRate, [.systemSmall, .systemMedium]),
  (.savingsHistory, [.systemLarge]), (.budget, [.systemSmall]),
  (.budgetBreakdown, [.systemMedium, .systemLarge]),
]

/// ImageRenderer refuses SwiftUI's own, and only its looks matter here.
struct Link<Label: View>: View {
  let label: Label

  init(destination: URL, @ViewBuilder label: () -> Label) {
    self.label = label()
  }

  var body: some View { label }
}

struct Card: View {
  let name: String
  let widget: SnapshotWidget
  let family: WidgetFamily
  var tile: String?
  var isLocked = false
  /// As the gallery shows a Pro one.
  var isMarked = false
  let style: WidgetStyle

  var body: some View {
    let size = sizes[family]!
    let face = WidgetFace(
      widget: widget, snapshot: snapshot, family: family, tile: tile, style: style)
    VStack(spacing: 6) {
      Group {
        if isLocked {
          LockedView(label: snapshot.strings?.unlock ?? "Unlock Pro", style: style) { face }
        } else {
          face.proMark(on: widget, isShown: isMarked)
        }
      }
      .frame(width: size.width, height: size.height)
      .background {
        widget == .moneyChick
          ? MoneyChickView.ground(snapshot.moneyChick, style: style) : style.ground
      }
      .background { if style.isTinted { Color.white.opacity(0.16) } }
      .clipShape(RoundedRectangle(cornerRadius: 24, style: .continuous))
      Text(name)
        .font(.system(size: 11, weight: .medium))
        .foregroundStyle(style.isDark ? .white : .black)
        .opacity(0.6)
    }
  }
}

/// The widgets in rows no wider than three medium ones, the large ones last.
struct Sheet: View {
  let style: WidgetStyle
  let wallpaper: AnyView

  private var cards: [Card] {
    let all = families.flatMap { widget, families in
      families.map { Card(name: "\(widget)", widget: widget, family: $0, style: style) }
    }
    return all + [
      Card(name: "locked", widget: .weekly, family: .systemMedium, isLocked: true, style: style),
      Card(name: "locked", widget: .waysToAdd, family: .systemSmall, isLocked: true, style: style),
      Card(name: "gallery", widget: .today, family: .systemSmall, isMarked: true, style: style),
      Card(name: "gallery", widget: .waysToAdd, family: .systemSmall, isMarked: true, style: style),
      Card(name: "gallery", widget: .waysToAdd, family: .systemMedium, isMarked: true, style: style),
      Card(name: "gallery", widget: .priceInHours, family: .systemSmall, isMarked: true, style: style),
      Card(name: "monthOverview", widget: .monthOverview, family: .systemLarge, tile: "income", style: style),
      Card(name: "monthOverview", widget: .monthOverview, family: .systemLarge, tile: "saved", style: style),
    ]
  }

  private var rows: [[Card]] {
    let isLarge = { (card: Card) in card.family == .systemLarge }
    var rows: [[Card]] = [[]]
    var width: CGFloat = 0
    for card in cards.filter({ !isLarge($0) }) + cards.filter(isLarge) {
      let isNewKind = rows.last?.last.map { isLarge($0) != isLarge(card) } ?? false
      if width + sizes[card.family]!.width > 1060 || isNewKind {
        rows.append([])
        width = 0
      }
      rows[rows.count - 1].append(card)
      width += sizes[card.family]!.width + 22
    }
    return rows
  }

  var body: some View {
    VStack(alignment: .leading, spacing: 18) {
      ForEach(Array(rows.enumerated()), id: \.offset) { _, row in
        HStack(alignment: .top, spacing: 22) {
          ForEach(Array(row.enumerated()), id: \.offset) { _, card in card }
        }
      }
    }
    .padding(26)
    .background { wallpaper }
  }
}

@MainActor
func draw(_ name: String, _ scheme: ColorScheme, _ mode: WidgetRenderingMode, on wallpaper: some View) {
  let style = WidgetStyle.resolve(snapshot, scheme: scheme, mode: mode)
  let sheet = Sheet(style: style, wallpaper: AnyView(wallpaper))
  let renderer = ImageRenderer(content: sheet.environment(\.colorScheme, scheme))
  renderer.scale = 2
  let path = "\(out)/\(name).png"
  try! NSBitmapImageRep(cgImage: renderer.cgImage!)
    .representation(using: .png, properties: [:])!
    .write(to: URL(fileURLWithPath: path))
  print(path)
}

MainActor.assumeIsolated {
  draw("light", .light, .fullColor, on: Color(hex: 0xD9DBE0))
  draw("dark", .dark, .fullColor, on: Color(hex: 0x3A4250))
  draw(
    "tinted", .dark, .accented,
    on: LinearGradient(
      colors: [Color(hex: 0x51627A), Color(hex: 0x8A7391), Color(hex: 0xC98A78)],
      startPoint: .topLeading, endPoint: .bottomTrailing))
}
