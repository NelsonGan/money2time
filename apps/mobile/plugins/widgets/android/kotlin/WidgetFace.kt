package com.nelsongan.money2time.widgets

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.DashPathEffect
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Path
import android.graphics.Rect
import android.graphics.RectF
import android.graphics.Shader
import android.graphics.Typeface
import android.text.Layout
import android.text.StaticLayout
import android.text.TextPaint
import android.text.TextUtils
import androidx.core.content.res.ResourcesCompat
import com.nelsongan.money2time.R
import java.io.File
import kotlin.math.max
import kotlin.math.min

/**
 * The widgets' one palette, the same as WidgetStyle.swift: the app's cream or
 * night ground, dark figures, and the user's own theme color for the data.
 * Green is only ever money kept, red only money over.
 */
internal class WidgetStyle(val isDark: Boolean, accentText: String) {
  val ink = color(0x1A2E2A, 0xE8EDF2)
  val soft = color(0x66756F, 0x9AACA6)
  val faint = color(0xB4BCB5, 0x5C6C70)
  val track = color(0xEBE5D8, 0x263341)
  val tile = color(0xF3EEE3, 0x1E2A36)
  /** What res/drawable/m2t_widget_ground.xml puts behind the picture. */
  val ground = color(0xFAF7F0, 0x121A24)
  val good = color(0x1E9468, 0x2DB87E)
  val over = color(0xD45F57, 0xE06B63)
  val nearlyOver = color(0xE59A2E, 0xE8AD4A)
  val accent =
    runCatching { Color.parseColor(accentText) }.getOrDefault(color(0xB1525F, 0xDF8693))
  val onAccent = if (isDark) color(0, 0x121A24) else Color.WHITE

  private fun color(light: Int, dark: Int) = (if (isDark) dark else light) or (0xFF shl 24)

  fun wash(color: Int) = color.fade(if (isDark) 0.2f else 0.13f)

  /** The hues categories take by their place. */
  fun hue(index: Int): Int {
    val hues = if (isDark) DARK_HUES else LIGHT_HUES
    return hues[index % hues.size] or (0xFF shl 24)
  }

  fun chickGround(mood: String): Int =
    when (mood) {
      "below" -> color(0xDDF0E3, 0x1F3A2F)
      "above" -> color(0xFBDCD2, 0x432824)
      "level" -> color(0xFFF0C9, 0x3D321D)
      else -> color(0xE4ECF6, 0x25303F)
    }

  private companion object {
    val LIGHT_HUES =
      intArrayOf(
        0xE58A7B, 0xE9B45C, 0x7DB69B, 0x86A9D6, 0xB197D4, 0xD98BAE, 0x74B6BE, 0xB79C7F,
      )
    val DARK_HUES =
      intArrayOf(
        0xD27A6C, 0xC99A4A, 0x5F9C81, 0x6A90C2, 0x967DBD, 0xBF7396, 0x5A9CA5, 0x9C8368,
      )
  }
}

internal fun Int.fade(share: Float): Int =
  Color.argb(
    (Color.alpha(this) * share).toInt(), Color.red(this), Color.green(this), Color.blue(this))

/** Fonts and pictures, kept while the widgets are drawn. */
internal class WidgetAssets(private val context: Context) {
  val semibold: Typeface = font(R.font.m2t_work_sans_semibold)
  val bold: Typeface = font(R.font.m2t_work_sans_bold)
  private val pictures = HashMap<String, Bitmap?>()

  private fun font(id: Int) =
    runCatching { ResourcesCompat.getFont(context, id) }.getOrNull() ?: Typeface.DEFAULT_BOLD

  /** A picture the app wrote for this widget, or one that ships with it. */
  fun picture(name: String): Bitmap? {
    if (name.isEmpty()) return null
    return pictures.getOrPut(name) {
      val file = File(File(context.filesDir, FOLDER), name)
      if (file.exists()) {
        BitmapFactory.decodeFile(file.path)
      } else {
        val resource = "m2t_" + name.substringBeforeLast('.').replace('-', '_')
        val id = context.resources.getIdentifier(resource, "drawable", context.packageName)
        if (id == 0) null else BitmapFactory.decodeResource(context.resources, id)
      }
    }
  }

  private companion object {
    const val FOLDER = "widget-images"
  }
}

