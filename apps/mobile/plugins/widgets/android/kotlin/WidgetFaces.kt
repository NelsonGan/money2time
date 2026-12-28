package com.nelsongan.money2time.widgets

import android.graphics.Color
import android.graphics.RectF
import androidx.core.graphics.ColorUtils
import com.nelsongan.money2time.widgets.WidgetFace.Align
import com.nelsongan.money2time.widgets.WidgetFace.Companion.PADDING
import com.nelsongan.money2time.widgets.WidgetFace.Companion.line
import kotlin.math.abs
import kotlin.math.ceil
import kotlin.math.max
import kotlin.math.min
import org.json.JSONObject

private const val INCOME_URL = "money2time://quick-add?type=income"
private const val EXPENSE_URL = "money2time://quick-add?type=expense"

/**
 * What each widget shows, the same as the views in plugins/widgets/ios. False
 * when the snapshot has nothing for it, which then asks for the app to be opened.
 *
 * After an update the widgets stand on the older app's snapshot until the app is
 * opened. Where that one wrote something else, they fall back to it.
 */
internal fun WidgetFace.draw(kind: WidgetKind, snapshot: WidgetSnapshot, tile: String?): Boolean {
  val data = { name: String -> snapshot.section(name) }
  when (kind) {
    WidgetKind.MONTHLY_SPEND ->
      monthlySpend(data("monthlyExpenseQuickLog") ?: return false, snapshot)
    WidgetKind.QUICK_ADD -> {
      val section = data("quickAddSmall") ?: return false
      val tiles = section.optJSONArray("categories").objects()
      if (design == 'S' || tiles.isEmpty()) quickAdd(section, snapshot)
      else quickCategories(tiles, snapshot)
    }
    WidgetKind.TODAY -> today(data("today") ?: return false, snapshot)
    WidgetKind.WAYS_TO_ADD -> waysToAdd(snapshot)
    WidgetKind.PRICE_IN_HOURS -> {
      val section = data("priceInHours") ?: return false
      if (section.optBoolean("hasRate")) priceInHours(section)
      else setup("setup-hourly-value.png", section.text("setupLabel"))
    }
    WidgetKind.MONTH_OVERVIEW -> monthOverview(data("monthOverview") ?: return false, tile)
    WidgetKind.UPCOMING_BILLS -> {
      val section = data("upcomingBills") ?: return false
      when {
        !section.optBoolean("hasBills") ->
          setup("setup-recurring.png", section.text("setupLabel"))
        design == 'S' -> nextBill(section)
        design == 'L' -> billsMonth(section, snapshot.dayKey)
        else -> billsWeek(section)
      }
    }
    WidgetKind.TOP_CATEGORIES -> topCategories(data("topCategories") ?: return false)
    WidgetKind.WEEKLY -> weekly(data("weeklyExpense") ?: return false, snapshot.dayKey)
    WidgetKind.CALENDAR -> calendar(data("calendarMonth") ?: return false, snapshot.dayKey)
    WidgetKind.GOAL -> {
      val section = data("goal") ?: return false
      if (section.optBoolean("hasGoal")) goal(section)
      else setup("setup-goal.png", section.text("setupLabel"))
    }
    WidgetKind.WORK_DAYS -> {
      val section = data("workDays") ?: return false
      if (section.optBoolean("hasRate")) workDays(section)
      else setup("setup-hourly-value.png", section.text("setupLabel"))
    }
    WidgetKind.MONEY_CHICK -> moneyChick(data("moneyChick") ?: return false)
    WidgetKind.SAVINGS_RATE -> {
      val section = data("savingsRate") ?: return false
      if (design == 'S') savingsRing(section) else savingsRate(section)
    }
    WidgetKind.SAVINGS_HISTORY -> savingsHistory(data("savingsHistory") ?: return false)
    WidgetKind.BUDGET -> {
      val section = data("budgetRing") ?: return false
      if (section.optBoolean("hasBudget")) budgetRing(section)
      else setup("setup-budget.png", section.text("setupLabel"))
    }
    WidgetKind.BUDGET_BREAKDOWN -> {
      val section = data("budgetBreakdown") ?: return false
      if (section.optBoolean("hasBudget")) budgetBreakdown(section)
      else setup("setup-budget.png", section.text("setupLabel"))
    }
  }
  return true
}

/** A widget with nothing of its own to show yet, and what would change that. */
internal fun WidgetFace.setup(art: String, label: String) {
  val middle = height / 2
  picture(art, width / 2, middle - 24, 52f, radius = 12f)
  paragraph(label, RectF(PADDING, middle + 12, width - PADDING, height), 14.5f, style.ink)
}

