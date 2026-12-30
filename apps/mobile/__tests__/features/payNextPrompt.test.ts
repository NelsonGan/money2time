import { Alert } from 'react-native';

import { usePayNext } from '~/features/instalments/hooks/usePayNext';
import type { InstalmentProgress } from '~/features/instalments/lib/instalmentPlan';

jest.mock('react', () => ({
  ...jest.requireActual('react'),
  useCallback: (callback: unknown) => callback,
}));
jest.mock('react-native', () => ({ Alert: { alert: jest.fn() } }));
jest.mock('~/utils/formatters', () => ({ formatAmount: () => 'RM100.00' }));
jest.mock('~/lib/i18n', () => ({
  I18n: {
    t: (key: string, values?: Record<string, string>) =>
      values?.account ? `${key}:${values.account}` : key,
  },
}));
const mockPay = jest.fn();
jest.mock('~/context/AppContext', () => ({
  useApp: () => ({
    settings: {},
    payNextInstalment: mockPay,
    getAccountById: (id: string) => (id === 'card' ? { name: 'Travel Card' } : undefined),
  }),
}));

const plan = (accountId: string | null) =>
  ({
    next: { amount: 100 },
    rule: { id: 'plan', accountId, currency: 'MYR' },
  }) as InstalmentProgress;
const message = () => jest.mocked(Alert.alert).mock.lastCall?.[1];

it('says which account the payment is an expense on', () => {
  usePayNext()(plan('card'));
  expect(message()).toBe('instalments.pay_early_message_account:Travel Card');
  expect(mockPay).not.toHaveBeenCalled();
});

it('names no account when it is gone', () => {
  usePayNext()(plan('deleted'));
  expect(message()).toBe('instalments.pay_early_message');
});
