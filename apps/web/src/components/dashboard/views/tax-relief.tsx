"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useState, type ReactNode } from "react";

import { dayKeyOf, parseLocalDate } from "@/lib/backup/dates";
import {
  fillCopy,
  loadTaxCopy,
  type TaxCopy,
  taxGroupGuide,
  taxGroupTitle,
  taxLineGuide,
  taxLineTitle,
  taxSectionName,
  taxSectionNote,
} from "@/lib/tax/copy";
import { overviewEntries, taxCountryRules, type TaxLineSection, type TaxOverviewEntry } from "@/lib/tax/engine";
import { defaultTaxProfile, nextDeadline, type TaxBookEntry, type TaxClaimView, type TaxProfileView } from "@/lib/tax/model";

import { usePaywall } from "../paywall";
import { useDashboard, useFormat } from "../state";
import { Card, CategoryGlyph, ClayImg, Empty, Kpi, Pill, Progress, Select } from "../ui";

/*
 * Tax Relief, read-only: the app's Tax Relief page for one profile, laid out
 * for a wide screen. Profiles, claims and income are changed in the app; the
 * estimate is the app's own (`@/lib/tax/model`), so the figures match the
 * phone's. As on the phone, the refund and the tax saved are Pro's.
 */

/** The app's sections, plus business and rental (which the app keeps on its income page). */
const SECTIONS: readonly TaxLineSection[] = ["spending", "statements", "business", "adjustments", "automatic"];
const FILLING = "var(--primary)";
const FULL = "var(--success)";

/** The app's words for the page's language; null while they load. Throws, so that the page says it cannot be shown, when they do not arrive. */
function useTaxCopy(): TaxCopy | null {
  const locale = useLocale();
  const [copy, setCopy] = useState<TaxCopy | null>(null);
  const [failure, setFailure] = useState<Error | null>(null);
  useEffect(() => {
    let current = true;
    loadTaxCopy(locale).then(
      (next) => {
        if (current) setCopy(next);
      },
      (error: unknown) => {
        if (current) setFailure(error instanceof Error ? error : new Error("No tax copy"));
      },
    );
    return () => {
      current = false;
    };
  }, [locale]);
  if (failure) throw failure;
  return copy;
}

export function TaxReliefView() {
  const t = useTranslations("dashboard.tax");
  const copy = useTaxCopy();
  const { fullModel } = useDashboard();
  const book = fullModel.tax;
  const [chosenId, setChosenId] = useState<string | null>(null);
  const entry = book.find((candidate) => candidate.profile.id === chosenId) ?? defaultTaxProfile(book, dayKeyOf(fullModel.today));

  if (!entry) {
    return (
      <Card>
        <Empty title={t("emptyTitle")} body={t("emptyBody")} mascot="thinking" />
      </Card>
    );
  }

  // Its words are on their way: a moment at most, once per visit.
  if (!copy) return <div aria-busy="true" />;
  return (
    <div className="space-y-5">
      <ProfileBar book={book} entry={entry} copy={copy} onChoose={setChosenId} />
      {entry.view ? (
        <ProfileBody key={entry.profile.id} entry={entry} view={entry.view} copy={copy} />
      ) : (
        <Card>
          <Empty
            title={t("profileShort", {
              name: entry.profile.name,
              year: entry.profile.year,
            })}
            body={t("unsupported")}
            mascot="thinking"
          />
        </Card>
      )}
    </div>
  );
}

