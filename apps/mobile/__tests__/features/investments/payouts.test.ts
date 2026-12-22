import { keepsPayouts, paidOutName, payoutOf } from '~/features/investments/lib/payouts';

describe('what an investment pays', () => {
  it('is named after the kind, and gold pays nothing', () => {
    expect(payoutOf({ kind: 'etf', unit: 'unit' })).toBe('dividend');
    expect(payoutOf({ kind: 'bond', unit: 'value' })).toBe('interest');
    expect(payoutOf({ kind: 'property', unit: 'value' })).toBe('rent');
    expect(payoutOf({ kind: 'crypto', unit: 'coin' })).toBe('rewards');
    expect(payoutOf({ kind: 'metal', unit: 'gram' })).toBeNull();
    expect(payoutOf({ kind: 'retirement', unit: 'unit' })).toBe('dividend');
  });

  it('is a dividend from EPF, and interest from CPF', () => {
    const savings = { kind: 'retirement', unit: 'value' } as const;
    expect(payoutOf({ ...savings, assetId: 'retirement/epf-kwsp' })).toBe('dividend');
    expect(payoutOf({ ...savings, assetId: 'retirement/cpf' })).toBe('interest');
    expect(paidOutName({ ...savings, assetId: 'retirement/cpf' })).toBe('interest');
    expect(payoutOf({ ...savings, assetId: null })).toBe('dividend');
  });

  it('still names money already recorded on something that pays in units, or nothing', () => {
    expect(paidOutName({ kind: 'crypto', unit: 'coin' })).toBe('payout');
    expect(paidOutName({ kind: 'metal', unit: 'gram' })).toBe('payout');
  });

  it('can stay in what is tracked by its worth, but for rent', () => {
    expect(keepsPayouts({ kind: 'retirement', unit: 'value' })).toBe(true);
    expect(keepsPayouts({ kind: 'bond', unit: 'value' })).toBe(true);
    expect(keepsPayouts({ kind: 'fund', unit: 'unit' })).toBe(false);
    expect(keepsPayouts({ kind: 'property', unit: 'value' })).toBe(false);
  });
});