/** Part of a widget with a tap of its own. */
internal class Tap(
  val area: RectF,
  val name: String,
  /** The link it opens, or the Month Overview tile it shows. */
  val url: String? = null,
  val tile: String? = null,
)

/**
 * One widget being drawn, in the design's own points: the canvas is scaled, so
 * the same numbers as in the Swift views fit any phone's cell. A launcher's
 * cells are often taller than an iPhone's, so what can grow (a chart, a gap)
 * takes the height there is.
 */
internal class WidgetFace(
  private val canvas: Canvas,
  val style: WidgetStyle,
  private val assets: WidgetAssets,
  /** Which of its designs it is: 'S', 'M' or 'L'. */
  val design: Char,
  /** How many dp one of these points is drawn at. */
  val scale: Float,
  val width: Float,
  val height: Float,
) {
  val taps = mutableListOf<Tap>()
  /** What a screen reader says for the widget: everything written on it. */
  val spoken = mutableListOf<String>()
  /** Room a title row leaves at its end, for the picker's Pro mark. */
  var markRoom = 0f

  private val fill = Paint(Paint.ANTI_ALIAS_FLAG)
  private val stroke =
    Paint(Paint.ANTI_ALIAS_FLAG).apply {
      style = Paint.Style.STROKE
      strokeCap = Paint.Cap.ROUND
      strokeJoin = Paint.Join.ROUND
    }
  private val picture = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG)
  private val writing = TextPaint(Paint.ANTI_ALIAS_FLAG or Paint.SUBPIXEL_TEXT_FLAG)

  // Shapes

  fun box(area: RectF, radius: Float, color: Int) {
    fill.shader = null
    fill.color = color
    canvas.drawRoundRect(area, radius, radius, fill)
  }

  fun outline(area: RectF, radius: Float, color: Int, width: Float = 2f) {
    stroke.pathEffect = null
    stroke.color = color
    stroke.strokeWidth = width
    val inside = RectF(area).apply { inset(width / 2, width / 2) }
    canvas.drawRoundRect(inside, radius - width / 2, radius - width / 2, stroke)
  }

  fun dot(x: Float, y: Float, radius: Float, color: Int) {
    fill.shader = null
    fill.color = color
    canvas.drawCircle(x, y, radius, fill)
  }

  /** A box with its own corners: outer ones round, inner ones nearly square. */
  fun block(area: RectF, left: Float, right: Float, color: Int) {
    fill.shader = null
    fill.color = color
    val corners = floatArrayOf(left, left, right, right, right, right, left, left)
    canvas.drawPath(Path().apply { addRoundRect(area, corners, Path.Direction.CW) }, fill)
  }

  fun plus(x: Float, y: Float, size: Float, color: Int, isMinus: Boolean = false) {
    stroke.pathEffect = null
    stroke.color = color
    stroke.strokeWidth = size * 0.24f
    canvas.drawLine(x - size / 2, y, x + size / 2, y, stroke)
    if (!isMinus) canvas.drawLine(x, y - size / 2, x, y + size / 2, stroke)
  }

  fun lock(x: Float, y: Float, size: Float, color: Int) {
    box(RectF(x - size * 0.42f, y - size * 0.08f, x + size * 0.42f, y + size * 0.5f), size * 0.14f, color)
    stroke.pathEffect = null
    stroke.color = color
    stroke.strokeWidth = size * 0.15f
    val shackle = RectF(x - size * 0.25f, y - size * 0.48f, x + size * 0.25f, y + size * 0.1f)
    canvas.drawArc(shackle, 180f, 180f, false, stroke)
  }

  // Text

  private fun prepare(size: Float, isBold: Boolean, color: Int) {
    writing.typeface = if (isBold) assets.bold else assets.semibold
    writing.textSize = size
    writing.color = color
    writing.letterSpacing = if (isBold && size >= 18) -0.02f else 0f
    writing.textAlign = Paint.Align.LEFT
  }

  fun measure(text: String, size: Float, isBold: Boolean = true): Float {
    prepare(size, isBold, Color.BLACK)
    return writing.measureText(text)
  }

  /**
   * One line of text with its box's top at [top], made smaller and only then
   * cut short to fit [room]. [align] places it in that room.
   */
  fun text(
    text: String,
    x: Float,
    top: Float,
    size: Float,
    color: Int,
    isBold: Boolean = false,
    room: Float = width - x - PADDING,
    align: Align = Align.START,
    least: Float = 0.62f,
    isSpoken: Boolean = true,
  ): Float {
    if (text.isEmpty() || room <= 0) return 0f
    prepare(size, isBold, color)
    val fit = room / writing.measureText(text)
    var shown: CharSequence = text
    // Letters do not shrink quite evenly: a little under, so it fits for sure.
    if (fit < 1) writing.textSize = size * max(least, fit * 0.98f)
    if (fit < least) {
      shown = TextUtils.ellipsize(text, writing, room, TextUtils.TruncateAt.END)
    }
    val length = writing.measureText(shown, 0, shown.length)
    val left =
      when (align) {
        Align.START -> x
        Align.CENTER -> x + (room - length) / 2
        Align.END -> x + room - length
      }
    // The baseline stays where the full size has it, so a shrunk figure does
    // not float up from the line under it.
    canvas.drawText(shown, 0, shown.length, left, top + size * BASELINE, writing)
    if (isSpoken) spoken += text
    return length
  }

  /**
   * The one size for the names on a row of buttons: the largest, up to [most], at
   * which the longest of them fits. Each shrunk on its own would leave them all
   * different.
   */
  fun nameSize(
    names: List<String>, room: Float, isBold: Boolean, most: Float = 11.5f,
  ): Float {
    val longest = names.maxOfOrNull { measure(it, most, isBold) } ?: return most
    return min(most, most * room / max(longest, 1f) * 0.98f)
  }

  /** A few centred lines, for the one sentence of a widget waiting to be set up. */
  fun paragraph(text: String, area: RectF, size: Float, color: Int) {
    prepare(size, false, color)
    val layout =
      StaticLayout.Builder.obtain(text, 0, text.length, writing, max(1, area.width().toInt()))
        .setAlignment(Layout.Alignment.ALIGN_CENTER)
        .setMaxLines(3)
        .setEllipsize(TextUtils.TruncateAt.END)
        .build()
    canvas.save()
    canvas.translate(area.left, area.top)
    layout.draw(canvas)
    canvas.restore()
    spoken += text
  }

  /** A label, its figure and a line under it: how nearly every widget opens. */
  fun headline(
    label: String,
    figure: String,
    caption: String = "",
    size: Float = 34f,
    color: Int = style.ink,
    room: Float = width - PADDING * 2,
    labelRoom: Float = room,
    gap: Float = 1f,
  ): Float {
    val x = PADDING
    text(label, x, PADDING, 13.5f, style.soft, room = labelRoom)
    var y = PADDING + line(13.5f) + gap
    text(figure, x, y, size, color, isBold = true, room = room, least = 0.45f)
    y += line(size)
    if (caption.isEmpty()) return y
    text(caption, x, y + 1, 12.5f, style.soft, room = room)
    return y + 1 + line(12.5f)
  }

  // Pictures

  fun image(bitmap: Bitmap, area: RectF, radius: Float = 0f, share: Float = 1f) {
    picture.alpha = (255 * share).toInt()
    if (radius <= 0) {
      canvas.drawBitmap(bitmap, null, area, picture)
      return
    }
    canvas.save()
    canvas.clipPath(Path().apply { addRoundRect(area, radius, radius, Path.Direction.CW) })
    canvas.drawBitmap(bitmap, null, area, picture)
    canvas.restore()
  }

  /** A shipped picture, whole, in a square of [size] centred on a point. */
  fun picture(name: String, x: Float, y: Float, size: Float, radius: Float = 0f): Boolean {
    val bitmap = assets.picture(name) ?: return false
    image(bitmap, square(x, y, size), radius)
    return true
  }

  /** A photo filling the widget, darkened where the words go. False without one. */
  fun photo(name: String): Boolean {
    val bitmap = assets.picture(name) ?: return false
    val scale = max(width / bitmap.width, height / bitmap.height)
    val visibleWidth = width / scale
    val visibleHeight = height / scale
    val from =
      Rect(
        ((bitmap.width - visibleWidth) / 2).toInt(),
        ((bitmap.height - visibleHeight) / 2).toInt(),
        ((bitmap.width + visibleWidth) / 2).toInt(),
        ((bitmap.height + visibleHeight) / 2).toInt(),
      )
    val whole = RectF(0f, 0f, width, height)
    canvas.drawBitmap(bitmap, from, whole, picture)
    fill.color = Color.BLACK
    fill.shader =
      LinearGradient(
        0f,
        height * 0.3f,
        0f,
        height,
        Color.BLACK.fade(0.04f),
        Color.BLACK.fade(0.66f),
        Shader.TileMode.CLAMP,
      )
    canvas.drawRect(whole, fill)
    fill.shader = null
    return true
  }

  /** A category's or a bill's picture, its emoji when there is none, or a dot. */
  fun icon(name: String, emoji: String, x: Float, y: Float, size: Float, radius: Float = 0f, share: Float = 1f) {
    val bitmap = assets.picture(name)
    if (bitmap != null) {
      image(bitmap, square(x, y, size), radius, share)
    } else if (emoji.isNotEmpty()) {
      prepare(size * 0.76f, false, style.ink.fade(share))
      val length = writing.measureText(emoji)
      val middle = (writing.descent() + writing.ascent()) / 2
      canvas.drawText(emoji, x - length / 2, y - middle, writing)
    } else {
      dot(x, y, size * 0.18f, style.faint)
    }
  }

  private fun square(x: Float, y: Float, size: Float) =
    RectF(x - size / 2, y - size / 2, x + size / 2, y + size / 2)

  // Charts

  /** A bar filled from the left, with an optional mark for where the month is. */
  fun bar(area: RectF, ratio: Float, color: Int, pace: Float? = null) {
    val radius = area.height() / 2
    box(area, radius, style.track)
    val share = ratio.coerceIn(0f, 1f)
    if (share > 0) {
      val end = area.left + max(area.height(), area.width() * share)
      box(RectF(area.left, area.top, end, area.bottom), radius, color)
    }
    if (pace != null) {
      val x = area.left + area.width() * pace.coerceIn(0f, 1f)
      box(RectF(x - 1.25f, area.top - 3, x + 1.25f, area.bottom + 3), 1.25f, style.ink)
    }
  }

  fun ring(x: Float, y: Float, size: Float, ratio: Float, color: Int, pace: Float? = null) {
    val thickness = 13f * size / 130f
    val area = square(x, y, size - thickness)
    stroke.pathEffect = null
    stroke.strokeWidth = thickness
    stroke.color = style.track
    canvas.drawArc(area, 0f, 360f, false, stroke)
    if (ratio > 0) {
      stroke.color = color
      canvas.drawArc(area, -90f, 360f * ratio.coerceIn(0f, 1f), false, stroke)
    }
    if (pace != null) {
      canvas.save()
      canvas.rotate(360f * pace.coerceIn(0f, 1f), x, y)
      val top = y - size / 2
      box(RectF(x - 1.25f, top - 2.5f, x + 1.25f, top + thickness + 2.5f), 1.25f, style.ink)
      canvas.restore()
    }
  }

  /**
   * What a line on a month's chart is, solid for this month and dashes for the
   * last, with its middle at [y]. Its length.
   */
  fun lineKey(label: String, x: Float, y: Float, color: Int, isDashed: Boolean): Float {
    stroke.color = color
    stroke.strokeWidth = if (isDashed) 1.8f else 3f
    stroke.pathEffect = if (isDashed) DashPathEffect(floatArrayOf(1.5f, 4.5f), 0f) else null
    canvas.drawLine(x + 1, y, x + 15, y, stroke)
    stroke.pathEffect = null
    return 21 + text(label, x + 21, y - 7.4f, 12f, style.soft, isSpoken = false)
  }

  /**
   * A month as a line that starts at the left edge and stops at today, filled
   * to the bottom, over last month's as dashes, named under where they end.
   */
  fun monthLine(
    area: RectF,
    days: Int,
    current: List<Float>,
    previous: List<Float>,
    color: Int,
    previousLabel: String = "",
    lineWidth: Float = 2.6f,
  ) {
    val all = current + previous
    val low = min(0f, all.minOrNull() ?: 0f)
    val high = max(all.maxOrNull() ?: 0f, 0f)
    fun points(values: List<Float>) = values.mapIndexed { index, value ->
      val share = if (high > low) (value - low) / (high - low) else 0f
      Pair(
        area.left + area.width() * index / max(1, days - 1),
        area.bottom - FOOTROOM - share * (area.height() - HEADROOM - FOOTROOM),
      )
    }
    if (previous.size > 1) {
      stroke.color = style.faint
      stroke.strokeWidth = 1.6f
      stroke.pathEffect = DashPathEffect(floatArrayOf(1.5f, 5f), 0f)
      canvas.drawPath(smooth(points(previous)), stroke)
      stroke.pathEffect = null
    }
    // From the left edge to a dot kept whole at either end of it.
    val logged = points(current)
    val last = logged.lastOrNull() ?: return
    val end = Pair(last.first.coerceIn(area.left + 12, area.right - 8), last.second)
    val before = logged.dropLast(1).map { (x, y) -> Pair(min(x, end.first), y) }
    val line = before.ifEmpty { logged } + end
    val under = smooth(line)
    under.lineTo(end.first, area.bottom)
    under.lineTo(area.left, area.bottom)
    under.close()
    fill.color = Color.BLACK
    fill.shader =
      LinearGradient(
        0f,
        area.top,
        0f,
        area.bottom,
        color.fade(if (style.isDark) 0.34f else 0.24f),
        color.fade(0.04f),
        Shader.TileMode.CLAMP,
      )
    canvas.drawPath(under, fill)
    fill.shader = null
    stroke.color = color
    stroke.strokeWidth = lineWidth
    canvas.drawPath(smooth(line), stroke)
    dot(end.first, end.second, 6f, style.ground)
    dot(end.first, end.second, 4f, color)
    // Left out in the rare month so low that its line runs through there.
    val isClear = end.first < area.right - 90 || end.second < area.bottom - 34
    if (previous.size > 1 && previousLabel.isNotEmpty() && isClear) {
      val length = 21 + measure(previousLabel, 12f, isBold = false)
      lineKey(previousLabel, area.right - 16 - length, area.bottom - 17, style.soft, isDashed = true)
    }
  }

  /**
   * Points joined by a curve that never overshoots them, so a running total
   * that stands still is drawn standing still.
   */
  private fun smooth(points: List<Pair<Float, Float>>): Path {
    val path = Path()
    val first = points.firstOrNull() ?: return path
    path.moveTo(first.first, first.second)
    if (points.size < 2) return path
    val slopes = points.zipWithNext { a, b ->
      if (b.first == a.first) 0f else (b.second - a.second) / (b.first - a.first)
    }
    val tangents = points.indices.map { index ->
      when (index) {
        0 -> slopes.first()
        points.lastIndex -> slopes.last()
        else -> {
          val before = slopes[index - 1]
          val after = slopes[index]
          if (before * after <= 0) 0f else 2 * before * after / (before + after)
        }
      }
    }
    for (index in 1 until points.size) {
      val (fromX, fromY) = points[index - 1]
      val (toX, toY) = points[index]
      val third = (toX - fromX) / 3
      path.cubicTo(
        fromX + third,
        fromY + tangents[index - 1] * third,
        toX - third,
        toY - tangents[index] * third,
        toX,
        toY,
      )
    }
    return path
  }

  fun dashedLine(fromX: Float, toX: Float, y: Float, color: Int) {
    stroke.color = color
    stroke.strokeWidth = 1.3f
    stroke.pathEffect = DashPathEffect(floatArrayOf(3f, 4f), 0f)
    canvas.drawLine(fromX, y, toX, y, stroke)
    stroke.pathEffect = null
  }

  /** Draws with a rounded clip, for a block that fills from the bottom. */
  fun clipped(area: RectF, radius: Float, draw: () -> Unit) {
    canvas.save()
    canvas.clipPath(Path().apply { addRoundRect(area, radius, radius, Path.Direction.CW) })
    draw()
    canvas.restore()
  }

  enum class Align {
    START,
    CENTER,
    END,
  }

  companion object {
    const val PADDING = 16f
    /** Where Work Sans sits in a line 1.2 times its size. */
    private const val BASELINE = 0.945f
    /**
     * Room above a chart's highest point and under its lowest, so the line's dot
     * is never cut, not even in the widget's corner on the first of a month.
     */
    private const val HEADROOM = 8f
    private const val FOOTROOM = 12f

    fun line(size: Float) = size * 1.2f
  }
}
