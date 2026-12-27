package com.nelsongan.money2time.widgets

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.util.SizeF

/**
 * Every widget, with its id in services/widgetRegistry.ts. A widget already on
 * someone's home screen is found by its provider's class name: never change one.
 */
internal enum class WidgetKind(
  val id: String,
  val isPro: Boolean,
  /** Which of the small, medium and large designs it has. */
  val designs: String,
  val provider: Class<out WidgetProvider>,
) {
  MONTHLY_SPEND("monthly_expense_quick_log", false, "M", Money2TimeWidgetProvider::class.java),
  QUICK_ADD("quick_add_small", false, "SM", Money2TimeQuickAddWidgetProvider::class.java),
  TODAY("today", false, "S", Money2TimeTodayWidgetProvider::class.java),
  WAYS_TO_ADD("ways_to_add", false, "SM", Money2TimeWaysToAddWidgetProvider::class.java),
  PRICE_IN_HOURS("price_in_hours", false, "S", Money2TimePriceInHoursWidgetProvider::class.java),
  MONTH_OVERVIEW("month_overview", true, "L", Money2TimeMonthOverviewWidgetProvider::class.java),
  UPCOMING_BILLS("upcoming_bills", true, "SML", Money2TimeUpcomingBillsWidgetProvider::class.java),
  TOP_CATEGORIES("top_categories", true, "ML", Money2TimeTopCategoriesWidgetProvider::class.java),
  WEEKLY("weekly_expense", true, "M", Money2TimeWeeklyExpenseWidgetProvider::class.java),
  CALENDAR("calendar_month", true, "L", Money2TimeCalendarWidgetProvider::class.java),
  GOAL("goal", true, "SM", Money2TimeGoalWidgetProvider::class.java),
  WORK_DAYS("work_days", true, "M", Money2TimeWorkDaysWidgetProvider::class.java),
  MONEY_CHICK("money_chick", true, "S", Money2TimeMoneyChickWidgetProvider::class.java),
  SAVINGS_RATE("savings_rate", true, "SM", Money2TimeSavingsRateWidgetProvider::class.java),
  SAVINGS_HISTORY("savings_history", true, "L", Money2TimeSavingsHistoryWidgetProvider::class.java),
  BUDGET("budget_ring", true, "S", Money2TimeBudgetRingWidgetProvider::class.java),
  BUDGET_BREAKDOWN(
    "budget_breakdown", true, "ML", Money2TimeBudgetBreakdownWidgetProvider::class.java);

  /**
   * The design it has at a size in dp: the largest of its own that has room
   * there. Asked of the size itself, not of what it comes to once it is scaled
   * for a design, or a tall medium one would pass for a large one.
   */
  fun designAt(size: SizeF): Char {
    val isWide = size.width >= WIDE
    return when {
      'L' in designs && (isWide && size.height >= TALL || designs == "L") -> 'L'
      'M' in designs && (isWide || 'S' !in designs) -> 'M'
      else -> 'S'
    }
  }

  private companion object {
    const val WIDE = 250f
    const val TALL = 270f
  }

  /** Where a tap that is not on a button goes. */
  fun link(snapshot: WidgetSnapshot): String {
    fun url(section: String, name: String, fallback: String) =
      snapshot.section(section)?.text(name).orEmpty().ifEmpty { fallback }
    return when (this) {
      MONTHLY_SPEND, QUICK_ADD, TODAY, CALENDAR, MONEY_CHICK -> "money2time://calendar"
      WAYS_TO_ADD -> "money2time://add?action=quick"
      PRICE_IN_HOURS, WORK_DAYS -> "money2time://hourly-value"
      WEEKLY, TOP_CATEGORIES, MONTH_OVERVIEW -> "money2time://insights?focus=expense_breakdown"
      SAVINGS_RATE, SAVINGS_HISTORY -> "money2time://insights?focus=savings_rate"
      BUDGET -> url("budgetRing", "budgetUrl", "money2time://budget")
      BUDGET_BREAKDOWN -> url("budgetBreakdown", "budgetUrl", "money2time://budget")
      UPCOMING_BILLS -> url("upcomingBills", "url", "money2time://recurring")
      GOAL -> url("goal", "url", "money2time://goals")
    }
  }
}

