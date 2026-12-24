/**
 * @jest-environment ./__tests__/environments/timeZoneEnvironment.js
 */
import { loanAdvanceCover } from '~/features/loans/lib/loanMath';

declare const setTimeZone: (zone: string | undefined) => void;

const paid = (date: string, amount: number) => ({
  type: 'transfer' as const,
  amount,
  date: `${date}T12:00:00.000Z`,
  fromAccountId: 'bank',
  toAccountId: 'house',
});

afterEach(() => setTimeZone(undefined));

describe('loanAdvanceCover across time zones', () => {
  it('reads the day the loan was added on the phone’s own calendar', () => {
    // 18:00 UTC on 31 Jul is 1 Aug in Kuala Lumpur, so the 1 Aug instalment
    // fell due the day the loan was added and is not one the app watched.
    setTimeZone('Asia/Kuala_Lumpur');
    const loan = {
      id: 'house',
      loanPaymentDay: 1,
      loanStartDate: '2025-06-01',
      createdAt: '2025-07-31T18:00:00.000Z',
      loanMonthlyPayment: 1000,
    };
    expect(loanAdvanceCover(loan, [], new Date(2025, 8, 2, 12))?.advance).toBe(-1000);
  });

  it('opens the grace window seven calendar days early across a clock change', () => {
    // New York moves its clocks on 9 Mar 2025. The window for the 12 Mar
    // instalment opens on 5 Mar, so a 4 Mar repayment is not in it.
    setTimeZone('America/New_York');
    const loan = {
      id: 'house',
      loanPaymentDay: 12,
      loanStartDate: '2025-02-12',
      createdAt: '2025-03-10T15:00:00.000Z',
      loanMonthlyPayment: 1000,
    };
    expect(
      loanAdvanceCover(loan, [paid('2025-03-04', 3000)], new Date(2025, 2, 13, 12))?.advance,
    ).toBe(-1000);
  });
});
