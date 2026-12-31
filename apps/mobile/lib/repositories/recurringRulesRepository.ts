import { and, eq, gte, isNull, lt, or, type SQL } from 'drizzle-orm';

import {
  buildInstalmentProgress,
  canConvertToInstalmentPlan,
  canSplitInstalments,
  INSTALMENT_PAYOFF_NUMBER,
  instalmentAmounts,
  isInstalmentPlan,
  isRegularAmountValid,
  nextPaymentIndex,
  paymentRowsForPlan,
  scheduleOfPlan,
} from '~/features/instalments/lib/instalmentPlan';
import { soloAccountIds } from '~/features/investments/lib/soloInvestments';
import { selfMemberIdFor } from '~/features/sharedLedgers/lib/entryStamp';
import {
  recurringRuleChargesFee,
  transferFeeAccountId,
  transferFeeCreatedAt,
} from '~/features/transactions/lib/transferFee';
import { getDb, getSQLite } from '~/lib/db/client';
import { getActiveLedgerId, inActiveLedger } from '~/lib/db/ledgerScope';
import { accountsTable, recurringRulesTable, transactionsTable } from '~/lib/db/schema';
import type {
  AccountType,
  ProcessedRecurringRule,
  RecurrencePattern,
  RecurringTransactionRule,
  TransactionSentiment,
} from '~/types';
import { buildRateTable, convert } from '~/utils/currency';
import { dayKeyFromIsoLocal, normalizeMoneyAmount } from '~/utils/formatters';
import { newId, nowIso } from '~/utils/id';
// Shared with the screen's forecast so the dates it projects are the dates this
// runner will actually write.
import {
  earlyPaymentDueDay,
  effectiveAnchorDay,
  firstRunOnWeekdays,
  isAfterRecurringEndDate,
  isAnchorDay,
  isSameRunDay,
  nextRunAfter,
  normalizeWeekdays,
  parseWeekdays,
  runDayKeyOf,
  runDayOf,
  storedWeekdaysOf,
  weekdayRunToResume,
} from '~/utils/recurringRules';
import { repairRecurringSchedule } from '~/utils/recurringScheduleRepair';
import { storedDateNow, toStoredDate, toStoredDateOrNull } from '~/utils/transactionDate';

import { accountsRepository } from './accountsRepository';
import { categoriesRepository } from './categoriesRepository';
import { exchangeRatesRepository } from './exchangeRatesRepository';
import { investmentsRepository } from './investmentsRepository';
import { settleInvestmentTransfer, worthAccountIds } from './investmentTransfers';
import { ledgersRepository } from './ledgersRepository';
import { toRecurringRule } from './mappers';
import {
  type CreateTransactionInput,
  locationInputOf,
  type TransactionLocationInput,
  transactionsRepository,
} from './transactionsRepository';

export interface CreateRecurringRuleInput {
  name: string;
  type: 'expense' | 'income' | 'transfer';
  amount: number;
  currency: string;
  accountId?: string | null;
  fromAccountId?: string | null;
  toAccountId?: string | null;
  categoryId?: string | null;
  note?: string | null;
  logoId?: string | null;
  recurrencePattern: Exclude<RecurrencePattern, 'none'>;
  recurrenceInterval?: number;
  /**
   * The days of the week a weekly rule runs on (0 for Sunday). A run date on
   * none of them moves to the first one after it. Left out, it is the run
   * date's own weekday.
   */
  recurrenceWeekdays?: number[] | null;
  nextRunDate: string;
  /**
   * The day of the month a monthly or yearly rule is for, when `nextRunDate`
   * is not on it: a loan paid on the 31st whose first instalment falls on
   * November 30. Left out, it is `nextRunDate`'s own day.
   */
  anchorDay?: number | null;
  endDate?: string | null;
  isActive?: boolean;
  /**
   * Stamps every transfer this rule generates as spending. Loan auto-repayment
   * only; see `utils/spending.ts`.
   */
  countsAsExpense?: boolean;
  countsAsIncome?: boolean;
  /**
   * Shared ledgers: the account the rule's entries belong to (null = the
   * ledger's owner). Left out, a new rule is this phone's account when it is
   * a member of the open ledger.
   */
  memberId?: string | null;
  /** Instalment plans only (see `CreateInstalmentPlanInput`). */
  instalmentCount?: number | null;
  instalmentTotal?: number | null;
  instalmentStartDate?: string | null;
  /**
   * A transfer rule's fee, written beside each run as its own expense row
   * (see `RecurringTransactionRule.feeAmount`). Null amount means none.
   */
  feeAmount?: number | null;
  feeCurrency?: string | null;
  feeSide?: 'from' | 'to' | null;
  feeCategoryId?: string | null;
}

export interface CreateInstalmentPlanInput {
  name: string;
  total: number;
  count: number;
  currency: string;
  accountId: string;
  categoryId: string;
  note?: string | null;
  recurrencePattern: 'monthly' | 'weekly';
  recurrenceInterval: number;
  /** The first payment's date (ISO). Every later one is counted from it. */
  startDate: string;
  /**
   * Each payment as the bank set it, when it differs from the even split;
   * the last payment takes what is left so the plan adds up to `total`.
   */
  regularAmount?: number | null;
  /**
   * What the add form held beyond the plan: kept on the first payment when it
   * is made right away (its date is today or earlier).
   */
  firstPayment?: {
    details?: string | null;
    tags?: string | null;
    receiptUri?: string | null;
    extraReceiptUris?: string[];
    sentiment?: TransactionSentiment;
    reimbursable?: boolean;
  } & Partial<TransactionLocationInput>;
  /**
   * Shared ledgers: whose plan it is (the editor's Belongs to). Left out, the
   * plan is this phone's account when it is a member of the open ledger.
   */
  memberId?: string | null;
}

/** Turning an expense already saved into a plan: the expense is payment 1. */
export interface ConvertToInstalmentPlanInput {
  transactionId: string;
  count: number;
  recurrencePattern: 'monthly' | 'weekly';
  recurrenceInterval: number;
  /** The bank's payment amount, when it differs from the even split. */
  regularAmount?: number | null;
}

export interface CreatedInstalmentPlan {
  ruleId: string;
  /** The first payment, when it was due and made at once. */
  firstPaymentId: string | null;
}

/** The FX context a run is written with, shared by every rule in one pass. */
interface RunContext {
  reporting: string;
  rateTable: ReturnType<typeof buildRateTable>;
  accountCurrencyById: Map<string, string>;
  /** Live accounts only. */
  accountTypeById: Map<string, AccountType>;
}

