// The forms are rendered with stand-ins for native views, so a test types into
// a field, saves, and sees what would be stored.

jest.mock('react', () => jest.requireActual('../helpers/hooksRuntime').hooksReact);
const mockAlert = jest.fn();
const mockLocale = { decimalSeparator: '.', digitGroupingSeparator: ',' };
jest.mock('expo-localization', () => ({ getLocales: () => [mockLocale] }));
jest.mock('react-native', () => ({
  Alert: { alert: (...args: unknown[]) => mockAlert(...args) },
  Keyboard: { dismiss: jest.fn() },
  Pressable: 'Pressable',
  TextInput: 'TextInput',
  View: 'View',
}));
jest.mock('react-native-safe-area-context', () => ({ SafeAreaView: 'SafeAreaView' }));
jest.mock('lucide-react-native', () => ({}));
jest.mock('expo-image', () => ({}));
jest.mock('~/components/datePicker', () => ({}));
jest.mock('~/components/ui/CategoryIconField', () => ({}));
jest.mock('~/components/ui/replayPrivacy', () => ({}));
jest.mock('~/services/analytics', () => ({ AnalyticsEvents: {}, trackEvent: jest.fn() }));
jest.mock('~/services/libraryImagePicker', () => ({}));
jest.mock('~/services/userAssets', () => ({ getGoalCoverUri: () => null }));
jest.mock('~/utils', () => ({ cn: () => '' }));
jest.mock('~/utils/categoryIconMatcher', () => ({ suggestCategoryIcon: () => null }));
jest.mock('~/hooks/useThemeColors', () => ({ useThemeColors: () => ({}) }));
jest.mock('~/hooks/useProGate', () => ({ useProGate: () => ({ checkLimit: () => true }) }));
jest.mock('~/components/ui', () => ({
  Input: 'Input',
  FormSwitchRow: 'FormSwitchRow',
  SettingsActionBar: 'SettingsActionBar',
  CurrencyPickerSheet: 'CurrencyPickerSheet',
  AccountPickerSheet: 'AccountPickerSheet',
  fieldErrorClassName: () => '',
  useFormValidation: () => ({
    field: () => undefined,
    errorFor: () => undefined,
    validate: (errors: Record<string, unknown>) => !Object.values(errors).some(Boolean),
  }),
}));
const mockApp: Record<string, unknown> = {};
jest.mock('~/context/AppContext', () => ({
  useApp: () => mockApp,
  useTransactions: () => mockApp,
}));

import { useState } from 'react';

import { GoalEditorScreen } from '~/features/goals/screens/GoalEditorScreen';
import { ItemEditorScreen } from '~/features/items/screens/ItemEditorScreen';
import { TransferFxModal } from '~/features/transactions/components/editor/TransferFxModal';

import { renderProvider, resetHooks } from '../helpers/hooksRuntime';

type Props = Record<string, any>;
let tree: unknown;
let screen: () => unknown;

function render() {
  renderProvider(() => (tree = screen()));
}
function open(component: unknown, props: Props) {
  resetHooks();
  screen = () => (component as (props: Props) => unknown)(props);
  render();
}
function find(match: (type: unknown, props: Props) => boolean, node: unknown = tree): Props[] {
  if (Array.isArray(node)) return node.flatMap((child) => find(match, child));
  if (!node || typeof node !== 'object') return [];
  const { type, props, children } = node as { type: unknown; props: Props; children: unknown };
  return [...(match(type, props) ? [props] : []), ...find(match, children)];
}
const amounts = () => find((type, props) => type === 'Input' && props.variant === 'currency');
function typeInto(field: Props, text: string) {
  field.onChangeText(text);
  render();
}
function turnOn(index: number) {
  find((element) => element === 'FormSwitchRow')[index].onValueChange(true);
  render();
}
const save = () => find((element) => element === 'SettingsActionBar')[0].onSave();

