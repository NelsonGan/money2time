package com.nelsongan.money2time.tiktokappevents

import android.app.Application
import android.util.Log
import com.tiktok.TikTokBusinessSdk
import com.tiktok.iap.TTInAppPurchaseWrapper
import com.tiktok.iap.billing.GPBillVersions
import com.tiktok.iap.billing.client.IBillingProxy
import com.tiktok.appevents.base.TTBaseEvent
import org.json.JSONArray
import org.json.JSONObject
import expo.modules.kotlin.Promise
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record

class TikTokStartOptions : Record {
  @Field val appId: String = ""
  @Field val tiktokAppId: String = ""
  @Field val appSecret: String = ""
  @Field val debug: Boolean = false
}

/**
 * TikTok app events for ad measurement: the SDK's automatic install and
 * app-launch events, an `Identify` event that ties the device to the
 * RevenueCat app user ID (hashed by the SDK), and the standard `StartTrial`,
 * `Subscribe` and `Purchase` events when a purchase succeeds in the app
 * (`trackEvent`), nothing else. The SDK has no
 * startup provider, so it does not load, and makes no request, until
 * JavaScript calls `start()` (services/tiktokAppEvents.ts decides when, and
 * supplies the IDs). Advertising-ID collection is off, and the AD_ID
 * permission the SDK's manifest adds stays blocked (app.json).
 */
class TikTokAppEventsModule : Module() {
  companion object {
    // Per process, not per module instance: a JavaScript reload (a dev reload
    // or a bundle reload) makes a new instance, and SDK 1.7.1 ignores a second
    // `initializeSdk` without calling either callback.
    @Volatile private var started = false
    // Set on the SDK's worker thread, read on the main queue.
    @Volatile private var initialized = false
    @Volatile private var debugMode = false
    @Volatile private var identifiedAs: String? = null
  }

  override fun definition() = ModuleDefinition {
    Name("TikTokAppEvents")

    AsyncFunction("start") { options: TikTokStartOptions, promise: Promise ->
      if (started) {
        promise.resolve(initialized)
        return@AsyncFunction
      }
      val application = appContext.reactContext?.applicationContext as? Application
      if (application == null || options.appId.isEmpty() || options.tiktokAppId.isEmpty() ||
        options.appSecret.isEmpty()
      ) {
        promise.resolve(false)
        return@AsyncFunction
      }
      // The app reports purchases itself, so the SDK's Play Billing listener
      // would count each one twice. `disableAutoIapTrack` below only tells
      // TikTok; the SDK listens until a config answer says not to, and keeps
      // listening when the request fails. So its billing proxy is replaced by
      // one that does nothing, before the SDK starts, or the SDK is not started.
      if (!PurchaseListenerLock.engage(options.debug)) {
        promise.resolve(false)
        return@AsyncFunction
      }
      val config = TikTokBusinessSdk.TTConfig(application, options.appSecret)
        .setAppId(options.appId)
        .setTTAppId(options.tiktokAppId)
        .disableAdvertiserIDCollection()
        // RevenueCat reports purchases (through the ad-conversions Worker), so
        // the SDK's own Play Billing purchase events would count each one
        // twice. The SDK sends this choice with its config request
        // (`auto_iap_track_config: 2`), and TikTok's answer
        // (`auto_track_Payment_enable`) is what it obeys.
        .disableAutoIapTrack()
        // Installs and launches only: no day-two retention event, and no
        // enhanced data postback, which watches screens and taps.
        .disableRetentionLogging()
        .disableAutoEnhancedDataPostbackEvent()
      if (options.debug) {
        // TikTok files debug-mode events as test events (Events Manager →
        // Test events), never as real installs.
        config.openDebugMode().setLogLevel(TikTokBusinessSdk.LogLevel.DEBUG)
      }
      started = true
      debugMode = options.debug
      TikTokBusinessSdk.initializeSdk(
        config,
        object : TikTokBusinessSdk.TTInitCallback {
          override fun success() {
            initialized = true
            promise.resolve(true)
          }

          override fun fail(code: Int, msg: String?) {
            promise.resolve(false)
          }
        },
      )
    }.runOnQueue(Queues.MAIN)

    // A standard event (StartTrial, Subscribe, Purchase) when a purchase
    // succeeds in the app; sent at once rather than at the next 15 s flush.
    AsyncFunction("trackEvent") { name: String, properties: Map<String, Any?>, eventId: String? ->
      if (!initialized || name.isEmpty()) return@AsyncFunction false
      val builder = TTBaseEvent.newBuilder(name, eventId ?: "")
      for ((key, value) in properties) {
        if (value != null) builder.addProperty(key, toJson(value))
      }
      TikTokBusinessSdk.trackTTEvent(builder.build())
      TikTokBusinessSdk.flush()
      true
    }.runOnQueue(Queues.MAIN)

    // Debug mode only: puts the SDK's purchase switches back the way a failed
    // config request leaves them (on) and runs its own purchase-tracking
    // entry points, to show the lock below stops them.
    AsyncFunction("debugExerciseAutoPurchaseTracking") {
      if (!initialized || !debugMode) return@AsyncFunction false
      val before = PurchaseListenerLock.blockedCount
      TTInAppPurchaseWrapper.autoTrackPaymentEnable = true
      TTInAppPurchaseWrapper.autoTrackPaymentHistory = true
      TTInAppPurchaseWrapper.registerIapTrack()
      appContext.currentActivity?.let { TTInAppPurchaseWrapper.tryReportIapEvent(it) }
      // The SDK runs both on its own executor; give it a moment.
      Thread.sleep(500)
      TTInAppPurchaseWrapper.autoTrackPaymentEnable = false
      TTInAppPurchaseWrapper.autoTrackPaymentHistory = false
      PurchaseListenerLock.blockedCount > before
    }

    AsyncFunction("identify") { externalId: String ->
      if (!initialized || externalId.isEmpty()) return@AsyncFunction false
      if (identifiedAs == externalId) return@AsyncFunction true
      // Another customer on the same device: the SDK identifies once until it
      // logs out (which also gives the device a new anonymous ID).
      if (identifiedAs != null) TikTokBusinessSdk.logout()
      TikTokBusinessSdk.identify(externalId, null, null, null)
      identifiedAs = externalId
      true
    }.runOnQueue(Queues.MAIN)
  }