/** The profile switcher (name · YA · form) and where to change it. */
function ProfileBar({
  book,
  entry,
  copy,
  onChoose,
}: {
  book: TaxBookEntry[];
  entry: TaxBookEntry;
  copy: TaxCopy;
  onChoose: (id: string) => void;
}) {
  const t = useTranslations("dashboard.tax");
  const label = (candidate: TaxBookEntry) =>
    candidate.view
      ? t("profile", {
          name: candidate.profile.name,
          year: yearLabel(candidate),
          form: formName(copy, candidate.view),
        })
      : t("profileShort", {
          name: candidate.profile.name,
          year: yearLabel(candidate),
        });
  // Newest year first, as the app's switcher lists them.
  const options = [...book].sort((a, b) => b.profile.year - a.profile.year || a.profile.sortOrder - b.profile.sortOrder);
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {options.length > 1 ? (
          <Select aria-label={t("profileLabel")} value={entry.profile.id} onChange={(event) => onChoose(event.target.value)}>
            {options.map((candidate) => (
              <option key={candidate.profile.id} value={candidate.profile.id}>
                {label(candidate)}
              </option>
            ))}
          </Select>
        ) : (
          <p className="inline-flex h-10 items-center rounded-full border border-border bg-card px-4 text-[13.5px] font-semibold text-foreground shadow-[var(--shadow-soft)]">
            {label(entry)}
          </p>
        )}
        {entry.profile.filedAt ? <Pill tone="good">{t("filed")}</Pill> : null}
        {entry.view?.rules.status === "proposed" ? (
          <span title={t("proposedNote", { year: yearLabel(entry) })} aria-label={t("proposedNote", { year: yearLabel(entry) })} className="cursor-help">
            <Pill tone="warn">{t("proposed")} ⓘ</Pill>
          </span>
        ) : null}
      </div>
      <p className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-foreground-muted">
        <ClayImg name="ui/pencil" size={16} />
        {t("edit")}
      </p>
    </div>
  );
}

/** The year as the profile's country names it ("YA2026"). */
function yearLabel(entry: TaxBookEntry): string {
  return taxCountryRules(entry.profile.country)?.yearLabel(entry.profile.year) ?? String(entry.profile.year);
}

/** The return's name: "PIT-37", or "Form BE" for one known by letters. */
function formName(copy: TaxCopy, { filing }: Pick<TaxProfileView, "filing">): string {
  return filing.formIsName ? filing.form : fillCopy(copy.formName, { form: filing.form });
}

