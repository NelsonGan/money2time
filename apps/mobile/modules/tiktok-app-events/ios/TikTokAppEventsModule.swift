import ExpoModulesCore
import ObjectiveC
import TikTokBusinessSDK
import UIKit
import os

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

    // Debug mode only: drives the SDK's own purchase-tracking entry point the
    // way a failed config request does, to show the lock below stops it.
    AsyncFunction("debugExerciseAutoPurchaseTracking") { () -> Bool in
      TikTokAppEventsState.exerciseAutoPurchaseTracking()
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
    // The app reports purchases itself (services/tiktokAppEvents.ts), so the
    // SDK's own StoreKit purchase events would count each one twice. This
    // switch only tells TikTok (`auto_iap_track_config: 2`); the SDK obeys
    // TikTok's answer, and turns tracking ON when its config request fails.
    // So the observer start is also pinned to a no-op below, and the SDK does
    // not start at all if that cannot be done.
    config.disablePaymentTracking()
    guard PurchaseObserverLock.engage(debug: options.debug) else {
      completion(false)
      return
    }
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
    debug = options.debug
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

  private static var debug = false

  static func exerciseAutoPurchaseTracking() -> Bool {
    guard started, debug, TikTokBusiness.isInitialized() else { return false }
    let business = TikTokBusiness.getInstance()
    let selector = NSSelectorFromString("startStoreKitObserve")
    guard business.responds(to: selector) else { return false }
    _ = business.perform(selector)
    return PurchaseObserverLock.blockedCount > 0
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

/**
 A local guarantee that TikTok's SDK never observes StoreKit purchases, whatever
 its remote config says. In SDK 1.7.2 the only way in is
 `-[TikTokBusiness startStoreKitObserve]` (TikTokBusiness.m), which starts the
 StoreKit 2 observer (`+[TikTokStoreKitObserver start]`) or the StoreKit 1 one
 (`+[TikTokPaymentObserver startObservingTransactions]`). All three become
 no-ops before the SDK initializes. If the entry point is missing (a changed
 SDK), `engage` fails and the module does not start the SDK.
 */
enum PurchaseObserverLock {
  private static var engaged = false
  /// How many times the SDK tried to start a purchase observer (debug evidence).
  private(set) static var blockedCount = 0
  private static let log = OSLog(subsystem: "com.nelsongan.money2time", category: "TikTokAppEvents")

  static func engage(debug: Bool) -> Bool {
    if engaged { return true }
    guard let business = NSClassFromString("TikTokBusiness"),
      replace(instanceMethod: "startStoreKitObserve", of: business, debug: debug)
    else {
      os_log("TikTok purchase observer lock failed: SDK not started", log: log, type: .error)
      return false
    }
    if let sk2 = NSClassFromString("TikTokStoreKitObserver") {
      _ = replace(classMethod: "start", of: sk2, debug: debug)
    }
    if let sk1 = NSClassFromString("TikTokPaymentObserver") {
      _ = replace(classMethod: "startObservingTransactions", of: sk1, debug: debug)
      _ = replace(instanceMethod: "startObservingTransactions", of: sk1, debug: debug)
    }
    engaged = true
    return true
  }

  private static func replace(instanceMethod name: String, of cls: AnyClass, debug: Bool) -> Bool {
    guard let method = class_getInstanceMethod(cls, NSSelectorFromString(name)) else { return false }
    method_setImplementation(method, noop("-[\(cls) \(name)]", debug: debug))
    return true
  }

  private static func replace(classMethod name: String, of cls: AnyClass, debug: Bool) -> Bool {
    guard let method = class_getClassMethod(cls, NSSelectorFromString(name)) else { return false }
    method_setImplementation(method, noop("+[\(cls) \(name)]", debug: debug))
    return true
  }

  private static func noop(_ label: String, debug: Bool) -> IMP {
    let block: @convention(block) (AnyObject) -> Void = { _ in
      blockedCount += 1
      if debug {
        os_log("TikTok purchase observer blocked: %{public}@", log: log, type: .info, label)
      }
    }
    return imp_implementationWithBlock(block)
  }
}
