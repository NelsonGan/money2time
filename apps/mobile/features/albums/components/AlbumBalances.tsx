import { ArrowRight, Check, ChevronRight, Plus } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { EmptyState } from '~/components/feedback/EmptyState';
import { LoadingDots } from '~/components/feedback/LoadingDots';
import { Text } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { PersonAvatar } from '~/features/transactions/components/PersonAvatar';
import { debtPartyKey } from '~/features/transactions/lib/debtParty';
import { currencyOrder } from '~/features/transactions/lib/settleUp';
import { useSettleUpSummary } from '~/features/transactions/lib/useSettleUpSummary';
import { useSelfPerson } from '~/hooks/useSelfPerson';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { PersonDebt } from '~/types';
import { cn } from '~/utils';
import { currencySymbolForCode } from '~/utils/currency';
import { formatCurrency } from '~/utils/formatters';

import type { AlbumGroup } from '../hooks/useAlbumGroup';
import { useGroupDebts } from '../hooks/useGroupDebts';
import { albumRatesInto, rateTableWithAlbumRates } from '../lib/albumRates';
import { type GroupDebt, settlesGroupDebt } from '../lib/groupDebts';
import { selfNet } from '../lib/selfNet';
import { RecordPaymentSheet } from './RecordPaymentSheet';

interface AlbumBalancesProps {
  albumId: string;
  /** The album's group: this mounts only for a shared album (`group.available`). */
  group: AlbumGroup;
  /**
   * Opens the person's page, with only this album's bills: only those in
   * `currency` when the line was one currency's of several.
   */
  onOpenPerson: (personKey: string, currency?: string) => void;
}

/** A line of "Settled up": a person, or one currency's bills with them. */
interface SettledRow {
  key: string;
  person: PersonDebt;
  /** Set when the album has several currencies: the page opens on it. */
  currency?: string;
  /** Bills open both ways that come to nothing: not paid, just level. */
  even: boolean;
}

/** A line of "Who owes whom". */
interface DebtRow {
  key: string;
  /** How the debt is the user's: owed to them, owed by them, or between two others. */
  mine: 'owed' | 'owe' | null;
  /** The two people's names; the user's side is not read. */
  fromName: string | null;
  toName: string | null;
  /** In `currency`, never converted. */
  amount: number;
  amountText: string;
  /** The debt's currency: the rows are grouped by it. */
  currency: string;
  onPress: () => void;
}

// Money, whatever the display mode: a balance is what changes hands, in the
// currency it is owed in.
const formatIn = (amount: number, currency: string) =>
  formatCurrency(amount, currencySymbolForCode(currency));

const rankOf = (row: Pick<DebtRow, 'mine'>) => ['owed', 'owe', null].indexOf(row.mine);
/** Whether the other side of a row has no name; the user's own side is never read. */
const unnamed = (row: DebtRow) =>
  row.mine === 'owed'
    ? !row.fromName
    : row.mine === 'owe'
      ? !row.toName
      : !row.fromName || !row.toName;
/** The user's own first (owed, then owing), the larger first, someone unnamed last on a tie. */
const byRow = (a: DebtRow, b: DebtRow) =>
  rankOf(a) - rankOf(b) || b.amount - a.amount || Number(unnamed(a)) - Number(unnamed(b));

/**
 * The people with nothing to pay either way, in the currencies they have
 * bills in with the user: one row each, or one per currency when the album
 * has several (a person who still owes in one is found here for the others).
 * `owes`: they owe or are owed in that currency. `level`: their bills there
 * are open both ways and come to nothing.
 */
function settledRowsOf(
  people: readonly PersonDebt[],
  byCurrency: boolean,
  owes: (person: PersonDebt, currency: string) => boolean,
  level: (person: PersonDebt, currency: string) => boolean,
): SettledRow[] {
  return people.flatMap((person) => {
    const currencies = [...new Set(person.bills.map((bill) => bill.currency))];
    if (!byCurrency) {
      const [currency] = currencies;
      return currency && !owes(person, currency)
        ? [{ key: person.key, person, even: level(person, currency) }]
        : [];
    }
    return currencies
      .filter((currency) => !owes(person, currency))
      .map((currency) => ({
        key: `${currency}:${person.key}`,
        person,
        currency,
        even: level(person, currency),
      }));
  });
}

