import ImageIO
import SwiftUI
import WidgetKit

#if canImport(UIKit)
  import UIKit
  typealias PlatformFont = UIFont
#else
  // scripts/render-widgets draws these views on the Mac.
  import AppKit
  typealias PlatformFont = NSFont
#endif

// MARK: - Colors

/// The widgets' one palette: the app's cream or night ground, dark figures, and
/// the user's own theme color for the data. Green is only ever money kept, red
/// only money over.
struct WidgetStyle {
  /// Figures and names.
  let ink: Color
  /// Captions.
  let soft: Color
  /// Days still to come, and anything without a value yet.
  let faint: Color
  /// The empty part of a bar or ring.
  let track: Color
  let tile: Color
  let ground: Color
  let accent: Color
  /// A filled button, and the text or glyph on it.
  let button: Color
  let onButton: Color
  let good: Color
  let over: Color
  /// iOS is drawing the widget in one tint, or see-through: only opacity
  /// survives, so nothing may rely on a hue or on an opaque fill.
  let isTinted: Bool
  let isDark: Bool

  /// The look for a snapshot: light or dark as the user chose for their widgets,
  /// or as the phone is. Always the phone's where a widget has no ground of its
  /// own: StandBy shows it over black.
  static func resolve(
    _ snapshot: WidgetSnapshot?, scheme: ColorScheme, mode: WidgetRenderingMode,
    hasGround: Bool = true
  ) -> WidgetStyle {
    if mode != .fullColor {
      return WidgetStyle(
        ink: .white, soft: .white.opacity(0.72), faint: .white.opacity(0.42),
        track: .white.opacity(0.2), tile: .white.opacity(0.13), ground: .clear,
        accent: .white, button: .white.opacity(0.28), onButton: .white, good: .white, over: .white,
        isTinted: true, isDark: true)
    }
    let theme = hasGround ? snapshot?.theme : nil
    if theme == "dark" || (scheme == .dark && theme != "light") {
      let accent = Color(hexText: snapshot?.accentDark) ?? Color(hex: 0xDF8693)
      return WidgetStyle(
        // iOS 26 lightens a dark widget's ground, so what sits on it is lighter
        // than whatever it turns out to be, not a color of its own.
        ink: Color(hex: 0xE8EDF2), soft: Color(hex: 0x9DAFA9), faint: .white.opacity(0.34),
        track: .white.opacity(0.13), tile: .white.opacity(0.075), ground: Color(hex: 0x121A24),
        accent: accent, button: accent, onButton: Color(hex: 0x121A24),
        good: Color(hex: 0x2DB87E), over: Color(hex: 0xE06B63), isTinted: false, isDark: true)
    }
    let accent = Color(hexText: snapshot?.accentLight) ?? Color(hex: 0xB1525F)
    return WidgetStyle(
      ink: Color(hex: 0x1A2E2A), soft: Color(hex: 0x66756F), faint: Color(hex: 0xB4BCB5),
      track: Color(hex: 0xEBE5D8), tile: Color(hex: 0xF3EEE3), ground: Color(hex: 0xFAF7F0),
      accent: accent, button: accent, onButton: .white,
      good: Color(hex: 0x1E9468), over: Color(hex: 0xD45F57), isTinted: false, isDark: false)
  }

  /// A wash of a color for a tile, strong enough on either ground.
  func wash(_ color: Color) -> Color {
    isTinted ? tile : color.opacity(isDark ? 0.2 : 0.13)
  }

  /// The hues categories take by their place, the same family as the app's
  /// charts but softer, since here they fill whole blocks.
  func hue(_ index: Int) -> Color {
    if isTinted { return .white.opacity([0.42, 0.34, 0.27, 0.21, 0.16][index % 5]) }
    let light: [UInt32] = [
      0xE58A7B, 0xE9B45C, 0x7DB69B, 0x86A9D6, 0xB197D4, 0xD98BAE, 0x74B6BE, 0xB79C7F,
    ]
    let dark: [UInt32] = [
      0xD27A6C, 0xC99A4A, 0x5F9C81, 0x6A90C2, 0x967DBD, 0xBF7396, 0x5A9CA5, 0x9C8368,
    ]
    return Color(hex: (isDark ? dark : light)[index % light.count])
  }
}

extension Color {
  init(hex: UInt32) {
    self.init(
      .sRGB, red: Double((hex >> 16) & 0xFF) / 255, green: Double((hex >> 8) & 0xFF) / 255,
      blue: Double(hex & 0xFF) / 255, opacity: 1)
  }

  /// "#B1525F", as the app names its theme colors.
  init?(hexText: String?) {
    guard let text = hexText?.dropFirst(), text.count == 6, let value = UInt32(text, radix: 16)
    else { return nil }
    self.init(hex: value)
  }
}

// MARK: - Type

/// What a figure is about, above it.
struct WidgetLabel: View {
  let text: String
  let style: WidgetStyle

  var body: some View {
    Text(text)
      .font(.system(size: 13.5, weight: .semibold, design: .rounded))
      .foregroundStyle(style.soft)
      .lineLimit(1)
      .minimumScaleFactor(0.75)
  }
}

/// The one figure a widget is for.
struct WidgetFigure: View {
  let text: String
  var size: CGFloat = 34
  var color: Color?
  let style: WidgetStyle

  var body: some View {
    Text(text)
      .font(.system(size: size, weight: .bold, design: .rounded))
      .kerning(-0.4)
      .foregroundStyle(color ?? style.ink)
      .lineLimit(1)
      .minimumScaleFactor(0.45)
  }
}

struct WidgetCaption: View {
  let text: String
  var size: CGFloat = 12.5
  let style: WidgetStyle