function buildRunContext(): RunContext {
  // The open ledger's currency, which is the settings row's on the default one.
  const reporting = ledgersRepository.activeReportingCurrency().code;
  const rateTable = buildRateTable(reporting, exchangeRatesRepository.listByBase(reporting));
  const accounts = getDb()
    .select({
      id: accountsTable.id,
      currency: accountsTable.currency,
      type: accountsTable.type,
      deletedAt: accountsTable.deletedAt,
    })
    .from(accountsTable)
    .all();
  const accountCurrencyById = new Map(accounts.map((row) => [row.id, row.currency]));
  // Live accounts only: a fee is never charged to one that is gone.
  const accountTypeById = new Map(
    accounts.filter((row) => !row.deletedAt).map((row) => [row.id, row.type as AccountType]),
  );
  return { reporting, rateTable, accountCurrencyById, accountTypeById };
}

/**
 * The fee expense a transfer rule writes beside its run on `date`, or null
 * when it has none or its paying account cannot carry one (gone, or a loan,
 * whose balance is walked from its repayments). Written in the fee's own
 * currency with the account-currency value frozen when the account's differs,
 * the same as a foreign-currency expense rule.
 */
function transferFeeRunInput(
  rule: RecurringTransactionRule,
  context: RunContext,
  date: string,
  transferId: string,
  note: string,
): CreateTransactionInput | null {
  const amount = normalizeMoneyAmount(rule.feeAmount ?? 0);
  if (!(amount > 0)) return null;
  const accountId = transferFeeAccountId(rule.feeSide === 'to' ? 'to' : 'from', rule);
  // An investment on its own has no cash to pay a fee with.
  const solo = soloAccountIds(investmentsRepository.listHoldings());
  const chargeable = recurringRuleChargesFee(rule, (id) => {
    const type = context.accountTypeById.get(id);
    return type ? { type, solo: solo.has(id) } : undefined;
  });
  if (!chargeable || !accountId || !rule.feeCurrency) return null;
  const { reporting, rateTable } = context;
  const accountCurrency = context.accountCurrencyById.get(accountId) ?? rule.feeCurrency;
  const { value: reportingAmount, rateUsed } = convert(
    amount,
    rule.feeCurrency,
    reporting,
    rateTable,
  );
  return {
    type: 'expense',
    amount,
    currency: rule.feeCurrency,
    reportingCurrency: reporting,
    reportingAmount,
    fxRate: rateUsed ?? (rule.feeCurrency === reporting ? 1 : null),
    accountAmount:
      rule.feeCurrency !== accountCurrency
        ? convert(amount, rule.feeCurrency, accountCurrency, rateTable).value
        : null,
    date,
    accountId,
    fromAccountId: null,
    toAccountId: null,
    categoryId: rule.feeCategoryId,
    note,
    sentiment: 'neutral',
    reimbursable: false,
    feeOfId: transferId,
    createdBy: rule.memberId,
    memberId: rule.memberId,
  };
}

/**
 * A run's fee row is named after its transfer, so every phone that runs the
 * rule writes the same one. `recurringRunRuleId` still reads the rule from it.
 */
export function recurringRunFeeTransactionId(transferRunId: string): string {
  return `${transferRunId}:fee`;
}

/**
 * The expense or income row a rule writes on `date` for `amount`, with the
 * same frozen reporting snapshot and account-currency value the editor would
 * produce, so foreign-currency rules are never counted at face value.
 */
function categorizedRunInput(
  rule: RecurringTransactionRule,
  context: RunContext,
  date: string,
  amount: number,
): CreateTransactionInput {
  const { reporting, rateTable, accountCurrencyById } = context;
  const accountCurrency = (rule.accountId && accountCurrencyById.get(rule.accountId)) || reporting;
  const { value: reportingAmount, rateUsed } = convert(amount, rule.currency, reporting, rateTable);
  return {
    type: rule.type === 'income' ? 'income' : 'expense',
    amount,
    currency: rule.currency,
    reportingCurrency: reporting,
    reportingAmount,
    fxRate: rateUsed ?? (rule.currency === reporting ? 1 : null),
    // Freeze the account-currency value when the rule's currency differs.
    accountAmount:
      rule.currency !== accountCurrency
        ? convert(amount, rule.currency, accountCurrency, rateTable).value
        : null,
    date,
    accountId: rule.accountId,
    categoryId: rule.categoryId,
    note: rule.note,
    // The rule's person, the same on every phone that runs it.
    createdBy: rule.memberId,
    memberId: rule.memberId,
  };
}

/** Whether a run was made, even one deleted since. */
function runExists(id: string): boolean {
  return !!getDb()
    .select({ id: transactionsTable.id })
    .from(transactionsTable)
    .where(eq(transactionsTable.id, id))
    .get();
}

/** Writes a run once: an id that exists (even deleted) is never written again. */
function writeRunOnce(id: string, input: CreateTransactionInput, now?: string): boolean {
  if (runExists(id)) return false;
  // `now` when the caller needs the stamp (a fee is placed under its transfer).
  if (now) transactionsRepository.createWithId(id, input, now);
  else transactionsRepository.createWithId(id, input);
  return true;
}

/**
 * Writes a transfer run's fee once (`now` is when its transfer was written), a
 * millisecond under the transfer in the day (`transferFeeCreatedAt`), as the
 * editor places a one-off fee.
 */
function writeRunFee(transferId: string, input: CreateTransactionInput, now: string) {
  const feeId = recurringRunFeeTransactionId(transferId);
  const exists = getDb()
    .select({ id: transactionsTable.id })
    .from(transactionsTable)
    .where(eq(transactionsTable.id, feeId))
    .get();
  if (exists) return;
  transactionsRepository.createWithId(feeId, input, now, transferFeeCreatedAt(now));
}

/**
 * The id for a payment a plan makes outside its schedule (early, or the
 * payoff). Prefers the scheduled run's own id so the runner skips that date,
 * and falls back to a fresh one if that id was used before and deleted.
 */
function freshRunId(preferred: string): string {
  const taken = getDb()
    .select({ id: transactionsTable.id })
    .from(transactionsTable)
    .where(eq(transactionsTable.id, preferred))
    .get();
  return taken ? `${preferred}:${newId()}` : preferred;
}

function normalizeInterval(value: number | undefined) {
  const parsed = Number(value ?? 1);
  return Number.isFinite(parsed) ? Math.max(1, Math.trunc(parsed)) : 1;
}

