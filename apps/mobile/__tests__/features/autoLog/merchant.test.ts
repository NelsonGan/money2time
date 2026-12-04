import { notificationMerchant } from '~/features/autoLog/lib/merchant';

const SAMSUNG = 'com.samsung.android.spay';

describe('notificationMerchant', () => {
  it('reads the merchant before the amount in a Samsung Wallet payment', () => {
    expect(notificationMerchant(SAMSUNG, 'SHAANXI MIAN GUAN (M) SDN MYR 65.00')).toBe(
      'SHAANXI MIAN GUAN (M) SDN',
    );
    expect(notificationMerchant(SAMSUNG, 'TESCO EXTRA 1,234.50 GBP')).toBe('TESCO EXTRA');
    expect(notificationMerchant(SAMSUNG, 'Starbucks: RM12.90')).toBe('Starbucks');
  });

  it('takes the line above when the amount has a line of its own', () => {
    expect(notificationMerchant(SAMSUNG, 'SHAANXI MIAN GUAN (M) SDN\nMYR 65.00')).toBe(
      'SHAANXI MIAN GUAN (M) SDN',
    );
  });

  it('gives up on any other layout or app', () => {
    expect(notificationMerchant(SAMSUNG, 'MYR 65.00')).toBeNull();
    expect(notificationMerchant(SAMSUNG, 'Paid MYR 65.00 with your card ending 1234')).toBeNull();
    expect(notificationMerchant(SAMSUNG, 'Card added to Samsung Wallet')).toBeNull();
    expect(notificationMerchant('com.example.bank', 'SHAANXI MIAN GUAN MYR 65.00')).toBeNull();
  });
});