/** The way in to Pro, over the widget it opens. */
internal fun WidgetFace.unlock(label: String) {
  val grown = growthOnStrip(measure(label, 14f) + 46)
  val length = min(measure(label, 14f * grown), width - 24 - 46 * grown)
  val pill = centred(width / 2, height / 2, length + 46 * grown, 38f * grown)
  box(pill, 19f * grown, style.accent)
  lock(pill.left + 21 * grown, pill.centerY(), 13f * grown, style.onAccent)
  text(
    label, pill.left + 33 * grown, pill.centerY() - 8.6f * grown, 14f * grown, style.onAccent,
    isBold = true, room = length + 1)
}

// Buttons

/**
 * Add an income or an expense: a plus and a minus, in the colors the app gives the
 * two. The expense, which people come for, is the one filled in.
 */
private fun WidgetFace.entryButton(area: RectF, isIncome: Boolean, snapshot: WidgetSnapshot) {
  box(area, area.height() / 2, if (isIncome) style.wash(style.good) else style.accent)
  plus(
    area.centerX(), area.centerY(), 15f, if (isIncome) style.good else style.onAccent,
    isMinus = !isIncome)
  taps +=
    if (isIncome) Tap(area, snapshot.string("income", "Income"), url = INCOME_URL)
    else Tap(area, snapshot.string("expense", "Expense"), url = EXPENSE_URL)
}

private fun WidgetFace.monthlySpend(data: JSONObject, snapshot: WidgetSnapshot) {
  val size = 42f
  val left = width - PADDING - size * 2 - 8
  val chart = data.optJSONObject("chart")
  val current = chart?.optJSONArray("current").numbers()
  val previous = chart?.optJSONArray("previous").numbers()
  if (chart != null && (previous.isNotEmpty() || current.any { it > 0 })) {
    monthLine(
      RectF(0f, min(height * 0.57f, 92f), width, height), chart.optInt("days"), current, previous,
      style.accent, data.text("previousMonthLabel"))
  }
  headline(
    data.text("monthLabel"), data.text("expenseLabel"), data.text("timeEquivalentLabel"),
    room = left - PADDING - 12)
  entryButton(RectF(left, PADDING, left + size, PADDING + size), isIncome = true, snapshot)
  entryButton(
    RectF(left + size + 8, PADDING, width - PADDING, PADDING + size), isIncome = false, snapshot)
}

private fun WidgetFace.quickAdd(data: JSONObject, snapshot: WidgetSnapshot) {
  val high = min(46f, height - 110).coerceAtLeast(38f)
  val top = height - PADDING - high
  headline(
    data.text("monthLabel"), data.text("expenseLabel"), data.text("timeEquivalentLabel"), size = 28f)
  val half = (width - PADDING * 2 - 8) / 2
  entryButton(RectF(PADDING, top, PADDING + half, top + high), isIncome = true, snapshot)
  entryButton(
    RectF(width - PADDING - half, top, width - PADDING, top + high), isIncome = false, snapshot)
}

/** How far tiles stand from the widget's edge, and from each other. */
private const val TILE_EDGE = 12f
private const val TILE_GAP = 8f

/** What each of [count] tiles in a row or a column takes of the widget's [side]. */
private fun tileSide(side: Float, count: Int) = (side - TILE_EDGE * 2 - TILE_GAP * (count - 1)) / count

/** Rounded tiles filling the widget, [columns] to a row, or wider in a last row with fewer. */
private fun WidgetFace.tiles(count: Int, columns: Int, tile: (Int, RectF) -> Unit) {
  val down = tileSide(height, ceil(count / columns.toFloat()).toInt())
  repeat(count) { index ->
    val across = tileSide(width, min(columns, count - index / columns * columns))
    val left = TILE_EDGE + (index % columns) * (across + TILE_GAP)
    val top = TILE_EDGE + (index / columns) * (down + TILE_GAP)
    tile(index, RectF(left, top, left + across, top + down))
  }
}

private fun WidgetFace.quickCategories(categories: List<JSONObject>, snapshot: WidgetSnapshot) {
  val shown = categories.take(7)
  // One more tile than there are categories: the last adds to any of them. They
  // fill the widget however few they are, in two rows from the fifth on.
  val count = shown.size + 1
  val isRow = count <= 4
  val columns = if (isRow) count else (count + 1) / 2
  val room = tileSide(width, columns) - 6
  val names =
    max(10f, nameSize(shown.map { it.text("name") }, room, most = if (isRow) 13f else 11.5f))
  val size = if (isRow) 38f else 28f
  tiles(count, columns) { index, area ->
    when {
      index < shown.size -> {
        val item = shown[index]
        val top = area.centerY() - (size + 3 + line(names)) / 2
        box(area, 15f, style.wash(style.hue(index)))
        icon(item.text("icon"), item.text("emoji"), area.centerX(), top + size / 2, size)
        text(
          item.text("name"), area.left + 3, top + size + 3, names, style.ink,
          room = area.width() - 6, align = Align.CENTER, least = 0.85f, isSpoken = false)
        taps += Tap(area, item.text("name"), url = item.text("url"))
      }
      else -> {
        box(area, 15f, style.accent)
        plus(area.centerX(), area.centerY(), 17f, style.onAccent)
        taps += Tap(area, snapshot.string("expense", "Expense"), url = EXPENSE_URL)
      }
    }
  }
}

