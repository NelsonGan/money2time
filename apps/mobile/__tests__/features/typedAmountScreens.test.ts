// Budgets, wages, instalment fees and investments, rendered with stand-ins for
// native views: a test types into a field, saves, and sees what would be stored.

import type { AllocationFooter } from '~/features/budget/components/AllocationEditor';

jest.mock('react', () => jest.requireActual('../helpers/hooksRuntime').hooksReact);
const mockLocale = {
  decimalSeparator: '.' as string | null,
  digitGroupingSeparator: ',' as string | null,
};
jest.mock('expo-localization', () => ({ getLocales: () => [mockLocale] }));
const mockAny = () => jest.requireActual('../helpers/hooksRuntime').anyModule();
jest.mock('react-native', () => ({
  Alert: {},
  Keyboard: { dismiss: jest.fn() },
  Platform: { OS: 'ios', select: () => undefined },
  Pressable: 'Pressable',
  ScrollView: 'ScrollView',
  StyleSheet: { create: (styles: unknown) => styles },
  Text: 'RNText',
  TextInput: 'TextInput',
  View: 'View',
}));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: 'SafeAreaView',
  useSafeAreaInsets: () => ({ bottom: 0 }),
}));
jest.mock('react-native-reanimated', () => mockAny());
jest.mock('react-native-keyboard-controller', () => mockAny());
jest.mock('react-native-sortables', () => mockAny());
jest.mock('react-native-worklets', () => mockAny());
jest.mock('lucide-react-native', () => ({}));
jest.mock('~/components/ui/button', () => ({ Button: 'Button' }));
jest.mock('~/components/ui/text', () => ({ Text: 'Text' }));
jest.mock('~/components/ui/theme-modal', () => ({ ThemeModal: 'ThemeModal' }));
jest.mock('~/components/ui/textInputStyles', () => ({}));
jest.mock('~/hooks/useThemeColors', () => ({ useThemeColors: () => ({}) }));
jest.mock('~/hooks/useSheetColumnStyle', () => ({ useSheetColumnStyle: () => ({}) }));
jest.mock('~/features/investments/hooks/useMoveTargets', () => ({
  useMoveTargets: () => ({ portfolios: [{ id: 'other', name: 'Other' }], canBeSingle: false }),
}));
jest.mock('~/hooks/useProGate', () => ({ useProGate: () => ({ checkLimit: () => true }) }));
jest.mock('~/hooks/useDismissWhenMissing', () => ({ useDismissWhenMissing: () => undefined }));
jest.mock('~/utils', () => ({ cn: () => '' }));
jest.mock('~/utils/fonts', () => ({ FONT: {} }));
jest.mock('~/components/ui', () => ({
  Input: 'Input',
  Text: 'Text',
  SettingsHeader: 'SettingsHeader',
  SettingsActionBar: 'SettingsActionBar',
  FormScrollView: 'FormScrollView',
  ThemeModal: 'ThemeModal',
  useFormValidation: () => ({
    field: () => undefined,
    errorFor: (error: unknown) => error,
    validate: (errors: Record<string, unknown>) => !Object.values(errors).some(Boolean),
  }),
}));
jest.mock('~/features/investments/components/EntryFormLayout', () => ({
  EntryFormLayout: 'EntryFormLayout',
}));
jest.mock('~/features/investments/components/PriceInput', () => ({ PriceInput: 'PriceInput' }));
jest.mock('~/features/investments/components/InvestmentFields', () => ({}));
jest.mock('~/features/investments/components/InvestmentLogo', () => ({}));
jest.mock('~/features/investments/components/RepeatField', () => ({}));
jest.mock('~/features/investments/hooks/useDeleteEntry', () => ({
  useDeleteEntry: () => jest.fn(),
}));
jest.mock('~/features/investments/hooks/useInvestmentMoney', () => ({
  useInvestmentMoney: () => ({ money: String }),
}));
const mockApp: Record<string, any> = {};
const mockFound: Record<string, any> = {};
jest.mock('~/context/AppContext', () => ({ useApp: () => mockApp }));
jest.mock('~/features/investments/hooks/useHoldingEntry', () => ({
  useHoldingEntry: () => mockFound,
}));
jest.mock('~/features/investments/hooks/useInvestmentAccounts', () => ({
  useHolding: () => mockFound,
  useInvestmentAccounts: () => new Map(),
}));
jest.mock('~/lib/repositories/investmentContributions', () => ({
  contributionDaysAdded: () => new Set(),
}));