  // The bridge hands over maps, lists and boxed numbers; the SDK wants JSON.
  private fun toJson(value: Any?): Any? = when (value) {
    is Map<*, *> -> JSONObject().apply {
      for ((k, v) in value) if (k != null && v != null) put(k.toString(), toJson(v))
    }
    is List<*> -> JSONArray().apply { value.forEach { put(toJson(it)) } }
    else -> value
  }
}

/**
 * A local guarantee that TikTok's SDK never listens to Play Billing, whatever
 * its remote config says. In SDK 1.7.1 every automatic purchase path
 * (`registerIapTrack`, `tryReportIapEvent`) goes through
 * `TTInAppPurchaseWrapper.getBillingProxy()`, which creates the proxy only when
 * the private `sBillingProxy` is null. Setting it to a proxy that does nothing,
 * and clearing the public switches, leaves nothing to listen with. If the field
 * is missing (a changed SDK), `engage` fails and the module does not start it.
 */
private object PurchaseListenerLock {
  private var engaged = false
  /** How many times the SDK tried to use its billing proxy (debug evidence). */
  @Volatile var blockedCount = 0

  fun engage(debug: Boolean): Boolean {
    if (engaged) return true
    return try {
      val field = TTInAppPurchaseWrapper::class.java.getDeclaredField("sBillingProxy")
      field.isAccessible = true
      field.set(null, NoBillingProxy(debug))
      TTInAppPurchaseWrapper.autoTrackPaymentEnable = false
      TTInAppPurchaseWrapper.autoTrackPaymentHistory = false
      TTInAppPurchaseWrapper.autoTrackPaymentTypes.clear()
      engaged = field.get(null) is NoBillingProxy
      engaged
    } catch (error: Throwable) {
      Log.e(TAG, "TikTok purchase listener lock failed: SDK not started", error)
      false
    }
  }

  private class NoBillingProxy(private val debug: Boolean) : IBillingProxy {
    override fun getVersion(): GPBillVersions.GPBillingVer = GPBillVersions.GPBillingVer.NONE

    override fun init() {
      blockedCount++
      if (debug) Log.i(TAG, "TikTok purchase listener blocked: init")
    }

    override fun queryPurchaseHistory() {
      blockedCount++
      if (debug) Log.i(TAG, "TikTok purchase listener blocked: queryPurchaseHistory")
    }
  }

  private const val TAG = "TikTokAppEvents"
}

