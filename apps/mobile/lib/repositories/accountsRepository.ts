import { and, eq, isNull, or, sql } from 'drizzle-orm';

import { earnsInterest, rateOn } from '~/features/investments/lib/interestLines';
import { holdingPosition, leavingWith } from '~/features/investments/lib/investmentMath';
import {
  accrueReducingBalance,
  loanAccrualRatePercent,
  loanAccruesInterest,
  loanLedgerAnchor,
  type LoanLedgerMovement,
  loanRateChangesOf,
  type ReducingBalanceLedger,
} from '~/features/loans/lib/loanMath';
import { getDb, getSQLite } from '~/lib/db/client';
import { getActiveLedgerId, inActiveLedger } from '~/lib/db/ledgerScope';
import { accountsTable, recurringRulesTable, transactionsTable } from '~/lib/db/schema';
import { I18n } from '~/lib/i18n';
import type {
  Account,
  AccountBalance,
  InvestmentEntry,
  LoanInterestModel,
  LoanRateChange,
} from '~/types';
import { computeAccountBalance } from '~/utils/accountBalances';
import { dayKeyFromDateLocal, normalizeMoneyAmount } from '~/utils/formatters';
import { newId, nowIso } from '~/utils/id';

import {
  type InvestmentHoldingInput,
  type InvestmentOpening,
  investmentsRepository,
} from './investmentsRepository';
import { serializeLoanRateChanges, toAccount } from './mappers';
import { forgetLostTradeTransfers } from './tradeTransfers';

interface CreateAccountInput {
  name: string;
  note?: string | null;
  sortOrder?: number;
  type: Account['type'];
  accountGroup?: string | null;
  logoId?: string | null;
  cardDesign?: string | null;
  creditStatementDay?: number | null;
  creditDueDay?: number | null;
  creditDueDaysAfterStatement?: number | null;
  currency: string;
  startingBalance: number;
  includeInTotals: boolean;
  goalTargetAmount?: number | null;
  goalTargetDate?: string | null;
  goalEmoji?: string | null;
  goalCoverUri?: string | null;
  goalAchievedAt?: string | null;
  goalArchivedAt?: string | null;
  loanInterestModel?: LoanInterestModel | null;
  loanOriginalPrincipal?: number | null;
  loanMonthlyPayment?: number | null;
  loanPaymentDay?: number | null;
  loanInterestRate?: number | null;
  loanTermMonths?: number | null;
  loanTotalRepayable?: number | null;
  loanStartDate?: string | null;
  loanLedgerAnchorDate?: string | null;
  loanRateChanges?: LoanRateChange[] | null;
  loanPaidOffAt?: string | null;
  loanArchivedAt?: string | null;
  loanCountAsExpense?: boolean | null;
  loanPaymentCategoryId?: string | null;
  archivedAt?: string | null;
  deletedAt?: string | null;
}

/** The live rules that pay into or out of an account; an instalment plan is kept going. */
const rulesOf = (accountId: string) =>
  and(
    isNull(recurringRulesTable.deletedAt),
    isNull(recurringRulesTable.instalmentCount),
    or(
      eq(recurringRulesTable.accountId, accountId),
      eq(recurringRulesTable.fromAccountId, accountId),
      eq(recurringRulesTable.toAccountId, accountId),
    ),
  );

class AccountsRepository {
  list(): Account[] {
    const db = getDb();
    return db
      .select()
      .from(accountsTable)
      .where(and(isNull(accountsTable.deletedAt), inActiveLedger(accountsTable)))
      .orderBy(accountsTable.sortOrder, accountsTable.name)
      .all()
      .map(toAccount);
  }

  /**
   * Every account's currency by id, in any ledger, deleted ones too: read from
   * the database, for work that runs before the app's own list has caught up
   * with what a sync brought.
   */
  currencies(): Map<string, string> {
    return new Map(
      getSQLite()
        .getAllSync<{ id: string; currency: string }>('SELECT id, currency FROM accounts')
        .map((row) => [row.id, row.currency]),
    );
  }

  getById(id: string): Account | null {
    const db = getDb();
    const row = db
      .select()
      .from(accountsTable)
      .where(
        and(
          eq(accountsTable.id, id),
          isNull(accountsTable.deletedAt),
          inActiveLedger(accountsTable),
        ),
      )
      .get();
    return row ? toAccount(row) : null;
  }