import { useAllocationDraft as allocationDraft } from '~/features/budget/hooks/useAllocationDraft';
import { CategoryAllocationScreen } from '~/features/budget/screens/CategoryAllocationScreen';
import { InstalmentSheet } from '~/features/instalments/components/InstalmentSheet';
import { interestErrors, newInterest } from '~/features/investments/lib/interestForm';
import { typedPrice } from '~/features/investments/lib/investmentFormat';
import { InvestmentContributionScreen } from '~/features/investments/screens/InvestmentContributionScreen';
import { InvestmentEntryScreen } from '~/features/investments/screens/InvestmentEntryScreen';
import { InvestmentMoveScreen } from '~/features/investments/screens/InvestmentMoveScreen';
import { InvestmentPayoutScreen } from '~/features/investments/screens/InvestmentPayoutScreen';
import { InvestmentSplitScreen } from '~/features/investments/screens/InvestmentSplitScreen';
import {
  counterOf,
  counterReducer,
  NEW_COUNTER,
} from '~/features/settings/components/moneyChanger/counter';
import { WageForm } from '~/features/settings/components/WageForm';
import { parseTaxAmount } from '~/features/taxRelief/lib/format';
import { filledMoney } from '~/utils/typedAmount';

import { renderProvider, resetHooks } from '../helpers/hooksRuntime';

type Props = Record<string, any>;
let tree: any;
let screen: () => unknown;
const render = () => renderProvider(() => (tree = screen()));
function open(component: unknown, props: Props) {
  resetHooks();
  screen = () => (component as (props: Props) => unknown)(props);
  render();
}
/** Opens the form a screen shows once it has found what it is about. */
function openForm(component: unknown, props: Props) {
  open(component, props);
  const { type, props: inner } = tree;
  open(type, inner);
}
function find(match: (type: unknown, props: Props) => boolean, node: any = tree): Props[] {
  if (Array.isArray(node)) return node.flatMap((child) => find(match, child));
  if (!node || typeof node !== 'object') return [];
  const { type, props, children } = node;
  return [...(match(type, props) ? [props] : []), ...find(match, children)];
}
const all = (name: string) => find((type) => type === name);
function typeInto(field: Props, text: string) {
  field.onChangeText(text);
  render();
}
const region = (decimalSeparator: string | null, digitGroupingSeparator: string | null = null) =>
  Object.assign(mockLocale, { decimalSeparator, digitGroupingSeparator });

const saved = jest.fn();
beforeEach(() => {
  saved.mockReset();
  region('.', ',');
  for (const key of Object.keys(mockApp)) delete mockApp[key];
  for (const key of Object.keys(mockFound)) delete mockFound[key];
  Object.assign(mockApp, {
    settings: { currencyCode: 'USD', currencySymbol: '$', locale: 'en' },
    categories: [
      { id: 'food', type: 'expense', name: 'Food', parentId: null },
      { id: 'rent', type: 'expense', name: 'Rent', parentId: null },
      { id: 'lunch', type: 'expense', name: 'Lunch', parentId: 'food' },
    ],
    rateTable: { base: 'USD', rates: { USD: 1 }, asOfDate: null },
    recurringRules: [],
    investmentHoldings: [],
    getTransactionsByAccount: () => [],
  });
});

