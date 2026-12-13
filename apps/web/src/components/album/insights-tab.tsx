"use client";

import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";

import { Donut } from "@/components/dashboard/charts/donut";
import { breakdownKey } from "@/lib/backup/member-share";
import { albumCategoryIconOf, albumCategoryIn } from "@/lib/album/categories";
import type { Group } from "@/lib/album/group";
import { billCents, biggestBills, currencyInsights, dailySpending, type CurrencyInsights, type DaySpend } from "@/lib/album/insights";

import { Avatar, CategoryIcon, Mascot, currencyOrder, personColor, useCategoryLabel, useMoney } from "./ui";

const SLICE_COLORS = ["#B1525F", "#F37D57", "#F6B750", "#1E9468", "#4E7BD1", "#8E6FD8", "#2E9AA8", "#C8579A", "#94A39F"];
const EVERYONE = "";
const CARD = "rounded-[24px] border border-border bg-card px-5 py-5 shadow-[var(--shadow-soft)]";

/**
 * What the album's money did, as the app's Insights tab: the group's totals,
 * each person's spending and what each paid against their share; then, for
 * Everyone (each bill's whole amount) or one person (each bill by their share
 * of it), where it went by category, by day and the biggest bills. Each
 * currency on its own; nothing is converted.
 */
export function InsightsTab({ group }: { group: Group }) {
  const t = useTranslations("album");
  const locale = useLocale();
  const money = useMoney();
  const label = useCategoryLabel(group.categories);
  const [choice, setPerson] = useState<string>();
  const person = breakdownKey(choice, group.selfId);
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

  const people = group.members.filter((member) => member.userId || group.bills.some((bill) => !bill.deleted && bill.shares.some((share) => share.memberId === member.id)));
  const several = currencies.length > 1;

  if (!overview.length) {
    return (
      <section className="flex flex-col items-center px-6 py-10 text-center">
        <Mascot pose="sleeping" size={120} />
        <h2 className="mt-2 text-[19px] font-extrabold">{t("breakdown.emptyTitle")}</h2>
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {overview.map((insights) => (
        <Overview key={insights.currency} insights={insights} heading={several ? insights.currency : null} nameOf={nameOf} colorOf={colorOf} onPick={(id) => setPerson(id === person ? EVERYONE : id)} />
      ))}

      <label className="mt-2 flex items-center gap-2 self-start rounded-full border border-border bg-card py-1.5 pl-4 pr-2 text-[14.5px] shadow-[var(--shadow-soft)]">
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
      ) : (
        sections.map(({ currency, list, total, days, biggest }) => (
          <div key={currency} className="flex flex-col gap-4">
            {/* With room (a computer's column), the ring beside its list. */}
            <section className={`@container ${CARD}`}>
              <div className="flex flex-col @xl:flex-row @xl:items-center @xl:gap-8">
                <div className="flex shrink-0 justify-center">
                  <Donut
                    size={210}
                    thickness={28}
                    percent={percent}
                    format={(value) => money(value / 100, currency)}
                    slices={list.map((entry, index) => ({ key: entry.key, label: entry.name, value: entry.cents, color: SLICE_COLORS[index % SLICE_COLORS.length] }))}
                    center={
                      <span className="flex flex-col items-center">
                        <span className="text-[12.5px] font-semibold text-foreground-soft">{t("breakdown.total")}</span>
                        <span className="text-[19px] font-extrabold tracking-[-0.02em] tabular">{money(total / 100, currency)}</span>
                      </span>
                    }
                  />
                </div>
                <ul className="mt-4 @xl:mt-0 @xl:min-w-0 @xl:flex-1">
                  {list.map((entry, index) => (
                    <li key={entry.key} className="flex items-center gap-3 border-b border-border py-2.5 last:border-b-0">
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: SLICE_COLORS[index % SLICE_COLORS.length] }} />
                      <CategoryIcon icon={entry.icon} name={entry.name} size={30} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] font-semibold">{entry.name}</span>
                        <span className="text-[12.5px] text-foreground-muted">{t("breakdown.bills", { count: entry.count })}</span>
                      </span>
                      <span className="text-right">
                        <span className="block text-[15px] font-extrabold tabular">{money(entry.cents / 100, currency)}</span>
                        <span className="text-[12.5px] font-semibold text-foreground-muted">{percent(total ? entry.cents / total : 0)}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
            {days.length > 1 ? <DaysCard days={days} format={(value) => money(value / 100, currency)} /> : null}
            <section className={CARD}>
              <h3 className="text-[16px] font-extrabold">{t("insights.biggest")}</h3>
              <ul className="mt-2">
                {biggest.map(({ bill, cents: value }) => {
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
          </div>
        ))
      )}
    </div>
  );
}

/** The group's figures in one currency: the totals, each person's spending, and what each paid against their share. */
function Overview({
  insights,
  heading,
  nameOf,
  colorOf,
  onPick,
}: {
  insights: CurrencyInsights;
  heading: string | null;
  nameOf: (memberId: string) => string;
  colorOf: (memberId: string) => string | null;
  onPick: (memberId: string) => void;
}) {
  const t = useTranslations("album");
  const money = useMoney();
  const { currency, total, days, members, paid } = insights;
  const format = (value: number) => money(value / 100, currency);
  const tiles = [{ label: t("insights.total"), value: format(total), caption: null as string | null }];
  if (days > 0) tiles.push({ label: t("insights.perDay"), value: format(Math.round(total / days)), caption: t("insights.overDays", { count: days }) });
  if (members.length > 1) tiles.push({ label: t("insights.perPerson"), value: format(Math.round(total / members.length)), caption: t("insights.people", { count: members.length }) });
  const max = Math.max(...members.map((row) => row.cents), 1);
  const maxDiff = Math.max(...paid.map((row) => Math.abs(row.diff)), 1);
  return (
    <div className="flex flex-col gap-4">
      {heading ? <h2 className="text-[13px] font-bold uppercase tracking-[0.12em] text-foreground-soft">{heading}</h2> : null}
      <div className="grid grid-cols-3 gap-2.5">
        {tiles.map((tile, index) => (
          <div key={tile.label} className="min-w-0 rounded-[18px] border border-border px-3 py-3" style={{ background: index === 0 ? "color-mix(in srgb, var(--primary) 10%, transparent)" : "color-mix(in srgb, var(--primary) 4%, transparent)" }}>
            <div className="truncate text-[12.5px] font-semibold text-foreground-soft">{tile.label}</div>
            <div className={`truncate text-[clamp(15px,4.2vw,19px)] font-extrabold tracking-[-0.02em] tabular ${index === 0 ? "text-primary" : ""}`}>{tile.value}</div>
            {tile.caption ? <div className="truncate text-[12.5px] font-semibold text-foreground-muted">{tile.caption}</div> : null}
          </div>
        ))}
      </div>
      {members.length > 1 ? (
        <section className={CARD}>
          <h3 className="text-[16px] font-extrabold">{t("insights.byMember")}</h3>
          <ul className="mt-3 flex flex-col gap-3.5">
            {members.map((row) => {
              const color = colorOf(row.memberId);
              return (
                <li key={row.memberId}>
                  <button type="button" onClick={() => onPick(row.memberId)} className="flex w-full items-center gap-3 text-left">
                    <Avatar name={nameOf(row.memberId)} color={color} size={30} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline gap-2">
                        <span className="min-w-0 flex-1 truncate text-[15px] font-semibold">{nameOf(row.memberId)}</span>
                        <span className="text-[15px] font-extrabold tabular">{format(row.cents)}</span>
                        <span className="w-12 text-right text-[12.5px] font-semibold text-foreground-muted tabular">{(row.share * 100).toFixed(1)}%</span>
                      </span>
                      <span className="mt-1.5 block h-2 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--foreground-muted)_18%,transparent)]">
                        <span className="block h-2 rounded-full" style={{ width: `${(row.cents / max) * 100}%`, background: color ?? "var(--primary)" }} />
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
      {paid.length > 1 ? (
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
      ) : null}
    </div>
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
