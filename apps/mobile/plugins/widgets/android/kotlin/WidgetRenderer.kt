package com.nelsongan.money2time.widgets

import android.app.AlarmManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProviderInfo
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Path
import android.graphics.PorterDuff
import android.graphics.PorterDuffXfermode
import android.graphics.RectF
import android.net.Uri
import android.os.Build
import android.util.SizeF
import android.widget.RemoteViews
import com.nelsongan.money2time.R
import java.util.Calendar
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sqrt

/**
 * Draws the widgets and hands them to the launcher.
 *
 * Each is a picture of the whole widget, one for light and one for dark (the
 * launcher shows the one that fits, without asking the app), under tap areas
 * where its buttons are. Drawn, not built from views: a widget can only use a
 * handful of view types, which have no charts, cannot measure text and look
 * different on every phone. A screen reader is told what the picture says.
 */
internal object WidgetRenderer {
  /** The design is drawn for these; a widget between them is scaled to the nearest. */
  private const val SMALL = 158f
  private const val WIDTH = 338f
  private const val LARGE = 354f
  /** The launcher's grid, for the picker's previews: a phone's, and a tablet's either way up. */
  private val PHONE_GRIDS = listOf(Grid(SizeF(78f, 104f), SizeF(16f, 16f)))
  private val TABLET_GRIDS =
    listOf(Grid(SizeF(102f, 120f), SizeF(16f, 70f)), Grid(SizeF(120f, 109f), SizeF(64f, 16f)))

  private class Grid(val cell: SizeF, val gap: SizeF) {
    /** A widget covers its cells and the gaps between them. */
    fun size(columns: Int, rows: Int) =
      SizeF(
        columns * (cell.width + gap.width) - gap.width,
        rows * (cell.height + gap.height) - gap.height,
      )
  }

  /** False when none of them is on the home screen. */
  fun updateAll(
    context: Context,
    kinds: List<WidgetKind> = WidgetKind.entries,
  ): Boolean {
    val manager = AppWidgetManager.getInstance(context) ?: return false
    val placed =
      kinds.associateWith { manager.getAppWidgetIds(it.component(context)) }
        .filterValues { it.isNotEmpty() }
    if (placed.isNotEmpty()) update(context, manager, placed)
    return placed.isNotEmpty()
  }

  /** Draws the widgets with these ids, reading the figures and pictures once for them all. */
  fun update(context: Context, manager: AppWidgetManager, placed: Map<WidgetKind, IntArray>) {
    val snapshot = WidgetStore.snapshot(context)
    val assets = WidgetAssets(context)
    placed.forEach { (kind, ids) ->
      val drawing = WidgetDrawing(context, kind, snapshot, assets)
      for (id in ids) {
        // One the system refuses must not leave the others as they were.
        runCatching { manager.updateAppWidget(id, drawing.forSizes(sizes(context, manager, id))) }
      }
    }
  }

