// The forms are rendered with stand-ins for native views, so a test types into
// a field, saves, and sees what would be stored.

jest.mock('react', () => jest.requireActual('../helpers/hooksRuntime').hooksReact);
const mockLocale = { decimalSeparator: '.', digitGroupingSeparator: ',' };
jest.mock('expo-localization', () => ({ getLocales: () => [mockLocale] }));
jest.mock('react-native', () => ({
  Alert: {},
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

  it('does not save half of something that is not one amount', () => {
    saveItem('1.2.3', '5');
    expect(saved).not.toHaveBeenCalled();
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
    expect(shown()).toEqual(['12.345', '0', '1.125']);
    find((element) => element === 'CurrencyPickerSheet')[0].onSelect('USD');
    render();
    expect(shown()).toEqual(['24.69', '0', '2.25']);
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

  it('does not take the decimals it worked out from a rate for thousands', () => {
    openModal();
    typeInto(fields()[1], '0,300025');
    expect(fields()[0].value).toBe('12.001');
    done();
    expect(Number(saved.mock.calls[0][0])).toBe(12.001);
  });

  it('keeps an amount saved with three decimals', () => {
    openModal({ toAmount: '12.345' });
    done();
    expect(Number(saved.mock.calls[0][0])).toBe(12.345);
  });
});