const saved = jest.fn();
beforeEach(() => {
  saved.mockReset();
  for (const key of Object.keys(mockApp)) delete mockApp[key];
  Object.assign(mockApp, {
    settings: { currencyCode: 'USD', locale: 'en' },
    fxCurrencies: [],
    items: [],
    accounts: [],
    accountBalances: [],
    recurringRules: [],
    transactions: [],
    rateTable: { base: 'USD', rates: { USD: 1, EUR: 0.5 }, asOfDate: null },
    createItem: saved,
    updateItem: (_id: string, input: unknown) => saved(input),
    createAccount: saved,
  });
});

describe('item prices', () => {
  const saveItem = (price: string, sale: string) => {
    open(ItemEditorScreen, { onClose: jest.fn(), onOpenIconPicker: jest.fn() });
    find((element, props) => element === 'Input' && !props.variant)[0].onChangeText('Camera');
    render();
    typeInto(amounts()[0], price);
    turnOn(0);
    turnOn(1);
    typeInto(amounts()[1], sale);
    save();
  };

  it.each([
    ['12,50', '7,25', 12.5, 7.25],
    ['12.50', '7.25', 12.5, 7.25],
    ['1,234.56', '1.234,56', 1234.56, 1234.56],
    ['1,200', '0,99', 1200, 0.99],
    ['0', '0', 0, 0],
  ])('saves %p and %p', (price, sale, purchasePrice, salePrice) => {
    saveItem(price, sale);
    expect(saved).toHaveBeenCalledWith(expect.objectContaining({ purchasePrice, salePrice }));
  });

  it.each(['.', ',', '٫', null])(
    'changes one digit of saved prices on a phone writing %p',
    (mark) => {
      Object.assign(mockLocale, { decimalSeparator: mark });
      mockApp.items = [
        {
          id: 'a',
          name: 'Camera',
          purchasePrice: 1.234,
          salePrice: 2.345,
          endDate: '2026-01-05',
          currency: 'KWD',
        },
      ];
      open(ItemEditorScreen, { itemId: 'a', onClose: jest.fn(), onOpenIconPicker: jest.fn() });
      typeInto(amounts()[0], amounts()[0].value.slice(0, -1) + '5');
      typeInto(amounts()[1], amounts()[1].value.slice(0, -1) + '6');
      save();
      Object.assign(mockLocale, { decimalSeparator: '.' });
      expect(saved).toHaveBeenCalledWith(
        expect.objectContaining({ purchasePrice: 1.235, salePrice: 2.346 }),
      );
    },
  );

  it('does not save half of something that is not one amount', () => {
    saveItem('1.2.3', '5');
    expect(saved).not.toHaveBeenCalled();
  });

  it.each(['1.2.3', '1.200.5', '-5'])('does not drop a sale price typed as %p', (text) => {
    saveItem('5', text);
    expect(saved).not.toHaveBeenCalled();
  });

  it('saves an item sold for an unknown price, and ignores a sale price that is off', () => {
    saveItem('5', '');
    expect(saved).toHaveBeenLastCalledWith(expect.objectContaining({ salePrice: null }));
    typeInto(amounts()[1], '1.2.3');
    find((element) => element === 'FormSwitchRow')[1].onValueChange(false);
    render();
    save();
    expect(saved).toHaveBeenCalledTimes(2);
  });

  it('keeps a saved price nobody retyped', () => {
    mockApp.items = [
      { id: 'a', name: 'Camera', purchasePrice: 1.234, salePrice: 2.345, currency: 'USD' },
    ];
    open(ItemEditorScreen, { itemId: 'a', onClose: jest.fn(), onOpenIconPicker: jest.fn() });
    turnOn(0);
    save();
    expect(saved).toHaveBeenCalledWith(
      expect.objectContaining({ purchasePrice: 1.234, salePrice: 2.345 }),
    );
  });
});