/** Its tiles are side by side where it is a strip, whatever its size: down to one cell high. */
internal val WidgetFace.isStrip
  get() = width > height * 1.6f

/**
 * How much larger something [length] long is drawn on a strip: one a cell high is
 * drawn small, and this is to be read like on any other widget, if it has the room.
 */
internal fun WidgetFace.growthOnStrip(length: Float): Float =
  if (isStrip) (0.9f / scale).coerceIn(1f, max(1f, (width - 24) / length)) else 1f

private fun WidgetFace.waysToAdd(snapshot: WidgetSnapshot) {
  val ways =
    listOf(
      Triple(snapshot.string("type", "Type"), "add-keypad.png", "quick"),
      Triple(snapshot.string("scan", "Scan"), "add-scan-receipt.png", "scan"),
      Triple(snapshot.string("speak", "Speak"), "add-mic.png", "voice"),
      Triple(snapshot.string("split", "Split"), "add-split-notes.png", "split"),
    )
  val columns = if (isStrip) 4 else 2
  val across = tileSide(width, columns)
  val down = tileSide(height, 4 / columns)
  val size = min(across * 0.64f, down * 0.5f)
  // A strip one cell high is drawn small, so its words are larger to be read: as
  // large as a tile has room for under its picture.
  val most = if (isStrip || down > 90) max(14f, 13f / scale) else 11.5f
  val words =
    nameSize(ways.map { it.first }, across - 8, most = min(most, (down - size - 9) / line(1f)))
  tiles(4, columns) { index, area ->
    val (name, art, action) = ways[index]
    val top = area.centerY() - (size + line(words) + 3) / 2
    box(area, 17f, style.tile)
    picture(art, area.centerX(), top + size / 2, size)
    text(
      name, area.left + 4, top + size + 3, words, style.ink, room = area.width() - 8,
      align = Align.CENTER, isSpoken = false)
    taps += Tap(area, name, url = "money2time://add?action=$action")
  }
}

// Spending

private fun WidgetFace.today(data: JSONObject, snapshot: WidgetSnapshot) {
  // The label is clear of the button beside it, which the figure then runs under.
  headline(
    data.text("title"), data.text("amountLabel"), data.text("timeLabel"),
    labelRoom = width - PADDING * 2 - 30 - markRoom, gap = 6f)
  val button = centred(width - 25, 25f, 30f)
  box(button, 15f, style.accent)
  plus(button.centerX(), button.centerY(), 11f, style.onAccent)
  // Up to the corner, so that it is as easy to hit as any button.
  taps += Tap(RectF(width - 50, 0f, width, 50f), snapshot.string("expense", "Expense"), url = EXPENSE_URL)
  val usual = data.text("usualLabel")
  if (usual.isEmpty()) return
  val top = height - PADDING - line(12f)
  bar(
    RectF(PADDING, top - 16, width - PADDING, top - 6), data.number("ratio"),
    if (data.optBoolean("isOver")) style.over else style.accent)
  text(usual, PADDING, top, 12f, style.soft)
}

private fun WidgetFace.weekly(data: JSONObject, today: String) {
  val column = 108f
  headline(data.text("titleLabel"), data.text("totalLabel"), size = 30f, room = column)
  text(data.text("averageLabel"), PADDING, height - PADDING - line(12.5f), 12.5f, style.soft, room = column)
  val days = data.optJSONArray("days").objects()
  if (days.isEmpty()) return
  val left = PADDING + column + 14
  val step = (width - PADDING - left + 7) / days.size
  val foot = height - PADDING - 18
  val amounts = days.map { it.number("amount") }
  val most = amounts.max().takeIf { it > 0 } ?: 1f
  val reach = foot - PADDING - 17
  // Today's bar carries its amount, and so does the highest one, unless its
  // amount would run into today's beside it.
  val current = days.indexOfFirst { it.text("dayKey") == today }
  val peak = amounts.indexOf(most)
  val isPeakClear =
    current < 0 || abs(peak - current) > 1 || reach * (most - amounts[current]) / most > 14
  days.forEachIndexed { index, day ->
    val x = left + step * index
    val amount = amounts[index]
    val isToday = index == current
    val high = if (amount <= 0) 5f else max(9f, reach * amount / most)
    val color = if (amount <= 0) style.track else if (isToday) style.accent else style.accent.fade(0.32f)
    box(RectF(x, foot - high, x + step - 7, foot), min(7f, high / 2), color)
    if (amount > 0 && (isToday || index == peak && isPeakClear)) {
      text(
        day.text("barLabel"), x - 8, foot - high - 16, 11f, style.ink, isBold = true,
        room = step + 9, align = Align.CENTER, isSpoken = false)
    }
    text(
      day.text("weekdayLabel"), x, foot + 5, 11f, if (isToday) style.ink else style.soft,
      isBold = isToday, room = step - 7, align = Align.CENTER, isSpoken = false)
  }
  val average = data.number("averageAmount")
  if (average > 0) {
    dashedLine(left, width - PADDING, foot - reach * average / most, style.soft.fade(0.7f))
  }
}

