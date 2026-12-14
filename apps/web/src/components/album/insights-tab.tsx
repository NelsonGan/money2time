"use client";

import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";

import { Donut } from "@/components/dashboard/charts/donut";
import { LineChart } from "@/components/dashboard/charts/line-chart";
import { EXPENSE_COLOR } from "@/components/dashboard/charts/scale";
import { breakdownKey } from "@/lib/backup/member-share";
import { albumCategoryIconOf, albumCategoryIn } from "@/lib/album/categories";
import type { Group } from "@/lib/album/group";
import { billCents, biggestBills, currencyInsights, dailySpending, memberDailySpending, type CurrencyInsights, type DaySpend } from "@/lib/album/insights";

import { Avatar, CategoryIcon, Mascot, currencyOrder, personColor, useCategoryLabel, useMoney } from "./ui";

const SLICE_COLORS = ["#B1525F", "#F37D57", "#F6B750", "#1E9468", "#4E7BD1", "#8E6FD8", "#2E9AA8", "#C8579A", "#94A39F"];
const EVERYONE = "";
/** The user's own line: the app's rose, as "Me" is drawn everywhere. */
const SELF_COLOR = EXPENSE_COLOR;
const CARD = "rounded-[24px] border border-border bg-card px-5 py-5 shadow-[var(--shadow-soft)]";

/**
 * What the album's money did, as the app's Insights tab: for Everyone (each
 * bill's whole amount) or one person (each bill by their share of it), where
 * it went by category, by day and the biggest bills; and for the group, each
 * person's spending by day and what each paid against their share. Each
 * currency on its own; nothing is converted.
 */
