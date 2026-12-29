import { turnOnRefusal } from '~/features/cloudSync/lib/turnOnRefusal';

describe('turnOnRefusal', () => {
  const free = { phoneLimited: false, storePro: false, storeKnown: true };

  it('explains a purchase on another account before anything else', () => {
    for (const phoneLimited of [false, true]) {
      for (const storePro of [false, true]) {
        const refusal = { ...free, phoneLimited, storePro, purchaseAccounts: ['apple'] as const };
        expect(turnOnRefusal(refusal)).toBe('elsewhere');
      }
    }
  });

  it('never offers Get Pro to a phone with its own purchase', () => {
    expect(turnOnRefusal({ ...free, storePro: true })).toBe('error');
    expect(turnOnRefusal({ ...free, storePro: true, phoneLimited: true })).toBe('error');
  });

  it('never offers Get Pro before the store has answered', () => {
    expect(turnOnRefusal({ ...free, storeKnown: false })).toBe('error');
    expect(turnOnRefusal({ ...free, storeKnown: false, phoneLimited: true })).toBe('error');
  });

  it('offers it to a free phone, and tells one past the phone limit so', () => {
    expect(turnOnRefusal(free)).toBe('needsPro');
    expect(turnOnRefusal({ ...free, phoneLimited: true })).toBe('limited');
  });
});