describe('savings goal amounts', () => {
  it('saves the target and the starting amount typed with a decimal comma', () => {
    open(GoalEditorScreen, { onClose: jest.fn(), onOpenIconPicker: jest.fn() });
    find((element, props) => element === 'Input' && !props.variant)[0].onChangeText('Trip');
    render();
    typeInto(amounts()[0], '1.500,75');
    typeInto(amounts()[1], '12,50');
    save();
    expect(saved).toHaveBeenCalledWith(
      expect.objectContaining({ goalTargetAmount: 1500.75, startingBalance: 12.5 }),
    );
  });
});

describe('changing one digit of a saved goal', () => {
  afterEach(() => Object.assign(mockLocale, { decimalSeparator: '.' }));

  it.each(['.', ',', '٫', null])('on a phone writing %p', (mark) => {
    Object.assign(mockLocale, { decimalSeparator: mark });
    mockApp.accounts = [
      {
        id: 'g',
        type: 'goal',
        name: 'Trip',
        currency: 'KWD',
        goalTargetAmount: 12.345,
        startingBalance: 1.234,
      },
    ];
    const updated = jest.fn();
    mockApp.updateAccount = (_id: string, updates: unknown) => updated(updates);
    mockApp.createTransaction = saved;
    mockAlert.mockImplementation((_title, _message, buttons) => buttons[1].onPress());
    open(GoalEditorScreen, { accountId: 'g', onClose: jest.fn(), onOpenIconPicker: jest.fn() });
    typeInto(amounts()[0], amounts()[0].value.slice(0, -1) + '6');
    typeInto(amounts()[1], amounts()[1].value.slice(0, -1) + '5');
    save();
    expect(updated).toHaveBeenCalledWith(expect.objectContaining({ goalTargetAmount: 12.346 }));
    expect(saved.mock.calls[0][0].amount).toBeCloseTo(0.001, 9);
  });
});

describe('changing the currency of a saved goal', () => {
  afterEach(() =>
    Object.assign(mockLocale, { decimalSeparator: '.', digitGroupingSeparator: ',' }),
  );

  it('converts the saved target and auto-save, not a regrouped reading of them', () => {
    Object.assign(mockLocale, { decimalSeparator: ',', digitGroupingSeparator: '.' });
    mockApp.rateTable = { base: 'USD', rates: { USD: 1, TND: 0.5 }, asOfDate: null };
    mockApp.accounts = [
      {
        id: 'g',
        type: 'goal',
        name: 'Trip',
        currency: 'TND',
        goalTargetAmount: 12.345,
        startingBalance: 0,
      },
    ];
    mockApp.recurringRules = [
      {
        isActive: true,
        type: 'transfer',
        toAccountId: 'g',
        fromAccountId: 'a',
        currency: 'TND',
        amount: 1.125,
        recurrencePattern: 'monthly',
        recurrenceInterval: 1,
      },
    ];
    open(GoalEditorScreen, { accountId: 'g', onClose: jest.fn(), onOpenIconPicker: jest.fn() });
    const shown = () => amounts().map((field) => field.value);
    expect(shown()).toEqual(['12,345', '0', '1,125']);
    find((element) => element === 'CurrencyPickerSheet')[0].onSelect('USD');
    render();
    expect(shown()).toEqual(['24,69', '0', '2,25']);
  });
});

