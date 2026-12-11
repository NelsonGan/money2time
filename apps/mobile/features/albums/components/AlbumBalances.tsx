import { ArrowRight, Check, ChevronRight, Plus, Undo2 } from 'lucide-react-native';
import React, { useMemo, useState, useSyncExternalStore } from 'react';
import { Alert, Pressable, View } from 'react-native';

import { EmptyState } from '~/components/feedback/EmptyState';
import { LoadingDots } from '~/components/feedback/LoadingDots';
import { Text } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { PersonAvatar } from '~/features/transactions/components/PersonAvatar';
import {
  type SettleUpConfirmContent,
  SettleUpConfirmSheet,
} from '~/features/transactions/components/SettleUpConfirmSheet';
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
import { offBillPairKey, useGroupDebts } from '../hooks/useGroupDebts';
import { useRecordPaymentAllowed } from '../hooks/useRecordPaymentAllowed';
import type { GroupDebt } from '../lib/groupDebts';
import { offBillRecordings } from '../lib/offBillPayments';
import { selfNet } from '../lib/selfNet';
import { listGroupSettlements, subscribeAlbumGroups } from '../services/albumGroupStore';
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

/**
 * A shared album's Balances: what the user is owed or owes across the
 * album's bills, then the whole group's debts (simplified when the group has
 * that on) and what the group spent. Nothing here is converted: every figure
 * is in its bills' own currency, each currency apart.
 */