/** One provider for every widget: each only says which it is. */
abstract class WidgetProvider internal constructor(private val kind: WidgetKind) :
  AppWidgetProvider() {

  override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
    WidgetRenderer.update(context, manager, mapOf(kind to ids))
    WidgetClock.wakeAtMidnight(context)
  }

  override fun onAppWidgetOptionsChanged(
    context: Context,
    manager: AppWidgetManager,
    id: Int,
    options: Bundle,
  ) {
    WidgetRenderer.update(context, manager, mapOf(kind to intArrayOf(id)))
  }

  override fun onReceive(context: Context, intent: Intent) {
    when (intent.action) {
      // Another day, or another idea of which day it is.
      WidgetClock.ACTION_NEW_DAY, Intent.ACTION_TIME_CHANGED, Intent.ACTION_TIMEZONE_CHANGED ->
        if (WidgetRenderer.updateAll(context)) WidgetClock.wakeAtMidnight(context)
      ACTION_SHOW_TILE -> {
        WidgetStore.showOverviewTile(context, intent.getStringExtra(EXTRA_TILE).orEmpty())
        WidgetRenderer.updateAll(context, listOf(WidgetKind.MONTH_OVERVIEW))
      }
      else -> super.onReceive(context, intent)
    }
  }

  internal companion object {
    const val ACTION_SHOW_TILE = "com.nelsongan.money2time.widgets.SHOW_TILE"
    const val EXTRA_TILE = "tile"
  }
}

class Money2TimeWidgetProvider : WidgetProvider(WidgetKind.MONTHLY_SPEND)

class Money2TimeQuickAddWidgetProvider : WidgetProvider(WidgetKind.QUICK_ADD)

class Money2TimeTodayWidgetProvider : WidgetProvider(WidgetKind.TODAY)

class Money2TimeWaysToAddWidgetProvider : WidgetProvider(WidgetKind.WAYS_TO_ADD)

class Money2TimePriceInHoursWidgetProvider : WidgetProvider(WidgetKind.PRICE_IN_HOURS)

class Money2TimeMonthOverviewWidgetProvider : WidgetProvider(WidgetKind.MONTH_OVERVIEW)

class Money2TimeUpcomingBillsWidgetProvider : WidgetProvider(WidgetKind.UPCOMING_BILLS)

class Money2TimeTopCategoriesWidgetProvider : WidgetProvider(WidgetKind.TOP_CATEGORIES)

class Money2TimeWeeklyExpenseWidgetProvider : WidgetProvider(WidgetKind.WEEKLY)

class Money2TimeCalendarWidgetProvider : WidgetProvider(WidgetKind.CALENDAR)

class Money2TimeGoalWidgetProvider : WidgetProvider(WidgetKind.GOAL)

class Money2TimeWorkDaysWidgetProvider : WidgetProvider(WidgetKind.WORK_DAYS)

class Money2TimeMoneyChickWidgetProvider : WidgetProvider(WidgetKind.MONEY_CHICK)

class Money2TimeSavingsRateWidgetProvider : WidgetProvider(WidgetKind.SAVINGS_RATE)

class Money2TimeSavingsHistoryWidgetProvider : WidgetProvider(WidgetKind.SAVINGS_HISTORY)

class Money2TimeBudgetRingWidgetProvider : WidgetProvider(WidgetKind.BUDGET)

class Money2TimeBudgetBreakdownWidgetProvider : WidgetProvider(WidgetKind.BUDGET_BREAKDOWN)

internal fun WidgetKind.component(context: Context) = ComponentName(context, provider)