/** Weekday letters over a month of days, and where each day's cell goes. */
private fun WidgetFace.monthGrid(
  weekdays: List<String>, leading: Int, count: Int, top: Float, bottom: Float, gap: Float,
  cell: (Int, RectF) -> Unit,
) {
  val across = (width - PADDING * 2 - gap * 6) / 7
  weekdays.take(7).forEachIndexed { index, label ->
    text(
      label, PADDING + index * (across + gap), top, 11f, style.soft, room = across,
      align = Align.CENTER, isSpoken = false)
  }
  // A financial month can run well past 31 days, so the rows share the height
  // there is instead of asking for one.
  val rows = max(1, ceil((leading + count) / 7f).toInt())
  val first = top + 18
  val down = (bottom - first - gap * (rows - 1)) / rows
  repeat(count) { index ->
    val slot = leading + index
    val left = PADDING + (slot % 7) * (across + gap)
    val y = first + (slot / 7) * (down + gap)
    cell(index, RectF(left, y, left + across, y + down))
  }
}

private fun WidgetFace.monthTitle(name: String, total: String) {
  val half = (width - PADDING * 2 - 8 - markRoom) / 2
  text(name, PADDING, PADDING - 3, 20f, style.ink, isBold = true, room = half)
  text(
    total, PADDING + half + 8, PADDING - 3, 20f, style.ink, isBold = true, room = half, align = Align.END)
}

private fun WidgetFace.calendar(data: JSONObject, today: String) {
  monthTitle(data.text("monthName").ifEmpty { data.text("monthLabel") }, data.text("expenseLabel"))
  val days = data.optJSONArray("days").objects()
  monthGrid(
    data.optJSONArray("weekdayLabels").strings(), data.optInt("leadingSpacers"), days.size,
    PADDING + 28, height - PADDING, 5f,
  ) { index, area ->
    val day = days[index]
    val key = day.text("dayKey")
    val spent = day.text("expenseLabel")
    val level = day.optInt("level", if (spent.isEmpty()) 0 else 2)
    // Still to come, with nothing planned.
    val isBlank = key > today && level == 0
    val radius = min(12f, area.height() * 0.28f)
    val color =
      if (level > 0) style.accent.fade(floatArrayOf(0.16f, 0.32f, 0.52f, 0.86f)[min(level, 4) - 1])
      else style.tile
    if (!isBlank) box(area, radius, color)
    val ink =
      if (level >= 4) style.onAccent
      else if (isBlank) style.faint
      else style.ink
    val hasAmount = spent.isNotEmpty() && area.height() > 30
    val number = day.optInt("dayNumber").toString()
    val top = area.centerY() - if (hasAmount) 13f else 7.2f
    text(number, area.left, top, 12f, ink, room = area.width(), align = Align.CENTER, isSpoken = false)
    if (hasAmount) {
      text(
        spent, area.left + 2, top + 14, 9.5f, ink.fade(0.78f), room = area.width() - 4,
        align = Align.CENTER, isSpoken = false)
    }
    if (day.text("incomeLabel").isNotEmpty()) dot(area.right - 8, area.top + 8, 3f, style.good)
    if (key == today) outline(area, radius, style.ink)
  }
}

/**
 * Each block by its share, none too narrow for its picture: those that would be
 * take the least there is, and the rest share what is left.
 */
private fun blockWidths(shares: List<Float>, room: Float): List<Float> {
  val least = min(34f, room / shares.size)
  var narrow = setOf<Int>()
  while (true) {
    val wide = shares.filterIndexed { index, _ -> index !in narrow }.sum()
    val perShare = (room - least * narrow.size) / max(wide, 0.0001f)
    val next = shares.indices.filter { it in narrow || shares[it] * perShare < least }.toSet()
    if (next == narrow) {
      return shares.mapIndexed { index, share -> if (index in narrow) least else share * perShare }
    }
    narrow = next
  }
}

