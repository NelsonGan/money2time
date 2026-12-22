import { and, eq, gte, inArray, lt } from 'drizzle-orm';

import { GENERATED_ID } from '~/features/cloudSync/lib/rowCodec';
import { contributionTrade, dueContributions } from '~/features/investments/lib/contributions';
import { withAccountNames } from '~/features/investments/lib/soloInvestments';
import { getDb, getSQLite } from '~/lib/db/client';
import { getActiveLedgerId, inActiveLedger } from '~/lib/db/ledgerScope';
import { accountsTable, investmentEntriesTable, transactionsTable } from '~/lib/db/schema';
import type { Account, InvestmentHolding } from '~/types';
import { isAccountArchived } from '~/utils/accountArchive';
import { buildRateTable } from '~/utils/currency';
import { dayKeyFromDateLocal } from '~/utils/formatters';
import { nowIso } from '~/utils/id';

import { exchangeRatesRepository } from './exchangeRatesRepository';
import { investmentsRepository } from './investmentsRepository';
import { ledgersRepository } from './ledgersRepository';
import { toAccount } from './mappers';
import { transactionsRepository } from './transactionsRepository';

/**
 * Named after its contribution and day, so two phones that both add one (Cloud
 * Sync) write the same row, wherever the investment was moved meanwhile, and one
 * deleted since is not added again.
 */
export function contributionEntryId(contributionId: string, day: string): string {
  return `${GENERATED_ID}${contributionId}:${day}`;
}

const TRANSFER_SUFFIX = ':transfer';

/** A long history is filled in over several runs, so none of them holds the app up. */
const MOST_AT_ONCE = 400;

/** The open ledger's accounts by id, deleted ones too: one missing may be yet to arrive from another phone. */
function accountsById(ids: string[]): Map<string, Account> {
  return new Map(
    getDb()
      .select()
      .from(accountsTable)
      .where(and(inArray(accountsTable.id, ids), inActiveLedger(accountsTable)))
      .all()
      .map((row) => [row.id, toAccount(row)]),
  );
}

const isClosed = (account: Account | null) =>
  account !== null && (account.deletedAt !== null || isAccountArchived(account));

/**
 * Adds every contribution that has fallen due in the open ledger, each on its
 * own day. One whose accounts are closed stops; one with an account or an
 * exchange rate missing waits for it. The holding is only written to when it
 * stops, so a phone that was offline takes back no change made on another. Returns whether anything changed.
 * `noteFor` titles the transfer that pays for one.
 */
export function runDueContributions(
  noteFor: (holding: InvestmentHolding) => string,
  today: string = dayKeyFromDateLocal(new Date()),
): boolean {
  let changed = dropUnclaimedTransfers();
  const holdings = investmentsRepository.listHoldings().filter(({ contribution }) => contribution);
  if (holdings.length === 0) return changed;
  const reporting = ledgersRepository.activeReportingCurrency().code;
  const rateTable = buildRateTable(reporting, exchangeRatesRepository.listByBase(reporting));
  const accounts = accountsById(
    holdings.flatMap(({ accountId, contribution }) => [
      accountId,
      ...(contribution?.moneyAccountId ? [contribution.moneyAccountId] : []),
    ]),
  );
  let room = MOST_AT_ONCE;

  for (const holding of withAccountNames(holdings, [...accounts.values()])) {
    const contribution = holding.contribution!;
    const account = accounts.get(holding.accountId) ?? null;
    const payer = contribution.moneyAccountId
      ? (accounts.get(contribution.moneyAccountId) ?? null)
      : null;
    if (isClosed(account) || isClosed(payer)) {
      investmentsRepository.setContribution(holding.id, null);
      changed = true;
      continue;
    }
    if (!account || (contribution.moneyAccountId && !payer)) continue;
    const added = contributionDaysAdded(contribution.id);
    const days = dueContributions(contribution, today)
      .days.filter((day) => !added.has(day))
      .slice(0, room);
    if (days.length === 0) continue;
    const trades = days.flatMap((day) => {
      const trade = contributionTrade(holding, account, payer, contribution.amount, day, rateTable);
      return trade ? [trade] : [];
    });
    if (trades.length < days.length) continue;
    room -= days.length;

    getSQLite().withTransactionSync(() => {
      for (const { currency: _currency, moneyAccountId: _payer, transfer, ...trade } of trades) {
        add(
          holding.id,
          contributionEntryId(contribution.id, trade.date),
          trade,
          transfer && { ...transfer, note: noteFor(holding) },
        );
      }
      investmentsRepository.settleMoves([holding.id], nowIso());
    });
    changed = true;
  }
  return changed;
}

/**
 * Two phones can add the same one differently, one paid by a bank and one not
 * tracked since the schedule was changed. Cloud Sync keeps one of the two rows,
 * and a transfer it does not name moved no money, unless another purchase has it
 * now. One the user has touched is theirs.
 */
function dropUnclaimedTransfers(): boolean {
  const unclaimed = getSQLite().getAllSync<{ id: string }>(
    `SELECT tx.id FROM transactions AS tx
     JOIN investment_entries AS entry ON tx.id = entry.id || '${TRANSFER_SUFFIX}'
     WHERE tx.id >= '${GENERATED_ID}' AND tx.id < '${GENERATED_ID.replace(':', ';')}'
       AND tx.deleted_at IS NULL AND tx.ledger_id = ? AND tx.type = 'transfer'
       AND tx.updated_at = tx.created_at AND NOT EXISTS (
         SELECT 1 FROM investment_entries AS claim
         WHERE claim.transaction_id = tx.id AND claim.deleted_at IS NULL
       ) AND entry.transaction_id IS NOT tx.id`,
    [getActiveLedgerId()],
  );
  transactionsRepository.softDeleteMany(unclaimed.map(({ id }) => id));
  return unclaimed.length > 0;
}

type Contributed = NonNullable<ReturnType<typeof contributionTrade>>;

/** The days one was ever added on, those deleted since too. */
export function contributionDaysAdded(contributionId: string): ReadonlySet<string> {
  const prefix = contributionEntryId(contributionId, '');
  return new Set(
    getDb()
      .select({ id: investmentEntriesTable.id })
      .from(investmentEntriesTable)
      // `;` comes right after `:`, so this is every id that starts with it.
      .where(
        and(
          gte(investmentEntriesTable.id, prefix),
          lt(investmentEntriesTable.id, `${prefix.slice(0, -1)};`),
        ),
      )
      .all()
      .map(({ id }) => id.slice(prefix.length)),
  );
}

/** Writes one contribution, with the transfer that pays for it. */
function add(
  holdingId: string,
  id: string,
  trade: Omit<Contributed, 'currency' | 'moneyAccountId' | 'transfer'>,
  transfer: (NonNullable<Contributed['transfer']> & { note: string }) | null,
) {
  const db = getDb();
  const transactionId = transfer ? `${id}${TRANSFER_SUFFIX}` : null;
  if (transfer && transactionId) {
    // Its other half can have arrived from another phone first.
    const paid = db
      .select({ deletedAt: transactionsTable.deletedAt })
      .from(transactionsTable)
      .where(eq(transactionsTable.id, transactionId))
      .get();
    // Deleted there: that day's was made and taken back.
    if (paid?.deletedAt) return;
    if (!paid) {
      transactionsRepository.createWithId(transactionId, {
        ...transfer,
        type: 'transfer',
        date: trade.date,
        // Nobody's own, so every phone of a shared ledger writes the same row.
        createdBy: null,
        memberId: null,
      });
    }
  }
  investmentsRepository.insertEntry(holdingId, { ...trade, id, transactionId }, nowIso());
}
