import { paidOutName, payoutOf } from '~/features/investments/lib/payouts';

describe('what an investment pays', () => {
  it('is named after the kind, and gold or a pension kept whole pays nothing', () => {
    expect(payoutOf({ kind: 'etf', unit: 'unit' })).toBe('dividend');
    expect(payoutOf({ kind: 'bond', unit: 'value' })).toBe('interest');
    expect(payoutOf({ kind: 'property', unit: 'value' })).toBe('rent');
    expect(payoutOf({ kind: 'crypto', unit: 'coin' })).toBe('rewards');
    expect(payoutOf({ kind: 'metal', unit: 'gram' })).toBeNull();
    // EPF declares its dividend into its own worth; units of a pension fund can pay out.
    expect(payoutOf({ kind: 'retirement', unit: 'value' })).toBeNull();
    expect(payoutOf({ kind: 'retirement', unit: 'unit' })).toBe('dividend');
  });

  it('still names money already recorded on something that pays in units, or nothing', () => {
    expect(paidOutName({ kind: 'crypto', unit: 'coin' })).toBe('payout');
    expect(paidOutName({ kind: 'metal', unit: 'gram' })).toBe('payout');
  });
});