private fun WidgetFace.topCategories(data: JSONObject) {
  val isLarge = design == 'L'
  headline(data.text("titleLabel"), data.text("totalLabel"), size = if (isLarge) 34f else 28f)
  val items = data.optJSONArray("items").objects()
  if (items.isEmpty()) {
    text(data.text("emptyLabel"), PADDING, height - PADDING - 16, 12.5f, style.soft)
    return
  }
  val gap = 3f
  val widths = blockWidths(items.map { it.number("share") }, width - PADDING * 2 - gap * (items.size - 1))
  val top = if (isLarge) 88f else height - PADDING - 64 - max(0f, (height - 170) * 0.3f)
  val bottom = if (isLarge) top + 44 else height - PADDING - 20
  var x = PADDING
  items.forEachIndexed { index, item ->
    val across = widths[index]
    val area = RectF(x, top, x + across, bottom)
    block(area, if (index == 0) 13f else 5f, if (index == items.lastIndex) 13f else 5f, style.hue(index))
    icon(item.text("icon"), item.text("emoji"), area.centerX(), area.centerY(), 27f)
    text(
      item.text("percentLabel"), area.left - 4, bottom + 4, 12f, if (index == 0) style.ink else style.soft,
      isBold = true, room = across + 8, align = Align.CENTER, isSpoken = false)
    x += across + gap
  }
  if (!isLarge) {
    spoken += items.map { "${it.text("name")} ${it.text("percentLabel")}" }
    return
  }
  val first = bottom + 32
  val step = (height - PADDING - first) / items.size
  items.forEachIndexed { index, item ->
    val y = first + step * index + (step - 18) / 2
    box(RectF(PADDING, y + 4, PADDING + 10, y + 14), 3f, style.hue(index))
    val amount = item.text("amountLabel")
    val length = measure(amount, 15f)
    text(item.text("name"), PADDING + 20, y, 15f, style.ink, room = width - PADDING * 2 - 32 - length)
    text(
      amount, width - PADDING - length - 1, y, 15f, style.ink, isBold = true, room = length + 1)
  }
}

private fun WidgetFace.monthOverview(data: JSONObject, selected: String?) {
  val tiles = data.optJSONArray("tiles").objects()
  if (tiles.isEmpty()) return
  val current = tiles.firstOrNull { it.text("key") == selected } ?: tiles.first()
  val colorOf = { key: String -> if (key == "income" || key == "saved") style.good else style.accent }
  val edge = 14f
  val across = (width - edge * 2 - 8) / 2
  val high = 58f
  val keys = edge + high * 2 + 29
  val previous = current.optJSONArray("previous").numbers()
  val color = colorOf(current.text("key"))
  monthLine(
    RectF(0f, keys + 8, width, height), data.optInt("days"), current.optJSONArray("series").numbers(),
    previous, color, lineWidth = 3f)
  val length = lineKey(data.text("titleLabel"), edge + 13, keys, color, isDashed = false)
  if (previous.isNotEmpty()) {
    lineKey(data.text("previousLabel"), edge + 29 + length, keys, style.soft, isDashed = true)
  }
  tiles.take(4).forEachIndexed { index, tile ->
    val key = tile.text("key")
    val left = edge + (index % 2) * (across + 8)
    val top = edge + (index / 2) * (high + 8)
    val area = RectF(left, top, left + across, top + high)
    val isOn = tile === current
    box(area, 16f, if (isOn) style.wash(colorOf(key)) else style.tile)
    if (isOn) outline(area, 16f, colorOf(key))
    text(tile.text("label"), left + 13, top + 8, 13f, style.soft, room = across - 26)
    text(tile.text("value"), left + 13, top + 24, 21f, style.ink, isBold = true, room = across - 26)
    taps += Tap(area, "${tile.text("label")} ${tile.text("value")}", tile = key)
  }
}

private fun WidgetFace.moneyChick(data: JSONObject) {
  val mood = data.text("mood")
  box(RectF(0f, 0f, width, height), 0f, style.chickGround(mood))
  val art =
    when (mood) {
      "below" -> "chick-relaxing.png"
      "above" -> "chick-shocked.png"
      "level" -> "chick-happy.png"
      else -> "chick-sleeping.png"
    }
  val size = min(height * 0.66f, width * 0.76f)
  picture(art, width - 4 - size / 2, height + 5 - size / 2, size)
  headline(
    data.text("titleLabel"), data.text("valueLabel"), size = 23f,
    labelRoom = width - PADDING * 2 - markRoom)
}

// Savings and budget

private fun WidgetFace.savingsRate(data: JSONObject) {
  val hasIncome = data.optBoolean("hasIncome")
  val isPositive = data.optBoolean("isPositive", true)
  val color = if (isPositive) style.good else style.over
  headline(
    data.text("titleLabel"), data.text("rateLabel"),
    data.text(if (hasIncome) "timeEquivalentLabel" else "hintLabel"), size = 40f,
    color = if (hasIncome) color else style.faint)
  if (!hasIncome) return
  val words = height - PADDING - line(12.5f)
  val high = if (height > 175) 20f else 14f
  val area = RectF(PADDING, words - 6 - high, width - PADDING, words - 6)
  val kept = if (isPositive) data.number("savingsRate").coerceIn(0f, 1f) else 0f
  // What went out, then what stayed.
  val split = if (kept > 0) area.right - max(high, (area.width() - 3) * kept) else area.right + 3
  if (kept < 1) box(RectF(area.left, area.top, split - 3, area.bottom), high / 2, style.accent.fade(0.32f))
  if (kept > 0) box(RectF(split, area.top, area.right, area.bottom), high / 2, color)
  val half = area.width() / 2 - 4
  text(
    "${data.text("spentCaption")} ${data.text("expenseLabel")}", area.left, words, 12.5f, style.soft,
    room = half)
  text(
    "${data.text("savedCaption")} ${data.text("savedLabel")}", area.right - half, words, 12.5f,
    style.soft, room = half, align = Align.END)
}