describe('budgets', () => {
  type Draft = ReturnType<typeof allocationDraft>;
  let draft: Draft;
  const openDraft = (total: number | null, food: number | null, currency = 'USD') => {
    resetHooks();
    screen = () =>
      (draft = allocationDraft({
        categories: mockApp.categories,
        initialTotal: total,
        initialAmounts: (): Record<string, number> => (food === null ? {} : { food }),
        currency,
        onOpenCategoryAllocation: saved,
      }));
    render();
  };
  const typeBudget = (total: string, food: string) => {
    draft.setTotal(total);
    draft.openCategoryAllocation('food');
    saved.mock.calls[0][0].onDone({ food });
    render();
  };

  it.each([
    ['1.200', 'USD', 1200],
    ['1.234,56', 'USD', 1234.56],
    ['1,234.56', 'USD', 1234.56],
    ['12,50', 'USD', 12.5],
    ['1.250', 'KWD', 1.25],
    ['١٬٢٠٠', 'SAR', 1200],
  ])('reads a total and a category of %p in %s', (text, currency, amount) => {
    openDraft(null, null, currency);
    typeBudget(text, text);
    expect(draft.parsedTotal).toBe(amount);
    expect(draft.buildAllocations()).toEqual([{ categoryId: 'food', amount }]);
    expect(draft.allocationsValid).toBe(true);
  });

  it('asks again for a total that is not one amount', () => {
    openDraft(null, null);
    typeBudget('1.2.3', '50');
    expect(draft.parsedTotal).toBe(0);
    expect(draft.allocationsValid).toBe(false);
  });

  it.each(['.', ',', '٫', null])(
    'changes one digit of a saved budget on a phone writing %p',
    (mark) => {
      region(mark);
      openDraft(12.345, 12.345, 'KWD');
      expect(draft.parsedTotal).toBe(12.345);
      expect(draft.buildAllocations()).toEqual([{ categoryId: 'food', amount: 12.345 }]);
      const next = draft.total.slice(0, -1) + '6';
      typeBudget(next, next);
      expect(draft.parsedTotal).toBe(12.346);
      expect(draft.buildAllocations()).toEqual([{ categoryId: 'food', amount: 12.346 }]);
    },
  );

  it('keeps a saved budget exact, also with more decimals than its currency has', () => {
    region(',', '.');
    openDraft(12.345, 12.345);
    expect(draft.parsedTotal).toBe(12.345);
    expect(draft.buildAllocations()).toEqual([{ categoryId: 'food', amount: 12.345 }]);
    draft.openCategoryAllocation('food');
    open(CategoryAllocationScreen, {
      ...saved.mock.calls[0][0],
      onDone: saved,
      onClose: jest.fn(),
    });
    expect(find((_type, props) => !!props && 'saveDisabled' in props)[0].total).toBe(12.345);
  });

  it('does not save a category amount that is not one amount', () => {
    open(CategoryAllocationScreen, {
      categoryId: 'food',
      initialAmounts: { food: '100', lunch: '' },
      filled: {},
      remainingExcludingThis: 0,
      currency: 'USD',
      onDone: saved,
      onClose: jest.fn(),
    });
    const footer = () =>
      find((_type, props) => !!props && 'saveDisabled' in props)[0] as React.ComponentProps<
        typeof AllocationFooter
      >;
    expect(footer().saveDisabled).toBe(false);
    typeInto(all('Input')[1], '1.2.3');
    expect(footer().saveDisabled).toBe(true);
    footer().onSave();
    expect(saved).not.toHaveBeenCalled();
    typeInto(all('Input')[1], '1,5');
    expect(footer().saveDisabled).toBe(false);
  });
});