describe('a goal field the screen filled in without an exchange rate', () => {
  const switchTo = (code: string) => {
    find((element) => element === 'CurrencyPickerSheet')[0].onSelect(code);
    render();
  };
  afterEach(() =>
    Object.assign(mockLocale, { decimalSeparator: '.', digitGroupingSeparator: ',' }),
  );

  it('saves what a new goal shows', () => {
    mockApp.settings = { currencyCode: 'KWD', locale: 'en' };
    mockApp.accounts = [{ id: 'a', type: 'cash', name: 'Cash', currency: 'USD' }];
    mockApp.createRecurringRule = jest.fn();
    open(GoalEditorScreen, { onClose: jest.fn(), onOpenIconPicker: jest.fn() });
    find((element, props) => element === 'Input' && !props.variant)[0].onChangeText('Trip');
    render();
    find((element, props) => element === 'FormSwitchRow' && 'value' in props)
      .filter((props) => props.value === false)
      .forEach((props) => props.onValueChange(true));
    render();
    typeInto(amounts()[0], '12.345');
    typeInto(amounts()[1], '1.125');
    typeInto(amounts()[2], '2.375');
    switchTo('USD');
    expect(amounts().map((field) => field.value)).toEqual(['12.35', '1.13', '2.38']);
    find((element, props) => element === 'AccountPickerSheet' && 'onSelect' in props)[0].onSelect(
      'a',
    );
    render();
    save();
    expect(saved).toHaveBeenCalledWith(
      expect.objectContaining({ goalTargetAmount: 12.345, startingBalance: 1.125 }),
    );
    expect(mockApp.createRecurringRule).toHaveBeenCalledWith(
      expect.objectContaining({ amount: 2.375 }),
    );
    // Typed again, it is the user's text and follows the rule.
    typeInto(amounts()[0], '12,345');
    save();
    expect(saved).toHaveBeenLastCalledWith(expect.objectContaining({ goalTargetAmount: 12345 }));
  });

  it('keeps a starting amount below zero', () => {
    mockApp.settings = { currencyCode: 'KWD', locale: 'en' };
    open(GoalEditorScreen, { onClose: jest.fn(), onOpenIconPicker: jest.fn() });
    find((element, props) => element === 'Input' && !props.variant)[0].onChangeText('Trip');
    render();
    typeInto(amounts()[0], '50');
    typeInto(amounts()[1], '-12.345');
    switchTo('USD');
    save();
    expect(saved).toHaveBeenCalledWith(expect.objectContaining({ startingBalance: -12.345 }));
  });

  it.each([
    ['12,345', 12.345],
    ['-12,345', -12.345],
  ])('keeps a saved amount of %p there and back', (text, balance) => {
    // A comma phone, where the "12.345" the screen writes would group.
    Object.assign(mockLocale, { decimalSeparator: ',', digitGroupingSeparator: '.' });
    mockApp.accounts = [
      {
        id: 'g',
        type: 'goal',
        name: 'Trip',
        currency: 'KWD',
        goalTargetAmount: 50,
        startingBalance: 0,
      },
    ];
    mockApp.updateAccount = jest.fn();
    mockApp.createTransaction = saved;
    mockAlert.mockImplementation((_title, _message, buttons) => buttons[1].onPress());
    open(GoalEditorScreen, { accountId: 'g', onClose: jest.fn(), onOpenIconPicker: jest.fn() });
    typeInto(amounts()[1], text);
    switchTo('USD');
    switchTo('KWD');
    save();
    expect(saved).toHaveBeenCalledWith(expect.objectContaining({ amount: balance }));
  });
});