/**
 * A rule's run date as stored: the calendar day only (see
 * `utils/transactionDate`). Runs are written on that day without a time, so a
 * time on it would only move when in the day a run falls due.
 */
function ruleDay(date: string): string {
  return runDayKeyOf(date) ?? toStoredDate(date);
}

/** The anchor day a rule starting on `nextRunDate` gets, unless one is given. */
function anchorDayFor(nextRunDate: string, requested: number | null | undefined): number | null {
  if (isAnchorDay(requested)) return requested;
  return runDayOf(nextRunDate)?.day ?? null;
}

/** The day of the month `iso` falls on, in local time. */
function localDayOfMonth(iso: string): number | null {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date.getDate();
}

/** `rr:<ruleId>:<YYYY-MM-DD>`: the run date the id was named after. */
const RUN_ID_DATE = /:(\d{4}-\d{2}-\d{2})$/;

function validateRuleInput(input: CreateRecurringRuleInput) {
  if (input.type === 'transfer') {
    return (
      !!input.fromAccountId && !!input.toAccountId && input.fromAccountId !== input.toAccountId
    );
  }
  return !!input.accountId && !!input.categoryId;
}

/** Turn off the live, active rules matching `condition`. */
function deactivateLiveRules(condition: SQL | undefined) {
  getDb()
    .update(recurringRulesTable)
    .set({ isActive: false, updatedAt: nowIso() })
    .where(
      and(isNull(recurringRulesTable.deletedAt), eq(recurringRulesTable.isActive, true), condition),
    )
    .run();
}

interface InstalmentPlanSchedule {
  count: number;
  /** Each payment, the last one balancing the total. */
  amounts: number[];
  /** Each payment's date, the first being the plan's start. */
  dates: string[];
  recurrenceInterval: number;
}

/**
 * The payments and dates of a new plan, shared by a plan from the add form and
 * one made from a saved expense; null when the plan cannot be made (fewer than
 * two payments, a total under a cent a payment, or a payment amount that
 * leaves nothing for the last).
 */
function instalmentPlanSchedule(input: {
  total: number;
  count: number;
  regularAmount?: number | null;
  startDate: string;
  recurrencePattern: 'monthly' | 'weekly';
  recurrenceInterval: number;
}): InstalmentPlanSchedule | null {
  const count = Math.trunc(input.count);
  if (count < 2 || !canSplitInstalments(input.total, count)) return null;
  if (
    input.regularAmount != null &&
    !isRegularAmountValid(input.total, count, input.regularAmount)
  ) {
    return null;
  }
  const recurrenceInterval = normalizeInterval(input.recurrenceInterval);
  const dates = scheduleOfPlan({
    instalmentCount: count,
    instalmentStartDate: input.startDate,
    nextRunDate: input.startDate,
    recurrencePattern: input.recurrencePattern,
    recurrenceInterval,
  });
  if (dates.length !== count) return null;
  return {
    count,
    amounts: instalmentAmounts(input.total, count, input.regularAmount),
    dates,
    recurrenceInterval,
  };
}

/** A rule's run date as a day, on one of its weekdays when it has several. */
function firstRunOf(
  input: Pick<CreateRecurringRuleInput, 'nextRunDate' | 'recurrencePattern' | 'recurrenceWeekdays'>,
): string {
  const day = ruleDay(input.nextRunDate);
  return firstRunOnWeekdays(
    day,
    parseWeekdays(storedWeekdaysOf(input.recurrencePattern, input.recurrenceWeekdays)),
  );
}

class RecurringRulesRepository {
  list(): RecurringTransactionRule[] {
    const db = getDb();
    return db
      .select()
      .from(recurringRulesTable)
      .where(and(isNull(recurringRulesTable.deletedAt), inActiveLedger(recurringRulesTable)))
      .orderBy(recurringRulesTable.nextRunDate, recurringRulesTable.createdAt)
      .all()
      .map(toRecurringRule);
  }

  create(input: CreateRecurringRuleInput): string | null {
    if (!validateRuleInput(input)) return null;
    const db = getDb();
    const now = nowIso();
    const id = newId();
    const ledgerId = getActiveLedgerId();
    const nextRunDate = firstRunOf(input);
    const recurrenceWeekdays = storedWeekdaysOf(input.recurrencePattern, input.recurrenceWeekdays);
    db.insert(recurringRulesTable)
      .values({
        id,
        ledgerId,
        name: input.name.trim(),
        type: input.type,
        amount: input.amount,
        currency: input.currency,
        accountId: input.accountId ?? null,
        fromAccountId: input.fromAccountId ?? null,
        toAccountId: input.toAccountId ?? null,
        categoryId: input.categoryId ?? null,
        note: input.note ?? null,
        logoId: input.logoId ?? null,
        recurrencePattern: input.recurrencePattern,
        recurrenceInterval: normalizeInterval(input.recurrenceInterval),
        recurrenceWeekdays,
        weekdayNextRun: recurrenceWeekdays ? nextRunDate : null,
        nextRunDate,
        anchorDay: anchorDayFor(nextRunDate, input.anchorDay),
        endDate: toStoredDateOrNull(input.endDate),
        isActive: input.isActive ?? true,
        countsAsExpense: input.countsAsExpense ?? false,
        countsAsIncome: input.countsAsIncome ?? false,
        instalmentCount: input.instalmentCount ?? null,
        instalmentTotal: input.instalmentTotal ?? null,
        instalmentStartDate: input.instalmentStartDate ? ruleDay(input.instalmentStartDate) : null,
        memberId: input.memberId !== undefined ? input.memberId : selfMemberIdFor(ledgerId),
        feeAmount: input.type === 'transfer' ? (input.feeAmount ?? null) : null,
        feeCurrency: input.type === 'transfer' ? (input.feeCurrency ?? null) : null,
        feeSide: input.type === 'transfer' ? (input.feeSide ?? null) : null,
        feeCategoryId: input.type === 'transfer' ? (input.feeCategoryId ?? null) : null,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
      })
      .run();
    return id;
  }

  get(id: string): RecurringTransactionRule | null {
    const row = getDb()
      .select()
      .from(recurringRulesTable)
      .where(
        and(
          eq(recurringRulesTable.id, id),
          inActiveLedger(recurringRulesTable),
          isNull(recurringRulesTable.deletedAt),
        ),
      )
      .get();
    return row ? toRecurringRule(row) : null;
  }

