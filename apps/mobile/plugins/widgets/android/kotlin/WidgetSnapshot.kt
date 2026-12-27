package com.nelsongan.money2time.widgets

import android.content.Context
import com.nelsongan.money2time.R
import java.util.Calendar
import java.util.Locale
import org.json.JSONArray
import org.json.JSONObject

/**
 * What the app hands its widgets, as services/widgetSnapshot.shared.ts builds
 * it: every label translated and formatted, so a widget only draws it.
 */
internal class WidgetSnapshot(private val base: JSONObject, day: String) {
  /**
   * The coming days are worked out in advance, each with only the sections that
   * change by then if nothing more is logged. The last one begun is in force.
   */
  private val frame: JSONObject? =
    base.optJSONArray("frames").objects().lastOrNull { it.optString("dayKey") <= day }

  val dayKey: String = frame?.optString("dayKey") ?: base.optString("dayKey", day)
  val isPro: Boolean = base.optBoolean("isPro")
  val accentLight: String = base.optString("accentLight")
  val accentDark: String = base.optString("accentDark")
  /** "light" or "dark" whatever the phone is; anything else follows it. */
  val theme: String = base.optString("theme")

  fun section(name: String): JSONObject? =
    frame?.optJSONObject(name) ?: base.optJSONObject(name)

  fun string(name: String, fallback: String): String =
    base.optJSONObject("strings")?.optString(name).orEmpty().ifEmpty { fallback }

  fun unlockUrl(id: String): String =
    base.optJSONObject("proUnlockUrlByWidgetId")?.optString(id).orEmpty().ifEmpty {
      "money2time://pro?source=widget_$id"
    }
}

/** An array's objects, or none for a missing array. */
internal fun JSONArray?.objects(): List<JSONObject> =
  this?.let { array -> (0 until array.length()).mapNotNull(array::optJSONObject) }.orEmpty()

internal fun JSONArray?.numbers(): List<Float> =
  this?.let { array -> (0 until array.length()).map { array.optDouble(it, 0.0).toFloat() } }
    .orEmpty()

internal fun JSONArray?.strings(): List<String> =
  this?.let { array -> (0 until array.length()).map { array.optString(it) } }.orEmpty()

/** A value that may be missing or null: `optString` turns both into the word "null". */
internal fun JSONObject.text(name: String): String = if (isNull(name)) "" else optString(name)

internal fun JSONObject.number(name: String): Float = optDouble(name, 0.0).toFloat()

internal object WidgetStore {
  private const val PREFS = "money2time_widget_snapshot"
  private const val SNAPSHOT = "snapshot"
  private const val GALLERY = "snapshot_gallery"
  private const val OVERVIEW_TILE = "overview_tile"

  private fun prefs(context: Context) = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

  /** Today on this phone's clock, as the snapshot names days: "2026-12-27". */
  fun today(): String {
    val now = Calendar.getInstance()
    return String.format(
      Locale.ROOT,
      "%04d-%02d-%02d",
      now.get(Calendar.YEAR),
      now.get(Calendar.MONTH) + 1,
      now.get(Calendar.DAY_OF_MONTH),
    )
  }

  /** The user's own figures; null before the app has first written them. */
  fun snapshot(context: Context): WidgetSnapshot? =
    prefs(context).getString(SNAPSHOT, null)?.let { json ->
      runCatching { WidgetSnapshot(JSONObject(json), today()) }.getOrNull()
    }

  /** A made-up month for the widget picker, in the user's language and currency. */
  fun gallery(context: Context): WidgetSnapshot {
    // Its day is the one it was made for, not today.
    val read = { json: String -> WidgetSnapshot(JSONObject(json), "") }
    val own = prefs(context).getString(GALLERY, null)
    return own?.let { runCatching { read(it) }.getOrNull() }
      ?: context.resources.openRawResource(R.raw.m2t_widget_sample).bufferedReader().use {
        read(it.readText())
      }
  }

  fun writeSnapshot(context: Context, json: String) =
    prefs(context).edit().putString(SNAPSHOT, json).commit()

  fun writeGallery(context: Context, json: String) =
    prefs(context).edit().putString(GALLERY, json).commit()

  /** The Month Overview tile last tapped. */
  fun overviewTile(context: Context): String? = prefs(context).getString(OVERVIEW_TILE, null)

  fun showOverviewTile(context: Context, tile: String) =
    prefs(context).edit().putString(OVERVIEW_TILE, tile).commit()
}