describe('received amount of a transfer between currencies', () => {
  const openModal = (props: Props = {}) =>
    open(TransferFxModal, {
      visible: true,
      fromCurrency: 'USD',
      toCurrency: 'EUR',
      fromAmount: 40,
      rateTable: mockApp.rateTable,
      toAmount: '',
      onClose: jest.fn(),
      onApply: saved,
      ...props,
    });
  const fields = () => find((element) => element === 'TextInput');
  const done = () =>
    find((element, props) => element === 'Pressable' && 'disabled' in props)[0].onPress();

  // The transaction editor reads what the modal hands back with Number().
  it.each([
    ['22,50', 22.5],
    ['22.50', 22.5],
    ['1,234.56', 1234.56],
    ['1,200', 1200],
  ])('hands %p back as a number', (text, received) => {
    openModal();
    typeInto(fields()[0], text);
    done();
    expect(Number(saved.mock.calls[0][0])).toBe(received);
    expect(saved.mock.calls[0][1]).toBeCloseTo(received / 40, 5);
  });

  it.each([
    ['.', '16,500', 16500],
    ['.', '16.5', 16.5],
    [',', '16.500', 16500],
    [',', '16,5', 16.5],
  ])('on a phone writing %p reads the rate %p as %p', (mark, text, rate) => {
    Object.assign(mockLocale, { decimalSeparator: mark });
    openModal();
    typeInto(fields()[1], text);
    done();
    Object.assign(mockLocale, { decimalSeparator: '.' });
    expect(Number(saved.mock.calls[0][0])).toBeCloseTo(rate * 40, 2);
    expect(saved.mock.calls[0][1]).toBe(rate);
  });

  it.each(['.', ',', '٫', null])(
    'keeps a rate with three decimals as it is on a phone writing %p',
    (mark) => {
      Object.assign(mockLocale, { decimalSeparator: mark });
      openModal({ initialRate: 4.725, toAmount: '189' });
      done();
      openModal({ initialRate: 4.7251, toAmount: '189' });
      typeInto(fields()[1], fields()[1].value.slice(0, -1));
      done();
      Object.assign(mockLocale, { decimalSeparator: '.' });
      expect(saved.mock.calls.map((call: unknown[]) => call[1])).toEqual([4.725, 4.725]);
    },
  );

  it('does not take the decimals it worked out from a rate for thousands', () => {
    openModal();
    typeInto(fields()[1], '0,300025');
    expect(fields()[0].value).toBe('12');
    done();
    expect(Number(saved.mock.calls[0][0])).toBe(12.001);
  });

  it.each(['.', ',', '٫', null])(
    'changes one digit of the amount on a phone writing %p',
    (mark) => {
      Object.assign(mockLocale, { decimalSeparator: mark });
      mockApp.rateTable = { base: 'USD', rates: { USD: 1, KWD: 0.3 }, asOfDate: null };
      openModal({ toCurrency: 'KWD', toAmount: '12.345', rateTable: mockApp.rateTable });
      typeInto(fields()[0], fields()[0].value.slice(0, -1) + '6');
      done();
      Object.assign(mockLocale, { decimalSeparator: '.' });
      expect(Number(saved.mock.calls[0][0])).toBe(12.346);
    },
  );

  it('gives back a small rate exactly when nothing was changed', () => {
    const rate = 1 / 16500;
    openModal({
      fromCurrency: 'IDR',
      toCurrency: 'USD',
      fromAmount: 10_000_000,
      initialRate: rate,
      toAmount: '606.06',
    });
    expect(fields()[1].value).toBe('0.0000606061');
    done();
    expect(saved).toHaveBeenCalledWith('606.06', rate);
  });

  /** Opens it on one set of rates, and gives back how to replace them. */
  const openWithRates = (toCurrency: string, rates: Record<string, number>) => {
    let refresh: (rates: Record<string, number>) => void = () => {};
    open(
      (props: Props) => {
        const [table, setTable] = useState({ base: 'USD', rates, asOfDate: null });
        refresh = (next) => setTable({ base: 'USD', rates: next, asOfDate: null });
        return TransferFxModal({ ...props, rateTable: table } as never);
      },
      {
        visible: true,
        fromCurrency: 'USD',
        toCurrency,
        fromAmount: 40,
        toAmount: '',
        onClose: jest.fn(),
        onApply: saved,
      },
    );
    return (next: Record<string, number>) => {
      refresh(next);
      render();
    };
  };

  it('keeps what is being typed when the rates are refreshed', () => {
    const refresh = openWithRates('EUR', { USD: 1, EUR: 0.9 });
    typeInto(fields()[1], '0.5');
    refresh({ USD: 1, EUR: 0.7 });
    expect([fields()[0].value, fields()[1].value]).toEqual(['20', '0.5']);
  });

  it('takes a rate that arrives while nothing has been typed', () => {
    const refresh = openWithRates('IDR', { USD: 1 });
    refresh({ USD: 1, IDR: 16500 });
    done();
    expect(saved).toHaveBeenCalledWith('660000', 16500);
  });

  it('keeps an amount saved with three decimals', () => {
    openModal({ toAmount: '12.345' });
    done();
    expect(Number(saved.mock.calls[0][0])).toBe(12.345);
  });
});