private fun WidgetFace.inRing(
  figure: String, caption: String, size: Float, color: Int, ratio: Float, ringColor: Int, pace: Float?,
) {
  val across = min(width, height) - 28
  ring(width / 2, height / 2, across, ratio, ringColor, pace)
  val room = across - 40
  val top = height / 2 - (line(size) + line(12f)) / 2
  val left = (width - room) / 2
  text(figure, left, top, size, color, isBold = true, room = room, align = Align.CENTER, least = 0.45f)
  text(caption, left + 4, top + line(size), 12f, style.soft, room = room - 8, align = Align.CENTER)
}

private fun WidgetFace.savingsRing(data: JSONObject) {
  val hasIncome = data.optBoolean("hasIncome")
  val isPositive = data.optBoolean("isPositive", true)
  val color = if (isPositive) style.good else style.over
  inRing(
    data.text("rateLabel"), if (hasIncome) data.text("savedCaption") else "", 30f,
    if (hasIncome) color else style.faint, if (isPositive) data.number("savingsRate") else 0f, color, null)
}

private fun WidgetFace.savingsHistory(data: JSONObject) {
  val total = data.text("totalSavedLabel")
  val top =
    headline(
      data.text("titleLabel"), total, data.text("averageLabel"),
      color = if (data.optBoolean("totalIsPositive", true)) style.ink else style.over) + 10
  val months = data.optJSONArray("months").objects().reversed()
  if (months.isEmpty()) return
  val values = months.map { it.number("saved") }
  val high = max(values.max(), 0f)
  val low = min(values.min(), 0f)
  val bottom = height - PADDING - 23
  // Room for a value over the tallest column and under the lowest, also where
  // one is no taller than the least a column is drawn at.
  val least = 5f
  val label = least + 18
  val room = bottom - top - label - if (low < 0) label else 0f
  val span = if (high > low) high - low else 1f
  // At the foot when nothing was saved yet, where columns will stand.
  val zero = top + label + room * if (high > low) high / span else 1f
  val gap = 10f
  val across = (width - PADDING * 2 - gap * (months.size - 1)) / months.size
  months.forEachIndexed { index, month ->
    val value = values[index]
    val isLast = index == months.lastIndex
    val left = PADDING + index * (across + gap)
    if (month.optBoolean("hasActivity")) {
      val tall = max(least, room * abs(value) / span)
      val area =
        if (value >= 0) RectF(left, zero - tall, left + across, zero)
        else RectF(left, zero, left + across, zero + tall)
      val color =
        if (value < 0) style.over else if (isLast) style.good else style.good.fade(0.38f)
      box(area, min(9f, tall / 2), color)
      text(
        month.text("savedLabel"), left, if (value >= 0) area.top - 17 else area.bottom + 3, 11.5f,
        if (isLast) style.ink else style.soft, isBold = true, room = across, align = Align.CENTER,
        isSpoken = false)
    }
    text(
      month.text("monthLabel"), left, height - PADDING - 15, 12f, if (isLast) style.ink else style.soft,
      room = across, align = Align.CENTER, isSpoken = false)
  }
  box(RectF(PADDING, zero, width - PADDING, zero + 1.5f), 0f, style.track)
}

/** The accent while there is room, amber once it is running out, red when over. */
private fun WidgetFace.budgetColor(budget: JSONObject): Int =
  when {
    budget.optBoolean("isOver") -> style.over
    budget.optBoolean("isRunningOut") -> style.nearlyOver
    else -> style.accent
  }

private fun WidgetFace.budgetRing(data: JSONObject) {
  inRing(
    data.text("remainingLabel"), data.text("leftWord").ifEmpty { data.text("captionLabel") }, 25f,
    if (data.optBoolean("isOver")) style.over else style.ink, data.number("usageRatio"),
    budgetColor(data), data.number("paceRatio"))
}