/**
 * An album's Balances: what the user is owed or owes across its bills, then
 * who owes whom and what the group spent. Nothing here is converted: every
 * figure is in its bills' own currency, each currency apart.
 *
 * A shared album's figures are its group's (`useGroupDebts`), the same on
 * every phone: a row records a payment for that debt. An album of the user's
 * own reads its split bills in their ledger, and a row opens the person.
 */
export function AlbumBalances({ albumId, group, onOpenPerson }: AlbumBalancesProps) {
  const { settleGroupDebt, rateTable, albums, settings } = useApp();
  // The rates the album prices its entries at, for a payment into an account
  // of another currency.
  const album = albums.find((item) => item.id === albumId);
  const fxRates = album?.fxRates;
  const albumRateTable = useMemo(
    () =>
      rateTableWithAlbumRates(rateTable, {
        base: settings.currencyCode,
        rates: albumRatesInto(fxRates, settings.currencyCode),
      }),
    [fxRates, rateTable, settings.currencyCode],
  );
  const colors = useThemeColors();
  const me = useSelfPerson();
  // The album's own bills by person: the people with a page here.
  const summary = useSettleUpSummary(albumId);
  const groupId = group.share?.ledgerId ?? null;
  const selfId = group.self?.id ?? null;
  const shared = useGroupDebts(groupId, selfId, album?.hideOwnSpending ?? false);
  /** Payment sheet state: null when closed; `prefill` is set when opened from a balance row. */
  const [paymentSheet, setPaymentSheet] = useState<{ prefill: GroupDebt | null } | null>(null);

  const view = useMemo(() => {
    if (!group.share) {
      // An album of the user's own: its split bills in their ledger, grouped
      // by currency without conversion.
      const currencies = [
        ...new Set(
          summary.people.flatMap((person) => [
            ...person.netByCurrency.map((entry) => entry.currency),
            ...person.bills.map((bill) => bill.currency),
          ]),
        ),
      ].sort(currencyOrder(summary.reportingCurrency));
      const byCurrency = currencies.length > 1;
      const nets = summary.netByCurrency.filter((entry) => Math.abs(entry.amount) >= 0.005);
      const rows = summary.people
        .flatMap((person): DebtRow[] =>
          person.netByCurrency
            .filter((entry) => Math.abs(entry.amount) >= 0.005)
            .map((entry): DebtRow => {
              const mine = entry.amount > 0 ? 'owed' : 'owe';
              const abs = Math.abs(entry.amount);
              return {
                key: `${entry.currency}:${person.key}`,
                mine,
                fromName: mine === 'owed' ? person.name : null,
                toName: mine === 'owe' ? person.name : null,
                amount: abs,
                amountText: formatIn(abs, entry.currency),
                currency: entry.currency,
                onPress: () => onOpenPerson(person.key, byCurrency ? entry.currency : undefined),
              };
            }),
        )
        .sort(byRow);
      return {
        currencies,
        paymentCurrencies: currencies,
        byCurrency,
        nets,
        open: summary.billCount > 0 || nets.length > 0,
        rows,
        settledRows: settledRowsOf(
          summary.people,
          byCurrency,
          (person, currency) => person.netByCurrency.some((entry) => entry.currency === currency),
          (person, currency) =>
            person.bills.some((bill) => bill.currency === currency && !bill.paidAt),
        ),
        spending: new Map<string, { total: number; selfPaid: number; selfShare: number }>(),
        empty: rows.length === 0 && summary.people.length === 0,
      };
    }

    if (!shared) return null;
    // Debts, spending and the user's net never add across currencies: with
    // more than one, each currency is its own section under a chip, so a
    // dollar debt is not read as ringgit beside it. The reporting currency
    // comes first.
    const currencies = [
      ...new Set([...shared.debts.map((debt) => debt.currency), ...shared.spending.keys()]),
    ].sort(currencyOrder(summary.reportingCurrency));
    const byCurrency = currencies.length > 1;
    // The user's net in each currency: what they owe or are owed in the
    // group, payments past a share and on deleted bills included
    // (`openShares`). The Balances page lists the album with the same figure.
    const nets = selfNet(shared.debts, selfId, summary.reportingCurrency).byCurrency;
    const names = new Map(group.members.map((member) => [member.id, member.name]));
    const nameOf = (memberId: string) => names.get(memberId) ?? null;
    const rows = shared.debts
      .map((debt): DebtRow => {
        const mine = debt.to === selfId ? 'owed' : debt.from === selfId ? 'owe' : null;
        return {
          key: `${debt.currency}:${debt.from}:${debt.to}`,
          mine,
          fromName: nameOf(debt.from),
          toName: nameOf(debt.to),
          amount: debt.amount,
          amountText: formatIn(debt.amount, debt.currency),
          currency: debt.currency,
          // Anyone in the album records a payment for any debt, as it stands.
          onPress: () => setPaymentSheet({ prefill: debt }),
        };
      })
      .sort(byRow);
    // The person's page is found by name (`debtPartyKey`), in each currency:
    // whom the user owes or is owed by there, and whom they have bills open
    // both ways with.
    const withSelf = (items: readonly { from: string; to: string; currency: string }[]) =>
      new Set(
        items.flatMap((item) => {
          const other = item.to === selfId ? item.from : item.from === selfId ? item.to : null;
          return other ? [`${debtPartyKey(nameOf(other))}:${item.currency}`] : [];
        }),
      );
    const owing = withSelf(shared.debts);
    const openWith = withSelf(shared.open);
    return {
      currencies,
      // A payment can be in any of the group's currencies, also one only the
      // user's own hidden bills are in.
      paymentCurrencies: [...new Set([...currencies, ...shared.billCurrencies])].sort(
        currencyOrder(summary.reportingCurrency),
      ),
      byCurrency,
      nets,
      open: openWith.size > 0,
      rows,
      settledRows: settledRowsOf(
        summary.people,
        byCurrency,
        (person, currency) => owing.has(`${person.key}:${currency}`),
        (person, currency) => openWith.has(`${person.key}:${currency}`),
      ),
      spending: shared.spending,
      // Before the album's first bill there is no balance to state. Hiding the
      // user's own bills does not make it empty: Record a payment stays.
      empty: rows.length === 0 && summary.people.length === 0 && shared.billCurrencies.length === 0,
    };
  }, [group.members, group.share, onOpenPerson, selfId, shared, summary]);

  // Joined, and not on the album's list yet: they are being added as
  // themselves (`syncAlbumGroups`).
  if ((group.share && (!group.self || !shared)) || !view) {
    return (
      <View className="items-center px-5 pt-8">
        <LoadingDots />
      </View>
    );
  }
  const {
    currencies,
    paymentCurrencies,
    byCurrency,
    nets,
    open,
    rows,
    settledRows,
    spending,
    empty,
  } = view;

  const avatar = (name: string | null, isSelf: boolean) => (
    <PersonAvatar
      name={isSelf ? me.name : name}
      partyKey={isSelf ? null : debtPartyKey(name)}
      size={26}
      imageUri={isSelf ? me.avatarUri : null}
    />
  );
  const shown = (name: string | null) => name ?? I18n.t('transactions.settleUp.someone');

  const debtRow = (row: DebtRow, index: number) => {
    const sentence =
      row.mine === 'owed'
        ? I18n.t('albums.balances.owes_you', { name: shown(row.fromName) })
        : row.mine === 'owe'
          ? I18n.t('transactions.settleUp.section_you_owe', { name: shown(row.toName) })
          : I18n.t('albums.balances.owes', {
              from: shown(row.fromName),
              to: shown(row.toName),
            });
    return (
      <Pressable
        key={row.key}
        onPress={() => {
          void triggerHaptic('selection');
          row.onPress();
        }}
        accessibilityRole="button"
        accessibilityLabel={`${sentence}, ${row.amountText}`}
        className={cn(
          'flex-row items-center gap-2.5 px-4 py-3 active:opacity-70',
          index > 0 ? 'border-t border-border/15' : '',
        )}
      >
        <View className="flex-row items-center gap-1">
          {avatar(row.fromName, row.mine === 'owe')}
          <ArrowRight size={12} color={colors.textMuted} />
          {avatar(row.toName, row.mine === 'owed')}
        </View>
        <Text
          variant="caption"
          tone={row.mine ? undefined : 'muted'}
          // Small, and on two lines when it must: long names stay whole.
          numberOfLines={2}
          className="flex-1"
        >
          {sentence}
        </Text>
        <Text
          variant="caption"
          className={
            row.mine === 'owed'
              ? 'text-success'
              : row.mine === 'owe'
                ? 'text-destructive'
                : 'text-muted-foreground'
          }
        >
          {row.amountText}
        </Text>
        <ChevronRight size={16} color={colors.textMuted} />
      </Pressable>
    );
  };

  const settledRow = (row: SettledRow) => (
    <Pressable
      key={row.key}
      onPress={() => {
        void triggerHaptic('selection');
        onOpenPerson(row.person.key, row.currency);
      }}
      accessibilityRole="button"
      className="flex-row items-center gap-2.5 px-4 py-2.5 active:opacity-70"
    >
      <View style={{ opacity: 0.55 }}>{avatar(row.person.name, false)}</View>
      <Text variant="caption" tone="muted" numberOfLines={1} className="flex-1">
        {shown(row.person.name)}
      </Text>
      {row.even ? (
        <Text variant="caption" tone="muted">
          {I18n.t('transactions.settleUp.even_tag')}
        </Text>
      ) : (
        <Check size={16} color={colors.success} />
      )}
      <ChevronRight size={16} color={colors.textMuted} />
    </Pressable>
  );

  const currencyHeader = (currency: string) => {
    const symbol = currencySymbolForCode(currency);
    return (
      <View className="flex-row items-center gap-2.5">
        <View className="rounded-full bg-secondary/70 px-3 py-1">
          <Text variant="caption" className="font-semibold">
            {symbol === currency ? currency : `${currency} · ${symbol}`}
          </Text>
        </View>
        <View className="h-px flex-1 bg-border/30" />
      </View>
    );
  };

  const tile = (label: string, value: string) => (
    <View className="flex-1 gap-0.5 rounded-xl bg-secondary/40 px-3 py-2.5">
      <Text variant="caption" tone="muted" numberOfLines={1}>
        {label}
      </Text>
      <Text variant="bodyStrong" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
        {value}
      </Text>
    </View>
  );

  // Before the album's first split bill: an empty placeholder instead of
  // "All settled up".
  if (empty) {
    return (
      <EmptyState
        title={I18n.t('albums.balances.empty_title')}
        mascotMood="curious"
        animateIn={false}
      />
    );
  }

  // Record a payment: any member paid any other any amount, on no debt first.
  // A small chip beside "Who owes whom", so the debts stay the page's subject.
  const recordButton =
    groupId && selfId && group.members.length > 1 ? (
      <Pressable
        onPress={() => {
          void triggerHaptic('selection');
          setPaymentSheet({ prefill: null });
        }}
        accessibilityRole="button"
        accessibilityLabel={I18n.t('albums.balances.record_payment')}
        hitSlop={8}
        testID="album-record-payment"
        className="flex-row items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 active:opacity-70"
      >
        <Plus size={13} color={colors.primary} strokeWidth={2.5} />
        <Text variant="caption" className="font-semibold text-primary">
          {I18n.t('albums.balances.record_others_confirm')}
        </Text>
      </Pressable>
    ) : null;

  // What the user is owed or owes in one currency, said by its sign.
  const netLabel = (amount: number) =>
    I18n.t(amount > 0 ? 'transactions.settleUp.hero_owed' : 'transactions.settleUp.you_owe_tag');
  const netTone = (amount: number) => (amount > 0 ? 'text-success' : 'text-destructive');

  return (
    <View className="gap-4 px-5 pt-5">
      {open && nets.length > 1 ? (
        // One figure per currency side by side, each with what it is.
        <View className="flex-row flex-wrap justify-center gap-x-8 gap-y-3">
          {nets.map(({ currency, amount }) => (
            <View
              key={currency}
              accessible
              accessibilityLabel={`${netLabel(amount)}, ${formatIn(Math.abs(amount), currency)}`}
              className="items-center"
            >
              <Text variant="caption" tone="muted">
                {netLabel(amount)}
              </Text>
              <Text variant="heading" className={cn('mt-0.5', netTone(amount))}>
                {formatIn(Math.abs(amount), currency)}
              </Text>
            </View>
          ))}
        </View>
      ) : (
        <View className="items-center">
          <Text variant="caption" tone="muted">
            {!open
              ? I18n.t('transactions.settleUp.hero_settled')
              : nets.length === 0
                ? I18n.t('transactions.settleUp.hero_even')
                : netLabel(nets[0]!.amount)}
          </Text>
          <Text
            variant="title"
            className={cn('mt-1', open && nets.length === 1 ? netTone(nets[0]!.amount) : '')}
          >
            {open && nets.length === 1
              ? formatIn(Math.abs(nets[0]!.amount), nets[0]!.currency)
              : formatIn(0, summary.reportingCurrency)}
          </Text>
        </View>
      )}

      {rows.length > 0 ? (
        <View className="overflow-hidden rounded-2xl border border-border/30 bg-card">
          <View className="flex-row items-center justify-between gap-2 px-4 pb-1 pt-3.5">
            <Text variant="bodyStrong" className="flex-1">
              {I18n.t('albums.balances.who_owes_whom')}
            </Text>
            {recordButton}
          </View>
          {byCurrency
            ? currencies.map((currency) => {
                const inCurrency = rows.filter((row) => row.currency === currency);
                if (inCurrency.length === 0) return null;
                return (
                  <View key={currency}>
                    <View className="px-4 pb-0.5 pt-2.5">{currencyHeader(currency)}</View>
                    {inCurrency.map(debtRow)}
                  </View>
                );
              })
            : rows.map(debtRow)}
        </View>
      ) : null}

      {rows.length === 0 && recordButton ? (
        <View className="flex-row justify-end">{recordButton}</View>
      ) : null}

      {settledRows.length > 0 ? (
        <View className="overflow-hidden rounded-2xl border border-border/15 bg-secondary/20">
          <Text variant="label" tone="muted" className="px-4 pb-1 pt-3">
            {I18n.t('transactions.settleUp.settled_up')}
          </Text>
          {byCurrency
            ? currencies.map((currency) => {
                const inCurrency = settledRows.filter((row) => row.currency === currency);
                if (inCurrency.length === 0) return null;
                return (
                  <View key={currency}>
                    <View className="px-4 pb-0.5 pt-2">{currencyHeader(currency)}</View>
                    {inCurrency.map(settledRow)}
                  </View>
                );
              })
            : settledRows.map(settledRow)}
        </View>
      ) : null}

      {spending.size > 0 ? (
        <View className="gap-2.5 rounded-2xl border border-border/30 bg-card px-4 py-3.5">
          <Text variant="bodyStrong">{I18n.t('albums.balances.group_spending')}</Text>
          {currencies.map((currency) => {
            const spent = spending.get(currency);
            if (!spent) return null;
            return (
              <View key={currency} className={cn('gap-2', byCurrency ? 'pt-1' : '')}>
                {byCurrency ? currencyHeader(currency) : null}
                <View className="flex-row gap-2">
                  {tile(
                    I18n.t('transactions.settleUp.receipt_total_label'),
                    formatIn(spent.total, currency),
                  )}
                  {tile(
                    I18n.t('transactions.settleUp.you_paid'),
                    formatIn(spent.selfPaid, currency),
                  )}
                  {tile(I18n.t('albums.balances.your_share'), formatIn(spent.selfShare, currency))}
                </View>
              </View>
            );
          })}
        </View>
      ) : null}

      {groupId && selfId ? (
        <RecordPaymentSheet
          visible={paymentSheet !== null}
          members={group.members}
          selfId={selfId}
          open={shared?.open ?? []}
          simplified={shared?.simplified ?? false}
          currencies={paymentCurrencies.length ? paymentCurrencies : [summary.reportingCurrency]}
          prefill={paymentSheet?.prefill ?? null}
          rateTable={albumRateTable}
          onClose={() => setPaymentSheet(null)}
          onConfirm={(payment, accountId, _accountChosen, accountAmount) => {
            const prefilled = Boolean(paymentSheet?.prefill);
            setPaymentSheet(null);
            const settle =
              !!shared &&
              settlesGroupDebt(shared.debts, payment, {
                simplified: shared.simplified,
                prefilled,
              });
            void settleGroupDebt(
              groupId,
              payment,
              accountId,
              settle ? { accountAmount } : { record: true, accountAmount },
            );
          }}
        />
      ) : null}
    </View>
  );
}