  /**
   * The picker's own previews, from Android 15: the widget in the user's
   * language, currency and theme. Older phones, and one whose app has not been
   * opened since its last update, show the pictures that ship with the app.
   *
   * The system limits how often each widget's may change, so only a new sample
   * asks for it. False when it did not take them all for now; one that failed
   * would only fail again, and counts as taken.
   */
  fun updatePreviews(context: Context): Boolean {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.VANILLA_ICE_CREAM) return true
    val manager = AppWidgetManager.getInstance(context) ?: return true
    val gallery = WidgetStore.gallery(context)
    val assets = WidgetAssets(context)
    val providers =
      manager.getInstalledProvidersForPackage(context.packageName, null).associateBy { it.provider }
    return WidgetKind.entries.map { kind ->
      val component = kind.component(context)
      val info = providers[component] ?: return@map true
      // The picker shows it over the cells it will take. Launchers differ in
      // theirs, so the preview's layout crops to fit instead of stretching.
      val sizes =
        (if (isTablet(context)) TABLET_GRIDS else PHONE_GRIDS).map {
          it.size(info.targetCellWidth, info.targetCellHeight)
        }
      runCatching {
        manager.setWidgetPreview(
          component,
          AppWidgetProviderInfo.WIDGET_CATEGORY_HOME_SCREEN,
          WidgetDrawing(context, kind, gallery, assets, isGallery = true).forSizes(sizes),
        )
      }.getOrDefault(true)
    }.all { it }
  }

  private fun isTablet(context: Context) =
    context.resources.configuration.smallestScreenWidthDp >= 600

  /** The sizes the launcher may show a widget at: upright, and on its side. */
  private fun sizes(context: Context, manager: AppWidgetManager, id: Int): List<SizeF> {
    val options = manager.getAppWidgetOptions(id)
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
      @Suppress("DEPRECATION")
      val exact =
        options.getParcelableArrayList<SizeF>(AppWidgetManager.OPTION_APPWIDGET_SIZES).orEmpty()
          .distinct().filter { it.width > 0 && it.height > 0 }
      if (exact.isNotEmpty()) return exact.take(4)
    }
    fun size(width: String, height: String) =
      SizeF(options.getInt(width).toFloat(), options.getInt(height).toFloat())
    val upright =
      size(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT)
    if (upright.width <= 0 || upright.height <= 0) {
      // Some launchers only give a size once the widget has been there a while.
      val info = manager.getAppWidgetInfo(id) ?: return listOf(SizeF(WIDTH, SMALL))
      val density = context.resources.displayMetrics.density
      return listOf(SizeF(info.minWidth / density, info.minHeight / density))
    }
    // A phone's home screen stays upright, a tablet's turns.
    if (!isTablet(context)) return listOf(upright)
    val onItsSide =
      size(AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH, AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT)
    return listOf(upright, onItsSide).distinct().filter { it.width > 0 && it.height > 0 }
  }

  /** How much larger than its design a widget is drawn. */
  fun scaleFor(kind: WidgetKind, size: SizeF): Float {
    val scale =
      when (kind.designAt(size)) {
        'L' -> min(size.width / WIDTH, size.height / LARGE)
        'M' -> min(size.width / WIDTH, size.height / SMALL)
        else -> min(size.width, size.height) / SMALL
      }
    return scale.coerceIn(0.6f, 1.3f)
  }
}