  /**
   * Saves an instalment plan as a recurring rule and, when the first payment
   * is due today or earlier, makes it straight away so it keeps what the add
   * form held (a receipt, the longer note, the mood). The runner makes every
   * other due payment on the next load.
   */
  createInstalmentPlan(
    input: CreateInstalmentPlanInput,
    now: string = storedDateNow(),
  ): CreatedInstalmentPlan | null {
    // Compared as text with stored dates, so in the same form.
    const todayIso = toStoredDate(now);
    if (!input.accountId || !input.categoryId) return null;
    const schedule = instalmentPlanSchedule(input);
    if (!schedule) return null;
    const { amounts, dates } = schedule;
    const firstDate = dates[0] ?? input.startDate;

    // The rule, its first payment and the move to the next one land
    // together: a plan whose first payment failed would have the runner make
    // it later without the receipt, which the asset sweep would then delete.
    let created: CreatedInstalmentPlan | null = null;
    getSQLite().withTransactionSync(() => {
      const ruleId = this.insertInstalmentPlanRule(input, schedule, firstDate);
      if (!ruleId) return;

      let firstPaymentId: string | null = null;
      if (firstDate <= todayIso) {
        const rule = this.get(ruleId);
        if (rule) {
          const id = recurringRunTransactionId(ruleId, firstDate);
          const wrote = writeRunOnce(id, {
            ...categorizedRunInput(rule, buildRunContext(), firstDate, amounts[0] ?? 0),
            details: input.firstPayment?.details ?? null,
            tags: input.firstPayment?.tags ?? null,
            receiptUri: input.firstPayment?.receiptUri ?? null,
            extraReceiptUris: input.firstPayment?.extraReceiptUris ?? [],
            sentiment: input.firstPayment?.sentiment,
            reimbursable: input.firstPayment?.reimbursable ?? false,
            ...locationInputOf(input.firstPayment ?? {}),
            instalmentRuleId: ruleId,
            instalmentNumber: 1,
          });
          if (wrote) firstPaymentId = id;
          this.advanceInstalmentPlan(ruleId, dates[1] ?? null);
        }
      }
      created = { ruleId, firstPaymentId };
    });
    return created;
  }

  /**
   * Turns an expense already saved into an instalment plan of its amount. The
   * row itself becomes payment 1, on its own date, so it keeps its id, receipt,
   * note, mood, albums and Cloud Sync history; only its amount drops to the
   * first payment's. The plan's schedule counts from that day, and the runner
   * makes any later payment already due on the next load, the same as a plan
   * added with a date in the past. Returns the plan's id, or null when the row
   * cannot be converted (see `canConvertToInstalmentPlan`).
   */
  convertTransactionToInstalmentPlan(input: ConvertToInstalmentPlanInput): string | null {
    const transaction = transactionsRepository.getById(input.transactionId);
    if (!transaction || !canConvertToInstalmentPlan(transaction)) return null;
    // Part of it came back: those payments are for the whole purchase.
    if (transactionsRepository.refundsOf(transaction.id).length > 0) return null;
    const { accountId, categoryId } = transaction;
    if (!accountId || !categoryId) return null;
    const total = transaction.amount;
    // The schedule starts on the expense's day, as a plan from the add form
    // does, so each later payment is due from the start of its day (the row
    // keeps its own time). Counted from the expense's time instead, a payment
    // due later today would wait until that hour, after the sheet had said it
    // was added on saving.
    const startDate = dayKeyFromIsoLocal(transaction.date);
    const schedule = instalmentPlanSchedule({ ...input, total, startDate });
    const secondDate = schedule?.dates[1];
    const firstAmount = schedule?.amounts[0];
    if (!schedule || !secondDate || !firstAmount) return null;
    // The frozen reporting and account-currency values shrink with the
    // amount, at the rates the row holds.
    const share = firstAmount / total;
    const scaled = (value: number | null) =>
      value == null ? null : normalizeMoneyAmount(value * share);

    let ruleId: string | null = null;
    getSQLite().withTransactionSync(() => {
      const id = this.insertInstalmentPlanRule(
        {
          name: transaction.note?.trim() || '',
          total,
          currency: transaction.currency,
          accountId,
          categoryId,
          note: transaction.note ?? null,
          recurrencePattern: input.recurrencePattern,
          memberId: transaction.memberId,
        },
        schedule,
        // Payment 1 is made (it is this row), so the plan waits on payment 2.
        secondDate,
      );
      if (!id) return;
      transactionsRepository.update(transaction.id, {
        amount: firstAmount,
        reportingAmount: scaled(transaction.reportingAmount),
        accountAmount: scaled(transaction.accountAmount),
        instalmentRuleId: id,
        instalmentNumber: 1,
      });
      ruleId = id;
    });
    return ruleId;
  }

  /** Inserts a new plan's rule, waiting on `nextRunDate`. */
  private insertInstalmentPlanRule(
    plan: Pick<
      CreateInstalmentPlanInput,
      | 'name'
      | 'total'
      | 'currency'
      | 'accountId'
      | 'categoryId'
      | 'note'
      | 'recurrencePattern'
      | 'memberId'
    >,
    schedule: InstalmentPlanSchedule,
    nextRunDate: string,
  ): string | null {
    const firstDate = schedule.dates[0];
    const lastDate = schedule.dates[schedule.dates.length - 1];
    if (!firstDate || !lastDate) return null;
    return this.create({
      memberId: plan.memberId,
      name: plan.name,
      type: 'expense',
      amount: schedule.amounts[0] ?? 0,
      currency: plan.currency,
      accountId: plan.accountId,
      categoryId: plan.categoryId,
      note: plan.note ?? null,
      recurrencePattern: plan.recurrencePattern,
      recurrenceInterval: schedule.recurrenceInterval,
      nextRunDate,
      // The day of the month the plan is for: its first payment's.
      anchorDay: runDayOf(firstDate)?.day ?? null,
      endDate: lastDate,
      instalmentCount: schedule.count,
      instalmentTotal: plan.total,
      instalmentStartDate: firstDate,
    });
  }

