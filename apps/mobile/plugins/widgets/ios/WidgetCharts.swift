import SwiftUI
import WidgetKit

/// Points joined by a curve that never overshoots them, so a running total
/// that stands still is drawn standing still.
private func smoothPath(_ points: [CGPoint]) -> Path {
  var path = Path()
  guard let first = points.first else { return path }
  path.move(to: first)
  guard points.count > 1 else { return path }

  let slopes = zip(points, points.dropFirst()).map { from, to in
    to.x == from.x ? 0 : (to.y - from.y) / (to.x - from.x)
  }
  // Monotone cubic: a tangent is the harmonic mean of its two slopes, and flat
  // where the curve turns or stands still.
  let tangents = points.indices.map { index -> CGFloat in
    guard index > 0 else { return slopes[0] }
    guard index < slopes.count else { return slopes[slopes.count - 1] }
    let (before, after) = (slopes[index - 1], slopes[index])
    return before * after <= 0 ? 0 : 2 * before * after / (before + after)
  }
  for index in 1..<points.count {
    let (from, to) = (points[index - 1], points[index])
    let third = (to.x - from.x) / 3
    path.addCurve(
      to: to,
      control1: CGPoint(x: from.x + third, y: from.y + tangents[index - 1] * third),
      control2: CGPoint(x: to.x - third, y: to.y - tangents[index] * third))
  }
  return path
}

/// What a line on a month's chart is: solid for this month, dashes for the last.
struct LineKey: View {
  let label: String
  let color: Color
  var isDashed = false
  let style: WidgetStyle

  var body: some View {
    HStack(spacing: 5) {
      Path { path in
        path.move(to: CGPoint(x: 1, y: 1.5))
        path.addLine(to: CGPoint(x: 15, y: 1.5))
      }
      .stroke(
        color,
        style: StrokeStyle(
          lineWidth: isDashed ? 1.8 : 3, lineCap: .round, dash: isDashed ? [1.5, 4.5] : []))
      .frame(width: 16, height: 3)
      WidgetCaption(text: label, size: 12, style: style)
    }
  }
}

/// A month as a line that starts at the left edge and stops at today, filled to
/// the bottom, over last month's as dashes.
struct MonthLine: View {
  let days: Int
  let current: [Double]
  let previous: [Double]
  let color: Color
  let style: WidgetStyle
  /// Names the dashes ("Nov"), in the corner under where they end.
  var previousLabel: String = ""
  var lineWidth: CGFloat = 2.6
  /// Room above the highest point and under the lowest, so the line's dot is
  /// never cut, not even in the widget's corner on the first of a month.
  private let headroom: CGFloat = 8
  private let footroom: CGFloat = 12

  private var low: Double { min(0, current.min() ?? 0, previous.min() ?? 0) }
  private var high: Double { max(0, current.max() ?? 0, previous.max() ?? 0) }

  private func points(_ values: [Double], in size: CGSize) -> [CGPoint] {
    let span = high - low
    let slots = CGFloat(max(1, days - 1))
    return values.enumerated().map { index, value in
      let height = span > 0 ? CGFloat((value - low) / span) : 0
      return CGPoint(
        x: CGFloat(index) / slots * size.width,
        y: size.height - footroom - height * (size.height - headroom - footroom))
    }
  }

  /// This month's, from the left edge to a dot kept whole at either end of it.
  private func line(in size: CGSize) -> [CGPoint] {
    let points = points(current, in: size)
    guard let first = points.first, let last = points.last else { return [] }
    let end = CGPoint(x: min(max(last.x, 12), size.width - 8), y: last.y)
    let before = points.dropLast().map { CGPoint(x: min($0.x, end.x), y: $0.y) }
    return (before.isEmpty ? [first] : before) + [end]
  }

  var body: some View {
    GeometryReader { geo in
      let line = line(in: geo.size)
      if previous.count > 1 {
        smoothPath(points(previous, in: geo.size))
          .stroke(
            style.faint, style: StrokeStyle(lineWidth: 1.6, lineCap: .round, dash: [1.5, 5]))
      }
      if let last = line.last {
        Path { path in
          path.addPath(smoothPath(line))
          path.addLine(to: CGPoint(x: last.x, y: geo.size.height))
          path.addLine(to: CGPoint(x: 0, y: geo.size.height))
          path.closeSubpath()
        }
        .fill(
          LinearGradient(
            colors: [color.opacity(style.isDark ? 0.34 : 0.24), color.opacity(0.04)],
            startPoint: .top, endPoint: .bottom))
        smoothPath(line)
          .stroke(
            color, style: StrokeStyle(lineWidth: lineWidth, lineCap: .round, lineJoin: .round))
          .widgetAccentable()
        Circle()
          .fill(color)
          .overlay(Circle().strokeBorder(style.isTinted ? .clear : style.ground, lineWidth: 2.2))
          .frame(width: 12, height: 12)
          .position(last)
          .widgetAccentable()
        // Left out in the rare month so low that its line runs through there.
        if previous.count > 1, !previousLabel.isEmpty,
          last.x < geo.size.width - 90 || last.y < geo.size.height - 34
        {
          LineKey(label: previousLabel, color: style.soft, isDashed: true, style: style)
            .padding(.trailing, 16)
            .padding(.bottom, 9)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottomTrailing)
        }
      }
    }
  }
}

/// A bar filled from the left, with an optional mark for where the month is.
struct WidgetBar: View {
  let ratio: Double
  let color: Color
  var height: CGFloat = 10
  var pace: Double?
  /// The empty part, where it is not the widget's usual one.
  var track: Color?
  let style: WidgetStyle

  var body: some View {
    GeometryReader { geo in
      let fill = CGFloat(min(max(ratio, 0), 1))
      ZStack(alignment: .leading) {
        Capsule().fill(track ?? style.track)
        if fill > 0 {
          Capsule().fill(color)
            .frame(width: max(height, geo.size.width * fill))
            .widgetAccentable()
        }
        if let pace {
          Capsule().fill(style.ink)
            .frame(width: 2.5, height: height + 6)
            .offset(x: geo.size.width * CGFloat(min(max(pace, 0), 1)) - 1.25)
        }
      }
    }
    .frame(height: height)
  }
}

/// How much of a budget is used, with a notch for how far the month is.
struct WidgetRing<Center: View>: View {
  let ratio: Double
  let color: Color
  var pace: Double?
  let style: WidgetStyle
  @ViewBuilder let center: Center

  private let width: CGFloat = 13

  var body: some View {
    ZStack {
      Circle().inset(by: width / 2).stroke(style.track, lineWidth: width)
      Circle().inset(by: width / 2)
        .trim(from: 0, to: CGFloat(min(max(ratio, 0), 1)))
        .stroke(color, style: StrokeStyle(lineWidth: width, lineCap: .round))
        .rotationEffect(.degrees(-90))
        .widgetAccentable()
      if let pace {
        VStack {
          Capsule().fill(style.ink).frame(width: 2.5, height: width + 5).offset(y: -2.5)
          Spacer(minLength: 0)
        }
        .rotationEffect(.degrees(min(max(pace, 0), 1) * 360))
      }
      center.padding(.horizontal, width + 5)
    }
    .aspectRatio(1, contentMode: .fit)
  }
}