describe('wage', () => {
  let config: Props;
  const openWage = (wageAmount: number, currency = 'USD') => {
    config = {
      wageType: 'monthly',
      wageAmount,
      hoursWorkedPerWeek: 40,
      workdaysPerWeek: 5,
      commuteMinutesPerWorkday: 0,
    };
    resetHooks();
    screen = () =>
      (WageForm as unknown as (props: Props) => unknown)({
        config,
        currencySymbol: '$',
        currency,
        onChange: (next: Props) => (config = next),
      });
    render();
  };
  const field = () => all('TextInput')[0];

  it.each([
    ['1,200', 'USD', 1200],
    ['1.200', 'USD', 1200],
    ['12,5', 'USD', 12.5],
    ['1,234.56', 'USD', 1234.56],
    ['1.234,56', 'USD', 1234.56],
    ['1.250', 'KWD', 1.25],
    ['٣٬٥٠٠', 'SAR', 3500],
    ['1.2.3', 'USD', 0],
  ])('keeps %p in %s as it is typed, one key at a time', (text, currency, amount) => {
    openWage(0, currency);
    for (let length = 1; length <= text.length; length += 1) {
      typeInto(field(), text.slice(0, length));
      render();
      expect(field().value).toBe(text.slice(0, length));
    }
    expect(config.wageAmount).toBe(amount);
  });

  it('shows a saved wage in the phone’s own mark and leaves it exact', () => {
    region(',', '.');
    openWage(1234.5);
    expect(field().value).toBe('1234,5');
    typeInto(field(), '1234,6');
    expect(config.wageAmount).toBe(1234.6);
    openWage(12.345);
    expect(field().value).toBe('12,35');
    expect(config.wageAmount).toBe(12.345);
  });
});

describe('instalment fee', () => {
  const picked = jest.fn();
  beforeEach(() => picked.mockReset());
  const openFee = (fee: Props | null, currency = 'USD') =>
    open(InstalmentSheet, {
      visible: true,
      value: { count: 3, frequency: 'monthly', amount: null, fee },
      total: 6000,
      currency,
      firstPaymentIso: '2027-01-15',
      onApply: saved,
      onPickFirstPayment: picked,
      onClose: jest.fn(),
    });
  const feeField = () => {
    if (!find((_type, props) => props?.testID === 'instalment-fee-input').length) {
      find((_type, props) => props?.testID === 'instalment-fee-row')[0].onPress();
      render();
    }
    return find((_type, props) => props?.testID === 'instalment-fee-input')[0];
  };
  const added = () => JSON.stringify(tree).includes('instalments.fee_added');

  it.each([
    ['amount', '1,200', 1200],
    ['amount', '1.234,56', 1234.56],
    ['amount', '12,50', 12.5],
    ['percent', '1,125', 1.125],
    ['percent', '1.125', 1.125],
    ['percent', '3,5', 3.5],
  ])('reads a fee in %s of %p', (mode, text, value) => {
    openFee({ mode, value: 1 });
    typeInto(feeField(), text);
    expect(feeField().value).toBe(text);
    const apply = find((_type, props) => props?.testID === 'instalment-sheet-done')[0];
    apply.onPress();
    expect(saved.mock.calls[0][0].fee).toEqual({ mode, value });
    expect(added()).toBe(true);
  });

  it.each([
    ['.', 'amount'],
    [',', 'amount'],
    ['٫', 'amount'],
    [null, 'amount'],
    [',', 'percent'],
  ])('changes one digit of a saved fee on a phone writing %p, in %s', (mark, mode) => {
    region(mark);
    openFee({ mode, value: 1.234 }, 'KWD');
    typeInto(feeField(), feeField().value.slice(0, -1) + '5');
    find((_type, props) => props?.testID === 'instalment-sheet-done')[0].onPress();
    expect(saved.mock.calls[0][0].fee).toEqual({ mode, value: 1.235 });
  });

  it('does not leave for the date with a fee that cannot be read', () => {
    openFee({ mode: 'amount', value: 5 });
    const pickDate = () =>
      find((_type, props) => props?.label === 'instalments.first_payment')[0].onPress();
    typeInto(feeField(), '1.2.3');
    pickDate();
    expect(picked).not.toHaveBeenCalled();
    typeInto(feeField(), '1.2');
    pickDate();
    expect(picked).toHaveBeenCalledWith(
      expect.objectContaining({ fee: { mode: 'amount', value: 1.2 } }),
    );
  });

  it('starts over when the fee changes between a percentage and money', () => {
    const switchTo = (mode: string) => {
      find((_type, props) => props?.testIDPrefix === 'instalment-fee-mode-')[0].onChange(mode);
      render();
    };
    region(',', '.');
    openFee({ mode: 'percent', value: 3.125 });
    typeInto(feeField(), '3,126');
    switchTo('percent_per_payment');
    expect(feeField().value).toBe('3,126');
    switchTo('amount');
    expect(feeField().value).toBe('');
    typeInto(feeField(), '50');
    switchTo('amount');
    expect(feeField().value).toBe('50');
    switchTo('percent');
    expect(feeField().value).toBe('');
  });

  it('says that a fee cannot be read, where it is typed', () => {
    openFee({ mode: 'amount', value: 5 });
    const shown = () => JSON.stringify(tree).includes('form_errors.amount_invalid');
    typeInto(feeField(), '1.2');
    expect(shown()).toBe(false);
    typeInto(feeField(), '1.2.3');
    expect(shown()).toBe(true);
  });

  it('keeps a saved fee exact, and applies nothing that is not one amount', () => {
    region(',', '.');
    openFee({ mode: 'amount', value: 12.345 });
    const apply = () => find((_type, props) => props?.testID === 'instalment-sheet-done')[0];
    apply().onPress();
    expect(saved.mock.calls[0][0].fee).toEqual({ mode: 'amount', value: 12.345 });
    typeInto(feeField(), '1.2.3');
    expect(apply().disabled).toBe(true);
  });
});

