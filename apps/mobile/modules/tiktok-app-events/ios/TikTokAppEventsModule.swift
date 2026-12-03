import ExpoModulesCore
import TikTokBusinessSDK
import UIKit

struct TikTokStartOptions: Record {
  @Field var appId: String = ""
  @Field var tiktokAppId: String = ""
  @Field var appSecret: String = ""
  @Field var debug: Bool = false
}

/**
 TikTok app events for ad measurement: the SDK's automatic install and
 app-launch events, an `Identify` event that ties the device to the RevenueCat
 app user ID (hashed by the SDK), and the standard `StartTrial`, `Subscribe` and
 `Purchase` events when a purchase succeeds in the app (`trackEvent`), nothing
 else. The SDK does not start on its own: nothing reaches TikTok until
 JavaScript calls `start()` (services/tiktokAppEvents.ts decides when, and
 supplies the IDs). The app never
 asks for App Tracking Transparency, and SDK 1.7 never shows the prompt itself,
 so the advertising ID it reads is all zeros; installs from TikTok's iOS ads are
 attributed through SKAdNetwork.
 */
public class TikTokAppEventsModule: Module {
  public func definition() -> ModuleDefinition {
    Name("TikTokAppEvents")

    AsyncFunction("start") { (options: TikTokStartOptions, promise: Promise) in
      TikTokAppEventsState.start(options) { promise.resolve($0) }
    }.runOnQueue(.main)

    AsyncFunction("identify") { (externalId: String) -> Bool in
      TikTokAppEventsState.identify(externalId)
    }.runOnQueue(.main)

    // A standard event (StartTrial, Subscribe, Purchase) when a purchase
    // succeeds in the app; sent at once rather than at the next 15 s flush.
    AsyncFunction("trackEvent") { (name: String, properties: [String: Any], eventId: String?) -> Bool in
      TikTokAppEventsState.track(name, properties: properties, eventId: eventId)
    }.runOnQueue(.main)
  }
}

enum TikTokAppEventsState {
  private static var started = false
  private static var identifiedAs: String?

  static func start(_ options: TikTokStartOptions, completion: @escaping (Bool) -> Void) {
    if started {
      completion(TikTokBusiness.isInitialized())
      return
    }
    guard !options.appId.isEmpty, !options.tiktokAppId.isEmpty, !options.appSecret.isEmpty,
      let config = TikTokConfig(
        accessToken: options.appSecret, appId: options.appId, tiktokAppId: options.tiktokAppId)
    else {
      completion(false)
      return
    }
    // RevenueCat reports purchases (through the ad-conversions Worker), so the
    // SDK's own StoreKit purchase events would count each one twice. The SDK
    // sends this choice with its config request (`auto_iap_track_config: 2`),
    // and TikTok's answer (`auto_track_Payment_enable`) is what it obeys.
    config.disablePaymentTracking()
    // Installs and launches only: no day-two retention event, and no enhanced
    // data postback, which watches screens and taps.
    config.disableRetentionTracking()
    config.disableAutoEnhancedDataPostbackEvent()
    if options.debug {
      // TikTok files debug-mode events as test events (Events Manager → Test
      // events), never as real installs.
      config.enableDebugMode()
      config.setLogLevel(TikTokLogLevelVerbose)
    }
    started = true
    TikTokBusiness.initializeSdk(config) { success, _ in
      DispatchQueue.main.async { completion(success) }
    }
  }

  static func track(_ name: String, properties: [String: Any], eventId: String?) -> Bool {
    guard started, TikTokBusiness.isInitialized(), !name.isEmpty else { return false }
    // Purchase events also update the SKAdNetwork conversion value, from the
    // `value` and `currency` properties.
    let event = TikTokBaseEvent(eventName: name, properties: properties, eventId: eventId)
    TikTokBusiness.trackTTEvent(event)
    TikTokBusiness.explicitlyFlush()
    return true
  }

  static func identify(_ externalId: String) -> Bool {
    guard started, TikTokBusiness.isInitialized(), !externalId.isEmpty else { return false }
    if identifiedAs == externalId { return true }
    // Another customer on the same device: the SDK identifies once until it
    // logs out (which also gives the device a new anonymous ID).
    if identifiedAs != nil { TikTokBusiness.logout() }
    TikTokBusiness.identify(
      withExternalID: externalId, externalUserName: nil, phoneNumber: nil, email: nil)
    identifiedAs = externalId
    return true
  }
}
