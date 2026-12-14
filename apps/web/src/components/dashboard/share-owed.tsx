"use client";

import { useTranslations } from "next-intl";

import type { ExpenseShareOwed } from "@/lib/backup/expense-share-split";

import { useFormat } from "./state";

/** The smallest a part of the bar is drawn, so a small owed amount still shows. */
const MIN_SEGMENT = 0.04;

function OwedIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 3 3 9M3 4.5V9h4.5" />
    </svg>
  );
}

function PersonIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round">
      <circle cx="6" cy="4" r="2" />
      <path d="M2.5 10.5c.6-1.8 2-2.7 3.5-2.7s2.9.9 3.5 2.7" />
    </svg>
  );
}

/**
 * Under a spending total that counts money paid for friends: how much of it
 * is the user's own share and how much friends still owe them. `bar` (under a
 * page's total): a bar of the two parts with a legend; `chips` (under a row):
 * two small pills.
 */
export function ShareOwedLine({
  split,
  variant = "chips",
  className = "",
}: {
  split: ExpenseShareOwed;
  variant?: "bar" | "chips";
  className?: string;
}) {
  const tb = useTranslations("album.balances");
  const ts = useTranslations("dashboard.splits");
  const f = useFormat();

  if (!split.hasOwed) return null;
  const shareLabel = tb("yourShare");
  const owedLabel = ts("owedToYou");
  const share = f.value(split.ownShare);
  const owed = f.value(split.owed);

  if (variant === "bar") {
    const total = split.ownShare.money + split.owed.money;
    const owedPart = total > 0 ? Math.min(1 - MIN_SEGMENT, Math.max(MIN_SEGMENT, split.owed.money / total)) : 0.5;
    return (
      <div className={`w-full max-w-sm ${className}`} aria-label={`${shareLabel} ${share}, ${owedLabel} ${owed}`} role="group">
        <div className="flex h-2 w-full gap-[3px]" aria-hidden="true">
          <span className="h-full rounded-full bg-primary" style={{ flex: 1 - owedPart }} />
          <span className="h-full rounded-full bg-success" style={{ flex: owedPart }} />
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[12px]">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
            <span className="text-foreground-muted">{shareLabel}</span>
            <span className="tabular font-semibold text-foreground">{share}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-success/15 text-success" aria-hidden="true">
              <OwedIcon className="h-2.5 w-2.5" />
            </span>
            <span className="text-foreground-muted">{owedLabel}</span>
            <span className="tabular font-semibold text-success">{owed}</span>
          </span>
        </div>
      </div>
    );
  }

  return (
    <span className={`flex flex-wrap items-center gap-1.5 text-[11px] ${className}`}>
      <span className="inline-flex items-center gap-1 rounded-full border border-foreground/10 bg-card px-2 py-0.5">
        <PersonIcon className="h-2.5 w-2.5 text-foreground" />
        <span className="text-foreground-muted">{shareLabel}</span>
        <span className="tabular font-semibold text-foreground">{share}</span>
      </span>
      {/* An opaque card underneath, so the tinted pill reads the same on any row colour. */}
      <span className="inline-flex rounded-full bg-card">
        <span className="inline-flex items-center gap-1 rounded-full border border-success/25 bg-success/10 px-2 py-0.5 text-success">
          <OwedIcon className="h-2.5 w-2.5" />
          <span className="opacity-85">{owedLabel}</span>
          <span className="tabular font-semibold">{owed}</span>
        </span>
      </span>
    </span>
  );
}