private fun WidgetFace.budgetBreakdown(data: JSONObject) {
  val categories = data.optJSONArray("categories").objects()
  var first = PADDING - 6
  // Medium is its categories alone, unless the budget has none.
  if (design == 'L' || categories.isEmpty()) {
    val top =
      headline(
        data.text("monthLabel"), data.text("remainingLabel"), data.text("detailLabel"),
        color = if (data.optBoolean("isOver")) style.over else style.ink) + 12
    bar(
      RectF(PADDING, top, width - PADDING, top + 14), data.number("usageRatio"), budgetColor(data),
      data.number("paceRatio"))
    first = top + 22
  }
  val room = height - PADDING + 6 - first
  val lines = categories.take(max(1, (room / 45).toInt()))
  val step = min(room / max(lines.size, 1), 66f)
  lines.forEachIndexed { index, item ->
    val y = first + step * index + step / 2
    val isOver = item.optBoolean("isOver")
    val left = PADDING + 44
    icon(item.text("icon"), item.text("emoji"), PADDING + 17, y, 34f)
    val label =
      item.text("leftLabel").ifEmpty { "${item.text("spentLabel")} / ${item.text("budgetedLabel")}" }
    val length = min(measure(label, 12.5f, isBold = false) + 1, 130f)
    text(item.text("name"), left, y - 17, 14f, style.ink, room = width - PADDING - left - length - 8)
    text(
      label, width - PADDING - length, y - 16, 12.5f, if (isOver) style.over else style.soft,
      room = length, align = Align.END)
    // One with nothing budgeted has no ratio to be over by.
    bar(
      RectF(left, y + 5, width - PADDING, y + 14), if (isOver) 1f else item.number("usageRatio"),
      budgetColor(item))
  }
}

// Bills

private fun WidgetFace.nextBill(data: JSONObject) {
  val bill = data.optJSONArray("next").objects().firstOrNull() ?: return
  icon(bill.text("icon"), bill.text("emoji"), PADDING + 23, PADDING + 23, 46f, radius = 12f)
  val others = data.optInt("alsoDue")
  if (others > 0) {
    val label = "+$others"
    val length = measure(label, 13f) + 18
    val pill = RectF(width - PADDING - length, PADDING, width - PADDING, PADDING + 26)
    box(pill, 13f, style.tile)
    text(
      label, pill.left, PADDING + 5.2f, 13f, style.soft, isBold = true, room = length, align = Align.CENTER)
  }
  val amount = height - PADDING - line(15f)
  val name = amount - line(13f) - 1
  text(bill.text("whenLabel"), PADDING, name - line(23f), 23f, style.ink, isBold = true)
  text(bill.text("name"), PADDING, name, 13f, style.soft)
  text(bill.text("amountLabel"), PADDING, amount, 15f, style.ink, isBold = true)
}

private fun WidgetFace.billsWeek(data: JSONObject) {
  val total = data.text("totalLabel")
  val length = measure(total, 20f)
  val end = width - PADDING - markRoom
  text(
    data.text("titleLabel"), PADDING, PADDING + 3, 13.5f, style.soft, room = end - PADDING - length - 10)
  text(total, end - length - 1, PADDING - 2, 20f, style.ink, isBold = true, room = length + 1)
  val days = data.optJSONArray("week").objects()
  val gap = 6f
  val across = (width - PADDING * 2 - gap * (days.size - 1)) / max(days.size, 1)
  val top = PADDING + 36
  days.forEachIndexed { index, day ->
    val left = PADDING + index * (across + gap)
    val area = RectF(left, top, left + across, height - PADDING)
    val bills = day.optInt("billCount")
    val ground = if (bills > 0) style.wash(style.accent) else style.tile
    box(area, 13f, ground)
    text(
      day.text("weekdayLabel"), left, top + 8, 11f, style.soft, room = across, align = Align.CENTER,
      isSpoken = false)
    text(
      day.optInt("dayNumber").toString(), left, top + 22, 15f, if (index == 0) style.accent else style.ink,
      isBold = true, room = across, align = Align.CENTER, isSpoken = false)
    if (bills == 0) return@forEachIndexed
    val size = min(across - 8, 28f)
    val y = area.bottom - 8 - size / 2
    icon(day.text("icon"), day.text("emoji"), area.centerX(), y, size, radius = size * 0.26f)
    if (bills > 1) {
      val x = area.centerX() + size / 2
      dot(x, y + size / 2 - 2, 9.5f, ColorUtils.compositeColors(ground, style.ground))
      dot(x, y + size / 2 - 2, 7.5f, style.accent)
      text(
        bills.toString(), x - 7.5f, y + size / 2 - 8, 9.5f, style.onAccent, isBold = true, room = 15f,
        align = Align.CENTER, isSpoken = false)
    }
  }
}