/** One widget's pictures and taps, from one snapshot. */
private class WidgetDrawing(
  private val context: Context,
  private val kind: WidgetKind,
  private val snapshot: WidgetSnapshot?,
  private val assets: WidgetAssets,
  private val isGallery: Boolean = false,
) {
  private val isLocked = kind.isPro && !isGallery && snapshot?.isPro == false
  /** A locked widget is its gallery self, out of focus: nobody's own figures. */
  private val shown = if (isLocked) WidgetStore.gallery(context) else snapshot
  private val metrics = context.resources.displayMetrics

  fun forSizes(sizes: List<SizeF>): RemoteViews {
    // The system refuses a widget whose pictures take more than one and a half
    // screens of memory, so together they stay under one and a quarter.
    val screen = metrics.widthPixels.toFloat() * metrics.heightPixels
    val pixels = sizes.map { it.width * it.height * metrics.density * metrics.density * 2 }.sum()
    val shrink = min(1f, sqrt(screen * 1.25f / max(pixels, 1f)))
    val views = sizes.map { views(it, metrics.density * shrink) }
    return when {
      views.size == 1 -> views[0]
      // By which way up the screen is, the one on its side first. Newer launchers
      // give a placed widget's exact sizes, but never a preview's.
      isGallery || Build.VERSION.SDK_INT < Build.VERSION_CODES.S -> RemoteViews(views[1], views[0])
      else -> RemoteViews(sizes.zip(views).toMap())
    }
  }

  private fun views(size: SizeF, pixelsPerDp: Float): RemoteViews {
    val views =
      RemoteViews(
        context.packageName, if (isGallery) R.layout.m2t_widget_preview else R.layout.m2t_widget)
    val theme = snapshot?.theme
    val day = draw(size, pixelsPerDp, isDark = theme == "dark")
    // One look for both when the user chose it for their widgets.
    val night =
      if (theme == "light" || theme == "dark") day else draw(size, pixelsPerDp, isDark = true)
    views.setImageViewBitmap(R.id.m2t_day, day.first)
    views.setImageViewBitmap(R.id.m2t_night, night.first)
    // Where the pictures have their own round corners, the layout's ground could
    // only show behind them, in the phone's color and not the widget's.
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) {
      views.setInt(android.R.id.background, "setBackgroundResource", 0)
    }
    val face = day.second
    views.setContentDescription(android.R.id.background, face.spoken.distinct().joinToString(", "))
    if (isGallery) return views
    views.setOnClickPendingIntent(android.R.id.background, open(link()))
    views.removeAllViews(R.id.m2t_taps)
    if (isLocked) return views

    val scale = scaleFor(size) * metrics.density
    for (tap in face.taps) {
      val area = RemoteViews(context.packageName, R.layout.m2t_tap)
      // Padding places the area: moving a view needs Android 12.
      area.setViewPadding(
        R.id.m2t_tap_place,
        (tap.area.left * scale).toInt(),
        (tap.area.top * scale).toInt(),
        ((face.width - tap.area.right) * scale).toInt(),
        ((face.height - tap.area.bottom) * scale).toInt(),
      )
      area.setContentDescription(R.id.m2t_tap, tap.name)
      area.setOnClickPendingIntent(
        R.id.m2t_tap, if (tap.tile != null) show(tap.tile) else open(from(tap.url.orEmpty())))
      views.addView(R.id.m2t_taps, area)
    }
    return views
  }

  private fun scaleFor(size: SizeF) = WidgetRenderer.scaleFor(kind, size)

  private fun face(canvas: Canvas, size: SizeF, isDark: Boolean): WidgetFace {
    val scale = scaleFor(size)
    val accent = if (isDark) snapshot?.accentDark else snapshot?.accentLight
    return WidgetFace(
      canvas, WidgetStyle(isDark, accent.orEmpty()), assets, kind.designAt(size), scale,
      size.width / scale, size.height / scale)
  }

  private fun draw(size: SizeF, pixelsPerDp: Float, isDark: Boolean): Pair<Bitmap, WidgetFace> {
    val width = max(1, (size.width * pixelsPerDp).toInt())
    val height = max(1, (size.height * pixelsPerDp).toInt())
    val bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
    val scale = scaleFor(size) * pixelsPerDp
    val canvas = Canvas(bitmap)
    val face = face(canvas, size, isDark)
    canvas.drawColor(face.style.ground)
    if (isLocked) preview(canvas, size, width, height, isDark)
    canvas.scale(scale, scale)
    if (isGallery && kind.isPro) face.markRoom = 38f
    when {
      isLocked -> face.unlock(snapshot?.string("unlock", "Unlock Pro") ?: "Unlock Pro")
      !paint(face) -> face.setup("app-logo.png", snapshot?.string("open", OPEN) ?: OPEN)
      isGallery && kind.isPro -> face.proMark(kind)
    }
    // From Android 12 the layout rounds what it holds (clipToOutline).
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) cutCorners(bitmap, 24 * pixelsPerDp)
    return Pair(bitmap, face)
  }

  private fun cutCorners(bitmap: Bitmap, radius: Float) {
    val area = RectF(0f, 0f, bitmap.width.toFloat(), bitmap.height.toFloat())
    val corners =
      Path().apply {
        fillType = Path.FillType.EVEN_ODD
        addRect(area, Path.Direction.CW)
        addRoundRect(area, radius, radius, Path.Direction.CW)
      }
    val eraser =
      Paint(Paint.ANTI_ALIAS_FLAG).apply { xfermode = PorterDuffXfermode(PorterDuff.Mode.CLEAR) }
    Canvas(bitmap).drawPath(corners, eraser)
  }

  private fun paint(face: WidgetFace): Boolean {
    val figures = shown ?: return false
    return runCatching { face.draw(kind, figures, WidgetStore.overviewTile(context)) }
      .getOrDefault(false)
  }

  /**
   * The widget out of focus, which every Android version can do this way: drawn
   * small, then halved and doubled back a few times. Each step softens the last
   * one's edges, where stretching it back in one go would show its pixels.
   */
  private fun preview(canvas: Canvas, size: SizeF, width: Int, height: Int, isDark: Boolean) {
    val small =
      Bitmap.createBitmap(max(4, width / 5), max(4, height / 5), Bitmap.Config.ARGB_8888)
    val smallCanvas = Canvas(small)
    val scale = small.width / size.width * scaleFor(size)
    smallCanvas.scale(scale, scale)
    paint(face(smallCanvas, size, isDark))
    var soft = small
    for (part in intArrayOf(2, 4, 2, 1)) {
      soft = Bitmap.createScaledBitmap(soft, small.width / part, small.height / part, true)
    }
    val paint = Paint(Paint.FILTER_BITMAP_FLAG).apply { alpha = 140 }
    canvas.drawBitmap(soft, null, RectF(0f, 0f, width.toFloat(), height.toFloat()), paint)
  }

  private fun link(): String {
    val figures = snapshot ?: return "money2time://calendar"
    return if (isLocked) figures.unlockUrl(kind.id) else from(kind.link(figures))
  }

  /** Names this widget on its links, so the app knows what was tapped. */
  private fun from(url: String) = "$url${if ('?' in url) '&' else '?'}from=${kind.id}"

  private fun open(url: String): PendingIntent {
    val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url)).setPackage(context.packageName)
    return PendingIntent.getActivity(
      context, url.hashCode(), intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
  }

  private fun show(tile: String): PendingIntent {
    val intent =
      Intent(context, kind.provider)
        .setAction(WidgetProvider.ACTION_SHOW_TILE)
        .putExtra(WidgetProvider.EXTRA_TILE, tile)
    return PendingIntent.getBroadcast(
      context, tile.hashCode(), intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
  }

  private companion object {
    const val OPEN = "Open Money2Time"
  }
}

