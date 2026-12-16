import {
  accrueReducingBalance,
  computeLoanProgress,
  computeLoanQuote,
  instalmentAfterRateChange,
  loanAccrualRatePercent,
  type LoanLedgerMovement,
  loanRateChangesOf,
  overdueSince,
  pendingLoanRateChange,
  totalRepayableFor,
} from '~/features/loans/lib/loanMath';
import type { LoanRateChange } from '~/types';

/**
 * A variable rate loan run end to end through the app's own pieces: set up
 * from its contract, paid through the ledger that works out what is owed,
 * re-priced the way the editor's "From today" does, and paid on to the end.
 *
 * The bar every scenario has to clear is the one a lender's schedule does:
 * paid as agreed, the loan is settled by its final instalment, within the
 * cents that rounding each instalment and each month's interest leaves for
 * the final payment to absorb. Re-pricing the whole contract instead (the old
 * behaviour) misses that by whole instalments.
 */

/** Whole months added to a day key, clamped into short months, as the app does. */
function addMonths(dayKey: string, months: number): string {
  const [y, m, d] = dayKey.split('-').map(Number) as [number, number, number];
  const first = new Date(y, m - 1 + months, 1);
  const lastDay = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const day = Math.min(d, lastDay);
  return `${first.getFullYear()}-${String(first.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function addDays(dayKey: string, days: number): string {
  const [y, m, d] = dayKey.split('-').map(Number) as [number, number, number];
  const date = new Date(y, m - 1, d + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

interface Contract {
  principal: number;
  ratePercent: number;
  termMonths: number;
  startDate: string;
  /** Instalments already paid when the loan is added to the app. */
  paidAtSetup: number;
}

/** A loan as the editor sets it up, with the ledger behind it. */
function setUp(contract: Contract) {
  const quote = computeLoanQuote({
    principal: contract.principal,
    annualRatePercent: contract.ratePercent,
    termMonths: contract.termMonths,
    paidPeriods: contract.paidAtSetup,
    startDate: contract.startDate,
  })!;
  let account = {
    id: 'loan',
    type: 'loan',
    loanPaymentDay: Number(contract.startDate.slice(8, 10)),
    loanInterestModel: 'reducing' as const,
    loanOriginalPrincipal: contract.principal,
    loanTermMonths: contract.termMonths,
    loanTotalRepayable: quote.totalRepayable as number | null,
    loanInterestRate: contract.ratePercent as number | null,
    loanMonthlyPayment: quote.instalment,
    loanStartDate: contract.startDate,
    loanLedgerAnchorDate: quote.openingBalanceDate,
    createdAt: `${quote.openingBalanceDate}T03:00:00.000Z`,
    loanRateChanges: null as LoanRateChange[] | null,
  };
  const movements: LoanLedgerMovement[] = [];
  const due = (k: number) => addMonths(contract.startDate, k);

  const owed = (day: string) =>
    accrueReducingBalance({
      openingBalance: quote.openingBalance,
      anchorDate: account.loanLedgerAnchorDate,
      annualRatePercent: loanAccrualRatePercent(account),
      rateChanges: loanRateChangesOf(account),
      movements,
      todayIso: day,
    }).balance;

  return {
    quote,
    due,
    get account() {
      return account;
    },
    owed,
    pay(day: string, amount: number) {
      movements.push({ date: day, delta: -amount });
    },
    /** Pays instalments `from`..`to` on their due dates at the instalment in force. */
    payInstalments(from: number, to: number) {
      for (let k = from; k <= to; k += 1) {
        movements.push({ date: due(k), delta: -account.loanMonthlyPayment });
      }
    },
    /**
     * The editor's Save with a new rate, answered "From today". With
     * `keepInstalment` the borrower set their own (the bank kept the payment).
     */
    changeRate(today: string, ratePercent: number, keepInstalment = false) {
      const balance = owed(today);
      const next = {
        loanInterestModel: 'reducing' as const,
        loanOriginalPrincipal: contract.principal,
        loanTermMonths: contract.termMonths,
        loanTotalRepayable: totalRepayableFor(contract.principal, ratePercent, contract.termMonths),
        loanInterestRate: ratePercent,
      };
      const decision = pendingLoanRateChange(account, next, today)!;
      // What the editor asks of the loan's own repayments: is this month's paid?
      const [y, m, d] = today.split('-').map(Number) as [number, number, number];
      const repayments = movements.map((movement) => ({
        type: 'transfer' as const,
        date: movement.date,
        toAccountId: 'loan',
      }));
      const fromToday = instalmentAfterRateChange({
        balance,
        annualRatePercent: decision.nextRatePercent,
        termMonths: contract.termMonths,
        startDate: contract.startDate,
        effectiveFrom: decision.effectiveFrom,
        previousInstalment: account.loanMonthlyPayment,
        previousRatePercent: decision.previousRatePercent,
        unpaidDueDate: overdueSince(account, repayments, new Date(y, m - 1, d, 12)),
        todayIso: today,
      })!;
      account = {
        ...account,
        ...next,
        loanMonthlyPayment: keepInstalment ? account.loanMonthlyPayment : fromToday.instalment,
        loanRateChanges: decision.changes,
      };
      return { decision, fromToday, balanceBefore: balance, balanceAfter: owed(today) };
    },
    /** What the loan card works out on `day`. */
    progress(day: string) {
      return computeLoanProgress({
        balance: owed(day),
        originalPrincipal: contract.principal,
        monthlyPayment: account.loanMonthlyPayment,
        paymentDay: Number(contract.startDate.slice(8, 10)),
        annualRatePercent: account.loanInterestRate,
        interestModel: 'reducing',
        termMonths: contract.termMonths,
        totalRepayable: account.loanTotalRepayable,
        startDate: contract.startDate,
        rateChanges: account.loanRateChanges,
        todayIso: day,
      });
    },
  };
}

/**
 * What rounding can leave for the final instalment to absorb: a cent of
 * rounding on each instalment and each month's interest, carried forward.
 */
function roundingAllowance(instalmentsLeft: number): number {
  return 0.01 * instalmentsLeft * 2;
}

const HOUSE: Contract = {
  principal: 500000,
  ratePercent: 4.2,
  termMonths: 420,
  startDate: '2021-12-01',
  paidAtSetup: 60,
};

describe('a rate change partway through, run through the ledger to the last instalment', () => {
  it('mid-month, paid to the letter: settles on the final instalment', () => {
    const loan = setUp(HOUSE);
    const change = loan.changeRate('2026-12-16', 4.7);
    expect(change.fromToday.instalmentsLeft).toBe(360);
    expect(change.fromToday.instalment).toBeCloseTo(2412.01, 2);
    // Nothing already charged moves.
    expect(change.balanceAfter).toBe(change.balanceBefore);

    const card = loan.progress('2026-12-16');
    expect(card.paymentsRemaining).toBe(360);
    expect(card.instalmentsPaid).toBe(60);
    expect(card.projectedPayoffDate).toBe('2056-12-01');
    expect(card.interestSaved).toBeLessThan(1);

    loan.payInstalments(61, 420);
    expect(Math.abs(loan.owed('2056-12-01'))).toBeLessThan(roundingAllowance(360));
  });

  it('on a payment day, instalment already paid: the month just ended stays at the old rate', () => {
    const loan = setUp(HOUSE);
    loan.payInstalments(61, 61);
    const change = loan.changeRate('2027-01-01', 4.7);
    expect(change.decision.effectiveFrom).toBe('2027-01-02');
    expect(change.balanceAfter).toBe(change.balanceBefore);
    expect(change.fromToday.instalmentsLeft).toBe(359);

    const card = loan.progress('2027-01-01');
    expect(card.paymentsRemaining).toBe(359);
    expect(card.projectedPayoffDate).toBe('2056-12-01');
    expect(card.interestSaved).toBeLessThan(1);

    loan.payInstalments(62, 420);
    expect(Math.abs(loan.owed('2056-12-01'))).toBeLessThan(roundingAllowance(359));
  });

  it('on a payment day, instalment not yet paid: it is still owed at the old amount', () => {
    const loan = setUp(HOUSE);
    const oldInstalment = loan.account.loanMonthlyPayment;
    const change = loan.changeRate('2027-01-01', 4.7);
    expect(change.fromToday.instalmentsLeft).toBe(359);
    // The same instalment as paying first and editing after.
    const paidFirst = setUp(HOUSE);
    paidFirst.payInstalments(61, 61);
    expect(change.fromToday.instalment).toBeCloseTo(
      paidFirst.changeRate('2027-01-01', 4.7).fromToday.instalment,
      1,
    );

    loan.pay('2027-01-03', oldInstalment);
    loan.payInstalments(62, 420);
    expect(Math.abs(loan.owed('2056-12-01'))).toBeLessThan(roundingAllowance(359));
  });

  it('a few days after a missed payment day: the late instalment is not spread over the rest', () => {
    const loan = setUp(HOUSE);
    const oldInstalment = loan.account.loanMonthlyPayment;
    const change = loan.changeRate('2027-01-04', 4.7);
    expect(change.fromToday.instalmentsLeft).toBe(359);
    // Until the late one is paid the card reads it as more to pay at the far
    // end (money owed now is worth several instalments there), as it does for
    // any late payment.
    expect(loan.progress('2027-01-04').paymentsRemaining).toBeGreaterThan(359);

    loan.pay('2027-01-05', oldInstalment);
    const card = loan.progress('2027-01-05');
    expect(card.paymentsRemaining).toBe(359);
    expect(card.projectedPayoffDate).toBe('2056-12-01');

    loan.payInstalments(62, 420);
    expect(Math.abs(loan.owed('2056-12-01'))).toBeLessThan(roundingAllowance(359));
  });

  it('after paying ahead: the lower balance earns a lower instalment, same end date', () => {
    const loan = setUp(HOUSE);
    loan.pay('2026-12-10', 20000);
    const change = loan.changeRate('2026-12-16', 4.7);
    expect(change.fromToday.instalmentsLeft).toBe(360);
    expect(change.fromToday.instalment).toBeLessThan(2412.01);
    // The extra 20,000 really did save interest, and the card says so.
    expect(loan.progress('2026-12-16').interestSaved).toBeGreaterThan(1000);

    loan.payInstalments(61, 420);
    expect(Math.abs(loan.owed('2056-12-01'))).toBeLessThan(roundingAllowance(360));
  });

  it('through two rate changes years apart', () => {
    const loan = setUp(HOUSE);
    loan.changeRate('2026-12-16', 4.7);
    loan.payInstalments(61, 84);
    const second = loan.changeRate('2028-12-16', 3.9);
    expect(second.fromToday.instalmentsLeft).toBe(336);
    expect(second.decision.changes.map((c) => c.from)).toEqual([
      '2026-12-01',
      '2026-12-16',
      '2028-12-16',
    ]);
    const card = loan.progress('2028-12-16');
    expect(card.paymentsRemaining).toBe(336);
    expect(card.projectedPayoffDate).toBe('2056-12-01');
    expect(card.interestSaved).toBeLessThan(1);

    loan.payInstalments(85, 420);
    expect(Math.abs(loan.owed('2056-12-01'))).toBeLessThan(roundingAllowance(336));
  });

  it('going interest-free splits what is owed evenly', () => {
    const loan = setUp(HOUSE);
    const change = loan.changeRate('2026-12-16', 0);
    expect(change.fromToday.instalment).toBeCloseTo(change.balanceBefore / 360, 2);
    loan.payInstalments(61, 420);
    expect(Math.abs(loan.owed('2056-12-01'))).toBeLessThan(roundingAllowance(360));
  });

  it('a short car loan: the instalment moves the right amount, not a whole contract re-priced', () => {
    const car: Contract = {
      principal: 30000,
      ratePercent: 6,
      termMonths: 12,
      startDate: '2026-06-15',
      paidAtSetup: 4,
    };
    const loan = setUp(car);
    const change = loan.changeRate('2026-10-20', 8);
    expect(change.fromToday.instalmentsLeft).toBe(8);
    const card = loan.progress('2026-10-20');
    expect(card.paymentsRemaining).toBe(8);
    expect(card.projectedPayoffDate).toBe('2027-06-15');
    loan.payInstalments(5, 12);
    expect(Math.abs(loan.owed('2027-06-15'))).toBeLessThan(roundingAllowance(8));
  });

  it('with one instalment left, that instalment clears the loan', () => {
    const loan = setUp({ ...HOUSE, termMonths: 61, principal: 30000 });
    const change = loan.changeRate('2026-12-16', 9);
    expect(change.fromToday.instalmentsLeft).toBe(1);
    loan.payInstalments(61, 61);
    expect(Math.abs(loan.owed('2027-01-01'))).toBeLessThan(0.02);
  });

  it('a loan taken out on the 31st, paid on short months’ last days', () => {
    const loan = setUp({
      principal: 80000,
      ratePercent: 5,
      termMonths: 60,
      startDate: '2025-01-31',
      paidAtSetup: 22,
    });
    // Instalments fall on 28 Feb, 31 Mar, 30 Apr ... ; 22 paid by 30 Nov 2026.
    expect(loan.quote.openingBalanceDate).toBe('2026-11-30');
    const change = loan.changeRate('2026-12-16', 6.25);
    expect(change.fromToday.instalmentsLeft).toBe(38);
    const card = loan.progress('2026-12-16');
    expect(card.paymentsRemaining).toBe(38);
    loan.payInstalments(23, 60);
    expect(Math.abs(loan.owed('2030-01-31'))).toBeLessThan(roundingAllowance(38));
  });

  it('when the bank keeps the payment, the loan runs longer and nothing reads as saved', () => {
    const loan = setUp(HOUSE);
    const kept = loan.account.loanMonthlyPayment;
    loan.changeRate('2026-12-16', 4.7, true);
    expect(loan.account.loanMonthlyPayment).toBe(kept);
    const card = loan.progress('2026-12-16');
    expect(card.paymentsRemaining).toBeGreaterThan(360);
    expect(card.interestSaved).toBeLessThan(1);
  });

  it('re-solves an instalment set below the schedule without reading it as unpaid', () => {
    // Found on the simulator: the borrower kept a payment the bank did not
    // re-solve, so the balance sits above what it clears over the months
    // left. That is not an unpaid instalment, and must not be taken off.
    const loan = setUp(HOUSE);
    loan.changeRate('2026-12-16', 4.7, true);
    const second = loan.changeRate('2026-12-16', 5);
    const plain = computeLoanQuote({
      principal: second.balanceBefore,
      annualRatePercent: 5,
      termMonths: 360,
      paidPeriods: 0,
      startDate: '2026-12-01',
    })!.instalment;
    expect(second.fromToday.instalment).toBeCloseTo(plain, 1);
  });

  it('the old way, re-pricing the whole contract, misses the end date by months', () => {
    // The yardstick the scenarios above are held to, and why.
    const loan = setUp(HOUSE);
    loan.changeRate('2026-12-16', 4.7);
    const repriced = computeLoanQuote({
      principal: 500000,
      annualRatePercent: 4.7,
      termMonths: 420,
      paidPeriods: 0,
      startDate: HOUSE.startDate,
    })!.instalment;
    for (let k = 61; k <= 420; k += 1) loan.pay(loan.due(k), repriced);
    expect(loan.owed('2056-12-01')).toBeLessThan(-5 * 2400);
  });
});

describe('a same-day correction', () => {
  it('replacing a change made earlier today leaves one entry and the right instalment', () => {
    const loan = setUp(HOUSE);
    loan.changeRate('2026-12-16', 5.2);
    const corrected = loan.changeRate('2026-12-16', 4.7);
    expect(corrected.decision.changes.map((c) => c.from)).toEqual(['2026-12-01', '2026-12-16']);
    expect(corrected.fromToday.instalment).toBeCloseTo(2412.01, 2);
    loan.payInstalments(61, 420);
    expect(Math.abs(loan.owed('2056-12-01'))).toBeLessThan(roundingAllowance(360));
  });

  it('on a payment day too', () => {
    const loan = setUp(HOUSE);
    loan.payInstalments(61, 61);
    loan.changeRate('2027-01-01', 5.2);
    const corrected = loan.changeRate('2027-01-01', 4.7);
    expect(corrected.decision.changes.map((c) => c.from)).toEqual(['2026-12-01', '2027-01-02']);
    loan.payInstalments(62, 420);
    expect(Math.abs(loan.owed('2056-12-01'))).toBeLessThan(roundingAllowance(359));
  });
});

// Guards the helpers above against drifting from the app's calendar.
describe('the simulation calendar', () => {
  it('clamps like the app', () => {
    expect(addMonths('2025-01-31', 1)).toBe('2025-02-28');
    expect(addMonths('2025-01-31', 2)).toBe('2025-03-31');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });
});
