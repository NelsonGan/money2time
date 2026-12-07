"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import type { Tx } from "@/lib/backup/model";
import { sharePercents } from "@/lib/backup/people";

import { type Amt, useDashboard, useFormat } from "./state";
import { Segmented } from "./ui";

const EVERYONE = "__everyone";

/** One person's part of a page's figure. */
export type PersonPart = { key: string; amt: Amt };

/**
 * Each shared-ledger person's part of the rows' figure, in the ledger's
 * order, leaving out anyone with nothing in it. `value` is a row's part
 * (null for none); by default its amount, for rows that are all one side.
 */
export function partsByPerson(
  people: readonly { key: string }[],
  rows: readonly Tx[],
  value: (tx: Tx) => Amt | null = (tx) => ({ money: tx.amount, hours: tx.hours }),
): PersonPart[] {
  if (people.length < 2) return [];
  const sums = new Map<string, Amt>();
  for (const tx of rows) {
    if (!tx.person) continue;
    const amt = value(tx);
    if (!amt) continue;
    const sum = sums.get(tx.person) ?? { money: 0, hours: 0 };
    sums.set(tx.person, { money: sum.money + amt.money, hours: sum.hours + amt.hours });
  }
  return people.flatMap((person) => {
    const amt = sums.get(person.key);
    return amt && amt.money !== 0 ? [{ key: person.key, amt }] : [];
  });
}

/**
 * The header's person picker on a shared ledger: Everyone, then each person,
 * as the chips under the app's Insights headers. Someone who left shows only
 * while picked.
 */
export function PersonPicker() {
  const t = useTranslations("dashboard.people");
  const { fullModel, person, setPerson } = useDashboard();
  if (fullModel.people.length < 2) return null;
  const shown = fullModel.people.filter((p) => p.current || p.key === person);
  return (
    <div className="max-w-full overflow-x-auto">
      <Segmented
        label={t("showFor")}
        value={person ?? EVERYONE}
        onChange={(value) => setPerson(value === EVERYONE ? null : value)}
        options={[
          {
            value: EVERYONE,
            label: (
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="inline-flex -space-x-1">
                  {shown.slice(0, 3).map((p) => (
                    <Dot key={p.key} color={p.color} ring />
                  ))}
                </span>
                {t("everyone")}
              </span>
            ),
          },
          ...shown.map((p) => ({
            value: p.key,
            label: (
              <span className="inline-flex items-center gap-1.5">
                <Dot color={p.color} />
                {p.label}
              </span>
            ),
          })),
        ]}
      />
    </div>
  );
}

/**
 * Each person's part of a headline figure, under it, as the app's split
 * strip: a bar in their colours and one line naming each with their share.
 * The line opens a row per person with their amount; a row shows the page
 * for them alone. Drawn only while the page shows everyone, with more than
 * one person in the figure.
 */
export function PeopleSplit({ parts, format }: { parts: PersonPart[]; format?: (amt: Amt) => string }) {
  const t = useTranslations("dashboard.people");
  const { fullModel, person, setPerson } = useDashboard();
  const f = useFormat();
  const [open, setOpen] = useState(false);
  if (person !== null || parts.length < 2) return null;
  const byKey = new Map(fullModel.people.map((p) => [p.key, p]));
  const shares = sharePercents(parts.map((part) => part.amt.money));
  const rows = parts.flatMap((part, index) => {
    const p = byKey.get(part.key);
    return p ? [{ ...p, value: (format ?? f.value)(part.amt), share: shares[index], weight: Math.max(0, part.amt.money) }] : [];
  });
  const total = rows.reduce((sum, row) => sum + row.weight, 0);

  return (
    <div className="@container mt-3 space-y-2">
      {total > 0 ? (
        <div aria-hidden="true" className="flex h-2 gap-0.5 overflow-hidden rounded-full bg-surface-muted">
          {rows.map((row) =>
            row.weight > 0 ? <span key={row.key} className="h-full first:rounded-l-full last:rounded-r-full" style={{ width: `${(row.weight / total) * 100}%`, backgroundColor: row.color }} /> : null,
          )}
        </div>
      ) : null}
      <button
        type="button"
        aria-expanded={open}
        aria-label={`${rows.map((row) => t("personValue", { name: row.name, value: row.value })).join(", ")}. ${t("toggle")}`}
        onClick={() => setOpen((was) => !was)}
        className="flex w-full min-w-0 items-center gap-3 rounded-lg text-left text-[12.5px] font-semibold text-foreground-soft transition-opacity hover:opacity-70"
      >
        <span className="flex min-w-0 flex-1 items-center gap-3 overflow-hidden whitespace-nowrap">
          {rows.map((row) => (
            <span key={row.key} title={row.name} className="inline-flex min-w-0 items-center gap-1.5">
              <Dot color={row.color} />
              {/* Names only where they fit whole; a narrow card keeps each colour and share. */}
              <span className="hidden truncate @[17rem]:inline">{row.label}</span>
              <span className="tabular shrink-0 text-foreground">{total > 0 ? `${row.share}%` : row.value}</span>
            </span>
          ))}
        </span>
        <svg viewBox="0 0 16 16" width={14} height={14} aria-hidden="true" className={`shrink-0 text-foreground-muted transition-transform ${open ? "rotate-180" : ""}`}>
          <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open ? (
        <ul className="rounded-xl bg-surface-muted px-3 py-1">
          {rows.map((row) => (
            <li key={row.key}>
              <button
                type="button"
                onClick={() => setPerson(row.key)}
                aria-label={`${t("personValue", { name: row.name, value: row.value })}. ${t("showPerson", { name: row.name })}`}
                title={t("showPerson", { name: row.name })}
                className="-mx-2 flex min-h-9 w-[calc(100%+1rem)] items-center gap-2 rounded-lg px-2 text-left text-[13px] transition-colors hover:bg-card"
              >
                <Dot color={row.color} />
                <span className="min-w-0 flex-1 truncate font-semibold text-foreground">{row.name}</span>
                <span className="tabular shrink-0 font-bold text-foreground">{row.value}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function Dot({ color, ring = false }: { color: string; ring?: boolean }) {
  return <span aria-hidden="true" className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${ring ? "ring-2 ring-card" : ""}`} style={{ backgroundColor: color }} />;
}