function ProfileBody({ entry, view, copy }: { entry: TaxBookEntry; view: TaxProfileView; copy: TaxCopy }) {
  const t = useTranslations("dashboard.tax");
  const { link, fullModel } = useDashboard();
  const f = useFormat();
  const paywall = usePaywall();
  const { profile } = entry;
  const { rules, estimate, filing, missingReceipts } = view;
  const money = useTaxMoney(rules.currency);

  // The app's rows: lines sharing a limit (the medical reliefs) as one. The
  // app's "More reliefs" fold is for a phone; here every row is listed.
  const entries = useMemo(() => {
    const activity = {
      items: (key: string) => view.claimsByLine.get(key)?.length ?? 0,
      missingReceipt: (key: string) => (view.claimsByLine.get(key) ?? []).some((claim) => claim.missingReceipt),
    };
    const { main, more } = overviewEntries(estimate.lines, estimate.groups, activity);
    const business = estimate.lines
      .filter((result) => result.line.section === "business")
      .map((result) => overviewEntries([{ ...result, line: { ...result.line, section: "spending" } }], [], activity).main[0])
      .filter((entry): entry is TaxOverviewEntry => !!entry)
      .map((entry) => ({ ...entry, section: "business" as const }));
    return [...main, ...more, ...business];
  }, [estimate.groups, estimate.lines, view.claimsByLine]);
  const sections = SECTIONS.map((section) => ({
    section,
    rows: entries.filter((entry) => entry.section === section),
  })).filter((group) => group.rows.length > 0);
  const claimsOf = (entry: TaxOverviewEntry) => entry.lineKeys.flatMap((key) => view.claimsByLine.get(key) ?? []);
  const titleOf = (entry: TaxOverviewEntry) => (entry.kind === "group" ? taxGroupTitle(copy, entry.key) : taxLineTitle(copy, entry.first.line));
  // Open on the first spending row with claims, as that is where receipts
  // matter; else any row with claims; else the first row.
  const [chosenKey, setChosenKey] = useState<string | null>(null);
  const firstWithClaims = (section?: TaxLineSection) => entries.find((entry) => (!section || entry.section === section) && entry.items > 0);
  const selected = entries.find((entry) => entry.key === chosenKey) ?? firstWithClaims("spending") ?? firstWithClaims() ?? entries[0] ?? null;

  const pro = link.pro;
  const country = taxCountryRules(profile.country);
  const withholds = country?.withholdsFromPay ?? true;
  const showsTaxFirst = !withholds && estimate.paid === 0;
  const refund = estimate.balance < 0;
  const masked = money(0).replace(/[\d.,\s]+/, " •••");
  const estimateLabel =
    !pro || !estimate.hasIncome
      ? withholds
        ? t("refund")
        : t("tax")
      : refund
        ? t("refund")
        : estimate.balance === 0
          ? t("even")
          : showsTaxFirst
            ? t("tax")
            : t("balance");
  const unlock = (
    <button type="button" onClick={() => paywall("tax_estimate")} className="inline-flex items-center gap-1 text-left font-bold text-primary hover:underline">
      <ClayImg name="settings/pro" size={16} />
      {withholds ? t("locked") : t("lockedTax")}
    </button>
  );

  // The next instalment or revision from the day the phone sent this data.
  const upcoming = nextDeadline(filing, dayKeyOf(fullModel.today));
  const deadlineName = upcoming?.copy.key.split(".").pop() ?? "";
  const deadlineText = t.has(`deadlines.${deadlineName}`)
    ? t(`deadlines.${deadlineName}`, upcoming?.copy.params ?? {})
    : fillCopy(copy.deadlines[deadlineName] ?? "", upcoming?.copy.params);
  const sectionKey = (section: TaxLineSection, rows: readonly TaxOverviewEntry[]) =>
    section === "adjustments" && country?.copy.adjustmentsSection
      ? (country.copy.adjustmentsSection.split(".").pop() ?? section)
      : // Interest, dividends or a bonus are neither a business nor rent.
        section === "business" && rows.some((row) => row.first.line.kind === "investment_income")
        ? "income"
        : section;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          icon="insights/money-bags"
          tone={pro && estimate.hasIncome && !refund && estimate.balance > 0 ? "expense" : "income"}
          label={estimateLabel}
          value={
            !pro ? (
              <span className="text-foreground-muted">{masked}</span>
            ) : !estimate.hasIncome ? (
              "–"
            ) : (
              <span className={refund ? "text-success" : undefined}>{money(Math.abs(estimate.balance))}</span>
            )
          }
          sub={
            !pro
              ? unlock
              : !estimate.hasIncome
                ? t("noIncome")
                : showsTaxFirst
                  ? t("chargeableDetail", { chargeable: money(estimate.chargeableIncome) })
                  : t("estimateDetail", {
                      payable: money(estimate.taxPayable),
                      paid: money(estimate.paid),
                    })
          }
        />
        <Kpi
          icon="money-time/coins-stack"
          tone="neutral"
          // Countries with credits beside their deductions: what was claimed, as the phone's header has it.
          label={rules.compute ? t("columns.claimed") : t("reliefs")}
          value={money(rules.compute ? estimate.claimedReliefs : estimate.reliefs)}
          sub={
            rules.compute
              ? `${copy.deductions} ${money(estimate.reliefs)}`
              : estimate.reliefCapHit && rules.reliefCap != null
              ? t("reliefsCapped", { cap: money(rules.reliefCap) })
              : t("reliefsDetail", {
                  automatic: money(estimate.automaticReliefs),
                  claimed: money(estimate.claimedReliefs),
                })
          }
        />
        <Kpi
          icon="status/shield-check"
          tone="income"
          label={t("taxSaved")}
          value={!pro ? <span className="text-foreground-muted">{masked}</span> : estimate.hasIncome ? money(estimate.taxSaved) : "–"}
          sub={!pro ? unlock : estimate.hasIncome ? t("taxSavedDetail") : t("noIncome")}
        />
        <Kpi
          icon="entry/scan-receipt"
          tone={missingReceipts.length > 0 ? "expense" : "neutral"}
          label={t("receiptsMissing")}
          value={f.number(missingReceipts.length)}
          sub={missingReceipts.length > 0 ? t("receiptsSnap") : t("receiptsAllIn")}
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)]">
        <Card title={t("reliefs")} subtitle={t("reliefsSubtitle")}>
          <div className="-mx-2">
            <div className="hidden grid-cols-[minmax(0,1fr)_5.75rem_5.75rem_minmax(5rem,7.5rem)_5rem] items-center gap-3 rounded-xl bg-background-subtle px-3 py-2 text-[12px] font-bold text-foreground-soft @[560px]:grid">
              <span>{t("columns.relief")}</span>
              <span className="text-right">{t("columns.claimed")}</span>
              <span className="text-right">{t("columns.limit")}</span>
              <span aria-hidden="true" />
              <span className="text-right">{t("columns.items")}</span>
            </div>
            {sections.map(({ section, rows }) => {
              const sKey = sectionKey(section, rows);
              // The app's note on income says to tap a row, which adds nothing here.
              const note = sKey === "income" ? "" : taxSectionNote(copy, sKey);
              return (
                <section key={section} className="mt-3 first:mt-2">
                  <div className="px-3 pb-1.5">
                    <h3 className="text-[11.5px] font-extrabold uppercase tracking-[0.06em] text-foreground-muted">{taxSectionName(copy, sKey)}</h3>
                    {note ? <p className="mt-0.5 text-[12px] text-foreground-soft">{note}</p> : null}
                  </div>
                  <ul className="divide-y divide-border/60">
                    {rows.map((row) => (
                      <li key={row.key}>
                        <LineRow entry={row} title={titleOf(row)} estimated={copy.estimated} money={money} active={selected?.key === row.key} onSelect={() => setChosenKey(row.key)} />
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        </Card>

        <div className="space-y-5">
          {selected ? (
            <LineClaims entry={selected} claims={claimsOf(selected)} title={titleOf(selected)} copy={copy} money={money} currency={rules.currency} />
          ) : null}

          <Card title={t("filing")} icon="money-time/invoice">
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <ClayImg name="ui/checklist" size={32} />
                <div className="min-w-0">
                  <p className="text-[14.5px] font-bold text-foreground">
                    {t("formDue", {
                      form: formName(copy, view),
                      date: f.day(filing.dueDate),
                    })}
                  </p>
                  {profile.filedAt ? (
                    <p className="text-[12.5px] font-semibold text-success">{t("filedOn", { date: f.day(filedDay(profile.filedAt)) })}</p>
                  ) : null}
                  {filing.graceDate ? <p className="text-[12.5px] text-foreground-soft">{t("grace", { date: f.day(filing.graceDate) })}</p> : null}
                </div>
              </li>
              {upcoming && !profile.filedAt ? (
                <li className="flex items-start gap-3">
                  <ClayImg name="ui/calendar" size={32} />
                  <p className="min-w-0 pt-1 text-[14.5px] font-bold text-foreground">
                    {deadlineText} · {f.day(upcoming.date)}
                  </p>
                </li>
              ) : null}
            </ul>
          </Card>
        </div>
      </div>

      <p className="px-1 text-[12.5px] text-foreground-muted">
        {country?.terms ? fillCopy(copy.disclaimer, country.terms) : country?.code === "SG" ? t("disclaimerSg") : t("disclaimer")}
      </p>
    </div>
  );
}

/** The local day an ISO instant falls on (`YYYY-MM-DD`). */
function filedDay(iso: string): string {
  const parsed = parseLocalDate(iso);
  return parsed ? dayKeyOf(parsed) : iso.slice(0, 10);
}

/** Money in the profile's currency, without `.00` on whole amounts, as the app's `formatTaxMoney`. */
function useTaxMoney(currency: string) {
  const { fullModel } = useDashboard();
  const f = useFormat();
  return (amount: number) => {
    const whole = Math.abs(amount - Math.round(amount)) < 0.005;
    if (currency === fullModel.currency) return f.money(amount, { whole });
    return whole ? f.foreign(Math.round(amount), currency).replace(/[.,]00(?=\D*$)/, "") : f.foreign(amount, currency);
  };
}

function LineRow({
  entry,
  title,
  estimated,
  money,
  active,
  onSelect,
}: {
  entry: TaxOverviewEntry;
  title: string;
  /** What an amount worked out from pay is marked with. */
  estimated: string;
  money: (amount: number) => string;
  active: boolean;
  onSelect: () => void;
}) {
  const t = useTranslations("dashboard.tax");
  const f = useFormat();
  const { cap } = entry;
  const ratio = cap ? entry.used / cap : 0;
  const trailing: ReactNode = entry.automatic ? (
    <Pill tone="good">{t("automatic")}</Pill>
  ) : entry.assumed ? (
    <Pill>{estimated}</Pill>
  ) : entry.full ? (
    <Pill tone="good">{t("full")}</Pill>
  ) : entry.items > 0 ? (
    <span className="text-[13px] font-semibold text-foreground-soft">{t("items", { count: entry.items })}</span>
  ) : (
    <span className="text-[13px] text-foreground-muted">–</span>
  );
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      className={`grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 rounded-2xl px-3 py-2.5 text-left transition-colors @[560px]:grid-cols-[minmax(0,1fr)_5.75rem_5.75rem_minmax(5rem,7.5rem)_5rem] ${
        active ? "bg-primary-soft" : "hover:bg-background-subtle"
      }`}
    >
      <span className="flex min-w-0 items-center gap-3">
        <CategoryGlyph icon={entry.icon} name={title} size={34} />
        <span className="min-w-0 text-[14px] font-bold leading-snug text-foreground">
          {title}
          {entry.missingReceipt ? (
            <span role="img" aria-label={t("missingDot")} title={t("missingDot")} className="ml-1.5 inline-block h-2 w-2 rounded-full bg-accent align-middle" />
          ) : null}
        </span>
      </span>
      <span className="tabular text-right text-[14.5px] font-extrabold text-success @[560px]:order-none">
        {money(entry.used)}
        <span className="block text-[12px] font-semibold text-foreground-muted @[560px]:hidden">{cap != null ? `/ ${money(cap)}` : ""}</span>
      </span>
      <span className="tabular hidden text-right text-[13.5px] text-foreground-soft @[560px]:block">{cap != null ? money(cap) : "–"}</span>
      <span className="col-span-2 flex items-center gap-2 @[560px]:col-span-1">
        {cap != null && !entry.automatic ? (
          <>
            <span className="min-w-0 flex-1">
              <Progress ratio={ratio} color={ratio >= 1 ? FULL : FILLING} />
            </span>
            <span className="tabular w-10 shrink-0 text-right text-[12px] font-semibold text-foreground-soft">{f.percent(Math.min(1, ratio))}</span>
          </>
        ) : null}
      </span>
      <span className="hidden justify-end @[560px]:flex">{trailing}</span>
    </button>
  );
}

/** The chosen line's claims: each amount, the entry it is tagged to (if any) and its receipts. */
function LineClaims({
  entry,
  claims,
  title,
  copy,
  money,
  currency,
}: {
  entry: TaxOverviewEntry;
  claims: TaxClaimView[];
  title: string;
  copy: TaxCopy;
  money: (amount: number) => string;
  currency: string;
}) {
  const t = useTranslations("dashboard.tax");
  const tc = useTranslations("dashboard.common");
  const { fullModel } = useDashboard();
  const f = useFormat();
  // A group lists every claim under its lines; receipts follow each claim's own line.
  const subtitle = entry.cap != null ? t("ofCap", { used: money(entry.used), cap: money(entry.cap) }) : t("total", { amount: money(entry.used) });
  const guide = entry.kind === "group" ? taxGroupGuide(copy, entry.key) : taxLineGuide(copy, entry.first.line);
  const hasGuide = guide.allowed.length > 0 || guide.notAllowed.length > 0;

  return (
    <Card title={`${title} · ${t("columns.claimed")}`} subtitle={claims.length > 0 ? `${subtitle} · ${t("items", { count: claims.length })}` : subtitle}>
      {hasGuide ? (
        <div className="mb-4 space-y-2.5 border-b border-border/60 pb-4">
          <p className="text-[12.5px] font-extrabold tracking-[-0.01em] text-foreground">{t("whatCounts")}</p>
          <div className="grid gap-2.5 @[360px]:grid-cols-2">
            {guide.allowed.length > 0 ? (
              <div className="rounded-2xl bg-success-soft/80 px-3.5 py-3">
                <p className="flex items-center gap-1.5 text-[12.5px] font-bold text-success">
                  <span aria-hidden="true" className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-success text-[10px] font-black text-white">
                    ✓
                  </span>
                  {t("allowed")}
                </p>
                <ul className="mt-1.5 space-y-1 text-[12.5px] leading-snug text-foreground">
                  {guide.allowed.map((item) => (
                    <li key={item} className="flex items-start gap-1.5">
                      <span aria-hidden="true" className="mt-[6px] h-1.5 w-1.5 shrink-0 rounded-full bg-success/70" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {guide.notAllowed.length > 0 ? (
              <div className="rounded-2xl bg-error-soft/80 px-3.5 py-3">
                <p className="flex items-center gap-1.5 text-[12.5px] font-bold text-error">
                  <span aria-hidden="true" className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-error text-[10px] font-black text-white">
                    ×
                  </span>
                  {t("notAllowed")}
                </p>
                <ul className="mt-1.5 space-y-1 text-[12.5px] leading-snug text-foreground">
                  {guide.notAllowed.map((item) => (
                    <li key={item} className="flex items-start gap-1.5">
                      <span aria-hidden="true" className="mt-[6px] h-1.5 w-1.5 shrink-0 rounded-full bg-error/70" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
      {entry.automatic ? (
        <p className="text-[13.5px] text-foreground-soft">{t("automaticHint")}</p>
      ) : claims.length === 0 ? (
        <p className="text-[13.5px] text-foreground-soft">{t("noClaims")}</p>
      ) : (
        <ul className="divide-y divide-border/60">
          {claims.map((claim) => {
            const tx = claim.transactionId ? fullModel.txById.get(claim.transactionId) : undefined;
            const category = tx?.categoryId ? fullModel.categories.get(tx.categoryId) : null;
            // The app fills a tagged claim's label from its entry; an older one has none.
            const name = claim.label?.trim() || (tx ? tx.note || category?.name || tc("uncategorized") : t("typedIn"));
            // The local day it was entered for, never the UTC one.
            const parsed = parseLocalDate(claim.date);
            const day = parsed ? dayKeyOf(parsed) : claim.date.slice(0, 10);
            return (
              <li key={claim.id} className="flex items-center gap-3 py-2.5">
                {tx ? <CategoryGlyph icon={category?.icon} name={name} color={category?.color} size={32} /> : <ClayImg name="entry/keypad" size={32} />}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-bold text-foreground">{name}</p>
                  <p className="truncate text-[12.5px] text-foreground-soft">
                    {[day ? f.day(day) : null, tx ? t("linked") : t("typedIn")].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span className="tabular text-[14px] font-extrabold text-foreground">
                    {claim.value != null ? (
                      money(claim.value)
                    ) : (
                      <span className="text-[12.5px] font-semibold text-foreground-muted">{t("notConverted", { currency })}</span>
                    )}
                  </span>
                  {claim.needsReceipt ? (
                    claim.hasReceipt ? (
                      <Pill tone="good">
                        <span aria-hidden="true">✓</span>
                        {claim.receipts.length > 1 ? t("receipts", { count: claim.receipts.length }) : t("receipt")}
                      </Pill>
                    ) : (
                      <Pill tone="warn">{t("noReceipt")}</Pill>
                    )
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