/** Marks a Pro widget in the picker, before anyone adds it. */
private fun WidgetFace.proMark(kind: WidgetKind) {
  // A strip one cell high is drawn small, its mark as large as on any other.
  val grown = max(1f, 0.9f / scale)
  val (top, end) =
    when (kind) {
      // Beside the button it has in that corner.
      WidgetKind.TODAY -> 16f to 45f
      // Off the pictures on its tiles. Inside the last of a strip's, whose edges
      // a launcher with other cells cuts to fit its picker.
      WidgetKind.WAYS_TO_ADD -> if (isStrip) 15f to 15f else 5f to 5f
      else -> 9f to 9f
    }
  val area = RectF(width - end - 38 * grown, top, width - end, top + 18 * grown)
  box(area, 9f * grown, Color.parseColor("#F6B750"))
  text(
    "PRO", area.left, area.top + 3 * grown, 10f * grown, Color.parseColor("#5A3A06"), isBold = true,
    room = area.width(), align = WidgetFace.Align.CENTER, isSpoken = false)
}

/**
 * Turns the widgets to the next day. "Today" and "This month" would otherwise
 * stand still until the app is next opened. The alarm waits for the phone to
 * wake, and may come ten minutes late: more exact ones need a permission.
 */
internal object WidgetClock {
  const val ACTION_NEW_DAY = "com.nelsongan.money2time.widgets.NEW_DAY"
  private const val LEEWAY = 10 * 60 * 1000L

  fun wakeAtMidnight(context: Context) {
    val alarms = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return
    val midnight =
      Calendar.getInstance().apply {
        add(Calendar.DAY_OF_YEAR, 1)
        set(Calendar.HOUR_OF_DAY, 0)
        set(Calendar.MINUTE, 0)
        set(Calendar.SECOND, 5)
        set(Calendar.MILLISECOND, 0)
      }
    val intent =
      Intent(context, Money2TimeWidgetProvider::class.java).setAction(ACTION_NEW_DAY)
    val turn =
      PendingIntent.getBroadcast(
        context, 0, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
    // An app has only so many alarms, and its reminders may have used them up. The
    // widgets then turn when it is next opened.
    runCatching { alarms.setWindow(AlarmManager.RTC, midnight.timeInMillis, LEEWAY, turn) }
  }
}