export function AlbumBalances({ albumId, group, onOpenPerson }: AlbumBalancesProps) {
  const { settleGroupDebt, undoGroupRecording } = useApp();
  const canRecord = useRecordPaymentAllowed();
  const colors = useThemeColors();
  const me = useSelfPerson();
  // The roll-up of the album's own bills: who has a page here, and who is
  // settled. Only a shared album's page has this tab, so only it pays for it.
  const summary = useSettleUpSummary(albumId);
  const groupId = group.share?.ledgerId ?? null;
  const selfId = group.self?.id ?? null;
  const shared = useGroupDebts(groupId, selfId);
  /** The simplified debt being settled, while its sheet is open. */
  const [settling, setSettling] = useState<GroupDebt | null>(null);
  /** Record a payment's sheet is open. */
  const [recording, setRecording] = useState(false);
  const settlements = useSyncExternalStore(subscribeAlbumGroups, () =>
    listGroupSettlements(groupId),
  );
  // Recordings with money on no bill: no entry undoes them, so they are listed here.
  const recordings = useMemo(() => offBillRecordings(settlements), [settlements]);

  const view = useMemo(() => {
    const openPerson = (personKey: string, currency: string, byCurrency: boolean) =>
      onOpenPerson(personKey, byCurrency ? currency : undefined);

    if (!group.share) {
      // Offline split album: balances come straight from this album's split
      // bills in the local ledger, grouped by currency without conversion.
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
                onPress: () => openPerson(person.key, entry.currency, byCurrency),
              };
            }),
        )
        .sort(
          (a, b) =>
            rankOf(a) - rankOf(b) ||
            b.amount - a.amount ||
            Number(!a.fromName && !a.toName) - Number(!b.fromName && !b.toName),
        );

      const settledRows = summary.people.flatMap((person): SettledRow[] => {
        if (!byCurrency) {
          return person.netByCurrency.length === 0
            ? [{ key: person.key, person, even: person.unpaidBillCount > 0 }]
            : [];
        }
        const owing = new Set(person.netByCurrency.map((entry) => entry.currency));
        return [...new Set(person.bills.map((bill) => bill.currency))]
          .filter((currency) => !owing.has(currency))
          .map((currency) => ({
            key: `${currency}:${person.key}`,
            person,
            currency,
            even: person.bills.some((bill) => bill.currency === currency && !bill.paidAt),
          }));
      });

      return {
        currencies,
        byCurrency,
        nets,
        open: summary.billCount > 0 || nets.length > 0,
        rows,
        settledRows,
        spending: new Map<string, { total: number; selfPaid: number; selfShare: number }>(),
        empty: rows.length === 0 && settledRows.length === 0,
      };
    }

    if (!shared) return null;
    // Debts, spending and the user's net never add across currencies: with
    // more than one, each currency is its own section under a chip, so a
    // dollar debt is not read as ringgit beside it. The reporting currency
    // comes first.
    const currencies = [
      ...new Set([
        ...shared.debts.map((debt) => debt.currency),
        ...shared.spending.keys(),
        ...summary.people.flatMap((person) => person.netByCurrency.map((entry) => entry.currency)),
      ]),
    ].sort(currencyOrder(summary.reportingCurrency));
    const byCurrency = currencies.length > 1;
    // The user's net in each currency, in the sections' order: the group's,
    // what the user owes or is owed there, payments past a share and on
    // deleted bills included (`openShares`). The Balances page lists the
    // album with the same figure.
    const nets = selfNet(shared.debts, selfId, summary.reportingCurrency).byCurrency;
    const names = new Map(group.members.map((member) => [member.id, member.name]));
    const nameOf = (memberId: string) => names.get(memberId) ?? null;

    // Two other people's debt: recorded as it stands, through no account of
    // the user's, after a yes.
    const confirmOthersPaid = (debt: GroupDebt, fromName: string | null, toName: string | null) => {
      void triggerHaptic('selection');
      const someone = I18n.t('transactions.settleUp.someone');
      Alert.alert(
        I18n.t('albums.balances.record_others_title'),
        I18n.t('albums.balances.record_others_body', {
          from: fromName ?? someone,
          to: toName ?? someone,
          amount: formatIn(debt.amount, debt.currency),
        }),
        [
          { text: I18n.t('common.cancel'), style: 'cancel' },
          {
            text: I18n.t('albums.balances.record_others_confirm'),
            onPress: () => {
              if (groupId) void settleGroupDebt(groupId, debt, null);
            },
          },
        ],
      );
    };

    // Who has a page here, in which currency: the album's bills with them.
    const pages = new Set(
      summary.people.flatMap((person) =>
        person.bills.map((bill) => `${person.key}:${bill.currency}`),
      ),
    );
    const rows = shared.debts
      .map((debt): DebtRow => {
        const mine = debt.to === selfId ? 'owed' : debt.from === selfId ? 'owe' : null;
        const fromName = nameOf(debt.from);
        const toName = nameOf(debt.to);
        const personKey = debtPartyKey(mine === 'owed' ? fromName : toName);
        // The person's page lists this album's bills with them in the debt's
        // currency; a member with none here yet (renamed since, or nameless)
        // is settled as the debt stands instead of opening a page that would
        // find nobody.
        const hasPage = pages.has(`${personKey}:${debt.currency}`);
        return {
          key: `${debt.currency}:${debt.from}:${debt.to}`,
          mine,
          fromName,
          toName,
          amount: debt.amount,
          amountText: formatIn(debt.amount, debt.currency),
          currency: debt.currency,
          // Anyone in the album records a payment. The user's own: a
          // simplified debt is settled as it stands, a pair's own on the
          // person's page, beside its bills, unless some of it is owed on
          // payments made on no bill, which no page lists.
          // Between two others: recorded as it stands, through no account.
          onPress: !mine
            ? () => confirmOthersPaid(debt, fromName, toName)
            : shared.simplified ||
                !hasPage ||
                shared.offBill.has(offBillPairKey(debt.currency, debt.from, debt.to))
              ? () => setSettling(debt)
              : () => openPerson(personKey, debt.currency, byCurrency),
        };
      })
      // The user's own first (what they are owed, then what they owe), the
      // larger first within each, and someone unnamed last on a tie.
      .sort(
        (a, b) =>
          rankOf(a) - rankOf(b) ||
          b.amount - a.amount ||
          Number(!a.fromName || !a.toName) - Number(!b.fromName || !b.toName),
      );

    // What is settled or level with each person (nothing to pay either way):
    // their bills in the album are reached from here. With several currencies
    // it goes per currency, as the lines above do, so a person who still owes
    // in one currency is found here for the others.
    const settledRows = summary.people.flatMap((person): SettledRow[] => {
      if (!byCurrency) {
        return person.netByCurrency.length === 0
          ? [{ key: person.key, person, even: person.unpaidBillCount > 0 }]
          : [];
      }
      const owing = new Set(person.netByCurrency.map((entry) => entry.currency));
      return [...new Set(person.bills.map((bill) => bill.currency))]
        .filter((currency) => !owing.has(currency))
        .map((currency) => ({
          key: `${currency}:${person.key}`,
          person,
          currency,
          even: person.bills.some((bill) => bill.currency === currency && !bill.paidAt),
        }));
    });

    return {
      currencies,
      byCurrency,
      nets,
      open: summary.billCount > 0 || nets.length > 0,
      rows,
      settledRows,
      spending: shared.spending,
      // Before the album's first split bill there is no balance to state.
      empty: rows.length === 0 && summary.people.length === 0 && shared.spending.size === 0,
    };
  }, [group.members, group.share, groupId, onOpenPerson, selfId, settleGroupDebt, shared, summary]);

  const settleContent = useMemo<SettleUpConfirmContent | null>(() => {
    if (!settling) return null;
    const receive = settling.to === selfId;
    const name =
      group.members.find((member) => member.id === (receive ? settling.from : settling.to))?.name ??
      null;
    const shown = name ?? I18n.t('transactions.settleUp.someone');
    return {
      personKey: debtPartyKey(name),
      personName: name,
      flow: receive ? 'receive' : 'pay',
      caption: I18n.t(
        receive ? 'transactions.settleUp.person_pays_you' : 'transactions.settleUp.you_pay_person',
        { name: shown },
      ),
      amountText: formatCurrency(settling.amount, currencySymbolForCode(settling.currency)),
      partial: { full: settling.amount, prefix: currencySymbolForCode(settling.currency) },
      confirmLabel: I18n.t('transactions.settleUp.settle_up'),
    };
  }, [group.members, selfId, settling]);

  // Joined, and not on the album's list yet: they are being added as
  // themselves (`syncAlbumGroups`).
  if ((group.share && (!group.self || !shared)) || !view) {
    return (
      <View className="items-center px-5 pt-8">
        <LoadingDots />
      </View>
    );
  }
  const { currencies, byCurrency, nets, open, rows, settledRows, spending, empty } = view;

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
    canRecord && groupId && selfId && group.members.length > 1 ? (
      <Pressable
        onPress={() => {
          void triggerHaptic('selection');
          setRecording(true);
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

  const nameOfMember = (memberId: string) =>
    memberId === selfId
      ? null
      : (group.members.find((member) => member.id === memberId)?.name ?? null);
  const confirmUndo = (line: string, settlementId: string) => {
    void triggerHaptic('selection');
    Alert.alert(I18n.t('albums.balances.record_undo_title'), line, [
      { text: I18n.t('common.cancel'), style: 'cancel' },
      {
        text: I18n.t('albums.balances.record_undo'),
        style: 'destructive',
        onPress: () => {
          if (groupId) void undoGroupRecording(groupId, settlementId);
        },
      },
    ]);
  };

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

      {recordings.length > 0 ? (
        <View className="overflow-hidden rounded-2xl border border-border/15 bg-secondary/20">
          <Text variant="label" tone="muted" className="px-4 pb-1 pt-3">
            {I18n.t('albums.balances.record_list_title')}
          </Text>
          {recordings.map((item) => {
            const fromName = nameOfMember(item.from);
            const toName = nameOfMember(item.to);
            const line = I18n.t('albums.activity.paid', {
              from: item.from === selfId ? I18n.t('albums.activity.you') : shown(fromName),
              to: item.to === selfId ? I18n.t('albums.activity.you_lower') : shown(toName),
              money: formatIn(item.amount, item.currency),
            });
            return (
              <View
                key={item.settlementId}
                className="flex-row items-center gap-2.5 px-4 py-2.5"
                testID={`album-recording-${item.settlementId}`}
              >
                <View className="flex-row items-center gap-1">
                  {avatar(fromName, item.from === selfId)}
                  <ArrowRight size={12} color={colors.textMuted} />
                  {avatar(toName, item.to === selfId)}
                </View>
                <Text variant="caption" numberOfLines={2} className="flex-1">
                  {line}
                </Text>
                <Pressable
                  onPress={() => confirmUndo(line, item.settlementId)}
                  accessibilityRole="button"
                  accessibilityLabel={`${I18n.t('albums.balances.record_undo')}, ${line}`}
                  hitSlop={8}
                  className="flex-row items-center gap-1 active:opacity-70"
                >
                  <Undo2 size={14} color={colors.textMuted} />
                  <Text variant="caption" tone="muted">
                    {I18n.t('albums.balances.record_undo')}
                  </Text>
                </Pressable>
              </View>
            );
          })}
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
          visible={recording}
          members={group.members}
          selfId={selfId}
          debts={shared?.pairwise ?? []}
          currencies={currencies.length ? currencies : [summary.reportingCurrency]}
          onClose={() => setRecording(false)}
          onConfirm={(payment, accountId) => {
            setRecording(false);
            void settleGroupDebt(groupId, payment, accountId, { record: true });
          }}
        />
      ) : null}

      <SettleUpConfirmSheet
        content={settleContent}
        onClose={() => setSettling(null)}
        onConfirm={(accountId, amount) => {
          if (groupId && settling) {
            void settleGroupDebt(
              groupId,
              { ...settling, amount: amount ?? settling.amount },
              accountId,
            );
          }
          setSettling(null);
        }}
      />
    </View>
  );
}
