// What the generated copies of the app's shared album rules
// (albumGroup, groupDebts and groupRecordings.generated.ts) take from the rest
// of the app: its types, as far as those files read them, and its rounding.

export interface AlbumMember {
  id: string;
  name: string;
  /** The account that joined; null once they have left. */
  userId: string | null;
  sortOrder: number;
  createdAt: string;
  deletedAt: string | null;
}

export interface AlbumShare {
  memberId: string;
  amount: number;
}

export interface AlbumExpense {
  id: string;
  date: string;
  note: string | null;
  amount: number;
  currency: string;
  category: string;
  paidBy: string;
  shares: AlbumShare[];
  deletedAt: string | null;
}

export interface AlbumSettlement {
  id: string;
  /** The bill; null for a payment recorded on none. */
  expenseId: string | null;
  fromMember: string;
  toMember: string;
  amount: number;
  currency: string;
  date: string;
  createdBy: string | null;
  createdAt: string;
  deletedAt: string | null;
}

/** Only the app's own screens read these rows. */
export type TransactionWithRelations = { id: string } & Record<string, unknown>;
export const NO_TRANSACTION_LOCATION = {};

/** As apps/mobile/utils/formatters.ts rounds: to cents, never "-0". */
export function normalizeMoneyAmount(amount: number): number {
  if (!Number.isFinite(amount)) return 0;
  return Math.round(amount * 100) / 100 || 0;
}
