/**
 * The app's Tax Relief rules, imported as they are: where the Web Dashboard
 * reaches into apps/mobile for code (with src/lib/backup/receipts.ts, which
 * reads receipt lists with apps/mobile/utils/receiptList.ts). The app is the source of
 * truth for every line, cap, rate, form and deadline, so the dashboard's
 * estimate is the phone's, figure for figure; never copy the rules here.
 *
 * These files are pure TypeScript with no `~/` aliases and no React, written
 * for this: Vite bundles them, `tsc` checks them under this app's settings,
 * and the tests load them through `scripts/test-resolve.mjs` (they import
 * each other without extensions). CI checks out apps/mobile/features/taxRelief
 * for them (.github/workflows/web.yml), so a change there runs these checks.
 */
export { TAX_COUNTRY_RULES, taxCountryRules } from "../../../../mobile/features/taxRelief/countries/core.ts";
export type { TaxCopy, TaxDeadline, TaxFilingInfo } from "../../../../mobile/features/taxRelief/lib/country.ts";
export { claimValue, roundMoney, transactionValueIn } from "../../../../mobile/features/taxRelief/lib/claimMath.ts";
export { answersWithPay, estimateTax, parseIncome, type TaxEstimate, type TaxIncomeFigures, type TaxLineResult } from "../../../../mobile/features/taxRelief/lib/estimate.ts";
export { type TaxPeriod, taxPeriod } from "../../../../mobile/features/taxRelief/lib/period.ts";
export { OVERVIEW_SECTIONS, overviewEntries, type TaxOverviewEntry } from "../../../../mobile/features/taxRelief/lib/overview.ts";
export { isReliefLine, type TaxLine, type TaxLineSection, type TaxYearRules } from "../../../../mobile/features/taxRelief/lib/rules.ts";