  var body: some View {
    Text(text)
      .font(.system(size: size, weight: .medium, design: .rounded))
      .foregroundStyle(style.soft)
      .lineLimit(1)
      .minimumScaleFactor(0.7)
  }
}

/// A label, its figure and a line under it: how nearly every widget opens.
struct WidgetHeadline: View {
  let label: String
  let figure: String
  var caption: String = ""
  var size: CGFloat = 34
  var color: Color?
  let style: WidgetStyle

  var body: some View {
    VStack(alignment: .leading, spacing: 1) {
      WidgetLabel(text: label, style: style)
      WidgetFigure(text: figure, size: size, color: color, style: style)
      if !caption.isEmpty { WidgetCaption(text: caption, style: style) }
    }
  }
}

/// Measures text, for texts that belong together and should shrink together:
/// each shrunk on its own would leave them all different sizes.
enum WidgetText {
  static func width(_ text: String, size: CGFloat, weight: PlatformFont.Weight) -> CGFloat {
    let font = PlatformFont.systemFont(ofSize: size, weight: weight)
    return (text as NSString).size(withAttributes: [.font: font]).width
  }

  /// The one size for the names on a row of buttons: the largest, up to `most`,
  /// at which the longest of them fits.
  static func nameSize(
    _ names: [String], room: CGFloat, weight: PlatformFont.Weight, most: CGFloat = 11.5
  ) -> CGFloat {
    let longest = names.map { width($0, size: most, weight: weight) }.max()
    return min(most, most * room / max(longest ?? 1, 1))
  }
}

// MARK: - Artwork

enum WidgetArtwork {
  /// A picture as large as it is drawn: iOS leaves a widget blank that holds
  /// one much larger than itself.
  static func image(_ name: String?, side: CGFloat) -> Image? {
    let scale: CGFloat = 3
    return picture(name, longestSide: Int(side * scale)).map {
      Image(decorative: $0, scale: scale)
    }
  }

  /// Artwork the app wrote for this widget, or a file that ships with it.
  private static func picture(_ name: String?, longestSide: Int) -> CGImage? {
    guard let name, !name.isEmpty else { return nil }
    let options =
      [
        kCGImageSourceCreateThumbnailFromImageAlways: true,
        kCGImageSourceCreateThumbnailWithTransform: true,
        kCGImageSourceThumbnailMaxPixelSize: longestSide,
      ] as CFDictionary
    let places = [
      folder?.appendingPathComponent(name), Bundle.main.url(forResource: name, withExtension: nil),
    ]
    for case let url? in places {
      if let source = CGImageSourceCreateWithURL(url as CFURL, nil),
        let picture = CGImageSourceCreateThumbnailAtIndex(source, 0, options)
      {
        return picture
      }
    }
    return nil
  }

  /// A photo cropped to the widget and darkened toward the words at its foot,
  /// as one picture. Where iOS tints a widget or lets the wallpaper through, a
  /// picture may keep its own colors, but a gradient over it may not.
  static func photo(_ name: String?, filling size: CGSize) -> Image? {
    let picture = picture(name, longestSide: 1000)
    let scale: CGFloat = 2
    let (width, height) = (size.width * scale, size.height * scale)
    guard let picture, width >= 1, height >= 1,
      let space = CGColorSpace(name: CGColorSpace.sRGB),
      let canvas = CGContext(
        data: nil, width: Int(width), height: Int(height), bitsPerComponent: 8, bytesPerRow: 0,
        space: space, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue),
      let shade = CGGradient(
        colorsSpace: space,
        colors: [CGColor(gray: 0, alpha: 0.66), CGColor(gray: 0, alpha: 0.04)] as CFArray,
        locations: [0, 1])
    else { return nil }
    let fill = max(width / CGFloat(picture.width), height / CGFloat(picture.height))
    let drawn = CGSize(width: CGFloat(picture.width) * fill, height: CGFloat(picture.height) * fill)
    canvas.interpolationQuality = .high
    canvas.draw(
      picture,
      in: CGRect(
        x: (width - drawn.width) / 2, y: (height - drawn.height) / 2, width: drawn.width,
        height: drawn.height))
    // Core Graphics counts up from the foot.
    canvas.drawLinearGradient(
      shade, start: .zero, end: CGPoint(x: 0, y: height * 0.7), options: .drawsAfterEndLocation)
    return canvas.makeImage().map { Image(decorative: $0, scale: scale) }
  }

  #if canImport(UIKit)
    static let folder = FileManager.default
      .containerURL(forSecurityApplicationGroupIdentifier: WidgetStore.appGroup)?
      .appendingPathComponent(WidgetStore.imagesFolder)
  #else
    static var folder: URL?
  #endif
}

extension Image {
  /// Keeps artwork in its own colors where iOS tints the rest.
  @ViewBuilder
  func artwork() -> some View {
    if #available(iOS 18.0, macOS 15.0, *) {
      resizable().widgetAccentedRenderingMode(.fullColor)
    } else {
      resizable()
    }
  }
}

/// A category's or a bill's picture, its emoji when there is none, or a dot.
struct WidgetIcon: View {
  let icon: String?
  let emoji: String
  let size: CGFloat
  var radius: CGFloat = 0
  let style: WidgetStyle

  var body: some View {
    if let image = WidgetArtwork.image(icon, side: size) {
      image
        .artwork()
        .scaledToFit()
        .frame(width: size, height: size)
        .clipShape(RoundedRectangle(cornerRadius: radius, style: .continuous))
    } else if !emoji.isEmpty {
      Text(emoji)
        .font(.system(size: size * 0.8))
        .frame(width: size, height: size)
    } else {
      Circle().fill(style.faint).frame(width: size * 0.36, height: size * 0.36)
        .frame(width: size, height: size)
    }
  }
}
