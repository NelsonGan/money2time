/** One person's tax return for one country and year of assessment. */
export interface TaxProfile {
  id: string;
  /** ISO 3166-1 alpha-2 (`MY`, `SG`). */
  country: string;
  /** Income year: `2026` is Malaysia's YA2026 and Singapore's YA2027. */
  year: number;
  /** Whose return it is, shown in the switcher ("Me", a spouse's name). */
  name: string;
  /** Setup answers, read by the country's rules (`countries/<name>`). */
  answers: Record<string, unknown>;
  /** The "Income & tax paid" figures behind the estimate. */
  income: Record<string, unknown>;
  /** When the user marked the return filed; null while still to file. */
  filedAt: string | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

/** An entry, or a typed-in amount, counted toward one line of a profile. */
export interface TaxClaim {
  id: string;
  profileId: string;
  /** A relief key, or a business/rental income or expense line. */
  reliefKey: string;
  /** The entry claimed; null for an amount typed in. */
  transactionId: string | null;
  /** The part claimed; null claims the whole entry. */
  amount: number | null;
  /** A typed-in amount's description. */
  label: string | null;
  /** A typed-in amount's date (YYYY-MM-DD). */
  date: string | null;
  note: string | null;
  /**
   * The claim's own receipts (`receipts/x.jpg`, `receipts/y.pdf`), in the order
   * added. A typed-in amount's are all here; a claimed entry's own receipt is
   * on the entry, and these are any more kept for the claim.
   */
  receiptUris: string[];
  createdAt: string;
}
