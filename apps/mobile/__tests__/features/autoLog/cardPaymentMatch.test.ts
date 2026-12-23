import { type CardPaymentRef, findCardPaymentMatch } from '~/features/autoLog/lib/dedupe';

const tap = (overrides: Partial<CardPaymentRef> = {}): CardPaymentRef => ({
  captureId: 'tap',
  capturedAt: '2026-12-22T04:00:00.000Z',
  amount: 22,
  currency: 'MYR',
  accountId: 'amex',
  merchant: 'Mcdonalds-Sungei Wang',
  ...overrides,
});
const alert = (overrides: Partial<CardPaymentRef> = {}): CardPaymentRef =>
  tap({
    captureId: 'alert',
    capturedAt: '2026-12-22T04:01:00.000Z',
    accountId: 'maybank',
    merchant: "MCDONALDS-MUTIARA D' GERBANG",
    ...overrides,
  });
const match = (a: CardPaymentRef, b: CardPaymentRef[], reuseTaken = true) =>
  findCardPaymentMatch(a, b, { reuseTaken })?.captureId ?? null;

describe('findCardPaymentMatch', () => {
  it.each([
    ['Mcdonalds-Sungei Wang', "MCDONALDS-MUTIARA D' GERBANG"],
    ['K Plus-The Curve', 'K PLUS-THE CURVE PETALING JAYA'],
    ['Big-Ipc', 'BIG-IPC TFP RETAIL SDN BHD'],
    ['7-Eleven KLCC', '7-ELEVEN MALAYSIA'],
    ['星巴克', '星巴克'],
  ])('matches %s with %s across two accounts', (a, b) => {
    expect(match(alert({ merchant: b }), [tap({ merchant: a })])).toBe('tap');
  });

  it.each([
    ['Shell', 'PETRONAS'],
    ['K Plus', 'K FRY'],
    ['Restoran Ali', 'RESTORAN ABU'],
  ])('keeps %s and %s apart in two accounts', (a, b) => {
    expect(match(alert({ merchant: b }), [tap({ merchant: a })])).toBeNull();
  });

  it('never matches another amount, another currency or a payment past 15 minutes', () => {
    expect(match(alert({ amount: 22.5 }), [tap()])).toBeNull();
    expect(match(alert({ currency: 'SGD' }), [tap()])).toBeNull();
    expect(match(alert({ capturedAt: '2026-12-22T04:15:01.000Z' }), [tap()])).toBeNull();
    expect(match(alert({ capturedAt: '2026-12-22T04:14:00.000Z' }), [tap()])).toBe('tap');
  });

  it('needs the same account when no shop was read', () => {
    expect(match(alert({ merchant: null }), [tap()])).toBeNull();
    expect(match(alert({ merchant: null, accountId: 'amex' }), [tap()])).toBe('tap');
  });

  it('matches differently named shops in one account only within 3 minutes, and once', () => {
    const other = alert({ merchant: 'GERBANG ALAF', accountId: 'amex' });
    expect(match(other, [tap()])).toBe('tap');
    expect(match({ ...other, capturedAt: '2026-12-22T04:04:00.000Z' }, [tap()])).toBeNull();
    expect(match(other, [tap({ taken: true })])).toBeNull();
  });

  it('prefers a payment not matched yet, and reuses a matched one only when allowed', () => {
    const taken = tap({ captureId: 'taken', capturedAt: '2026-12-22T04:01:00.000Z', taken: true });
    expect(match(alert(), [taken, tap()])).toBe('tap');
    expect(match(alert(), [taken])).toBe('taken');
    expect(match(alert(), [taken], false)).toBeNull();
  });
});
