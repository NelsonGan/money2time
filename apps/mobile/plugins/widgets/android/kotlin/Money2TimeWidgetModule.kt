package com.nelsongan.money2time.widgets

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.uimanager.ViewManager

/** The app's side of the widgets (services/widgetSnapshot.ts). */
class Money2TimeWidgetModule(private val reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext) {

  override fun getName() = "Money2TimeWidget"

  /** The user's own figures. Every widget on the home screen is drawn again. */
  @ReactMethod
  fun writeSnapshot(json: String, promise: Promise) {
    WidgetStore.writeSnapshot(reactContext, json)
    if (WidgetRenderer.updateAll(reactContext)) WidgetClock.wakeAtMidnight(reactContext)
    promise.resolve(null)
  }

  /** The made-up month the widget picker shows. False when the picker did not take it yet. */
  @ReactMethod
  fun writeGallery(json: String, promise: Promise) {
    WidgetStore.writeGallery(reactContext, json)
    promise.resolve(WidgetRenderer.updatePreviews(reactContext))
  }

  /** Draws them again, once pictures they name have been added. */
  @ReactMethod
  fun reloadAll(promise: Promise) {
    WidgetRenderer.updateAll(reactContext)
    promise.resolve(null)
  }
}

class Money2TimeWidgetPackage : ReactPackage {
  override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> =
    listOf(Money2TimeWidgetModule(reactContext))

  override fun createViewManagers(
    reactContext: ReactApplicationContext
  ): List<ViewManager<*, *>> = emptyList()
}
