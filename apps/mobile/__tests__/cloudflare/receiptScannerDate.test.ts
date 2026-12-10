// The day a scanned receipt posts on (receipt-scanner/src/receiptDate.ts).

// require, not import: the app's typecheck does not know Workers types.
const {
  clampReceiptDate,
  scanToday,
} = require('../../../cloudflare/workers/receipt-scanner/src/receiptDate');

describe('scanToday', () => {
  // 01:30 on 10 December in Kuala Lumpur is still 9 December in UTC.
  const now = new Date('2026-12-09T17:30:00.000Z');

  it('takes the phone’s day, which can be ahead of or behind UTC’s', () => {
    expect(scanToday('2026-12-10', now)).toBe('2026-12-10');
    expect(scanToday('2026-12-08', now)).toBe('2026-12-08');
  });

  it('falls back to UTC’s day for an older app or a day no zone has', () => {
    expect(scanToday(undefined, now)).toBe('2026-12-09');
    expect(scanToday('10/12/2026', now)).toBe('2026-12-09');
    expect(scanToday('2026-12-12', now)).toBe('2026-12-09');
    expect(scanToday('2026-02-30', now)).toBe('2026-12-09');
  });
});

describe('clampReceiptDate', () => {
  it('posts a receipt without a date on the phone’s today', () => {
    expect(clampReceiptDate(null, '2026-12-10')).toBe('2026-12-10');
  });

  it('keeps a printed date from the last 30 days, or up to 2 ahead', () => {
    expect(clampReceiptDate('2026-12-01', '2026-12-10')).toBe('2026-12-01');
    expect(clampReceiptDate('2026-11-10', '2026-12-10')).toBe('2026-11-10');
    expect(clampReceiptDate('2026-12-12', '2026-12-10')).toBe('2026-12-12');
  });

  it('uses today for a printed date further out', () => {
    expect(clampReceiptDate('2026-11-09', '2026-12-10')).toBe('2026-12-10');
    expect(clampReceiptDate('2026-12-13', '2026-12-10')).toBe('2026-12-10');
  });
});
