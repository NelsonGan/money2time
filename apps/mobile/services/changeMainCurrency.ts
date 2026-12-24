import { TAX_COUNTRY_RULES } from '~/features/taxRelief/countries/core';
import { getSQLite } from '~/lib/db/client';
import { DEFAULT_LEDGER_ID, getActiveLedgerId } from '~/lib/db/ledgerScope';
import { exchangeRatesRepository as rates } from '~/lib/repositories/exchangeRatesRepository';
import { settingsRepository } from '~/lib/repositories/settingsRepository';
import { currencySymbolForCode, isAutoRateSupported } from '~/utils/currency';
import { nowIso } from '~/utils/id';

export interface CurrencyChange {
  ledgerId: string;
  from: string;
  to: string;
  rate: number;
}

const reportable =
  "(type NOT IN ('transfer', 'balance_adjustment') OR counts_as_expense = 1 OR counts_as_income = 1)";

/** Change the reporting unit, leaving every entered amount and account leg intact. */
export function changeMainCurrency({ ledgerId, from, to, rate }: CurrencyChange) {
  const db = getSQLite();
  const now = nowIso();
  if (
    ledgerId !== getActiveLedgerId() ||
    from !== settingsRepository.get().currencyCode ||
    from === to ||
    !isAutoRateSupported(to) ||
    !Number.isFinite(rate) ||
    rate < 1e-12 ||
    rate > 1e12
  ) {
    throw new Error('Invalid currency change');
  }

  db.withTransactionSync(() => {
    // Other ledgers may already use either base. Only fill gaps in the
    // shared cache, never replace another ledger's quotes with derived ones.
    const previous = rates.listByBase(from);
    const bridge = previous.find((row) => row.quoteCurrency === to);
    if (!bridge) rates.setManualRate(from, to, rate, now.slice(0, 10));
    const existing = new Map(rates.listByBase(to).map((row) => [row.quoteCurrency, row]));
    if (!existing.has(from)) {
      rates.upsert(
        to,
        from,
        1 / rate,
        bridge?.asOfDate ?? now.slice(0, 10),
        bridge?.source ?? 'manual',
      );
    }
    for (const row of previous) {
      const quote = row.quoteCurrency;
      if (quote === to || quote === from || existing.has(quote)) continue;
      if (!Number.isFinite(row.rate) || row.rate <= 0) continue;
      rates.upsert(to, quote, row.rate / rate, row.asOfDate, row.source);
    }

    // A whole-entry tax claim normally follows its linked entry. If the old
    // snapshot is its only valuation in the filing currency, retain that value
    // in the claim before replacing the snapshot. Keep the receipt link.
    for (const country of TAX_COUNTRY_RULES) {
      if (country.currency !== from) continue;
      db.runSync(
        `UPDATE tax_claims AS claim SET amount = ABS(tx.reporting_amount), updated_at = ?
         FROM tax_profiles AS profile, transactions AS tx
         WHERE claim.profile_id = profile.id AND profile.ledger_id = ? AND profile.country = ?
           AND claim.transaction_id = tx.id AND tx.ledger_id = profile.ledger_id
           AND claim.amount IS NULL AND tx.currency <> ? AND tx.reporting_currency = ?
           AND tx.reporting_amount IS NOT NULL
           AND NOT EXISTS (SELECT 1 FROM accounts AS a WHERE a.id = tx.account_id
             AND a.currency = ? AND ABS(tx.account_amount) = ABS(tx.reporting_amount))`,
        [now, ledgerId, country.code, from, from, from],
      );
    }

    // A missing rate was historically saved as the entered amount with a
    // null fx_rate. Never multiply that placeholder as if it were in "from".
    const missing = db.getAllSync<{ currency: string }>(
      `SELECT DISTINCT currency FROM transactions WHERE ledger_id = ? AND ${reportable}
       AND currency NOT IN (?, ?) AND (fx_rate IS NULL OR fx_rate <= 0 OR reporting_currency IS NOT ?)`,
      [ledgerId, from, to, from],
    );
    for (const { currency } of missing) {
      const quote = rates.getRate(to, currency)?.rate;
      if (!quote || !Number.isFinite(quote) || quote <= 0) throw new Error(currency);
      db.runSync(
        `UPDATE transactions SET reporting_currency = ?, reporting_amount = amount / ?, fx_rate = ?
        WHERE ledger_id = ? AND ${reportable} AND currency = ?
        AND (fx_rate IS NULL OR fx_rate <= 0 OR reporting_currency IS NOT ?)`,
        [from, quote * rate, 1 / (quote * rate), ledgerId, currency, from],
      );
    }
    // A transaction entered in the new main currency is already exact.
    // Other foreign entries retain their historical conversion through "from".
    db.runSync(
      `UPDATE transactions SET reporting_currency = ?,
      reporting_amount = CASE WHEN currency = ? THEN amount WHEN currency = ? THEN amount * ?
        ELSE COALESCE(reporting_amount, amount * fx_rate) * ? END,
      fx_rate = CASE WHEN currency = ? THEN 1 WHEN currency = ? THEN ? ELSE fx_rate * ? END,
      updated_at = ? WHERE ledger_id = ? AND ${reportable}`,
      [to, to, from, rate, rate, to, from, rate, rate, now, ledgerId],
    );

    // Null means the current main currency. Pin old limits before switching.
    db.runSync(
      `UPDATE budget_templates SET currency = NULLIF(COALESCE(currency, ?), ?), updated_at = ?
      WHERE ledger_id = ? AND (currency IS NULL OR currency = ?)`,
      [from, to, now, ledgerId, to],
    );
    db.runSync(
      `UPDATE monthly_budgets SET currency = NULLIF(COALESCE(currency, ?), ?),
      fx_rate = CASE WHEN currency = ? THEN NULL WHEN currency IS NULL OR currency = ? THEN ?
      ELSE fx_rate * ? END, updated_at = ? WHERE ledger_id = ?`,
      [from, to, to, from, rate, rate, now, ledgerId],
    );

    if (ledgerId === DEFAULT_LEDGER_ID) {
      db.runSync(
        `UPDATE monthly_wage_settings SET wage_amount = wage_amount * ?,
        base_hourly_rate = base_hourly_rate * ?, true_hourly_rate = true_hourly_rate * ?, updated_at = ?`,
        [rate, rate, rate, now],
      );
    }
    settingsRepository.updateSettings({
      currencyCode: to,
      currencySymbol: currencySymbolForCode(to),
      // The totals already shown in it follow the main currency from here on.
      ...(settingsRepository.get().totalsCurrency === to ? { totalsCurrency: null } : {}),
    });
    // A ledger deleted while this dialog was open makes the settings
    // update a no-op. Do not commit its converted history in that case.
    if (settingsRepository.get().currencyCode !== to) throw new Error('Ledger changed');
  });
}