  create(input: CreateAccountInput): string {
    const db = getDb();
    const id = newId();
    const now = nowIso();
    const maxSort = db
      .select({ maxSort: sql<number>`coalesce(max(${accountsTable.sortOrder}), -1)` })
      .from(accountsTable)
      .where(and(isNull(accountsTable.deletedAt), inActiveLedger(accountsTable)))
      .get();
    const nextSortOrder = input.sortOrder ?? (maxSort?.maxSort ?? -1) + 1;
    // The rate changes are a domain array; the row holds them as JSON.
    const { loanRateChanges, ...columns } = input;

    db.insert(accountsTable)
      .values({
        id,
        ...columns,
        ledgerId: getActiveLedgerId(),
        loanLedgerAnchorDate: input.loanLedgerAnchorDate ?? null,
        loanRateChangesJson: serializeLoanRateChanges(loanRateChanges),
        sortOrder: nextSortOrder,
        note: input.note ?? null,
        accountGroup: input.accountGroup ?? null,
        cardDesign: input.cardDesign ?? null,
        creditStatementDay: input.creditStatementDay ?? null,
        creditDueDay: input.creditDueDay ?? null,
        creditDueDaysAfterStatement: input.creditDueDaysAfterStatement ?? null,
        goalTargetAmount: input.goalTargetAmount ?? null,
        goalTargetDate: input.goalTargetDate ?? null,
        goalEmoji: input.goalEmoji ?? null,
        goalCoverUri: input.goalCoverUri ?? null,
        goalAchievedAt: input.goalAchievedAt ?? null,
        goalArchivedAt: input.goalArchivedAt ?? null,
        loanInterestModel: input.loanInterestModel ?? null,
        loanOriginalPrincipal: input.loanOriginalPrincipal ?? null,
        loanMonthlyPayment: input.loanMonthlyPayment ?? null,
        loanPaymentDay: input.loanPaymentDay ?? null,
        loanInterestRate: input.loanInterestRate ?? null,
        loanTermMonths: input.loanTermMonths ?? null,
        loanTotalRepayable: input.loanTotalRepayable ?? null,
        loanStartDate: input.loanStartDate ?? null,
        loanPaidOffAt: input.loanPaidOffAt ?? null,
        loanArchivedAt: input.loanArchivedAt ?? null,
        loanCountAsExpense: input.loanCountAsExpense ?? null,
        loanPaymentCategoryId: input.loanPaymentCategoryId ?? null,
        archivedAt: input.archivedAt ?? null,
        createdAt: now,
        updatedAt: now,
        deletedAt: input.deletedAt ?? null,
      })
      .run();

    return id;
  }

  /**
   * Adds an investment that is an account of its own, with nothing else in it.
   * `opening` is told the account, for the transfer that pays for it. The logo
   * is kept on the account alone, so replacing an upload leaves no second use.
   */
  createSoloInvestment(
    account: CreateAccountInput,
    holding: Omit<InvestmentHoldingInput, 'accountId'>,
    opening: (accountId: string) => InvestmentOpening,
  ): string {
    let holdingId = '';
    getSQLite().withTransactionSync(() => {
      const accountId = this.create(account);
      holdingId = investmentsRepository.insertHolding(
        { ...holding, logoId: null, accountId },
        true,
        opening(accountId),
      );
    });
    return holdingId;
  }