export function InsightsTab({ group }: { group: Group }) {
  const t = useTranslations("album");
  const locale = useLocale();
  const money = useMoney();
  const label = useCategoryLabel(group.categories);
  const [choice, setPerson] = useState<string>();
  const people = group.members.filter((member) => member.userId || group.bills.some((bill) => !bill.deleted && bill.shares.some((share) => share.memberId === member.id)));
  const rawPerson = breakdownKey(choice, group.selfId);
  // If a selected left member's last bill disappears on refresh, fall back to
  // Everyone so the select and charts stay in sync.
  const person = rawPerson && !people.some((member) => member.id === rawPerson) ? EVERYONE : rawPerson;
  const percent = (ratio: number) => new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(ratio);
  const nameOf = (memberId: string) => (memberId === group.selfId ? t("people.you") : (group.members.find((member) => member.id === memberId)?.name ?? "?"));
  const colorOf = (memberId: string) => personColor(group.members, memberId, group.selfId);

  const currencies = useMemo(() => {
    const counts = new Map<string, number>();
    for (const bill of group.bills) if (!bill.deleted) counts.set(bill.currency, (counts.get(bill.currency) ?? 0) + 1);
    return currencyOrder(counts.keys(), counts);
  }, [group.bills]);
  const overview = useMemo(() => currencies.map((currency) => currencyInsights(group.bills, currency)), [currencies, group.bills]);

  const sections = useMemo(() => {
    return currencies
      .map((currency) => {
        const categories = new Map<string, { name: string; icon: string | null; cents: number; count: number }>();
        for (const bill of group.bills) {
          if (bill.deleted || bill.currency !== currency) continue;
          const value = billCents(bill, person);
          if (value <= 0) continue;
          // By the album's categories: the same for everyone in it.
          const key = bill.category;
          const entry = categories.get(key) ?? { name: label(key), icon: albumCategoryIconOf(albumCategoryIn(group.categories, key)), cents: 0, count: 0 };
          entry.cents += value;
          entry.count += 1;
          categories.set(key, entry);
        }
        const list = [...categories.entries()].map(([key, entry]) => ({ key, ...entry })).sort((a, b) => b.cents - a.cents);
        return {
          currency,
          list,
          total: list.reduce((sum, entry) => sum + entry.cents, 0),
          days: dailySpending(group.bills, currency, person),
          biggest: biggestBills(group.bills, currency, person),
        };
      })
      .filter((section) => section.list.length > 0);
  }, [currencies, group.bills, group.categories, label, person]);

  const several = currencies.length > 1;

  if (!overview.length) {
    return (
      <section className="flex flex-col items-center px-6 py-10 text-center">
        <Mascot pose="sleeping" size={120} />
        <h2 className="mt-2 text-[19px] font-extrabold">{t("breakdown.emptyTitle")}</h2>
      </section>
    );
  }

  const onPick = (memberId: string) => setPerson(memberId === person ? EVERYONE : memberId);
  const format = (currency: string) => (value: number) => money(value / 100, currency);

  // The line choosing whose spending shows, then per currency: the category
  // ring, that person's days, everyone's days by person, who paid against
  // their share, and the biggest bills.
  return (
    <div className="flex flex-col gap-4">
      <label className="flex items-center gap-2 self-start rounded-full border border-border bg-card py-1.5 pl-4 pr-2 text-[14.5px] shadow-[var(--shadow-soft)]">
        <span className="text-foreground-soft">{t("breakdown.showing")}</span>
        <select value={person} onChange={(event) => setPerson(event.target.value)} className="max-w-[180px] cursor-pointer appearance-none bg-transparent pr-1 font-bold text-foreground outline-none">
          <option value={EVERYONE}>{t("breakdown.everyone")}</option>
          {people.map((member) => (
            <option key={member.id} value={member.id}>
              {member.id === group.selfId ? t("people.you") : member.name}
            </option>
          ))}
        </select>
        <svg viewBox="0 0 24 24" width={16} height={16} fill="none" stroke="currentColor" strokeWidth={2.4} className="text-foreground-soft" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </label>

      {!sections.length ? (
        <section className="flex flex-col items-center px-6 py-10 text-center">
          <Mascot pose="sleeping" size={120} />
          <h2 className="mt-2 text-[19px] font-extrabold">{t("insights.noneForPerson")}</h2>
        </section>
      ) : null}

      {overview.map((insights) => {
        const { currency } = insights;
        const section = sections.find((entry) => entry.currency === currency);
        const hasCards = Boolean(section) || insights.members.length > 1 || insights.paid.length > 1;
        if (!hasCards) return null;
        return (
          <div key={currency} className="flex flex-col gap-4">
            {several ? <h2 className="mt-2 text-[13px] font-bold uppercase tracking-[0.12em] text-foreground-soft">{currency}</h2> : null}
            {section ? (
              /* With room (a computer's column), the ring beside its list. */
              <section className={`@container ${CARD}`}>
                <div className="flex flex-col @xl:flex-row @xl:items-center @xl:gap-8">
                  <div className="flex shrink-0 justify-center">
                    <Donut
                      size={210}
                      thickness={28}
                      percent={percent}
                      format={format(currency)}
                      slices={section.list.map((entry, index) => ({ key: entry.key, label: entry.name, value: entry.cents, color: SLICE_COLORS[index % SLICE_COLORS.length] }))}
                      center={
                        <span className="flex flex-col items-center">
                          <span className="text-[12.5px] font-semibold text-foreground-soft">{t("breakdown.total")}</span>
                          <span className="text-[19px] font-extrabold tracking-[-0.02em] tabular">{money(section.total / 100, currency)}</span>
                        </span>
                      }
                    />
                  </div>
                  <ul className="mt-4 @xl:mt-0 @xl:min-w-0 @xl:flex-1">
                    {section.list.map((entry, index) => (
                      <li key={entry.key} className="flex items-center gap-3 border-b border-border py-2.5 last:border-b-0">
                        <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: SLICE_COLORS[index % SLICE_COLORS.length] }} />
                        <CategoryIcon icon={entry.icon} name={entry.name} size={30} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[15px] font-semibold">{entry.name}</span>
                          <span className="text-[12.5px] text-foreground-muted">{t("breakdown.bills", { count: entry.count })}</span>
                        </span>
                        <span className="text-right">
                          <span className="block text-[15px] font-extrabold tabular">{money(entry.cents / 100, currency)}</span>
                          <span className="text-[12.5px] font-semibold text-foreground-muted">{percent(section.total ? entry.cents / section.total : 0)}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            ) : null}
            {section && section.days.length > 1 ? <DaysCard days={section.days} format={format(currency)} /> : null}
            {insights.members.length > 1 ? (
              <MemberDaysCard group={group} insights={insights} person={person} nameOf={nameOf} colorOf={colorOf} onPick={onPick} format={format(currency)} />
            ) : null}
            {insights.paid.length > 1 ? <PaidShareCard paid={insights.paid} nameOf={nameOf} colorOf={colorOf} format={format(currency)} /> : null}
            {section && section.biggest.length ? (
              <section className={CARD}>
                <h3 className="text-[16px] font-extrabold">{t("insights.biggest")}</h3>
                <ul className="mt-2">
                  {section.biggest.map(({ bill, cents: value }) => {
                    const name = label(bill.category);
                    return (
                      <li key={bill.id} className="flex items-center gap-3 border-b border-border py-2.5 last:border-b-0">
                        <CategoryIcon icon={albumCategoryIconOf(albumCategoryIn(group.categories, bill.category))} name={name} size={30} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[15px] font-semibold">{bill.note?.trim() || name}</span>
                          <span className="text-[12.5px] text-foreground-muted">{bill.paidBy === group.selfId ? t("insights.paidByYou") : t("insights.paidBy", { name: nameOf(bill.paidBy) })}</span>
                        </span>
                        <span className="text-[15px] font-extrabold tabular">{money(value / 100, currency)}</span>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

/**
 * Each person's spending on each day, a line in their own colour; hovering
 * shows everyone's on that day. The legend holds each person's total, and
 * picking one shows the tab for them, their line over the faded others.
 */
function MemberDaysCard({
  group,
  insights,
  person,
  nameOf,
  colorOf,
  onPick,
  format,
}: {
  group: Group;
  insights: CurrencyInsights;
  person: string;
  nameOf: (memberId: string) => string;
  colorOf: (memberId: string) => string | null;
  onPick: (memberId: string) => void;
  format: (value: number) => string;
}) {
  const t = useTranslations("album");
  const locale = useLocale();
  const { currency, members } = insights;
  const { days, series } = useMemo(
    () => memberDailySpending(group.bills, currency, members.map((row) => row.memberId)),
    [currency, group.bills, members],
  );
  if (days.length < 2) return null;
  // The person picked, when they have a line: someone with nothing spent fades no one.
  const focus = members.some((row) => row.memberId === person) ? person : EVERYONE;
  const dayLabel = (day: string) => new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" }).format(new Date(`${day}T12:00:00`));
  const formatAxis = (value: number) => {
    try {
      return new Intl.NumberFormat(locale, { style: "currency", currency, currencyDisplay: "narrowSymbol", notation: "compact", maximumFractionDigits: 1 }).format(value / 100);
    } catch {
      return format(value);
    }
  };
  const lineColor = (memberId: string) => colorOf(memberId) ?? SELF_COLOR;
  return (
    <section className={CARD}>
      <h3 className="text-[16px] font-extrabold">{t("insights.byMember")}</h3>
      <div className="mt-3">
        <LineChart
          labels={days.map(dayLabel)}
          series={series.map((row) => ({
            key: row.memberId,
            label: nameOf(row.memberId),
            color: lineColor(row.memberId),
            values: row.cents,
            opacity: focus && focus !== row.memberId ? 0.35 : 1,
          }))}
          height={220}
          format={format}
          formatAxis={formatAxis}
        />
      </div>
      <ul className="mt-3 grid grid-cols-2 gap-2">
        {members.map((row) => {
          const color = lineColor(row.memberId);
          const picked = focus === row.memberId;
          const faded = !!focus && !picked;
          return (
            <li key={row.memberId} className="min-w-0">
              <button
                type="button"
                onClick={() => onPick(row.memberId)}
                aria-pressed={picked}
                className="flex w-full min-w-0 items-center gap-2 rounded-full px-3 py-1.5 text-left text-[13px]"
                style={{
                  border: picked ? `1.5px solid ${color}` : "1px solid var(--border)",
                  background: `color-mix(in srgb, ${color} ${faded ? 4 : 10}%, transparent)`,
                  opacity: faded ? 0.6 : 1,
                }}
              >
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: color }} />
                <span className="min-w-0 flex-1 truncate font-semibold">{nameOf(row.memberId)}</span>
                <span className="shrink-0 font-semibold text-foreground-muted tabular">{format(row.cents)}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** What each person paid for the group's bills against their share: a bar out from the centre, right for more, left for less. */
function PaidShareCard({
  paid,
  nameOf,
  colorOf,
  format,
}: {
  paid: CurrencyInsights["paid"];
  nameOf: (memberId: string) => string;
  colorOf: (memberId: string) => string | null;
  format: (value: number) => string;
}) {
  const t = useTranslations("album");
  const maxDiff = Math.max(...paid.map((row) => Math.abs(row.diff)), 1);
  return (
    <section className={CARD}>
      <h3 className="text-[16px] font-extrabold">{t("insights.paidVsShare")}</h3>
      <ul className="mt-1">
        {paid.map((row) => {
          const even = row.diff === 0;
          const tone = even ? "var(--foreground-muted)" : row.diff > 0 ? "var(--success)" : "var(--error)";
          const width = even ? 0 : Math.max(4, (Math.abs(row.diff) / maxDiff) * 50);
          return (
            <li key={row.memberId} className="flex items-center gap-3 border-b border-border py-2.5 last:border-b-0">
              <Avatar name={nameOf(row.memberId)} color={colorOf(row.memberId)} size={30} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-bold">{nameOf(row.memberId)}</span>
                <span className="block whitespace-nowrap text-[12.5px] text-foreground-muted tabular">{t("insights.paidAmount", { value: format(row.paid) })}</span>
                <span className="block whitespace-nowrap text-[12.5px] text-foreground-muted tabular">{t("insights.shareAmount", { value: format(row.share) })}</span>
              </span>
              <span className="relative h-7 w-14 shrink-0 sm:w-24" aria-hidden="true">
                <span className="absolute inset-y-0 left-1/2 w-px bg-[color-mix(in_srgb,var(--foreground-muted)_45%,transparent)]" />
                {even ? null : (
                  <span className="absolute top-2 h-3 rounded-full" style={{ width: `${width}%`, left: row.diff > 0 ? "50%" : `${50 - width}%`, background: tone, opacity: 0.8 }} />
                )}
              </span>
              <span className="shrink-0 text-right">
                <span className="block text-[15px] font-extrabold tabular" style={{ color: tone }}>
                  {even ? format(0) : `${row.diff > 0 ? "+" : "−"}${format(Math.abs(row.diff))}`}
                </span>
                <span className="text-[12.5px] text-foreground-muted">{t(even ? "insights.even" : row.diff > 0 ? "insights.paidMore" : "insights.paidLess")}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Spending per day as columns, the dashed line the daily average; hovering or tapping a column shows its day. */
function DaysCard({ days, format }: { days: DaySpend[]; format: (value: number) => string }) {
  const t = useTranslations("album");
  const locale = useLocale();
  const [picked, setPicked] = useState<string | null>(null);
  const dayLabel = (day: string) => new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" }).format(new Date(`${day}T12:00:00`));
  const max = Math.max(...days.map((day) => day.cents), 1);
  const peak = days.reduce((best, day) => (day.cents > best.cents ? day : best), days[0]);
  const shown = days.find((day) => day.day === picked) ?? peak;
  const average = days.reduce((sum, day) => sum + day.cents, 0) / days.length;
  const step = days.length <= 7 ? 1 : Math.ceil(days.length / 6);
  return (
    <section className={CARD}>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-[16px] font-extrabold">{t("insights.perDayTitle")}</h3>
        <span className="text-[13px] font-semibold text-foreground-soft">
          {dayLabel(shown.day)} · <span className="font-extrabold text-foreground tabular">{format(shown.cents)}</span>
        </span>
      </div>
      <div className="relative mt-3 flex h-36 items-end gap-1">
        {days.map((day) => (
          <button
            key={day.day}
            type="button"
            onClick={() => setPicked(day.day)}
            onMouseEnter={() => setPicked(day.day)}
            aria-label={`${dayLabel(day.day)}, ${format(day.cents)}`}
            className="flex h-full flex-1 items-end"
          >
            <span
              className="block w-full rounded-t-[6px]"
              style={{
                height: day.cents > 0 ? `max(3px, ${(day.cents / max) * 100}%)` : 0,
                background: day.day === shown.day ? "var(--primary)" : "color-mix(in srgb, var(--primary) 32%, transparent)",
              }}
            />
          </button>
        ))}
        <span className="pointer-events-none absolute inset-x-0 border-t border-dashed border-primary" style={{ bottom: `${(average / max) * 100}%` }} />
      </div>
      <div className="mt-1.5 flex gap-1">
        {days.map((day, index) => (
          <span key={day.day} className="flex-1 truncate text-center text-[11px] font-semibold text-foreground-muted">
            {index % step === 0 ? dayLabel(day.day) : ""}
          </span>
        ))}
      </div>
      <div className="mt-2 flex items-center gap-2 text-[12.5px] font-semibold text-foreground-muted">
        <span className="w-4 border-t-[1.5px] border-dashed border-primary" />
        {t("insights.average", { value: format(Math.round(average)) })}
      </div>
    </section>
  );
}
