import { NO_REIMBURSEMENT } from '~/features/reimbursements/lib/reimbursementMath';
import type { ExcelExportLabels } from '~/services/excelExportService';
import {
  buildReimbursementSheet,
  reimbursementExportFileName,
} from '~/services/reimbursementExportService';
import type { TransactionWithRelations } from '~/types';

// Native modules used only by the file-write / share path.
jest.mock('expo-file-system/next', () => ({ File: class {}, Paths: {} }));
jest.mock('expo-sharing', () => ({}));

const LABELS = new Proxy({} as ExcelExportLabels, {
  get: (_target, key) => (key === 'yes' ? 'Yes' : key === 'no' ? 'No' : String(key)),
});

function claim(overrides: Partial<TransactionWithRelations> = {}): TransactionWithRelations {
  return {
    id: 't1',
    type: 'expense',
    amount: 38.4,
    currency: 'MYR',
    reportingCurrency: 'MYR',
    reportingAmount: 38.4,
    date: '2026-12-01T09:00:00.000Z',
    accountId: 'a1',
    accountName: 'Maybank2u',
    categoryId: 'c1',
    categoryName: 'Taxi',
    categoryParentName: 'Transport',
    note: 'Grab to client office',
    receiptUri: null,
    feeOfId: null,
    ...NO_REIMBURSEMENT,
    reimbursable: true,
    createdAt: '2026-12-01T09:00:00.000Z',
    updatedAt: '2026-12-01T09:00:00.000Z',
    deletedAt: null,
    ...overrides,
  } as TransactionWithRelations;
}

describe('buildReimbursementSheet', () => {
  it('lists each claim oldest first under the localized headers', () => {
    const sheet = buildReimbursementSheet(
      [
        claim({ id: 'new', date: '2026-12-03T09:00:00.000Z', receiptUri: 'receipts/x.jpg' }),
        claim({ id: 'old', date: '2026-11-28T09:00:00.000Z', note: 'Team lunch' }),
      ],
      LABELS,
      'Reimbursements',
    );
    expect(sheet.name).toBe('Reimbursements');
    expect(sheet.columns).toEqual([
      'date',
      'category',
      'subcategory',
      'note',
      'account',
      'amount',
      'currency',
      'reportingAmount',
      'reportingCurrency',
      'receipt',
    ]);
    expect(sheet.rows.map((row) => row[3])).toEqual(['Team lunch', 'Grab to client office']);
    expect(sheet.rows[1].slice(1)).toEqual([
      'Transport',
      'Taxi',
      'Grab to client office',
      'Maybank2u',
      38.4,
      'MYR',
      38.4,
      'MYR',
      'Yes',
    ]);
    expect(sheet.rows[0][9]).toBe('No');
  });

  it('says Yes for a claim whose only receipts come after the first', () => {
    const sheet = buildReimbursementSheet(
      [claim({ receiptUri: null, extraReceiptUris: ['receipts/b.pdf'] })],
      LABELS,
      'Reimbursements',
    );
    expect(sheet.rows[0][9]).toBe('Yes');
  });

  it('puts a top-level category in the category column', () => {
    const sheet = buildReimbursementSheet(
      [claim({ categoryName: 'Parking', categoryParentName: null })],
      LABELS,
      'Reimbursements',
    );
    expect(sheet.rows[0].slice(1, 3)).toEqual(['Parking', '']);
  });
});

describe('buildReimbursementSheet dates', () => {
  it('dates each claim by the local day it was spent', () => {
    // 01:30 local on 31 Dec is still 30 Dec in UTC east of Greenwich.
    const spent = new Date(2026, 11, 31, 1, 30).toISOString();
    const sheet = buildReimbursementSheet([claim({ date: spent })], LABELS, 'Reimbursements');
    expect(sheet.rows[0][0]).toEqual({ kind: 'date', iso: '2026-12-31' });
  });
});

describe('reimbursementExportFileName', () => {
  it('names the file by day', () => {
    expect(reimbursementExportFileName(new Date(2026, 11, 4, 21, 5))).toBe(
      'money2time-reimbursements-2026-12-04.xlsx',
    );
  });
});