  /**
   * Takes units from one holding to another, with what they cost and had paid
   * out: into a holding already there, a new one in an account, or an account
   * made for them. A single investment left with nothing (`emptied`), cash
   * included, is archived, and money added by itself goes on where everything went. `price` is what a unit is worth, when the other side needs it.
   */
  moveInvestment(
    from: { holdingId: string; quantity: number; date: string; emptied?: string },
    into:
      | { holdingId: string; price: number | null }
      | {
          account: string | CreateAccountInput;
          holding: Omit<InvestmentHoldingInput, 'accountId'>;
          price: number | null;
        },
  ) {
    getSQLite().withTransactionSync(() => {
      const holdings = investmentsRepository.listHoldings();
      const source = holdings.find((holding) => holding.id === from.holdingId);
      // Either side can be gone since the form opened, deleted on another phone.
      const found =
        'holdingId' in into
          ? holdings.some((holding) => holding.id === into.holdingId)
          : typeof into.account !== 'string' || this.getById(into.account) !== null;
      const history = source ? investmentsRepository.historyOf(source) : [];
      const along = source && leavingWith(source, history, from.quantity);
      if (!source || !along || !found) throw new Error(I18n.t('errors.generic_operation_failed'));

      const recordedAt = nowIso();
      const { date, quantity } = from;
      const moveId = newId();
      const line = {
        type: 'move' as const,
        date,
        price: along.cost,
        moveId,
        moveIncome: along.income,
      };
      investmentsRepository.insertEntry(
        from.holdingId,
        { ...line, quantity: -quantity },
        recordedAt,
      );
      let reached: string;
      if ('holdingId' in into) {
        reached = into.holdingId;
        investmentsRepository.insertEntry(into.holdingId, { ...line, quantity }, recordedAt);
        if (into.price !== null) {
          const price = { type: 'price' as const, date, price: into.price, moveId };
          investmentsRepository.insertEntry(into.holdingId, price, recordedAt);
        }
      } else {
        const solo = typeof into.account !== 'string';
        reached = investmentsRepository.insertHolding(
          {
            ...into.holding,
            ...(solo ? { logoId: null } : {}),
            accountId: typeof into.account === 'string' ? into.account : this.create(into.account),
          },
          solo,
          {
            trade: { ...line, quantity, fee: 0, cashAmount: null, transfer: null },
            price: into.price,
            priceDate: date,
            recordedAt,
          },
        );
      }
      const left = holdingPosition(source, investmentsRepository.historyOf(source)).quantity;
      if (!('holdingId' in into) && earnsInterest(source)) {
        // It goes on earning at the rate it did, with what it had not been paid yet.
        const rate = { type: 'rate' as const, date, price: rateOn(history, date), moveId };
        investmentsRepository.insertEntry(reached, rate, recordedAt);
      }
      investmentsRepository.settleMoves([source.id], recordedAt);
      if (source.contribution && left <= 0) {
        if (holdings.find(({ id }) => id === reached)?.contribution) {
          throw new Error(I18n.t('investments.both_repeat'));
        }
        investmentsRepository.setContribution(source.id, null, {
          id: source.contribution.id,
          moveId,
        });
        investmentsRepository.setContribution(reached, source.contribution);
      }
      const emptied = from.emptied ? this.getById(from.emptied) : null;
      if (emptied) {
        // Cash left in it would go out of sight with it.
        const [{ balance = 0 } = {}] = this.getBalances([emptied]);
        const cash = balance + investmentsRepository.cashDelta(emptied.id);
        if (normalizeMoneyAmount(cash) === 0) {
          this.update(emptied.id, { archivedAt: recordedAt });
          // As with any archived account, what repeats to or from it pauses, or
          // it would go on out of sight. Stamped as the move, for its undo.
          getDb()
            .update(recurringRulesTable)
            .set({ isActive: false, updatedAt: recordedAt })
            .where(and(eq(recurringRulesTable.isActive, true), rulesOf(emptied.id)))
            .run();
        }
      }
    });
  }

  /**
   * Takes a move back: everything it wrote goes, a holding that only it brought
   * units to goes with it, and a single investment it emptied is back in use,
   * with the money that was added to it by itself and the rules the move paused.
   */
  undoInvestmentMove(moveId: string) {
    const undo = () => {
      const now = nowIso();
      const sqlite = getSQLite();
      const lines = investmentsRepository.moveLines(moveId);
      this.returnContribution(moveId, lines);
      for (const line of lines) investmentsRepository.updateEntry(line.id, { deletedAt: now }, now);
      for (const line of lines) {
        if (line.type !== 'move') continue;
        const holding = sqlite.getFirstSync<{ account_id: string; solo: number; lines: number }>(
          `SELECT account_id, solo, (
             SELECT COUNT(*) FROM investment_entries AS entry
             WHERE entry.holding_id = holding.id AND entry.deleted_at IS NULL
               AND entry.type NOT IN ('price', 'split', 'rate')
           ) AS lines
           FROM investment_holdings AS holding WHERE holding.id = ?`,
          [line.holdingId],
        );
        if (!holding) continue;
        if (line.quantity < 0) {
          // Only what the move itself put away: the two were stamped together.
          sqlite.runSync(
            `UPDATE accounts SET archived_at = NULL, updated_at = ? WHERE id = ? AND archived_at = ?`,
            [now, holding.account_id, line.createdAt],
          );
          getDb()
            .update(recurringRulesTable)
            .set({ isActive: true, updatedAt: now })
            .where(
              and(
                eq(recurringRulesTable.isActive, false),
                eq(recurringRulesTable.updatedAt, line.createdAt),
                rulesOf(holding.account_id),
              ),
            )
            .run();
        } else if (holding.lines === 0) {
          if (holding.solo) this.softDelete(holding.account_id);
          else investmentsRepository.retireHolding(line.holdingId, now);
          continue;
        }
        investmentsRepository.settleMoves([line.holdingId], now);
      }
    };
    getSQLite().withTransactionSync(() => investmentsRepository.refuseShortfalls(undo));
  }

