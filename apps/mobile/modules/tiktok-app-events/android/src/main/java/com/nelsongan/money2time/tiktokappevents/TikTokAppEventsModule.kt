package com.nelsongan.money2time.tiktokappevents

import android.app.Application
import com.tiktok.TikTokBusinessSdk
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
  private var started = false
  // Set on the SDK's worker thread, read on the main queue.
  @Volatile private var initialized = false
  private var identifiedAs: String? = null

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
