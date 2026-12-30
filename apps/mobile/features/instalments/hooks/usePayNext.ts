import { useCallback } from 'react';
import { Alert } from 'react-native';

import { useApp } from '~/context/AppContext';
import { I18n } from '~/lib/i18n';
import { formatAmount } from '~/utils/formatters';

import type { InstalmentProgress } from '../lib/instalmentPlan';

/** Asks, then makes a plan's next payment today. The card stamps itself. */
export function usePayNext(): (plan: InstalmentProgress) => void {
  const { settings, getAccountById, payNextInstalment } = useApp();
  return useCallback(
    (plan) => {
      if (!plan.next) return;
      const amount = formatAmount(plan.next.amount, settings, { currencyCode: plan.rule.currency });
      const account = plan.rule.accountId ? getAccountById(plan.rule.accountId) : undefined;
      Alert.alert(
        I18n.t('instalments.pay_early_title', { amount }),
        // Said with the account: on a card's plan, "Pay now" reads as paying the card off.
        account
          ? I18n.t('instalments.pay_early_message_account', { account: account.name })
          : I18n.t('instalments.pay_early_message'),
        [
          { text: I18n.t('common.cancel'), style: 'cancel' },
          { text: I18n.t('instalments.pay_now'), onPress: () => payNextInstalment(plan.rule.id) },
        ],
      );
    },
    [getAccountById, payNextInstalment, settings],
  );
}