  /** Date the expense today, but claim the same run id the automatic charge would use. */
  payBillEarly(expected: RecurringTransactionRule, now = storedDateNow()): boolean {
    let paid = false;
    getSQLite().withTransactionSync(() => {
      // A sync, ledger switch or second confirmation must never pay a different bill.
      const rule = this.get(expected.id);
      if (
        !rule ||
        rule.updatedAt !== expected.updatedAt ||
        rule.nextRunDate !== expected.nextRunDate ||
        rule.amount !== expected.amount ||
        rule.currency !== expected.currency ||
        rule.accountId !== expected.accountId ||
        rule.categoryId !== expected.categoryId ||
        rule.memberId !== expected.memberId
      ) {
        return;
      }
      const due = earlyPaymentDueDay(rule, dayKeyFromIsoLocal(now));
      if (!due || !rule.accountId || !rule.categoryId) return;
      // The account or category can disappear independently while the alert is open.
      if (
        !accountsRepository.getById(rule.accountId) ||
        categoriesRepository.getById(rule.categoryId)?.type !== 'expense'
      ) {
        return;
      }
      const anchorDay = effectiveAnchorDay(runDayOf(due)!, rule.anchorDay);
      const next = nextRunAfter(
        due,
        rule.recurrencePattern,
        rule.recurrenceInterval,
        anchorDay,
        rule.recurrenceWeekdays,
      );
      if (!next) return;

      const id = recurringRunTransactionId(rule.id, due);
      if (!writeRunOnce(id, categorizedRunInput(rule, buildRunContext(), now, rule.amount))) return;
      this.update(rule.id, {
        nextRunDate: next,
        anchorDay,
        isActive: !isAfterRecurringEndDate(next, rule.endDate),
      });
      paid = true;
    });
    return paid;
  }

  /**
   * Makes the plan's next upcoming payment now, dated `todayIso`. Returns the
   * payment's id, or null when nothing is left to pay.
   */
  payNextInstalment(ruleId: string, todayIso: string = storedDateNow()): string | null {
    const rule = this.get(ruleId);
    if (!rule || !isInstalmentPlan(rule)) return null;
    const progress = buildInstalmentProgress(rule, this.instalmentPayments(rule));
    const next = progress.next;
    if (!next) return null;
    const id = freshRunId(recurringRunTransactionId(rule.id, next.dateIso));
    transactionsRepository.createWithId(id, {
      ...categorizedRunInput(rule, buildRunContext(), todayIso, next.amount),
      instalmentRuleId: rule.id,
      instalmentNumber: next.number,
    });
    const after = progress.entries.find(
      (entry) => entry.status === 'upcoming' && entry.number > next.number,
    );
    this.advanceInstalmentPlan(rule.id, after?.dateIso ?? null);
    return id;
  }

  /**
   * Pays everything still to come in one payment dated `todayIso` and ends the
   * plan. Returns the payment's id, or null when nothing is left to pay.
   */
  payOffInstalmentPlan(ruleId: string, todayIso: string = storedDateNow()): string | null {
    const rule = this.get(ruleId);
    if (!rule || !isInstalmentPlan(rule)) return null;
    const progress = buildInstalmentProgress(rule, this.instalmentPayments(rule));
    if (progress.leftAmount <= 0) return null;
    const id = freshRunId(`rr:${rule.id}:payoff`);
    transactionsRepository.createWithId(id, {
      ...categorizedRunInput(rule, buildRunContext(), todayIso, progress.leftAmount),
      instalmentRuleId: rule.id,
      instalmentNumber: INSTALMENT_PAYOFF_NUMBER,
    });
    this.advanceInstalmentPlan(rule.id, null);
    return id;
  }

  /**
   * Deletes a plan: its upcoming payments go with it (they only exist as the
   * rule). Returns the ids of the payments already made, so a caller that
   * removes those too can do it through the normal transaction delete, which
   * also cleans up what hangs off a row (album joins, receipts, splits).
   *
   * A kept payment that is an expense the user turned into the plan (any id
   * but a run id `rr:<plan>:…`) stops naming it, so it is an ordinary expense
   * again: it can be split, re-typed or turned into a new plan. The plan's own
   * runs keep the link, which is what keeps them from reading as an ordinary
   * rule's runs (`isRecurringRunTransaction`) once the plan is gone.
   */
  deleteInstalmentPlan(ruleId: string): string[] {
    const rule = this.get(ruleId);
    if (!rule) return [];
    const paymentIds = isInstalmentPlan(rule)
      ? this.instalmentPayments(rule)
          .filter((payment) => !payment.deletedAt)
          .map((payment) => payment.id)
      : [];
    getSQLite().withTransactionSync(() => {
      this.softDelete(ruleId);
      paymentIds
        .filter((id) => !id.startsWith('rr:'))
        .forEach((id) =>
          transactionsRepository.update(id, { instalmentRuleId: null, instalmentNumber: null }),
        );
    });
    return paymentIds;
  }

  /** Every row that is a payment of the plan, live or deleted. */
  instalmentPayments(rule: RecurringTransactionRule) {
    const rows = getSQLite().getAllSync<{
      id: string;
      amount: number;
      date: string;
      instalment_rule_id: string | null;
      instalment_number: number | null;
      deleted_at: string | null;
    }>(
      // The run ids `rr:<plan>:…` as a primary-key range (';' sorts right
      // after ':'), so both halves of the OR are served from an index.
      `SELECT id, amount, date, instalment_rule_id, instalment_number, deleted_at
         FROM transactions
        WHERE instalment_rule_id = ? OR (id >= ? AND id < ?)`,
      [rule.id, `rr:${rule.id}:`, `rr:${rule.id};`],
    );
    return paymentRowsForPlan(
      rule,
      rows.map((row) => ({
        id: row.id,
        amount: row.amount,
        date: row.date,
        instalmentRuleId: row.instalment_rule_id,
        instalmentNumber: row.instalment_number,
        deletedAt: row.deleted_at,
      })),
    );
  }

  /** Moves the plan on to its next payment, or ends it when there is none. */
  private advanceInstalmentPlan(ruleId: string, nextDate: string | null) {
    getDb()
      .update(recurringRulesTable)
      .set(
        nextDate
          ? { nextRunDate: nextDate, updatedAt: nowIso() }
          : { isActive: false, updatedAt: nowIso() },
      )
      .where(and(eq(recurringRulesTable.id, ruleId), isNull(recurringRulesTable.deletedAt)))
      .run();
  }