private fun WidgetFace.billsMonth(data: JSONObject, today: String) {
  monthTitle(data.text("monthTitle"), data.text("monthTotalLabel"))
  val days = data.optJSONArray("month").objects()
  // Fewer under a financial month of more than six weeks.
  val weeks = (data.optInt("leadingSpacers") + days.size + 6) / 7
  val next = data.optJSONArray("next").objects().take((9 - weeks).coerceIn(1, 3))
  val row = 36f
  val listTop = height - PADDING + 4 - row * next.size
  monthGrid(
    data.optJSONArray("weekdayLabels").strings(), data.optInt("leadingSpacers"), days.size, PADDING + 26,
    listTop - 8, 4f,
  ) { index, area ->
    val day = days[index]
    val key = day.text("dayKey")
    val isPast = key < today
    val hasBill = day.optInt("billCount") > 0
    box(area, 9f, if (hasBill && !isPast) style.wash(style.accent) else style.tile)
    if (hasBill) {
      val size = min(area.height() - 4, 27f)
      icon(
        day.text("icon"), day.text("emoji"), area.centerX(), area.centerY(), size, radius = size * 0.26f,
        share = if (isPast) 0.38f else 1f)
    } else {
      text(
        day.optInt("dayNumber").toString(), area.left, area.centerY() - 7.2f, 12f,
        if (isPast) style.faint else style.ink, room = area.width(), align = Align.CENTER, isSpoken = false)
    }
    if (key == today) outline(area, 9f, style.ink)
  }
  next.forEachIndexed { index, bill ->
    val y = listTop + row * index + row / 2
    icon(bill.text("icon"), bill.text("emoji"), PADDING + 14, y, 28f, radius = 7.3f)
    val amount = bill.text("amountLabel")
    val length = measure(amount, 14f)
    val left = PADDING + 38
    val room = width - PADDING - length - 10 - left
    val name = text(bill.text("name"), left, y - 8.4f, 14f, style.ink, room = room * 0.68f, least = 0.85f)
    text(bill.text("whenLabel"), left + name + 8, y - 7.5f, 12.5f, style.soft, room = room - name - 8)
    text(amount, width - PADDING - length - 1, y - 8.4f, 14f, style.ink, isBold = true, room = length + 1)
  }
}

// Goal and hours

private fun WidgetFace.goal(data: JSONObject) {
  val onPhoto = photo(data.text("cover"))
  val ink = if (onPhoto) Color.WHITE else style.ink
  val isSmall = design == 'S'
  if (!onPhoto) {
    val size = if (isSmall) 40f else 46f
    icon(
      data.text("icon"), data.text("emoji").ifEmpty { "🎯" }, PADDING + size / 2, PADDING + size / 2, size)
  }
  val area = RectF(PADDING, height - PADDING - 9, width - PADDING, height - PADDING)
  bar(
    area, data.number("ratio"), if (onPhoto) Color.WHITE else style.accent,
    track = if (onPhoto) Color.WHITE.fade(0.34f) else style.track)
  val left = data.text("leftLabel")
  if (isSmall) {
    val under = area.top - 8 - line(13.5f)
    text(data.text("name"), PADDING, under - line(21f), 21f, ink, isBold = true)
    text(left, PADDING, under, 13.5f, ink.fade(0.92f), isBold = true)
  } else {
    val length = min(measure(left, 16f), width * 0.55f)
    text(
      data.text("name"), PADDING, area.top - 8 - line(24f), 24f, ink, isBold = true,
      room = width - PADDING * 2 - length - 10)
    text(
      left, width - PADDING - length - 1, area.top - 6 - line(18f), 16f, ink, isBold = true,
      room = length + 1, align = Align.END)
  }
}

private fun WidgetFace.priceInHours(data: JSONObject) {
  text(
    data.text("titleLabel"), PADDING, PADDING, 13.5f, style.soft, room = width - PADDING * 2 - markRoom)
  val rows = data.optJSONArray("rows").objects().take(4)
  val top = PADDING + 22
  val step = (height - PADDING + 2 - top) / max(rows.size, 1)
  val room = width - PADDING * 2
  // One size for every row, small enough for the longest.
  val longest = rows.maxOfOrNull {
    measure(it.text("price"), 15f, isBold = false) + measure(it.text("time"), 17f)
  } ?: 0f
  val scale = min(1f, (room - 10) / max(longest, 1f))
  rows.forEachIndexed { index, item ->
    val y = top + step * index + (step - line(17f)) / 2
    val time = item.text("time")
    val length = measure(time, 17f * scale) + 1
    text(item.text("price"), PADDING, y + 1.5f, 15f * scale, style.soft, room = room - length - 6)
    text(time, width - PADDING - length, y, 17f * scale, style.accent, isBold = true, room = length + 1)
  }
}

private fun WidgetFace.workDays(data: JSONObject) {
  val top =
    headline(data.text("titleLabel"), data.text("figureLabel"), data.text("captionLabel"), size = 28f)
  val used = data.number("used")
  val total = min(31, max(max(data.optInt("total"), ceil(used).toInt()), 1))
  val gap = if (total > 24) 3f else 4f
  val across = (width - PADDING * 2 - gap * (total - 1)) / total
  val high = min(height - PADDING - top - 12, 64f)
  val rest = style.good.fade(if (style.isDark) 0.34f else 0.28f)
  repeat(total) { index ->
    val left = PADDING + index * (across + gap)
    val area = RectF(left, height - PADDING - high, left + across, height - PADDING)
    // A day only part spent fills from the bottom.
    val part = (used - index).coerceIn(0f, 1f)
    clipped(area, min(5f, across / 2)) {
      box(area, 0f, rest)
      box(RectF(area.left, area.bottom - high * part, area.right, area.bottom), 0f, style.accent)
    }
  }
}