  /** Gives a contribution back to the holding it left with this move, unless another took its place. */
  private returnContribution(moveId: string, lines: readonly InvestmentEntry[]) {
    const left = getSQLite().getFirstSync<{ id: string; contribution: string | null }>(
      `SELECT id, repeat_id AS contribution FROM investment_holdings
       WHERE repeat_move_id = ? AND repeat_amount IS NULL AND deleted_at IS NULL AND ledger_id = ?`,
      [moveId, getActiveLedgerId()],
    );
    const reached = investmentsRepository
      .listHoldings()
      .find(({ id }) =>
        lines.some((line) => line.type === 'move' && line.quantity > 0 && line.holdingId === id),
      );
    if (!left || !reached?.contribution) return;
    // Null in one moved before its name was kept.
    if (left.contribution !== null && left.contribution !== reached.contribution.id) return;
    investmentsRepository.setContribution(left.id, reached.contribution);
    investmentsRepository.setContribution(reached.id, null);
  }

  update(id: string, input: Partial<CreateAccountInput>) {
    const db = getDb();
    const { loanRateChanges, ...columns } = input;
    db.update(accountsTable)
      .set({
        ...columns,
        // Only when the caller spoke to it: an update that says nothing about
        // the rate changes must not wipe the ones the loan has.
        ...(loanRateChanges !== undefined
          ? { loanRateChangesJson: serializeLoanRateChanges(loanRateChanges) }
          : {}),
        updatedAt: nowIso(),
      })
      .where(and(eq(accountsTable.id, id), isNull(accountsTable.deletedAt)))
      .run();
  }

  reorder(ids: string[]) {
    if (ids.length === 0) return;

    const sqlite = getSQLite();
    const db = getDb();
    const now = nowIso();

    sqlite.execSync('BEGIN');
    try {
      ids.forEach((id, index) => {
        db.update(accountsTable)
          .set({ sortOrder: index, updatedAt: now })
          .where(and(eq(accountsTable.id, id), isNull(accountsTable.deletedAt)))
          .run();
      });
      sqlite.execSync('COMMIT');
    } catch (error) {
      sqlite.execSync('ROLLBACK');
      throw error;
    }
  }

  softDelete(id: string) {
    const db = getDb();
    const now = nowIso();

    db.update(accountsTable)
      .set({ deletedAt: now, updatedAt: now })
      .where(and(eq(accountsTable.id, id), isNull(accountsTable.deletedAt)))
      .run();
    investmentsRepository.softDeleteByAccountId(id);
    investmentsRepository.stopContributionsFrom(id);

    // A live transfer to or from this account takes its fee with it, even
    // when the fee was charged to the transfer's other account
    // (`features/transactions/lib/transferFee.ts`). Done first, while those
    // transfers are still live: a fee whose transfer went earlier stays the
    // plain expense it became.
    db.update(transactionsTable)
      .set({ deletedAt: now, updatedAt: now })
      .where(
        and(
          isNull(transactionsTable.deletedAt),
          sql`${transactionsTable.feeOfId} IN (SELECT ${transactionsTable.id} FROM ${transactionsTable} WHERE ${transactionsTable.deletedAt} IS NULL AND (${transactionsTable.fromAccountId} = ${id} OR ${transactionsTable.toAccountId} = ${id}))`,
        ),
      )
      .run();

    db.update(transactionsTable)
      .set({ deletedAt: now, updatedAt: now })
      .where(
        and(
          isNull(transactionsTable.deletedAt),
          or(
            eq(transactionsTable.accountId, id),
            eq(transactionsTable.fromAccountId, id),
            eq(transactionsTable.toAccountId, id),
          ),
        ),
      )
      .run();

    forgetLostTradeTransfers(now);

    db.update(recurringRulesTable)
      .set({ deletedAt: now, updatedAt: now })
      .where(
        and(
          isNull(recurringRulesTable.deletedAt),
          or(
            eq(recurringRulesTable.accountId, id),
            eq(recurringRulesTable.fromAccountId, id),
            eq(recurringRulesTable.toAccountId, id),
          ),
        ),
      )
      .run();
  }