  update(id: string, changes: Partial<CreateRecurringRuleInput>) {
    const db = getDb();
    const { recurrenceWeekdays, ...updates } = this.withWeekdays(id, changes);
    db.update(recurringRulesTable)
      .set({
        ...updates,
        ...(updates.nextRunDate !== undefined ? { nextRunDate: ruleDay(updates.nextRunDate) } : {}),
        ...(recurrenceWeekdays !== undefined
          ? {
              recurrenceWeekdays: recurrenceWeekdays?.join(',') ?? null,
              weekdayNextRun: recurrenceWeekdays ? (updates.nextRunDate ?? null) : null,
            }
          : {}),
        ...(updates.endDate !== undefined ? { endDate: toStoredDateOrNull(updates.endDate) } : {}),
        ...(updates.instalmentStartDate
          ? { instalmentStartDate: ruleDay(updates.instalmentStartDate) }
          : {}),
        anchorDay: this.anchorDayForUpdate(id, updates),
        recurrenceInterval: updates.recurrenceInterval
          ? normalizeInterval(updates.recurrenceInterval)
          : undefined,
        name: updates.name?.trim(),
        updatedAt: nowIso(),
      })
      .where(and(eq(recurringRulesTable.id, id), isNull(recurringRulesTable.deletedAt)))
      .run();
  }

  /**
   * A change to a rule, with what it means for a rule on several weekdays: the
   * change may name only its days or only its next run, and the run has to be
   * on one of the days. A rule that stops being weekly drops them.
   */
  private withWeekdays(
    id: string,
    changes: Partial<CreateRecurringRuleInput>,
  ): Partial<CreateRecurringRuleInput> {
    const { recurrencePattern, recurrenceWeekdays, nextRunDate } = changes;
    if (
      recurrencePattern === undefined &&
      recurrenceWeekdays === undefined &&
      nextRunDate === undefined
    ) {
      return changes;
    }
    const current = this.get(id);
    const pattern = recurrencePattern ?? current?.recurrencePattern;
    const weekdays =
      pattern === 'weekly'
        ? normalizeWeekdays(
            recurrenceWeekdays === undefined ? current?.recurrenceWeekdays : recurrenceWeekdays,
          )
        : null;
    const next = nextRunDate ?? current?.nextRunDate;
    if (!weekdays || !next) return { ...changes, recurrenceWeekdays: null };
    const day = firstRunOnWeekdays(ruleDay(next), weekdays);
    return {
      ...changes,
      recurrenceWeekdays: weekdays,
      nextRunDate: day,
    };
  }

  /**
   * The anchor day an update writes, or undefined to keep the rule's. Every
   * edit sends the date the editor showed, which is the rule's own next run
   * date, so the anchor moves only when that date is changed to another day:
   * otherwise saving a rule on the 31st while it waits on November 30 would
   * re-anchor it to the 30th.
   */
  private anchorDayForUpdate(
    id: string,
    updates: Partial<CreateRecurringRuleInput>,
  ): number | null | undefined {
    if (isAnchorDay(updates.anchorDay)) return updates.anchorDay;
    if (updates.nextRunDate === undefined) return undefined;
    const current = getDb()
      .select({ nextRunDate: recurringRulesTable.nextRunDate })
      .from(recurringRulesTable)
      .where(eq(recurringRulesTable.id, id))
      .get();
    if (current && isSameRunDay(current.nextRunDate, updates.nextRunDate)) return undefined;
    return anchorDayFor(updates.nextRunDate, null);
  }

  /**
   * Give every rule saved before anchor days (migration 077) its anchor, and
   * move its next run date back onto it (see utils/recurringScheduleRepair.ts).
   * AppContext runs it before every `runDueTransactions`, so rules that arrive without one
   * later (a restored older backup, an older phone through Cloud Sync) are
   * repaired too; once a rule has its anchor it is never read here again.
   *
   * `updated_at` is left alone, as migration 076 does: every phone repairs its
   * own copy the same way, and a newer stamp would make Cloud Sync prefer this
   * phone's copy over a newer edit from another.
   */
  repairLegacySchedules() {
    const db = getDb();
    const rules = db
      .select({
        id: recurringRulesTable.id,
        type: recurringRulesTable.type,
        toAccountId: recurringRulesTable.toAccountId,
        recurrencePattern: recurringRulesTable.recurrencePattern,
        recurrenceInterval: recurringRulesTable.recurrenceInterval,
        nextRunDate: recurringRulesTable.nextRunDate,
        createdAt: recurringRulesTable.createdAt,
      })
      .from(recurringRulesTable)
      .where(
        and(
          isNull(recurringRulesTable.deletedAt),
          isNull(recurringRulesTable.anchorDay),
          // An instalment plan keeps its own schedule, counted from its first
          // payment (`instalmentScheduleDates`): nothing here to repair.
          isNull(recurringRulesTable.instalmentCount),
        ),
      )
      .all();

    rules.forEach((rule) => {
      // Every run the rule made, deleted ones included, by the id range its
      // runs are named in (the primary key, so no scan). A run whose date was
      // edited afterwards no longer says where the schedule was.
      const prefix = `rr:${rule.id}:`;
      const runDates = db
        .select({ id: transactionsTable.id, date: transactionsTable.date })
        .from(transactionsTable)
        .where(and(gte(transactionsTable.id, prefix), lt(transactionsTable.id, `rr:${rule.id};`)))
        .all()
        .filter((run) => {
          // Named after the UTC date before migration 077, the run day since.
          const named = RUN_ID_DATE.exec(run.id)?.[1];
          return named === run.date.slice(0, 10) || named === runDayKeyOf(run.date);
        })
        .map((run) => run.date);

      // What the rule's target records about the day it is for: a loan's
      // payment day, or for a goal's auto-save the day it was set up (the
      // goal editor starts it a month on, already shortened to that month).
      let intendedDay: number | null = null;
      if (rule.type === 'transfer' && rule.toAccountId) {
        const target = db
          .select({ type: accountsTable.type, loanPaymentDay: accountsTable.loanPaymentDay })
          .from(accountsTable)
          .where(eq(accountsTable.id, rule.toAccountId))
          .get();
        if (target?.type === 'loan') intendedDay = target.loanPaymentDay ?? null;
        if (target?.type === 'goal') intendedDay = localDayOfMonth(rule.createdAt);
      }

      const repaired = repairRecurringSchedule({
        nextRunDate: rule.nextRunDate,
        recurrencePattern: rule.recurrencePattern as RecurrencePattern,
        recurrenceInterval: rule.recurrenceInterval,
        runDates,
        intendedDay,
      });
      if (!repaired) return;
      db.update(recurringRulesTable)
        .set({ anchorDay: repaired.anchorDay, nextRunDate: repaired.nextRunDate })
        .where(eq(recurringRulesTable.id, rule.id))
        .run();
    });
  }

  softDelete(id: string) {
    const db = getDb();
    const now = nowIso();
    db.update(recurringRulesTable)
      .set({ deletedAt: now, updatedAt: now })
      .where(and(eq(recurringRulesTable.id, id), isNull(recurringRulesTable.deletedAt)))
      .run();
  }

