import AppIntents
import Foundation

#if canImport(UIKit) && !MONEY2TIME_WIDGET
  import UIKit
#endif

/// Opens the app on one of its links. A small widget and a Control Center
/// button cannot hold a `Link`, only an intent.
///
/// This file is compiled into the app and the widget extension: the extension
/// names the intent on its buttons, and `openAppWhenRun` runs it in the app,
/// the only one of the two that may open a URL.
struct OpenMoney2TimeIntent: AppIntent {
  static let title: LocalizedStringResource = "Open Money2Time"
  /// Shortcuts would list it with a bare link to type in.
  static let isDiscoverable = false
  static let openAppWhenRun = true

  @Parameter(title: "Link")
  var link: String

  init() {}

  init(_ link: String) {
    self.link = link
  }

  @MainActor
  func perform() async throws -> some IntentResult {
    #if canImport(UIKit) && !MONEY2TIME_WIDGET
      await AppLinks.open(link)
    #endif
    return .result()
  }
}

#if canImport(UIKit) && !MONEY2TIME_WIDGET
  /// Links that an intent opens in the app. A tap that starts the app runs its
  /// intent seconds before the app's JavaScript is there to follow a link, and
  /// one opened then is lost: it waits here for services/deepLinks.ts to ask.
  @MainActor
  enum AppLinks {
    private static var isAppListening = false
    private static var waiting: String?

    static func open(_ link: String) async {
      guard let url = URL(string: link), url.scheme == "money2time" else { return }
      if isAppListening {
        await UIApplication.shared.open(url)
      } else {
        waiting = link
      }
    }

    static func takeWaiting() -> String? {
      isAppListening = true
      defer { waiting = nil }
      return waiting
    }
  }
#endif
