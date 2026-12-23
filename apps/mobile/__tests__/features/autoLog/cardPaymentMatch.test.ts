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
const match = (
  a: CardPaymentRef,
  b: CardPaymentRef[],
  incomingIs: 'tap' | 'notification' = 'notification',
) => findCardPaymentMatch(a, b, { incomingIs })?.captureId ?? null;

describe('findCardPaymentMatch', () => {
  it.each([
    ['Mcdonalds-Sungei Wang', "MCDONALDS-MUTIARA D' GERBANG"],
    ['K Plus-The Curve', 'K PLUS-THE CURVE PETALING JAYA'],
    ['Big-Ipc', 'BIG-IPC TFP RETAIL SDN BHD'],
    ['7-Eleven KLCC', '7-ELEVEN MALAYSIA'],
    ["McDonald's", 'MCDONALDS-SUNGEI WANG'],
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
    // A skipped tap has no Undo, so it is never skipped on this alone.
    expect(match(other, [tap()], 'tap')).toBeNull();
  });

  it('prefers a payment not matched yet, and reuses a matched one only when allowed', () => {
    const taken = tap({ captureId: 'taken', capturedAt: '2026-12-22T04:01:00.000Z', taken: true });
    expect(match(alert(), [taken, tap()])).toBe('tap');
    expect(match(alert(), [taken])).toBe('taken');
    expect(match(alert(), [taken], 'tap')).toBeNull();
  });

  it.each([
    ["McDonald's", 'RM22.00 at MCDONALDS-SUNGEI WANG', true],
    ['星巴克', '您在星巴克消费22.00元', true],
    ['스타벅스', '스타벅스에서 22.00 결제', true],
    ['เซเว่น อีเลฟเว่น', 'ใช้จ่ายที่เซเว่น อีเลฟเว่น 22.00', true],
    ['Shell', 'RM22.00 at SHELLOUT', false],
  ])('reads whether a text names %s: %s', (merchant, text, named) => {
    const found = findCardPaymentMatch(alert({ merchant: null }), [tap({ merchant })], {
      incomingIs: 'notification',
      text,
    });
    expect(!!found).toBe(named);
  });
});