  /**
   * Deactivate every live transfer rule paying into an account. Used when a
   * savings goal is archived so auto-saves stop instead of silently piling
   * into a hidden goal.
   */
  deactivateTransfersInto(accountId: string) {
    deactivateLiveRules(
      and(eq(recurringRulesTable.type, 'transfer'), eq(recurringRulesTable.toAccountId, accountId)),
    );
  }

  /**
   * Deactivate every live rule that posts to or from an account: expenses and
   * income on it, and transfers either way. Used when an everyday account is
   * archived, so a subscription or standing transfer stops instead of piling
   * entries into an account the user can no longer see. Instalment plans keep
   * running: their payments are for a purchase already made, and a paused
   * plan reads as payments skipped.
   */
  deactivateRulesForAccount(accountId: string) {
    deactivateLiveRules(
      and(
        isNull(recurringRulesTable.instalmentCount),
        or(
          eq(recurringRulesTable.accountId, accountId),
          eq(recurringRulesTable.fromAccountId, accountId),
          eq(recurringRulesTable.toAccountId, accountId),
        ),
      ),
    );
  }

  /**
   * `options.feeNote` titles a transfer fee's expense row ("Transfer fee", in the
   * app's language), as the editor titles a one-off fee.
   */
  runDueTransactions(
    asOf: string = storedDateNow(),
    maxRules: number = 10,
    { feeNote = 'Transfer fee' }: { feeNote?: string } = {},
  ): ProcessedRecurringRule[] {
    // Compared as text with stored dates, so in the same form.
    const todayIso = toStoredDate(asOf);
    const db = getDb();
    // Due by its day, read in JS rather than compared as text in SQL: a rule
    // an older version wrote (or synced in) holds an instant (`…Z`), whose
    // text is a different day from the one it stands for. A ledger has few
    // rules, so reading them all is cheap.
    const activeRules = db
      .select()
      .from(recurringRulesTable)
      .where(
        and(
          isNull(recurringRulesTable.deletedAt),
          // Only the open ledger's rules: the transactions they write land in
          // it. Another ledger's rules catch up when that ledger is opened.
          inActiveLedger(recurringRulesTable),
          eq(recurringRulesTable.isActive, true),
        ),
      )
      .all()
      .map(toRecurringRule)
      .map((rule) => ({ ...rule, nextRunDate: ruleDay(rule.nextRunDate) }))
      // Back to the days an app that does not know weekdays stepped over.
      .map((rule) => {
        const resume = weekdayRunToResume(rule, (day) =>
          runExists(recurringRunTransactionId(rule.id, day)),
        );
        return resume ? { ...rule, nextRunDate: resume } : rule;
      });

    const dueRules = activeRules.filter((rule) => rule.nextRunDate <= todayIso);
    // A sync or edit can put a rule back on a prepaid date. Check those ids
    // together so future bills don't each cost a query on every refresh.
    const futureBills = new Map<string, RecurringTransactionRule>();
    for (const rule of activeRules) {
      if (rule.type === 'expense' && !isInstalmentPlan(rule) && rule.nextRunDate > todayIso) {
        futureBills.set(recurringRunTransactionId(rule.id, rule.nextRunDate), rule);
      }
    }
    if (futureBills.size) {
      const paid = getSQLite().getAllSync<{ id: string }>(
        'SELECT id FROM transactions WHERE id IN (SELECT value FROM json_each(?))',
        [JSON.stringify([...futureBills.keys()])],
      );
      for (const { id } of paid) dueRules.push(futureBills.get(id)!);
    }
    dueRules.sort((a, b) =>
      a.nextRunDate < b.nextRunDate ? -1 : a.nextRunDate > b.nextRunDate ? 1 : 0,
    );

    // Each rule catches up on all its days at once. What goes into an investment
    // is there first, then between two, then what comes out: a withdrawal only
    // takes what there was on its own day, but has to find it.
    if (dueRules.filter(({ type }) => type === 'transfer').length > 1) {
      const worth = worthAccountIds();
      const rank = ({ fromAccountId, toAccountId }: RecurringTransactionRule) =>
        !worth.has(fromAccountId ?? '') ? 0 : worth.has(toAccountId ?? '') ? 1 : 2;
      dueRules.sort((a, b) => rank(a) - rank(b));
    }

    // Cut last, so that a deposit is never left for later than what it pays for.
    dueRules.splice(maxRules);
    if (dueRules.length === 0) return [];

    // Build the FX context so generated transactions carry the same frozen
    // reporting snapshot / account-currency value / cross-currency to-amount
    // that the editor would produce — otherwise foreign-currency rules would
    // be counted at face value in main-currency totals.
    const context = buildRunContext();
    const { reporting, rateTable, accountCurrencyById } = context;

    const processed: ProcessedRecurringRule[] = [];

    dueRules.forEach((rule) => {
      if (isInstalmentPlan(rule)) {
        // One notice per plan, like an ordinary rule's catch-up, at the
        // amount of the latest payment made (the last carries the leftover
        // cents, so it can differ from the rule's).
        const made = this.runInstalmentPlan(rule, todayIso, context);
        const latest = made[made.length - 1];
        if (latest !== undefined) {
          processed.push({
            name: rule.name,
            type: rule.type,
            amount: latest,
            currency: rule.currency,
          });
        }
        return;
      }
      // One id per rule and run date: two phones that both run a due rule
      // (Cloud Sync) make the same row instead of two, and a run that already
      // happened (even if since deleted) is never made again.
      let made = 0;
      const createRun = (input: CreateTransactionInput, now?: string): boolean => {
        // The rule's person, the same on every phone that runs it.
        const created = writeRunOnce(
          recurringRunTransactionId(rule.id, input.date),
          { ...input, createdBy: rule.memberId, memberId: rule.memberId },
          now,
        );
        if (created) made += 1;
        return created;
      };
      let cursor = rule.nextRunDate;
      // The day of the month this run keeps; a stored anchor the run date has
      // moved off (an older phone moved it) gives way to the run date's day.
      const start = runDayOf(cursor);
      const anchorDay = start ? effectiveAnchorDay(start, rule.anchorDay) : rule.anchorDay;
      let guard = 0;
      while (guard < 500) {
        if (cursor > todayIso) {
          // Walk past prepaid dates, without writing a future transaction.
          if (rule.type !== 'expense' || !runExists(recurringRunTransactionId(rule.id, cursor))) {
            break;
          }
        } else if (!isAfterRecurringEndDate(cursor, rule.endDate)) {
          if (rule.type === 'transfer') {
            if (rule.fromAccountId && rule.toAccountId && rule.fromAccountId !== rule.toAccountId) {
              const toCurrency = accountCurrencyById.get(rule.toAccountId) ?? rule.currency;
              const crossCurrency = toCurrency !== rule.currency;
              // A counted transfer (loan auto-repayment) is read by the spending
              // totals, which all read the frozen reporting figure — so it gets
              // the same snapshot an expense would, and carries the rule's
              // category so it lands in the breakdown and depletes a budget line.
              // An ordinary transfer keeps the nulls it has always had.
              const counted = rule.countsAsExpense || rule.countsAsIncome;
              const snapshot = counted
                ? convert(rule.amount, rule.currency, reporting, rateTable)
                : null;
              const input: CreateTransactionInput = {
                type: 'transfer',
                amount: rule.amount,
                currency: rule.currency,
                reportingCurrency: counted ? reporting : null,
                reportingAmount: snapshot ? snapshot.value : null,
                fxRate: snapshot
                  ? (snapshot.rateUsed ?? (rule.currency === reporting ? 1 : null))
                  : null,
                // Credit the destination in its own currency for cross-currency rules.
                toAmount: crossCurrency
                  ? convert(rule.amount, rule.currency, toCurrency, rateTable).value
                  : null,
                date: cursor,
                fromAccountId: rule.fromAccountId,
                toAccountId: rule.toAccountId,
                categoryId: counted ? rule.categoryId : null,
                note: rule.note,
                countsAsExpense: rule.countsAsExpense,
                countsAsIncome: rule.countsAsIncome,
              };
              const transferId = recurringRunTransactionId(rule.id, cursor);
              const fee = transferFeeRunInput(rule, context, cursor, transferId, feeNote);
              const now = nowIso();
              // The transfer, its fee and what it adds to an investment land
              // together: a fee is only written beside a transfer this pass
              // wrote (a run made before, maybe deleted since, already had its
              // fee or none), so a transfer saved without it would never get one.
              getSQLite().withTransactionSync(() => {
                if (!createRun(input, fee ? now : undefined)) return;
                if (fee) writeRunFee(transferId, fee, now);
                settleInvestmentTransfer(transferId, true);
              });
            }
          } else if (rule.accountId && rule.categoryId) {
            createRun(categorizedRunInput(rule, context, cursor, rule.amount));
          }
        }
        const next = nextRunAfter(
          cursor,
          rule.recurrencePattern,
          rule.recurrenceInterval,
          anchorDay,
          rule.recurrenceWeekdays,
        );
        if (!next) break;
        cursor = next;
        guard += 1;
      }

      const shouldDeactivate = isAfterRecurringEndDate(cursor, rule.endDate);
      db.update(recurringRulesTable)
        .set({
          nextRunDate: cursor,
          ...(rule.recurrenceWeekdays ? { weekdayNextRun: cursor } : {}),
          // A rule still without one waits for `repairLegacySchedules`, which
          // can only read its history while the anchor is missing.
          ...(rule.anchorDay != null ? { anchorDay } : {}),
          isActive: shouldDeactivate ? false : rule.isActive,
          updatedAt: nowIso(),
        })
        .where(and(eq(recurringRulesTable.id, rule.id), isNull(recurringRulesTable.deletedAt)))
        .run();

      // Gone back over runs that were all made already: there is nothing to tell.
      if (made === 0) return;
      processed.push({
        name: rule.name,
        type: rule.type,
        amount: rule.amount,
        currency: rule.currency,
      });
    });

    return processed;
  }