  /** `accounts` is the open ledger's accounts when the caller has just read them. */
  getBalances(accounts: Account[] = this.list()): AccountBalance[] {
    if (accounts.length === 0) return [];

    // Totals for the open ledger's accounts only, so a small ledger stays fast
    // beside a large one. One round trip, three index-only passes: balances
    // recompute on every transaction change, and the JS-bridge round trips
    // dominate. Each pass is answered from a covering index (migration 099)
    // without reading the table's rows; income, expense and adjustments share
    // one pass over the account index, grouped by type.
    const rows = getSQLite().getAllSync<{
      bucket: 'income' | 'expense' | 'transfer_in' | 'transfer_out' | 'adjustment';
      accountId: string | null;
      total: number | null;
    }>(
      `
      WITH open_accounts(id) AS (SELECT value FROM json_each(?))
      SELECT CASE type WHEN 'balance_adjustment' THEN 'adjustment' ELSE type END AS bucket,
          account_id AS accountId, SUM(COALESCE(account_amount, amount)) AS total
        FROM transactions
        WHERE deleted_at IS NULL AND account_id IN open_accounts
          AND type IN ('income', 'expense', 'balance_adjustment')
        GROUP BY account_id, type
      UNION ALL
      SELECT 'transfer_in', to_account_id, SUM(COALESCE(to_amount, amount))
        FROM transactions
        WHERE deleted_at IS NULL AND type = 'transfer' AND to_account_id IN open_accounts
        GROUP BY to_account_id
      UNION ALL
      SELECT 'transfer_out', from_account_id, SUM(amount)
        FROM transactions
        WHERE deleted_at IS NULL AND type = 'transfer' AND from_account_id IN open_accounts
        GROUP BY from_account_id
    `,
      [JSON.stringify(accounts.map((account) => account.id))],
    );

    const incomeMap = new Map<string, number>();
    const expenseMap = new Map<string, number>();
    const transfersInMap = new Map<string, number>();
    const transfersOutMap = new Map<string, number>();
    const balanceAdjustmentsByAccount = new Map<string, number>();

    for (const row of rows) {
      if (!row.accountId) continue;
      const total = Number(row.total) || 0;
      switch (row.bucket) {
        case 'income':
          incomeMap.set(row.accountId, total);
          break;
        case 'expense':
          expenseMap.set(row.accountId, total);
          break;
        case 'transfer_in':
          transfersInMap.set(row.accountId, total);
          break;
        case 'transfer_out':
          transfersOutMap.set(row.accountId, total);
          break;
        case 'adjustment':
          balanceAdjustmentsByAccount.set(row.accountId, total);
          break;
      }
    }

    const accruingLoans = accounts.filter(
      (account) => account.type === 'loan' && loanAccruesInterest(account),
    );
    const interestLedgers = this.interestLedgers(accruingLoans);

    return accounts.map((account) => {
      const income = incomeMap.get(account.id) ?? 0;
      const expense = expenseMap.get(account.id) ?? 0;
      const transfersIn = transfersInMap.get(account.id) ?? 0;
      const transfersOut = transfersOutMap.get(account.id) ?? 0;
      const adjustments = balanceAdjustmentsByAccount.get(account.id) ?? 0;
      const balance = computeAccountBalance({
        type: account.type,
        startingBalance: account.startingBalance,
        income,
        expense,
        transfersIn,
        transfersOut,
        adjustments,
      });

      // A loan's debt is not the sum of its rows: the lender adds interest to
      // it every month, and the instalment only retires what is left after
      // that. The walk replaces the plain balance with the ledger one, here
      // rather than at any display site, so net worth, the account cards, the
      // widgets and the payoff stamp all read the same debt.
      const ledger = interestLedgers.get(account.id);

      return {
        accountId: account.id,
        balance: ledger ? ledger.balance : balance,
        income,
        expense,
        transfersIn,
        transfersOut,
        currency: account.currency,
        // Conversion to the reporting currency is applied by AppContext, which
        // holds the in-memory rate table.
        convertedBalance: null,
      };
    });
  }