describe('investments', () => {
  const holding = (unit: string, currency = 'USD') => ({
    id: 'h',
    accountId: 'p',
    name: 'Thing',
    kind: unit === 'value' ? 'other' : 'stock',
    unit,
    currency,
    interest: null,
    contribution: null,
  });
  const line = (over: Props) => ({
    id: 'e',
    holdingId: 'h',
    type: 'buy',
    date: '2026-01-05',
    quantity: 10,
    price: 5,
    fee: 0,
    cashAmount: null,
    transactionId: null,
    source: null,
    moveId: null,
    createdAt: '2026-01-05T00:00:00.000Z',
    ...over,
  });
  const show = (unit: string, entry: Props | null, currency = 'USD') => {
    mockFound.view = { account: { id: 'p', currency }, cash: 0, solo: false };
    mockFound.item = {
      holding: holding(unit, currency),
      entries: [line({ id: 'first', quantity: 100 })],
      position: { quantity: 100 },
      earning: false,
    };
    mockFound.entry = entry;
    mockApp.saveInvestmentTrade = (_id: string, trade: unknown) => saved(trade);
    mockApp.setInvestmentPrices = saved;
    mockApp.rateTable = { base: currency, rates: { [currency]: 1 }, asOfDate: null };
  };
  const openEntry = (kind: string, props: Props = {}) =>
    openForm(InvestmentEntryScreen, { holdingId: 'h', type: kind, onClose: jest.fn(), ...props });
  const save = () => all('EntryFormLayout')[0].onSave();

  it.each([
    ['.', '1,200', 1200],
    ['.', '1.234', 1.234],
    [',', '1,234', 1.234],
    [',', '1.200', 1200],
    ['٫', '1.234', 1.234],
    [null, '1,234', 1.234],
    ['.', '0,1234', 0.1234],
    ['.', '1,234.5678', 1234.5678],
  ])('with a phone writing %p, a price and units of %p are %p', (mark, text, value) => {
    region(mark);
    show('share', null);
    openEntry('buy');
    typeInto(all('Input')[0], text);
    typeInto(all('PriceInput')[0], text);
    typeInto(all('Input')[1], '1,200');
    save();
    expect(saved).toHaveBeenCalledWith(
      expect.objectContaining({ quantity: value, price: value, fee: 1200 }),
    );
  });

  it.each([
    ['1,200', 'USD', 1200],
    ['1.200', 'USD', 1200],
    ['1.250', 'KWD', 1.25],
  ])('money put in of %p in %s', (text, currency, value) => {
    show('value', null, currency);
    openEntry('buy');
    typeInto(all('PriceInput')[0], text);
    save();
    expect(saved).toHaveBeenCalledWith(expect.objectContaining({ quantity: value }));
  });

  it('saves nothing that is not one number', () => {
    show('share', null);
    openEntry('buy');
    typeInto(all('Input')[0], '1.2.3');
    typeInto(all('PriceInput')[0], '5');
    save();
    expect(saved).not.toHaveBeenCalled();
  });

  it.each(['.', ',', '٫', null])('keeps a saved trade exact on a phone writing %p', (mark) => {
    region(mark);
    const entry = line({ quantity: 1.234, price: 0.123456789012345, fee: 1.125 });
    show('share', entry);
    openEntry('buy', { entryId: 'e' });
    save();
    expect(saved).toHaveBeenCalledWith(
      expect.objectContaining({ quantity: 1.234, price: 0.123456789012345, fee: 1.125 }),
    );
  });

  it('reads money added by itself, and shows what it reads', () => {
    show('value', null);
    mockFound.item.holding.contribution = {
      id: 'c',
      amount: 50,
      moneyAccountId: null,
      pattern: 'monthly',
      interval: 1,
      startDate: '2026-01-05',
      anchorDay: 5,
    };
    mockApp.saveInvestmentContribution = (_id: string, next: unknown) => saved(next);
    openForm(InvestmentContributionScreen, { holdingId: 'h', onClose: jest.fn() });
    typeInto(all('PriceInput')[0], '1.200');
    expect(all('PriceInput')[0].typed).toBe(1200);
    save();
    expect(saved).toHaveBeenCalledWith(expect.objectContaining({ amount: 1200 }));
  });

  it('reads a split', () => {
    region(',', '.');
    show('share', null);
    mockApp.saveInvestmentSplit = (_id: string, split: unknown) => saved(split);
    openForm(InvestmentSplitScreen, { holdingId: 'h', onClose: jest.fn() });
    typeInto(all('Input')[0], '1,125');
    save();
    expect(saved).toHaveBeenCalledWith(expect.objectContaining({ to: 1.125, from: 1 }));
  });

  describe.each(['.', ',', '٫', null])(
    'a stored number with one digit changed on a phone writing %p',
    (mark) => {
      beforeEach(() => region(mark));
      const change = (field: Props, digit: string) =>
        typeInto(field, field.value.slice(0, -1) + digit);

      it('in a trade', () => {
        show('share', line({ quantity: 12.345, price: 1.2345, fee: 1.234 }), 'KWD');
        openEntry('buy', { entryId: 'e' });
        change(all('Input')[0], '6');
        change(all('PriceInput')[0], '');
        change(all('Input')[1], '5');
        save();
        expect(saved).toHaveBeenCalledWith(
          expect.objectContaining({ quantity: 12.346, price: 1.234, fee: 1.235 }),
        );
      });

      it('in a split and a move', () => {
        show('share', line({ type: 'split', date: '2026-02-05', quantity: 1.125, price: 1 }));
        mockApp.saveInvestmentSplit = (_id: string, split: unknown) => saved(split);
        openForm(InvestmentSplitScreen, { holdingId: 'h', entryId: 'e', onClose: jest.fn() });
        change(all('Input')[0], '6');
        save();
        expect(saved).toHaveBeenLastCalledWith(expect.objectContaining({ to: 1.126, from: 1 }));

        show('share', null);
        mockFound.item.position.quantity = 12.345;
        mockApp.moveInvestment = (_id: string, move: unknown) => saved(move);
        openForm(InvestmentMoveScreen, { holdingId: 'h', onClose: jest.fn(), onMoved: jest.fn() });
        change(all('Input')[0], '4');
        save();
        expect(saved).toHaveBeenLastCalledWith(expect.objectContaining({ quantity: 12.344 }));
      });

      it('in a payout', () => {
        show('share', null, 'TND');
        mockApp.accounts = [];
        const due = { date: '2026-02-05', amount: 1.234 };
        openForm(InvestmentPayoutScreen, { holdingId: 'h', due, onClose: jest.fn() });
        change(all('PriceInput')[0], '5');
        expect(all('PriceInput')[0].typed).toBe(1.235);
      });
    },
  );

  it('reads a listed price by what it is the price of', () => {
    expect(typedPrice({ unit: 'share' }, '1.234', 'USD')).toBe(1.234);
    expect(typedPrice({ unit: 'value' }, '1.234', 'USD')).toBe(1234);
    expect(typedPrice({ unit: 'value' }, '1.234', 'KWD')).toBe(1.234);
    expect(typedPrice({ unit: 'share' }, '1,234', 'USD')).toBe(1234);
    expect(typedPrice({ unit: 'share' }, '1.2.3', 'USD')).toBeNull();
  });

  it('reads a rate and a tax as percentages in every region', () => {
    const draft = { ...newInterest('monthly', 'USD', false), rate: '3,125', tax: '10.125' };
    for (const mark of ['.', ',', '٫', null]) {
      region(mark);
      expect(interestErrors(draft, '2026-01-05', true)).toEqual({
        rate: false,
        tax: false,
        maturesOn: false,
      });
      expect(interestErrors({ ...draft, rate: '3.1.2' }, '2026-01-05', true).rate).toBeTruthy();
    }
  });

  it('moves everything there is, to its last digit', () => {
    region(',', '.');
    show('share', null);
    const quantity = 1.234567890123456;
    mockFound.item.position.quantity = quantity;
    mockApp.moveInvestment = (_id: string, move: unknown) => saved(move);
    openForm(InvestmentMoveScreen, { holdingId: 'h', onClose: jest.fn(), onMoved: jest.fn() });
    save();
    expect(saved).toHaveBeenCalledWith(expect.objectContaining({ quantity }));
  });

  it('reads a payout, and keeps the interest due as it was worked out', () => {
    region(',', '.');
    show('share', null);
    mockApp.accounts = [];
    mockApp.categories = [{ id: 'i', type: 'income', name: 'Dividend' }];
    mockApp.saveInvestmentPayout = (_id: string, payout: unknown) => saved(payout);
    openForm(InvestmentPayoutScreen, {
      holdingId: 'h',
      due: { date: '2026-02-05', amount: 12.345 },
      onClose: jest.fn(),
    });
    expect(all('PriceInput')[0].typed).toBe(12.345);
    typeInto(all('PriceInput')[0], '1.200');
    expect(all('PriceInput')[0].typed).toBe(1200);
  });
});