  /**
   * Makes every payment of a plan that has fallen due since it last ran, on
   * the plan's own dates (counted from the first payment, so they never drift
   * after a short month), each with its own amount (the last one takes the
   * leftover cents) and numbered. Returns the amount of each payment it made.
   */
  private runInstalmentPlan(
    rule: RecurringTransactionRule & { instalmentCount: number },
    todayIso: string,
    context: RunContext,
  ): number[] {
    // Nowhere to post (its account or category is gone): move past what is
    // due without writing, as an ordinary rule does, so the plan is not
    // picked up again on every load.
    const canPost = !!rule.accountId && !!rule.categoryId;
    const dates = scheduleOfPlan(rule);
    const payments = this.instalmentPayments(rule);
    // Paid off (on another phone, whose ending of the plan a later sync of
    // the rule undid): nothing more to make.
    if (
      payments.some(
        (payment) => !payment.deletedAt && payment.instalmentNumber === INSTALMENT_PAYOFF_NUMBER,
      )
    ) {
      this.advanceInstalmentPlan(rule.id, null);
      return [];
    }
    // A number with a row, live or deleted, was made already: by this phone,
    // or by one in another time zone or on an older version whose run id for
    // it differs, so the run id alone would not stop a second charge.
    const madeNumbers = new Set(payments.map((payment) => payment.instalmentNumber));
    const progress = buildInstalmentProgress(rule, payments);
    // Which payment the plan is on, found the same way as its progress.
    const nextIndex = nextPaymentIndex(rule.nextRunDate, dates);
    const made: number[] = [];
    let next: string | null = null;
    dates.forEach((date, index) => {
      if (next || index < nextIndex) return;
      if (date > todayIso) {
        next = date;
        return;
      }
      if (!canPost || madeNumbers.has(index + 1)) return;
      // As the plan's progress has it: the regular amount, the last one
      // balancing the total against what was actually paid.
      const amount = progress.entries[index]?.amount ?? rule.amount;
      const wrote = writeRunOnce(recurringRunTransactionId(rule.id, date), {
        ...categorizedRunInput(rule, context, date, amount),
        instalmentRuleId: rule.id,
        instalmentNumber: index + 1,
      });
      if (wrote) made.push(amount);
    });
    this.advanceInstalmentPlan(rule.id, next);
    return made;
  }
}

/**
 * The transaction a recurring rule makes on one run date, named after the
 * run's calendar day. Run dates are local midnight, a different instant in
 * each time zone, so the day (not the stored instant's UTC date) is what two
 * phones sharing a ledger in different zones agree on. Runs made before
 * migration 077 were named after the UTC date, which is the same day for a
 * bare day key and the day before for a local midnight east of UTC.
 */
export function recurringRunTransactionId(ruleId: string, date: string): string {
  return `rr:${ruleId}:${runDayKeyOf(date) ?? date.slice(0, 10)}`;
}

export const recurringRulesRepository = new RecurringRulesRepository();