  /**
   * Walks each interest-bearing loan's dated movements forward through its
   * monthly interest rests, flat and reducing balance alike (see
   * `accrueReducingBalance` for why a flat contract is walked too).
   *
   * Interest is derived rather than posted as rows of its own. Nothing is
   * written, so correcting, backdating or deleting a repayment years later
   * re-derives the right debt instead of leaving a trail of stale charges to
   * reconcile, and a borrower never finds transactions in their history they
   * did not make.
   *
   * The opening balance is dated at the day it describes (`loanLedgerAnchor`):
   * the last instalment already paid for a loan set up from its contract, or
   * the day the account was created for one saved before that was recorded. A
   * loan entered half-way through its life therefore starts accruing from
   * there, on the balance its owner gave, rather than replaying years of
   * interest it has already been charged.
   */
  private interestLedgers(loans: Account[]): Map<string, ReducingBalanceLedger> {
    const ledgers = new Map<string, ReducingBalanceLedger>();
    if (loans.length === 0) return ledgers;

    const todayIso = dayKeyFromDateLocal(new Date());
    const placeholders = loans.map(() => '?').join(', ');
    const ids = loans.map((loan) => loan.id);
    // Signed against the debt, matching computeAccountBalance's liability
    // branch: spending on the loan and transfers out draw it down further,
    // income and transfers in pay it off, adjustments carry their own sign.
    const rows = getSQLite().getAllSync<{
      accountId: string;
      date: string;
      delta: number | null;
    }>(
      `SELECT to_account_id AS accountId, date, -SUM(COALESCE(to_amount, amount)) AS delta
         FROM transactions
         WHERE deleted_at IS NULL AND type = 'transfer' AND to_account_id IN (${placeholders})
         GROUP BY to_account_id, date
       UNION ALL
       SELECT from_account_id AS accountId, date, SUM(amount) AS delta
         FROM transactions
         WHERE deleted_at IS NULL AND type = 'transfer' AND from_account_id IN (${placeholders})
         GROUP BY from_account_id, date
       UNION ALL
       SELECT account_id AS accountId, date, SUM(COALESCE(account_amount, amount)) AS delta
         FROM transactions
         WHERE deleted_at IS NULL AND type = 'expense' AND account_id IN (${placeholders})
         GROUP BY account_id, date
       UNION ALL
       SELECT account_id AS accountId, date, -SUM(COALESCE(account_amount, amount)) AS delta
         FROM transactions
         WHERE deleted_at IS NULL AND type = 'income' AND account_id IN (${placeholders})
         GROUP BY account_id, date
       UNION ALL
       SELECT account_id AS accountId, date, SUM(COALESCE(account_amount, amount)) AS delta
         FROM transactions
         WHERE deleted_at IS NULL AND type = 'balance_adjustment' AND account_id IN (${placeholders})
         GROUP BY account_id, date`,
      [...ids, ...ids, ...ids, ...ids, ...ids],
    );

    const movementsByAccount = new Map<string, LoanLedgerMovement[]>();
    for (const row of rows) {
      const delta = Number(row.delta) || 0;
      if (delta === 0) continue;
      const bucket = movementsByAccount.get(row.accountId);
      if (bucket) bucket.push({ date: row.date, delta });
      else movementsByAccount.set(row.accountId, [{ date: row.date, delta }]);
    }

    for (const loan of loans) {
      ledgers.set(
        loan.id,
        accrueReducingBalance({
          openingBalance: loan.startingBalance,
          anchorDate: loanLedgerAnchor(loan, todayIso),
          annualRatePercent: loanAccrualRatePercent(loan),
          rateChanges: loanRateChangesOf(loan),
          movements: movementsByAccount.get(loan.id) ?? [],
          todayIso,
        }),
      );
    }
    return ledgers;
  }
}

export const accountsRepository = new AccountsRepository();