describe('amounts nobody had listed', () => {
  it('works out the converter with what is typed on the note', () => {
    const typed = counterReducer(NEW_COUNTER, { type: 'type', code: 'USD', text: '1,200' });
    const table = { base: 'USD', rates: { USD: 1 }, asOfDate: null };
    expect(counterOf(typed, [], 'USD', table)).toMatchObject({ draft: '1,200', worth: 1200 });
    const bad = counterReducer(typed, { type: 'type', code: 'USD', text: '1.2.3' });
    expect(counterOf(bad, [], 'USD', table).worth).toBe(0);
  });

  it('reads tax income, and keeps a saved one exact', () => {
    region(',', '.');
    expect(parseTaxAmount('0,500', 'EUR')).toBe(0.5);
    expect(parseTaxAmount('1.2.3', 'EUR')).toBe(0);
    const filled = filledMoney(12.345, 'EUR');
    expect(parseTaxAmount(filled!.text, 'EUR', filled)).toBe(12.345);
    // Not one amount: what was saved stays, rather than a silent 0.
    expect(parseTaxAmount('84,00,0', 'EUR', filled)).toBe(12.345);
    expect(parseTaxAmount('', 'EUR', filled)).toBe(0);
    expect(parseTaxAmount('12.345', 'EUR')).toBe(12345);
    expect(parseTaxAmount('-5', 'EUR')).toBe(0);
  });
});
